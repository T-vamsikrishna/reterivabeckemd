const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Favorite = require('../models/Favorite');
const Item = require('../models/Item');

// Get user's favorites
router.get('/', auth, async (req, res) => {
    try {
        const favorites = await Favorite.find({ user: req.user.id })
            .populate('item')
            .sort({ createdAt: -1 });

        const items = favorites.map(fav => fav.item);
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add to favorites
router.post('/:itemId', auth, async (req, res) => {
    try {
        const item = await Item.findById(req.params.itemId);
        if (!item) return res.status(404).json({ error: 'Item not found' });

        const favorite = new Favorite({
            user: req.user.id,
            item: req.params.itemId
        });

        await favorite.save();
        await favorite.populate('item');

        res.status(201).json(favorite.item);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Already favorited' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Remove from favorites
router.delete('/:itemId', auth, async (req, res) => {
    try {
        const result = await Favorite.findOneAndDelete({
            user: req.user.id,
            item: req.params.itemId
        });

        if (!result) {
            return res.status(404).json({ error: 'Favorite not found' });
        }

        res.json({ message: 'Removed from favorites' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
