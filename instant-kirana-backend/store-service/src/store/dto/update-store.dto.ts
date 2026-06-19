import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, Length, Matches } from 'class-validator';

export class UpdateStoreDto {
  // Basic
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() ownerName?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() category?: string;

  // Address
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() locality?: string;
  @IsOptional() @IsString() landmark?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() state?: string;
  @IsOptional() @IsString() pincode?: string;
  @IsOptional() @IsNumber() lat?: number;
  @IsOptional() @IsNumber() lng?: number;

  // Photos
  @IsOptional() @IsString() photoUrl?: string;
  @IsOptional() @IsArray() storePhotos?: string[];

  // Documents
  @IsOptional() @IsString() @Length(15, 15) gstNumber?: string;
  @IsOptional() @IsString() @Length(14, 14) @Matches(/^[0-9]+$/) fssaiLicense?: string;
  @IsOptional() @IsString() shopLicenseNo?: string;
  @IsOptional() @IsString() @Length(10, 10) @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/) panNumber?: string;

  // Operational
  @IsOptional() @IsString() openTime?: string;
  @IsOptional() @IsString() closeTime?: string;
  @IsOptional() @IsArray() openDays?: number[];
  @IsOptional() @IsBoolean() isOpen?: boolean;
  @IsOptional() @IsNumber() minOrder?: number;
  @IsOptional() @IsNumber() eta?: number;

  // Banking
  @IsOptional() @IsString() bankAccount?: string;
  @IsOptional() @IsString() bankIfsc?: string;
  @IsOptional() @IsString() bankAccountName?: string;
  @IsOptional() @IsString() upiId?: string;
}
