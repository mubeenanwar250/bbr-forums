import { Request, Response, NextFunction } from 'express';

// Mock user database - in real app, this would come from database
// This will be populated with users from the frontend
let users: Array<{ id: string; name: string; email: string; password: string; role: 'admin' | 'owner' | 'renter' }> = [
  { id: 'admin-1', name: 'Admin User', email: 'admin@forum.com', password: 'admin123', role: 'admin' },
  { id: 'owner-1', name: 'Owner User', email: 'owner@forum.com', password: 'owner123', role: 'owner' },
  { id: 'renter-1', name: 'Renter User', email: 'renter@forum.com', password: 'renter123', role: 'renter' },
  { id: 'demo-user-1773769732896', name: 'Demo User', email: 'demo@forum.com', password: 'demo123', role: 'owner' },
];

// Function to add a new user (called from signup)
export const addUser = (user: { id: string; name: string; email: string; password: string; role: 'admin' | 'owner' | 'renter' }) => {
  // Check if user already exists
  const existingUser = users.find(u => u.email === user.email);
  if (!existingUser) {
    users.push(user);
    console.log('User added to backend database:', user.email);
  } else {
    console.log('User already exists in backend database:', user.email);
  }
  return user;
};

// Function to validate user login
export const validateUser = (email: string, password: string) => {
  const user = users.find(u => u.email === email && u.password === password);
  return user;
};

// Function to get all users (for debugging)
export const getAllUsers = () => {
  return users;
};

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'owner' | 'renter';
  };
}

// Authentication middleware
export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const userId = Array.isArray(req.headers['x-user-id']) 
    ? req.headers['x-user-id'][0] 
    : req.headers['x-user-id'] as string;
  const userRole = Array.isArray(req.headers['x-user-role']) 
    ? req.headers['x-user-role'][0] 
    : req.headers['x-user-role'] as string;
  const userName = Array.isArray(req.headers['x-user-name']) 
    ? req.headers['x-user-name'][0] 
    : req.headers['x-user-name'] as string;
  const userEmail = Array.isArray(req.headers['x-user-email']) 
    ? req.headers['x-user-email'][0] 
    : req.headers['x-user-email'] as string;

  // For demo purposes, if no auth headers are provided, use a default user
  if (!userId || !userRole) {
    console.log('No auth headers provided, using default demo user');
    const defaultUser = {
      id: 'demo-user-1773769732896',
      name: 'Demo User',
      email: 'demo@forum.com',
      role: 'owner' as 'admin' | 'owner' | 'renter',
    };
    req.user = defaultUser;
    return next();
  }

  // For Firebase token verification (in production)
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    
    // In production, verify Firebase token here
    // For demo mode, we'll accept any token format
    if (token.startsWith('demo-token-') || token.startsWith('eyJ')) {
      // Token is valid for demo purposes
    } else {
      console.log('Invalid token format for demo mode');
    }
  }

  // Find user in mock database
  const user = users.find(u => u.id === userId && u.role === userRole);
  
  if (!user) {
    // User not found - return error instead of creating dynamic user
    console.log('User not found:', { userId, userRole, userName, userEmail });
    return res.status(401).json({ error: 'Invalid user credentials' });
  }

  req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as 'admin' | 'owner' | 'renter',
    };
  next();
};

// Role-based access control middleware
export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

// Ownership middleware - check if user owns the resource
export const ownershipMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Admin can bypass ownership check
  if (req.user.role === 'admin') {
    return next();
  }

  // For non-admin users, ownership will be checked in individual routes
  next();
};
