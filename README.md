# 🏆 RateMySetup - Production Ready

A **production-grade, full-stack social platform** for remote workers to share and rate WFH setups. Built with React, Express, Supabase (PostgreSQL), Cloudinary, and Reddit OAuth.

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ What's New in V2 (Production Ready)

### 🎯 Complete Feature Set:
- ✅ **Real Database** - Supabase PostgreSQL (persistent data!)
- ✅ **Cloud Image Storage** - Cloudinary CDN
- ✅ **Reddit OAuth** - Social login integration
- ✅ **Proper Logout** - Returns to home page correctly
- ✅ **Persistent Uploads** - See all your photos when you log back in
- ✅ **Delete Functionality** - Remove your own setups
- ✅ **Error Handling** - Production-grade error management
- ✅ **Image Optimization** - Automatic compression & CDN delivery
- ✅ **Security** - Row Level Security, JWT tokens, bcrypt hashing
- ✅ **Performance** - Database indexes, optimized queries
- ✅ **Responsive Design** - Works on all devices

### 🔧 Technical Improvements:
- Real PostgreSQL database (not in-memory)
- Cloudinary integration for permanent image storage
- Reddit OAuth for social login
- Proper auth state management
- Production error handling
- Database migrations and schema
- Environment-based configuration
- Comprehensive documentation

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Supabase account (free)
- Cloudinary account (free)
- Reddit app (optional, for OAuth)

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/rate-my-setup-v2.git
cd rate-my-setup-v2
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env` with your credentials (see setup guides below)

4. **Set up Supabase database:**
- Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- Run the SQL schema to create tables

5. **Set up Cloudinary:**
- Follow [CLOUDINARY_SETUP.md](./CLOUDINARY_SETUP.md)
- Add credentials to `.env`

6. **Set up Reddit OAuth** (optional):
- Follow [REDDIT_OAUTH_SETUP.md](./REDDIT_OAUTH_SETUP.md)
- Add credentials to `.env`

7. **Start the backend:**
```bash
npm run server
```

8. **In a new terminal, start the frontend:**
```bash
npm run dev
```

9. **Visit:** `http://localhost:5173`

---

## 📚 Documentation

- **[Supabase Setup](./SUPABASE_SETUP.md)** - Database configuration with SQL schema
- **[Cloudinary Setup](./CLOUDINARY_SETUP.md)** - Image storage configuration
- **[Reddit OAuth Setup](./REDDIT_OAUTH_SETUP.md)** - Social login configuration
- **[Deployment Guide](./DEPLOYMENT.md)** - Deploy to production (coming soon)

---

## 🎯 Features

### User Management
- Email/password registration and login
- Reddit OAuth social login
- Persistent user sessions (7-day JWT)
- User profiles with avatar support
- Proper logout functionality

### Setup Sharing
- Upload setup photos (up to 10MB)
- Add title, description, and category
- Automatic image optimization via Cloudinary
- CDN delivery for fast loading worldwide
- Delete your own setups

### Community Engagement
- Rate setups 1-10 stars
- One rating per user per setup
- Update your rating anytime
- Comment on setups
- View user profiles and their setups

### Filtering & Discovery
- Filter by category (Minimalist, Gaming, Creative, Developer, Productivity)
- Sort by Top Rated or Most Recent
- Beautiful card-based grid layout
- Responsive design for all devices

---

## 🏗️ Tech Stack

### Frontend
- **React 18** - UI library
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Vite** - Build tool & dev server

### Backend
- **Express** - Node.js web framework
- **Supabase** - PostgreSQL database
- **Cloudinary** - Image storage & CDN
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Passport** - OAuth middleware
- **Multer** - File upload handling

### Database Schema
- **users** - User accounts and profiles
- **setups** - Setup posts with images
- **ratings** - User ratings (1-10)
- **comments** - User comments
- Row Level Security (RLS) enabled
- Cascade deletes configured
- Indexes for performance

---

## 📁 Project Structure

```
rate-my-setup-v2/
├── server/
│   └── index.js              # Express backend with API routes
├── src/
│   ├── App.jsx               # Main React component with routing
│   ├── main.jsx              # React entry point
│   └── index.css             # Global styles
├── SUPABASE_SETUP.md         # Database setup guide
├── CLOUDINARY_SETUP.md       # Image storage setup guide
├── REDDIT_OAUTH_SETUP.md     # OAuth setup guide
├── package.json              # Dependencies
├── .env.example              # Environment variables template
└── README.md                 # This file
```

---

## 🔐 Environment Variables

Required variables in `.env`:

