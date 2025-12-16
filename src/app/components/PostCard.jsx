import React from 'react';
import { Trash2, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import '../../styles/post-card.css';

export const PostCard = ({ post, onDelete, onLike }) => {
  const { user } = useAuth();
  const isOwner = user && user.id === post.user_id;
  const isLiked = post.likes?.some(like => like.user_id === user?.id);
  const likesCount = post.likes?.length || 0;

  return (
    <div className="post-card">
      <div className="post-card-header">
        <div className="post-card-header-content">
          <h4 className="post-card-title">{post.title}</h4>
          <p className="post-card-meta">
            by {post.user?.username || 'Unknown'} •{' '}
            {post.created_at && formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
          </p>
        </div>
        
        {isOwner && onDelete && (
          <button
            onClick={() => onDelete(post.id)}
            className="post-card-delete-btn"
            title="Delete post"
          >
            <Trash2 className="icon" />
          </button>
        )}
      </div>
      
      <p className="post-card-content">{post.content}</p>
      
      {onLike && (
        <div className="post-card-footer">
          <button
            onClick={() => onLike(post.id)}
            className={`post-card-like-btn ${isLiked ? 'liked' : ''}`}
          >
            <Heart className="icon" />
            <span>{likesCount}</span>
          </button>
        </div>
      )}
    </div>
  );
};