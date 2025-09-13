import React, { useState, useEffect } from 'react';
import CourseCard from '../components/CourseCard';
import { Course } from '../types';
import { useWallet } from '../context/WalletContext'
import { useCourseList } from '../hooks/useCourseAPI'

const Home: React.FC = () => {
  const { address, contractService, connectWallet } = useWallet()
  const { courses, fetchCourses } = useCourseList()
  const [approvingCourse, setApprovingCourse] = useState<Set<string>>(new Set())
  const [purchasingCourse, setPurchasingCourse] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchCourseList()
  }, [address, approvingCourse, purchasingCourse]);

  const fetchCourseList = async () => {
    await fetchCourses({
      page: 1,
      limit: 20,
      userAddress: address ?? ""
    })
  }

  const handleApprove = async (courseId: number, price: number) => {
    if (!address) {
      alert("请连接钱包")
      return
    }

    setApprovingCourse(perv => new Set(perv).add(courseId.toString()))

    try {

      console.log("正在授权")
      const approveAmount = price.toString()
      const tx = await contractService?.approveCourse(approveAmount)
      const receipt = await tx.wait()
      console.log("YD Token 已授权", receipt)

    } catch (error) {

    } finally {
      // 清除授权状态
      setApprovingCourse(prev => {
        const newSet = new Set(prev);
        newSet.delete(courseId.toString());
        return newSet;
      });
    }
  };

  const handlePurchase = async (courseId: number, price: number) => {
    if (!address) {
      alert("请连接钱包")
      return
    }

    setPurchasingCourse(prev => new Set(prev).add(courseId.toString()))

    try {
      const tx = await contractService?.purchaseCourse(courseId, price)
      const receipt = await tx.wait()
      console.log(`✅ 购买上链: ${tx.hash}`, receipt)
    } catch (error) {
      throw new Error("购买课程失败")
    } finally {
      setPurchasingCourse(prev => {
        const newSet = new Set(prev)
        newSet.delete(courseId.toString())
        return newSet
      })
    }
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
              isApproved: course.hasApproved,
              isPurchased: course.hasPurchased
          }
          return(
          <CourseCard
            key={course.courseId}
            course={displayModel}
            approving={approvingCourse.has(courseId.toString())}
            purchasing={purchasingCourse.has(courseId.toString())}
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