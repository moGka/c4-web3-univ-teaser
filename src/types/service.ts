// 课程查询参数
export interface CourseListParams {
  page?: number;
  limit?: number;
  status?: 'preparing' | 'confirmed' | 'failed' | 'all';
  creator?: string;
  userAddress?: string;
}

// 用户课程数据
export interface UserCourses {
  owned: number[];
  created: number[];
  lastUpdated: string;
}

// 课程访问权限检查响应
export interface CourseAccessResponse {
  courseId: number;
  userAddress: string;
  hasAccess: boolean;
  checkedAt: string;
}
