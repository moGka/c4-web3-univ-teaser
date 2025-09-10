import { API_BASE_URL, API_TIMEOUT, API_ERROR_CODES, ApiResponse } from '../config/api'

export class ApiError extends Error {
  constructor(
    message: string,
    public state: number,
    public code?: string,
    public response?: any
  ) {
    super(message)
    this.name = "ApiError"
  }
}

interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  headers?: Record<string, string>
  body?: any
  timeout?: number
  useAuth?: boolean
}

class ApiClient {
  private baseUrl: string
  private defaultTimeout: number
  private defaultHeaders: Record<string, string>

  constructor(baseUrl: string, timeout: number = 10000) {
    this.baseUrl = baseUrl
    this.defaultTimeout = timeout
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }
  }

  // 创建超时控制器
  private createTimeoutController(timeout: number): AbortController {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), timeout);
    return controller;
  }

  // 处理响应
  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    let data: any;

    try {
      const text = await response.text()
      data = text ? JSON.parse(text) : {}
    } catch (error) {
      throw new ApiError(
        'Failed to parse response JSON',
        response.status,
        API_ERROR_CODES.UNKNOWN_ERROR
      );
    }

    if (!response.ok) {
      throw new ApiError(
        data.error?.message || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        data.error?.code || API_ERROR_CODES.UNKNOWN_ERROR,
        data
      );
    }

    return data
  }

  // 构建请求
  private buildUrl(endpoint: string, params?: Record<string, any>): string {
    const url = new URL(`${this.baseUrl}${endpoint}`)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined && value !== null) {
          url.searchParams.append(key, String(value))
        }
      })
    }

    return url.toString()
  }

  // 
  private buildParamsUrl(endpoint: string, params?: Record<string, any>): string {
  const url = new URL(`${this.baseUrl}${endpoint}`)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined && value !== null) {
        url.searchParams.append(key, String(value))
      }
    })
  }
  const urlString = url.toString()
  const paramsUrl = urlString.replace(this.baseUrl, "")

  return paramsUrl
}

  async request<T = any> (
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      timeout = this.defaultTimeout,
    } = config;

    try {
      const controller = this.createTimeoutController(timeout)
      const requestHeader = {
        ...this.defaultHeaders,
        ...headers
      }

      let requestBody: string | undefined

      if (body && method !== 'GET') {
        if (typeof body === 'object') {
          requestBody = JSON.stringify(body)
        } else {
          requestBody = body
        }
      }

      // 发送请求
      const response = await fetch(this.buildUrl(endpoint), {
        method,
        headers: requestHeader,
        body: requestBody,
        signal: controller.signal,
      });

      return await this.handleResponse<T>(response);

    } catch (error) {
      // 处理不同类型的错误
      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError(
          'Request timeout',
          408,
          API_ERROR_CODES.TIMEOUT_ERROR
        );
      }

      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new ApiError(
          'Network error - please check your connection',
          0,
          API_ERROR_CODES.NETWORK_ERROR
        );
      }

      // 未知错误
      throw new ApiError(
        error instanceof Error ? error.message : 'Unknown error occurred',
        500,
        API_ERROR_CODES.UNKNOWN_ERROR
      );
    }
  }

  // GET请求
  async get<T = any>(
    endpoint: string,
    params?: Record<string, any>,
    config?: Omit<RequestConfig, 'method' | 'body'>
  ): Promise<ApiResponse<T>> {
    const url = params ? this.buildParamsUrl(endpoint, params) : endpoint;
    console.log("get 请求的url", url)
    return this.request<T>(url, { ...config, method: 'GET' });
  }

  // POST请求
  async post<T = any>(
    endpoint: string,
    body?: any,
    config?: Omit<RequestConfig, 'method'>
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'POST', body });
  }
}

// 创建默认实例
export const apiClient = new ApiClient(API_BASE_URL, API_TIMEOUT);

// 导出类以便创建其他实例
export { ApiClient };