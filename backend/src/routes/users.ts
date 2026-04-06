import { Router } from 'express';
import { authMiddleware, roleMiddleware, AuthenticatedRequest, addUser } from '../middleware/auth';

const router = Router();

// POST signup - create new user
router.post('/signup', (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate role
    if (!['admin', 'owner', 'renter'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Create new user
    const newUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      role: role as 'admin' | 'owner' | 'renter'
    };

    // Add user to database
    const addedUser = addUser(newUser);

    // Return user without password
    const { password: _password, ...userWithoutPassword } = addedUser as any;
    
    res.status(201).json({ 
      message: 'User created successfully',
      user: userWithoutPassword
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST login - authenticate user
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Import validateUser function
    const { validateUser } = require('../middleware/auth');
    const user = validateUser(email, password);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Return user without password
    const { password: _password, ...userWithoutPassword } = user as any;
    
    res.json({ 
      message: 'Login successful',
      user: userWithoutPassword
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET all users - admin only
router.get('/', authMiddleware, roleMiddleware(['admin']), (req: AuthenticatedRequest, res) => {
  try {
    const { getAllUsers } = require('../middleware/auth');
    const users = getAllUsers();
    
    // Remove passwords from response
    const usersWithoutPasswords = users.map((user: any) => {
      const { password: _password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    
    res.json(usersWithoutPasswords);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy endpoints for compatibility
router.get('/:id', (req, res) => {
  res.json({ id: req.params.id, username: 'john_doe', posts: 15, reputation: 100 });
});

router.put('/:id', (req, res) => {
  res.json({ id: req.params.id, ...req.body });
});

export default router;
