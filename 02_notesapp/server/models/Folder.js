const mongoose = require('mongoose');
const { Schema } = mongoose;

const FolderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  type: {
    type: String,
    enum: ['theory', 'lab', 'project', 'general'],
    default: 'general'
  },
  semester: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
  color: { type: String, default: '#f59e0b' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Folder', FolderSchema);