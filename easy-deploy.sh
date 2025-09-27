#!/bin/bash

echo "🚀 MedTime Easy Deployment Script"
echo "====================================="

# Check if git exists
if [ ! -d ".git" ]; then
    echo "📝 Git repository banai ja rahi hai..."
    git init
    echo "✅ Git ready!"
fi

# Stage all files
echo "📦 Files add kar rahe hain..."
git add .

# Commit changes
if git diff --cached --quiet; then
    echo "✅ Koi naye changes nahi hain"
else
    echo "💾 Changes commit kar rahe hain..."
    git commit -m "MedTime app ready for deployment - $(date '+%d-%m-%Y %H:%M')"
    echo "✅ Commit ho gaya!"
fi

# Check for remote origin
if ! git remote get-url origin > /dev/null 2>&1; then
    echo ""
    echo "⚠️  GitHub repository URL add karo:"
    echo "git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git"
    echo ""
    read -p "🔗 Repository URL enter karo: " repo_url
    
    if [ ! -z "$repo_url" ]; then
        git remote add origin "$repo_url"
        echo "✅ Repository URL add ho gaya!"
    else
        echo "❌ URL nahi mila. Manual add karo aur fir ye script run karo."
        exit 1
    fi
fi

# Push to GitHub
echo "📤 GitHub pe push kar rahe hain..."
if git push origin main 2>/dev/null || git push origin master 2>/dev/null; then
    echo "✅ Code GitHub pe push ho gaya!"
else
    echo "❌ Push mein problem hai. Check karo:"
    echo "   - Internet connection"
    echo "   - Repository permissions"
    echo "   - Branch name (main ya master)"
fi

echo ""
echo "🎉 Repository ready hai deployment ke liye!"
echo ""
echo "📋 Ab ye steps follow karo:"
echo ""
echo "BACKEND DEPLOYMENT:"
echo "1. https://dashboard.render.com/ pe jao"
echo "2. New+ → Web Service"
echo "3. Repository select karo"
echo "4. Settings:"
echo "   - Build Command: npm install"
echo "   - Start Command: node server.js"
echo "5. Environment Variables:"
echo "   - EMAIL_USER=dhananjayaggarwal6561@gmail.com"
echo "   - EMAIL_PASS=fsfrmbyubtvrzcqd"
echo ""
echo "FRONTEND DEPLOYMENT:"  
echo "1. New+ → Static Site"
echo "2. Same repository select karo"
echo "3. Settings:"
echo "   - Build Command: npm install && npm run build"
echo "   - Publish Directory: dist"
echo "4. Environment Variables:"
echo "   - VITE_API_URL=https://YOUR_BACKEND_URL.onrender.com/api"
echo ""
echo "🔥 Bas 10 minute mein live ho jaayega!"
