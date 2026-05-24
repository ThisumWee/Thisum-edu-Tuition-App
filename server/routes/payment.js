const express = require('express');
const router = express.Router();
const multer = require('multer');
const Payment = require('../models/Payment');

// Multer Setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); 
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname); 
    }
});
const upload = multer({ storage: storage });

// 💳 (API - 04) Payment Upload
router.post('/upload', upload.single('slip'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'කරුණාකර Slip එකේ ඡායාරූපයක් ඇතුළත් කරන්න.' });
        }

        const { studentId, studentName, month } = req.body;
        const newPayment = new Payment({
            studentId,
            studentName,
            month,
            slipPath: req.file.path 
        });

        await newPayment.save();
        res.status(201).json({ message: 'Slip එක සාර්ථකව ලැබුණා! Admin අනුමත කරන තෙක් රැඳී සිටින්න.' });
    } catch (error) {
        res.status(500).json({ error: 'සර්වර් එකේ දෝෂයක් පවතී.' });
    }
});

module.exports = router;