import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';
import type { TransactionType } from '../../categories/entities/category.entity';

export class TransactionQueryDto {
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}$/, { message: 'El mes debe tener formato YYYY-MM' })
  month?: string;

  @IsOptional()
  @IsIn(['income', 'expense'], {
    message: 'El tipo debe ser income o expense',
  })
  type?: TransactionType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  categoryId?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'El parámetro from debe tener formato YYYY-MM-DD',
  })
  from?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'El parámetro to debe tener formato YYYY-MM-DD',
  })
  to?: string;
}
