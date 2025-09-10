import React, { useState, useEffect } from 'react';
import CourseCard from '../components/CourseCard';
import { Course } from '../types';
import { useCourseList, useCreateCourse } from '../hooks/useCourseAPI'
import { CreateCourseRequest, PrepareCourseResponse } from '../config/api';
import { useWallet } from '../context/WalletContext';

const CreateCourse: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    price: ''
  });

  const { prepareCourse, confirmCourse, loading, prepareData } = useCreateCourse()
  const { createdCourses, fetchMyCreatedCourses } = useCourseList()

  const { isConnected, connectWallet, address, contractService } = useWallet();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  useEffect(() => {
    fetchCreated()
  }, [address])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (!address) {
        alert('请连接钱包');
        return
      }
      if (!formData.title || !formData.content || !formData.price) {
        alert('请填写所有字段');
        return;
      }

      if (!address) {
        throw new Error("请连接钱包")
      }

      const courseRequest: CreateCourseRequest = {
        title: formData.title,
        content: formData.content,
        price: parseInt(formData.price),
        creator: address
      };

      console.log('📋 准备创建课程...', courseRequest);

      const prepareResult: PrepareCourseResponse = await prepareCourse(courseRequest);
      console.log('✅ 课程准备成功:', prepareResult);
      console.log('🆔 课程ID:', prepareResult.courseId);

      // 第二步：调用智能合约
      console.log('📡 调用智能合约创建课程...');
      const hashId = await contractService?.createCourse(prepareResult.courseId, parseInt(formData.price))
      // 第三步：通知服务端课程上链成功
      if (!hashId) return
      const courseData = await confirmCourse({
        courseId: prepareResult.courseId,
        txHash: hashId
      })
      console.log('✅ 课程创建成功:', courseData);
    } catch (error) {

    }

    alert('课程创建成功！');
    setFormData({ title: '', content: '', price: '' });
    await fetchCreated()
  };

  const fetchCreated = async () => {
    try {
      if (!address) {
        throw new Error("请连接钱包");
      } 
      await fetchMyCreatedCourses(address!)
      console.log(createdCourses)
    } catch (error) {
      console.log(error)
    }
  }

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
            createdCourses.map(course => {
              const {
                txHash, courseId, confirmedAt, creator, ...others
              } = course
              const displayModel = {
                  ...others,
                  id: `${course.courseId}`,
                  instructor: course.creator,
                  isApproved: true,
                  isPurchased: true
              }
              return (
              <CourseCard
                key={course.courseId}
                course={ displayModel }
                showActions={false}
              />
            )
            })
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