# ☁️ Cloudinary Setup Guide

Cloudinary is a cloud-based image storage and CDN service. The free tier gives you 25GB storage and 25GB monthly bandwidth - perfect for starting out!

## Step 1: Create Cloudinary Account

1. Go to [cloudinary.com](https://cloudinary.com)
2. Click "Sign Up Free"
3. Fill in your details or sign up with Google
4. Verify your email

## Step 2: Get Your Credentials

After signing in, you'll see your dashboard:

1. You'll immediately see a **Dashboard** with your credentials
2. **Copy these three values:**
   - **Cloud Name:** (e.g., `dxyz123abc`)
   - **API Key:** (e.g., `123456789012345`)
   - **API Secret:** (e.g., `abcdefghijklmnopqrstuvwxyz123`)

## Step 3: Configure Environment Variables

Add these to your `.env` file:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name-here
CLOUDINARY_API_KEY=your-api-key-here
CLOUDINARY_API_SECRET=your-api-secret-here
```

## Step 4: Configure Upload Preset (Optional)

For better organization:

1. In Cloudinary dashboard, go to **Settings** (gear icon)
2. Click **Upload** tab
3. Scroll down to **Upload presets**
4. Click **Add upload preset**
5. Configure:
   - **Preset name:** `rate-my-setup`
   - **Folder:** `rate-my-setup`
   - **Mode:** Unsigned (for frontend uploads) or Signed (for backend)
6. Click **Save**

## ✅ Cloudinary is Ready!

Your images will now be uploaded to Cloudinary automatically!

---

## Features You Get

### Free Tier Includes:
- ✅ **25GB storage**
- ✅ **25GB bandwidth/month**
- ✅ **Automatic image optimization**
- ✅ **Image transformations** (resize, crop, etc.)
- ✅ **CDN delivery** (fast worldwide)
- ✅ **Automatic format conversion** (WebP, AVIF)

### How Images Are Handled:

1. **User uploads image** → Frontend sends to backend
2. **Backend uploads to Cloudinary** → Returns optimized URL
3. **URL saved in database** → Fast CDN delivery
4. **Image displayed** → Automatically optimized for device

### Example URLs:
```
Original: https://res.cloudinary.com/dxyz123abc/image/upload/v1234567890/rate-my-setup/setup1.jpg

Optimized (auto):
https://res.cloudinary.com/dxyz123abc/image/upload/q_auto,f_auto/rate-my-setup/setup1.jpg

Resized thumbnail:
https://res.cloudinary.com/dxyz123abc/image/upload/w_400,h_300,c_fill/rate-my-setup/setup1.jpg
```

---

## Advanced Features (Optional)

### Automatic Transformations

The app already includes automatic optimization:
```javascript
transformation: [{ 
  width: 1200, 
  height: 800, 
  crop: 'limit', 
  quality: 'auto' 
}]
```

### Custom Transformations

You can add more in `server/index.js`:

```javascript
// Make thumbnails
transformation: [{ width: 400, height: 300, crop: 'fill' }]

// Add watermark
transformation: [{ 
  overlay: 'your-logo',
  gravity: 'south_east',
  opacity: 50
}]

// Blur background
transformation: [{ effect: 'blur:1000' }]
```

---

## Monitoring Usage

1. Go to [Cloudinary Dashboard](https://cloudinary.com/console)
2. See **Usage** section:
   - Storage used
   - Bandwidth used
   - Transformations
   - API calls

---

## Pricing Tiers

| Plan | Storage | Bandwidth | Price |
|------|---------|-----------|-------|
| Free | 25GB | 25GB/month | $0 |
| Plus | 78GB | 78GB/month | $99/month |
| Advanced | 156GB | 156GB/month | $224/month |

**Start with Free** - upgrade only when needed!

---

## Troubleshooting

### "Upload failed" error:
- Check API credentials in `.env`
- Verify Cloud Name is correct (no https://)
- Check file size (must be <10MB in current config)

### Images not loading:
- Check image URL in database
- Verify Cloudinary account is active
- Check browser console for CORS errors

### Slow uploads:
- Images are optimized server-side (normal for first upload)
- Subsequent loads are cached and fast

---

## Security Best Practices

✅ **Never expose API Secret** in frontend code
✅ **Use signed uploads** for production
✅ **Set upload limits** (already configured to 10MB)
✅ **Enable moderation** (Cloudinary can auto-detect inappropriate images)

---

## Need Help?

- Cloudinary Docs: https://cloudinary.com/documentation
- Node.js SDK: https://cloudinary.com/documentation/node_integration
- Support: https://support.cloudinary.com

## Alternative: AWS S3

If you prefer AWS S3:
1. Install AWS SDK: `npm install @aws-sdk/client-s3`
2. Update multer storage in `server/index.js`
3. Follow AWS S3 setup guide
