import express from 'express';
import { Project } from '../models/Project.js';
import { Queue } from 'bullmq';
import { z } from 'zod';

const router = express.Router();

const logQueue = new Queue('logs', {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  }
});

const logSchema = z.object({
  level: z.enum(['info', 'warn', 'error', 'debug', 'fatal']).optional().default('info'),
  message: z.string().min(1, 'Log message is required'),
  meta: z.record(z.any()).optional().default({}),
  timestamp: z.string().datetime().optional(),
});

const batchLogSchema = z.array(logSchema);

// Ingestion endpoint requires API key in headers
router.post('/', async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey) return res.status(401).json({ error: 'API key is required' });
    
    const project = await Project.findOne({ apiKey });
    if (!project) return res.status(401).json({ error: 'Invalid API key' });
    
    // Support both single log and batch of logs
    const logsData = Array.isArray(req.body) ? req.body : [req.body];
    const validatedLogs = batchLogSchema.parse(logsData);
    
    const logsWithProject = validatedLogs.map(log => ({
      ...log,
      project: project._id,
      timestamp: log.timestamp ? new Date(log.timestamp) : new Date(),
    }));
    
    // Add to BullMQ for processing
    await logQueue.addBulk(
      logsWithProject.map(log => ({
        name: 'ingest-log',
        data: log,
        opts: { removeOnComplete: true, removeOnFail: 100 }
      }))
    );
    
    res.status(202).json({ status: 'accepted', message: 'Logs queued for processing' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Server error during log ingestion' });
  }
});

export default router;
