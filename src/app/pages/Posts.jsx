import React, { useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import { getPosts, createPost, deletePost } from '../../api/posts';
import { getGames } from '../../api/games';
// import { toggleLike } from '../../api/likes';
import { PostCard } from '../components/PostCard';
import { ModalConfirm } from '../components/ModalConfirm';
import { useAuth } from '../../context/AuthContext';
import { Plus, X, Search } from 'lucide-react';
import { toast } from 'sonner';
import '../../styles/posts.css';

export const Posts = () => {
  const { user } = useAuth();
  const [showPostForm, setShowPostForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGameId, setFilterGameId] = useState('');
  const [postForm, setPostForm] = useState({
    title: '',
    content: '',
    game_id: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const { data: postsData, loading: postsLoading, refetch: refetchPosts } = useFetch(getPosts);
  const { data: gamesData } = useFetch(getGames);

  const posts = postsData || [];
  const games = gamesData?.games || gamesData || [];

  const validatePostForm = () => {
    const errors = {};
    if (!postForm.title.trim()) errors.title = 'Title is required';
    if (!postForm.content.trim()) errors.content = 'Content is required';
    if (postForm.title.length < 3) errors.title = 'Title must be at least 3 characters';
    if (postForm.content.length < 10) errors.content = 'Content must be at least 10 characters';
    return errors;
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    const errors = validatePostForm();
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      await createPost({
        ...postForm,
        game_id: postForm.game_id || null,
      });
      toast.success('Post created successfully');
      setShowPostForm(false);
      setPostForm({ title: '', content: '', game_id: '' });
      setFormErrors({});
      refetchPosts();
    } catch (error) {
      toast.error(error.message || 'Failed to create post');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await deletePost(postId);
      toast.success('Post deleted successfully');
      refetchPosts();
    } catch (error) {
      toast.error(error.message || 'Failed to delete post');
    }
  };

  const handleLike = async (postId) => {
    if (!user) {
      toast.error('Please login to like posts');
      return;
    }
    
    // try {
    //   await toggleLike('post', postId);
    //   refetchPosts();
    // } catch (error) {
    //   toast.error(error.message || 'Failed to like post');
    // }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGame = !filterGameId || post.game_id?.toString() === filterGameId;
    return matchesSearch && matchesGame;
  });

  return (
    <div className="posts-page">
      <div className="container">
        <div className="posts-header">
          <div className="header-content">
            <h1 className="page-title">Community Posts</h1>
            <p className="page-subtitle">
              Share your thoughts and discuss games with the community
            </p>
          </div>
          
          {user && !showPostForm && (
            <button
              onClick={() => setShowPostForm(true)}
              className="btn btn-primary btn-with-icon"
            >
              <Plus className="icon" />
              Create Post
            </button>
          )}
        </div>

        {/* Post Form */}
        {showPostForm && (
          <div className="post-form-wrapper">
            <form onSubmit={handlePostSubmit} className="post-form">
              <div className="form-header">
                <h3 className="form-title">Create New Post</h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowPostForm(false);
                    setPostForm({ title: '', content: '', game_id: '' });
                    setFormErrors({});
                  }}
                  className="btn-close"
                >
                  <X className="icon" />
                </button>
              </div>

              <div className="form-body">
                <div className="form-field">
                  <label className="form-label">
                    Title <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={postForm.title}
                    onChange={(e) => {
                      setPostForm({ ...postForm, title: e.target.value });
                      setFormErrors({ ...formErrors, title: '' });
                    }}
                    className={`form-input ${formErrors.title ? 'error' : ''}`}
                    placeholder="Enter post title..."
                  />
                  {formErrors.title && (
                    <p className="form-error">{formErrors.title}</p>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-label">
                    Content <span className="required">*</span>
                  </label>
                  <textarea
                    required
                    rows="6"
                    value={postForm.content}
                    onChange={(e) => {
                      setPostForm({ ...postForm, content: e.target.value });
                      setFormErrors({ ...formErrors, content: '' });
                    }}
                    className={`form-textarea ${formErrors.content ? 'error' : ''}`}
                    placeholder="Write your post content..."
                  />
                  {formErrors.content && (
                    <p className="form-error">{formErrors.content}</p>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-label">Related Game (Optional)</label>
                  <select
                    value={postForm.game_id}
                    onChange={(e) => setPostForm({ ...postForm, game_id: e.target.value })}
                    className="form-select"
                  >
                    <option value="">Select a game...</option>
                    {games.map((game) => (
                      <option key={game.id} value={game.id}>
                        {game.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    Create Post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPostForm(false);
                      setPostForm({ title: '', content: '', game_id: '' });
                      setFormErrors({});
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className="posts-filters">
          <div className="filter-search">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-game">
            <select
              value={filterGameId}
              onChange={(e) => setFilterGameId(e.target.value)}
              className="filter-select"
            >
              <option value="">All Games</option>
              {games.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Posts List */}
        {postsLoading ? (
          <div className="posts-loading">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="post-skeleton"></div>
            ))}
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="posts-list">
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDelete={(id) => setDeleteConfirm({ id, name: post.title })}
                onLike={handleLike}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-content">
              <p className="empty-state-title">No posts found</p>
              <p className="empty-state-text">
                {searchQuery || filterGameId
                  ? 'Try adjusting your filters'
                  : user
                  ? 'Be the first to create a post!'
                  : 'Login to create posts and join the discussion'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ModalConfirm
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => {
          handleDeletePost(deleteConfirm.id);
          setDeleteConfirm(null);
        }}
        title="Delete Post"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
};