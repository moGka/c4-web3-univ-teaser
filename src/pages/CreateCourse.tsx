import React, { useState, useEffect } from 'react';
import CourseCard from '../components/CourseCard';
import { Course } from '../types';
import { useCreateCourse } from '../hooks/useCourseAPI'
import { CreateCourseRequest } from '../config/api';

const CreateCourse: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    price: ''
  });
  const [createdCourses, setCreatedCourses] = useState<Course[]>([]);

  const { prepareCourse, confirmCourse, loading, prepareData } = useCreateCourse()

  useEffect(() => {
    const mockCreatedCourses: Course[] = [
      {
        id: '5',
        title: '区块链基础概念与应用',
        content: '从区块链的基本概念开始，深入了解分布式账本、共识机制、加密算法等核心技术。',
        price: 159,
        instructor: '当前用户',
        isApproved: true,
        isPurchased: false,
        createdAt: '2024-01-12'
      }
    ];
    setCreatedCourses(mockCreatedCourses);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {

      if (!formData.title || !formData.content || !formData.price) {
        alert('请填写所有字段');
        return;
      }

      const courseRequest: CreateCourseRequest = {
        title: formData.title,
        content: formData.content,
        price: parseInt(formData.price),
        creator: 'wallet address'
      };

      console.log('📋 准备创建课程...', courseRequest);

      const prepareResult = await prepareCourse(courseRequest);
      console.log('✅ 课程准备成功:', prepareResult);
      console.log('🆔 课程ID:', prepareResult.courseId);
      console.log('🔑 UUID:', prepareResult.uuid);

      // 第二步：调用智能合约
      console.log('📡 调用智能合约创建课程...');
      
    } catch (error) {

    }


    // const newCourse: Course = {
    //   id: Date.now().toString(),
    //   title: formData.title,
    //   content: formData.content,
    //   price: parseFloat(formData.price),
    //   instructor: '当前用户',
    //   isApproved: false,
    //   isPurchased: false,
    //   createdAt: new Date().toISOString().split('T')[0]
    // };

    // setCreatedCourses([newCourse, ...createdCourses]);
    // setFormData({ title: '', content: '', price: '' });
    alert('课程创建成功！');
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>发布课程</h2>
        <p>分享您的知识，创建精彩课程</p>
      </div>

      <form className="course-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">课程标题</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="请输入课程标题"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">课程内容</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleInputChange}
            placeholder="请输入课程描述和内容大纲"
            rows={5}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="price">课程价格</label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            placeholder="请输入课程价格"
            min="0"
            step="0.01"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary">
          创建课程
        </button>
      </form>

      <div className="created-courses-section">
        <h3>我创建的课程</h3>
        <div className="courses-grid">
          {createdCourses.length > 0 ? (
            createdCourses.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                showActions={false}
              />
            ))
          ) : (
            <div className="empty-state">
              <p>您还没有创建任何课程</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateCourse;