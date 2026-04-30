'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getStory, createChapter, updateChapter, deleteChapter } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiArrowLeft, FiPlus, FiEdit2, FiTrash2, FiSave, FiX } from 'react-icons/fi';

export default function ChapterManagement() {
  const { id } = useParams(); // id của story
  const router = useRouter();
  const { user } = useAuth();
  
  const [story, setStory] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);
  const [formData, setFormData] = useState({
    chapterNumber: '',
    title: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);
  const [loadingStory, setLoadingStory] = useState(true);

  useEffect(() => {
    if (user?.role !== 'admin') {
      router.push('/');
    }
    if (id) {
      loadStoryAndChapters();
    }
  }, [id, user, router]);

  const loadStoryAndChapters = async () => {
    try {
      const res = await getStory(id);
      setStory(res.data);
      setChapters(res.data.chapters || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStory(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingChapter) {
        await updateChapter(editingChapter.id, {
          title: formData.title,
          content: formData.content
        });
        alert('Cập nhật chapter thành công!');
      } else {
        await createChapter({
          story: story.slug,
          chapterNumber: parseInt(formData.chapterNumber),
          title: formData.title,
          content: formData.content
        });
        alert('Thêm chapter thành công!');
      }
      resetForm();
      loadStoryAndChapters();
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (chapter) => {
    setEditingChapter(chapter);
    setFormData({
      chapterNumber: chapter.chapterNumber,
      title: chapter.title || '',
      content: chapter.content
    });
    setShowForm(true);
  };

  const handleDelete = async (chapterId, chapterNumber) => {
    if (confirm(`Xóa chương ${chapterNumber}?`)) {
      try {
        await deleteChapter(chapterId);
        alert('Xóa chapter thành công!');
        loadStoryAndChapters();
      } catch (err) {
        alert('Xóa thất bại');
      }
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingChapter(null);
    setFormData({
      chapterNumber: '',
      title: '',
      content: ''
    });
  };

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-10 animate-fade-in">Đang chuyển hướng...</div>;
  }

  if (loadingStory) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">😵</div>
        <h2 className="text-2xl font-bold mb-2">Không tìm thấy truyện</h2>
        <Link href="/admin/stories" className="text-blue-500 hover:underline">
          ← Quay lại danh sách truyện
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            📖 Quản lý chapter
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Truyện: <span className="font-semibold">{story.title}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
            >
              <FiPlus size={18} />
              Thêm chapter
            </button>
          )}
          <Link
            href="/admin/chapters"
            className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 shadow-md"
          >
            <FiArrowLeft size={18} />
            Quay lại
          </Link>
        </div>
      </div>

      {/* Form thêm/sửa chapter */}
      {showForm && (
        <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-xl mb-6 shadow-md animate-fade-in-up">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            {editingChapter ? (
              <>
                <FiEdit2 className="text-yellow-500" />
                Sửa chapter
              </>
            ) : (
              <>
                <FiPlus className="text-green-500" />
                Thêm chapter mới
              </>
            )}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!editingChapter && (
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Số chương *
                </label>
                <input
                  type="number"
                  name="chapterNumber"
                  value={formData.chapterNumber}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600"
                  required
                  min="1"
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                Tiêu đề
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600"
                placeholder="Nhập tiêu đề chương (không bắt buộc)"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                Nội dung *
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                rows="10"
                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 font-mono text-sm"
                required
                placeholder="Nhập nội dung chương tại đây..."
              />
            </div>
            
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 shadow-md"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <FiSave size={18} />
                    {editingChapter ? 'Cập nhật' : 'Thêm chapter'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <FiX size={18} />
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Danh sách chapter */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <h2 className="font-bold text-lg">📑 Danh sách chapter</h2>
          <p className="text-sm text-gray-500">Tổng số: {chapters.length} chương</p>
        </div>
        
        {chapters.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <div className="text-6xl mb-3">📭</div>
            <p>Chưa có chapter nào cho truyện này</p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-block mt-3 text-blue-500 hover:underline"
            >
              + Thêm chapter đầu tiên
            </button>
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
                {chapters
                  .sort((a, b) => a.chapterNumber - b.chapterNumber)
                  .map((chapter, index) => (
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
                          <button
                            onClick={() => handleEdit(chapter)}
                            className="flex items-center gap-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                          >
                            <FiEdit2 size={14} />
                            Sửa
                          </button>
                          <button
                            onClick={() => handleDelete(chapter.id, chapter.chapterNumber)}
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

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}