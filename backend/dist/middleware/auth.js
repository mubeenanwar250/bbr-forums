"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
<<<<<<< HEAD
exports.ownershipMiddleware = exports.roleMiddleware = exports.authMiddleware = exports.deleteUser = exports.getAllUsers = exports.validateUser = exports.addUser = void 0;
// Mock user database - in real app, this would come from database
// This will be populated with users from the frontend
let users = [
    { id: 'admin-1', name: 'Admin User', email: 'admin@forum.com', password: 'admin123', role: 'admin', createdAt: '2023-01-01T00:00:00.000Z' },
    { id: 'owner-1', name: 'Owner User', email: 'owner@forum.com', password: 'owner123', role: 'owner', createdAt: '2023-02-15T00:00:00.000Z' },
    { id: 'renter-1', name: 'Renter User', email: 'renter@forum.com', password: 'renter123', role: 'renter', createdAt: '2023-03-20T00:00:00.000Z' },
=======
exports.ownershipMiddleware = exports.roleMiddleware = exports.authMiddleware = exports.addUser = void 0;
// Mock user database - in real app, this would come from database
// This will be populated with users from the frontend
let users = [
    { id: 'admin-1', name: 'Admin User', email: 'admin@forum.com', role: 'admin' },
    { id: 'owner-1', name: 'Owner User', email: 'owner@forum.com', role: 'owner' },
    { id: 'renter-1', name: 'Renter User', email: 'renter@forum.com', role: 'renter' },
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
];
// Function to add a new user (called from signup)
const addUser = (user) => {
    // Check if user already exists
    const existingUser = users.find(u => u.email === user.email);
    if (!existingUser) {
        users.push(user);
<<<<<<< HEAD
        console.log('User added to backend database:', user.email);
    }
    else {
        console.log('User already exists in backend database:', user.email);
=======
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
    }
    return user;
};
exports.addUser = addUser;
<<<<<<< HEAD
// Function to validate user login
const validateUser = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    return user;
};
exports.validateUser = validateUser;
// Function to get all users (for debugging)
const getAllUsers = () => {
    return users;
};
exports.getAllUsers = getAllUsers;
// Function to delete a user (admin only)
const deleteUser = (id) => {
    const initialLength = users.length;
    users = users.filter(u => u.id !== id);
    return users.length < initialLength;
};
exports.deleteUser = deleteUser;
// Authentication middleware
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    // Extract user identity from headers (sent by frontend after Firebase verification)
    const userId = Array.isArray(req.headers['x-user-id'])
        ? req.headers['x-user-id'][0]
        : req.headers['x-user-id'];
    const userRole = Array.isArray(req.headers['x-user-role'])
        ? req.headers['x-user-role'][0]
        : req.headers['x-user-role'];
    const userName = Array.isArray(req.headers['x-user-name'])
        ? req.headers['x-user-name'][0]
        : req.headers['x-user-name'];
    const userEmail = Array.isArray(req.headers['x-user-email'])
        ? req.headers['x-user-email'][0]
        : req.headers['x-user-email'];
    // If we have an authenticated user ID and role from headers, trust them (production sync mode)
    if (userId && userRole) {
        req.user = {
            id: userId,
            name: userName || 'User',
            email: userEmail || '',
            role: userRole,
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
                    role: user.role,
                };
                return next();
            }
        }
    }
    // If no auth headers and no valid token, return 401
    return res.status(401).json({ error: 'Authentication required. Please login.' });
=======
// Authentication middleware
const authMiddleware = (req, res, next) => {
    const userId = req.headers['x-user-id'];
    const userRole = req.headers['x-user-role'];
    if (!userId || !userRole) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    // Find user in mock database
    const user = users.find(u => u.id === userId && u.role === userRole);
    if (!user) {
        // For demo purposes, create a user if not found (in production, this would be an error)
        const userName = req.headers['x-user-name'];
        const userEmail = req.headers['x-user-email'];
        if (userName && userEmail) {
            const newUser = { id: userId, name: userName, email: userEmail, role: userRole };
            users.push(newUser);
            req.user = newUser;
            return next();
        }
        return res.status(401).json({ error: 'Invalid user credentials' });
    }
    req.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
    next();
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
};
exports.authMiddleware = authMiddleware;
// Role-based access control middleware
const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required' });
        }
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' });
        }
        next();
    };
};
exports.roleMiddleware = roleMiddleware;
// Ownership middleware - check if user owns the resource
const ownershipMiddleware = (req, res, next) => {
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
exports.ownershipMiddleware = ownershipMiddleware;
