const mongoose = require('mongoose');
const { Schema } = mongoose;

const SemesterSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  number: { type: Number, required: true },
  year: { type: String },
  active: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Semester', SemesterSchema);