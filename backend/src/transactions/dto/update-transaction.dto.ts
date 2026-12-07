import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import type { TransactionType } from '../../categories/entities/category.entity';

export class UpdateTransactionDto {
  @IsOptional()
  @IsIn(['income', 'expense'], {
    message: 'El tipo de transacción debe ser income o expense',
  })
  type?: TransactionType;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El importe debe ser un número válido' })
  @IsPositive({ message: 'El importe debe ser mayor que cero' })
  amount?: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'La descripción es obligatoria' })
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @MaxLength(120, { message: 'La descripción no puede superar 120 caracteres' })
  description?: string;

  @IsOptional()
  @IsString({ message: 'La fecha no es válida' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha debe tener el formato YYYY-MM-DD',
  })
  date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría no es válida' })
  @IsPositive({ message: 'La categoría no es válida' })
  categoryId?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === null || value === undefined) return null;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length ? trimmed : null;
    }
    return value;
  })
  @IsString({ message: 'Las notas deben ser texto' })
  @MaxLength(300, { message: 'Las notas no pueden superar 300 caracteres' })
  notes?: string | null;
}
