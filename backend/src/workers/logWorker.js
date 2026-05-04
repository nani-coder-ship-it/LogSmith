import { Worker } from 'bullmq';
import { Log } from '../models/Log.js';
import { connectDB } from '../config/db.js';

// Worker runs independently, so it needs to ensure DB is connected
connectDB();

const logWorker = new Worker('logs', async job => {
  try {
    const logData = job.data;
    
    // Save to MongoDB
    const log = await Log.create(logData);
    
    // In a real app, we might also emit this via Socket.io to the dashboard
    global.io?.to(logData.project.toString()).emit('new-log', log);
    
    return log._id;
  } catch (error) {
    console.error('Error processing log job:', error);
    throw error;
  }
}, {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  }
});

logWorker.on('completed', (job) => {
  // console.log(`Job ${job.id} has completed!`);
});

logWorker.on('failed', (job, err) => {
  console.error(`Job ${job.id} has failed with ${err.message}`);
});

export default logWorker;
