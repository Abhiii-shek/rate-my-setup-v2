import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import session from 'express-session';
import passport from 'passport';
import { Strategy as RedditStrategy } from 'passport-reddit';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Initialize Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Cloudinary storage for Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'rate-my-setup',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1200, height: 800, crop: 'limit', quality: 'auto' }]
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware (for OAuth)
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// Passport serialization
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    done(error, user);
  } catch (error) {
    done(error, null);
  }
});

// Reddit OAuth Strategy
if (process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET) {
  passport.use(new RedditStrategy({
    clientID: process.env.REDDIT_CLIENT_ID,
    clientSecret: process.env.REDDIT_CLIENT_SECRET,
    callbackURL: process.env.REDDIT_CALLBACK_URL || 'http://localhost:3001/api/auth/reddit/callback'
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user exists with reddit_id
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('reddit_id', profile.id)
        .single();

      if (existingUser) {
        return done(null, existingUser);
      }

      // Create new user from Reddit profile
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          username: profile.name,
          email: `${profile.name}@reddit.user`,
          full_name: profile.name,
          reddit_id: profile.id,
          reddit_username: profile.name,
          avatar: profile.icon_img || null,
          password_hash: null // No password for OAuth users
        })
        .select()
        .single();

      if (error) throw error;

      done(null, newUser);
    } catch (error) {
      done(error, null);
    }
  }));
}

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
};

// Routes

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'RateMySetup API Server - Production Ready',
    status: 'running',
    version: '2.0.0',
    features: {
      database: 'Supabase PostgreSQL',
      imageStorage: 'Cloudinary',
      authentication: 'JWT + Reddit OAuth',
      frontend: FRONTEND_URL
    }
  });
});

// Register
app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { username, email, password, fullName } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        username,
        email,
        full_name: fullName || username,
        password_hash: passwordHash
      })
      .select('id, username, email, full_name, avatar')
      .single();

    if (error) throw error;

    // Generate token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user });
  } catch (error) {
    next(error);
  }
});

// Login
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // OAuth users don't have passwords
    if (!user.password_hash) {
      return res.status(400).json({ error: 'Please login with Reddit' });
    }

    // Check password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        avatar: user.avatar,
        redditUsername: user.reddit_username
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, async (req, res, next) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, email, full_name, avatar, reddit_username')
      .eq('id', req.user.id)
      .single();

    if (error) throw error;

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.full_name,
      avatar: user.avatar,
      redditUsername: user.reddit_username
    });
  } catch (error) {
    next(error);
  }
});

// Reddit OAuth routes
app.get('/api/auth/reddit', 
  passport.authenticate('reddit', {
    state: Math.random().toString(36).substring(7),
    duration: 'permanent'
  })
);

