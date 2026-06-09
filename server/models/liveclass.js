const mongoose = require('mongoose');

const LiveClassSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    subject: { type: String, required: true },
    // 🚨 Professional විදිහට Grade එක Filter කරන්න මේක අනිවාර්යයි:
    grade: { 
        type: String, 
        required: true,
        enum: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11']
    },
    meetingUrl: { type: String },
    classDate: { type: String }, // උදා: "FRIDAY 22"
    classTime: { type: String }, // උදා: "03:00 PM - 06:30 PM"
    teacherName: { type: String },
    classType: { type: String, enum: ['live', 'recording'], default: 'live' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LiveClass', LiveClassSchema);