import { Router } from 'express';
import { authMiddleware, roleMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { adminAuth } from '../config/firebase';

const router = Router();

// POST signup - create new user
router.post('/signup', async (req, res) => {
  // Logic here (if needed, but frontend currently handles signup)
  res.status(501).json({ error: 'Signup via backend not implemented yet' });
});

// POST login - authenticate user
router.post('/login', async (req, res) => {
   // Logic here (if needed, but frontend currently handles login)
   res.status(501).json({ error: 'Login via backend not implemented yet' });
});

// GET all users - admin only
router.get('/', authMiddleware, roleMiddleware(['admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const listUsersResult = await adminAuth.listUsers();
    res.json(listUsersResult.users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE user - admin only
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    
    // Ensure id is a string (TypeScript fix)
    const userId = Array.isArray(id) ? id[0] : id;
    
    // Prevent admin from deleting themselves
    if (req.user && req.user.id === userId) {
      return res.status(400).json({ error: 'You cannot delete your own account' });
    }
    
    try {
      // Delete from Firebase Authentication
      await adminAuth.deleteUser(userId);
      console.log(`Successfully deleted user ${userId} from Firebase Auth`);
    } catch (authError: any) {
      // If user doesn't exist in Auth, we might still want to proceed if they exist in DB
      console.warn(`Warning: Could not delete user ${userId} from Firebase Auth:`, authError.message);
      if (authError.code !== 'auth/user-not-found') {
          return res.status(500).json({ error: `Failed to delete from Auth: ${authError.message}` });
      }
    }
    
    res.json({ message: 'User deleted from Authentication successfully' });
  } catch (error: any) {
    console.error('API Error deleting user:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
