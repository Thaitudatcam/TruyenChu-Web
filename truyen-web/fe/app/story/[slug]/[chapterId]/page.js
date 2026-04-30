'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getChapter, getStoryBySlug, getChapterComments, createComment, updateComment, deleteComment, likeComment, dislikeComment } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiSend, FiEdit2, FiTrash2, FiMessageSquare, FiThumbsUp, FiThumbsDown } from 'react-icons/fi';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:1337';

export default function ReadChapter() {
  const { slug, chapterId } = useParams();
  const [chapter, setChapter] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [storyTitle, setStoryTitle] = useState('');
  const [comments, setComments] = useState([]);
  const [commentContent, setCommentContent] = useState('');
  const [replyContent, setReplyContent] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [replyToId, setReplyToId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showChapterList, setShowChapterList] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [likingId, setLikingId] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (chapterId && slug) {
      loadData();
    }
  }, [chapterId, slug, refresh]);

  const loadData = async () => {
    try {
      const chapterRes = await getChapter(chapterId);
      setChapter(chapterRes.data);
      
      const storyRes = await getStoryBySlug(slug);
      setStoryTitle(storyRes.data.title);
      setChapters(storyRes.data.chapters || []);
      
      const commentsRes = await getChapterComments(slug, chapterRes.data.chapterNumber);
      setComments(commentsRes.data);
      
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.message);
      setLoading(false);
    }
  };

  // Xử lý like
  const handleLike = async (commentId) => {
    if (!user) {
      alert('Vui lòng đăng nhập để like');
      return;
    }
    setLikingId(commentId);
    try {
      await likeComment(commentId);
      setRefresh(prev => prev + 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLikingId(null);
    }
  };

  // Xử lý dislike
  const handleDislike = async (commentId) => {
    if (!user) {
      alert('Vui lòng đăng nhập để dislike');
      return;
    }
    setLikingId(commentId);
    try {
      await dislikeComment(commentId);
      setRefresh(prev => prev + 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLikingId(null);
    }
  };

  const handleComment = async (e, parentId = null) => {
    e.preventDefault();
    const commentContentValue = parentId ? replyContent[parentId] : commentContent;
    if (!commentContentValue?.trim()) return;
    
    try {
      const data = {
        story: slug,
        content: commentContentValue,
        chapter: chapter.id,
        chapterNumber: chapter.chapterNumber
      };
      if (parentId) {
        data.parentId = parentId;
      }
      
      await createComment(data);
      setCommentContent('');
      setReplyContent({});
      setReplyToId(null);
      setRefresh(prev => prev + 1);
    } catch (err) {
      alert('Không thể gửi bình luận');
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editContent.trim()) return;
    
    try {
      await updateComment(commentId, { content: editContent });
      setEditingId(null);
      setEditContent('');
      setRefresh(prev => prev + 1);
    } catch (err) {
      alert('Không thể cập nhật bình luận');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (confirm('Xóa bình luận?')) {
      await deleteComment(commentId);
      setRefresh(prev => prev + 1);
    }
  };

  const getDisplayName = (comment) => {
    return comment.displayName || comment.userName || comment.userEmail?.split('@')[0] || 'Người dùng';
  };

  const getTotalComments = (commentsList) => {
    let total = 0;
    commentsList.forEach(comment => {
      total += 1;
      if (comment.replies && comment.replies.length > 0) {
        total += comment.replies.length;
      }
    });
    return total;
  };

  const renderComment = (comment, isReply = false) => {
    const isEditing = editingId === comment.id;
    const isReplying = replyToId === comment.id;
    const canInteract = user && (user.id === comment.user || user.role === 'admin');
    const userLiked = comment.userReaction === 'like';
    const userDisliked = comment.userReaction === 'dislike';
    const isLiking = likingId === comment.id;

    return (
      <div 
        key={comment.id} 
        className={`group ${isReply ? 'ml-10 mt-3' : 'border-b border-gray-100 dark:border-gray-700 pb-4 mb-4'} animate-fade-in-up`}
        style={{ animationDelay: `${Math.random() * 0.1}s` }}
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-sm flex-shrink-0 transition-all duration-300 hover:scale-110 hover:shadow-md">
            {getDisplayName(comment).charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-gray-800 dark:text-gray-200 hover:text-blue-600 transition-colors duration-200">
                {getDisplayName(comment)}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(comment.createdAt).toLocaleString()}
                {comment.updatedAt !== comment.createdAt && ' (đã sửa)'}
              </span>
            </div>

            {isEditing ? (
              <div className="mt-2 animate-scale-in">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 transition-all duration-200"
                  rows="2"
                  autoFocus
                />
                <div className="flex gap-2 mt-2">
                  <button 
                    onClick={() => handleUpdateComment(comment.id)} 
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-xs transition-all duration-200 hover:scale-105 active:scale-95"
                  >
                    Lưu
                  </button>
                  <button 
                    onClick={() => setEditingId(null)} 
                    className="bg-gray-400 hover:bg-gray-500 text-white px-3 py-1 rounded-lg text-xs transition-all duration-200 hover:scale-105 active:scale-95"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-1 text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                {comment.content}
              </p>
            )}

            <div className="flex items-center gap-4 mt-2">
              {/* Like button */}
              <button
                onClick={() => handleLike(comment.id)}
                disabled={isLiking}
                className={`flex items-center gap-1 text-xs transition-all duration-200 ${
                  userLiked 
                    ? 'text-blue-500' 
                    : 'text-gray-400 hover:text-blue-500'
                } ${isLiking ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}`}
              >
                <FiThumbsUp size={12} className={`transition-transform duration-200 ${userLiked ? 'animate-bounce-in' : ''}`} />
                <span>{comment.likesCount || 0}</span>
              </button>
              
              {/* Dislike button */}
              <button
                onClick={() => handleDislike(comment.id)}
                disabled={isLiking}
                className={`flex items-center gap-1 text-xs transition-all duration-200 ${
                  userDisliked 
                    ? 'text-red-500' 
                    : 'text-gray-400 hover:text-red-500'
                } ${isLiking ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}`}
              >
                <FiThumbsDown size={12} className={`transition-transform duration-200 ${userDisliked ? 'animate-bounce-in' : ''}`} />
                <span>{comment.dislikesCount || 0}</span>
              </button>
              
              {/* Reply button */}
              {user && (
                <button
                  onClick={() => setReplyToId(isReplying ? null : comment.id)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-500 transition-all duration-200 hover:scale-105"
                >
                  <FiMessageSquare size={12} />
                  {isReplying ? 'Hủy' : 'Trả lời'}
                </button>
              )}
              
              {/* Edit/Delete buttons */}
              {canInteract && (
                <>
                  <button
                    onClick={() => {
                      setEditingId(comment.id);
                      setEditContent(comment.content);
                      setReplyToId(null);
                    }}
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-yellow-500 transition-all duration-200 hover:scale-105"
                  >
                    <FiEdit2 size={12} />
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-all duration-200 hover:scale-105"
                  >
                    <FiTrash2 size={12} />
                    Xóa
                  </button>
                </>
              )}
            </div>

            {!isEditing && isReplying && (
              <form onSubmit={(e) => handleComment(e, comment.id)} className="mt-3 animate-slide-down">
                <div className="flex items-end gap-2">
                  <textarea
                    value={replyContent[comment.id] || ''}
                    onChange={(e) => setReplyContent({ ...replyContent, [comment.id]: e.target.value })}
                    placeholder={`Trả lời ${getDisplayName(comment)}...`}
                    className="flex-1 border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 resize-none transition-all duration-200"
                    rows="2"
                    autoFocus
                  />
                  <button 
                    type="submit" 
                    className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
                  >
                    <FiSend size={16} />
                  </button>
                </div>
              </form>
            )}

            {comment.replies && comment.replies.map(reply => renderComment(reply, true))}
          </div>
        </div>
      </div>
    );
  };

  const currentIndex = chapters.findIndex(ch => ch.id === chapterId);
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  if (loading) return (
    <div className="text-center py-10 dark:text-gray-300">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mr-2"></div>
      Đang tải nội dung...
    </div>
  );
  if (error) return <div className="text-center py-10 text-red-500">Lỗi: {error}</div>;
  if (!chapter) return <div className="text-center py-10 dark:text-gray-300">Không tìm thấy chương</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-sm mb-4 flex items-center gap-2 animate-fade-in">
        <Link href="/" className="hover:text-blue-500 transition dark:text-gray-300 text-gray-600 font-medium hover:scale-105 inline-block">
          🏠 Trang chủ
        </Link>
        <span className="text-gray-400 dark:text-gray-500">/</span>
        <Link href={`/story/${slug}`} className="hover:text-blue-500 transition dark:text-gray-300 text-gray-600 font-medium hover:scale-105 inline-block">
          {storyTitle || slug}
        </Link>
        <span className="text-gray-400 dark:text-gray-500">/</span>
        <span className="dark:text-gray-100 text-gray-800 font-semibold">
          Chương {chapter.chapterNumber}
        </span>
      </div>

      <h1 className="text-xl font-bold mb-2 dark:text-white animate-fade-in-up">
        {storyTitle} - Chương {chapter.chapterNumber}: {chapter.title}
      </h1>
      <div className="prose max-w-none mt-6 dark:prose-invert animate-fade-in" dangerouslySetInnerHTML={{ __html: chapter.content }} />
      
      <div className="flex justify-between items-center mt-8 pt-4 border-t dark:border-gray-700 gap-2">
        {prevChapter ? (
          <Link 
            href={`/story/${slug}/${prevChapter.id}`} 
            className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 px-3 py-1.5 rounded-full text-sm transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <span>←</span>
            <span>{prevChapter.chapterNumber}</span>
          </Link>
        ) : <div className="w-16"></div>}
        
        <button 
          onClick={() => setShowChapterList(true)} 
          className="flex items-center gap-1 bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800 px-3 py-1.5 rounded-full text-sm transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <span>📖</span>
          <span>Danh sách</span>
        </button>
        
        {nextChapter ? (
          <Link 
            href={`/story/${slug}/${nextChapter.id}`} 
            className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 px-3 py-1.5 rounded-full text-sm transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <span>{nextChapter.chapterNumber}</span>
            <span>→</span>
          </Link>
        ) : <div className="w-16"></div>}
      </div>

      {/* Phần bình luận */}
      <div className="mt-8 border-t pt-6 dark:border-gray-700">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 dark:text-white">
          <span className="text-2xl">💬</span>
          Bình luận chương {chapter.chapterNumber}
          <span className="text-sm text-gray-400 font-normal animate-pulse">({getTotalComments(comments)})</span>
        </h3>
        
        {user ? (
          <form onSubmit={(e) => handleComment(e)} className="mb-8 animate-fade-in-up">
            <div className="flex items-end gap-2">
              <textarea
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="Viết bình luận..."
                className="flex-1 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:placeholder-gray-400 transition-all duration-200 hover:shadow-md"
                rows="3"
              />
              <button 
                type="submit" 
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-3 rounded-lg transition-all duration-300 hover:scale-105 active:scale-95 shadow-md"
              >
                <FiSend size={20} />
              </button>
            </div>
          </form>
        ) : (
          <p className="text-gray-500 mb-6 text-sm dark:text-gray-400 animate-fade-in">
            <a href="/login" className="text-blue-500 hover:underline hover:text-blue-600 transition-colors duration-200">
              Đăng nhập
            </a> để bình luận
          </p>
        )}
        
        <div className="space-y-2">
          {comments.map(comment => renderComment(comment))}
          {comments.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm animate-fade-in">
              ✨ Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
            </div>
          )}
        </div>
      </div>

      {/* Modal danh sách chương */}
      {showChapterList && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in" 
          onClick={() => setShowChapterList(false)}
        >
          <div 
            className="bg-white rounded-lg w-full max-w-md max-h-[80vh] overflow-hidden dark:bg-gray-800 animate-scale-in" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
              <h3 className="text-lg font-bold dark:text-white">Danh sách chương</h3>
              <button 
                onClick={() => setShowChapterList(false)} 
                className="text-gray-500 hover:text-gray-700 text-2xl dark:text-gray-400 dark:hover:text-gray-200 transition-all duration-200 hover:scale-110 active:scale-95"
              >
                ×
              </button>
            </div>
            <div className="overflow-y-auto max-h-[60vh] p-2">
              <div className="grid grid-cols-2 gap-1">
                {[...chapters].reverse().map((ch, idx) => (
                  <Link
                    key={ch.id}
                    href={`/story/${slug}/${ch.id}`}
                    onClick={() => setShowChapterList(false)}
                    className={`block px-3 py-2 rounded text-sm transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300 hover:scale-105 ${
                      ch.id === chapterId 
                        ? 'bg-blue-100 text-blue-700 font-medium dark:bg-blue-900 dark:text-blue-300' 
                        : ''
                    }`}
                    style={{ animationDelay: `${idx * 0.02}s` }}
                  >
                    Chương {ch.chapterNumber}: {ch.title || 'Không tiêu đề'}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes bounceIn {
          0% {
            transform: scale(0);
          }
          50% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
          }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        
        .animate-fade-in-up {
          animation: fadeInUp 0.4s ease-out forwards;
        }
        
        .animate-scale-in {
          animation: scaleIn 0.3s ease-out forwards;
        }
        
        .animate-slide-down {
          animation: slideDown 0.3s ease-out forwards;
        }
        
        .animate-bounce-in {
          animation: bounceIn 0.3s ease-out forwards;
        }
        
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
        
        .group:hover {
          background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.03), transparent);
          border-radius: 12px;
        }
      `}</style>
    </div>
  );
}