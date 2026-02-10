import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { Upload, LogOut, User, Home, TrendingUp, Star, MessageCircle, Camera, X, Filter, Award, Clock, Trash2 } from 'lucide-react';

// API Configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Auth Context
const AuthContext = createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCurrentUser(token);
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async (authToken) => {
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        // Token invalid, clear it
        localStorage.removeItem('token');
        setToken(null);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      localStorage.removeItem('token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for auth
const useAuth = () => useContext(AuthContext);

// Navbar Component
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/'); // Redirect to home after logout
  };

  return (
    <nav className="bg-black/90 backdrop-blur-xl border-b border-amber-500/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-600 rounded-lg flex items-center justify-center transform group-hover:rotate-12 transition-transform">
              <Award className="text-black" size={24} />
            </div>
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
              RateMySetup
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to="/upload"
                  className="bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold px-6 py-2.5 rounded-lg hover:from-amber-400 hover:to-orange-500 transition-all flex items-center gap-2 shadow-lg shadow-orange-500/30"
                >
                  <Upload size={18} />
                  <span className="hidden sm:inline">Upload</span>
                </Link>
                <Link
                  to={`/profile/${user.username}`}
                  className="text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-2"
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.username} className="w-8 h-8 rounded-full" />
                  ) : (
                    <User size={20} />
                  )}
                  <span className="hidden sm:inline font-semibold">{user.username}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-white transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-amber-400 hover:text-amber-300 font-semibold transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-amber-500 text-black font-bold px-6 py-2.5 rounded-lg hover:bg-amber-400 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

