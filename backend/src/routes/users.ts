import { Router } from 'express';

const router = Router();

router.get('/:id', (req, res) => {
  res.json({ id: req.params.id, username: 'john_doe', posts: 15, reputation: 100 });
});

router.put('/:id', (req, res) => {
  res.json({ id: req.params.id, ...req.body });
});

export default router;
