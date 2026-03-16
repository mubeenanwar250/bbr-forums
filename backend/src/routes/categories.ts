import { Router } from 'express';

const router = Router();

// GET categories by forumId (handled via query or top level, let's just do top level for simplicity)
router.get('/', (req, res) => {
  const { forumId } = req.query;
  res.json([
    { id: 'cat1', forumId: forumId || 'forum1', name: 'JavaScript', description: 'JS content' }
  ]);
});

// POST new category
router.post('/', (req, res) => {
  res.status(201).json({ id: 'new_cat', ...req.body });
});

export default router;
