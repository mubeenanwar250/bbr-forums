import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/config/firebaseAdmin';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Delete the user from Firebase Authentication
    await adminAuth.deleteUser(id);
    console.log(`[API] Successfully deleted user ${id} from Firebase Auth`);

    return NextResponse.json({ message: 'User deleted from Authentication successfully' });
  } catch (error: any) {
    console.error('[API] Error deleting user from Auth:', error);

    if (error.code === 'auth/user-not-found') {
      // User doesn't exist in Auth — that's okay, proceed with RTDB cleanup on the client side
      return NextResponse.json({ message: 'User not found in Auth (may already be deleted)' }, { status: 200 });
    }

    // Check for credential-related errors
    if (error.message?.includes('credential') || error.message?.includes('Could not load the default credentials')) {
      return NextResponse.json(
        { 
          error: 'Firebase Admin credentials not configured. Please set up service account credentials to enable user deletion.',
          details: 'See env.example for setup instructions'
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to delete user' },
      { status: 500 }
    );
  }
}
