import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { OrdersService } from './orders.service';

interface CreateOrderDto {
  productId: string;
  quantity: number;
  userId: string;
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@Body() body: CreateOrderDto) {
    return this.orders.create(body);
  }

  @Get()
  findAll() {
    return this.orders.findAll();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.orders.get(id);
  }
}
