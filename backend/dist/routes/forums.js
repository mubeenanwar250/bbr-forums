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
        userId: 'admin-1',
        authorName: 'Admin User',
        authorRole: 'admin',
        content: 'Great topic! I recently purchased a Ranger boat and it\'s been amazing for bass fishing.',
        createdAt: new Date().toISOString(),
        likesCount: 3,
        repliesCount: 0,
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
// GET all forums - role-based filtering
router.get('/', auth_1.authMiddleware, (req, res) => {
    try {
        const userId = req.query.userId;
        const userRole = req.query.userRole;
        let forums = inMemoryForums;
        // Apply role-based filtering using the updated function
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
                isLiked: req.user ? forumLikes.some(like => like.userId === req.user.id) : false,
                createdAt: forum.createdAt,
            };
        });
        res.json(forumsWithFullInfo);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// GET single forum
router.get('/:id', auth_1.authMiddleware, (req, res) => {
    try {
        const forum = inMemoryForums.find(f => f.id === req.params.id || f.slug === req.params.id);
        if (!forum) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        // Allow all authenticated users to access any forum (not just their own)
        // This promotes better community engagement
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
        if (!title || !description || !slug) {
            return res.status(400).json({ error: 'Title, description, and slug are required' });
        }
        // Find forum by ID
        const forumIndex = inMemoryForums.findIndex(f => f.id === forumId);
        if (forumIndex === -1) {
            return res.status(404).json({ error: 'Forum not found' });
        }
        const forum = inMemoryForums[forumIndex];
        // Check permissions: admin can edit any, others can only edit their own
        if (req.user.role !== 'admin' && forum.createdBy !== req.user.id) {
            return res.status(403).json({ error: 'You can only edit your own forums' });
        }
        // If slug is changing, check if new slug already exists
        if (slug !== forum.slug) {
            const existingForum = inMemoryForums.find(f => f.slug === slug && f.id !== forumId);
            if (existingForum) {
                return res.status(400).json({ error: 'Forum with this slug already exists' });
            }
        }
        const updatedForum = {
            ...forum,
            title,
            description,
            slug,
            updatedAt: new Date().toISOString(),
        };
        inMemoryForums[forumIndex] = updatedForum;
        res.json(updatedForum);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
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
exports.default = router;
