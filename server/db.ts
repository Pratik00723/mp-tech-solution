import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Submission, BeforeAfter, Booking } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'data', 'plumbing.db');

// Ensure data directory exists
import fs from 'fs';
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

export function initializeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Submissions table
      db.run(`
        CREATE TABLE IF NOT EXISTS submissions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          service TEXT NOT NULL,
          location TEXT NOT NULL,
          urgency TEXT NOT NULL CHECK(urgency IN ('normal', 'urgent', 'emergency')),
          type TEXT NOT NULL CHECK(type IN ('quote', 'emergency', 'contact')),
          status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'contacted', 'resolved', 'cancelled')),
          message TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) reject(err);
      });

      // Add status column to existing submissions table if it doesn't exist
      db.run(`
        ALTER TABLE submissions ADD COLUMN status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'contacted', 'resolved', 'cancelled'))
      `, (err) => {
        // Ignore error if column already exists
        if (err && !err.message.includes('duplicate column')) {
          console.error('Warning: Could not add status column:', err.message);
        }
      });

      // Before/After Gallery table
      db.run(`
        CREATE TABLE IF NOT EXISTS before_after (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          before_url TEXT NOT NULL,
          after_url TEXT NOT NULL,
          description TEXT NOT NULL,
          service_area TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) reject(err);
      });

      // Bookings table
      db.run(`
        CREATE TABLE IF NOT EXISTS bookings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          service TEXT NOT NULL,
          location TEXT NOT NULL,
          preferred_date TEXT NOT NULL,
          preferred_time TEXT NOT NULL,
          status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')),
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) reject(err);
      });

      // Create index for faster queries
      db.run(`
        CREATE INDEX IF NOT EXISTS idx_submissions_created_at
        ON submissions(created_at DESC)
      `, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
}

export function insertSubmission(submission: Submission): Promise<number> {
  return new Promise((resolve, reject) => {
    const { name, email, phone, service, location, urgency, message, type } = submission;
    db.run(
      `INSERT INTO submissions (name, email, phone, service, location, urgency, type, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, phone, service, location, urgency, type, message || null],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export function getSubmissions(limit: number = 50): Promise<Submission[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM submissions ORDER BY created_at DESC LIMIT ?`,
      [limit],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows as Submission[]);
      }
    );
  });
}

export function getSubmissionById(id: number): Promise<Submission | null> {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT * FROM submissions WHERE id = ?`,
      [id],
      (err, row) => {
        if (err) reject(err);
        else resolve((row as Submission) || null);
      }
    );
  });
}

export function insertBeforeAfter(gallery: BeforeAfter): Promise<number> {
  return new Promise((resolve, reject) => {
    const { before_url, after_url, description, service_area } = gallery;
    db.run(
      `INSERT INTO before_after (before_url, after_url, description, service_area)
       VALUES (?, ?, ?, ?)`,
      [before_url, after_url, description, service_area],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export function getBeforeAfterGallery(): Promise<BeforeAfter[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM before_after ORDER BY created_at DESC`,
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows as BeforeAfter[]);
      }
    );
  });
}

export function insertBooking(booking: Booking): Promise<number> {
  return new Promise((resolve, reject) => {
    const { name, email, phone, service, location, preferred_date, preferred_time, notes } = booking;
    db.run(
      `INSERT INTO bookings (name, email, phone, service, location, preferred_date, preferred_time, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, phone, service, location, preferred_date, preferred_time, notes || null],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

export function getBookings(limit: number = 100): Promise<Booking[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT * FROM bookings ORDER BY preferred_date DESC, preferred_time DESC LIMIT ?`,
      [limit],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows as Booking[]);
      }
    );
  });
}

export function getBookingById(id: number): Promise<Booking | null> {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT * FROM bookings WHERE id = ?`,
      [id],
      (err, row) => {
        if (err) reject(err);
        else resolve((row as Booking) || null);
      }
    );
  });
}

export function updateBookingStatus(id: number, status: 'pending' | 'confirmed' | 'completed' | 'cancelled'): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE bookings SET status = ? WHERE id = ?`,
      [status, id],
      function(err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export function deleteBooking(id: number): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(
      `DELETE FROM bookings WHERE id = ?`,
      [id],
      function(err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export function updateSubmissionStatus(id: number, status: 'pending' | 'contacted' | 'resolved' | 'cancelled'): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE submissions SET status = ? WHERE id = ?`,
      [status, id],
      function(err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export function deleteGalleryItem(id: number): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(
      `DELETE FROM before_after WHERE id = ?`,
      [id],
      function(err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

export function getSubmissionStats(): Promise<{total: number; pending: number; emergency: number; todayCount: number}> {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN urgency = 'emergency' THEN 1 ELSE 0 END) as emergency,
        SUM(CASE WHEN DATE(created_at) = DATE('now') THEN 1 ELSE 0 END) as todayCount
       FROM submissions`,
      (err, row: any) => {
        if (err) reject(err);
        else resolve(row);
      }
    );
  });
}

export function closeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

export { db };
