import { IsString, IsOptional, IsUUID, IsBoolean, IsInt, Min, IsArray } from 'class-validator';

export class CreateTagCategoryDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateTagCategoryDto extends CreateTagCategoryDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateTagDto {
  @IsUUID()
  categoryId: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  nameEn?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateTagDto extends CreateTagDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class QueryTagDto {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsBoolean()
  tree?: boolean;
}

export class AssignTagsDto {
  @IsArray()
  @IsUUID('all', { each: true })
  tagIds: string[];
}
