"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const firebase_1 = require("../config/firebase");
const firestore_1 = require("firebase/firestore");
const router = (0, express_1.Router)();
const repliesCollection = (0, firestore_1.collection)(firebase_1.db, 'replies');
router.get('/:threadId/replies', async (req, res) => {
    try {
        const { threadId } = req.params;
        const q = (0, firestore_1.query)(repliesCollection, (0, firestore_1.where)('threadId', '==', threadId), (0, firestore_1.orderBy)('createdAt', 'asc'));
        const snapshot = await (0, firestore_1.getDocs)(q);
        const replies = snapshot.docs.map(doc => {
            const data = doc.data();
            return { id: doc.id, ...data, createdAt: data.createdAt?.toDate().toISOString() };
        });
        if (replies.length === 0 && threadId === 'thread1') {
            return res.json([
                { id: 'reply1', threadId, content: 'Start with the official NEXT.js documentation. It is really good.', authorId: 'jane_smith', likes: 3, createdAt: new Date().toISOString() }
            ]);
        }
        res.json(replies);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.post('/:threadId/replies', async (req, res) => {
    try {
        const { threadId } = req.params;
        const newDoc = await (0, firestore_1.addDoc)(repliesCollection, {
            threadId,
            ...req.body,
            createdAt: (0, firestore_1.serverTimestamp)()
        });
        res.status(201).json({ id: newDoc.id, threadId, ...req.body, createdAt: new Date().toISOString() });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
