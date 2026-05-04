import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import ingestRoutes from './routes/ingest.js';
import alertRoutes from './routes/alerts.js';
import logRoutes from './routes/logs.js';
import './workers/logWorker.js';
import './workers/alertWorker.js';
import { createServer } from 'http';
import { initSocket } from './config/socket.js';

const app = express();
const httpServer = createServer(app);
const io = initSocket(httpServer);

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/ingest', ingestRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/logs', logRoutes);
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'LogSmith API is running' });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await connectRedis();
  
  httpServer.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();
