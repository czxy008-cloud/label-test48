import { IsString, IsOptional, IsInt, Min, IsBoolean } from 'class-validator';

export class CreateNarratorDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsInt()
  birthYear?: number;

  @IsOptional()
  @IsString()
  birthPlace?: string;

  @IsOptional()
  @IsString()
  ethnicity?: string;

  @IsOptional()
  @IsString()
  occupation?: string;

  @IsOptional()
  @IsString()
  dialect?: string;

  @IsOptional()
  @IsString()
  biography?: string;

  @IsOptional()
  @IsString()
  portraitUrl?: string;

  @IsOptional()
  @IsString()
  contactInfo?: string;
}

export class UpdateNarratorDto extends CreateNarratorDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class QueryNarratorDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}
