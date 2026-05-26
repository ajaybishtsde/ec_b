import { IsOptional, IsString } from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  about?: string;
}
