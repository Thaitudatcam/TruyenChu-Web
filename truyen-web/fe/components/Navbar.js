'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import useThemeStore from '@/store/themeStore';
import { 
  FiUser, 
  FiLock, 
  FiLogOut, 
  FiChevronDown,
  FiBarChart2,
  FiBookOpen,
  FiHeart
} from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useThemeStore();
  const [showDropdown, setShowDropdown] = useState(false);

  const getAvatar = () => {
    if (!user) return '👤';
    return user.displayName?.charAt(0).toUpperCase() || user.name?.charAt(0).toUpperCase() || 'U';
  };

  const getDisplayName = () => {
    if (!user) return '';
    return user.displayName || user.name || user.email?.split('@')[0];
  };

  return (
    <nav className={`${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-800'} text-white p-4 shadow-lg sticky top-0 z-50`}>
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent hover:scale-105 transition-transform duration-300">
          📚 Truyện Hay
        </Link>
        
        <div className="flex gap-4 items-center">
          <Link href="/trang-chu" className="hover:text-gray-300 transition-all duration-300 relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-white after:transition-all after:duration-300 hover:after:w-full">
            Trang chủ
          </Link>
          <Link href="/tim-kiem" className="hover:text-gray-300 transition-all duration-300 relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-white after:transition-all after:duration-300 hover:after:w-full">
            Danh sách
          </Link>
          
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 hover:text-gray-300 focus:outline-none transition-colors duration-300 group"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-md group-hover:scale-105 transition-transform duration-300">
                  {getAvatar()}
                </div>
                <span className="hidden sm:inline">{getDisplayName()}</span>
                <FiChevronDown className={`w-4 h-4 transition-transform duration-300 ${showDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {showDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute right-0 mt-3 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-2xl z-50 text-gray-800 dark:text-gray-200 overflow-hidden border border-gray-100 dark:border-gray-700 animate-fade-in">
                    <div className="py-2">
                      {/* Email header */}
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Đăng nhập với</p>
                        <p className="font-semibold truncate">{user.email}</p>
                      </div>
                      
                      {/* Trang cá nhân */}
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 group"
                        onClick={() => setShowDropdown(false)}
                      >
                        <FiUser size={18} className="text-gray-500 group-hover:text-blue-500 transition-colors" />
                        <span>Trang cá nhân</span>
                      </Link>
                      
                      {/* Dashboard Admin - icon FiBarChart2 */}
                      {user.role === 'admin' && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 group"
                          onClick={() => setShowDropdown(false)}
                        >
                          <FiBarChart2 size={18} className="text-gray-500 group-hover:text-purple-500 transition-colors" />
                          <span>Dashboard Admin</span>
                        </Link>
                      )}
                      
                      {/* Lịch sử đọc - icon FiBookOpen */}
                      <Link
                        href="/history"
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 group"
                        onClick={() => setShowDropdown(false)}
                      >
                        <FiBookOpen size={18} className="text-gray-500 group-hover:text-green-500 transition-colors" />
                        <span>Lịch sử đọc</span>
                      </Link>
                      
                      {/* Truyện yêu thích - icon FiHeart */}
                      <Link
                        href="/favorites"
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 group"
                        onClick={() => setShowDropdown(false)}
                      >
                        <FiHeart size={18} className="text-gray-500 group-hover:text-red-500 transition-colors" />
                        <span>Truyện yêu thích</span>
                      </Link>
                      
                      {/* Đổi mật khẩu */}
                      <Link
                        href="/change-password"
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 group"
                        onClick={() => setShowDropdown(false)}
                      >
                        <FiLock size={18} className="text-gray-500 group-hover:text-yellow-500 transition-colors" />
                        <span>Đổi mật khẩu</span>
                      </Link>
                      
                      <hr className="my-2 border-gray-100 dark:border-gray-700" />
                      
                      {/* Đăng xuất */}
                      <button
                        onClick={() => {
                          logout();
                          setShowDropdown(false);
                        }}
                        className="flex items-center gap-3 w-full text-left px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 text-red-600 dark:text-red-400 group"
                      >
                        <FiLogOut size={18} className="transition-transform duration-200 group-hover:scale-110" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="hover:text-gray-300 transition-all duration-300">Đăng nhập</Link>
              <Link href="/register" className="hover:text-gray-300 transition-all duration-300">Đăng ký</Link>
            </>
          )}
          
          <button
            onClick={toggleTheme}
            className="ml-4 p-2 rounded-full hover:bg-gray-700 transition-all duration-300 hover:scale-110 hover:rotate-12"
            aria-label="Chuyển theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </nav>
  );
}