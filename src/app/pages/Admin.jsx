import React, { useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import { getGames, createGame, updateGame, deleteGame } from '../../api/games';
import { getPosts, createPost, deletePost } from '../../api/posts';
import { getGenres } from '../../api/genres';
import { ModalConfirm } from '../components/ModalConfirm';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import '../../styles/admin.css';

export const Admin = () => {
  const [activeTab, setActiveTab] = useState('games');
  const [showGameForm, setShowGameForm] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [gameForm, setGameForm] = useState({
    title: '',
    description: '',
    release_year: new Date().getFullYear(),
    genre_ids: [],
  });
  const [postForm, setPostForm] = useState({
    title: '',
    content: '',
    game_id: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const { data: gamesData, loading: gamesLoading, refetch: refetchGames } = useFetch(getGames);
  const { data: postsData, loading: postsLoading, refetch: refetchPosts } = useFetch(getPosts);
  const { data: genresData } = useFetch(getGenres);

  const games = gamesData?.games || gamesData || [];
  const posts = postsData || [];
  const genres = genresData || [];

  const validateGameForm = () => {
    const errors = {};
    if (!gameForm.title.trim()) errors.title = 'Title is required';
    if (!gameForm.description.trim()) errors.description = 'Description is required';
    if (!gameForm.release_year) errors.release_year = 'Release year is required';
    if (gameForm.release_year < 1950 || gameForm.release_year > new Date().getFullYear() + 5) {
      errors.release_year = 'Invalid release year';
    }
    return errors;
  };

  const validatePostForm = () => {
    const errors = {};
    if (!postForm.title.trim()) errors.title = 'Title is required';
    if (!postForm.content.trim()) errors.content = 'Content is required';
    if (postForm.title.length < 3) errors.title = 'Title must be at least 3 characters';
    if (postForm.content.length < 10) errors.content = 'Content must be at least 10 characters';
    return errors;
  };

  const handleGameSubmit = async (e) => {
    e.preventDefault();
    const errors = validateGameForm();
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      if (editingGame) {
        await updateGame(editingGame.id, gameForm);
        toast.success('Game updated successfully');
      } else {
        await createGame(gameForm);
        toast.success('Game created successfully');
      }
      setShowGameForm(false);
      setEditingGame(null);
      setGameForm({ title: '', description: '', release_year: new Date().getFullYear(), genre_ids: [] });
      refetchGames();
    } catch (error) {
      toast.error(error.message || 'Operation failed');
    }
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

  const handleEditGame = (game) => {
    setEditingGame(game);
    setGameForm({
      title: game.title,
      description: game.description,
      release_year: game.release_year,
      genre_ids: game.genres?.map(g => g.id) || [],
    });
    setShowGameForm(true);
  };

  const handleDeleteGame = async (gameId) => {
    try {
      await deleteGame(gameId);
      toast.success('Game deleted successfully');
      refetchGames();
    } catch (error) {
      toast.error(error.message || 'Failed to delete game');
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

  const handleGenreToggle = (genreId) => {
    setGameForm(prev => ({
      ...prev,
      genre_ids: prev.genre_ids.includes(genreId)
        ? prev.genre_ids.filter(id => id !== genreId)
        : [...prev.genre_ids, genreId]
    }));
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <h1 className="admin-title">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="admin-tabs">
          <div className="admin-tabs-list">
            <button
              onClick={() => setActiveTab('games')}
              className={`admin-tab ${activeTab === 'games' ? 'active' : ''}`}
            >
              Games Management
            </button>
            <button
              onClick={() => setActiveTab('posts')}
              className={`admin-tab ${activeTab === 'posts' ? 'active' : ''}`}
            >
              Posts Management
            </button>
          </div>
        </div>

        {/* Games Tab */}
        {activeTab === 'games' && (
          <div>
            <div className="admin-section-header">
              <h2 className="admin-section-title">Games</h2>
              {!showGameForm && (
                <button
                  onClick={() => setShowGameForm(true)}
                  className="admin-add-btn"
                >
                  <Plus className="icon" />
                  Add New Game
                </button>
              )}
            </div>

            {/* Game Form */}
            {showGameForm && (
              <form onSubmit={handleGameSubmit} className="admin-form">
                <div className="admin-form-header">
                  <h3 className="admin-form-title">
                    {editingGame ? 'Edit Game' : 'Create New Game'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGameForm(false);
                      setEditingGame(null);
                      setGameForm({ title: '', description: '', release_year: new Date().getFullYear(), genre_ids: [] });
                      setFormErrors({});
                    }}
                    className="admin-form-close"
                  >
                    <X className="icon" />
                  </button>
                </div>

                <div className="admin-form-body">
                  <div className="admin-form-field">
                    <label className="admin-form-label">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={gameForm.title}
                      onChange={(e) => {
                        setGameForm({ ...gameForm, title: e.target.value });
                        setFormErrors({ ...formErrors, title: '' });
                      }}
                      className={`admin-form-input ${formErrors.title ? 'error' : ''}`}
                    />
                    {formErrors.title && (
                      <p className="admin-form-error">{formErrors.title}</p>
                    )}
                  </div>

                  <div className="admin-form-field">
                    <label className="admin-form-label">
                      Description *
                    </label>
                    <textarea
                      required
                      rows="4"
                      value={gameForm.description}
                      onChange={(e) => {
                        setGameForm({ ...gameForm, description: e.target.value });
                        setFormErrors({ ...formErrors, description: '' });
                      }}
                      className={`admin-form-textarea ${formErrors.description ? 'error' : ''}`}
                    />
                    {formErrors.description && (
                      <p className="admin-form-error">{formErrors.description}</p>
                    )}
                  </div>

                  <div className="admin-form-field">
                    <label className="admin-form-label">
                      Release Year *
                    </label>
                    <input
                      type="number"
                      required
                      min="1950"
                      max={new Date().getFullYear() + 5}
                      value={gameForm.release_year}
                      onChange={(e) => {
                        setGameForm({ ...gameForm, release_year: parseInt(e.target.value) });
                        setFormErrors({ ...formErrors, release_year: '' });
                      }}
                      className={`admin-form-input ${formErrors.release_year ? 'error' : ''}`}
                    />
                    {formErrors.release_year && (
                      <p className="admin-form-error">{formErrors.release_year}</p>
                    )}
                  </div>

                  <div className="admin-form-field">
                    <label className="admin-form-label">
                      Genres
                    </label>
                    <div className="admin-form-checkbox-group">
                      {genres.map((genre) => (
                        <label
                          key={genre.id}
                          className="admin-form-checkbox-label"
                        >
                          <input
                            type="checkbox"
                            checked={gameForm.genre_ids.includes(genre.id)}
                            onChange={() => handleGenreToggle(genre.id)}
                            className="admin-form-checkbox"
                          />
                          <span className="admin-form-checkbox-text">{genre.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="admin-form-actions">
                    <button
                      type="submit"
                      className="admin-form-submit"
                    >
                      {editingGame ? 'Update Game' : 'Create Game'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowGameForm(false);
                        setEditingGame(null);
                        setGameForm({ title: '', description: '', release_year: new Date().getFullYear(), genre_ids: [] });
                      }}
                      className="admin-form-cancel"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Games List */}
            {gamesLoading ? (
              <div className="admin-loading">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="admin-skeleton"></div>
                ))}
              </div>
            ) : games.length > 0 ? (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Year</th>
                      <th>Genres</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {games.map((game) => (
                      <tr key={game.id}>
                        <td>
                          <div className="admin-table-cell-title">{game.title}</div>
                          <div className="admin-table-cell-desc">
                            {game.description}
                          </div>
                        </td>
                        <td>
                          <span className="admin-table-cell-text">{game.release_year}</span>
                        </td>
                        <td>
                          <div className="admin-table-badge-group">
                            {game.genres?.slice(0, 2).map((genre) => (
                              <span
                                key={genre.id}
                                className="admin-table-badge"
                              >
                                {genre.name}
                              </span>
                            ))}
                            {game.genres?.length > 2 && (
                              <span className="admin-table-badge-more">
                                +{game.genres.length - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="admin-table-actions">
                            <button
                              onClick={() => handleEditGame(game)}
                              className="admin-table-action-btn edit"
                            >
                              <Edit className="icon" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm({ type: 'game', id: game.id, name: game.title })}
                              className="admin-table-action-btn delete"
                            >
                              <Trash2 className="icon" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="admin-empty">No games found</p>
            )}
          </div>
        )}

        {/* Posts Tab */}
        {activeTab === 'posts' && (
          <div>
            <div className="admin-section-header">
              <h2 className="admin-section-title">Posts</h2>
              {!showPostForm && (
                <button
                  onClick={() => setShowPostForm(true)}
                  className="admin-add-btn"
                >
                  <Plus className="icon" />
                  Add New Post
                </button>
              )}
            </div>

            {/* Post Form */}
            {showPostForm && (
              <form onSubmit={handlePostSubmit} className="admin-form">
                <div className="admin-form-header">
                  <h3 className="admin-form-title">Create New Post</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPostForm(false);
                      setPostForm({ title: '', content: '', game_id: '' });
                      setFormErrors({});
                    }}
                    className="admin-form-close"
                  >
                    <X className="icon" />
                  </button>
                </div>

                <div className="admin-form-body">
                  <div className="admin-form-field">
                    <label className="admin-form-label">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={postForm.title}
                      onChange={(e) => {
                        setPostForm({ ...postForm, title: e.target.value });
                        setFormErrors({ ...formErrors, title: '' });
                      }}
                      className={`admin-form-input ${formErrors.title ? 'error' : ''}`}
                      placeholder="Enter post title..."
                    />
                    {formErrors.title && (
                      <p className="admin-form-error">{formErrors.title}</p>
                    )}
                  </div>

                  <div className="admin-form-field">
                    <label className="admin-form-label">
                      Content *
                    </label>
                    <textarea
                      required
                      rows="6"
                      value={postForm.content}
                      onChange={(e) => {
                        setPostForm({ ...postForm, content: e.target.value });
                        setFormErrors({ ...formErrors, content: '' });
                      }}
                      className={`admin-form-textarea ${formErrors.content ? 'error' : ''}`}
                      placeholder="Write post content..."
                    />
                    {formErrors.content && (
                      <p className="admin-form-error">{formErrors.content}</p>
                    )}
                  </div>

                  <div className="admin-form-field">
                    <label className="admin-form-label">
                      Related Game (Optional)
                    </label>
                    <select
                      value={postForm.game_id}
                      onChange={(e) => setPostForm({ ...postForm, game_id: e.target.value })}
                      className="admin-form-select"
                    >
                      <option value="">Select a game...</option>
                      {games.map((game) => (
                        <option key={game.id} value={game.id}>
                          {game.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-form-actions">
                    <button
                      type="submit"
                      className="admin-form-submit"
                    >
                      Create Post
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPostForm(false);
                        setPostForm({ title: '', content: '', game_id: '' });
                        setFormErrors({});
                      }}
                      className="admin-form-cancel"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}
            
            {postsLoading ? (
              <div className="admin-loading">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="admin-skeleton"></div>
                ))}
              </div>
            ) : posts.length > 0 ? (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Game</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map((post) => (
                      <tr key={post.id}>
                        <td>
                          <div className="admin-table-cell-title">{post.title}</div>
                          <div className="admin-table-cell-desc">
                            {post.content}
                          </div>
                        </td>
                        <td>
                          <span className="admin-table-cell-text">
                            {post.user?.username || 'Unknown'}
                          </span>
                        </td>
                        <td>
                          <span className="admin-table-cell-text">
                            {post.game?.title || 'N/A'}
                          </span>
                        </td>
                        <td>
                          <div className="admin-table-actions">
                            <button
                              onClick={() => setDeleteConfirm({ type: 'post', id: post.id, name: post.title })}
                              className="admin-table-action-btn delete"
                            >
                              <Trash2 className="icon" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="admin-empty">No posts found</p>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ModalConfirm
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => {
          if (deleteConfirm.type === 'game') {
            handleDeleteGame(deleteConfirm.id);
          } else {
            handleDeletePost(deleteConfirm.id);
          }
        }}
        title={`Delete ${deleteConfirm?.type}`}
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
};
