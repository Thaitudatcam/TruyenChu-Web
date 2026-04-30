'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createStory, getCategories } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiSave, FiX, FiPlus, FiImage } from 'react-icons/fi';

export default function CreateStory() {
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    coverImage: '',
    categories: [],
    status: 'ongoing'
  });
  const [allCategories, setAllCategories] = useState([]);
  const [categoryInput, setCategoryInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/');
    }
    loadCategories();
  }, [user, router]);

  const loadCategories = async () => {
    try {
      const res = await getCategories();
      setAllCategories(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCategoryChange = (category) => {
    if (formData.categories.includes(category)) {
      setFormData({ ...formData, categories: formData.categories.filter(c => c !== category) });
    } else {
      setFormData({ ...formData, categories: [...formData.categories, category] });
    }
  };

  const addNewCategory = () => {
    if (categoryInput.trim() && !allCategories.includes(categoryInput.trim())) {
      setAllCategories([...allCategories, categoryInput.trim()]);
      setFormData({
        ...formData,
        categories: [...formData.categories, categoryInput.trim()]
      });
      setCategoryInput('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await createStory(formData);
      alert('Thêm truyện thành công!');
      router.push('/admin/stories');
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-10 animate-fade-in">Đang chuyển hướng...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent flex items-center gap-2">
        <FiPlus size={24} />
        Thêm truyện mới
      </h1>
      
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 animate-shake">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <div className="group">
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Tên truyện *
          </label>
          <input 
            type="text" 
            name="title" 
            value={formData.title} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 group-hover:border-green-300"
            required 
          />
        </div>
        
        <div className="group">
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Slug *
          </label>
          <input 
            type="text" 
            name="slug" 
            value={formData.slug} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 group-hover:border-green-300"
            required 
          />
          <p className="text-xs text-gray-400 mt-1">Ví dụ: toi-thay-hoa-vang-tren-co-xanh</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Trạng thái
          </label>
          <select 
            name="status" 
            value={formData.status} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="ongoing">🟢 Đang ra</option>
            <option value="completed">🔵 Hoàn thành</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Thể loại
          </label>
          <div className="grid grid-cols-3 gap-2 border rounded-lg p-3 max-h-40 overflow-y-auto bg-gray-50 dark:bg-gray-700 custom-scrollbar">
            {allCategories.map(cat => (
              <label key={cat} className="flex items-center gap-2 text-sm cursor-pointer hover:text-green-500 transition-colors">
                <input 
                  type="checkbox" 
                  checked={formData.categories.includes(cat)} 
                  onChange={() => handleCategoryChange(cat)} 
                  className="cursor-pointer accent-green-500"
                />
                {cat}
              </label>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
              placeholder="Thêm thể loại mới..."
              className="flex-1 border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:border-gray-600"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addNewCategory())}
            />
            <button
              type="button"
              onClick={addNewCategory}
              className="bg-green-500 hover:bg-green-600 text-white px-3 rounded-lg transition-all duration-200 hover:scale-105"
            >
              <FiPlus size={18} />
            </button>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Mô tả
          </label>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange} 
            rows="5" 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        
        <div className="group">
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            URL ảnh bìa
          </label>
          <input 
            type="text" 
            name="coverImage" 
            value={formData.coverImage} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 group-hover:border-green-300"
            placeholder="/uploads/cover.jpg" 
          />
          <p className="text-xs text-gray-400 mt-1">Đường dẫn ảnh. Để trống nếu chưa có</p>
        </div>
        
        <div className="flex gap-4 pt-2">
          <button 
            type="submit" 
            disabled={loading} 
            className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-6 py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 shadow-md"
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
                Thêm truyện
              </>
            )}
          </button>
          <Link 
            href="/admin/stories" 
            className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <FiX size={18} />
            Hủy
          </Link>
        </div>
      </form>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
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
      `}</style>
    </div>
  );
}