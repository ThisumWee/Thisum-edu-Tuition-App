const mongoose = require('mongoose');

const liveClassSchema = new mongoose.Schema({
    topic: String,
    meetingId: String,
    password: String,
    classDate: Date,
    subject: String,
    isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('LiveClass', liveClassSchema);