```env
# Server
PORT=3001
JWT_SECRET=your-secret-key-32-characters-minimum

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Reddit OAuth (Optional)
REDDIT_CLIENT_ID=your-client-id
REDDIT_CLIENT_SECRET=your-client-secret
REDDIT_CALLBACK_URL=http://localhost:3001/api/auth/reddit/callback
```

---

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/reddit` - Reddit OAuth (start)
- `GET /api/auth/reddit/callback` - Reddit OAuth (callback)

### Setups
- `GET /api/setups` - Get all setups (with filters)
- `GET /api/setups/:id` - Get single setup
- `POST /api/setups` - Create setup (auth required)
- `DELETE /api/setups/:id` - Delete setup (auth required, owner only)
- `POST /api/setups/:id/rate` - Rate setup (auth required)
- `POST /api/setups/:id/comments` - Add comment (auth required)

### Users
- `GET /api/users/:username/setups` - Get user's setups

---

## 🎨 Design Philosophy

### User Experience
- **Beautiful UI** - Modern dark theme with amber/orange gradients
- **Smooth Animations** - Hover effects and transitions
- **Responsive** - Works perfectly on mobile, tablet, desktop
- **Fast** - Cloudinary CDN + database indexes
- **Accessible** - Semantic HTML, keyboard navigation

### Code Quality
- **Clean Architecture** - Separation of concerns
- **Error Handling** - Try-catch blocks, proper status codes
- **Security** - RLS, JWT, password hashing, input validation
- **Performance** - Database indexes, image optimization
- **Maintainable** - Well-documented, modular code

---

## 🚀 Deployment

### Recommended Stack (All Free Tier Available):

**Backend:** Render or Railway
- Deploy Express server
- Set environment variables
- Auto-deploys from GitHub

**Frontend:** Vercel or Netlify
- Deploy React app
- Auto-deploys from GitHub
- Free SSL certificate

**Database:** Supabase (already configured)
- 500MB free PostgreSQL
- Auto-backups
- Connection pooling

**Images:** Cloudinary (already configured)
- 25GB storage free
- 25GB bandwidth/month
- Auto-optimization

### Deployment Steps:

1. Push code to GitHub
2. Deploy backend to Render/Railway
3. Deploy frontend to Vercel/Netlify
4. Update environment variables
5. Update Reddit OAuth callback URL
6. Test thoroughly

Detailed guide coming in `DEPLOYMENT.md`

---

## 🔒 Security Features

### Authentication
- ✅ JWT tokens with 7-day expiration
- ✅ bcrypt password hashing (10 rounds)
- ✅ Secure session management
- ✅ OAuth via Reddit (optional)

### Database
- ✅ Row Level Security (RLS) enabled
- ✅ Prepared statements (SQL injection prevention)
- ✅ Cascade deletes configured
- ✅ Unique constraints on critical fields

### API
- ✅ CORS configured
- ✅ File upload limits (10MB max)
- ✅ Image type validation
- ✅ Authorization checks on protected routes

### Best Practices
- ✅ Environment variables for secrets
- ✅ Error messages don't leak sensitive info
- ✅ Input validation on all endpoints
- ✅ HTTPS in production (via deployment platform)

---

## 📊 Performance

### Optimizations
- **Database Indexes** - Fast queries on common lookups
- **Cloudinary CDN** - Global image delivery
- **Image Optimization** - Auto-compression, format conversion
- **Lazy Loading** - Images load on scroll
- **React Optimization** - Proper key props, minimal re-renders

### Monitoring
- Check Supabase dashboard for query performance
- Check Cloudinary dashboard for bandwidth usage
- Use browser DevTools for frontend performance
- Monitor API response times

---

## 🐛 Troubleshooting

### Backend won't start:
- Check all environment variables are set
- Verify Supabase credentials
- Check port 3001 is not in use

### Images not uploading:
- Verify Cloudinary credentials in `.env`
- Check image size (<10MB)
- Check file format (jpg, png, gif, webp)
- Look at server console for errors

### Database errors:
- Verify Supabase is running
- Check database tables exist (run SQL schema)
- Verify SUPABASE_SERVICE_KEY is set (not ANON_KEY)
- Check RLS policies are configured

### Logout shows white screen:
- This is fixed in V2! Update to latest code
- Verify you're using the AuthContext logout function
- Check browser console for errors

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

- Supabase for amazing PostgreSQL hosting
- Cloudinary for image CDN
- Reddit for OAuth API
- Tailwind CSS for styling system
- Lucide for beautiful icons

---

## 📧 Support

- Create an issue on GitHub
- Email: your-email@example.com
- Twitter: @yourhandle

---

**Built with ❤️ for remote workers worldwide**

Ready to launch your setup sharing platform? Follow the setup guides and let's go! 🚀
