const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    enrolledSubject: { type: String, required: true }, // ඔයාගේ අන්තිම API එකේ 'grade' කියලා තිබුණේ මේකටම වෙන්න ඇති
    registeredAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', StudentSchema);