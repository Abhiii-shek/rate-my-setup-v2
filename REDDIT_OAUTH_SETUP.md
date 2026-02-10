# 🔐 Reddit OAuth Setup Guide

Allow users to sign in with their Reddit account!

## Step 1: Create Reddit App

1. Go to [reddit.com](https://www.reddit.com) and **log in**
2. Go to [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps)
3. Scroll to bottom and click **"create another app..."**

## Step 2: Configure Your App

Fill in the form:

- **Name:** `RateMySetup` (or your app name)
- **App type:** Select **"web app"**
- **Description:** `Rate and share WFH setups` (optional)
- **About URL:** Leave blank or add your website
- **Redirect URI:** `http://localhost:3001/api/auth/reddit/callback`
  - ⚠️ **IMPORTANT:** Must match exactly!
  - For production: `https://your-domain.com/api/auth/reddit/callback`
- **Permissions:** Leave as default

Click **"create app"**

## Step 3: Get Your Credentials

After creating, you'll see your app listed. **Copy these values:**

- **Client ID:** 14-character string under the app name (e.g., `abc123xyz456`)
- **Client Secret:** Longer string next to "secret" (e.g., `AbC123XyZ-456...")

## Step 4: Configure Environment Variables

Add to your `.env` file:

```env
# Reddit OAuth
REDDIT_CLIENT_ID=your-14-character-client-id
REDDIT_CLIENT_SECRET=your-secret-key-here
REDDIT_CALLBACK_URL=http://localhost:3001/api/auth/reddit/callback
```

## Step 5: Update for Production

When deploying to production:

1. Go back to [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps)
2. Click **"edit"** on your app
3. **Add production redirect URI:**
   ```
   https://your-production-domain.com/api/auth/reddit/callback
   ```
   - You can have BOTH local and production URLs!
4. Update your production `.env`:
   ```env
   REDDIT_CALLBACK_URL=https://your-production-domain.com/api/auth/reddit/callback
   ```

## ✅ Reddit OAuth is Ready!

Users can now sign in with Reddit!

---

## How It Works

### User Flow:

1. User clicks **"Login with Reddit"**
2. Redirected to Reddit for authorization
3. User approves (if first time)
4. Reddit redirects back to your app with code
5. Backend exchanges code for access token
6. User info fetched from Reddit API
7. User created/logged in automatically
8. Redirected to home page

### What We Get from Reddit:

- Username
- User ID
- Avatar/Icon
- Account creation date

### What We Store:

```javascript
{
  username: 'reddituser123',
  email: 'reddituser123@reddit.user', // Fake email
  reddit_id: 't2_abc123',
  reddit_username: 'reddituser123',
  avatar: 'https://...',
  password_hash: null // OAuth users don't have passwords
}
```

---

## Testing OAuth Locally

### Test Flow:

1. Start your backend: `npm run server`
2. Start your frontend: `npm run dev`
3. Go to `http://localhost:5173`
4. Click **"Login with Reddit"**
5. Authorize the app
6. You should be redirected back and logged in!

### Debugging:

Check backend logs:
```bash
npm run server
```

You should see:
```
✅ Server running on http://localhost:3001
📦 Database: Supabase
☁️  Images: Cloudinary
🔐 Auth: JWT + Reddit OAuth
```

---

## Common Issues

### "invalid_redirect_uri" error:
**Fix:** Redirect URI in Reddit app settings must EXACTLY match the one in your code
- ✅ `http://localhost:3001/api/auth/reddit/callback`
- ❌ `http://localhost:3001/auth/reddit/callback`
- ❌ `https://localhost:3001/api/auth/reddit/callback`

### "invalid_client" error:
**Fix:** Check Client ID and Secret in `.env`
- Copy-paste directly from Reddit app settings
- No quotes needed in `.env`
- No extra spaces

### Redirect works but user not logged in:
**Fix:** Check backend console for errors
- Database connection issue?
- JWT_SECRET set in `.env`?
- Supabase credentials correct?

### "User already exists" on first Reddit login:
**Fix:** The username might already be taken
- Try a different Reddit account
- Or delete the conflicting user from database

---

## Security Considerations

### ✅ Secure by Default:

- Client Secret never exposed to frontend
- OAuth happens entirely server-side
- Access tokens never sent to frontend
- JWT tokens used for session management

### 🔒 Production Recommendations:

1. **Use HTTPS** (required by Reddit for production)
2. **Set secure session cookies:**
   ```javascript
   cookie: {
     secure: true, // Only works over HTTPS
     httpOnly: true,
     sameSite: 'lax'
   }
   ```
3. **Rotate Client Secret** periodically
4. **Monitor failed logins** for abuse

---

## Optional: Request More Permissions

By default, we only request basic identity. You can request more:

```javascript
passport.use(new RedditStrategy({
  clientID: process.env.REDDIT_CLIENT_ID,
  clientSecret: process.env.REDDIT_CLIENT_SECRET,
  callbackURL: process.env.REDDIT_CALLBACK_URL,
  scope: ['identity', 'submit'] // Add more scopes
}));
```

Available scopes:
- `identity` - Username, ID (already included)
- `submit` - Submit links/posts
- `read` - Read posts/comments
- `vote` - Upvote/downvote
- `mysubreddits` - Access subscribed subreddits

See full list: https://github.com/reddit-archive/reddit/wiki/OAuth2

---

## Disable Reddit OAuth (Optional)

If you don't want Reddit OAuth:

1. Remove from `.env`:
   ```env
   # REDDIT_CLIENT_ID=...
   # REDDIT_CLIENT_SECRET=...
   # REDDIT_CALLBACK_URL=...
   ```

2. Comment out in `server/index.js`:
   ```javascript
   // if (process.env.REDDIT_CLIENT_ID && ...) {
   //   passport.use(new RedditStrategy(...));
   // }
   ```

3. Remove Reddit buttons from frontend:
   - `src/App.jsx` - LoginPage and RegisterPage

---

## Add More OAuth Providers

Want Google, GitHub, Twitter?

1. Install passport strategy:
   ```bash
   npm install passport-google-oauth20
   npm install passport-github2
   npm install passport-twitter
   ```

2. Follow similar pattern in `server/index.js`

3. Add buttons in frontend

---

## Need Help?

- Reddit API Docs: https://www.reddit.com/dev/api
- Passport Reddit Strategy: https://github.com/Slotos/passport-reddit
- Create an issue on GitHub
