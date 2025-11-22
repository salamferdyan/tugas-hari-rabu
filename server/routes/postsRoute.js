// backend/routes/posts.js
const express = require('express');
const router = express.Router();
const { Post } = require('../models');
const auth = require('../middleware/auth');

// GET all posts
router.get('/', auth, async (req, res) => {
    try {
        const posts = await Post.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(posts);
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET post by ID
router.get('/:id', auth, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);
        
        if (!post) {
            return res.status(404).json({ message: 'Post tidak ditemukan' });
        }
        
        res.json(post);
    } catch (error) {
        console.error('Error fetching post:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST create new post
router.post('/', auth, async (req, res) => {
    try {
        const { title, content, category, author } = req.body;

        // Validasi input
        if (!title || !content || !category || !author) {
            return res.status(400).json({ message: 'Semua field harus diisi' });
        }

        // Buat post baru
        const newPost = await Post.create({
            title,
            content,
            category,
            author
        });

        res.status(201).json(newPost);
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// PUT update post
router.put('/:id', auth, async (req, res) => {
    try {
        const { title, content, category, author } = req.body;

        // Validasi input
        if (!title || !content || !category || !author) {
            return res.status(400).json({ message: 'Semua field harus diisi' });
        }

        // Cari post
        const post = await Post.findByPk(req.params.id);
        
        if (!post) {
            return res.status(404).json({ message: 'Post tidak ditemukan' });
        }

        // Update post
        await post.update({
            title,
            content,
            category,
            author
        });

        res.json(post);
    } catch (error) {
        console.error('Error updating post:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// DELETE post
router.delete('/:id', auth, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);
        
        if (!post) {
            return res.status(404).json({ message: 'Post tidak ditemukan' });
        }

        await post.destroy();
        
        res.json({ message: 'Post berhasil dihapus' });
    } catch (error) {
        console.error('Error deleting post:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;