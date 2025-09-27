#!/bin/bash

# MedTime Deployment Script
# This script helps prepare files for Render deployment

echo "🚀 Preparing MedTime for deployment..."

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📝 Initializing git repository..."
    git init
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already exists"
fi

# Check if we have a remote origin
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "⚠️  Please add your GitHub repository as origin:"
    echo "   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git"
    echo ""
    echo "📖 Then run this script again or continue with manual deployment"
    exit 1
fi

# Add all files to git (excluding .env and sensitive files via .gitignore)
echo "📦 Adding files to git..."
git add .

# Check if there are changes to commit
if git diff --cached --quiet; then
    echo "✅ No new changes to commit"
else
    echo "💾 Committing changes..."
    git commit -m "Prepare for Render deployment - $(date '+%Y-%m-%d %H:%M:%S')"
    echo "✅ Changes committed"
fi

# Push to GitHub
echo "📤 Pushing to GitHub..."
if git push origin main; then
    echo "✅ Code pushed to GitHub successfully"
else
    echo "❌ Error pushing to GitHub. Please check your repository settings."
    exit 1
fi

echo ""
echo "🎉 Repository is ready for deployment!"
echo ""
echo "📋 Next steps:"
echo "1. Go to https://dashboard.render.com/"
echo "2. Follow the instructions in DEPLOY.md"
echo ""
echo "📧 Don't forget to set up your environment variables:"
echo "   EMAIL_USER=your-email@gmail.com"
echo "   EMAIL_PASS=your-gmail-app-password"
echo ""
echo "🔗 Your current repository:"
git remote get-url origin
