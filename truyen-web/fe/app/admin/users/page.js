'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getUsers, updateUserRole } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiArrowLeft, FiUsers, FiUserCheck, FiUserX } from 'react-icons/fi';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user?.role !== 'admin') {
      router.push('/');
    }
    if (user?.role === 'admin') {
      loadUsers();
    }
  }, [user, router]);

  const loadUsers = async () => {
    try {
      const res = await getUsers();
      // Xử lý đúng cấu trúc dữ liệu
      if (Array.isArray(res.data)) {
        setUsers(res.data);
      } else if (res.data && Array.isArray(res.data.users)) {
        setUsers(res.data.users);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error(err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole);
      alert('Cập nhật role thành công');
      loadUsers();
    } catch (err) {
      alert('Cập nhật thất bại');
    }
  };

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
      {/* Header với nút quay lại Dashboard */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
          <FiUsers size={24} />
          Quản lý người dùng
        </h1>
        <button
          onClick={() => router.push('/admin')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-500 transition-colors duration-200 group"
        >
          <FiArrowLeft className="group-hover:-translate-x-1 transition-transform duration-200" size={18} />
          <span className="text-sm">Quay lại Dashboard</span>
        </button>
      </div>
      
      {users.length === 0 ? (
        <div className="text-center py-12 text-gray-500 flex flex-col items-center gap-3">
          <FiUsers size={48} className="opacity-30" />
          <p>Chưa có người dùng nào. Hãy đăng ký tài khoản mới.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="px-4 py-3 text-left text-sm font-semibold">STT</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Tên</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Vai trò</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.map((userItem, index) => (
                <tr key={userItem.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 group">
                  <td className="px-4 py-3 text-sm">{index + 1}</td>
                  <td className="px-4 py-3 text-sm font-medium group-hover:text-blue-600 transition-colors duration-200">
                    {userItem.name || userItem.displayName || 'Người dùng'}
                  </td>
                  <td className="px-4 py-3 text-sm">{userItem.email}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      userItem.role === 'admin' 
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
                        : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      {userItem.role === 'admin' ? <FiUserCheck size={12} /> : <FiUserX size={12} />}
                      {userItem.role === 'admin' ? 'Quản trị' : 'Người dùng'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={userItem.role}
                      onChange={(e) => handleRoleChange(userItem.id, e.target.value)}
                      className="border rounded-lg p-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 cursor-pointer hover:border-blue-400"
                      disabled={userItem.id === user?.id}
                    >
                      <option value="reader">👤 Người dùng</option>
                      <option value="admin">👑 Quản trị</option>
                    </select>
                    {userItem.id === user?.id && (
                      <p className="text-xs text-gray-400 mt-1">Bạn không thể tự thay đổi role của chính mình</p>
                    )}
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
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}