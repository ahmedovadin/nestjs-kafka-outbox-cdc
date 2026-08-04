export const ORDER_CREATED = 'order.created';
export const INVENTORY_RESERVED = 'inventory.reserved';
export const INVENTORY_REJECTED = 'inventory.rejected';

export interface InventoryReservedEvent {
  orderId: string;
}

export interface InventoryRejectedEvent {
  orderId: string;
  reason: string;
}
