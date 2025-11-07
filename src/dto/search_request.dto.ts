import { IsString, Length } from 'class-validator';

export default class SearchRequestDTO {
  @IsString()
  @Length(2, 50)
  firstName!: string;

  @IsString()
  @Length(2, 50)
  lastName! : string;
}
