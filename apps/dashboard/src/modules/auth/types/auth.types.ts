export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'developer' | 'analyst' | 'viewer';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type LoginResponse = AuthTokens & { user: User };

export interface RegisterTenantPayload {
  companyName: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  ownerMobile?: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  loginUrl: string;
}
