const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
    title: { type: String, required: true },       // උදා: "නව නිබන්ධනය ඇතුළත් කලා"
    message: { type: String, required: true },     // උදා: "Hardware tute එක දමා ඇත..."
    targetGrade: { type: String, required: true }, // "Grade 11", "Grade 6" හෝ සියලුම අයට නම් "All"
    createdAt: { type: Date, default: Date.now }   // දාපු වෙලාව
});

module.exports = mongoose.model('Notification', NotificationSchema);