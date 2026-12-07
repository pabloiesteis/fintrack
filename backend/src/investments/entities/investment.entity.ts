import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';

export type InvestmentType = 'stock' | 'etf' | 'crypto';

@Entity('investments')
export class InvestmentEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 16 })
  symbol!: string;

  @Column({ length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 16 })
  type!: InvestmentType;

  @Column({ type: 'real' })
  quantity!: number;

  @Column({ name: 'buy_price', type: 'real' })
  buyPrice!: number;

  @Column({ name: 'current_price', type: 'real' })
  currentPrice!: number;

  @Column({ length: 8, default: 'EUR' })
  currency!: string;

  @Column({ name: 'user_id', type: 'integer' })
  userId!: number;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
