'use client';
import { useEffect, useState } from 'react';
import { getComments, createComment, updateComment, deleteComment, likeComment, dislikeComment } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiSend, FiThumbsUp, FiThumbsDown } from 'react-icons/fi';

export default function Comment({ storyId, chapterNumber = 0 }) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [replyContent, setReplyContent] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [replyToId, setReplyToId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [likingId, setLikingId] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    loadComments();
  }, [storyId, chapterNumber, refresh]);

  const loadComments = async () => {
    try {
      let res;
      if (chapterNumber > 0) {
        const { getCommentsByChapter } = await import('@/lib/api');
        res = await getCommentsByChapter(storyId, chapterNumber);
      } else {
        res = await getComments(storyId);
      }
      setComments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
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
      alert('Không thể like bình luận');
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
      alert('Không thể dislike bình luận');
    } finally {
      setLikingId(null);
    }
  };

  const handleSubmit = async (e, parentId = null) => {
    e.preventDefault();
    const commentContent = parentId ? replyContent[parentId] : content;
    if (!commentContent?.trim()) return;
    
    try {
      const { createComment } = await import('@/lib/api');
      const data = { story: storyId, content: commentContent };
      if (chapterNumber > 0) {
        data.chapter = chapterNumber;
        data.chapterNumber = chapterNumber;
      }
      if (parentId) {
        data.parentId = parentId;
      }
      
      await createComment(data);
      setContent('');
      setReplyContent({});
      setReplyToId(null);
      setRefresh(prev => prev + 1);
    } catch (err) {
      alert('Không thể gửi bình luận');
    }
  };

  const handleUpdate = async (commentId) => {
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

  const handleDelete = async (commentId) => {
    if (confirm('Bạn có chắc muốn xóa bình luận này?')) {
      await deleteComment(commentId);
      setRefresh(prev => prev + 1);
    }
  };

  const getDisplayName = (comment) => {
    return comment.displayName || comment.userName || comment.userEmail?.split('@')[0] || 'User';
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
        className={`comment-item ${isReply ? 'ml-8 mt-3' : 'border-b pb-3 mb-3'} animate-fade-in-up`}
        style={{ animationDelay: `${Math.random() * 0.1}s` }}
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-md hover:shadow-lg transition-all duration-300 hover:scale-110">
            {getDisplayName(comment).charAt(0).toUpperCase()}
          </div>
          <span className="font-semibold text-sm hover:text-blue-600 transition-colors duration-200">
            {getDisplayName(comment)}
          </span>
          {comment.chapterNumber > 0 && (
            <span className="text-gray-400 text-xs">· Chương {comment.chapterNumber}</span>
          )}
          <span className="text-xs text-gray-400">
            {new Date(comment.createdAt).toLocaleString()}
            {comment.updatedAt !== comment.createdAt && ' (đã sửa)'}
          </span>
        </div>
        
        {isEditing ? (
          <div className="mt-2 ml-9 animate-scale-in">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              rows="2"
              autoFocus
            />
            <div className="flex gap-2 mt-2">
              <button 
                onClick={() => handleUpdate(comment.id)} 
                className="bg-green-500 text-white px-3 py-1 rounded-lg text-xs hover:bg-green-600 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                Lưu
              </button>
              <button 
                onClick={() => setEditingId(null)} 
                className="bg-gray-400 text-white px-3 py-1 rounded-lg text-xs hover:bg-gray-500 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                Hủy
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-1 ml-9 text-gray-700 dark:text-gray-300 leading-relaxed">
            {comment.content}
          </p>
        )}
        
        <div className="flex gap-4 mt-2 ml-9">
          {/* Like button */}
          <button
            onClick={() => handleLike(comment.id)}
            disabled={isLiking}
            className={`like-btn flex items-center gap-1 text-xs transition-all duration-200 ${
              userLiked 
                ? 'text-blue-500' 
                : 'text-gray-400 hover:text-blue-500'
            } ${isLiking ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}`}
          >
            <FiThumbsUp size={14} className={`transition-transform duration-200 ${userLiked ? 'animate-bounce-in' : ''}`} />
            <span className="font-medium">{comment.likesCount || 0}</span>
          </button>
          
          {/* Dislike button */}
          <button
            onClick={() => handleDislike(comment.id)}
            disabled={isLiking}
            className={`dislike-btn flex items-center gap-1 text-xs transition-all duration-200 ${
              userDisliked 
                ? 'text-red-500' 
                : 'text-gray-400 hover:text-red-500'
            } ${isLiking ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}`}
          >
            <FiThumbsDown size={14} className={`transition-transform duration-200 ${userDisliked ? 'animate-bounce-in' : ''}`} />
            <span className="font-medium">{comment.dislikesCount || 0}</span>
          </button>
          
          {/* Reply button */}
          {user && (
            <button
              onClick={() => setReplyToId(isReplying ? null : comment.id)}
              className="reply-btn flex items-center gap-1 text-gray-400 text-xs hover:text-blue-500 transition-all duration-200 hover:scale-105"
            >
              <span className="text-sm">💬</span>
              {isReplying ? 'Hủy trả lời' : 'Trả lời'}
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
                className="edit-btn text-gray-400 text-xs hover:text-yellow-500 transition-all duration-200 hover:scale-105"
              >
                ✏️ Sửa
              </button>
              <button
                onClick={() => handleDelete(comment.id)}
                className="delete-btn text-gray-400 text-xs hover:text-red-500 transition-all duration-200 hover:scale-105"
              >
                🗑️ Xóa
              </button>
            </>
          )}
        </div>
        
        {!isEditing && isReplying && (
          <form onSubmit={(e) => handleSubmit(e, comment.id)} className="mt-3 ml-9 animate-slide-down">
            <div className="flex items-end gap-2">
              <textarea
                value={replyContent[comment.id] || ''}
                onChange={(e) => setReplyContent({ ...replyContent, [comment.id]: e.target.value })}
                placeholder={`Trả lời ${getDisplayName(comment)}...`}
                className="flex-1 border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all duration-200"
                rows="2"
                autoFocus
              />
              <button 
                type="submit" 
                className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <FiSend size={18} />
              </button>
            </div>
          </form>
        )}
        
        {comment.replies && comment.replies.map(reply => renderComment(reply, true))}
      </div>
    );
  };

  if (loading) return (
    <div className="mt-8 text-center text-gray-500">
      <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-2"></div>
      Đang tải bình luận...
    </div>
  );

  return (
    <div className="mt-8 border-t pt-6">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <span className="text-2xl">💬</span>
        Bình luận {chapterNumber > 0 ? `chương ${chapterNumber}` : ''}
        <span className="text-sm text-gray-400 font-normal">({getTotalComments(comments)})</span>
      </h3>
      
      {user ? (
        <form onSubmit={(e) => handleSubmit(e)} className="mb-8 animate-fade-in-up">
          <div className="flex items-end gap-2">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Viết bình luận..."
              className="flex-1 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all duration-200 hover:shadow-md"
              rows="3"
            />
            <button 
              type="submit" 
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 hover:scale-105 active:scale-95 shadow-md"
            >
              <FiSend size={20} />
            </button>
          </div>
        </form>
      ) : (
        <p className="text-gray-500 mb-6 text-sm animate-fade-in">
          <a href="/login" className="text-blue-500 hover:underline hover:text-blue-600 transition-colors duration-200">
            Đăng nhập
          </a> để bình luận
        </p>
      )}
      
      <div className="space-y-4">
        {comments.map(comment => renderComment(comment))}
        {comments.length === 0 && (
          <p className="text-gray-400 text-center py-8 animate-fade-in">
            ✨ Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
          </p>
        )}
      </div>

      {/* CSS Animations */}
      <style jsx>{`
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
        
        .comment-item {
          transition: all 0.3s ease;
        }
        
        .comment-item:hover {
          background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.05), transparent);
          border-radius: 8px;
          padding-left: 8px;
          margin-left: -8px;
        }
        
        .like-btn, .dislike-btn, .reply-btn, .edit-btn, .delete-btn {
          position: relative;
          overflow: hidden;
        }
        
        .like-btn::before, .dislike-btn::before, .reply-btn::before, .edit-btn::before, .delete-btn::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: rgba(59, 130, 246, 0.2);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: width 0.4s, height 0.4s;
        }
        
        .like-btn:hover::before, .dislike-btn:hover::before, .reply-btn:hover::before,
        .edit-btn:hover::before, .delete-btn:hover::before {
          width: 200%;
          height: 200%;
        }
      `}</style>
    </div>
  );
}