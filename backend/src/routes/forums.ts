import { Router } from 'express';

const router = Router();

// GET all forums
router.get('/', (req, res) => {
  res.json([{ id: 'forum1', name: 'Technology Forum', slug: 'technology' }]);
});

// GET single forum
router.get('/:id', (req, res) => {
  res.json({ id: req.params.id, name: 'Technology Forum', slug: 'technology' });
});

// POST new forum (Admin only usually)
router.post('/', (req, res) => {
  res.status(201).json({ id: 'new_forum', ...req.body });
});

// PUT update forum
router.put('/:id', (req, res) => {
  res.json({ id: req.params.id, ...req.body });
});

// DELETE forum
router.delete('/:id', (req, res) => {
  res.status(204).send();
});

export default router;
