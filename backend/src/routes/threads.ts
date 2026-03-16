import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json([
    { id: 'thread1', categoryId: 'cat1', title: 'Best way to learn Next.js?', authorId: 'user123', likes: 10, views: 120 }
  ]);
});

router.get('/:id', (req, res) => {
  res.json({ id: req.params.id, title: 'Best way to learn Next.js?', authorId: 'user123', content: 'What resources should beginners follow?' });
});

router.post('/', (req, res) => {
  res.status(201).json({ id: 'new_thread', ...req.body });
});

router.put('/:id', (req, res) => {
  res.json({ id: req.params.id, ...req.body });
});

router.delete('/:id', (req, res) => {
  res.status(204).send();
});

export default router;
