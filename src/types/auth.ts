export interface AuthUser {
  id: string;
  email: string;
  businessName: string;
  ownerName: string;
  phone: string | null;
  address: string | null;
  gstin: string | null;
  upiId: string | null;
  createdAt: string;
}
export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}
export interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}
export interface LoginInput {
  email: string;
  password: string;
}
export interface SignupInput {
  email: string;
  password: string;
  businessName: string;
  ownerName: string;
  phone?: string;
}
