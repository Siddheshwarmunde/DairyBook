import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateMilkCollectionDto {
  @IsUUID()
  @IsNotEmpty()
  animalId!: string;

  @IsDateString()
  collectionDate!: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['MORNING', 'EVENING'])
  session!: string;

  @IsNumber()
  @Min(0.01)
  @Max(100)
  quantityLitres!: number;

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
