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
  courseId: number;       // 课程ID（用于合约和唯一标识）
  title: string;          // 课程标题
  content: string;        // 课程内容
  price: number;          // 价格（YD代币）
  creator: string;        // 创建者地址
  status: 'preparing' | 'confirmed' | 'failed';   // 课程上链状态
  createdAt: string;      // 创建时间
  confirmedAt?: string;   // 确认时间
  txHash?: string;  
}

export interface CourseIndex {
  courseId: number;       // 课程ID（用于合约和唯一标识）
  title: string;          // 课程标题
  content: string;        // 课程内容
  price: number;          // 价格（YD代币）
  creator: string;        // 创建者地址
  status: 'preparing' | 'confirmed' | 'failed';   // 课程上链状态
  createdAt: string;      // 创建时间
  confirmedAt?: string;   // 确认时间
  txHash?: string;  
  hasPurchased: boolean   // 是否购买
  hasApproved: boolean    // 是否已授权
}

export interface PrepareCourseResponse {
  courseId: number
}

export interface CreateCourseRequest {
  title: string;
  content: string;
  price: number;
  creator: string;
}

// 确认课程请求
export interface ConfirmCourseRequest {
  courseId: number;
  txHash: string;
}

export interface CreateCourseResponse {
  uuid: string;
  courseId: number;
  message: string;
}
