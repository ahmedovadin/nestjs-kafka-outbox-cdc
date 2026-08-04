import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { InventoryService } from './inventory.service';
import { ORDER_CREATED, OrderCreatedEvent } from '../contracts';

@Controller()
export class InventoryEventsController {
  constructor(private readonly inventory: InventoryService) {}

  @EventPattern(ORDER_CREATED)
  async onOrderCreated(@Payload() data: OrderCreatedEvent): Promise<void> {
    await this.inventory.reserve(data.orderId, data.productId, data.quantity);
  }
}
