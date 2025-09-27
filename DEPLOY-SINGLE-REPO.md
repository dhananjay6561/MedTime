# MedTime - Single Repository Deployment Guide

Since your frontend and backend are in the same folder, here's how to deploy both from one repository:

## Method 1: Same Repo, Different Services (Recommended)

### Step 1: Push Everything to GitHub
```bash
git init
git add .
git commit -m "MedTime app ready for deployment"
git remote add origin https://github.com/YOUR_USERNAME/medtime.git
git push -u origin main
```

### Step 2: Deploy Backend

1. **Render Dashboard** → **New+** → **Web Service**
2. **Connect Repository**: Select your medtime repo
3. **Service Configuration**:
   - **Name**: `medtime-backend`
   - **Environment**: `Node`
   - **Region**: Choose nearest
   - **Branch**: `main`
   - **Root Directory**: `.` (root of repo)
   - **Build Command**: `npm install express cors nodemailer node-cron dotenv`
   - **Start Command**: `node server.js`

4. **Environment Variables**:
   ```
   NODE_ENV=production
   EMAIL_USER=dhananjayaggarwal6561@gmail.com
   EMAIL_PASS=fsfrmbyubtvrzcqd
   ```

### Step 3: Deploy Frontend

1. **New+** → **Static Site**
2. **Same Repository**: medtime
3. **Configuration**:
   - **Name**: `medtime-frontend`
   - **Branch**: `main`
   - **Root Directory**: `.`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

4. **Environment Variables**:
   ```
   VITE_API_URL=https://medtime-backend.onrender.com/api
   ```

### Step 4: Update CORS
Backend environment mein add karo:
```
FRONTEND_URL=https://medtime-frontend.onrender.com
```

---

## Method 2: Separate Folders in Same Repo

If you want cleaner separation, let me restructure:
