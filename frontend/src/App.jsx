import { useState, useEffect } from 'react'
import './App.css'

// API Base URL - will use environment variable in production
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function App() {
  const [reminders, setReminders] = useState([]);
  const [email, setEmail] = useState('');
  const [medicineName, setMedicineName] = useState('');
  const [lastTaken, setLastTaken] = useState(getTodayDate());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  // Helper function to get today's date in YYYY-MM-DD format
  function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Load reminders on component mount
  useEffect(() => {
    loadReminders();
  }, []);

  // Clear message after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
  };

  const loadReminders = async () => {
    try {
      const response = await fetch(`${API_BASE}/reminders`);
      const data = await response.json();
      setReminders(data);
    } catch (error) {
      console.error('Error loading reminders:', error);
      showMessage('Error loading reminders. Make sure the server is running.', 'error');
    }
  };

  const addReminder = async (e) => {
    e.preventDefault();
    if (!email || !medicineName || !lastTaken) {
      showMessage('Please fill all fields', 'error');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showMessage('Please enter a valid email address', 'error');
      return;
    }

    // Check if date is not in the future
    const selectedDate = new Date(lastTaken);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate > today) {
      showMessage('Last taken date cannot be in the future', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/reminders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          medicineName,
          lastTaken: new Date(lastTaken).toISOString(),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showMessage('✅ Reminder created successfully! You will receive emails at 9:00 PM, 9:30 PM, 10:00 PM, 10:30 PM, and 11:00 PM IST every 3 days.', 'success');
        setEmail('');
        setMedicineName('');
        setLastTaken(getTodayDate());
        loadReminders();
      } else {
        showMessage(data.error || 'Error creating reminder', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server. Please check if the backend is running.', 'error');
    }
    setLoading(false);
  };

  const markAsTaken = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/reminders/${id}/taken`, {
        method: 'PUT',
      });
      
      if (response.ok) {
        showMessage('✅ Medicine taken recorded successfully! Next reminder cycle will start in 3 days.', 'success');
        loadReminders();
      } else {
        showMessage('Error updating reminder', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server', 'error');
    }
  };

  const deleteReminder = async (id) => {
    if (!window.confirm('⚠️ Are you sure you want to delete this reminder? This action cannot be undone.')) return;
    
    try {
      const response = await fetch(`${API_BASE}/reminders/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        showMessage('🗑️ Reminder deleted successfully', 'success');
        loadReminders();
      } else {
        showMessage('Error deleting reminder', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server', 'error');
    }
  };

  const testEmail = async () => {
    if (!email) {
      showMessage('Please enter an email address first', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showMessage('Please enter a valid email address', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/test-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (response.ok) {
        showMessage('📧 Test email sent successfully! Check your inbox (and spam folder).', 'success');
      } else {
        showMessage(data.error || 'Error sending test email', 'error');
      }
    } catch (error) {
      showMessage('Error connecting to server. Please check if the backend is running.', 'error');
    }
    setLoading(false);
  };

  const getNextReminderDate = (lastTakenDate) => {
    const date = new Date(lastTakenDate);
    date.setDate(date.getDate() + 3);
    return date.toLocaleDateString('en-IN', { 
      weekday: 'short',
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getDaysUntilNext = (lastTakenDate) => {
    const lastTaken = new Date(lastTakenDate);
    const nextReminder = new Date(lastTaken);
    nextReminder.setDate(nextReminder.getDate() + 3);
    nextReminder.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const diffTime = nextReminder - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatLastTakenDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { 
      weekday: 'short',
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="app">
      <header className="header">
        <h1>💊 MedTime - Medicine Reminder</h1>
        <p>Never miss your medicine again! Get automated email reminders every 3 days at 9:00 PM, 9:30 PM, 10:00 PM, 10:30 PM, and 11:00 PM IST. Set it up once and stay healthy! ✨</p>
      </header>

      <main className="main-content">
        <div className="form-section">
          <h2>Set Up New Reminder</h2>
          <form onSubmit={addReminder} className="reminder-form">
            <div className="form-group">
              <label htmlFor="email">📧 Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="medicineName">💊 Medicine Name</label>
              <input
                id="medicineName"
                type="text"
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
                placeholder="e.g., Vitamin D, Calcium, Iron Tablets"
                required
                autoComplete="off"
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastTaken">📅 When did you last take this medicine?</label>
              <input
                id="lastTaken"
                type="date"
                value={lastTaken}
                onChange={(e) => setLastTaken(e.target.value)}
                max={getTodayDate()}
                required
              />
              <small style={{color: '#64748b', fontSize: '0.85rem', marginTop: '4px'}}>
                💡 Your next reminder will be 3 days from this date
              </small>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? '⏳ Creating...' : '🚀 Create Reminder'}
              </button>
              <button type="button" onClick={testEmail} disabled={loading || !email} className="btn-secondary">
                {loading ? '📤 Sending...' : '📧 Send Test Email'}
              </button>
            </div>
          </form>

          {message && (
            <div className={`message ${messageType === 'error' ? 'message-error' : 'message-success'}`}>
              {message}
            </div>
          )}
        </div>

        <div className="reminders-section">
          <h2>Active Reminders ({reminders.length})</h2>
          {reminders.length === 0 ? (
            <div className="no-reminders">
              <div style={{fontSize: '3rem', marginBottom: '20px'}}>📋</div>
              <div style={{fontSize: '1.2rem', fontWeight: '600', marginBottom: '10px'}}>No active reminders yet</div>
              <div>Create your first reminder using the form on the left!</div>
            </div>
          ) : (
            <div className="reminders-list">
              {reminders.map((reminder) => {
                const daysUntil = getDaysUntilNext(reminder.lastTaken);
                const isDue = daysUntil <= 0;
                
                return (
                  <div key={reminder.id} className="reminder-card">
                    <div className="reminder-header">
                      <h3>💊 {reminder.medicineName}</h3>
                      <span className={`status ${reminder.active ? 'active' : 'inactive'}`}>
                        {reminder.active ? '🟢 Active' : '🔴 Inactive'}
                      </span>
                    </div>
                    
                    <div className="reminder-details">
                      <p>
                        <strong>📧 Email:</strong>
                        <span>{reminder.email}</span>
                      </p>
                      <p>
                        <strong>📅 Last Taken:</strong>
                        <span>{formatLastTakenDate(reminder.lastTaken)}</span>
                      </p>
                      <p>
                        <strong>🗓️ Next Reminder:</strong>
                        <span>{getNextReminderDate(reminder.lastTaken)}</span>
                      </p>
                      <p className="days-until">
                        <strong>⏰ Status:</strong>
                        <span className={isDue ? 'due' : 'upcoming'}>
                          {isDue ? '🚨 Reminders Due!' : `✅ ${daysUntil} day${daysUntil === 1 ? '' : 's'} to go`}
                        </span>
                      </p>
                      <p style={{fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic'}}>
                        📧 Emails sent at: 9:00, 9:30, 10:00, 10:30, 11:00 PM IST
                      </p>
                    </div>

                    <div className="reminder-actions">
                      <button 
                        onClick={() => markAsTaken(reminder.id)} 
                        className="btn-success"
                        title="Click when you take your medicine today"
                      >
                        ✅ Took Medicine Today
                      </button>
                      <button 
                        onClick={() => deleteReminder(reminder.id)} 
                        className="btn-danger"
                        title="Permanently delete this reminder"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="info-section">
          <h3>How MedTime Works</h3>
          <ul>
            <li><strong>Set Your Schedule:</strong> Enter your email, medicine name, and when you last took it</li>
            <li><strong>Automatic Reminders:</strong> Receive 5 emails every 3 days at 9:00, 9:30, 10:00, 10:30, and 11:00 PM IST</li>
            <li><strong>Stay on Track:</strong> Click "Took Medicine Today" when you take your dose to reset the cycle</li>
            <li><strong>Multiple Medicines:</strong> Create separate reminders for different medications</li>
            <li><strong>Always Secure:</strong> Your data is stored locally and emails are sent securely via Gmail</li>
          </ul>
          
          <div style={{marginTop: '25px', padding: '20px', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: '12px', border: '1px solid #f59e0b'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px'}}>
              <span style={{fontSize: '1.5rem'}}>💡</span>
              <strong style={{color: '#92400e'}}>Pro Tip:</strong>
            </div>
            <p style={{color: '#92400e', margin: '0', lineHeight: '1.5'}}>
              For best results, take your medicine at the same time each day. The app will remind you, but consistency is key to effective treatment!
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
