import { IsString, IsOptional, IsNotEmpty, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Expose, Type } from 'class-transformer';

export class PartyDTO {
  @Expose()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  role!: string;

  @Expose()
  @IsOptional()
  @IsString()
  details?: string;
}

export class HearingDTO {
  @Expose()
  @IsString()
  @IsNotEmpty()
  dateTime!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  type!: string;

  @Expose()
  @IsOptional()
  @IsString()
  department?: string;

  @Expose()
  @IsOptional()
  @IsString()
  judge?: string;

  @Expose()
  @IsOptional()
  @IsString()
  result?: string;
}

export class FinancialDTO {
  @Expose()
  @IsOptional()
  @IsNumber()
  fines?: number;

  @Expose()
  @IsOptional()
  @IsNumber()
  fees?: number;

  @Expose()
  @IsOptional()
  @IsNumber()
  balance?: number;

  @Expose()
  @IsOptional()
  @IsString()
  description?: string;
}

export class SourceMetadataDTO {
  @Expose()
  @IsString()
  @IsNotEmpty()
  url!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  scrapedAt!: string;

  @Expose()
  @IsOptional()
  @IsString()
  htmlSnapshot?: string;
}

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
  @IsString()
  @IsNotEmpty()
  courtLocation!: string;

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PartyDTO)
  parties!: PartyDTO[];

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HearingDTO)
  hearings!: HearingDTO[];

  @Expose()
  @IsOptional()
  @ValidateNested()
  @Type(() => FinancialDTO)
  financials?: FinancialDTO;

  @Expose()
  @ValidateNested()
  @Type(() => SourceMetadataDTO)
  source!: SourceMetadataDTO;
}