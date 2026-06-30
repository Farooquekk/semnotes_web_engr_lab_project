const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Note = require('../models/Note');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const noteValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('content').notEmpty().withMessage('Content is required'),
  body('type').optional().isIn(['Assignment','Test','Project','Exam','Lab','General']),
  body('tags').optional().isArray(),
];

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { search, type, folder, semester, archived, tag } = req.query;
    const query = { user: req.user.id };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    if (type) query.type = type;
    if (folder) query.folder = folder;
    if (semester) query.semester = semester;
    if (tag) query.tags = tag;
    query.archived = archived === 'true';

    const notes = await Note.find(query)
      .populate('folder', 'name color')
      .populate('semester', 'name number')
      .sort({ pinned: -1, updatedAt: -1 });

    res.json(notes);
  } catch (err) {
    console.error('GET /notes error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


router.get('/stats', async (req, res) => {
  try {
    // Convert string id to ObjectId - this was the main bug causing 0 results
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const [typeBreakdown, weeklyCount, totalNotes, totalWords] = await Promise.all([
      Note.aggregate([
        { $match: { user: userId, archived: false } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Note.aggregate([
        {
          $match: {
            user: userId,
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Note.countDocuments({ user: req.user.id, archived: false }),
      Note.aggregate([
        { $match: { user: userId, archived: false } },
        { $group: { _id: null, total: { $sum: '$wordCount' } } }
      ])
    ]);

    res.json({
      totalNotes,
      totalWords: totalWords[0]?.total || 0,
      typeBreakdown,
      weeklyCount
    });
  } catch (err) {
    console.error('GET /notes/stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', noteValidation, validate, async (req, res) => {
  try {
    const { title, content, type, semester, folder, tags } = req.body;
    const note = new Note({
      user: req.user.id, title, content, type,
      semester: semester || undefined,
      folder: folder || undefined,
      tags: tags || []
    });
    const saved = await note.save();
    await saved.populate('folder', 'name color');
    await saved.populate('semester', 'name number');
    res.status(201).json(saved);
  } catch (err) {
    console.error('POST /notes error:', err);
    res.status(500).json({ message: 'Could not save note' });
  }
});

router.post('/:id/duplicate', async (req, res) => {
  try {
    const original = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!original) return res.status(404).json({ message: 'Not found' });
    const dup = new Note({
      user: req.user.id,
      title: `${original.title} (copy)`,
      content: original.content,
      type: original.type,
      semester: original.semester,
      folder: original.folder,
      tags: original.tags
    });
    const saved = await dup.save();
    await saved.populate('folder', 'name color');
    await saved.populate('semester', 'name number');
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: 'Could not duplicate' });
  }
});

router.put('/:id', noteValidation, validate, async (req, res) => {
  try {
    const { title, content, type, semester, folder, tags } = req.body;
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      {
        title, content, type,
        semester: semester || undefined,
        folder: folder || undefined,
        tags: tags || [],
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    ).populate('folder', 'name color').populate('semester', 'name number');
    if (!note) return res.status(404).json({ message: 'Not found' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Could not update' });
  }
});

router.patch('/:id/pin', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: 'Not found' });
    note.pinned = !note.pinned;
    await note.save();
    res.json(note);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id/archive', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: 'Not found' });
    note.archived = !note.archived;
    await note.save();
    res.json(note);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/share', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: 'Not found' });
    if (!note.shareToken) {
      note.shareToken = crypto.randomBytes(20).toString('hex');
      await note.save();
    }
    res.json({ shareToken: note.shareToken });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id/share', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: 'Not found' });
    note.shareToken = null;
    await note.save();
    res.json({ message: 'Share link revoked' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/bulk', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0)
      return res.status(400).json({ message: 'No IDs provided' });
    await Note.deleteMany({ _id: { $in: ids }, user: req.user.id });
    res.json({ message: 'Deleted', count: ids.length });
  } catch {
    res.status(500).json({ message: 'Could not delete' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Could not delete' });
  }
});

module.exports = router;