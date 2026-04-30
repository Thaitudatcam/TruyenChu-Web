// components/StarRating.js
'use client';
import { useState } from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

export default function StarRating({ 
  rating = 0, 
  totalRatings = 0, 
  userRating = null,
  onRate = null,
  size = 'md',
  showCount = true,
  readonly = false
}) {
  const [hoverRating, setHoverRating] = useState(0);
  const [isRating, setIsRating] = useState(false);
  
  const sizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-2xl'
  };
  
  const starSize = sizes[size] || sizes.md;
  
  const handleRate = async (value) => {
    if (readonly || !onRate || isRating) return;
    setIsRating(true);
    try {
      await onRate(value);
    } finally {
      setIsRating(false);
    }
  };
  
  const renderStar = (position) => {
    const starValue = position;
    const isHovered = hoverRating >= starValue;
    const isFilled = (userRating || rating) >= starValue;
    const isHalf = !isFilled && (userRating || rating) > starValue - 0.5;
    
    let StarIcon = FaRegStar;
    if (isHovered || isFilled) StarIcon = FaStar;
    else if (isHalf) StarIcon = FaStarHalfAlt;
    
    return (
      <button
        key={position}
        onClick={() => !readonly && handleRate(position)}
        onMouseEnter={() => !readonly && setHoverRating(position)}
        onMouseLeave={() => !readonly && setHoverRating(0)}
        className={`${!readonly && 'cursor-pointer hover:scale-110 transition-transform duration-200'} ${
          isRating ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        disabled={readonly || isRating}
      >
        <StarIcon 
          className={`${starSize} ${
            isHovered || isFilled 
              ? 'text-yellow-400 drop-shadow-sm' 
              : 'text-gray-300 dark:text-gray-600'
          } transition-all duration-200`}
        />
      </button>
    );
  };
  
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(pos => renderStar(pos))}
      </div>
      {showCount && totalRatings > 0 && (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          ({totalRatings} đánh giá)
        </span>
      )}
      {userRating && !showCount && (
        <span className="text-xs text-yellow-600 dark:text-yellow-400">
          ★ {userRating}
        </span>
      )}
    </div>
  );
}