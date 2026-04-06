"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const firebase_1 = require("../config/firebase");
const firestore_1 = require("firebase/firestore");
const router = (0, express_1.Router)();
const categoriesCollection = (0, firestore_1.collection)(firebase_1.db, 'categories');
router.get('/', async (req, res) => {
    try {
        const { forumId } = req.query;
        if (!forumId)
            return res.status(400).json({ error: "forumId query parameter required" });
        const q = (0, firestore_1.query)(categoriesCollection, (0, firestore_1.where)('forumId', '==', forumId));
        const snapshot = await (0, firestore_1.getDocs)(q);
        const categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Fallback Mock Data if empty
        if (categories.length === 0) {
            return res.json([
                { id: 'js', forumId, name: 'JavaScript', description: 'JS frameworks', threadCount: 5, slug: 'javascript' },
                { id: 'python', forumId, name: 'Python', description: 'Data Science & Backend', threadCount: 2, slug: 'python' }
            ]);
        }
        res.json(categories);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.post('/', async (req, res) => {
    try {
        const newDoc = await (0, firestore_1.addDoc)(categoriesCollection, {
            ...req.body,
            createdAt: (0, firestore_1.serverTimestamp)()
        });
        res.status(201).json({ id: newDoc.id, ...req.body });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
