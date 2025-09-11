import { useState, useEffect, useCallback } from 'react';
import CourseService from '../service/courseService';
import{ CourseListParams, UserCourses } from '../types/service'
import { Course, CourseIndex, CreateCourseRequest, ConfirmCourseRequest } from '../config/api';
import { ApiError } from '../utils/apiClient';

// 基础状态Hook类型
interface BaseState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// 分页状态Hook类型
interface PaginatedState<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  } | null;
  loading: boolean;
  error: string | null;
}

/**
 * 课程列表Hook
 */
export function useCourseList(initialParams: CourseListParams = {}) {
  const [state, setState] = useState<PaginatedState<CourseIndex>>({
    data: [],
    pagination: null,
    loading: false,
    error: null,
  });

  const [params, setParams] = useState<CourseListParams>(initialParams);
  const [courses, setCourses] = useState<CourseIndex[]>([])
  const [createdCourses, setCreatedCourses] = useState<Course[]>([])
  const [purchasedCourses, setPurchasedCourses] = useState<Course[]>([])

  const fetchCourses = useCallback(async (searchParams: CourseListParams = params) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const result = await CourseService.getCourseList(searchParams);
      console.log("首页课程列表", result.courses)
      setCourses(result.courses)
      setState({
        data: result.courses,
        pagination: result.pagination,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof ApiError ? error.message : 'Failed to fetch courses',
      }));
    }
  }, []);

  /**
   * 获取用户创建的课程
   */
  const fetchMyCreatedCourses = useCallback(async (address: string) => {
    try {
      const result = await CourseService.fetchMyCreatedCourses(address)
      if (result) {
        console.log(result)
        setCreatedCourses(result)
        console.log('我创建的课程', createdCourses)
      }
    } catch (error) {

    }
  }, []) 

  const fetchPurchasedCourses = useCallback(async (address: string) => {
    try {
      const result = await CourseService.fetchPurchasedCourses(address)
      if (result) {
        console.log(result)
        setPurchasedCourses(result)
        console.log('我购买的课程', createdCourses)
      }
    } catch (error) {

    }
  }, []) 


  const updateParams = useCallback((newParams: Partial<CourseListParams>) => {
    setParams(prev => ({ ...prev, ...newParams }));
  }, []);

  return {
    ...state,
    params,
    courses,
    createdCourses,
    purchasedCourses,
    updateParams,
    fetchCourses,
    fetchPurchasedCourses,
    fetchMyCreatedCourses
  };
}


/**
 * 创建课程Hook
 */
export function useCreateCourse() {
  const [state, setState] = useState<{
    loading: boolean;
    error: string | null;
    prepareData: { uuid: string; courseId: number } | null;
  }>({
    loading: false,
    error: null,
    prepareData: null,
  });

  const prepareCourse = useCallback(async (courseData: CreateCourseRequest) => {
    setState({ loading: true, error: null, prepareData: null });

    try {
      const result = await CourseService.prepareCourse(courseData);
      setState({ 
        loading: false, 
        error: null, 
        prepareData: { uuid: result.uuid, courseId: result.courseId } 
      });
      return result;
    } catch (error) {
      setState({
        loading: false,
        error: error instanceof ApiError ? error.message : 'Failed to prepare course',
        prepareData: null,
      });
      throw error;
    }
  }, []);

  const confirmCourse = useCallback(async (req: ConfirmCourseRequest) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const result = await CourseService.confirmCourse(req);
      setState(prev => ({ ...prev, loading: false }));
      return result;
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof ApiError ? error.message : 'Failed to confirm course',
      }));
      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ loading: false, error: null, prepareData: null });
  }, []);

  return {
    ...state,
    prepareCourse,
    confirmCourse,
    reset,
  };
}

/**
 * 课程访问权限Hook
 */
export function useCourseAccess(courseId: number | null, userAddress: string | null) {
  const [state, setState] = useState<BaseState<boolean>>({
    data: null,
    loading: false,
    error: null,
  });

  const checkAccess = useCallback(async (cId: number, address: string) => {
    setState({ data: null, loading: true, error: null });

    try {
      const result = await CourseService.checkCourseAccess(cId, address);
      setState({ data: result.hasAccess, loading: false, error: null });
    } catch (error) {
      setState({
        data: null,
        loading: false,
        error: error instanceof ApiError ? error.message : 'Failed to check access',
      });
    }
  }, []);

  useEffect(() => {
    if (courseId && userAddress) {
      checkAccess(courseId, userAddress);
    }
  }, [courseId, userAddress, checkAccess]);

  const refresh = useCallback(() => {
    if (courseId && userAddress) {
      checkAccess(courseId, userAddress);
    }
  }, [courseId, userAddress, checkAccess]);

  return {
    ...state,
    refresh,
  };
}