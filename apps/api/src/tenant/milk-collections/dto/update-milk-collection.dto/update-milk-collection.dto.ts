import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class UpdateMilkCollectionDto {
  @IsOptional()
  @IsUUID()
  animalId?: string;

  @IsOptional()
  @IsDateString()
  collectionDate?: string;

  @IsOptional()
  @IsString()
  @IsIn(['MORNING', 'EVENING'])
  session?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  @Max(100)
  quantityLitres?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(20)
  fat?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(20)
  snf?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1000)
  ratePerLitre?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
