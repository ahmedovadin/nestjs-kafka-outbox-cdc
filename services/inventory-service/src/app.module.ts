import { Module } from '@nestjs/common';
import { InventoryController } from './inventory/inventory.controller';
import { InventoryEventsController } from './inventory/inventory.events.controller';
import { InventoryService } from './inventory/inventory.service';
import { PrismaService } from './prisma/prisma.service';

@Module({
  controllers: [InventoryController, InventoryEventsController],
  providers: [InventoryService, PrismaService],
})
export class AppModule {}
