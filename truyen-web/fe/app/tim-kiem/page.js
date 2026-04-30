'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getStories, getCategories } from '@/lib/api';
import { FiSearch, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:1337';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [allStories, setAllStories] = useState([]);
  const [filteredStories, setFilteredStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [modalStory, setModalStory] = useState(null);
  
  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setKeyword(q);
    
    Promise.all([getStories({ limit: 100 }), getCategories()])
      .then(([storiesRes, categoriesRes]) => {
        let storiesData = [];
        
        if (storiesRes.data && storiesRes.data.stories && Array.isArray(storiesRes.data.stories)) {
          storiesData = storiesRes.data.stories;
        } else if (Array.isArray(storiesRes.data)) {
          storiesData = storiesRes.data;
        }
        
        setAllStories(storiesData);
        setFilteredStories(storiesData);
        setCategories(categoriesRes.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setAllStories([]);
        setFilteredStories([]);
        setLoading(false);
      });
  }, []);

  // Lọc và sắp xếp stories
  useEffect(() => {
    let result = Array.isArray(allStories) ? [...allStories] : [];
    
    if (keyword && keyword.trim()) {
      result = result.filter(story => 
        story.title && story.title.toLowerCase().includes(keyword.toLowerCase())
      );
    }
    
    if (selectedCategories.length > 0) {
      result = result.filter(story => {
        if (!story.categories || !Array.isArray(story.categories) || story.categories.length === 0) return false;
        return selectedCategories.every(cat => story.categories.includes(cat));
      });
    }
    
    if (status) {
      result = result.filter(story => story.status === status);
    }
    
    if (sortBy === 'views') {
      result.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (sortBy === 'title') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    setFilteredStories(result);
    setCurrentPage(1);
  }, [keyword, selectedCategories, status, sortBy, allStories]);

  // Lấy stories cho trang hiện tại
  const getCurrentPageStories = () => {
    if (!Array.isArray(filteredStories)) return [];
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredStories.slice(startIndex, endIndex);
  };

  const totalItems = filteredStories.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const currentStories = getCurrentPageStories();

  const toggleCategory = (category) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    window.history.pushState({}, '', `/tim-kiem?q=${encodeURIComponent(keyword)}`);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const statusOptions = [
    { value: '', label: 'Tất cả' },
    { value: 'ongoing', label: '🟢 Đang ra' },
    { value: 'completed', label: '🔵 Hoàn thành' }
  ];

  const sortOptions = [
    { value: 'createdAt', label: '📅 Ngày cập nhật' },
    { value: 'views', label: '👁 Lượt xem' },
    { value: 'title', label: '🔤 Tên truyện' }
  ];

  if (loading) return (
    <div className="text-center py-20 animate-fade-in">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      <p className="mt-4 text-gray-500 dark:text-gray-400">Đang tải truyện...</p>
    </div>
  );

  return (
    <div className="flex gap-6 animate-fade-in">
      {/* Sidebar bộ lọc */}
      <div className="w-64 shrink-0">
        <div className="sticky top-4 space-y-4">
          
          <div className="border rounded-lg p-4 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="font-semibold mb-3 dark:text-white flex items-center gap-2">
              <span className="text-xl">📌</span> Trạng Thái
            </h3>
            {statusOptions.map(opt => (
              <label 
                key={opt.value} 
                className="flex items-center gap-2 text-sm py-1.5 dark:text-gray-300 cursor-pointer group hover:text-blue-500 transition-all duration-200"
              >
                <input 
                  type="radio" 
                  name="status" 
                  value={opt.value} 
                  checked={status === opt.value} 
                  onChange={(e) => setStatus(e.target.value)} 
                  className="cursor-pointer accent-blue-500 w-4 h-4"
                />
                <span className="group-hover:translate-x-1 transition-transform duration-200">{opt.label}</span>
              </label>
            ))}
          </div>

          {categories.length > 0 && (
            <div className="border rounded-lg p-4 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300">
              <h3 className="font-semibold mb-3 dark:text-white flex items-center gap-2">
                <span className="text-xl">📂</span> Thể Loại
              </h3>
              <div className="max-h-60 overflow-y-auto space-y-1 custom-scrollbar">
                {categories.map(cat => (
                  <label 
                    key={cat} 
                    className="flex items-center gap-2 text-sm py-1.5 dark:text-gray-300 cursor-pointer group hover:text-blue-500 transition-all duration-200"
                  >
                    <input 
                      type="checkbox" 
                      checked={selectedCategories.includes(cat)} 
                      onChange={() => toggleCategory(cat)} 
                      className="cursor-pointer accent-blue-500 rounded w-4 h-4" 
                    />
                    <span className="group-hover:translate-x-1 transition-transform duration-200">{cat}</span>
                  </label>
                ))}
              </div>
              {selectedCategories.length > 0 && (
                <button
                  onClick={() => setSelectedCategories([])}
                  className="text-xs text-blue-500 hover:text-blue-600 mt-3 hover:underline transition-all duration-200 hover:scale-105"
                >
                  ✖️ Xóa chọn ({selectedCategories.length})
                </button>
              )}
            </div>
          )}

          <div className="border rounded-lg p-4 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="font-semibold mb-3 dark:text-white flex items-center gap-2">
              <span className="text-xl">🔄</span> Sắp Xếp
            </h3>
            {sortOptions.map(opt => (
              <label 
                key={opt.value} 
                className="flex items-center gap-2 text-sm py-1.5 dark:text-gray-300 cursor-pointer group hover:text-blue-500 transition-all duration-200"
              >
                <input 
                  type="radio" 
                  name="sort" 
                  value={opt.value} 
                  checked={sortBy === opt.value} 
                  onChange={(e) => setSortBy(e.target.value)} 
                  className="cursor-pointer accent-blue-500 w-4 h-4" 
                />
                <span className="group-hover:translate-x-1 transition-transform duration-200">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Kết quả tìm kiếm */}
      <div className="flex-1">
        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={keyword} 
              onChange={(e) => setKeyword(e.target.value)} 
              placeholder="🔍 Nhập tên truyện cần tìm..." 
              className="flex-1 border rounded-lg p-3 dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:shadow-md"
            />
            <button 
              type="submit" 
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 hover:scale-105 active:scale-95 shadow-md"
              title="Tìm kiếm"
            >
              <FiSearch size={20} />
            </button>
          </div>
        </form>

        {totalItems === 0 ? (
          <div className="text-center py-20 dark:text-gray-300 animate-fade-in">
            <div className="text-6xl mb-4 animate-bounce">📭</div>
            <p className="text-lg">Không tìm thấy truyện nào phù hợp.</p>
            <p className="text-sm text-gray-400 mt-2">Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <div className="text-sm text-gray-500 dark:text-gray-400 animate-fade-in-up">
                ✨ Tìm thấy <span className="font-bold text-blue-500">{totalItems}</span> truyện
                {keyword && <span> cho từ khóa <span className="font-semibold">"{keyword}"</span></span>}
              </div>
              <div className="text-sm text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                Trang {currentPage} / {totalPages}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentStories.map((story, index) => (
                <Link key={story.id} href={`/story/${story.slug}`}>
                  <div 
                    className="story-card border rounded-lg overflow-hidden shadow hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer dark:border-gray-700 dark:bg-gray-800 bg-white group animate-fade-in-up flex"
                    style={{ animationDelay: `${index * 0.03}s` }}
                  >
                    <div className="relative w-20 h-28 flex-shrink-0 overflow-hidden">
                      <img 
                        src={story.coverImage ? `${baseUrl}${story.coverImage}` : '/images/covers/default.jpg'}
                        alt={story.title}
                        className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                        onError={(e) => { e.target.src = '/images/covers/default.jpg'; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                    
                    <div className="flex-1 p-2">
                      <h3 className="font-semibold text-sm dark:text-white group-hover:text-blue-600 transition-colors duration-200 line-clamp-1">
                        {story.title}
                      </h3>
                      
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
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8 pt-4 border-t dark:border-gray-700 animate-fade-in-up">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-all duration-300 ${
                    currentPage > 1 
                      ? 'bg-gray-200 dark:bg-gray-700 hover:bg-blue-500 hover:text-white hover:scale-105 active:scale-95' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <FiChevronLeft size={16} />
                  Trước
                </button>
                
                <div className="flex gap-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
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
                  disabled={currentPage === totalPages}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-all duration-300 ${
                    currentPage < totalPages 
                      ? 'bg-gray-200 dark:bg-gray-700 hover:bg-blue-500 hover:text-white hover:scale-105 active:scale-95' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Sau
                  <FiChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal hiển thị tất cả thể loại */}
      {modalStory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in" onClick={() => setModalStory(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 transform transition-all duration-300 scale-100 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold dark:text-white">{modalStory.title}</h3>
              <button onClick={() => setModalStory(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 text-2xl hover:scale-110 transition-transform">×</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {modalStory.categories.map(cat => (
                <span key={cat} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 hover:scale-105">
                  #{cat}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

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
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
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
        
        .animate-scale-in {
          animation: scaleIn 0.3s ease-out forwards;
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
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