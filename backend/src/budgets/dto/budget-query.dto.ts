import { IsOptional, IsString, Matches } from 'class-validator';

export class BudgetQueryDto {
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}$/, { message: 'El mes debe tener el formato YYYY-MM' })
  month?: string;
}
