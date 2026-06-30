const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

// Import  Mongoose models directly
const Folder = require('../models/Folder');
const Note = require('../models/Note');

// Import  custom middleware
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

// Apply auth middleware globally to all routes in this file
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const query = { user: req.user.id };
    if (req.query.semester) query.semester = req.query.semester;
    
    const folders = await Folder.find(query)
      .populate('semester', 'name number')
      .sort({ createdAt: -1 });
      
    res.json(folders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/',
  body('name').trim().notEmpty().withMessage('Folder name is required'),
  body('semester').notEmpty().withMessage('Semester is required'),
  body('type').optional().isIn(['theory', 'lab', 'project', 'general']).withMessage('Invalid type'),
  validate,
  async (req, res) => {
    try {
      const folder = new Folder({ ...req.body, user: req.user.id });
      const saved = await folder.save();
      await saved.populate('semester', 'name number');
      res.status(201).json(saved);
    } catch (error) {
      res.status(500).json({ message: 'Could not create folder' });
    }
  }
);

router.put('/:id',
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  validate,
  async (req, res) => {
    try {
      const folder = await Folder.findOneAndUpdate(
        { _id: req.params.id, user: req.user.id },
        req.body,
        { new: true }
      );
      if (!folder) return res.status(404).json({ message: 'Not found' });
      res.json(folder);
    } catch (error) {
      res.status(500).json({ message: 'Could not update' });
    }
  }
);

router.delete('/:id', async (req, res) => {
  try {
    await Folder.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    await Note.updateMany({ folder: req.params.id }, { $unset: { folder: 1 } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Could not delete' });
  }
});

module.exports = router;