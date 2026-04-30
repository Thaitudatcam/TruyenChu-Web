'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getHistory, clearHistory, deleteHistoryItem } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadHistory();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadHistory = async () => {
    try {
      const res = await getHistory();
      let data = res.data;
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        data = data.histories || [];
      }
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = async () => {
    if (confirm('Xóa toàn bộ lịch sử?')) {
      await clearHistory();
      loadHistory();
    }
  };

  const handleDelete = async (id) => {
    await deleteHistoryItem(id);
    loadHistory();
  };

  if (!user) {
    return (
      <div className="text-center py-10 animate-fade-in">
        <p>Vui lòng <a href="/login" className="text-blue-500 hover:underline">đăng nhập</a> để xem lịch sử</p>
      </div>
    );
  }

  if (loading) return <div className="text-center py-10 animate-pulse">Đang tải...</div>;

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          📜 Lịch sử đọc
        </h1>
        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 shadow-md"
          >
            🗑️ Xóa tất cả
          </button>
        )}
      </div>
      
      {history.length === 0 ? (
        <p className="text-gray-500 text-center py-10">Chưa có lịch sử đọc nào.</p>
      ) : (
        <div className="space-y-3">
          {history.map((item, index) => (
            <div 
              key={item.id} 
              className="border rounded-lg p-4 flex justify-between items-center bg-white dark:bg-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <Link href={`/story/${item.story}`} className="flex-1 group">
                <div>
                  <h3 className="font-semibold text-lg group-hover:text-blue-600 transition-colors duration-200">
                    {item.storyTitle || item.story}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                    <span>📖</span> Đã đọc chương {item.chapterNumber}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1">
                    <span>🕐</span> {new Date(item.lastReadAt).toLocaleString()}
                  </p>
                </div>
              </Link>
              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-500 hover:text-red-700 ml-4 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 hover:scale-110"
                title="Xóa"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}