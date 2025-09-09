import React, { useState, useEffect } from 'react';
import CourseCard from '../components/CourseCard';
import TokenSwap from '../components/TokenSwap';
import { Course } from '../types';

const Profile: React.FC = () => {
  const [purchasedCourses, setPurchasedCourses] = useState<Course[]>([]);

  useEffect(() => {
    const mockPurchasedCourses: Course[] = [
      {
        id: '3',
        title: 'NFT数字藏品开发完整指南',
        content: '全面学习NFT开发技术，包括ERC-721标准、IPFS存储、前端交互、市场交易等完整开发流程。',
        price: 399,
        instructor: 'NFT开发者',
        isApproved: true,
        isPurchased: true,
        createdAt: '2024-01-08'
      },
      {
        id: '4',
        title: 'Web3前端开发实战',
        content: '学习如何使用React和Web3.js构建去中心化应用(DApp)，包括钱包连接、合约交互等。',
        price: 199,
        instructor: '前端专家',
        isApproved: true,
        isPurchased: true,
        createdAt: '2024-01-05'
      }
    ];
    setPurchasedCourses(mockPurchasedCourses);
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h2>个人中心</h2>
        <p>管理您的课程和代币</p>
      </div>
      
      <div className="profile-content">
        <div className="courses-section">
          <h3>我的课程</h3>
          <div className="courses-grid">
            {purchasedCourses.length > 0 ? (
              purchasedCourses.map(course => (
                <CourseCard
                  key={course.id}
                  course={course}
                  showActions={false}
                />
              ))
            ) : (
              <div className="empty-state">
                <p>您还没有购买任何课程</p>
                <a href="/" className="btn btn-primary">去首页看看</a>
              </div>
            )}
          </div>
        </div>
        
        <div className="swap-section">
          <TokenSwap />
        </div>
      </div>
    </div>
  );
};

export default Profile;