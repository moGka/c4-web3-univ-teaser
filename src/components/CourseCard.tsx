import React from 'react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  showActions?: boolean;
  approving?: boolean;
  purchasing?: boolean;
  onApprove?: (courseId: number, price: number) => void;
  onPurchase?: (courseId: number, price: number) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ 
  course, 
  showActions = true, 
  approving = false,
  purchasing = false,
  onApprove, 
  onPurchase 
}) => {
  return (
    <div className="course-card">
      <div className="course-image">
        <div className="course-category">Web3</div>
        {course.isPurchased && <div className="verified-badge">✓</div>}
      </div>
      
      <div className="course-body">
        <div className="course-header">
          <h3 className="course-title">{course.title}</h3>
          <div className="course-price">¥{course.price}</div>
        </div>
        
        <p className="course-description">{course.content}</p>
        
        <div className="course-meta">
          <div className="instructor-info">
            <div className="instructor-avatar">{course.instructor.charAt(0)}</div>
            <span className="instructor-name">{ `创作者: ${course.instructor.slice(0, 6)}...${course.instructor.slice(-4)}`}</span>
          </div>
          <div className="course-stats">
            <span className="stat-item">⭐ 4.8</span>
            <span className="stat-item">👥 234</span>
          </div>
        </div>
        
        {showActions && (
          <div className="course-actions">
            <button 
              className={`btn-action ${(course.isApproved || course.isPurchased) ? 'approved' : 'approve'}`}
              onClick={() => onApprove && onApprove(parseInt(course.id), course.price)}
              disabled={ (course.isApproved || course.isPurchased) || approving }
            >
              { approving ? "正在认可..." : ((course.isApproved || course.isPurchased) ? '✓ 已认可' : '👍 Approve')}
            </button>
            <button 
              className={`btn-action ${course.isPurchased ? 'purchased' : 'purchase'}`}
              onClick={() => onPurchase && onPurchase(parseInt(course.id), course.price)}
              disabled={course.isPurchased || purchasing}
            >
              { purchasing ? '购买中...' : (course.isPurchased ? '✓ 已购买' : '💎 购买') }
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCard;