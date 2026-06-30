const express = require('express');
const router = express.Router();

// Import the Note model directly
const Note = require('../models/Note');

router.get('/:token', async (req, res) => {
  try {
    const note = await Note.findOne({ shareToken: req.params.token })
      .populate('folder', 'name color')
      .populate('semester', 'name number')
      .populate('user', 'name');
      
    if (!note) return res.status(404).json({ message: 'Note not found or link revoked' });
    
    const { _id, title, content, type, tags, folder, semester, user, wordCount, createdAt, updatedAt } = note;
    res.json({ _id, title, content, type, tags, folder, semester, author: user?.name, wordCount, createdAt, updatedAt });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;