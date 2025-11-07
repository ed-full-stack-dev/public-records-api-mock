import { Expose, Type } from 'class-transformer';
import { IsString, IsArray, ValidateNested, IsIn, IsNotEmpty } from 'class-validator';
import { CourtCaseDTO } from './court_case.dto';
import SearchRequestDTO from './search_request.dto';


export class SearchResponseDTO {
  @Expose()
  @ValidateNested()
  @Type(() => SearchRequestDTO)
  query!: SearchRequestDTO;

  @Expose()
  @IsString()
  @IsIn(['mock', 'live'])
  mode!: 'mock' | 'live';

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourtCaseDTO)
  results!: CourtCaseDTO[];

  @Expose()
  @IsString()
  @IsNotEmpty()
  timestamp!: string;
}