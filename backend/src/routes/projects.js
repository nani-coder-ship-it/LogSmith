import express from 'express';
import { Project } from '../models/Project.js';
import { Organization } from '../models/Organization.js';
import { protect } from '../middleware/auth.js';
import crypto from 'crypto';
import { z } from 'zod';

const router = express.Router();

// All project routes require authentication
router.use(protect);

// Check if user is member of organization
const verifyOrgMembership = async (req, res, next) => {
  const orgId = req.params.orgId || req.body.organization;
  if (!orgId) return res.status(400).json({ error: 'Organization ID is required' });
  
  const org = await Organization.findById(orgId);
  if (!org) return res.status(404).json({ error: 'Organization not found' });
  
  const isMember = org.members.some(member => member.user.toString() === req.user._id.toString());
  if (!isMember) return res.status(403).json({ error: 'Not a member of this organization' });
  
  req.organization = org;
  next();
};

const projectSchema = z.object({
  name: z.string().min(2, 'Project name must be at least 2 characters'),
  organization: z.string(),
});

// Get all projects for an organization
router.get('/org/:orgId', verifyOrgMembership, async (req, res) => {
  try {
    const projects = await Project.find({ organization: req.params.orgId });
    res.status(200).json({ status: 'success', data: { projects } });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching projects' });
  }
});

// Create a new project
router.post('/', verifyOrgMembership, async (req, res) => {
  try {
    const validatedData = projectSchema.parse(req.body);
    
    const project = await Project.create({
      name: validatedData.name,
      organization: validatedData.organization,
    });
    
    res.status(201).json({ status: 'success', data: { project } });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    res.status(500).json({ error: 'Server error creating project' });
  }
});

// Rotate API Key
router.post('/:projectId/rotate-key', async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    
    // Verify membership
    const org = await Organization.findById(project.organization);
    const isMember = org.members.some(member => member.user.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ error: 'Not a member of this organization' });
    
    project.apiKey = 'ls_' + crypto.randomBytes(24).toString('hex');
    await project.save();
    
    res.status(200).json({ status: 'success', data: { project } });
  } catch (error) {
    res.status(500).json({ error: 'Server error rotating API key' });
  }
});

// Get a single project
router.get('/:projectId', async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    
    // Verify membership
    const org = await Organization.findById(project.organization);
    const isMember = org.members.some(member => member.user.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ error: 'Not a member of this organization' });
    
    res.status(200).json({ status: 'success', data: { project } });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching project' });
  }
});

// Delete a project
router.delete('/:projectId', async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    
    // Verify membership (ideally check for admin/owner role, but checking membership for now)
    const org = await Organization.findById(project.organization);
    const isMember = org.members.some(member => member.user.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ error: 'Not a member of this organization' });
    
    await Project.findByIdAndDelete(req.params.projectId);
    // Note: In a production app, you would also delete associated logs here or via a pre-remove hook on the Project model
    
    res.status(200).json({ status: 'success', message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error deleting project' });
  }
});

export default router;
