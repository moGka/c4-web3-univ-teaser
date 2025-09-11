import { apiClient } from '../utils/apiClient'
import { CourseListParams, UserCourses, CourseAccessResponse } from '../types/service';
import {
  Course, 
  CourseIndex, 
  CreateCourseRequest, 
  CreateCourseResponse,
  ConfirmCourseRequest,
  PaginatedApiResponse,
  ApiResponse 
} from '../config/api'

export class CourseService {
  /**
   * 准备创建课程
   * @param courseData 课程数据
   * @returns 包含UUID和courseId的响应
   */
  static async prepareCourse(data: CreateCourseRequest): Promise<CreateCourseResponse>{
    const response = await apiClient.post<CreateCourseResponse>('/courses/prepare', data)

    if (!response.success || !response.data) {
      throw Error(response.error?.message || '准备创建课程失败')
    }

    return response.data
  }

  static async confirmCourse(data: ConfirmCourseRequest): Promise<CreateCourseResponse> {
    const response = await apiClient.post('/courses/confirm',data)
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to confirm course');
    }
    
    return response.data;
  }

  /**
   * 获取课程列表
   * @param params 查询参数
   */
  static async getCourseList(params: CourseListParams = {}): Promise<{
    courses: CourseIndex[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const response = await apiClient.get('/courses', params);
    
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to get course list');
    }
    
    return response.data;
  }

  /**
   * 获取创建的课程列表
   * @param address 钱包地址
   * @returns 
   */
  static async fetchMyCreatedCourses(address: string): Promise<Course[]> {
    const response = await apiClient.get(`/users/${address}/courses/created`)

    if (!response.success || !response.data) {
      throw Error(response.error?.message || '获取创建课程失败')
    }

    return response.data.courses as Course[]
  }

  static async fetchPurchasedCourses(address: string): Promise<Course[]> {
    const response = await apiClient.get(`/users/${address}/courses/purchased`)

    if (!response.success || !response.data) {
      throw Error(response.error?.message || '获取已购课程失败')
    }
    
    return response.data.courses as Course[]
  }

  /**
   * 检查课程访问权限
   * @param courseId 课程ID
   * @param userAddress 用户地址
   */
  static async checkCourseAccess(
    courseId: number, 
    userAddress: string
  ): Promise<CourseAccessResponse> {
    const response = await apiClient.get<CourseAccessResponse>(
      `/courses/${courseId}/access`,
      { address: userAddress }
    );
    
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to check access');
    }
    
    return response.data;
  }

}

// 默认导出
export default CourseService;