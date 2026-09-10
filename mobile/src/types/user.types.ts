export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  province: string;
  municipality: string;
  is_staff: boolean;
  is_active: boolean;
  blocked_reason: string;
  date_joined: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}
