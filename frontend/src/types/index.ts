export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  created_at: string;
}

export interface Request {
  id: number;
  user_id: number;
  type: "training" | "job_assistance";
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
  meeting?: Meeting;
}

export interface Meeting {
  id: number;
  request_id: number;
  meeting_link: string;
  scheduled_time?: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}
