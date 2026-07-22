import { Router } from 'express';
import type { Request, Response } from 'express';
import { insertSubmission, getSubmissions, getSubmissionById } from '../db.js';
import { sendSubmissionEmail } from '../mailer.js';
import type { Submission, ApiResponse } from '../types.js';

const router = Router();

// Validate submission data
function validateSubmission(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters');
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Valid email is required');
  }

  if (!data.phone || !/^[\d\s\-\+\(\)]+$/.test(data.phone)) {
    errors.push('Valid phone number is required');
  }

  if (!data.service || typeof data.service !== 'string' || data.service.trim().length < 2) {
    errors.push('Service selection is required');
  }

  if (!data.location || typeof data.location !== 'string' || data.location.trim().length < 2) {
    errors.push('Location is required');
  }

  if (!['normal', 'urgent', 'emergency'].includes(data.urgency)) {
    errors.push('Invalid urgency level');
  }

  return { valid: errors.length === 0, errors };
}

// POST /api/submit-quote
router.post('/submit-quote', async (req: Request, res: Response) => {
  try {
    const validation = validateSubmission(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: validation.errors.join('; '),
      } as ApiResponse);
    }

    const submission: Submission = {
      name: req.body.name.trim(),
      email: req.body.email.trim(),
      phone: req.body.phone.trim(),
      service: req.body.service.trim(),
      location: req.body.location.trim(),
      urgency: req.body.urgency || 'normal',
      message: req.body.message?.trim() || undefined,
      type: 'quote',
    };

    const id = await insertSubmission(submission);
    await sendSubmissionEmail(submission);

    res.status(201).json({
      success: true,
      message: 'Quote request submitted successfully. We will contact you shortly.',
      data: { id },
    } as ApiResponse);
  } catch (error) {
    console.error('Error submitting quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit quote request',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// POST /api/emergency-call
router.post('/emergency-call', async (req: Request, res: Response) => {
  try {
    const validation = validateSubmission(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: validation.errors.join('; '),
      } as ApiResponse);
    }

    const submission: Submission = {
      name: req.body.name.trim(),
      email: req.body.email.trim(),
      phone: req.body.phone.trim(),
      service: req.body.service.trim(),
      location: req.body.location.trim(),
      urgency: 'emergency',
      message: req.body.message?.trim() || 'Emergency call received',
      type: 'emergency',
    };

    const id = await insertSubmission(submission);
    await sendSubmissionEmail(submission);

    res.status(201).json({
      success: true,
      message: 'Emergency call logged. Our team will contact you immediately.',
      data: { id },
    } as ApiResponse);
  } catch (error) {
    console.error('Error logging emergency call:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log emergency call',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// POST /api/contact (for contact form)
router.post('/contact', async (req: Request, res: Response) => {
  try {
    // Contact form doesn't require service/location, make them optional
    if (!req.body.name || !req.body.email || !req.body.phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and phone are required',
      } as ApiResponse);
    }

    const submission: Submission = {
      name: req.body.name.trim(),
      email: req.body.email.trim(),
      phone: req.body.phone.trim(),
      service: req.body.service?.trim() || 'General Inquiry',
      location: req.body.location?.trim() || 'Not specified',
      urgency: 'normal',
      message: req.body.message?.trim() || undefined,
      type: 'contact',
    };

    const id = await insertSubmission(submission);
    await sendSubmissionEmail(submission);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully. We will get back to you soon.',
      data: { id },
    } as ApiResponse);
  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// GET /api/submissions (admin - requires API key)
router.get('/submissions', async (req: Request, res: Response) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey !== process.env.ADMIN_API_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      } as ApiResponse);
    }

    const limit = parseInt(req.query.limit as string) || 50;
    const submissions = await getSubmissions(limit);

    res.json({
      success: true,
      message: 'Submissions retrieved',
      data: submissions,
    } as ApiResponse);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// GET /api/submissions/:id (admin - requires API key)
router.get('/submissions/:id', async (req: Request, res: Response) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey !== process.env.ADMIN_API_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      } as ApiResponse);
    }

    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid submission ID',
      } as ApiResponse);
    }

    const submission = await getSubmissionById(id);
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found',
      } as ApiResponse);
    }

    res.json({
      success: true,
      message: 'Submission retrieved',
      data: submission,
    } as ApiResponse);
  } catch (error) {
    console.error('Error fetching submission:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submission',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

export default router;
