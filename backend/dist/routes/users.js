"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
<<<<<<< HEAD
const firebase_1 = require("../config/firebase");
const router = (0, express_1.Router)();
// POST signup - create new user
router.post('/signup', async (req, res) => {
    // Logic here (if needed, but frontend currently handles signup)
    res.status(501).json({ error: 'Signup via backend not implemented yet' });
});
// POST login - authenticate user
router.post('/login', async (req, res) => {
    // Logic here (if needed, but frontend currently handles login)
    res.status(501).json({ error: 'Login via backend not implemented yet' });
});
// GET all users - admin only
router.get('/', auth_1.authMiddleware, (0, auth_1.roleMiddleware)(['admin']), async (req, res) => {
    try {
        const listUsersResult = await firebase_1.adminAuth.listUsers();
        res.json(listUsersResult.users);
=======
const router = (0, express_1.Router)();
// Mock user database
const users = [
    { id: 'admin-1', name: 'Admin User', email: 'admin@forum.com', role: 'admin', createdAt: new Date().toISOString() },
    { id: 'owner-1', name: 'Owner User', email: 'owner@forum.com', role: 'owner', createdAt: new Date().toISOString() },
    { id: 'renter-1', name: 'Renter User', email: 'renter@forum.com', role: 'renter', createdAt: new Date().toISOString() },
];
// GET all users - admin only
router.get('/', auth_1.authMiddleware, (0, auth_1.roleMiddleware)(['admin']), (req, res) => {
    try {
        res.json(users);
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
<<<<<<< HEAD
// DELETE user - admin only
router.delete('/:id', auth_1.authMiddleware, (0, auth_1.roleMiddleware)(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        // Ensure id is a string (TypeScript fix)
        const userId = Array.isArray(id) ? id[0] : id;
        // Prevent admin from deleting themselves
        if (req.user && req.user.id === userId) {
            return res.status(400).json({ error: 'You cannot delete your own account' });
        }
        try {
            // Delete from Firebase Authentication
            await firebase_1.adminAuth.deleteUser(userId);
            console.log(`Successfully deleted user ${userId} from Firebase Auth`);
        }
        catch (authError) {
            // If user doesn't exist in Auth, we might still want to proceed if they exist in DB
            console.warn(`Warning: Could not delete user ${userId} from Firebase Auth:`, authError.message);
            if (authError.code !== 'auth/user-not-found') {
                return res.status(500).json({ error: `Failed to delete from Auth: ${authError.message}` });
            }
        }
        res.json({ message: 'User deleted from Authentication successfully' });
    }
    catch (error) {
        console.error('API Error deleting user:', error);
        res.status(500).json({ error: error.message });
    }
=======
// Legacy endpoints for compatibility
router.get('/:id', (req, res) => {
    res.json({ id: req.params.id, username: 'john_doe', posts: 15, reputation: 100 });
});
router.put('/:id', (req, res) => {
    res.json({ id: req.params.id, ...req.body });
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
});
exports.default = router;
