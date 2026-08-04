import { Module } from '@nestjs/common';
import { OrdersController } from './orders/orders.controller';
import { OrdersEventsController } from './orders/orders.events.controller';
import { OrdersService } from './orders/orders.service';
import { PrismaService } from './prisma/prisma.service';

@Module({
  controllers: [OrdersController, OrdersEventsController],
  providers: [OrdersService, PrismaService],
})
export class AppModule {}
