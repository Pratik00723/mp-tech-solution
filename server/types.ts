export interface Submission {
  id?: number;
  name: string;
  email: string;
  phone: string;
  service: string;
  location: string;
  urgency: 'normal' | 'urgent' | 'emergency';
  message?: string;
  type: 'quote' | 'emergency' | 'contact';
  status?: 'pending' | 'contacted' | 'resolved' | 'cancelled';
  created_at?: string;
}

export interface Booking {
  id?: number;
  name: string;
  email: string;
  phone: string;
  service: string;
  location: string;
  preferred_date: string;
  preferred_time: string;
  status?: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  created_at?: string;
}

export interface BeforeAfter {
  id?: number;
  before_url: string;
  after_url: string;
  description: string;
  service_area: string;
  created_at?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}
