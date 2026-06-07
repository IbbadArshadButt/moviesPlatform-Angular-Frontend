export interface AuthResponse {
  userID: number;
  username: string;
  roleName: string;
  token: string | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  roleid: number;
  username: string;
  email: string;
  password: string;
}