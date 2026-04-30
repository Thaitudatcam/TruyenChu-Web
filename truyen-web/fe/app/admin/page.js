'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading) return <div className="text-center py-10">Đang tải...</div>;
  if (!user || user.role !== 'admin') return null;

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-bold mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        📊 Admin Dashboard
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/admin/stories">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">📚 Quản lý truyện</h2>
            <p className="opacity-90">Thêm, sửa, xóa truyện</p>
          </div>
        </Link>
        
        <Link href="/admin/chapters">
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">📖 Quản lý chapter</h2>
            <p className="opacity-90">Thêm, sửa, xóa chapter</p>
          </div>
        </Link>
        
        <Link href="/admin/users">
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">👥 Quản lý user</h2>
            <p className="opacity-90">Xem danh sách người dùng</p>
          </div>
        </Link>
      </div>
    </div>
  );
}