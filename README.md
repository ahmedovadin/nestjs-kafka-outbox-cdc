# nestjs-kafka-outbox-cdc

Два сервиса общаются через Kafka. Один принимает заказ, второй резервирует товар на складе через события, без прямых вызовов между сервисами.

Ключевое: события в Kafka отправляет Debezium из таблицы OutboxEvent. Сам сервис в Kafka ничего не пишет, только сохраняет в свою базу заказ и рядом запись о событии, а Debezium читает изменения базы.

## Стек

Node.js, TypeScript, NestJS, PostgreSQL, Prisma, Kafka, Kafka Connect + Debezium, Docker

## Топики

- `order.created` - отправляет order-service
- `inventory.reserved` - отправляет inventory-service
- `inventory.rejected` - отправляет inventory-service

Во все топики сообщения кладёт Debezium, читая таблицу OutboxEvent соответствующего сервиса.

## Запуск

1. Поднять инфраструктуру:

```bash
docker compose up -d
```

2. Прогнать миграции в каждом сервисе:

```bash
cd services/order-service     && npm i && npm run prisma:migrate
cd services/inventory-service && npm i && npm run prisma:migrate
```

3. Зарегистрировать Debezium-коннекторы (из корня проекта):

```bash
bash debezium/register.sh
```

4. Запустить сервисы:

```bash
cd services/order-service     && npm run start:dev   # http://localhost:3001
cd services/inventory-service && npm run start:dev   # http://localhost:3002
```

## Проверка

Посмотреть остатки на складе:

```bash
curl http://localhost:3002/inventory
```

Создать заказ. В ответ придёт статус PENDING, а через пару секунд заказ станет CONFIRMED, и остаток на складе уменьшится:

```bash
curl -X POST http://localhost:3001/orders -H "Content-Type: application/json" \
  -d '{"productId":"book","quantity":2,"userId":"u-1"}'

curl http://localhost:3001/orders
```

Если заказать больше, чем есть на складе, заказ станет REJECTED:

```bash
curl -X POST http://localhost:3001/orders -H "Content-Type: application/json" \
  -d '{"productId":"laptop","quantity":5,"userId":"u-2"}'
```
