import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, Min } from 'class-validator';

export class CreateProductDto {
  @IsString() storeId: string;
  @IsString() name: string;
  @IsOptional() @IsString() nameHindi?: string;
  @IsOptional() @IsString() brand?: string;
  @IsOptional() @IsString() category?: string;
  @IsNumber() @Min(0) price: number;
  @IsOptional() @IsNumber() mrp?: number;
  /** Pack size, e.g. "500 ml" / "1 kg" (kept as `unit` too for old clients). */
  @IsOptional() @IsString() size?: string;
  @IsOptional() @IsString() unit?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsArray() images?: string[];
  @IsOptional() @IsString() barcode?: string;
  @IsOptional() @IsNumber() stockQty?: number;
  @IsOptional() @IsNumber() lowStockThreshold?: number;
  /** Id of the catalog entry this was added from (one-tap add). */
  @IsOptional() @IsString() catalogId?: string;
  /** Set false to keep a custom/loose product out of the shared catalog. */
  @IsOptional() @IsBoolean() addToCatalog?: boolean;
}
