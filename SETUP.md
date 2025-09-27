# 🚀 MedTime Setup Instructions

## Current Status: ✅ RUNNING

Your Medicine Reminder App is now running at:
- **Frontend**: http://localhost:5174
- **Backend**: http://localhost:3001

## ⚙️ Next Steps

### 1. Configure Email Settings
Edit the `.env` file with your Gmail credentials:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
PORT=3001
```

### 2. Get Gmail App Password
1. Enable 2-Factor Authentication on Gmail
2. Go to Google Account → Security → 2-Step Verification
3. Click "App passwords" at the bottom
4. Select "Mail" and your device
5. Copy the 16-character password and use it as `EMAIL_PASS`

### 3. Test Your Setup
1. Open http://localhost:5174 in your browser
2. Fill in your email address
3. Click "Send Test Email" to verify email setup
4. Check your inbox for the test email

### 4. Create Your First Reminder
1. Enter your email address
2. Enter medicine name (e.g., "Vitamin D")
3. Select when you last took it (e.g., today's date)
4. Click "Create Reminder"

### 5. How Reminders Work
- You'll get 5 emails every 3 days at:
  - 9:00 PM IST
  - 9:30 PM IST  
  - 10:00 PM IST
  - 10:30 PM IST
  - 11:00 PM IST

### 6. Mark as Taken
- When you take your medicine, click "Mark as Taken Today"
- This resets the 3-day cycle

## 🚨 Important
- Keep the terminal running for reminders to work
- Server must run continuously for automated emails
- Check your spam folder if emails don't arrive

## 🎉 You're All Set!
Your medicine reminder system is ready to help you stay healthy!

---

**Example**: If you took medicine today (Sep 27), your next reminders will be on Sep 30 at all 5 specified times.
