import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class UpdateAnimalDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  tagNumber?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Length(2, 50)
  type?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  breed?: string;

  @IsOptional()
  @IsString()
  @IsIn(['MALE', 'FEMALE'])
  gender?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  @IsIn(['ACTIVE', 'SOLD', 'DECEASED'])
  status?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  notes?: string;
}
