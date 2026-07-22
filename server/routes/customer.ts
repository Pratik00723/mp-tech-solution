import { Router } from 'express';
import type { Request, Response } from 'express';
import { getSubmissions, getBookings } from '../db.js';
import type { ApiResponse } from '../types.js';

const router = Router();

// GET /api/customer/lookup - Get customer submissions and bookings by phone
router.get('/lookup', async (req: Request, res: Response) => {
  try {
    const phone = req.query.phone as string;

    if (!phone || phone.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Valid phone number is required',
      } as ApiResponse);
    }

    // Normalize phone number (remove spaces, dashes, etc.)
    const normalizedPhone = phone.replace(/[\s\-\(\)]/g, '');

    // Fetch all submissions and bookings
    const allSubmissions = await getSubmissions(1000);
    const allBookings = await getBookings(1000);

    // Filter by phone number (match normalized versions)
    const customerSubmissions = allSubmissions.filter(sub => {
      const subPhone = sub.phone.replace(/[\s\-\(\)]/g, '');
      return subPhone.includes(normalizedPhone) || normalizedPhone.includes(subPhone);
    });

    const customerBookings = allBookings.filter(booking => {
      const bookingPhone = booking.phone.replace(/[\s\-\(\)]/g, '');
      return bookingPhone.includes(normalizedPhone) || normalizedPhone.includes(bookingPhone);
    });

    // If no results found, return empty arrays (not an error)
    res.json({
      success: true,
      message: 'Customer data retrieved',
      data: {
        submissions: customerSubmissions,
        bookings: customerBookings,
        phone: phone,
      },
    } as ApiResponse);
  } catch (error) {
    console.error('Error fetching customer data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer data',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ApiResponse);
  }
});

export default router;
