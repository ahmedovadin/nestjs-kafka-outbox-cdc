export const ORDER_CREATED = 'order.created';
export const INVENTORY_RESERVED = 'inventory.reserved';
export const INVENTORY_REJECTED = 'inventory.rejected';

export interface OrderCreatedEvent {
  orderId: string;
  productId: string;
  quantity: number;
  userId: string;
}
