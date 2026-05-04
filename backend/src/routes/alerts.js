import express from 'express';
import { AlertRule } from '../models/AlertRule.js';
import { Project } from '../models/Project.js';
import { Organization } from '../models/Organization.js';
import { protect } from '../middleware/auth.js';
import { z } from 'zod';

const router = express.Router();

router.use(protect);

const verifyProjectAccess = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.body.project;
    if (!projectId) return res.status(400).json({ error: 'Project ID is required' });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const org = await Organization.findById(project.organization);
    const isMember = org.members.some(member => member.user.toString() === req.user._id.toString());
    
    if (!isMember) return res.status(403).json({ error: 'Not authorized for this project' });
    
    req.project = project;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error verifying access' });
  }
};

const ruleSchema = z.object({
  project: z.string(),
  name: z.string().min(1, 'Name is required'),
  condition: z.object({
    level: z.enum(['info', 'warn', 'error', 'debug', 'fatal', 'any']),
    query: z.string().optional(),
    threshold: z.number().min(1),
    timeWindowMin: z.number().min(1),
  }),
  action: z.object({
    type: z.enum(['email', 'webhook']),
    target: z.string().min(1, 'Target is required'),
  }),
  isActive: z.boolean().optional(),
});

// Get all rules for a project
router.get('/project/:projectId', verifyProjectAccess, async (req, res) => {
  try {
    const rules = await AlertRule.find({ project: req.params.projectId });
    res.status(200).json({ status: 'success', data: { rules } });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching rules' });
  }
});

// Create a rule
router.post('/', verifyProjectAccess, async (req, res) => {
  try {
    const validatedData = ruleSchema.parse(req.body);
    
    const rule = await AlertRule.create(validatedData);
    res.status(201).json({ status: 'success', data: { rule } });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Server error creating rule' });
  }
});

// Delete a rule
router.delete('/:ruleId', async (req, res) => {
  try {
    const rule = await AlertRule.findById(req.params.ruleId);
    if (!rule) return res.status(404).json({ error: 'Rule not found' });
    
    req.params.projectId = rule.project.toString();
    
    // Manual inline verification for delete route
    const project = await Project.findById(rule.project);
    const org = await Organization.findById(project.organization);
    const isMember = org.members.some(member => member.user.toString() === req.user._id.toString());
    
    if (!isMember) return res.status(403).json({ error: 'Not authorized for this project' });
    
    await AlertRule.findByIdAndDelete(req.params.ruleId);
    
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    res.status(500).json({ error: 'Server error deleting rule' });
  }
});

export default router;
