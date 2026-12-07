import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { UpdateInvestmentDto } from './dto/update-investment.dto';
import {
  InvestmentEntity,
  type InvestmentType,
} from './entities/investment.entity';

export interface InvestmentResponse {
  id: number;
  symbol: string;
  name: string;
  type: InvestmentType;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  currency: string;
  createdAt: string;
}

const COINGECKO_IDS: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  ADA: 'cardano',
  XRP: 'ripple',
  BNB: 'binancecoin',
  DOT: 'polkadot',
  DOGE: 'dogecoin',
  AVAX: 'avalanche-2',
  LINK: 'chainlink',
  LTC: 'litecoin',
  MATIC: 'polygon-ecosystem-token',
  POL: 'polygon-ecosystem-token',
  UNI: 'uniswap',
  ATOM: 'cosmos',
  USDT: 'tether',
  USDC: 'usd-coin',
};

@Injectable()
export class InvestmentsService {
  private readonly logger = new Logger(InvestmentsService.name);

  constructor(
    @InjectRepository(InvestmentEntity)
    private readonly investmentsRepository: Repository<InvestmentEntity>,
  ) {}

  async findAll(userId: number): Promise<InvestmentResponse[]> {
    const items = await this.investmentsRepository.find({ where: { userId } });
    return this.sortByValue(items).map((item) => this.toResponse(item));
  }

  async create(
    userId: number,
    dto: CreateInvestmentDto,
  ): Promise<InvestmentResponse> {
    const entity = this.investmentsRepository.create({
      userId,
      symbol: dto.symbol.trim().toUpperCase(),
      name: dto.name.trim(),
      type: dto.type,
      quantity: Number(dto.quantity),
      buyPrice: Number(dto.buyPrice),
      currentPrice:
        dto.currentPrice && dto.currentPrice > 0
          ? Number(dto.currentPrice)
          : Number(dto.buyPrice),
      currency: dto.currency?.trim().toUpperCase() || 'EUR',
    });

    const saved = await this.investmentsRepository.save(entity);
    return this.toResponse(saved);
  }

  async update(
    userId: number,
    id: number,
    dto: UpdateInvestmentDto,
  ): Promise<InvestmentResponse> {
    const investment = await this.investmentsRepository.findOne({
      where: { id, userId },
    });
    if (!investment) {
      throw new NotFoundException('La posición no existe');
    }

    if (dto.symbol !== undefined) {
      investment.symbol = dto.symbol.trim().toUpperCase();
    }
    if (dto.name !== undefined) investment.name = dto.name.trim();
    if (dto.type !== undefined) investment.type = dto.type;
    if (dto.quantity !== undefined) investment.quantity = Number(dto.quantity);
    if (dto.buyPrice !== undefined) investment.buyPrice = Number(dto.buyPrice);
    if (dto.currentPrice !== undefined && dto.currentPrice > 0) {
      investment.currentPrice = Number(dto.currentPrice);
    }
    if (dto.currency !== undefined) {
      investment.currency = dto.currency.trim().toUpperCase();
    }

    const saved = await this.investmentsRepository.save(investment);
    return this.toResponse(saved);
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.investmentsRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('La posición no existe');
    }
  }

  /**
   * Actualiza las cotizaciones de criptomonedas consultando CoinGecko en EUR.
   * Si el servicio externo no responde o un activo no está disponible, conserva
   * el precio guardado para no interrumpir la cartera del usuario.
   */
  async refreshQuotes(userId: number): Promise<InvestmentResponse[]> {
    const items = await this.investmentsRepository.find({ where: { userId } });
    if (!items.length) return [];

    const cryptoItems = items.filter((item) => item.type === 'crypto');
    const symbolToCoinId = new Map<string, string>();
    for (const item of cryptoItems) {
      const symbol = item.symbol.toUpperCase();
      const coinId = COINGECKO_IDS[symbol];
      if (coinId) {
        symbolToCoinId.set(symbol, coinId);
      }
    }

    if (symbolToCoinId.size > 0) {
      const uniqueIds = [...new Set(symbolToCoinId.values())];
      const quotes = await this.fetchCoinGeckoPrices(uniqueIds);

      const updated: InvestmentEntity[] = [];
      for (const item of cryptoItems) {
        const coinId = symbolToCoinId.get(item.symbol.toUpperCase());
        const currency = (item.currency || 'EUR').toLowerCase();
        const price = coinId ? quotes[coinId]?.[currency] : undefined;
        if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
          item.currentPrice = Number(price.toFixed(4));
          updated.push(item);
        }
      }

      if (updated.length > 0) {
        await this.investmentsRepository.save(updated);
      }
    }

    return this.sortByValue(items).map((item) => this.toResponse(item));
  }

  private async fetchCoinGeckoPrices(
    ids: string[],
  ): Promise<Record<string, Record<string, number>>> {
    const url = new URL('https://api.coingecko.com/api/v3/simple/price');
    url.searchParams.set('ids', ids.join(','));
    url.searchParams.set('vs_currencies', 'eur,usd');

    try {
      const response = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        this.logger.warn(
          `CoinGecko respondió con estado ${response.status}; se conservan las cotizaciones actuales.`,
        );
        return {};
      }
      return (await response.json()) as Record<string, Record<string, number>>;
    } catch (error) {
      this.logger.warn(
        `No se pudo consultar CoinGecko (${error instanceof Error ? error.message : 'error de red'}); se conservan las cotizaciones actuales.`,
      );
      return {};
    }
  }

  private sortByValue(items: InvestmentEntity[]): InvestmentEntity[] {
    return [...items].sort(
      (a, b) =>
        Number(b.quantity) * Number(b.currentPrice) -
        Number(a.quantity) * Number(a.currentPrice),
    );
  }

  private toResponse(entity: InvestmentEntity): InvestmentResponse {
    return {
      id: entity.id,
      symbol: entity.symbol,
      name: entity.name,
      type: entity.type,
      quantity: Number(entity.quantity),
      buyPrice: Number(entity.buyPrice),
      currentPrice: Number(entity.currentPrice),
      currency: entity.currency,
      createdAt:
        entity.createdAt instanceof Date
          ? entity.createdAt.toISOString()
          : String(entity.createdAt),
    };
  }
}
