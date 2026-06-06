import { IsString, IsOptional, IsUUID, IsBoolean, IsInt, Min, IsArray, IsDateString } from 'class-validator';

export class CreateStoryDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  originalTitle?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsUUID()
  narratorId?: string;

  @IsOptional()
  @IsDateString()
  collectionDate?: string;

  @IsOptional()
  @IsString()
  collectionPlace?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class UpdateStoryDto extends CreateStoryDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  duration?: number;
}

export class QueryStoryDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsUUID()
  narratorId?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  tagIds?: string[];

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}

export class CreateTranscriptDto {
  @IsUUID()
  audioId: string;

  @IsInt()
  startTime: number;

  @IsInt()
  endTime: number;

  @IsString()
  text: string;

  @IsOptional()
  @IsString()
  speakerLabel?: string;
}

export class BatchCreateTranscriptsDto {
  @IsArray()
  transcripts: CreateTranscriptDto[];
}

export class AssignTagsDto {
  @IsArray()
  @IsUUID('all', { each: true })
  tagIds: string[];
}
