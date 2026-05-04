import express from 'express';
import { Project } from '../models/Project.js';
import { Organization } from '../models/Organization.js';
import { Log } from '../models/Log.js';
import { protect } from '../middleware/auth.js';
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

// Ingest logs via SDK/Agent
// Supports both `Authorization: Bearer <key>` and `x-api-key: <key>`
router.post('/:projectId', async (req, res) => {
  try {
    let apiKey = req.headers['x-api-key'];
    if (!apiKey && req.headers.authorization?.startsWith('Bearer ')) {
      apiKey = req.headers.authorization.split(' ')[1];
    }
    
    if (!apiKey) return res.status(401).json({ error: 'API key is required' });
    
    const project = await Project.findOne({ apiKey, _id: req.params.projectId });
    if (!project) return res.status(401).json({ error: 'Invalid API key or project ID' });
    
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

// Fetch historical logs (requires standard JWT Auth)
router.get('/:projectId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    
    // Verify user is in the organization
    const org = await Organization.findById(project.organization);
    const isMember = org.members.some(member => member.user.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ error: 'Not a member of this organization' });
    
    // Filtering & Pagination
    const { level, limit = 100, page = 1 } = req.query;
    const query = { project: req.params.projectId };
    
    if (level && level !== 'all') {
      query.level = level;
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const logs = await Log.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));
      
    const total = await Log.countDocuments(query);
      
    res.status(200).json({ 
      status: 'success', 
      data: { logs, total, pages: Math.ceil(total / parseInt(limit)) } 
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching logs' });
  }
});

export default router;
