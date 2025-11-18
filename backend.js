// backend.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 5001;

// MongoDB URI from environment variable
const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb+srv://echostepgame_db_user:L8QtmGJJNr63KudU@echostep-game.ks3ihrf.mongodb.net/EchoStep-Game?retryWrites=true&w=majority&appName=EchoStep-Game';
const DB_NAME = process.env.DB_NAME || 'EchoStep-Game';
let db;

// Middleware
app.use(express.json());
// Lightweight CORS - allow requests from local dev servers (adjust in production)
const cors = require('cors');
const bcrypt = require('bcryptjs');


app.use(cors({ origin: ['http://localhost:5500', 'http://127.0.0.1:5500'] })); // Allow frontend on port 5500

// Serve static files from the root directory (since your HTML is in root)
app.use(express.static(__dirname));

// API endpoints
app.get('/api/status', async (req, res) => {
  try {
    const userCount = db ? await db.collection('users').countDocuments() : 0;                           
    res.json({ status: 'Backend is running', date: new Date(), userCount });
  } catch (err) {
    res.status(500).json({ error: 'MongoDB error', details: err.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    if (!db) return res.status(500).json({ error: 'No DB connection' });
    const user = req.body;
    const result = await db.collection('users').insertOne(user);
    res.json({ insertedId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: 'MongoDB error', details: err.message });
  }
});

// Contact form endpoint - accepts JSON { name, email, message }
app.post('/api/contact', async (req, res) => {
  try {
    if (!db) return res.status(500).json({ error: 'No DB connection' });
    const { name, email, message } = req.body || {};

    // Basic validation
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    // simple email check
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const doc = {
      name: String(name).trim(),
      email: String(email).trim(),
      message: String(message).trim(),
      createdAt: new Date()
    };

    const result = await db.collection('contacts').insertOne(doc);
    res.json({ success: true, id: result.insertedId });
  } catch (err) {
    console.error('Error saving contact:', err);
    res.status(500).json({ error: 'Failed to save contact', details: err.message });
  }
});

// Fallback route for frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'homepage.html'));
});

// Connect to MongoDB and start server
MongoClient.connect(MONGO_URI, { useUnifiedTopology: true })
  .then(client => {
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
    
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB:', err);
  });


//signup route
app.post('/api/signup', async (req, res) => {
  try {
    if (!db) return res.status(500).json({ success: false, message: 'No DB connection' });

    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.collection('users').insertOne({ username, email, password: hashedPassword });
    res.json({ success: true, message: 'Signup successful!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Signup failed', details: err.message });
  }
});

//login route
app.post('/api/login', async (req, res) => {
  try {
    if (!db) return res.status(500).json({ success: false, message: 'No DB connection' });

    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    // Here we are finding by username instead of email
    const user = await db.collection('users').findOne({ username });
    if (!user) return res.json({ success: false, message: 'User not found' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.json({ success: false, message: 'Invalid password' });

    res.json({ success: true, message: 'Login successful!' });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed', details: err.message });
  }
});
//Logout
app.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.json({ success: false, message: 'Logout failed' });
    res.clearCookie('connect.sid'); // clear session cookie
    res.json({ success: true, message: 'Logged out successfully' });
  });
});
