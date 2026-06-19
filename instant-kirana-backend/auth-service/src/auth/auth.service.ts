import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import * as admin from 'firebase-admin';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Redis } from '@upstash/redis';
import { v4 as uuidv4 } from 'uuid';
import { Owner } from './owner.entity';
import { OtpService } from './otp.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  private redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  constructor(
    @InjectRepository(Owner) private ownersRepo: Repository<Owner>,
    @InjectDataSource() private dataSource: DataSource,
    private jwtService: JwtService,
    private otpService: OtpService,
  ) {}

  async firebaseLogin(idToken: string) {
    // Lazily initialise Firebase Admin (safe across cold starts)
    if (!admin.apps.length) {
      const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
      if (!raw) throw new InternalServerErrorException('FIREBASE_SERVICE_ACCOUNT not configured');
      admin.initializeApp({ credential: admin.credential.cert(JSON.parse(raw)) });
    }

    let decoded: admin.auth.DecodedIdToken;
    try {
      decoded = await admin.auth().verifyIdToken(idToken);
    } catch {
      throw new UnauthorizedException('Invalid Firebase token');
    }

    // Firebase stores India numbers as +91XXXXXXXXXX
    const raw   = decoded.phone_number ?? '';
    const phone = raw.startsWith('+91') ? raw.slice(3) : raw.replace(/^\+/, '');
    if (!phone) throw new UnauthorizedException('No phone number in Firebase token');

    let owner = await this.ownersRepo.findOne({ where: { phone } });
    if (!owner) {
      owner = this.ownersRepo.create({ phone });
      owner = await this.ownersRepo.save(owner);
    }

    const tokens = await this.generateTokens(owner);
    return { ...tokens, owner };
  }

  async sendOtp(dto: SendOtpDto) {
    const otp = this.otpService.generateOtp(dto.phone);
    const smsSent = await this.otpService.sendSms(dto.phone, otp);
    return {
      message: smsSent ? 'OTP sent successfully' : 'OTP ready (SMS not configured)',
      phone: dto.phone,
      ...(smsSent ? {} : { devOtp: otp }),
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const valid = this.otpService.verifyOtp(dto.phone, dto.otp);
    if (!valid) throw new UnauthorizedException('Invalid or expired OTP');

    // ── Delivery-boy login (delivery app) ────────────────────────────────────
    // The phone must already be registered by a store owner.
    if (dto.role === 'delivery_boy') {
      const rows = await this.dataSource.query(
        `SELECT id, "storeId", name, phone, vehicle, "isActive"
           FROM delivery_boys WHERE phone = $1 AND "isActive" = true LIMIT 1`,
        [dto.phone],
      ).catch(() => []);
      if (!rows.length) {
        throw new UnauthorizedException(
          'This number is not registered as a delivery partner. Ask the shop owner to add you.',
        );
      }
      const boy = rows[0];
      const tokens = await this.generateTokensForPayload({
        sub: boy.id, phone: boy.phone, role: 'delivery_boy', storeId: boy.storeId,
      }, boy.id);
      return { ...tokens, deliveryBoy: boy, owner: boy }; // `owner` kept for app compatibility
    }

    // ── Store owner / customer login ─────────────────────────────────────────
    let owner = await this.ownersRepo.findOne({ where: { phone: dto.phone } });
    if (!owner) {
      owner = this.ownersRepo.create({ phone: dto.phone });
      owner = await this.ownersRepo.save(owner);
    }

    const tokens = await this.generateTokens(owner, dto.role === 'customer' ? 'customer' : 'store_owner');
    return { ...tokens, owner };
  }

  async refresh(refreshToken: string) {
    const subjectId = await this.redis.get<string>(`refresh:${refreshToken}`);
    if (!subjectId) throw new UnauthorizedException('Invalid refresh token');

    await this.redis.del(`refresh:${refreshToken}`);

    const owner = await this.ownersRepo.findOne({ where: { id: subjectId } });
    if (owner) return this.generateTokens(owner);

    // Not an owner — maybe a delivery boy
    const rows = await this.dataSource.query(
      'SELECT id, "storeId", phone FROM delivery_boys WHERE id = $1 AND "isActive" = true LIMIT 1',
      [subjectId],
    ).catch(() => []);
    if (!rows.length) throw new UnauthorizedException('Account not found');
    const boy = rows[0];
    return this.generateTokensForPayload(
      { sub: boy.id, phone: boy.phone, role: 'delivery_boy', storeId: boy.storeId },
      boy.id,
    );
  }

  async logout(refreshToken: string) {
    await this.redis.del(`refresh:${refreshToken}`);
    return { message: 'Logged out successfully' };
  }

  async getMe(ownerId: string) {
    return this.ownersRepo.findOne({ where: { id: ownerId } });
  }

  private async generateTokens(owner: Owner, role: string = 'store_owner') {
    // Include storeId so order/media services don't need a lookup.
    let storeId: string | undefined;
    if (role === 'store_owner') {
      const rows = await this.dataSource.query(
        'SELECT id FROM stores WHERE "ownerId" = $1 LIMIT 1', [owner.id],
      ).catch(() => []);
      storeId = rows[0]?.id;
    }
    return this.generateTokensForPayload(
      { sub: owner.id, phone: owner.phone, role, ...(storeId ? { storeId } : {}) },
      owner.id,
    );
  }

  private async generateTokensForPayload(payload: Record<string, any>, subjectId: string) {
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = uuidv4();
    const ttl = Number(process.env.REFRESH_TOKEN_TTL) || 2592000;
    await this.redis.set(`refresh:${refreshToken}`, subjectId, { ex: ttl });
    return { accessToken, refreshToken };
  }
}
