import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type TransactionType = 'income' | 'expense';

@Entity('categories')
export class CategoryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 60 })
  name!: string;

  @Column({ type: 'varchar', length: 16 })
  type!: TransactionType;

  @Column({ length: 16 })
  color!: string;

  @Column({ length: 32 })
  icon!: string;
}
