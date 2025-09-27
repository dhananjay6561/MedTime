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

app.use(cors());
app.use(express.json());

// File to store reminder data
const REMINDERS_FILE = './reminders.json';

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail', // You can change this to your email provider
  auth: {
    user: process.env.EMAIL_USER, // Your email
    pass: process.env.EMAIL_PASS  // Your app password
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
        <div style="background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h2>🏥 Medicine Reminder</h2>
        </div>
        <div style="background-color: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h3 style="color: #333; margin-bottom: 20px;">Time to take your medicine!</h3>
          <p style="font-size: 18px; color: #555; margin-bottom: 15px;">
            <strong>Medicine:</strong> ${medicineName}
          </p>
          <p style="font-size: 16px; color: #555; margin-bottom: 15px;">
            <strong>Scheduled Time:</strong> ${time} IST
          </p>
          <p style="font-size: 16px; color: #555; margin-bottom: 20px;">
            <strong>Current Time:</strong> ${istTime.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
          </p>
          <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">
              <strong>⚠️ Important:</strong> Please take your medicine as prescribed by your doctor.
            </p>
          </div>
          <p style="color: #666; font-size: 14px; margin-top: 30px;">
            This is an automated reminder. Stay healthy! 💊
          </p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Reminder email sent to ${email} for ${medicineName} at ${time}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// Function to check if it's time to send reminders
const checkReminders = () => {
  const reminders = loadReminders();
  const now = getISTTime();
  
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
        const timeFormatted = currentTime.replace(':', ':') + ' PM';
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
  const reminders = loadReminders();
  res.json(reminders);
});

app.post('/api/reminders', (req, res) => {
  const { email, medicineName, lastTaken } = req.body;
  
  if (!email || !medicineName || !lastTaken) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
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
  
  res.json({ message: 'Reminder created successfully', reminder: newReminder });
});

app.put('/api/reminders/:id/taken', (req, res) => {
  const { id } = req.params;
  const reminders = loadReminders();
  
  const reminderIndex = reminders.findIndex(r => r.id === parseInt(id));
  if (reminderIndex === -1) {
    return res.status(404).json({ error: 'Reminder not found' });
  }
  
  reminders[reminderIndex].lastTaken = new Date().toISOString();
  saveReminders(reminders);
  
  res.json({ message: 'Medicine taken recorded', reminder: reminders[reminderIndex] });
});

app.delete('/api/reminders/:id', (req, res) => {
  const { id } = req.params;
  const reminders = loadReminders();
  
  const filteredReminders = reminders.filter(r => r.id !== parseInt(id));
  saveReminders(filteredReminders);
  
  res.json({ message: 'Reminder deleted successfully' });
});

// Test email endpoint
app.post('/api/test-email', async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  
  try {
    await sendReminderEmail(email, 'Test Medicine', '9:00 PM');
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send test email' });
  }
});

app.listen(PORT, () => {
  console.log(`Medicine Reminder Server running on port ${PORT}`);
  console.log('Reminder system is active and checking every minute...');
});
