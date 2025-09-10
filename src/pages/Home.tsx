import React, { useState, useEffect } from 'react';
import CourseCard from '../components/CourseCard';
import { Course } from '../types';
import { useWallet } from '../context/WalletContext'
import { useCourseList } from '../hooks/useCourseAPI'

const Home: React.FC = () => {
  const { address, contractService } = useWallet()
  const { courses, fetchCourses } = useCourseList()

  useEffect(() => {
    fetchCourseList()
    return
    const mockCourses: Course[] = [
      {
        id: '1',
        title: 'Solidity智能合约开发入门',
        content: '从零开始学习Solidity语言，掌握智能合约开发的核心技能，包括语法基础、合约部署、安全实践等内容。',
        price: 299,
        instructor: '区块链老师',
        isApproved: false,
        isPurchased: false,
        createdAt: '2024-01-15'
      },
      {
        id: '2',
        title: 'DeFi协议原理与实战',
        content: '深入理解去中心化金融(DeFi)的核心概念，学习主流DeFi协议的工作原理，掌握DeFi开发技能。',
        price: 499,
        instructor: 'DeFi专家',
        isApproved: true,
        isPurchased: false,
        createdAt: '2024-01-10'
      },
      {
        id: '3',
        title: 'NFT数字藏品开发完整指南',
        content: '全面学习NFT开发技术，包括ERC-721标准、IPFS存储、前端交互、市场交易等完整开发流程。',
        price: 399,
        instructor: 'NFT开发者',
        isApproved: true,
        isPurchased: true,
        createdAt: '2024-01-08'
      }
    ];
  }, [address]);

  const fetchCourseList = async () => {
    await fetchCourses({
      page: 1,
      limit: 20,
      userAddress: address ?? ""
    })
  }

  const handleApprove = (courseId: string) => {
    // setCourses(courses.map(course => 
    //   course.id === courseId ? { ...course, isApproved: true } : course
    // ));
  };

  const handlePurchase = (courseId: string) => {
    // setCourses(courses.map(course => 
    //   course.id === courseId ? { ...course, isPurchased: true } : course
    // ));
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>课程列表</h2>
        <p>探索Web3世界，掌握区块链核心技术</p>
      </div>
      <div className="courses-grid">
        {courses.map(course => {
           const {
            txHash, courseId, confirmedAt, creator, ...others
          } = course
          const displayModel = {
              ...others,
              id:`${course.courseId}`,
              instructor: course.creator,
              isApproved: course.hasPurchased,
              isPurchased: course.hasPurchased
          }
          return(
          <CourseCard
            key={course.courseId}
            course={displayModel}
            onApprove={handleApprove}
            onPurchase={handlePurchase}
          />
        )
        })}
      </div>
    </div>
  );
};

export default Home;