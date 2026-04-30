'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getStories, deleteStory } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { FiEdit2, FiTrash2, FiPlus, FiArrowLeft } from 'react-icons/fi';

export default function AdminStories() {
  const router = useRouter();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const res = await getStories({ limit: 100 }); // Lấy nhiều truyện cho admin
      
      // Xử lý đúng cấu trúc dữ liệu
      if (res.data && res.data.stories && Array.isArray(res.data.stories)) {
        setStories(res.data.stories);
      } else if (Array.isArray(res.data)) {
        setStories(res.data);
      } else {
        setStories([]);
      }
    } catch (err) {
      console.error(err);
      toast.error('Không thể tải danh sách truyện');
      setStories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Xóa truyện "${title}"?`)) return;
    
    try {
      await deleteStory(id);
      toast.success('Xóa truyện thành công');
      loadStories();
    } catch (err) {
      console.error(err);
      toast.error('Không thể xóa truyện');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Nút quay lại Dashboard */}
      <div className="mb-4">
        <button
          onClick={() => router.push('/admin')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors duration-200 group"
        >
          <FiArrowLeft className="group-hover:-translate-x-1 transition-transform duration-200" size={18} />
          <span className="text-sm">Quay lại Dashboard</span>
        </button>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold dark:text-white">📚 Quản lý truyện</h1>
        <Link 
          href="/admin/stories/create"
          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2 shadow-md"
        >
          <FiPlus size={18} />
          Thêm truyện
        </Link>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-20 dark:text-gray-400">
          <div className="text-6xl mb-4 animate-bounce">📭</div>
          <p>Chưa có truyện nào</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">#</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Truyện</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Slug</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Lượt xem</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">⭐ Đánh giá</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Trạng thái</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {stories.map((story, index) => (
                <tr key={story.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 group">
                  <td className="px-4 py-3 text-sm">{index + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={story.coverImage ? `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:1337'}${story.coverImage}` : '/images/covers/default.jpg'}
                        className="w-10 h-14 object-cover rounded transition-transform duration-200 group-hover:scale-105"
                        alt={story.title}
                        onError={(e) => { e.target.src = '/images/covers/default.jpg'; }}
                      />
                      <span className="font-medium dark:text-white group-hover:text-blue-600 transition-colors duration-200">
                        {story.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{story.slug}</td>
                  <td className="px-4 py-3 text-sm">{story.views || 0}</td>
                  <td className="px-4 py-3 text-sm">
                    {story.ratingCount > 0 ? (
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500">⭐</span>
                        <span>{story.ratingAvg?.toFixed(1) || 0}</span>
                        <span className="text-gray-400 text-xs">({story.ratingCount})</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-xs">Chưa đánh giá</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      story.status === 'ongoing' 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    }`}>
                      {story.status === 'ongoing' ? 'Đang ra' : 'Hoàn thành'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/stories/${story.id}/edit`}
                        className="p-2 text-yellow-600 hover:text-yellow-800 dark:text-yellow-500 dark:hover:text-yellow-400 transition-all duration-200 hover:scale-110 active:scale-95 inline-block"
                        title="Sửa truyện"
                      >
                        <FiEdit2 size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(story.id, story.title)}
                        className="p-2 text-red-600 hover:text-red-800 dark:text-red-500 dark:hover:text-red-400 transition-all duration-200 hover:scale-110 active:scale-95"
                        title="Xóa truyện"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        
        .animate-bounce {
          animation: bounce 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}