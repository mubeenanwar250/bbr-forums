"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
let inMemoryForums = [
    {
        id: 'bass-boats-1',
        title: 'Bass Boats',
        description: 'Discussion about bass fishing boats, equipment, and techniques',
        slug: 'bass-boats',
        createdBy: 'owner-1',
        authorName: 'Owner User',
        authorRole: 'owner',
        createdAt: new Date().toISOString(),
        likesCount: 12,
        commentsCount: 8,
    },
    {
        id: 'fishing-rentals-1',
        title: 'Boat Rentals & Charters',
        description: 'Share experiences with fishing boat rentals and charter services',
        slug: 'boat-rentals',
        createdBy: 'renter-1',
        authorName: 'Renter User',
        authorRole: 'renter',
        createdAt: new Date().toISOString(),
        likesCount: 6,
        commentsCount: 3,
    },
    {
        id: 'fishing-announcements-1',
        title: 'Fishing Events & Tournaments',
        description: 'Official fishing tournaments, events, and community announcements',
        slug: 'fishing-events',
        createdBy: 'admin-1',
        authorName: 'Admin User',
        authorRole: 'admin',
        createdAt: new Date().toISOString(),
        likesCount: 15,
        commentsCount: 7,
    },
    {
        id: 'boat-maintenance-1',
        title: 'Boat Maintenance & Repair',
        description: 'Tips and tricks for maintaining and repairing fishing boats',
        slug: 'boat-maintenance',
        createdBy: 'owner-1',
        authorName: 'Owner User',
        authorRole: 'owner',
        createdAt: new Date().toISOString(),
        likesCount: 9,
        commentsCount: 5,
    },
    {
        id: 'fishing-gear-1',
        title: 'Fishing Equipment & Gear',
        description: 'Discuss fishing rods, reels, tackle, and other equipment',
        slug: 'fishing-gear',
        createdBy: 'renter-1',
        authorName: 'Renter User',
        authorRole: 'renter',
        createdAt: new Date().toISOString(),
        likesCount: 11,
        commentsCount: 6,
    },
];
let inMemoryComments = [
    {
        id: 'comment-1',
        forumId: 'bass-boats-1',
<<<<<<< HEAD
        userId: 'owner-1',
        authorName: 'Owner User',
        authorRole: 'owner',
        content: 'Just got my new bass boat! Looking forward to sharing tips and tricks with everyone here.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        likesCount: 3,
        repliesCount: 1,
        replies: [
            {
                id: 'reply-1',
                commentId: 'comment-1',
                forumId: 'bass-boats-1',
                userId: 'renter-1',
                authorName: 'Renter User',
                authorRole: 'renter',
                content: 'Congratulations on the new boat! What model did you get?',
                createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
                likesCount: 1
            }
        ]
=======
        userId: 'admin-1',
        authorName: 'Admin User',
        authorRole: 'admin',
        content: 'Great topic! I recently purchased a Ranger boat and it\'s been amazing for bass fishing.',
        createdAt: new Date().toISOString(),
        likesCount: 3,
        repliesCount: 0,
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
    },
    {
        id: 'comment-2',
        forumId: 'fishing-rentals-1',
        userId: 'owner-1',
        authorName: 'Owner User',
        authorRole: 'owner',
        content: 'Anyone have experience with pontoon boat rentals for lake fishing?',
        createdAt: new Date().toISOString(),
        likesCount: 2,
        repliesCount: 0,
    },
    {
        id: 'comment-3',
        forumId: 'boat-maintenance-1',
        userId: 'renter-1',
        authorName: 'Renter User',
        authorRole: 'renter',
        content: 'What\'s the best engine maintenance schedule for fishing boats?',
        createdAt: new Date().toISOString(),
        likesCount: 1,
        repliesCount: 0,
    },
];
<<<<<<< HEAD
let inMemoryReplies = [
    {
        id: 'reply-1',
        commentId: 'comment-1',
        forumId: 'bass-boats-1',
        userId: 'renter-1',
        authorName: 'Renter User',
        authorRole: 'renter',
        content: 'Congratulations on the new boat! What model did you get?',
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        likesCount: 1
    }
];
=======
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
let inMemoryLikes = [
    {
        id: 'like-1',
        forumId: 'bass-boats-1',
        userId: 'admin-1',
        createdAt: new Date().toISOString(),
    },
    {
        id: 'like-2',
        forumId: 'fishing-rentals-1',
        userId: 'owner-1',
        createdAt: new Date().toISOString(),
    },
    {
        id: 'like-3',
        forumId: 'boat-maintenance-1',
        userId: 'renter-1',
        createdAt: new Date().toISOString(),
    },
];
// Helper function to filter forums based on user role
const filterForumsByRole = (forums, user) => {
    if (!user)
        return forums;
    if (user.role === 'admin') {
        return forums; // Admin sees all forums
    }
    // Owner and Renter can see all forums (not just their own)
    // This allows better community engagement
    return forums;
};
<<<<<<< HEAD
// GET all forums - public access for Q&A platform
router.get('/', (req, res) => {
=======
// GET all forums - role-based filtering
router.get('/', auth_1.authMiddleware, (req, res) => {
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
    try {
        const userId = req.query.userId;
        const userRole = req.query.userRole;
        let forums = inMemoryForums;
<<<<<<< HEAD
=======
        // Apply role-based filtering using the updated function
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
        const user = userId && userRole ? { id: userId, role: userRole } : req.user;
        forums = filterForumsByRole(forums, user);
        // Add creator info and interaction data for display
        const forumsWithFullInfo = forums.map(forum => {
            const forumLikes = inMemoryLikes.filter(like => like.forumId === forum.id);
            const forumComments = inMemoryComments.filter(comment => comment.forumId === forum.id);
            return {
                ...forum,
                name: forum.title, // Add name for backward compatibility
                authorName: forum.authorName,
                authorRole: forum.authorRole,
                likesCount: forumLikes.length,
                commentsCount: forumComments.length,
<<<<<<< HEAD
                isLiked: req.user?.id ? forumLikes.some(like => like.userId === req.user.id) : false,
=======
                isLiked: req.user ? forumLikes.some(like => like.userId === req.user.id) : false,
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
                createdAt: forum.createdAt,
            };
        });
        res.json(forumsWithFullInfo);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
<<<<<<< HEAD
// GET single forum - public access for Q&A platform
router.get('/:id', (req, res) => {
=======
// GET single forum
router.get('/:id', auth_1.authMiddleware, (req, res) => {
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
    try {
        const forum = inMemoryForums.find(f => f.id === req.params.id || f.slug === req.params.id);
        if (!forum) {
            return res.status(404).json({ error: 'Forum not found' });
        }
<<<<<<< HEAD
        // Allow everyone to access any forum for public Q&A discussions
        // This promotes better community engagement about fishing and boats
=======
        // Allow all authenticated users to access any forum (not just their own)
        // This promotes better community engagement
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
        res.json(forum);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// POST create forum
router.post('/', auth_1.authMiddleware, (req, res) => {
    try {
        const { title, description, slug } = req.body;
        if (!title || !description || !slug) {
            return res.status(400).json({ error: 'Title, description, and slug are required' });
        }
        // Check if slug already exists
        const existingForum = inMemoryForums.find(f => f.slug === slug);
        if (existingForum) {
            return res.status(400).json({ error: 'Forum with this slug already exists' });
        }
        const forumData = {
            id: `${slug}-${Date.now()}`,
            title,
            description,
            slug,
            createdBy: req.user.id,
            authorName: req.user.name,
            authorRole: req.user.role,
            createdAt: new Date().toISOString(),
            likesCount: 0,
            commentsCount: 0,
        };
        // Add to beginning of array (newest first)
        inMemoryForums.unshift(forumData);
        res.json(forumData);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// PUT update forum
router.put('/:id', auth_1.authMiddleware, (req, res) => {
    try {
        const { title, description, slug } = req.body;
        const forumId = req.params.id;
<<<<<<< HEAD
        if (!title && !description && !slug) {
            return res.status(400).json({ error: 'At least one forum field is required' });
        }
        if (title !== undefined && !title) {
            return res.status(400).json({ error: 'Title cannot be empty' });
        }
        if (description !== undefined && !description) {
            return res.status(400).json({ error: 'Description cannot be empty' });
        }
        if (slug !== undefined && !slug) {
            return res.status(400).json({ error: 'Slug cannot be empty' });
        }
        // Find forum by ID or slug
        const forumIndex = inMemoryForums.findIndex(f => f.id === forumId || f.slug === forumId);
=======
        if (!title || !description || !slug) {
            return res.status(400).json({ error: 'Title, description, and slug are required' });
        }
        // Find forum by ID
        const forumIndex = inMemoryForums.findIndex(f => f.id === forumId);
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
        if (forumIndex === -1) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        const forum = inMemoryForums[forumIndex];
        // Check permissions: admin can edit any, others can only edit their own
        if (req.user.role !== 'admin' && forum.createdBy !== req.user.id) {
            return res.status(403).json({ error: 'You can only edit your own forums' });
        }
        // If slug is changing, check if new slug already exists
<<<<<<< HEAD
        if (slug && slug !== forum.slug) {
            const existingForum = inMemoryForums.find(f => f.slug === slug && f.id !== forum.id);
=======
        if (slug !== forum.slug) {
            const existingForum = inMemoryForums.find(f => f.slug === slug && f.id !== forumId);
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
            if (existingForum) {
                return res.status(400).json({ error: 'Forum with this slug already exists' });
            }
        }
        const updatedForum = {
            ...forum,
<<<<<<< HEAD
            ...(title !== undefined ? { title } : {}),
            ...(description !== undefined ? { description } : {}),
            ...(slug !== undefined ? { slug } : {}),
=======
            title,
            description,
            slug,
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
            updatedAt: new Date().toISOString(),
        };
        inMemoryForums[forumIndex] = updatedForum;
        res.json(updatedForum);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
<<<<<<< HEAD
// Middleware to log all requests
router.use((req, res, next) => {
    console.log('=== REQUEST LOG ===');
    console.log('Method:', req.method);
    console.log('URL:', req.url);
    console.log('Original URL:', req.originalUrl);
    console.log('Path:', req.path);
    console.log('Params:', req.params);
    console.log('Query:', req.query);
    console.log('Headers:', req.headers);
    console.log('==================');
    if (req.method === 'DELETE') {
        console.log('DELETE request received:', {
            method: req.method,
            url: req.url,
            originalUrl: req.originalUrl,
            path: req.path,
            params: req.params
        });
    }
    next();
});
// Test route to verify DELETE endpoint is working
router.delete('/comments/test', (req, res) => {
    console.log('Test DELETE route hit');
    res.json({ message: 'Test DELETE route working' });
});
// DELETE comment (must come before DELETE /:id to avoid route conflicts)
router.delete('/comments/:commentId', (req, res) => {
    try {
        // Get the full commentId from URL parameter
        const commentId = req.params.commentId;
        console.log('DELETE comment request received (no auth):', { commentId });
        console.log('All comment IDs in memory:', inMemoryComments.map(c => c.id));
        // Temporarily allow deletion without auth for testing
        const userId = 'test-user';
        const userRole = 'admin';
        // Find comment by ID (exact match)
        const commentIndex = inMemoryComments.findIndex(c => c.id === commentId);
        if (commentIndex === -1) {
            console.log('Comment not found:', commentId);
            return res.status(404).json({ error: 'Comment not found' });
        }
        const comment = inMemoryComments[commentIndex];
        console.log('Found comment:', { id: comment.id, userId: comment.userId });
        // Check permissions: admin can delete any comment
        if (userRole !== 'admin') {
            console.log('Permission denied: Only admins can delete comments');
            return res.status(403).json({ error: 'Only admins can delete comments' });
        }
        // Remove comment
        inMemoryComments.splice(commentIndex, 1);
        console.log(`Comment ${commentId} deleted by user ${userId} (${userRole})`);
        res.json({ message: 'Comment deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting comment:', error);
        res.status(500).json({ error: 'Failed to delete comment' });
    }
});
=======
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
// DELETE forum
router.delete('/:id', auth_1.authMiddleware, (req, res) => {
    try {
        const forumIndex = inMemoryForums.findIndex(f => f.id === req.params.id);
        if (forumIndex === -1) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        const forum = inMemoryForums[forumIndex];
        // Check ownership or admin rights
        if (req.user.role !== 'admin' && forum.createdBy !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        // Remove forum
        inMemoryForums.splice(forumIndex, 1);
        // Remove associated likes and comments
        inMemoryLikes = inMemoryLikes.filter(like => like.forumId !== req.params.id);
        inMemoryComments = inMemoryComments.filter(comment => comment.forumId !== req.params.id);
        res.json({ message: 'Forum deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// POST like/unlike forum
router.post('/:id/like', auth_1.authMiddleware, (req, res) => {
    try {
        const forumIdentifier = req.params.id;
        const userId = req.user.id;
        // Find forum by ID or slug
        const forum = inMemoryForums.find(f => f.id === forumIdentifier || f.slug === forumIdentifier);
        if (!forum) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        // Check if user already liked this forum
        const existingLike = inMemoryLikes.find(like => like.forumId === forum.id && like.userId === userId);
        if (existingLike) {
            // Unlike: remove the like
            inMemoryLikes = inMemoryLikes.filter(like => !(like.forumId === forum.id && like.userId === userId));
            res.json({ isLiked: false, likesCount: inMemoryLikes.filter(like => like.forumId === forum.id).length });
        }
        else {
            // Like: add new like
            const newLike = {
                id: `like-${Date.now()}`,
                forumId: forum.id, // Use the actual forum ID
                userId,
                createdAt: new Date().toISOString(),
            };
            inMemoryLikes.push(newLike);
            res.json({ isLiked: true, likesCount: inMemoryLikes.filter(like => like.forumId === forum.id).length });
        }
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
<<<<<<< HEAD
// GET comments for a forum - PUBLIC ACCESS
router.get('/:id/comments', (req, res) => {
    try {
        const forumIdentifier = req.params.id;
        console.log('Fetching comments for forum:', forumIdentifier);
        // Only match if there's no additional path parameters
        if (req.params[0] && Object.keys(req.params).length > 1) {
            return res.status(404).json({ error: 'Not found' });
        }
        const forum = inMemoryForums.find(f => f.id === forumIdentifier || f.slug === forumIdentifier);
        if (!forum) {
            console.log('Forum not found:', forumIdentifier);
            return res.status(404).json({ error: 'Forum not found' });
        }
        console.log('Found forum:', forum.id, forum.title);
        // Comments should be visible to everyone (no authentication required)
        // This makes it a public Q&A platform for fishing discussions
        const comments = inMemoryComments.filter(comment => comment.forumId === forum.id);
        console.log('Found comments:', comments.length, 'for forum:', forum.id);
        // Add like info for each comment (only if user is authenticated)
        const commentsWithLikes = comments.map(comment => {
            const commentLikes = inMemoryLikes.filter(like => like.commentId === comment.id);
            const commentReplies = inMemoryReplies.filter(reply => reply.commentId === comment.id)
                .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            return {
                ...comment,
                replies: commentReplies,
                isLiked: req.user?.id ? commentLikes.some(like => like.userId === req.user.id) : false,
            };
        });
        console.log('Returning comments with likes:', commentsWithLikes.length);
        res.json(commentsWithLikes);
    }
    catch (error) {
        console.error('Error fetching comments:', error);
=======
// GET comments for a forum
router.get('/:id/comments', auth_1.authMiddleware, (req, res) => {
    try {
        const forumIdentifier = req.params.id;
        const forum = inMemoryForums.find(f => f.id === forumIdentifier || f.slug === forumIdentifier);
        if (!forum) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        // Check forum access permissions
        if (req.user.role !== 'admin' && forum.createdBy !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        const comments = inMemoryComments.filter(comment => comment.forumId === forum.id);
        // Add like info for each comment
        const commentsWithLikes = comments.map(comment => {
            const commentLikes = inMemoryLikes.filter(like => like.commentId === comment.id);
            return {
                ...comment,
                isLiked: req.user ? commentLikes.some(like => like.userId === req.user.id) : false,
            };
        });
        res.json(commentsWithLikes);
    }
    catch (error) {
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
        res.status(500).json({ error: error.message });
    }
});
// POST comment on forum
router.post('/:id/comments', auth_1.authMiddleware, (req, res) => {
    try {
        const { content } = req.body;
        const forumIdentifier = req.params.id;
        if (!content || content.trim().length === 0) {
            return res.status(400).json({ error: 'Comment content is required' });
        }
        // Check if forum exists (by ID or slug)
        const forum = inMemoryForums.find(f => f.id === forumIdentifier || f.slug === forumIdentifier);
        if (!forum) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        const commentData = {
            id: `comment-${Date.now()}`,
            forumId: forum.id, // Use the actual forum ID
            userId: req.user.id,
            authorName: req.user.name,
            authorRole: req.user.role,
            content: content.trim(),
            createdAt: new Date().toISOString(),
            likesCount: 0,
            repliesCount: 0,
        };
        inMemoryComments.push(commentData);
        res.json(commentData);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
<<<<<<< HEAD
// POST reply to comment
router.post('/:id/comments/:commentId/replies', auth_1.authMiddleware, (req, res) => {
    try {
        const { content } = req.body;
        const forumIdentifier = req.params.id;
        const commentId = Array.isArray(req.params.commentId) ? req.params.commentId[0] : req.params.commentId;
        if (!content || content.trim().length === 0) {
            return res.status(400).json({ error: 'Reply content is required' });
        }
        // Check if forum exists (by ID or slug)
        const forum = inMemoryForums.find(f => f.id === forumIdentifier || f.slug === forumIdentifier);
        if (!forum) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        // Check if comment exists
        const comment = inMemoryComments.find(c => c.id === commentId && c.forumId === forum.id);
        if (!comment) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        const replyData = {
            id: `reply-${Date.now()}`,
            commentId: commentId,
            forumId: forum.id,
            userId: req.user.id,
            authorName: req.user.name,
            authorRole: req.user.role,
            content: content.trim(),
            createdAt: new Date().toISOString(),
            likesCount: 0,
        };
        inMemoryReplies.push(replyData);
        // Update comment's replies count
        comment.repliesCount = (comment.repliesCount || 0) + 1;
        res.json(replyData);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
=======
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
exports.default = router;
