export const API_CONFIG = {
  development: {
    baseUrl: 'http://localhost:8787/api',
    timeout: 10000
  },
  production: {
    baseUrl: 'Your workers address',
    timeout: 15000
  }
} as const

export const getCurrentConfig = () => {
  const env = process.env.NODE_ENV || 'development'
  return API_CONFIG[env as keyof typeof API_CONFIG] || API_CONFIG.development;
}

// 导出当前配置
export const { baseUrl: API_BASE_URL, timeout: API_TIMEOUT } = getCurrentConfig();

// API错误码定义
export const API_ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  COURSE_NOT_FOUND: 'COURSE_NOT_FOUND',
  ALREADY_CONFIRMED: 'ALREADY_CONFIRMED',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

// API响应类型定义
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    timestamp: string;
  };
  timestamp: string;
}

// 分页响应类型
export interface PaginatedApiResponse<T> extends ApiResponse<{
  courses: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}> {}

// 课程相关类型
export interface Course {
  courseId: number;
  title: string;
  description: string;
  price: number;
  creator: string;
  status: 'preparing' | 'confirmed' | 'failed';
  createdAt: string;
  confirmedAt?: string;
  txHash?: string;
}

export interface CourseIndex {
  courseId: number;
  title: string;
  creator: string;
  price: number;
  status: string;
  createdAt: string;
}

export interface CreateCourseRequest {
  title: string;
  content: string;
  price: number;
  creator: string;
}

export interface CreateCourseResponse {
  uuid: string;
  courseId: number;
  message: string;
}
