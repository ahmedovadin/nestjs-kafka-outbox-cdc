import {Injectable, Logger, NotFoundException} from '@nestjs/common';
import { Order } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ORDER_CREATED } from '../contracts';

interface CreateOrderInput {
  productId: string;
  quantity: number;
  userId: string;
}

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateOrderInput): Promise<Order> {
    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: { ...input, status: 'PENDING' },
      });

      await tx.outboxEvent.create({
        data: {
          aggregatetype: ORDER_CREATED,
          aggregateid: created.id,
          type: 'OrderCreated',
          payload: {
            orderId: created.id,
            productId: created.productId,
            quantity: created.quantity,
            userId: created.userId,
          },
        },
      });

      return created;
    });

    this.logger.log(`order ${order.id} created (PENDING) + outbox`);
    return order;
  }

  findAll(): Promise<Order[]> {
    return this.prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async get(id: string): Promise<Order> {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException(`order ${id} not found`);
    return order;
  }

  async markConfirmed(id: string): Promise<void> {
    await this.prisma.order.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: 'CONFIRMED' },
    });
    this.logger.log(`order ${id} CONFIRMED`);
  }

  async markRejected(id: string, reason: string): Promise<void> {
    await this.prisma.order.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: 'REJECTED', reason },
    });
    this.logger.warn(`order ${id} REJECTED: ${reason}`);
  }
}