// Home Page
function HomePage() {
  const [setups, setSetups] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSetups();
  }, [filter, sort]);

  const fetchSetups = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('category', filter);
      params.append('sort', sort);

      const res = await fetch(`${API_URL}/setups?${params}`);
      const data = await res.json();
      setSetups(data);
    } catch (error) {
      console.error('Error fetching setups:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', name: 'All Setups', icon: '🎯' },
    { id: 'minimalist', name: 'Minimalist', icon: '✨' },
    { id: 'gaming', name: 'Gaming', icon: '🎮' },
    { id: 'creative', name: 'Creative', icon: '🎨' },
    { id: 'developer', name: 'Developer', icon: '💻' },
    { id: 'productivity', name: 'Productivity', icon: '⚡' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(251,191,36,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(249,115,22,0.1),transparent_50%)]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-6xl sm:text-7xl font-black text-white mb-6 tracking-tight">
            Show Off Your
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 animate-pulse">
              Dream Setup
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Share your workspace, get rated by the community, and discover incredible setups from creators worldwide.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/upload"
              className="bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold px-8 py-4 rounded-xl hover:from-amber-400 hover:to-orange-500 transition-all flex items-center gap-2 shadow-2xl shadow-orange-500/40 text-lg"
            >
              <Camera size={24} />
              Upload Your Setup
            </Link>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  filter === cat.id
                    ? 'bg-amber-500 text-black'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span className="mr-2">{cat.icon}</span>
                {cat.name}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-gray-800/50 text-white px-4 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-amber-500"
          >
            <option value="recent">Most Recent</option>
            <option value="top">Top Rated</option>
          </select>
        </div>

        {/* Setups Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : setups.length === 0 ? (
          <div className="text-center py-20">
            <Camera className="mx-auto mb-4 text-gray-600" size={64} />
            <p className="text-gray-500 text-lg">No setups yet. Be the first to upload!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {setups.map(setup => (
              <SetupCard key={setup.id} setup={setup} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Setup Card Component
function SetupCard({ setup }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/setup/${setup.id}`)}
      className="group cursor-pointer bg-gray-900/50 rounded-2xl overflow-hidden border border-gray-800 hover:border-amber-500/50 transition-all hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/20"
    >
      <div className="relative aspect-video overflow-hidden bg-gray-800">
        <img
          src={setup.image_url}
          alt={setup.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23333" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
          }}
        />
        <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1">
          <Star className="text-amber-400 fill-amber-400" size={16} />
          <span className="text-white font-bold">
            {setup.averageRating > 0 ? setup.averageRating.toFixed(1) : 'New'}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{setup.title}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{setup.description}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {setup.user?.avatar ? (
              <img src={setup.user.avatar} alt={setup.username} className="w-8 h-8 rounded-full" />
            ) : (
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full flex items-center justify-center text-black font-bold">
                {setup.username?.[0]?.toUpperCase() || '?'}
              </div>
            )}
            <span className="text-gray-300 text-sm font-medium">@{setup.username}</span>
          </div>

          <div className="text-gray-500 text-xs flex items-center gap-1">
            <Clock size={14} />
            {new Date(setup.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}

// Setup Detail Page
function SetupDetailPage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [setup, setSetup] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSetup();
  }, [id]);

  const fetchSetup = async () => {
    try {
      const res = await fetch(`${API_URL}/setups/${id}`);
      const data = await res.json();
      setSetup(data);

      if (user && data.ratings) {
        const userRating = data.ratings.find(r => r.user_id === user.id);
        if (userRating) {
          setRating(userRating.rating);
        }
      }
    } catch (error) {
      console.error('Error fetching setup:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitRating = async (value) => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/setups/${id}/rate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rating: value })
      });

      if (res.ok) {
        setRating(value);
        fetchSetup();
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!token || !comment.trim()) return;

    try {
      const res = await fetch(`${API_URL}/setups/${id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: comment })
      });

      if (res.ok) {
        setComment('');
        fetchSetup();
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    }
  };

  const deleteSetup = async () => {
    if (!confirm('Are you sure you want to delete this setup?')) return;

    try {
      const res = await fetch(`${API_URL}/setups/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        navigate('/');
      }
    } catch (error) {
      console.error('Error deleting setup:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!setup) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-gray-500">Setup not found</p>
      </div>
    );
  }

  const isOwner = user && setup.user_id === user.id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Image */}
        <div className="relative rounded-3xl overflow-hidden mb-8 shadow-2xl">
          <img
            src={setup.image_url}
            alt={setup.title}
            className="w-full max-h-[600px] object-contain bg-gray-900"
          />
          {isOwner && (
            <button
              onClick={deleteSetup}
              className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white p-3 rounded-full transition-colors shadow-lg"
            >
              <Trash2 size={20} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h1 className="text-4xl font-black text-white mb-4">{setup.title}</h1>
            <p className="text-gray-400 text-lg mb-6">{setup.description}</p>

            <div className="flex items-center gap-4 mb-8">
              {setup.user?.avatar ? (
                <img src={setup.user.avatar} alt={setup.user.username} className="w-12 h-12 rounded-full" />
              ) : (
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full flex items-center justify-center text-black font-bold text-xl">
                  {setup.user?.username?.[0]?.toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-white font-semibold">{setup.user?.full_name}</p>
                <p className="text-gray-500 text-sm">
                  @{setup.user?.username}
                  {setup.user?.reddit_username && (
                    <span className="ml-2 text-orange-500">• Reddit: u/{setup.user.reddit_username}</span>
                  )}
                </p>
              </div>
            </div>

            {/* Comments */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <MessageCircle size={24} />
                Comments ({setup.comments?.length || 0})
              </h2>

              {user && (
                <form onSubmit={submitComment} className="mb-6">
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your thoughts..."
                    rows="3"
                    className="w-full bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={!comment.trim()}
                    className="mt-2 bg-amber-500 text-black font-bold px-6 py-2 rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Post Comment
                  </button>
                </form>
              )}

              <div className="space-y-4">
                {setup.comments?.map(c => (
                  <div key={c.id} className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
                    <div className="flex items-center gap-3 mb-2">
                      {c.users?.avatar ? (
                        <img src={c.users.avatar} alt={c.users.username} className="w-8 h-8 rounded-full" />
                      ) : (
                        <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full flex items-center justify-center text-black font-bold text-sm">
                          {c.users?.username?.[0]?.toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-white font-semibold text-sm">{c.users?.full_name}</p>
                        <p className="text-gray-500 text-xs">@{c.users?.username}</p>
                      </div>
                    </div>
                    <p className="text-gray-300">{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800 sticky top-24">
              <h3 className="text-xl font-bold text-white mb-4">Rate This Setup</h3>

              {user ? (
                <>
                  <div className="flex justify-center gap-2 mb-4 flex-wrap">
                    {[...Array(10)].map((_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => submitRating(i + 1)}
                        className={`w-10 h-10 rounded-lg font-bold transition-all ${
                          rating >= i + 1
                            ? 'bg-amber-500 text-black'
                            : 'bg-gray-800 text-gray-500 hover:bg-gray-700'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>

                  <div className="text-center mb-6">
                    <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                      {setup.averageRating > 0 ? setup.averageRating.toFixed(1) : 'N/A'}
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                      {setup.totalRatings} {setup.totalRatings === 1 ? 'rating' : 'ratings'}
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400 mb-4">Sign in to rate this setup</p>
                  <Link
                    to="/login"
                    className="inline-block bg-amber-500 text-black font-bold px-6 py-2 rounded-lg hover:bg-amber-400 transition-colors"
                  >
                    Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Upload Page
function UploadPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'minimalist'
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('Image must be less than 10MB');
        return;
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || !token) return;

    setUploading(true);
    setError('');

    const data = new FormData();
    data.append('image', image);
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('category', formData.category);

    try {
      const res = await fetch(`${API_URL}/setups`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      if (res.ok) {
        const setup = await res.json();
        navigate(`/setup/${setup.id}`);
      } else {
        const error = await res.json();
        setError(error.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Error uploading setup:', error);
      setError('Network error. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4 text-lg">Please sign in to upload a setup</p>
          <Link
            to="/login"
            className="inline-block bg-amber-500 text-black font-bold px-6 py-3 rounded-lg hover:bg-amber-400 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-black text-white mb-8">Upload Your Setup</h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-white font-semibold mb-3">Setup Photo *</label>
            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full rounded-2xl max-h-96 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    setPreview(null);
                  }}
                  className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                >
                  <X size={20} />
                </button>
              </div>
            ) : (
              <label className="block w-full aspect-video bg-gray-900/50 border-2 border-dashed border-gray-700 rounded-2xl hover:border-amber-500 transition-colors cursor-pointer">
                <div className="h-full flex flex-col items-center justify-center">
                  <Camera className="text-gray-600 mb-4" size={48} />
                  <p className="text-gray-400 font-medium">Click to upload image</p>
                  <p className="text-gray-600 text-sm mt-1">PNG, JPG, WebP up to 10MB</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-white font-semibold mb-3">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="My Dream WFH Setup"
              required
              maxLength={100}
              className="w-full bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-white font-semibold mb-3">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tell us about your setup..."
              rows="4"
              maxLength={500}
              className="w-full bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 resize-none"
            />
            <p className="text-gray-500 text-sm mt-1">{formData.description.length}/500</p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-white font-semibold mb-3">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
            >
              <option value="minimalist">✨ Minimalist</option>
              <option value="gaming">🎮 Gaming</option>
              <option value="creative">🎨 Creative</option>
              <option value="developer">💻 Developer</option>
              <option value="productivity">⚡ Productivity</option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!image || !formData.title || uploading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold px-8 py-4 rounded-xl hover:from-amber-400 hover:to-orange-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Uploading to Cloudinary...
              </span>
            ) : (
              'Upload Setup'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

// Login Page
function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        login(data.token, data.user);
        navigate('/');
      }
    } catch (error) {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRedditLogin = () => {
    window.location.href = `${API_URL.replace('/api', '')}/api/auth/reddit`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">Welcome Back</h1>
          <p className="text-gray-400">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold px-8 py-3 rounded-lg hover:from-amber-400 hover:to-orange-500 transition-all disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-400">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRedditLogin}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
              </svg>
              Login with Reddit
            </button>
          </div>

          <p className="text-center text-gray-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-amber-400 hover:text-amber-300 font-semibold">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// Register Page
function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        login(data.token, data.user);
        navigate('/');
      }
    } catch (error) {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRedditSignup = () => {
    window.location.href = `${API_URL.replace('/api', '')}/api/auth/reddit`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">Join RateMySetup</h1>
          <p className="text-gray-400">Create your account and start sharing</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-white font-semibold mb-2">Full Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Username *</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Password *</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
              <p className="text-gray-500 text-xs mt-1">Minimum 6 characters</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold px-8 py-3 rounded-lg hover:from-amber-400 hover:to-orange-500 transition-all disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-400">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRedditSignup}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
              </svg>
              Sign up with Reddit
            </button>
          </div>

          <p className="text-center text-gray-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-amber-400 hover:text-amber-300 font-semibold">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// Profile Page
function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/users/${username}/setups`);
      const data = await res.json();
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-gray-500">User not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          {profile.user.avatar ? (
            <img 
              src={profile.user.avatar} 
              alt={profile.user.username}
              className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-amber-500"
            />
          ) : (
            <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full flex items-center justify-center text-black font-black text-4xl mx-auto mb-4">
              {profile.user.username[0].toUpperCase()}
            </div>
          )}
          <h1 className="text-4xl font-black text-white mb-2">{profile.user.full_name}</h1>
          <p className="text-gray-400 text-lg">@{profile.user.username}</p>
          {profile.user.reddit_username && (
            <p className="text-orange-500 text-sm mt-1">
              Reddit: u/{profile.user.reddit_username}
            </p>
          )}
          <p className="text-amber-400 font-semibold mt-4">
            {profile.setups.length} {profile.setups.length === 1 ? 'Setup' : 'Setups'}
          </p>
        </div>

        {profile.setups.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500">No setups uploaded yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {profile.setups.map(setup => (
              <SetupCard key={setup.id} setup={{ ...setup, username: profile.user.username, user: profile.user }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Reddit OAuth Callback Handler
function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const error = params.get('error');

    if (token) {
      // Fetch user details with the token
      fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(user => {
          login(token, user);
          navigate('/');
        })
        .catch(() => {
          navigate('/login?error=auth_failed');
        });
    } else if (error) {
      navigate('/login?error=' + error);
    } else {
      navigate('/login');
    }
  }, [location, navigate, login]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// Main App
export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-black">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/setup/:id" element={<SetupDetailPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile/:username" element={<ProfilePage />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}
