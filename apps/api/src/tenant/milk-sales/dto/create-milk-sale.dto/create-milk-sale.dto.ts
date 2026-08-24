import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

enum MilkSalePaymentStatus {
  UNPAID = 'UNPAID',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
}

export class CreateMilkSaleDto {
  @IsUUID()
  @IsNotEmpty()
  customerId!: string;

  @IsDateString()
  @IsNotEmpty()
  saleDate!: string;

  @IsNumber()
  @Min(0.01)
  quantityLitres!: number;

  @IsNumber()
  @Min(0.01)
  ratePerLitre!: number;

  @IsNumber()
  @Min(0)
  amount!: number;

  @IsOptional()
  @IsEnum(MilkSalePaymentStatus)
  paymentStatus?: MilkSalePaymentStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
