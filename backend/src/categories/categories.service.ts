import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity, type TransactionType } from './entities/category.entity';

const DEFAULT_CATEGORIES: Array<{
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
}> = [
  { name: 'Alimentación', type: 'expense', color: '#10b981', icon: 'cart' },
  { name: 'Vivienda', type: 'expense', color: '#3b82f6', icon: 'home' },
  { name: 'Transporte', type: 'expense', color: '#f59e0b', icon: 'truck' },
  { name: 'Ocio', type: 'expense', color: '#8b5cf6', icon: 'film' },
  { name: 'Salud', type: 'expense', color: '#ef4444', icon: 'heart' },
  { name: 'Educación', type: 'expense', color: '#06b6d4', icon: 'book' },
  { name: 'Compras', type: 'expense', color: '#ec4899', icon: 'bag' },
  { name: 'Facturas', type: 'expense', color: '#f97316', icon: 'bolt' },
  { name: 'Otros gastos', type: 'expense', color: '#6b7280', icon: 'dots' },
  { name: 'Nómina', type: 'income', color: '#22c55e', icon: 'briefcase' },
  { name: 'Freelance', type: 'income', color: '#14b8a6', icon: 'laptop' },
  { name: 'Rendimientos', type: 'income', color: '#6366f1', icon: 'trending-up' },
  { name: 'Otros ingresos', type: 'income', color: '#94a3b8', icon: 'plus' },
];

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoriesRepository: Repository<CategoryEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.categoriesRepository.count();
    if (count === 0) {
      await this.categoriesRepository.save(
        DEFAULT_CATEGORIES.map((category) =>
          this.categoriesRepository.create(category),
        ),
      );
    }
  }

  findAll(): Promise<CategoryEntity[]> {
    return this.categoriesRepository.find({ order: { id: 'ASC' } });
  }

  findById(id: number): Promise<CategoryEntity | null> {
    return this.categoriesRepository.findOne({ where: { id } });
  }
}
