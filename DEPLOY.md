# MedTime Render Deployment Guide

This guide will help you deploy the MedTime application to Render with separate frontend and backend services.

## Prerequisites

1. GitHub account
2. Render account (free tier available)
3. Gmail account with App Password configured
4. Push your code to a GitHub repository

## Deployment Steps

### 1. Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial MedTime app commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

### 2. Deploy Backend to Render

1. **Go to Render Dashboard**: https://dashboard.render.com/
2. **Click "New +"** → **Web Service**
3. **Connect GitHub Repository**: Select your MedTime repository
4. **Configure Backend Service**:
   
   - **Name**: `medtime-backend`
   - **Region**: Choose closest to your users
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `cp backend-package.json package.json && npm install`
   - **Start Command**: `node server-production.js`
   - **Instance Type**: `Free`

5. **Environment Variables** (click "Advanced" → "Environment Variables"):
   ```
   NODE_ENV=production
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-gmail-app-password
   FRONTEND_URL=https://your-frontend-app.onrender.com
   ```

6. **Click "Create Web Service"**

7. **Wait for deployment** (5-10 minutes). Note the backend URL: `https://medtime-backend-XXXX.onrender.com`

### 3. Deploy Frontend to Render

1. **Click "New +"** → **Static Site**
2. **Connect GitHub Repository**: Select same MedTime repository
3. **Configure Frontend Service**:
   
   - **Name**: `medtime-frontend`
   - **Branch**: `main`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

4. **Environment Variables**:
   ```
   VITE_API_URL=https://medtime-backend-XXXX.onrender.com/api
   ```
   (Replace with your actual backend URL from step 2)

5. **Click "Create Static Site"**

6. **Wait for deployment** (3-5 minutes)

### 4. Update Backend CORS Settings

1. Go back to your **backend service** on Render
2. **Update Environment Variables**, add:
   ```
   FRONTEND_URL=https://medtime-frontend-XXXX.onrender.com
   ```
   (Replace with your actual frontend URL)

3. **Manual Deploy** → **Deploy latest commit** to restart with new settings

### 5. Test Your Deployment

1. **Visit your frontend URL**: `https://medtime-frontend-XXXX.onrender.com`
2. **Test functionality**:
   - Create a reminder
   - Send test email
   - Check if backend responds properly

## Important Notes

### Backend Limitations on Free Tier
- **Spins down after 15 minutes** of inactivity
- **Cold starts** take 30+ seconds
- For production, consider upgrading to paid plan

### Email Configuration
- Use Gmail App Passwords (not regular password)
- Enable 2-Factor Authentication first
- Keep credentials secure

### Monitoring
- **Backend logs**: Render Dashboard → Your backend service → Logs
- **Frontend logs**: Browser developer console
- **Email delivery**: Check spam folders

## Troubleshooting

### Backend Issues
```bash
# Check logs in Render dashboard
# Common issues:
# - Missing environment variables
# - Email authentication failure
# - CORS configuration
```

### Frontend Issues
```bash
# Check browser console
# Common issues:
# - Wrong API_URL
# - CORS errors
# - Network timeouts
```

### Email Issues
- Verify Gmail App Password
- Check spam/junk folders
- Test with different email providers

## File Structure for Deployment

```
MedTime/
├── src/                    # Frontend source
├── dist/                   # Built frontend (auto-generated)
├── server-production.js    # Production backend
├── backend-package.json    # Backend dependencies
├── package.json           # Frontend dependencies
├── vite.config.js         # Vite configuration
└── .env                   # Local environment (not deployed)
```

## Environment Variables Summary

### Backend (.env):
```env
NODE_ENV=production
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
FRONTEND_URL=https://your-frontend-url.onrender.com
PORT=10000
```

### Frontend:
```env
VITE_API_URL=https://your-backend-url.onrender.com/api
```

## Cost Estimation

### Free Tier Limits:
- **Backend**: 750 hours/month, spins down after inactivity
- **Frontend**: Unlimited static sites
- **Bandwidth**: 100GB/month
- **Build minutes**: 500/month

### Paid Plans (Optional):
- **Backend**: $7/month for always-on service
- **Faster builds**: $20/month for Pro plan

## Security Checklist

- ✅ Environment variables (not in code)
- ✅ CORS properly configured
- ✅ Gmail App Password (not regular password)
- ✅ Input validation on backend
- ✅ HTTPS enabled (automatic on Render)

## Support

If you encounter issues:
1. Check Render documentation
2. Review application logs
3. Test email configuration locally first
4. Verify environment variables are set correctly

---

**Your MedTime app will be live at**: 
- Frontend: `https://medtime-frontend-XXXX.onrender.com`
- Backend API: `https://medtime-backend-XXXX.onrender.com`
