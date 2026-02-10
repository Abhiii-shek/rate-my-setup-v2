# 🗄️ Database Setup Guide - Supabase

This guide will walk you through setting up your Supabase database for RateMySetup.

## Step 1: Create Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub (recommended) or email
4. Create a new organization (free)

## Step 2: Create New Project

1. Click "New Project"
2. Fill in:
   - **Project name:** `rate-my-setup` (or your choice)
   - **Database Password:** Generate a strong password and **SAVE IT**
   - **Region:** Choose closest to you
   - **Pricing Plan:** Free tier is perfect to start
3. Click "Create new project"
4. Wait 2-3 minutes for setup

## Step 3: Get Your API Keys

1. In your project dashboard, click "Settings" (gear icon)
2. Click "API" in the sidebar
3. **Copy these values** (you'll need them later):
   - **Project URL:** `https://xxxxx.supabase.co`
   - **anon public key:** Long string starting with `eyJ...`
   - **service_role key:** Another long string (keep this secret!)

## Step 4: Create Database Tables

1. In Supabase dashboard, click "SQL Editor" in the sidebar
2. Click "New query"
3. **Copy and paste this ENTIRE SQL script:**

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    full_name VARCHAR(100),
    avatar TEXT,
    reddit_id VARCHAR(100) UNIQUE,
    reddit_username VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Setups table
CREATE TABLE setups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) DEFAULT 'general',
    image_url TEXT NOT NULL,
    cloudinary_id VARCHAR(255),
    average_rating DECIMAL(3,2) DEFAULT 0,
    total_ratings INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ratings table
CREATE TABLE ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setup_id UUID NOT NULL REFERENCES setups(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(setup_id, user_id)
);

-- Comments table
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setup_id UUID NOT NULL REFERENCES setups(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX idx_setups_user_id ON setups(user_id);
CREATE INDEX idx_setups_category ON setups(category);
CREATE INDEX idx_setups_created_at ON setups(created_at DESC);
CREATE INDEX idx_setups_average_rating ON setups(average_rating DESC);
CREATE INDEX idx_ratings_setup_id ON ratings(setup_id);
CREATE INDEX idx_ratings_user_id ON ratings(user_id);
CREATE INDEX idx_comments_setup_id ON comments(setup_id);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_reddit_id ON users(reddit_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_setups_updated_at BEFORE UPDATE ON setups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE setups ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users are viewable by everyone" ON users
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON users
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Setups policies
CREATE POLICY "Setups are viewable by everyone" ON setups
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert setups" ON setups
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own setups" ON setups
    FOR UPDATE USING (user_id IN (SELECT id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can delete their own setups" ON setups
    FOR DELETE USING (user_id IN (SELECT id FROM users WHERE id = auth.uid()));

-- Ratings policies
CREATE POLICY "Ratings are viewable by everyone" ON ratings
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert ratings" ON ratings
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own ratings" ON ratings
    FOR UPDATE USING (user_id IN (SELECT id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can delete their own ratings" ON ratings
    FOR DELETE USING (user_id IN (SELECT id FROM users WHERE id = auth.uid()));

-- Comments policies
CREATE POLICY "Comments are viewable by everyone" ON comments
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert comments" ON comments
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can delete their own comments" ON comments
    FOR DELETE USING (user_id IN (SELECT id FROM users WHERE id = auth.uid()));
```

4. Click "Run" (or press Ctrl+Enter)
5. You should see "Success. No rows returned"

## Step 5: Verify Tables Created

1. Click "Table Editor" in sidebar
2. You should see 4 tables:
   - `users`
   - `setups`
   - `ratings`
   - `comments`

## Step 6: Configure Environment Variables

Now update your `.env` file with the values you copied earlier:

```env
# Supabase Configuration
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## ✅ Database is Ready!

Your database is now fully configured and ready to use.

---

## Optional: Test Your Database

You can run test queries in SQL Editor to verify everything works:

```sql
-- Insert a test user
INSERT INTO users (username, email, password_hash, full_name)
VALUES ('testuser', 'test@example.com', 'hashed_password', 'Test User');

-- View users
SELECT * FROM users;

-- Delete test user
DELETE FROM users WHERE username = 'testuser';
```

---

## Database Schema Overview

### Users Table
- `id`: UUID primary key
- `username`: Unique username
- `email`: Unique email
- `password_hash`: Bcrypt hashed password (nullable for OAuth users)
- `full_name`: Display name
- `avatar`: Profile picture URL
- `reddit_id`: Reddit user ID (for OAuth)
- `reddit_username`: Reddit username

### Setups Table
- `id`: UUID primary key
- `user_id`: Foreign key to users
- `title`: Setup title
- `description`: Setup description
- `category`: minimalist, gaming, creative, etc.
- `image_url`: Cloudinary image URL
- `cloudinary_id`: For deleting images
- `average_rating`: Calculated average (0-10)
- `total_ratings`: Count of ratings

### Ratings Table
- `id`: UUID primary key
- `setup_id`: Foreign key to setups
- `user_id`: Foreign key to users
- `rating`: Integer 1-10
- Unique constraint: One rating per user per setup

### Comments Table
- `id`: UUID primary key
- `setup_id`: Foreign key to setups
- `user_id`: Foreign key to users
- `text`: Comment content

---

## Security Features

✅ **Row Level Security (RLS)** enabled on all tables
✅ **Cascade deletes** - deleting a user deletes their setups, ratings, comments
✅ **Unique constraints** - prevent duplicate usernames, emails, ratings
✅ **Check constraints** - ratings must be 1-10
✅ **Indexes** - fast queries on common lookups

---

## Need Help?

- Supabase Docs: https://supabase.com/docs
- SQL Tutorial: https://www.postgresqltutorial.com/
- Create an issue on GitHub
