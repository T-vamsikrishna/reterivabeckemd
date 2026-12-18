const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const { uploadImage, getImageUrl } = require('../middleware/cloudinary');
const auth = require('../middleware/auth');
const Item = require('../models/Item');

// Get all items
router.get('/', async (req, res) => {
  try {
    const items = await Item.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single item
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('user', 'name email');
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's items
router.get('/user/my-items', auth, async (req, res) => {
  try {
    const items = await Item.find({ user: req.user.id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post a new item with validation
router.post('/', auth, uploadImage, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('itemType').isIn(['Lost', 'Found']).withMessage('Item type must be Lost or Found'),
  body('userContact').trim().notEmpty().withMessage('Contact is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  try {
    const newItem = new Item({
      ...req.body,
      user: req.user.id,
      imageUrl: getImageUrl(req, req.file)
    });
    await newItem.save();
    await newItem.populate('user', 'name email');
    res.status(201).json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update an item
router.put('/:id', auth, uploadImage, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    if (item.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updateData = { ...req.body };
    if (req.file) {
      updateData.imageUrl = getImageUrl(req, req.file);
    }

    const updatedItem = await Item.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('user', 'name email');
    res.json(updatedItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete an item
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    if (item.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;