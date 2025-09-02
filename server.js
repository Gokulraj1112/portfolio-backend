const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Ensure data directory and users file exist
async function initializeStorage() {
  try {
    await fs.ensureDir(DATA_DIR);
    
    if (!(await fs.pathExists(USERS_FILE))) {
      await fs.writeJson(USERS_FILE, []);
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Load existing users
async function loadUsers() {
  try {
    return await fs.readJson(USERS_FILE);
  } catch (error) {
    console.error('Error loading users:', error);
    return [];
  }
}

// Save users to file
async function saveUsers(users) {
  try {
    await fs.writeJson(USERS_FILE, users, { spaces: 2 });
    return true;
  } catch (error) {
    console.error('Error saving users:', error);
    return false;
  }
}

// Validate user data
function validateUserData(data) {
  const { name, email, phoneNumber, message } = data;
  
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return { valid: false, error: 'Name must be at least 2 characters long' };
  }
  
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'Email is required' };
  }
  
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Please provide a valid email address' };
  }
  
  if (!phoneNumber || typeof phoneNumber !== 'string' || phoneNumber.trim().length < 10) {
    return { valid: false, error: 'Phone number must be at least 10 characters long' };
  }
  
  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    return { valid: false, error: 'Message must be at least 10 characters long' };
  }
  
  return { valid: true };
}

// Routes

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Portfolio API is running',
    timestamp: new Date().toISOString()
  });
});

// Get all users
app.get('/users', async (req, res) => {
  try {
    const users = await loadUsers();
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      error: 'Failed to fetch users'
    });
  }
});

// Create a new user
app.post('/users', async (req, res) => {
  try {
    const validation = validateUserData(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({
        error: validation.error
      });
    }

    const { name, email, phoneNumber, message } = req.body;
    
    // Load existing users
    const users = await loadUsers();
    
    // Create new user entry
    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id || 0)) + 1 : 1,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phoneNumber: phoneNumber.trim(),
      message: message.trim(),
      timestamp: new Date().toISOString()
    };

    // Add new user
    users.push(newUser);
    
    // Save to file
    const saved = await saveUsers(users);
    
    if (!saved) {
      return res.status(500).json({
        error: 'Failed to save user information'
      });
    }

    res.status(201).json(newUser);

  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// Update user by ID
app.put('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    if (isNaN(userId)) {
      return res.status(400).json({
        error: 'Invalid user ID'
      });
    }

    const validation = validateUserData(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({
        error: validation.error
      });
    }

    const users = await loadUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    
    // Update user data
    const { name, email, phoneNumber, message } = req.body;
    users[userIndex] = {
      ...users[userIndex],
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phoneNumber: phoneNumber.trim(),
      message: message.trim(),
      updatedAt: new Date().toISOString()
    };
    
    const saved = await saveUsers(users);
    
    if (!saved) {
      return res.status(500).json({
        error: 'Failed to update user'
      });
    }
    
    res.json(users[userIndex]);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      error: 'Failed to update user'
    });
  }
});

// Delete user by ID
app.delete('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    if (isNaN(userId)) {
      return res.status(400).json({
        error: 'Invalid user ID'
      });
    }

    const users = await loadUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    
    users.splice(userIndex, 1);
    const saved = await saveUsers(users);
    
    if (!saved) {
      return res.status(500).json({
        error: 'Failed to delete user'
      });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      error: 'Failed to delete user'
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error'
  });
});

// Initialize and start server
async function startServer() {
  await initializeStorage();
  
  app.listen(PORT, () => {
    console.log(`Portfolio API server running on port ${PORT}`);
    console.log(`Users endpoint: http://localhost:${PORT}/users`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });
}

startServer().catch(console.error);