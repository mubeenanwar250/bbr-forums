import { Router } from 'express';

const router = Router();

router.get('/:threadId/replies', (req, res) => {
  res.json([
    { id: 'reply1', threadId: req.params.threadId, content: 'Start with docs.', authorId: 'user321', likes: 3 }
  ]);
});

router.post('/:threadId/replies', (req, res) => {
  res.status(201).json({ id: 'new_reply', threadId: req.params.threadId, ...req.body });
});

router.put('/:id', (req, res) => {
  res.json({ id: req.params.id, ...req.body });
});

router.delete('/:id', (req, res) => {
  res.status(204).send();
});

export default router;
