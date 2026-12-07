import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import type { InvestmentType } from '../entities/investment.entity';

export class UpdateInvestmentDto {
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'El símbolo es obligatorio' })
  @IsNotEmpty({ message: 'El símbolo es obligatorio' })
  @MaxLength(16, { message: 'El símbolo no puede superar 16 caracteres' })
  symbol?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El nombre es obligatorio' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(80, { message: 'El nombre no puede superar 80 caracteres' })
  name?: string;

  @IsOptional()
  @IsIn(['stock', 'etf', 'crypto'], {
    message: 'El tipo de activo debe ser stock, etf o crypto',
  })
  type?: InvestmentType;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'La cantidad debe ser un número válido' })
  @IsPositive({ message: 'La cantidad debe ser mayor que cero' })
  quantity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El precio de compra debe ser un número válido' })
  @IsPositive({ message: 'El precio de compra debe ser mayor que cero' })
  buyPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El precio actual debe ser un número válido' })
  @IsPositive({ message: 'El precio actual debe ser mayor que cero' })
  currentPrice?: number;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'La divisa no es válida' })
  @MaxLength(8, { message: 'La divisa no es válida' })
  currency?: string;
}
