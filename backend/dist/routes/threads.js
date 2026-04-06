"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const firebase_1 = require("../config/firebase");
const firestore_1 = require("firebase/firestore");
const router = (0, express_1.Router)();
const threadsCollection = (0, firestore_1.collection)(firebase_1.db, 'threads');
router.get('/', async (req, res) => {
    try {
        const { categoryId } = req.query;
        if (!categoryId)
            return res.status(400).json({ error: "categoryId query parameter required" });
        const q = (0, firestore_1.query)(threadsCollection, (0, firestore_1.where)('categoryId', '==', categoryId), (0, firestore_1.orderBy)('createdAt', 'desc'));
        const snapshot = await (0, firestore_1.getDocs)(q);
        const threads = snapshot.docs.map(doc => {
            const data = doc.data();
            return { id: doc.id, ...data, createdAt: data.createdAt?.toDate().toISOString() };
        });
        if (threads.length === 0 && categoryId === 'javascript') {
            return res.json([
                { id: 'thread1', categoryId, title: 'Best way to learn Next.js?', authorId: 'john_doe', likes: 10, views: 120, replies: 12, tags: ['nextjs', 'react'], createdAt: new Date().toISOString() }
            ]);
        }
        res.json(threads);
    }
    catch (error) {
        // Note: Firestore requires a composite index for where + orderBy. It will throw an error with a link if it doesn't exist.
        res.status(500).json({ error: error.message });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const threadRef = (0, firestore_1.doc)(firebase_1.db, 'threads', req.params.id);
        const threadSnap = await (0, firestore_1.getDoc)(threadRef);
        if (!threadSnap.exists()) {
            if (req.params.id === 'thread1') {
                return res.json({ id: 'thread1', title: 'Best way to learn Next.js?', authorId: 'john_doe', content: 'What resources should beginners follow?', createdAt: new Date().toISOString() });
            }
            return res.status(404).json({ error: 'Thread not found' });
        }
        const data = threadSnap.data();
        res.json({ id: threadSnap.id, ...data, createdAt: data.createdAt?.toDate().toISOString() });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.post('/', async (req, res) => {
    try {
        const newDoc = await (0, firestore_1.addDoc)(threadsCollection, {
            ...req.body,
            createdAt: (0, firestore_1.serverTimestamp)()
        });
        res.status(201).json({ id: newDoc.id, ...req.body, createdAt: new Date().toISOString() });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
