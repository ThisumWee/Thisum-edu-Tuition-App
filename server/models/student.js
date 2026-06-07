const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    enrolledSubject: { type: String, required: true },
    grade: { 
        type: String, 
        required: true,
        enum: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11'] 
    },
    registeredAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', StudentSchema);