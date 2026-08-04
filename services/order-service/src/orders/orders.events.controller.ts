import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { OrdersService } from './orders.service';
import {
  INVENTORY_REJECTED,
  INVENTORY_RESERVED,
  InventoryRejectedEvent,
  InventoryReservedEvent,
} from '../contracts';

@Controller()
export class OrdersEventsController {
  constructor(private readonly orders: OrdersService) {}

  @EventPattern(INVENTORY_RESERVED)
  async onReserved(@Payload() data: InventoryReservedEvent): Promise<void> {
    await this.orders.markConfirmed(data.orderId);
  }

  @EventPattern(INVENTORY_REJECTED)
  async onRejected(@Payload() data: InventoryRejectedEvent): Promise<void> {
    await this.orders.markRejected(data.orderId, data.reason);
  }
}
