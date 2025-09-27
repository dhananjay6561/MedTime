import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import cron from 'node-cron';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Allowed origins for CORS
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  process.env.FRONTEND_URL, // This will be your Render frontend URL
  'https://medtime-frontend.onrender.com' // Replace with your actual frontend URL
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
    return callback(new Error(msg), false);
  },
  credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'MedTime Backend API is running',
    timestamp: new Date().toISOString()
  });
});

// File to store reminder data - use a persistent volume in production
const REMINDERS_FILE = process.env.NODE_ENV === 'production' ? '/opt/render/project/src/reminders.json' : './reminders.json';

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Verify email configuration on startup
transporter.verify((error, success) => {
  if (error) {
    console.error('Email configuration error:', error);
  } else {
    console.log('✅ Email service is ready to send messages');
  }
});

// IST timezone offset (UTC+5:30)
const IST_OFFSET = 5.5 * 60 * 60 * 1000;

// Function to get current IST time
const getISTTime = () => {
  return new Date(Date.now() + IST_OFFSET);
};

// Function to load reminders from file
const loadReminders = () => {
  try {
    if (fs.existsSync(REMINDERS_FILE)) {
      const data = fs.readFileSync(REMINDERS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading reminders:', error);
  }
  return [];
};

// Function to save reminders to file
const saveReminders = (reminders) => {
  try {
    // Ensure directory exists
    const dir = path.dirname(REMINDERS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(REMINDERS_FILE, JSON.stringify(reminders, null, 2));
  } catch (error) {
    console.error('Error saving reminders:', error);
  }
};

// Function to send email
const sendReminderEmail = async (email, medicineName, time) => {
  const istTime = getISTTime();
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `🏥 Medicine Reminder - Time to take ${medicineName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 30px; text-align: center; border-radius: 15px 15px 0 0;">
          <h2 style="margin: 0; font-size: 28px;">🏥 MedTime Reminder</h2>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Your Health, Our Priority</p>
        </div>
        <div style="background-color: white; padding: 40px 30px; border-radius: 0 0 15px 15px; box-shadow: 0 8px 30px rgba(0,0,0,0.1);">
          <h3 style="color: #333; margin-bottom: 25px; font-size: 24px;">⏰ Time to take your medicine!</h3>
          
          <div style="background: linear-gradient(135deg, #f8fafc, #e2e8f0); padding: 25px; border-radius: 12px; margin: 25px 0; border-left: 5px solid #667eea;">
            <p style="font-size: 20px; color: #333; margin-bottom: 15px; font-weight: 600;">
              💊 <strong>Medicine:</strong> ${medicineName}
            </p>
            <p style="font-size: 18px; color: #555; margin-bottom: 15px;">
              🕘 <strong>Scheduled Time:</strong> ${time} IST
            </p>
            <p style="font-size: 16px; color: #555; margin-bottom: 0;">
              📅 <strong>Current Time:</strong> ${istTime.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
            </p>
          </div>

          <div style="background: linear-gradient(135deg, #fff3cd, #fde68a); border: 2px solid #f59e0b; padding: 20px; border-radius: 12px; margin: 25px 0;">
            <div style="display: flex; align-items: center; margin-bottom: 10px;">
              <span style="font-size: 24px; margin-right: 10px;">⚠️</span>
              <strong style="color: #92400e; font-size: 18px;">Important Reminder</strong>
            </div>
            <p style="margin: 0; color: #92400e; font-size: 16px; line-height: 1.5;">
              Please take your medicine as prescribed by your doctor. Consistency in medication timing helps ensure optimal effectiveness.
            </p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <div style="display: inline-block; background: linear-gradient(135deg, #22c55e, #16a34a); color: white; padding: 15px 30px; border-radius: 25px; font-weight: 600; font-size: 16px;">
              ✅ Take your medicine now
            </div>
          </div>

          <hr style="border: none; height: 1px; background: #e5e7eb; margin: 30px 0;">
          
          <div style="text-align: center;">
            <p style="color: #6b7280; font-size: 14px; margin: 0;">
              This is an automated reminder from <strong>MedTime</strong><br>
              Stay healthy and never miss your medication! 💖
            </p>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            Powered by MedTime - Your Digital Health Assistant
          </p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Reminder email sent to ${email} for ${medicineName} at ${time}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return false;
  }
};

// Function to check if it's time to send reminders
const checkReminders = () => {
  const reminders = loadReminders();
  const now = getISTTime();
  
  console.log(`🔍 Checking reminders at ${now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`);
  
  reminders.forEach(async (reminder) => {
    if (!reminder.active) return;
    
    const lastTaken = new Date(reminder.lastTaken);
    const daysSinceLastTaken = Math.floor((now - lastTaken) / (1000 * 60 * 60 * 24));
    
    // Check if it's time for next dose (every 3 days)
    if (daysSinceLastTaken >= 3) {
      const currentTime = now.toTimeString().substring(0, 5); // HH:MM format
      
      // Check if current time matches any of the reminder times
      const reminderTimes = ['21:00', '21:30', '22:00', '22:30', '23:00']; // IST times
      
      if (reminderTimes.includes(currentTime)) {
        const timeFormatted = currentTime.replace('21:', '9:').replace('22:', '10:').replace('23:', '11:') + ' PM';
        console.log(`📧 Sending reminder for ${reminder.medicineName} to ${reminder.email}`);
        await sendReminderEmail(reminder.email, reminder.medicineName, timeFormatted);
      }
    }
  });
};

// Schedule reminder checks every minute
cron.schedule('* * * * *', () => {
  checkReminders();
});

// API endpoints
app.get('/api/reminders', (req, res) => {
  try {
    const reminders = loadReminders();
    res.json(reminders);
  } catch (error) {
    console.error('Error fetching reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

app.post('/api/reminders', (req, res) => {
  const { email, medicineName, lastTaken } = req.body;
  
  if (!email || !medicineName || !lastTaken) {
    return res.status(400).json({ error: 'Missing required fields: email, medicineName, lastTaken' });
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  
  try {
    const reminders = loadReminders();
    const newReminder = {
      id: Date.now(),
      email,
      medicineName,
      lastTaken: new Date(lastTaken).toISOString(),
      active: true,
      createdAt: new Date().toISOString()
    };
    
    reminders.push(newReminder);
    saveReminders(reminders);
    
    console.log(`✅ New reminder created for ${medicineName} - ${email}`);
    res.json({ message: 'Reminder created successfully', reminder: newReminder });
  } catch (error) {
    console.error('Error creating reminder:', error);
    res.status(500).json({ error: 'Failed to create reminder' });
  }
});

app.put('/api/reminders/:id/taken', (req, res) => {
  const { id } = req.params;
  
  try {
    const reminders = loadReminders();
    const reminderIndex = reminders.findIndex(r => r.id === parseInt(id));
    
    if (reminderIndex === -1) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    reminders[reminderIndex].lastTaken = new Date().toISOString();
    saveReminders(reminders);
    
    console.log(`💊 Medicine taken recorded for reminder ID: ${id}`);
    res.json({ message: 'Medicine taken recorded', reminder: reminders[reminderIndex] });
  } catch (error) {
    console.error('Error updating reminder:', error);
    res.status(500).json({ error: 'Failed to update reminder' });
  }
});

app.delete('/api/reminders/:id', (req, res) => {
  const { id } = req.params;
  
  try {
    const reminders = loadReminders();
    const filteredReminders = reminders.filter(r => r.id !== parseInt(id));
    
    if (reminders.length === filteredReminders.length) {
      return res.status(404).json({ error: 'Reminder not found' });
    }
    
    saveReminders(filteredReminders);
    
    console.log(`🗑️ Reminder deleted with ID: ${id}`);
    res.json({ message: 'Reminder deleted successfully' });
  } catch (error) {
    console.error('Error deleting reminder:', error);
    res.status(500).json({ error: 'Failed to delete reminder' });
  }
});

// Test email endpoint
app.post('/api/test-email', async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  
  try {
    console.log(`📧 Sending test email to: ${email}`);
    await sendReminderEmail(email, 'Test Medicine', '9:00 PM');
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: 'Failed to send test email' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Handle 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 MedTime Backend Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⏰ Reminder system is active and checking every minute...`);
  
  if (process.env.EMAIL_USER) {
    console.log(`📧 Email configured for: ${process.env.EMAIL_USER}`);
  } else {
    console.warn('⚠️  EMAIL_USER not configured - email functionality will not work');
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down server...');
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});
