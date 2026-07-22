import { Router } from 'express';
import type { Request, Response } from 'express';
import { insertBeforeAfter, getBeforeAfterGallery } from '../db.js';
import type { BeforeAfter, ApiResponse } from '../types.js';

const router = Router();

// GET /api/gallery - public endpoint to get before/after gallery
router.get('/', async (req: Request, res: Response) => {
  try {
    const gallery = await getBeforeAfterGallery();

    res.json({
      success: true,
      message: 'Gallery retrieved successfully',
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

// POST /api/gallery - admin endpoint to add before/after photos
router.post('/', async (req: Request, res: Response) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey !== process.env.ADMIN_API_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      } as ApiResponse);
    }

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
      message: 'Gallery item added successfully',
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

export default router;
