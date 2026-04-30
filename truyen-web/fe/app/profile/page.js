'use client';
import { useEffect, useState } from 'react';
import { getMe } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Cookies from 'js-cookie';
import { FiEdit2, FiSave, FiX } from 'react-icons/fi';

export default function Profile() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [updating, setUpdating] = useState(false);
  const { user, login } = useAuth();

  useEffect(() => {
    if (user) {
      getMe()
        .then(res => {
          setUserData(res.data);
          setDisplayName(res.data.displayName || '');
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    
    try {
      const res = await api.put('/user/profile', { displayName });
      setUserData(res.data);
      
      const token = Cookies.get('token');
      if (token) {
        Cookies.set('user', JSON.stringify(res.data), { expires: 7 });
        login(token, res.data);
      }
      
      setEditing(false);
      alert('Cập nhật biệt danh thành công!');
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setUpdating(false);
    }
  };

  const getDisplayName = () => {
    if (userData?.displayName) return userData.displayName;
    return userData?.name || 'User';
  };

  if (!user) {
    return (
      <div className="text-center py-10 animate-fade-in">
        <p>Vui lòng <a href="/login" className="text-blue-500 hover:underline">đăng nhập</a></p>
      </div>
    );
  }

  if (loading) return <div className="text-center py-10 animate-pulse">Đang tải...</div>;
  if (!userData) return <div className="text-center py-10">Không tìm thấy thông tin</div>;

  return (
    <div className="max-w-md mx-auto mt-10 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        👤 Thông tin cá nhân
      </h1>
      
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 space-y-4 transition-all duration-300">
        {!editing ? (
          <>
            <div className="group hover:bg-gray-50 dark:hover:bg-gray-700 p-3 rounded-lg transition-all duration-200">
              <label className="text-sm text-gray-500 dark:text-gray-400">Tên tài khoản</label>
              <p className="text-lg font-medium dark:text-white">{userData.name}</p>
              <p className="text-xs text-gray-400">(Không thể thay đổi)</p>
            </div>
            
            <div className="group hover:bg-gray-50 dark:hover:bg-gray-700 p-3 rounded-lg transition-all duration-200">
              <label className="text-sm text-gray-500 dark:text-gray-400">Biệt danh (Tên hiển thị)</label>
              <p className="text-lg font-medium dark:text-white">{getDisplayName()}</p>
              <p className="text-xs text-gray-400">(Tên này sẽ hiển thị khi bạn bình luận)</p>
            </div>
            
            <div className="group hover:bg-gray-50 dark:hover:bg-gray-700 p-3 rounded-lg transition-all duration-200">
              <label className="text-sm text-gray-500 dark:text-gray-400">Email</label>
              <p className="text-lg font-medium dark:text-white">{userData.email}</p>
            </div>
            
            <div className="group hover:bg-gray-50 dark:hover:bg-gray-700 p-3 rounded-lg transition-all duration-200">
              <label className="text-sm text-gray-500 dark:text-gray-400">Vai trò</label>
              <p className="text-lg font-medium dark:text-white">
                {userData.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
              </p>
            </div>
            
            <button
              onClick={() => setEditing(true)}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md flex items-center justify-center gap-2"
            >
              <FiEdit2 size={18} />
              Đổi biệt danh
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Tên tài khoản</label>
              <input
                type="text"
                value={userData.name}
                disabled
                className="w-full border rounded-lg p-2 bg-gray-100 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
              />
              <p className="text-xs text-gray-400 mt-1">Không thể thay đổi</p>
            </div>
            
            <div className="group">
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Biệt danh (Tên hiển thị)</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={userData.name}
                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-800 dark:border-gray-700 group-hover:border-green-300"
              />
              <p className="text-xs text-gray-400 mt-1">Để trống sẽ hiển thị tên tài khoản</p>
            </div>
            
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={updating}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:transform-none shadow-md flex items-center justify-center gap-2"
              >
                {updating ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <FiSave size={18} />
                    Lưu biệt danh
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setDisplayName(userData.displayName || '');
                }}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md flex items-center justify-center gap-2"
              >
                <FiX size={18} />
                Hủy
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}