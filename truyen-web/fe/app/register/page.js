'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '@/lib/api';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      await register(username, email, password);
      router.push('/login?registered=true');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
        ✨ Đăng ký
      </h1>
      
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 animate-shake">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="group">
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Tên tài khoản *
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-800 dark:border-gray-700 group-hover:border-green-300"
            required
          />
          <p className="text-xs text-gray-500 mt-1">Tên này sẽ hiển thị khi bạn bình luận (có thể đổi biệt danh sau)</p>
        </div>
        
        <div className="group">
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Email *
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-800 dark:border-gray-700 group-hover:border-green-300"
            required
          />
        </div>
        
        <div className="group">
          <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Mật khẩu *
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-lg p-3 pr-12 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 dark:bg-gray-800 dark:border-gray-700 group-hover:border-green-300"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
            >
              {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
            </button>
          </div>
        </div>
        
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md"
        >
          Đăng ký
        </button>
      </form>
      
      <p className="text-center mt-6 text-sm text-gray-600 dark:text-gray-400">
        Đã có tài khoản?{' '}
        <a href="/login" className="text-green-500 hover:text-green-600 hover:underline transition-colors duration-200">
          Đăng nhập
        </a>
      </p>
    </div>
  );
}