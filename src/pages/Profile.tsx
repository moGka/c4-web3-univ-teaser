import React, { useState, useEffect } from 'react';
import CourseCard from '../components/CourseCard';
import TokenSwap from '../components/TokenSwap';
import { useCourseList } from '../hooks/useCourseAPI'
import { useWallet } from '../context/WalletContext';
import { Course } from '../types';

const Profile: React.FC = () => {
  const { purchasedCourses, fetchPurchasedCourses } = useCourseList()
  const { address } = useWallet()

  useEffect(() => {
    fetchPurchaseList()
  }, [address]);

  const fetchPurchaseList = async () => {
    if (!address) return

    await fetchPurchasedCourses(address)
  }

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
              purchasedCourses.map(course => {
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