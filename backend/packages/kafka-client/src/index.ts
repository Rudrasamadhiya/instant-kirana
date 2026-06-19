import { Kafka, Producer, Consumer, EachMessagePayload, ProducerRecord } from 'kafkajs';
import { logger } from '@kirana/common';

let kafka: Kafka | null = null;
let producer: Producer | null = null;

export function getKafka(): Kafka {
  if (!kafka) {
    kafka = new Kafka({
      clientId: process.env.SERVICE_NAME ?? 'kirana-service',
      brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
      retry: { retries: 8, initialRetryTime: 300, factor: 0.2 },
    });
  }
  return kafka;
}

// ─── Producer (singleton) ─────────────────────────────────
export async function getProducer(): Promise<Producer> {
  if (!producer) {
    producer = getKafka().producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000,
    });
    await producer.connect();
    logger.info('Kafka producer connected');
  }
  return producer;
}

// ─── Publish helper ───────────────────────────────────────
export async function publish(
  topic: string,
  payload: unknown,
  key?: string,
): Promise<void> {
  const p = await getProducer();
  const record: ProducerRecord = {
    topic,
    messages: [
      {
        key: key ?? null,
        value: JSON.stringify(payload),
        timestamp: Date.now().toString(),
      },
    ],
  };
  await p.send(record);
  logger.debug({ topic, key }, 'Kafka event published');
}

// ─── Consumer factory ─────────────────────────────────────
export async function createConsumer(
  groupId: string,
  topics: string[],
  handler: (topic: string, payload: unknown) => Promise<void>,
): Promise<Consumer> {
  const consumer = getKafka().consumer({ groupId, sessionTimeout: 30000 });
  await consumer.connect();
  await consumer.subscribe({ topics, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ topic, message }: EachMessagePayload) => {
      try {
        const value = message.value?.toString();
        if (!value) return;
        const parsed = JSON.parse(value);
        await handler(topic, parsed);
      } catch (err) {
        logger.error({ topic, err }, 'Failed to process Kafka message');
      }
    },
  });

  logger.info({ groupId, topics }, 'Kafka consumer started');
  return consumer;
}

export { Kafka };
