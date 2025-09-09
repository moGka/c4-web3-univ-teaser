export interface Course {
  id: string;
  title: string;
  content: string;
  price: number;
  instructor: string;
  isApproved: boolean;
  isPurchased: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  courses: Course[];
  createdCourses: Course[];
}

export * from './service'