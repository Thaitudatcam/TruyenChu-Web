'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getStories, getStory, deleteChapter } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiArrowLeft, FiBookOpen, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';

export default function AdminChapters() {
  const [stories, setStories] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user?.role !== 'admin') {
      router.push('/');
    }
    loadStories();
  }, [user, router]);

  const loadStories = async () => {
    try {
      const res = await getStories({ limit: 100 });
      
      let storiesData = [];
      if (res.data && res.data.stories && Array.isArray(res.data.stories)) {
        storiesData = res.data.stories;
      } else if (Array.isArray(res.data)) {
        storiesData = res.data;
      }
      
      // Lấy số lượng chapter cho mỗi truyện
      const storiesWithChapterCount = await Promise.all(
        storiesData.map(async (story) => {
          try {
            const storyDetail = await getStory(story.id);
            return {
              ...story,
              chapterCount: storyDetail.data?.chapters?.length || 0
            };
          } catch (err) {
            return { ...story, chapterCount: 0 };
          }
        })
      );
      
      setStories(storiesWithChapterCount);
    } catch (err) {
      console.error(err);
      setStories([]);
    } finally {
      setLoading(false);
    }
  };

  const loadChapters = async (story) => {
    try {
      const res = await getStory(story.id);
      let chaptersData = [];
      
      if (res.data && res.data.chapters && Array.isArray(res.data.chapters)) {
        chaptersData = res.data.chapters;
      } else if (Array.isArray(res.data)) {
        chaptersData = res.data;
      }
      
      setChapters(chaptersData.sort((a, b) => a.chapterNumber - b.chapterNumber));
      setSelectedStory(story);
    } catch (err) {
      console.error(err);
      setChapters([]);
    }
  };

  const handleDeleteChapter = async (chapterId, chapterNumber) => {
    if (!confirm(`Xóa chương ${chapterNumber}?`)) return;
    
    try {
      await deleteChapter(chapterId);
      alert('Xóa chapter thành công');
      if (selectedStory) {
        loadChapters(selectedStory);
        // Refresh lại danh sách truyện để cập nhật số chapter
        loadStories();
      }
    } catch (err) {
      alert('Xóa thất bại');
    }
  };

  const filteredStories = stories.filter(story =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-10 animate-fade-in">Đang chuyển hướng...</div>;
  }

  if (loading) return (
    <div className="flex justify-center items-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      {/* Header với nút quay lại Dashboard - SỬA STYLE */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
          <FiBookOpen size={24} />
          Quản lý chapter
        </h1>
        <button
          onClick={() => router.push('/admin')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors duration-200 group"
        >
          <FiArrowLeft className="group-hover:-translate-x-1 transition-transform duration-200" size={18} />
          <span className="text-sm">Quay lại Dashboard</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Danh sách truyện */}
        <div className="md:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-bold text-lg">📚 Danh sách truyện</h2>
              <div className="mt-2 relative">
                <input
                  type="text"
                  placeholder="Tìm truyện..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border rounded-lg p-2 pl-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                />
                <FiSearch className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              </div>
            </div>
            <div className="space-y-1 max-h-96 overflow-y-auto custom-scrollbar">
              {filteredStories.length === 0 ? (
                <div className="p-4 text-center text-gray-500">Không tìm thấy truyện</div>
              ) : (
                filteredStories.map((story, index) => (
                  <button
                    key={story.id}
                    onClick={() => loadChapters(story)}
                    className={`w-full text-left p-3 transition-all duration-200 flex items-center gap-3 hover:bg-blue-50 dark:hover:bg-blue-900/30 ${
                      selectedStory?.id === story.id 
                        ? 'bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500' 
                        : 'border-l-4 border-transparent'
                    }`}
                  >
                    <img 
                      src={story.coverImage ? `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:1337'}${story.coverImage}` : '/images/covers/default.jpg'}
                      className="w-10 h-14 object-cover rounded"
                      alt={story.title}
                      onError={(e) => { e.target.src = '/images/covers/default.jpg'; }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{story.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        📑 {story.chapterCount || 0} chương
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Danh sách chapter */}
        <div className="md:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-bold text-lg">
                {selectedStory ? `📖 Chapter: ${selectedStory.title}` : 'Chọn truyện để xem chapter'}
              </h2>
              {selectedStory && (
                <Link
                  href={`/admin/chapters/${selectedStory.id}`}
                  className="inline-flex items-center gap-2 mt-2 text-sm text-blue-500 hover:text-blue-600 transition-colors duration-200"
                >
                  <FiEdit2 size={14} />
                  Quản lý chapter (Thêm/Sửa)
                </Link>
              )}
            </div>
            
            {!selectedStory ? (
              <div className="p-8 text-center text-gray-500">
                <div className="text-6xl mb-3">📭</div>
                <p>Chọn một truyện từ danh sách bên trái</p>
              </div>
            ) : chapters.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <div className="text-6xl mb-3">📭</div>
                <p>Chưa có chapter nào cho truyện này</p>
                <Link
                  href={`/admin/chapters/${selectedStory.id}`}
                  className="inline-block mt-3 text-blue-500 hover:underline"
                >
                  + Thêm chapter đầu tiên
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="px-4 py-3 text-left text-sm font-semibold">STT</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Chương</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Tiêu đề</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Lượt xem</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {chapters.map((chapter, index) => (
                      <tr key={chapter.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 group">
                        <td className="px-4 py-3 text-sm">{index + 1}</td>
                        <td className="px-4 py-3 text-sm font-medium text-blue-600 dark:text-blue-400">
                          Chương {chapter.chapterNumber}
                        </td>
                        <td className="px-4 py-3 text-sm group-hover:text-blue-600 transition-colors duration-200">
                          {chapter.title || 'Không tiêu đề'}
                        </td>
                        <td className="px-4 py-3 text-sm">{chapter.views || 0}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Link
                              href={`/admin/chapters/${selectedStory.id}?edit=${chapter.id}`}
                              className="flex items-center gap-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                            >
                              <FiEdit2 size={14} />
                              Sửa
                            </Link>
                            <button
                              onClick={() => handleDeleteChapter(chapter.id, chapter.chapterNumber)}
                              className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                            >
                              <FiTrash2 size={14} />
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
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
        .dark .custom-scrollbar::-webkit-scrollbar-track {
          background: #374151;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #6B7280;
        }
      `}</style>
    </div>
  );
}