import nodemailer from 'nodemailer';
import type { Submission, Booking } from './types.js';

// Configure your email service here
// For testing, you can use Ethereal (fake SMTP)
// For production, use your email provider (Gmail, SendGrid, etc.)

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'your-email@gmail.com',
    pass: process.env.SMTP_PASS || 'your-app-password',
  },
});

export async function sendSubmissionEmail(submission: Submission): Promise<void> {
  const { name, email, phone, service, location, urgency, message, type } = submission;

  let subject = '';
  let htmlContent = '';

  if (type === 'emergency') {
    subject = `🚨 EMERGENCY PLUMBING REQUEST - ${location}`;
    htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #B5651D; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h2 style="margin: 0;">🚨 Emergency Plumbing Call</h2>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Location:</strong> ${location}</p>
          <p><strong>Issue:</strong> ${service}</p>
          <p><strong>Urgency:</strong> <span style="color: #B5651D; font-weight: bold;">EMERGENCY</span></p>
          ${message ? `<p><strong>Details:</strong> ${message}</p>` : ''}
          <p style="color: #666; font-size: 12px; margin-top: 20px;">Please respond immediately to the customer.</p>
        </div>
      </div>
    `;
  } else if (type === 'quote') {
    subject = `Quote Request - ${service}`;
    htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #1B4B66; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h2 style="margin: 0;">Quote Request</h2>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Service:</strong> ${service}</p>
          <p><strong>Location:</strong> ${location}</p>
          <p><strong>Urgency:</strong> ${urgency}</p>
          ${message ? `<p><strong>Message:</strong> ${message}</p>` : ''}
        </div>
      </div>
    `;
  } else {
    subject = `Contact Form Submission`;
    htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #1B4B66; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h2 style="margin: 0;">New Contact Message</h2>
        </div>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
          ${message ? `<p><strong>Message:</strong> ${message}</p>` : ''}
        </div>
      </div>
    `;
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@mptechsolution.com.np',
      to: process.env.ADMIN_EMAIL || 'mpbaburaza@gmail.com',
      replyTo: email,
      subject,
      html: htmlContent,
    });

    console.log(`Email sent for ${type} submission from ${name}`);
  } catch (error) {
    console.error('Failed to send email:', error);
    // Don't throw - allow submission to be saved even if email fails
  }
}

export async function sendBookingConfirmationEmail(booking: Booking): Promise<void> {
  const { name, email, phone, service, location, preferred_date, preferred_time, notes } = booking;

  const formattedDate = new Date(preferred_date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Email to admin
  const adminSubject = `New Booking Request - ${service}`;
  const adminHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #1B4B66; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0;">📅 New Booking Request</h2>
      </div>
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px;">
        <p><strong>Customer Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
        <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        <p><strong>Service:</strong> ${service}</p>
        <p><strong>Location:</strong> ${location}</p>
        <p><strong>Preferred Date:</strong> ${formattedDate}</p>
        <p><strong>Preferred Time:</strong> ${preferred_time}</p>
        ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
        <p style="color: #666; font-size: 12px; margin-top: 20px;">Please contact the customer to confirm the appointment.</p>
      </div>
    </div>
  `;

  // Email to customer
  const customerSubject = `Booking Confirmation - M.P. Tech Solution`;
  const customerHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #1B4B66; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0;">Thank You for Your Booking!</h2>
      </div>
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px;">
        <p>Dear ${name},</p>
        <p>We have received your booking request. Here are the details:</p>
        <p><strong>Service:</strong> ${service}</p>
        <p><strong>Location:</strong> ${location}</p>
        <p><strong>Preferred Date:</strong> ${formattedDate}</p>
        <p><strong>Preferred Time:</strong> ${preferred_time}</p>
        ${notes ? `<p><strong>Your Notes:</strong> ${notes}</p>` : ''}
        <p style="margin-top: 20px;">Our team will contact you shortly at <strong>${phone}</strong> to confirm your appointment.</p>
        <p style="color: #B5651D; font-weight: bold;">If you have any questions, please call us at +977 985-1110441</p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">M.P. Tech Solution - Your Trusted Plumbing Partner</p>
      </div>
    </div>
  `;

  try {
    // Send to admin
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@mptechsolution.com.np',
      to: process.env.ADMIN_EMAIL || 'mpbaburaza@gmail.com',
      replyTo: email,
      subject: adminSubject,
      html: adminHtml,
    });

    // Send to customer
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@mptechsolution.com.np',
      to: email,
      subject: customerSubject,
      html: customerHtml,
    });

    console.log(`Booking confirmation emails sent for ${name}`);
  } catch (error) {
    console.error('Failed to send booking confirmation email:', error);
    // Don't throw - allow booking to be saved even if email fails
  }
}

export async function verifyEmailConfig(): Promise<boolean> {
  try {
    await transporter.verify();
    console.log('Email service configured and ready');
    return true;
  } catch (error) {
    console.error('Email service not available:', error);
    return false;
  }
}
