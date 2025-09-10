import React from 'react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  showActions?: boolean;
  onApprove?: (courseId: string) => void;
  onPurchase?: (courseId: string) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ 
  course, 
  showActions = true, 
  onApprove, 
  onPurchase 
}) => {
  return (
    <div className="course-card">
      <div className="course-image">
        <div className="course-category">Web3</div>
        {course.isApproved && <div className="verified-badge">✓</div>}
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
              className={`btn-action ${course.isApproved ? 'approved' : 'approve'}`}
              onClick={() => onApprove && onApprove(course.id)}
              disabled={course.isApproved}
            >
              {course.isApproved ? '✓ 已认可' : '👍 认可'}
            </button>
            <button 
              className={`btn-action ${course.isPurchased ? 'purchased' : 'purchase'}`}
              onClick={() => onPurchase && onPurchase(course.id)}
              disabled={course.isPurchased}
            >
              {course.isPurchased ? '✓ 已购买' : '💎 购买'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCard;