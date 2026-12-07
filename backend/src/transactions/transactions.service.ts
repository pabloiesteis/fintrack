import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import type { TransactionType } from '../categories/entities/category.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionEntity } from './entities/transaction.entity';

export interface TransactionResponse {
  id: number;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  categoryId: number;
  notes: string | null;
  createdAt: string;
}

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly transactionsRepository: Repository<TransactionEntity>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(
    userId: number,
    query: TransactionQueryDto,
  ): Promise<TransactionResponse[]> {
    const qb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .where('transaction.userId = :userId', { userId });

    if (query.month) {
      qb.andWhere('transaction.date LIKE :monthPrefix', {
        monthPrefix: `${query.month}-%`,
      });
    }
    if (query.type) {
      qb.andWhere('transaction.type = :type', { type: query.type });
    }
    if (query.categoryId) {
      qb.andWhere('transaction.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }
    if (query.from) {
      qb.andWhere('transaction.date >= :from', { from: query.from });
    }
    if (query.to) {
      qb.andWhere('transaction.date <= :to', { to: query.to });
    }
    if (query.search?.trim()) {
      const search = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(transaction.description) LIKE :search OR LOWER(COALESCE(transaction.notes, \'\')) LIKE :search)',
        { search },
      );
    }

    const items = await qb
      .orderBy('transaction.date', 'DESC')
      .addOrderBy('transaction.id', 'DESC')
      .getMany();

    return items.map((item) => this.toResponse(item));
  }

  async create(
    userId: number,
    dto: CreateTransactionDto,
  ): Promise<TransactionResponse> {
    await this.assertValidCategory(dto.categoryId, dto.type);

    const entity = this.transactionsRepository.create({
      type: dto.type,
      amount: Number(dto.amount),
      description: dto.description.trim(),
      date: dto.date,
      categoryId: dto.categoryId,
      notes: dto.notes ?? null,
      userId,
    });

    const saved = await this.transactionsRepository.save(entity);
    return this.toResponse(saved);
  }

  async createBulk(
    userId: number,
    items: CreateTransactionDto[],
  ): Promise<TransactionResponse[]> {
    const categories = await this.categoriesService.findAll();
    const categoryById = new Map(categories.map((c) => [c.id, c]));

    items.forEach((item, index) => {
      const category = categoryById.get(item.categoryId);
      if (!category) {
        throw new BadRequestException(
          `Fila ${index + 1}: la categoría seleccionada no existe`,
        );
      }
      if (category.type !== item.type) {
        throw new BadRequestException(
          `Fila ${index + 1}: la categoría «${category.name}» no corresponde al tipo ${item.type}`,
        );
      }
    });

    const saved = await this.transactionsRepository.manager.transaction(
      async (manager) => {
        const repo = manager.getRepository(TransactionEntity);
        const entities = items.map((dto) =>
          repo.create({
            type: dto.type,
            amount: Number(dto.amount),
            description: dto.description.trim(),
            date: dto.date,
            categoryId: dto.categoryId,
            notes: dto.notes ?? null,
            userId,
          }),
        );
        return repo.save(entities);
      },
    );

    return saved.map((entity) => this.toResponse(entity));
  }

  async update(
    userId: number,
    id: number,
    dto: UpdateTransactionDto,
  ): Promise<TransactionResponse> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id, userId },
    });
    if (!transaction) {
      throw new NotFoundException('La transacción no existe');
    }

    const nextType = dto.type ?? transaction.type;
    const nextCategoryId = dto.categoryId ?? transaction.categoryId;
    await this.assertValidCategory(nextCategoryId, nextType);

    transaction.type = nextType;
    transaction.categoryId = nextCategoryId;
    if (dto.amount !== undefined) transaction.amount = Number(dto.amount);
    if (dto.description !== undefined) {
      transaction.description = dto.description.trim();
    }
    if (dto.date !== undefined) transaction.date = dto.date;
    if (dto.notes !== undefined) transaction.notes = dto.notes;

    const saved = await this.transactionsRepository.save(transaction);
    return this.toResponse(saved);
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.transactionsRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('La transacción no existe');
    }
  }

  private async assertValidCategory(
    categoryId: number,
    type: TransactionType,
  ): Promise<void> {
    const category = await this.categoriesService.findById(categoryId);
    if (!category) {
      throw new BadRequestException('La categoría seleccionada no existe');
    }
    if (category.type !== type) {
      throw new BadRequestException(
        'La categoría no corresponde al tipo de transacción',
      );
    }
  }

  private toResponse(entity: TransactionEntity): TransactionResponse {
    return {
      id: entity.id,
      type: entity.type,
      amount: Number(entity.amount),
      description: entity.description,
      date: entity.date,
      categoryId: entity.categoryId,
      notes: entity.notes ?? null,
      createdAt:
        entity.createdAt instanceof Date
          ? entity.createdAt.toISOString()
          : String(entity.createdAt),
    };
  }
}
