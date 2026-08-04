import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  INVENTORY_REJECTED,
  INVENTORY_RESERVED,
} from '../contracts';

const SEED_STOCK: Array<{ productId: string; quantity: number }> = [
  { productId: 'book', quantity: 10 },
  { productId: 'laptop', quantity: 3 },
];

@Injectable()
export class InventoryService implements OnModuleInit {
  private readonly logger = new Logger(InventoryService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    for (const item of SEED_STOCK) {
      await this.prisma.stockItem.upsert({
        where: { productId: item.productId },
        update: {},
        create: item,
      });
    }
  }

  getStock(): Promise<Array<{ productId: string; quantity: number }>> {
    return this.prisma.stockItem.findMany({ orderBy: { productId: 'asc' } });
  }

  async reserve(orderId: string, productId: string, quantity: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const already = await tx.processedOrder.findUnique({ where: { orderId } });
      if (already) {
        this.logger.warn(`duplicate order ${orderId} ignored`);
        return;
      }
      await tx.processedOrder.create({ data: { orderId } });

      const item = await tx.stockItem.findUnique({ where: { productId } });
      const available = item?.quantity ?? 0;

      if (available < quantity) {
        const reason = `not enough stock for ${productId} (need ${quantity}, have ${available})`;
        await tx.outboxEvent.create({
          data: {
            aggregatetype: INVENTORY_REJECTED,
            aggregateid: orderId,
            type: 'InventoryRejected',
            payload: { orderId, reason },
          },
        });
        this.logger.warn(`order ${orderId} rejected: ${reason}`);
        return;
      }

      await tx.stockItem.update({
        where: { productId },
        data: { quantity: available - quantity },
      });
      await tx.outboxEvent.create({
        data: {
          aggregatetype: INVENTORY_RESERVED,
          aggregateid: orderId,
          type: 'InventoryReserved',
          payload: { orderId },
        },
      });
      this.logger.log(`order ${orderId}: reserved ${quantity} x ${productId} (left ${available - quantity})`);
    });
  }
}
