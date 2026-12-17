import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json([
    { id: 'notif1', type: 'reply', message: 'Someone replied to your thread', read: false }
  ]);
});

export default router;
