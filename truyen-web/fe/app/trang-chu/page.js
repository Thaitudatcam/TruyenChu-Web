'use client';
import { useEffect, useState } from 'react';
import StarRating from "@/components/StarRating";
import Link from 'next/link';
import { getStories } from '@/lib/api';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:1337';

export default function Home() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadStories();
  }, [currentPage]);

  const loadStories = async () => {
    setLoading(true);
    try {
      const res = await getStories({ page: currentPage, limit: 12, sortBy: 'createdAt' });
      
      if (res.data && res.data.stories && Array.isArray(res.data.stories)) {
        setStories(res.data.stories);
        setPagination(res.data.pagination);
      } else if (Array.isArray(res.data)) {
        setStories(res.data);
        setPagination({
          currentPage: 1,
          totalPages: 1,
          totalItems: res.data.length,
          hasNextPage: false,
          hasPrevPage: false
        });
      } else {
        setStories([]);
      }
    } catch (err) {
      console.error(err);
      setStories([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="skeleton rounded-lg h-32 animate-pulse bg-gray-200 dark:bg-gray-700"></div>
        ))}
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="text-6xl mb-4 animate-bounce">📭</div>
        <h2 className="text-2xl font-bold dark:text-white">Chưa có truyện nào</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Hãy quay lại sau nhé!</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Banner/Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-5 mb-6 text-white shadow-lg hover:shadow-xl transition-all duration-500">
        <h1 className="text-xl font-bold mb-1 flex items-center gap-2">
          <span className="text-2xl animate-wave">📚</span>
          Truyện Hay Mỗi Ngày
        </h1>
        <p className="opacity-90 text-xs">Khám phá hàng ngàn câu chuyện hấp dẫn, cập nhật liên tục mỗi ngày</p>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold dark:text-white bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
          <span>📖</span>
          Danh sách truyện
        </h2>
        <div className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
          ✨ {pagination.totalItems} truyện
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {stories.map((story, index) => (
          <Link key={story.id} href={`/story/${story.slug}`}>
            <div 
              className="story-card border rounded-lg overflow-hidden shadow hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer dark:border-gray-700 dark:bg-gray-800 bg-white group animate-fade-in-up flex"
              style={{ animationDelay: `${index * 0.03}s` }}
            >
              {/* Ảnh bên trái - nhỏ gọn */}
              <div className="relative w-20 h-28 flex-shrink-0 overflow-hidden">
                <img 
                  src={story.coverImage ? `${baseUrl}${story.coverImage}` : '/images/covers/default.jpg'}
                  alt={story.title}
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                  onError={(e) => { e.target.src = '/images/covers/default.jpg'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              
              {/* Nội dung bên phải */}
              <div className="flex-1 p-2">
                <h3 className="font-semibold text-sm dark:text-white group-hover:text-blue-600 transition-colors duration-200 line-clamp-1">
                  {story.title}
                </h3>
                
                {/* ===== STAR RATING ===== */}
                <div className="mt-1">
                  <StarRating 
                    rating={story.ratingAvg || 0}
                    totalRatings={story.ratingCount || 0}
                    size="sm"
                    showCount={false}
                    readonly={true}
                  />
                </div>
                
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    story.status === 'ongoing' 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  }`}>
                    {story.status === 'ongoing' ? 'Đang ra' : 'Hoàn thành'}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-0.5">
                    <span>👁</span> {story.views || 0}
                  </span>
                </div>
                
                <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-1.5 line-clamp-2 leading-relaxed">
                  {story.description?.replace(/<[^>]*>/g, '').substring(0, 70) || 'Chưa có mô tả'}
                </p>
                
                {story.categories && story.categories.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {story.categories.slice(0, 2).map(cat => (
                      <span 
                        key={cat} 
                        className="text-[9px] bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors duration-200"
                      >
                        #{cat}
                      </span>
                    ))}
                    {story.categories.length > 2 && (
                      <span className="text-[9px] bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded-full">
                        +{story.categories.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Phân trang */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8 pt-4 border-t dark:border-gray-700 animate-fade-in-up">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={!pagination.hasPrevPage}
            className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-all duration-300 ${
              pagination.hasPrevPage 
                ? 'bg-gray-200 dark:bg-gray-700 hover:bg-blue-500 hover:text-white hover:scale-105 active:scale-95' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
            }`}
          >
            <FiChevronLeft size={16} />
            Trước
          </button>
          
          <div className="flex gap-1">
            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
              let pageNum;
              if (pagination.totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= pagination.totalPages - 2) {
                pageNum = pagination.totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-9 h-9 rounded-lg transition-all duration-300 ${
                    currentPage === pageNum
                      ? 'bg-blue-500 text-white shadow-md scale-105'
                      : 'bg-gray-200 dark:bg-gray-700 hover:bg-blue-400 hover:text-white hover:scale-105 active:scale-95'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={!pagination.hasNextPage}
            className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-all duration-300 ${
              pagination.hasNextPage 
                ? 'bg-gray-200 dark:bg-gray-700 hover:bg-blue-500 hover:text-white hover:scale-105 active:scale-95' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
            }`}
          >
            Sau
            <FiChevronRight size={16} />
          </button>
        </div>
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes wave {
          0% { transform: rotate(0deg); }
          25% { transform: rotate(15deg); }
          75% { transform: rotate(-10deg); }
          100% { transform: rotate(0deg); }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
          opacity: 0;
        }
        
        .animate-bounce {
          animation: bounce 0.5s ease-in-out;
        }
        
        .animate-wave {
          animation: wave 1s ease-in-out infinite;
          display: inline-block;
        }
        
        .story-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .skeleton {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 8px;
        }
        
        .dark .skeleton {
          background: linear-gradient(90deg, #374151 25%, #4B5563 50%, #374151 75%);
          background-size: 200% 100%;
        }
        
        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}