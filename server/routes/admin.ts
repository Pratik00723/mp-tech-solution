import { Router } from 'express';
import type { Request, Response } from 'express';
import {
  getSubmissions,
  getSubmissionById,
  updateSubmissionStatus,
  getSubmissionStats,
  getBeforeAfterGallery,
  deleteGalleryItem,
  insertBeforeAfter
} from '../db.js';
import type { ApiResponse, BeforeAfter } from '../types.js';

const router = Router();

// Middleware to verify admin API key
function requireAdmin(req: Request, res: Response, next: Function) {
  const apiKey = req.headers['x-api-key'] as string;
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized - Invalid API key',
    } as ApiResponse);
  }
  next();
}

// GET /api/admin/stats - Dashboard statistics
router.get('/stats', requireAdmin, async (req: Request, res: Response) => {
  try {
    const stats = await getSubmissionStats();

    res.json({
      success: true,
      message: 'Statistics retrieved',
      data: stats,
    } as ApiResponse);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// GET /api/admin/submissions - Get all submissions with filters
router.get('/submissions', requireAdmin, async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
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

// GET /api/admin/submissions/:id - Get single submission
router.get('/submissions/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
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

// PATCH /api/admin/submissions/:id/status - Update submission status
router.patch('/submissions/:id/status', requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid submission ID',
      } as ApiResponse);
    }

    if (!['pending', 'contacted', 'resolved', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value',
      } as ApiResponse);
    }

    await updateSubmissionStatus(id, status);

    res.json({
      success: true,
      message: 'Submission status updated',
    } as ApiResponse);
  } catch (error) {
    console.error('Error updating submission status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update submission status',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// GET /api/admin/gallery - Get all gallery items
router.get('/gallery', requireAdmin, async (req: Request, res: Response) => {
  try {
    const gallery = await getBeforeAfterGallery();

    res.json({
      success: true,
      message: 'Gallery items retrieved',
      data: gallery,
    } as ApiResponse);
  } catch (error) {
    console.error('Error fetching gallery:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gallery',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// POST /api/admin/gallery - Add gallery item
router.post('/gallery', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { before_url, after_url, description, service_area } = req.body;

    if (!before_url || !after_url || !description || !service_area) {
      return res.status(400).json({
        success: false,
        message: 'before_url, after_url, description, and service_area are required',
      } as ApiResponse);
    }

    const gallery: BeforeAfter = {
      before_url: before_url.trim(),
      after_url: after_url.trim(),
      description: description.trim(),
      service_area: service_area.trim(),
    };

    const id = await insertBeforeAfter(gallery);

    res.status(201).json({
      success: true,
      message: 'Gallery item added',
      data: { id },
    } as ApiResponse);
  } catch (error) {
    console.error('Error adding gallery item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add gallery item',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// DELETE /api/admin/gallery/:id - Delete gallery item
router.delete('/gallery/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid gallery item ID',
      } as ApiResponse);
    }

    await deleteGalleryItem(id);

    res.json({
      success: true,
      message: 'Gallery item deleted',
    } as ApiResponse);
  } catch (error) {
    console.error('Error deleting gallery item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete gallery item',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

export default router;
