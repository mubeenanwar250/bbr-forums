import { Router } from 'express';
import forumsRouter from './forums';
import categoriesRouter from './categories';
import threadsRouter from './threads';
import repliesRouter from './replies';
import usersRouter from './users';
import notificationsRouter from './notifications';

const router = Router();

router.use('/forums', forumsRouter);
router.use('/categories', categoriesRouter);
router.use('/threads', threadsRouter);
router.use('/replies', repliesRouter);
router.use('/users', usersRouter);
router.use('/notifications', notificationsRouter);

export default router;
