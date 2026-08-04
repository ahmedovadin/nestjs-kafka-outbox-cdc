import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Kafka } from 'kafkajs';
import { AppModule } from './app.module';
import { INVENTORY_REJECTED, INVENTORY_RESERVED, ORDER_CREATED } from './contracts';

const KAFKA_BROKER = process.env.KAFKA_BROKER ?? 'localhost:29092';
const HTTP_PORT = Number(process.env.PORT ?? 3002);

async function ensureTopics(): Promise<void> {
  const admin = new Kafka({ clientId: 'inventory-topic-init', brokers: [KAFKA_BROKER] }).admin();
  await admin.connect();
  await admin.createTopics({
    waitForLeaders: true,
    topics: [ORDER_CREATED, INVENTORY_RESERVED, INVENTORY_REJECTED].map((topic) => ({
      topic,
      numPartitions: 1,
    })),
  });
  await admin.disconnect();
}

async function bootstrap(): Promise<void> {
  await ensureTopics();

  const app = await NestFactory.create(AppModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: { clientId: 'inventory-service', brokers: [KAFKA_BROKER] },
      consumer: { groupId: 'inventory-service' },
      subscribe: { fromBeginning: true },
    },
  });

  await app.startAllMicroservices();
  await app.listen(HTTP_PORT);

  app.enableShutdownHooks();
  Logger.log(`inventory-service: HTTP on :${HTTP_PORT}, Kafka broker ${KAFKA_BROKER}`, 'Bootstrap');
}

void bootstrap();
