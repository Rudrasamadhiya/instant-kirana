import { IsString, Length, Matches } from 'class-validator';

export class SendOtpDto {
  @IsString()
  @Length(10, 10)
  @Matches(/^[0-9]+$/, { message: 'Phone must be 10 digits' })
  phone: string;
}
