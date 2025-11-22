// backend/routes/items.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth'); // Middleware untuk autentikasi

// Simulasi database (gunakan database sebenarnya di production)
let items = [
    
];

let nextId = 4;

// GET all items
router.get('/', auth, (req, res) => {
    try {
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET item by ID
router.get('/:id', auth, (req, res) => {
    try {
        const item = items.find(i => i.id === parseInt(req.params.id));
        if (!item) {
            return res.status(404).json({ message: 'Item tidak ditemukan' });
        }
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST create new item
router.post('/', auth, (req, res) => {
    try {
        const { name, category } = req.body;

        if (!name || !category) {
            return res.status(400).json({ message: 'Nama dan kategori harus diisi' });
        }

        const newItem = {
            id: nextId++,
            name,
            category
        };

        items.push(newItem);
        res.status(201).json(newItem);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT update item
router.put('/:id', auth, (req, res) => {
    try {
        const { name, category } = req.body;
        const itemIndex = items.findIndex(i => i.id === parseInt(req.params.id));

        if (itemIndex === -1) {
            return res.status(404).json({ message: 'Item tidak ditemukan' });
        }

        if (!name || !category) {
            return res.status(400).json({ message: 'Nama dan kategori harus diisi' });
        }

        items[itemIndex] = {
            ...items[itemIndex],
            name,
            category
        };

        res.json(items[itemIndex]);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE item
router.delete('/:id', auth, (req, res) => {
    try {
        const itemIndex = items.findIndex(i => i.id === parseInt(req.params.id));

        if (itemIndex === -1) {
            return res.status(404).json({ message: 'Item tidak ditemukan' });
        }

        items.splice(itemIndex, 1);
        res.json({ message: 'Item berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;