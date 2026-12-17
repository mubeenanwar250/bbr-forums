import { Request, Response, NextFunction } from 'express';

// Mock user database - in real app, this would come from database
// This will be populated with users from the frontend
let users: Array<{ id: string; name: string; email: string; password: string; role: 'admin' | 'owner' | 'renter'; createdAt: string }> = [
  { id: 'admin-1', name: 'Admin User', email: 'admin@forum.com', password: 'admin123', role: 'admin', createdAt: '2023-01-01T00:00:00.000Z' },
  { id: 'owner-1', name: 'Owner User', email: 'owner@forum.com', password: 'owner123', role: 'owner', createdAt: '2023-02-15T00:00:00.000Z' },
  { id: 'renter-1', name: 'Renter User', email: 'renter@forum.com', password: 'renter123', role: 'renter', createdAt: '2023-03-20T00:00:00.000Z' },
];

// Function to add a new user (called from signup)
export const addUser = (user: { id: string; name: string; email: string; password: string; role: 'admin' | 'owner' | 'renter'; createdAt: string }) => {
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

// Function to delete a user (admin only)
export const deleteUser = (id: string) => {
  const initialLength = users.length;
  users = users.filter(u => u.id !== id);
  return users.length < initialLength;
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
  
  // Extract user identity from headers (sent by frontend after Firebase verification)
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

  // If we have an authenticated user ID and role from headers, trust them (production sync mode)
  if (userId && userRole) {
    req.user = {
      id: userId,
      name: userName || 'User',
      email: userEmail || '',
      role: userRole as 'admin' | 'owner' | 'renter',
    };
    return next();
  }

  // Fallback for local demo users (legacy / Bearer token)
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    if (token.startsWith('demo-token-')) {
       const user = users.find(u => u.id === token.replace('demo-token-', ''));
       if (user) {
         req.user = {
           id: user.id,
           name: user.name,
           email: user.email,
           role: user.role as 'admin' | 'owner' | 'renter',
         };
         return next();
       }
    }
  }

  // If no auth headers and no valid token, return 401
  return res.status(401).json({ error: 'Authentication required. Please login.' });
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
