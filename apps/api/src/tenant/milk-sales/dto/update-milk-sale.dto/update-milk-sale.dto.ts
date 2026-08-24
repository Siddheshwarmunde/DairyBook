import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

enum MilkSalePaymentStatus {
  UNPAID = 'UNPAID',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
}

export class UpdateMilkSaleDto {
  @IsOptional()
  @IsDateString()
  saleDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  quantityLitres?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  ratePerLitre?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsEnum(MilkSalePaymentStatus)
  paymentStatus?: MilkSalePaymentStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
