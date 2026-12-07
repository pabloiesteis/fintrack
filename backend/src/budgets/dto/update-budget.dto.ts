import { Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';

export class UpdateBudgetDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría no es válida' })
  @IsPositive({ message: 'La categoría no es válida' })
  categoryId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El importe debe ser un número válido' })
  @IsPositive({ message: 'El importe debe ser mayor que cero' })
  amount?: number;

  @IsOptional()
  @IsString({ message: 'El mes no es válido' })
  @Matches(/^\d{4}-\d{2}$/, { message: 'El mes debe tener el formato YYYY-MM' })
  month?: string;
}
