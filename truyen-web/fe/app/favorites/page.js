'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getFavorites } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:1337';

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadFavorites();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadFavorites = async () => {
    try {
      const res = await getFavorites();
      console.log('Favorites data:', res.data);
      setFavorites(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-10 animate-fade-in">
        <p>Vui lòng <a href="/login" className="text-blue-500 hover:underline">đăng nhập</a> để xem truyện yêu thích</p>
      </div>
    );
  }

  if (loading) return <div className="text-center py-10 animate-pulse">Đang tải...</div>;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
        ❤️ Truyện yêu thích
      </h1>
      
      {favorites.length === 0 ? (
        <p className="text-gray-500 text-center py-10">Chưa có truyện yêu thích nào.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((fav, index) => {
            const hasNewChapter = fav.latestChapter && 
              new Date(fav.latestChapter.createdAt) > new Date(fav.createdAt);
            
            return (
              <Link key={fav.id} href={`/story/${fav.storySlug}`}>
                <div 
                  className={`border rounded-lg overflow-hidden shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer dark:border-gray-700 dark:bg-gray-800 bg-white group animate-fade-in ${
                    hasNewChapter ? 'ring-2 ring-green-500 animate-pulse-ring' : ''
                  }`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {hasNewChapter && (
                    <div className="absolute top-2 right-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs px-2 py-1 rounded-full z-10 shadow-md animate-bounce-slow">
                      🔥 Chap {fav.latestChapter.chapterNumber} mới!
                    </div>
                  )}
                  <div className="flex p-3">
                    <img 
                      src={fav.coverImage ? `${baseUrl}${fav.coverImage}` : '/images/covers/default.jpg'}
                      className="w-24 h-32 object-cover rounded transition-transform duration-300 group-hover:scale-105"
                      alt={fav.storyTitle}
                      onError={(e) => { e.target.src = '/images/covers/default.jpg'; }}
                    />
                    <div className="ml-3 flex-1">
                      <h3 className="font-bold dark:text-white group-hover:text-red-500 transition-colors duration-200">
                        {fav.storyTitle}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 dark:text-gray-400 flex items-center gap-1">
                        <span>📚</span> {fav.totalChapters || 0} chương
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                        {fav.storyStatus === 'ongoing' ? '🟢 Đang ra' : '🔵 Hoàn thành'}
                      </p>
                      {fav.latestChapter && (
                        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                          <span>✨</span> Chap mới: {fav.latestChapter.chapterNumber}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}