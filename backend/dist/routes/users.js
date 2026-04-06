"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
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
    }
    catch (error) {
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
exports.default = router;
