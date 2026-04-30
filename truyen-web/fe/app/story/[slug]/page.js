'use client';
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  getStoryBySlug,
  getHistory,
  toggleFavorite,
  checkFavorite,
  rateStory,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Comment from "@/components/Comment";
import StarRating from "@/components/StarRating";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { toast } from "react-hot-toast";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:1337";

export default function StoryDetail() {
  const { slug } = useParams();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [readChapters, setReadChapters] = useState([]);
  const [lastReadChapter, setLastReadChapter] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [userRating, setUserRating] = useState(null);
  const [ratingAvg, setRatingAvg] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (slug) {
      loadStory();
    }
  }, [slug]);

  useEffect(() => {
    if (user && story) {
      loadHistory();
      checkIfFavorited();
    }
  }, [user, story]);

  const loadStory = async () => {
    try {
      const res = await getStoryBySlug(slug);
      setStory(res.data);
      setUserRating(res.data.userRating || null);
      setRatingAvg(res.data.ratingAvg || 0);
      setRatingCount(res.data.ratingCount || 0);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await getHistory();
      let historyData = res.data;

      if (
        historyData &&
        typeof historyData === "object" &&
        !Array.isArray(historyData)
      ) {
        historyData = historyData.histories || [];
      }

      if (!Array.isArray(historyData)) {
        historyData = [];
      }

      const storyHistories = historyData.filter((h) => h.story === slug);
      const readIds = storyHistories
        .map((h) => {
          if (typeof h.chapter === "object") return h.chapter.id;
          return h.chapter;
        })
        .filter((id) => id);

      setReadChapters(readIds);

      const latestHistory = storyHistories.sort((a, b) => b.lastReadAt - a.lastReadAt)[0];
      if (latestHistory && latestHistory.chapter && story?.chapters) {
        const chapterId = typeof latestHistory.chapter === "object" 
          ? latestHistory.chapter.id 
          : latestHistory.chapter;
        const chapterInfo = story.chapters.find(ch => ch.id === chapterId);
        if (chapterInfo) {
          setLastReadChapter(chapterInfo);
        }
      }
    } catch (err) {
      console.error("Error loading history:", err);
      setReadChapters([]);
      setLastReadChapter(null);
    }
  };

  const checkIfFavorited = async () => {
    try {
      const res = await checkFavorite(story.id);
      setIsFavorited(res.data.favorited);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để yêu thích truyện");
      return;
    }

    try {
      const res = await toggleFavorite({
        storyId: story.id,
        storySlug: story.slug,
        storyTitle: story.title,
        coverImage: story.coverImage,
      });
      setIsFavorited(res.data.favorited);
      toast.success(res.data.message);
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra");
    }
  };

  const handleRate = async (value) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để đánh giá truyện");
      return;
    }
    
    try {
      const result = await rateStory(story.id, value);
      setUserRating(result.userRating);
      setRatingAvg(result.ratingAvg);
      setRatingCount(result.ratingCount);
      toast.success(`Cảm ơn bạn đã đánh giá ${value} ⭐`);
    } catch (err) {
      console.error(err);
      toast.error("Không thể gửi đánh giá");
    }
  };

  if (loading) return <div className="text-center py-10 animate-pulse">Đang tải...</div>;
  if (!story) return <div className="text-center py-10">Không tìm thấy truyện</div>;

  const firstChapter = story.chapters?.[0];
  const lastChapter = story.chapters?.[story.chapters.length - 1];
  const hasHistory = lastReadChapter && lastReadChapter.id !== firstChapter?.id;
  const hasNoChapters = !story.chapters || story.chapters.length === 0;

  // Nếu chưa có chapter nào, hiển thị thông báo
  if (hasNoChapters) {
    return (
      <div className="animate-fade-in">
        <div className="flex gap-6">
          <img
            src={story.coverImage ? `${baseUrl}${story.coverImage}` : '/images/covers/default.jpg'}
            className="w-48 h-64 object-cover rounded shadow transition-transform duration-300 hover:scale-105"
            alt={story.title}
            onError={(e) => { e.target.src = '/images/covers/default.jpg'; }}
          />
          <div className="flex-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {story.title}
            </h1>
            
            <div className="mt-2 flex items-center gap-3">
              <StarRating 
                rating={ratingAvg}
                totalRatings={ratingCount}
                userRating={userRating}
                onRate={handleRate}
                size="lg"
                showCount={true}
              />
              {ratingCount > 0 && (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  ⭐ {ratingAvg.toFixed(1)}/5
                </span>
              )}
            </div>
            
            <p className="text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-1">
              <span>👁</span> {story.views} lượt xem
            </p>

            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Trạng thái: {story.status === "ongoing" ? "🟢 Đang ra" : "🔵 Hoàn thành"}
            </p>

            {story.categories && story.categories.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {story.categories.map((cat) => (
                  <span key={cat} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full">
                    #{cat}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 prose dark:prose-invert" dangerouslySetInnerHTML={{ __html: story.description }} />
            
            {/* Thông báo chưa có chapter */}
            <div className="mt-6 p-4 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-yellow-800 dark:text-yellow-300">
              <p className="font-semibold">📝 Truyện này chưa có chapter nào!</p>
              <p className="text-sm mt-1">Vui lòng quay lại sau.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex gap-6">
        <img
          src={story.coverImage ? `${baseUrl}${story.coverImage}` : '/images/covers/default.jpg'}
          className="w-48 h-64 object-cover rounded shadow transition-transform duration-300 hover:scale-105"
          alt={story.title}
          onError={(e) => { e.target.src = '/images/covers/default.jpg'; }}
        />
        <div className="flex-1">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {story.title}
          </h1>
          
          <div className="mt-2 flex items-center gap-3">
            <StarRating 
              rating={ratingAvg}
              totalRatings={ratingCount}
              userRating={userRating}
              onRate={handleRate}
              size="lg"
              showCount={true}
            />
            {ratingCount > 0 && (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                ⭐ {ratingAvg.toFixed(1)}/5
              </span>
            )}
          </div>
          
          <p className="text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-1">
            <span>👁</span> {story.views} lượt xem
          </p>

          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Trạng thái: {story.status === "ongoing" ? "🟢 Đang ra" : "🔵 Hoàn thành"}
          </p>

          {story.categories && story.categories.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {story.categories.map((cat) => (
                <span key={cat} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200">
                  #{cat}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 prose dark:prose-invert" dangerouslySetInnerHTML={{ __html: story.description }} />
        </div>
      </div>

      {/* Nút đọc - chỉ hiển thị nếu có chapter */}
      <div className="mt-6 flex flex-wrap gap-3 items-center">
        {firstChapter && (
          <Link
            href={`/story/${slug}/${firstChapter.id}`}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-5 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md flex items-center gap-2"
          >
            <span>📖</span>
            Đọc từ đầu
          </Link>
        )}

        {hasHistory && lastReadChapter && (
          <Link
            href={`/story/${slug}/${lastReadChapter.id}`}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white px-5 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md flex items-center gap-2"
          >
            <span>📌</span>
            Đọc tiếp (Chương {lastReadChapter.chapterNumber})
          </Link>
        )}

        {lastChapter && (
          <Link
            href={`/story/${slug}/${lastChapter.id}`}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-5 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md flex items-center gap-2"
          >
            <span>🚀</span>
            Chap mới nhất
          </Link>
        )}

        <button
          onClick={handleToggleFavorite}
          className={`p-2 rounded-full transition-all duration-300 transform hover:scale-110 active:scale-95 ${
            isFavorited ? "text-red-500" : "text-gray-400 hover:text-red-400"
          }`}
        >
          {isFavorited ? <FaHeart size={28} /> : <FaRegHeart size={28} />}
        </button>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4 dark:text-white">📖 Danh sách chương</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {story.chapters?.map((ch, index) => (
            <Link key={ch.id} href={`/story/${slug}/${ch.id}`}>
              <div
                className={`border rounded-lg p-2 hover:bg-blue-50 dark:hover:bg-blue-900 transition-all duration-200 hover:-translate-y-0.5 ${
                  readChapters.includes(ch.id)
                    ? "bg-green-50 dark:bg-green-900 border-green-400"
                    : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                } ${
                  lastReadChapter?.id === ch.id ? "ring-2 ring-yellow-400" : ""
                }`}
                style={{ animationDelay: `${index * 0.03}s` }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    Chương {ch.chapterNumber}: {ch.title || "Không tiêu đề"}
                  </span>
                  {readChapters.includes(ch.id) && (
                    <span className="text-xs text-green-600 dark:text-green-400">✓</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Comment key={story.slug} storyId={story.slug} />
    </div>
  );
}