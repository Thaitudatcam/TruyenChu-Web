'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { getCategories } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiSave, FiX, FiEdit2, FiPlus } from 'react-icons/fi';

export default function EditStory() {
  const { id } = useParams();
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
  const [loadingStory, setLoadingStory] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/');
    }
    loadCategories();
    if (id) loadStory();
  }, [id]);

  const loadCategories = async () => {
    try {
      const res = await getCategories();
      setAllCategories(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadStory = async () => {
    try {
      const res = await api.get(`/stories/${id}?edit=true`);
      const story = res.data;
      setFormData({
        title: story.title || '',
        slug: story.slug || '',
        description: story.description || '',
        coverImage: story.coverImage || '',
        categories: story.categories || [],
        status: story.status || 'ongoing'
      });
    } catch (err) {
      console.error(err);
      setError('Không thể tải thông tin truyện');
    } finally {
      setLoadingStory(false);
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
      await api.put(`/stories/${id}`, {
        title: formData.title,
        slug: formData.slug,
        description: formData.description,
        coverImage: formData.coverImage,
        categories: formData.categories,
        status: formData.status
      });
      alert('Cập nhật truyện thành công!');
      router.push('/admin/stories');
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-10">Đang chuyển hướng...</div>;
  }

  if (loadingStory) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <FiEdit2 />
        Sửa truyện
      </h1>
      
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <div>
          <label className="block text-sm font-medium mb-1">Tên truyện *</label>
          <input 
            type="text" 
            name="title" 
            value={formData.title} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:bg-gray-700"
            required 
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Slug *</label>
          <input 
            type="text" 
            name="slug" 
            value={formData.slug} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:bg-gray-700"
            required 
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Trạng thái</label>
          <select 
            name="status" 
            value={formData.status} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:bg-gray-700"
          >
            <option value="ongoing">🟢 Đang ra</option>
            <option value="completed">🔵 Hoàn thành</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Thể loại</label>
          <div className="grid grid-cols-3 gap-2 border rounded-lg p-3 max-h-40 overflow-y-auto bg-gray-50 dark:bg-gray-700">
            {allCategories.map(cat => (
              <label key={cat} className="flex items-center gap-2 text-sm cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.categories.includes(cat)} 
                  onChange={() => handleCategoryChange(cat)} 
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
              className="flex-1 border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:bg-gray-700"
            />
            <button
              type="button"
              onClick={addNewCategory}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 rounded-lg"
            >
              <FiPlus />
            </button>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Mô tả</label>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange} 
            rows="5" 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:bg-gray-700"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">URL ảnh bìa</label>
          <input 
            type="text" 
            name="coverImage" 
            value={formData.coverImage} 
            onChange={handleChange} 
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 dark:bg-gray-700"
            placeholder="/uploads/cover.jpg" 
          />
        </div>
        
        <div className="flex gap-4">
          <button 
            type="submit" 
            disabled={loading} 
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
          >
            <FiSave />
            {loading ? 'Đang xử lý...' : 'Cập nhật'}
          </button>
          <Link 
            href="/admin/stories" 
            className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
          >
            <FiX />
            Hủy
          </Link>
        </div>
      </form>
    </div>
  );
}