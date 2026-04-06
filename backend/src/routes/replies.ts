import { Router } from 'express';
import { db } from '../config/firebase';
import { collection, getDocs, addDoc, query, where, orderBy, serverTimestamp } from 'firebase/firestore';

const router = Router();
const repliesCollection = collection(db, 'replies');

router.get('/:threadId/replies', async (req, res) => {
  try {
    const { threadId } = req.params;
    const q = query(repliesCollection, where('threadId', '==', threadId), orderBy('createdAt', 'asc'));
    const snapshot = await getDocs(q);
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:threadId/replies', async (req, res) => {
  try {
    const { threadId } = req.params;
    const newDoc = await addDoc(repliesCollection, {
      threadId,
      ...req.body,
      createdAt: serverTimestamp()
    });
    res.status(201).json({ id: newDoc.id, threadId, ...req.body, createdAt: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
