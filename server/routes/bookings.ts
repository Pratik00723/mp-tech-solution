import { Router } from 'express';
import type { Request, Response } from 'express';
import { insertBooking, getBookings, getBookingById, updateBookingStatus, deleteBooking } from '../db.js';
import { sendBookingConfirmationEmail } from '../mailer.js';
import type { Booking, ApiResponse } from '../types.js';

const router = Router();

// Validate booking data
function validateBooking(data: any): { valid: boolean; errors: string[] } {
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

  if (!data.preferred_date || !/^\d{4}-\d{2}-\d{2}$/.test(data.preferred_date)) {
    errors.push('Valid preferred date is required (YYYY-MM-DD)');
  }

  if (!data.preferred_time || !/^\d{2}:\d{2}$/.test(data.preferred_time)) {
    errors.push('Valid preferred time is required (HH:MM)');
  }

  return { valid: errors.length === 0, errors };
}

// POST /api/bookings - Create new booking
router.post('/', async (req: Request, res: Response) => {
  try {
    const validation = validateBooking(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: validation.errors.join('; '),
      } as ApiResponse);
    }

    const booking: Booking = {
      name: req.body.name.trim(),
      email: req.body.email.trim(),
      phone: req.body.phone.trim(),
      service: req.body.service.trim(),
      location: req.body.location.trim(),
      preferred_date: req.body.preferred_date,
      preferred_time: req.body.preferred_time,
      notes: req.body.notes?.trim() || undefined,
    };

    const id = await insertBooking(booking);
    await sendBookingConfirmationEmail(booking);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully. We will contact you to confirm your appointment.',
      data: { id },
    } as ApiResponse);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// GET /api/bookings - Get all bookings (admin only)
router.get('/', async (req: Request, res: Response) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey !== process.env.ADMIN_API_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      } as ApiResponse);
    }

    const limit = parseInt(req.query.limit as string) || 100;
    const bookings = await getBookings(limit);

    res.json({
      success: true,
      message: 'Bookings retrieved',
      data: bookings,
    } as ApiResponse);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// GET /api/bookings/:id - Get single booking
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID',
      } as ApiResponse);
    }

    const booking = await getBookingById(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      } as ApiResponse);
    }

    res.json({
      success: true,
      message: 'Booking retrieved',
      data: booking,
    } as ApiResponse);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// PATCH /api/bookings/:id/status - Update booking status (admin only)
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey !== process.env.ADMIN_API_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      } as ApiResponse);
    }

    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID',
      } as ApiResponse);
    }

    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value',
      } as ApiResponse);
    }

    await updateBookingStatus(id, status);

    res.json({
      success: true,
      message: 'Booking status updated',
    } as ApiResponse);
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

// DELETE /api/bookings/:id - Delete booking (admin only)
router.delete('/:id', async (req: Request, res: Response) => {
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
        message: 'Invalid booking ID',
      } as ApiResponse);
    }

    await deleteBooking(id);

    res.json({
      success: true,
      message: 'Booking deleted',
    } as ApiResponse);
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete booking',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

export default router;
