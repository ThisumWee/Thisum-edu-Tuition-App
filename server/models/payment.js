const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    studentId: String,
    studentName: String,
    month: String,
    slipPath: String,
    status: { type: String, default: 'Pending' }, // Pending, Approved, Rejected
    uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payment', paymentSchema);