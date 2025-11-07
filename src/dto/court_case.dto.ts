// src/dto/court_case.dto.ts
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';
import { Expose } from 'class-transformer';

export class CourtCaseDTO {
  @Expose()
  @IsString()
  @IsNotEmpty()
  caseNumber!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  caseType!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  filingDate!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  status!: string;

  @Expose()
  @IsOptional()
  @IsString()
  plaintiff?: string;

  @Expose()
  @IsOptional()
  @IsString()
  defendant?: string;
}