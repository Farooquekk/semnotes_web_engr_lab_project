const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  content: { type: String, required: true },
  type: {
    type: String,
    enum: ['Assignment', 'Test', 'Project', 'Exam', 'Lab', 'General'],
    default: 'General'
  },
  semester: { type: mongoose.Schema.Types.ObjectId, ref: 'Semester' },
  folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder' },
  tags: [{ type: String, trim: true, maxlength: 30 }],
  pinned: { type: Boolean, default: false },
  archived: { type: Boolean, default: false },
  shareToken: { type: String, default: null },
  wordCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

NoteSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  // Strip ALL html tags, decode entities, collapse whitespace
  const text = this.content
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
  this.wordCount = text.length > 0 ? text.split(' ').filter(w => w.length > 0).length : 0;
  next();
});

// Also run on findOneAndUpdate
NoteSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.content) {
    const text = update.content
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    update.wordCount = text.length > 0 ? text.split(' ').filter(w => w.length > 0).length : 0;
    update.updatedAt = Date.now();
  }
  next();
});

module.exports = mongoose.model('Note', NoteSchema);