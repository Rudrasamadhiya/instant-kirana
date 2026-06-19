import { IsString, Length, Matches, IsOptional, IsIn } from 'class-validator';

export class VerifyOtpDto {
  @IsString()
  @Length(10, 10)
  phone: string;

  @IsString()
  @Length(6, 6)
  @Matches(/^[0-9]+$/)
  otp: string;

  /**
   * Which app is logging in. Defaults to store_owner (kirana app).
   * delivery_boy → phone must be registered by a store owner first.
   * customer → customer app shopper account.
   */
  @IsOptional()
  @IsIn(['store_owner', 'delivery_boy', 'customer'])
  role?: 'store_owner' | 'delivery_boy' | 'customer';
}
