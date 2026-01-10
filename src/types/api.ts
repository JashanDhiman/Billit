export interface ApiSuccess<T> {
  data: T;
  message?: string;
}
export interface ApiError {
  error: string;
  details?: Record<string, string>;
}
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
