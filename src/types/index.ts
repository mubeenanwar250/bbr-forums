export type UserRole = 'admin' | 'owner' | 'renter';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface Forum {
  id: string;
  title: string;
  name?: string; // For backward compatibility
  description: string;
  slug: string;
  createdBy: string;
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
  updatedAt?: string;
  creatorName?: string;
  categoryCount?: number;
  likesCount: number;
  commentsCount: number;
  repliesCount: number;
  isLiked?: boolean; // For current user
}

export interface Comment {
  id: string;
  forumId: string;
  userId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
  likesCount: number;
  repliesCount: number;
  isLiked?: boolean; // For current user
}

export interface Reply {
  id: string;
  commentId: string;
  forumId: string;
  userId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
  likesCount: number;
  isLiked?: boolean; // For current user
}

export interface Like {
  id: string;
  forumId?: string;
  commentId?: string;
  replyId?: string;
  userId: string;
  createdAt: string;
}

export interface Permission {
  canViewAllForums: boolean;
  canCreateForum: boolean;
  canEditForum: boolean;
  canDeleteForum: boolean;
  canDeleteReply: boolean;
  canModerateDiscussions: boolean;
}

export const getPermissions = (role: UserRole): Permission => ({
  admin: {
    canViewAllForums: true,
    canCreateForum: true,
    canEditForum: true,
    canDeleteForum: true,
    canDeleteReply: true,
    canModerateDiscussions: true,
  },
  owner: {
    canViewAllForums: false,
    canCreateForum: true,
    canEditForum: true,
    canDeleteForum: true,
    canDeleteReply: false,
    canModerateDiscussions: false,
  },
  renter: {
    canViewAllForums: false,
    canCreateForum: true,
    canEditForum: true,
    canDeleteForum: true,
    canDeleteReply: false,
    canModerateDiscussions: false,
  },
}[role]);
