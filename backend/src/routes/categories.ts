import { Router } from 'express';
import { db } from '../config/firebase';
import { collection, getDocs, query, where, addDoc, serverTimestamp } from 'firebase/firestore';

const router = Router();
const categoriesCollection = collection(db, 'categories');

router.get('/', async (req, res) => {
  try {
    const { forumId } = req.query;
    if (!forumId) return res.status(400).json({ error: "forumId query parameter required" });

    const q = query(categoriesCollection, where('forumId', '==', forumId));
    const snapshot = await getDocs(q);
    const categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Fallback Mock Data if empty
    if (categories.length === 0) {
       return res.json([
         { id: 'js', forumId, name: 'JavaScript', description: 'JS frameworks', threadCount: 5, slug: 'javascript' },
         { id: 'python', forumId, name: 'Python', description: 'Data Science & Backend', threadCount: 2, slug: 'python' }
       ]);
    }

    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const newDoc = await addDoc(categoriesCollection, {
      ...req.body,
      createdAt: serverTimestamp()
    });
    res.status(201).json({ id: newDoc.id, ...req.body });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
