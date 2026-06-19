import {
  IsString, IsOptional, IsNumber, IsArray,
  Length, Matches,
} from 'class-validator';

export class CreateStoreDto {
  // ── Basic ─────────────────────────────────────────────────────────────────
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  ownerName?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  category?: string;

  // ── Address ───────────────────────────────────────────────────────────────
  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  locality?: string;

  @IsString()
  @IsOptional()
  landmark?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  pincode?: string;

  @IsNumber()
  @IsOptional()
  lat?: number;

  @IsNumber()
  @IsOptional()
  lng?: number;

  // ── Photos ────────────────────────────────────────────────────────────────
  @IsString()
  @IsOptional()
  photoUrl?: string;

  @IsArray()
  @IsOptional()
  storePhotos?: string[];

  // ── Documents ─────────────────────────────────────────────────────────────
  /** 15-character GSTIN format: 22AAAAA0000A1Z5 */
  @IsString()
  @IsOptional()
  @Length(15, 15, { message: 'GST number must be exactly 15 characters' })
  gstNumber?: string;

  /** 14-digit FSSAI food licence */
  @IsString()
  @IsOptional()
  @Length(14, 14, { message: 'FSSAI licence must be exactly 14 digits' })
  @Matches(/^[0-9]+$/, { message: 'FSSAI must contain only digits' })
  fssaiLicense?: string;

  @IsString()
  @IsOptional()
  shopLicenseNo?: string;

  /** 10-character PAN: ABCDE1234F */
  @IsString()
  @IsOptional()
  @Length(10, 10, { message: 'PAN must be exactly 10 characters' })
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, { message: 'Invalid PAN format' })
  panNumber?: string;

  // ── Operational ───────────────────────────────────────────────────────────
  @IsNumber()
  @IsOptional()
  minOrder?: number;

  @IsNumber()
  @IsOptional()
  eta?: number;
}
