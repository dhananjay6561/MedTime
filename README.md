# 💊 MedTime - Medicine Reminder App

A React-based medicine reminder application that sends automated email reminders every 3 days at specific times in IST (Indian Standard Time).

## 🌟 Features

- **Automated Email Reminders**: Get 5 email reminders at 9:00 PM, 9:30 PM, 10:00 PM, 10:30 PM, and 11:00 PM IST
- **3-Day Cycle**: Reminders are sent every 3 days from the last taken date
- **Multiple Medicines**: Track multiple medicines with separate reminder cycles
- **Mark as Taken**: Update when you take your medicine to reset the cycle
- **Test Email**: Send test emails to verify your email configuration
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- Gmail account (or other email provider)
- Gmail App Password (for email sending)

### Installation

1. **Clone and navigate to the project**:
   ```bash
   cd "/media/dj/New Volume/Coding/MedTime"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Email Settings**:
   
   Edit the `.env` file with your email credentials:
   ```env
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-gmail-app-password
   PORT=3001
   ```

   **How to get Gmail App Password**:
   1. Enable 2-Factor Authentication on your Gmail account
   2. Go to Google Account settings → Security → 2-Step Verification
   3. At the bottom, click "App passwords"
   4. Select "Mail" and your device
   5. Copy the 16-character password and use it as `EMAIL_PASS`

4. **Start the application**:
   ```bash
   npm run start:all
   ```

   This will start both:
   - Backend server on `http://localhost:3001`
   - Frontend React app on `http://localhost:5173`

## 📋 How It Works

1. **Set Up Reminder**:
   - Enter your email address
   - Enter medicine name
   - Select the date you last took the medicine
   - Click "Create Reminder"

2. **Automatic Emails**:
   - The system checks every minute for due reminders
   - If 3+ days have passed since last taken, emails are sent at:
     - 9:00 PM IST
     - 9:30 PM IST
     - 10:00 PM IST
     - 10:30 PM IST
     - 11:00 PM IST

3. **Update When Taken**:
   - Click "Mark as Taken Today" when you take your medicine
   - This resets the 3-day cycle

## 🛠️ Technical Details

### Backend (Node.js/Express)
- **Email Service**: Nodemailer with Gmail SMTP
- **Scheduling**: node-cron for minute-by-minute checks
- **Data Storage**: JSON file-based storage
- **Timezone**: All times in IST (UTC+5:30)

### Frontend (React/Vite)
- **Framework**: React 19 with Vite
- **Styling**: Modern CSS with responsive design
- **API**: REST API communication with backend

### File Structure
```
MedTime/
├── server.js              # Backend server
├── src/
│   ├── App.jsx           # Main React component
│   └── App.css           # Styling
├── .env                  # Environment variables
├── package.json          # Dependencies and scripts
├── reminders.json        # Auto-generated reminder data
└── README.md            # This file
```

## 📧 Email Configuration

### Gmail Setup (Recommended)
1. Use Gmail with App Password (most secure)
2. Update `.env` with your credentials

### Other Email Providers
Update the `transporter` configuration in `server.js`:

```javascript
const transporter = nodemailer.createTransporter({
  host: 'your-smtp-host.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## 🔧 Available Scripts

- `npm run dev` - Start frontend development server
- `npm run server` - Start backend server
- `npm run start:all` - Start both frontend and backend
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📱 Usage Example

**Scenario**: You took your medicine on September 27, 2025

1. Create reminder with:
   - Email: your-email@example.com
   - Medicine: Vitamin D
   - Last taken: 2025-09-27

2. **Next reminders**: September 30, 2025 at all 5 specified times
3. **After that**: October 3, 2025, and so on...

## 🚨 Important Notes

- **Server Must Be Running**: The backend server must be running continuously for email reminders to work
- **Email Credentials**: Keep your email credentials secure and never commit them to version control
- **IST Timezone**: All reminder times are in Indian Standard Time
- **Internet Required**: Email sending requires internet connection

## 🛡️ Security

- Environment variables for sensitive data
- No hardcoded credentials
- Local file storage (consider database for production)

## 📞 Troubleshooting

### Email Not Sending
1. Check your `.env` file credentials
2. Verify Gmail App Password is correct
3. Ensure 2FA is enabled on Gmail
4. Check server console for error messages

### Frontend Not Loading
1. Ensure backend server is running on port 3001
2. Check if port 5173 is available for frontend
3. Verify all dependencies are installed

### Reminders Not Working
1. Server must be running continuously
2. Check system time matches IST calculations
3. Verify reminder data in `reminders.json`

## 🔄 Production Deployment

For production deployment, consider:
1. Use a proper database (MongoDB, PostgreSQL)
2. Deploy backend to a cloud service (Heroku, Vercel, AWS)
3. Use environment variables for all configurations
4. Set up proper logging and monitoring
5. Use a process manager like PM2 for the server

## 📄 License

This project is open source and available under the MIT License.

---

**Stay healthy and never miss your medicine again! 💊✨**