app.get('/api/auth/reddit/callback',
  passport.authenticate('reddit', { failureRedirect: `${FRONTEND_URL}/login` }),
  async (req, res) => {
    try {
      // Generate JWT for the Reddit user
      const token = jwt.sign(
        { id: req.user.id, username: req.user.username, email: req.user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Redirect to frontend with token
      res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}`);
    } catch (error) {
      res.redirect(`${FRONTEND_URL}/login?error=auth_failed`);
    }
  }
);

// Create setup
app.post('/api/setups', authenticateToken, upload.single('image'), async (req, res, next) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !req.file) {
      return res.status(400).json({ error: 'Title and image are required' });
    }

    const { data: setup, error } = await supabase
      .from('setups')
      .insert({
        user_id: req.user.id,
        title,
        description: description || '',
        category: category || 'general',
        image_url: req.file.path, // Cloudinary URL
        cloudinary_id: req.file.filename
      })
      .select(`
        *,
        users (id, username, full_name, avatar)
      `)
      .single();

    if (error) throw error;

    res.json(setup);
  } catch (error) {
    next(error);
  }
});

// Get all setups
app.get('/api/setups', async (req, res, next) => {
  try {
    const { category, sort, userId } = req.query;
    
    let query = supabase
      .from('setups')
      .select(`
        *,
        users (id, username, full_name, avatar),
        ratings (rating),
        comments (count)
      `);

    // Filter by category
    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    // Filter by user
    if (userId) {
      query = query.eq('user_id', userId);
    }

    // Sort
    if (sort === 'top') {
      query = query.order('average_rating', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data: setups, error } = await query;

    if (error) throw error;

    // Calculate ratings
    const setupsWithRatings = setups.map(setup => ({
      ...setup,
      averageRating: setup.average_rating || 0,
      totalRatings: setup.total_ratings || 0,
      username: setup.users?.username,
      user: setup.users
    }));

    res.json(setupsWithRatings);
  } catch (error) {
    next(error);
  }
});

// Get single setup
app.get('/api/setups/:id', async (req, res, next) => {
  try {
    const { data: setup, error } = await supabase
      .from('setups')
      .select(`
        *,
        users (id, username, full_name, avatar),
        ratings (*),
        comments (
          id,
          text,
          created_at,
          users (id, username, full_name, avatar)
        )
      `)
      .eq('id', req.params.id)
      .single();

    if (error) throw error;

    res.json({
      ...setup,
      user: setup.users,
      averageRating: setup.average_rating || 0,
      totalRatings: setup.total_ratings || 0
    });
  } catch (error) {
    next(error);
  }
});

// Rate setup
app.post('/api/setups/:id/rate', authenticateToken, async (req, res, next) => {
  try {
    const { rating } = req.body;
    const setupId = req.params.id;

    if (!rating || rating < 1 || rating > 10) {
      return res.status(400).json({ error: 'Rating must be between 1 and 10' });
    }

    // Check if user already rated
    const { data: existingRating } = await supabase
      .from('ratings')
      .select('id')
      .eq('setup_id', setupId)
      .eq('user_id', req.user.id)
      .single();

    if (existingRating) {
      // Update existing rating
      await supabase
        .from('ratings')
        .update({ rating })
        .eq('id', existingRating.id);
    } else {
      // Create new rating
      await supabase
        .from('ratings')
        .insert({
          setup_id: setupId,
          user_id: req.user.id,
          rating
        });
    }

    // Recalculate average rating
    const { data: ratings } = await supabase
      .from('ratings')
      .select('rating')
      .eq('setup_id', setupId);

    const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    await supabase
      .from('setups')
      .update({
        average_rating: avgRating,
        total_ratings: ratings.length
      })
      .eq('id', setupId);

    res.json({ success: true, averageRating: avgRating, totalRatings: ratings.length });
  } catch (error) {
    next(error);
  }
});

// Add comment
app.post('/api/setups/:id/comments', authenticateToken, async (req, res, next) => {
  try {
    const { text } = req.body;
    const setupId = req.params.id;

    if (!text) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const { data: comment, error } = await supabase
      .from('comments')
      .insert({
        setup_id: setupId,
        user_id: req.user.id,
        text
      })
      .select(`
        *,
        users (id, username, full_name, avatar)
      `)
      .single();

    if (error) throw error;

    res.json(comment);
  } catch (error) {
    next(error);
  }
});

// Get user's setups
app.get('/api/users/:username/setups', async (req, res, next) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('id, username, full_name, avatar, reddit_username')
      .eq('username', req.params.username)
      .single();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { data: setups, error } = await supabase
      .from('setups')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ user, setups });
  } catch (error) {
    next(error);
  }
});

// Delete setup
app.delete('/api/setups/:id', authenticateToken, async (req, res, next) => {
  try {
    const { data: setup } = await supabase
      .from('setups')
      .select('user_id, cloudinary_id')
      .eq('id', req.params.id)
      .single();

    if (!setup) {
      return res.status(404).json({ error: 'Setup not found' });
    }

    if (setup.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Delete from Cloudinary
    if (setup.cloudinary_id) {
      await cloudinary.uploader.destroy(setup.cloudinary_id);
    }

    // Delete from database (cascade will delete ratings and comments)
    const { error } = await supabase
      .from('setups')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Setup deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📦 Database: Supabase`);
  console.log(`☁️  Images: Cloudinary`);
  console.log(`🔐 Auth: JWT + Reddit OAuth`);
});
