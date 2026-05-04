import { Worker, Queue } from 'bullmq';
import { AlertRule } from '../models/AlertRule.js';
import { Log } from '../models/Log.js';
import { Notification } from '../models/Notification.js';
import { connectDB } from '../config/db.js';
import axios from 'axios';

connectDB();

// We'll create a queue just for the alert evaluation jobs
export const alertEvalQueue = new Queue('alert-eval', {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  }
});

// Run this job every minute
alertEvalQueue.add('evaluate-rules', {}, {
  repeat: {
    pattern: '* * * * *', // Every minute
  }
});

const evaluateRule = async (rule) => {
  const timeWindowMs = rule.condition.timeWindowMin * 60 * 1000;
  const since = new Date(Date.now() - timeWindowMs);
  
  const query = {
    project: rule.project,
    timestamp: { $gte: since }
  };
  
  if (rule.condition.level !== 'any') {
    query.level = rule.condition.level;
  }
  
  if (rule.condition.query) {
    query.message = { $regex: rule.condition.query, $options: 'i' };
  }
  
  const matchCount = await Log.countDocuments(query);
  
  if (matchCount >= rule.condition.threshold) {
    // Check if we already triggered this recently to avoid spam (e.g. cooldown of timeWindowMin)
    if (rule.lastTriggeredAt && (Date.now() - rule.lastTriggeredAt.getTime() < timeWindowMs)) {
      return; // Cooldown active
    }
    
    // Trigger alert
    const message = `Alert: Rule "${rule.name}" triggered. ${matchCount} logs matched in the last ${rule.condition.timeWindowMin} minutes.`;
    
    const notification = await Notification.create({
      project: rule.project,
      rule: rule._id,
      message,
    });
    
    // Process action
    try {
      if (rule.action.type === 'webhook') {
        await axios.post(rule.action.target, {
          ruleId: rule._id,
          ruleName: rule.name,
          message,
          matchCount,
          timestamp: new Date().toISOString()
        });
      } else if (rule.action.type === 'email') {
        // Mock email sending
        console.log(`[EMAIL MOCK] Sending alert to ${rule.action.target}: ${message}`);
      }
      
      notification.status = 'sent';
      await notification.save();
      
      rule.lastTriggeredAt = new Date();
      await rule.save();
      
    } catch (error) {
      console.error(`Failed to send notification for rule ${rule._id}:`, error.message);
      notification.status = 'failed';
      notification.error = error.message;
      await notification.save();
    }
  }
};

const alertWorker = new Worker('alert-eval', async job => {
  if (job.name === 'evaluate-rules') {
    try {
      const activeRules = await AlertRule.find({ isActive: true });
      for (const rule of activeRules) {
        await evaluateRule(rule);
      }
    } catch (error) {
      console.error('Error evaluating rules:', error);
    }
  }
}, {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  }
});

alertWorker.on('failed', (job, err) => {
  console.error(`Alert Worker Job ${job.id} failed with ${err.message}`);
});

export default alertWorker;
