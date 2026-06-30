const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Semester = require('../models/Semester');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const semesters = await Semester.find({ user: req.user.id }).sort({ number: 1 });
    res.json(semesters);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/',
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('number').isInt({ min: 1, max: 12 }).withMessage('Semester number must be 1-12'),
  validate,
  async (req, res) => {
    try {
      const semester = new Semester({ ...req.body, user: req.user.id });
      const saved = await semester.save();
      res.status(201).json(saved);
    } catch {
      res.status(500).json({ message: 'Could not create' });
    }
  }
);

router.put('/:id',
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  validate,
  async (req, res) => {
    try {
      const semester = await Semester.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
      if (!semester) return res.status(404).json({ message: 'Not found' });
      res.json(semester);
    } catch {
      res.status(500).json({ message: 'Could not update' });
    }
  }
);

router.delete('/:id', async (req, res) => {
  try {
    await Semester.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ message: 'Could not delete' });
  }
});

module.exports = router;
