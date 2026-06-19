import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import { createClient } from 'redis';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { createConsumer, publish, TOPICS } from '@kirana/kafka-client';
import { deliveryRoutes } from './routes';
import { handleAssignment } from './assignment';

process.env.SERVICE_NAME = 'delivery-service';

const app = express();
const httpServer = createServer(app);
const PORT = Number(process.env.PORT ?? 3007);

export const db = new Pool({ connectionString: process.env.DB_URL });
export const redis = createClient({ url: process.env.REDIS_URL });

// ─── Socket.IO for real-time location ────────────────────
export const io = new SocketServer(httpServer, {
  cors: { origin: '*' },
  transports: ['websocket'],
});

io.on('connection', socket => {
  const partnerId = socket.handshake.query.partnerId as string;
  if (partnerId) {
    socket.join(`partner:${partnerId}`);
    logger.info({ partnerId }, 'Delivery partner connected via WS');
  }

  // Partner sends their location every 5s
  socket.on('location', async (data: { lat: number; lng: number }) => {
    if (!partnerId) return;
    // Store in Redis Geo
    await redis.geoAdd('delivery:locations', { longitude: data.lng, latitude: data.lat, member: partnerId });
    await redis.set(`partner:loc:${partnerId}`, JSON.stringify(data), { EX: 60 });

    // Publish to Kafka for analytics & customer tracking
    await publish(TOPICS.DELIVERY_LOCATION, { deliveryPartnerId: partnerId, ...data, timestamp: new Date().toISOString() });
  });

  socket.on('disconnect', () => {
    logger.info({ partnerId }, 'Delivery partner disconnected');
  });
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/delivery', deliveryRoutes);
app.get('/health', (_req, res) => res.json({ ok: true, service: 'delivery-service' }));
app.use(errorHandler);

async function boot() {
  await redis.connect();
  await db.query('SELECT 1');

  // When order is placed, find nearby available rider and assign
  await createConsumer(
    'delivery-service-group',
    [TOPICS.ORDER_PACKED],
    async (_topic, payload: any) => {
      await handleAssignment(payload);
    },
  );

  httpServer.listen(PORT, () => logger.info({ port: PORT }, 'delivery-service ready (HTTP + WS)'));
}

boot().catch(err => { logger.error(err, 'delivery-service failed'); process.exit(1); });
