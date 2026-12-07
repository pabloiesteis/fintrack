import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { BudgetQueryDto } from './dto/budget-query.dto';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { BudgetEntity } from './entities/budget.entity';

export interface BudgetResponse {
  id: number;
  categoryId: number;
  amount: number;
  month: string;
}

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(BudgetEntity)
    private readonly budgetsRepository: Repository<BudgetEntity>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(
    userId: number,
    query: BudgetQueryDto,
  ): Promise<BudgetResponse[]> {
    const where = query.month ? { userId, month: query.month } : { userId };
    const items = await this.budgetsRepository.find({
      where,
      order: { categoryId: 'ASC' },
    });
    return items.map((item) => this.toResponse(item));
  }

  async create(userId: number, dto: CreateBudgetDto): Promise<BudgetResponse> {
    await this.assertValidExpenseCategory(dto.categoryId);

    const existing = await this.budgetsRepository.findOne({
      where: { userId, categoryId: dto.categoryId, month: dto.month },
    });
    if (existing) {
      throw new ConflictException(
        'Ya existe un presupuesto para esa categoría y mes',
      );
    }

    const entity = this.budgetsRepository.create({
      userId,
      categoryId: dto.categoryId,
      amount: Number(dto.amount),
      month: dto.month,
    });

    const saved = await this.budgetsRepository.save(entity);
    return this.toResponse(saved);
  }

  async update(
    userId: number,
    id: number,
    dto: UpdateBudgetDto,
  ): Promise<BudgetResponse> {
    const budget = await this.budgetsRepository.findOne({
      where: { id, userId },
    });
    if (!budget) {
      throw new NotFoundException('El presupuesto no existe');
    }

    const nextCategoryId = dto.categoryId ?? budget.categoryId;
    const nextMonth = dto.month ?? budget.month;
    await this.assertValidExpenseCategory(nextCategoryId);

    const duplicate = await this.budgetsRepository.findOne({
      where: {
        id: Not(id),
        userId,
        categoryId: nextCategoryId,
        month: nextMonth,
      },
    });
    if (duplicate) {
      throw new ConflictException(
        'Ya existe un presupuesto para esa categoría y mes',
      );
    }

    budget.categoryId = nextCategoryId;
    budget.month = nextMonth;
    if (dto.amount !== undefined) budget.amount = Number(dto.amount);

    const saved = await this.budgetsRepository.save(budget);
    return this.toResponse(saved);
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.budgetsRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('El presupuesto no existe');
    }
  }

  private async assertValidExpenseCategory(categoryId: number): Promise<void> {
    const category = await this.categoriesService.findById(categoryId);
    if (!category) {
      throw new BadRequestException('La categoría seleccionada no existe');
    }
    if (category.type !== 'expense') {
      throw new BadRequestException(
        'Solo se pueden crear presupuestos para categorías de gasto',
      );
    }
  }

  private toResponse(entity: BudgetEntity): BudgetResponse {
    return {
      id: entity.id,
      categoryId: entity.categoryId,
      amount: Number(entity.amount),
      month: entity.month,
    };
  }
}
