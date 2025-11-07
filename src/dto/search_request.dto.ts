import { IsString, Length } from 'class-validator';
import { Expose } from 'class-transformer';
export default class SearchRequestDTO {
  @Expose()
  @IsString()
  @Length(2, 50)
  firstName!: string;

  @Expose()
  @IsString()
  @Length(2, 50)
  lastName! : string;
}
