import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { CreateTransactionDto } from './create-transaction.dto';

export class ImportTransactionsDto {
  @IsArray({ message: 'Debe enviarse una lista de transacciones' })
  @ArrayMinSize(1, { message: 'Debe haber al menos una transacción para importar' })
  @ArrayMaxSize(1000, {
    message: 'No se pueden importar más de 1.000 transacciones a la vez',
  })
  @ValidateNested({ each: true })
  @Type(() => CreateTransactionDto)
  items!: CreateTransactionDto[];
}
