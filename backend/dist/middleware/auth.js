"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ownershipMiddleware = exports.roleMiddleware = exports.authMiddleware = exports.addUser = void 0;
// Mock user database - in real app, this would come from database
// This will be populated with users from the frontend
let users = [
    { id: 'admin-1', name: 'Admin User', email: 'admin@forum.com', role: 'admin' },
    { id: 'owner-1', name: 'Owner User', email: 'owner@forum.com', role: 'owner' },
    { id: 'renter-1', name: 'Renter User', email: 'renter@forum.com', role: 'renter' },
];
// Function to add a new user (called from signup)
const addUser = (user) => {
    // Check if user already exists
    const existingUser = users.find(u => u.email === user.email);
    if (!existingUser) {
        users.push(user);
    }
    return user;
};
exports.addUser = addUser;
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
