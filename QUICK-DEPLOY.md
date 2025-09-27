# 🚀 Quick Deployment Guide for MedTime on Render

## Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init

# Add GitHub repository (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/medtime-app.git

# Use the deployment script
./deploy.sh
```

## Step 2: Deploy Backend

1. **Go to**: https://dashboard.render.com/
2. **Click**: "New +" → "Web Service"  
3. **Select**: Your GitHub repository
4. **Configure**:
   - **Name**: `medtime-backend`
   - **Build Command**: `cp backend-package.json package.json && npm install`
   - **Start Command**: `node server-production.js`
   - **Instance Type**: Free

5. **Environment Variables**:
   ```
   NODE_ENV=production
   EMAIL_USER=dhananjayaggarwal6561@gmail.com
   EMAIL_PASS=fsfrmbyubtvrzcqd
   ```

6. **Deploy** and note your backend URL: `https://medtime-backend-XXXX.onrender.com`

## Step 3: Deploy Frontend

1. **Click**: "New +" → "Static Site"
2. **Select**: Same GitHub repository  
3. **Configure**:
   - **Name**: `medtime-frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

4. **Environment Variables**:
   ```
   VITE_API_URL=https://medtime-backend-XXXX.onrender.com/api
   ```
   (Replace with your actual backend URL)

5. **Deploy** and note frontend URL: `https://medtime-frontend-XXXX.onrender.com`

## Step 4: Update Backend CORS

1. Go back to your **backend service**
2. **Add environment variable**:
   ```
   FRONTEND_URL=https://medtime-frontend-XXXX.onrender.com
   ```
3. **Redeploy** backend service

## Step 5: Test

Visit your frontend URL and test:
- ✅ Create reminder
- ✅ Send test email  
- ✅ Check functionality

---

## 🔧 Already have your credentials configured!

Your email is already set up with:
- **Email**: dhananjayaggarwal6561@gmail.com
- **App Password**: fsfrmbyubtvrzcqd

## 📋 Deployment Checklist

- [ ] Push code to GitHub
- [ ] Deploy backend to Render
- [ ] Deploy frontend to Render  
- [ ] Update CORS settings
- [ ] Test email functionality
- [ ] Verify reminder system works

## ⚠️ Important Notes

- **Free tier limitations**: Backend spins down after 15 minutes of inactivity
- **Cold starts**: May take 30+ seconds to wake up
- **Email testing**: Check spam folders
- **Monitoring**: Use Render dashboard logs for debugging

## 🆘 Need Help?

Check the detailed `DEPLOY.md` file for troubleshooting and advanced configuration options.
