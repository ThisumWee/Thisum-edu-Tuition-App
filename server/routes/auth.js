const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

const JWT_SECRET = "THISUM_SUPER_SECRET_KEY_2026";

// 🚪 (API - 01) Register
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, enrolledSubject } = req.body;

        if (!fullName || !email || !password || !enrolledSubject) {
            return res.status(400).json({ error: "කරුණාකර සියලුම විස්තර ඇතුළත් කරන්න!" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newStudent = new Student({
            fullName,
            email,
            password: hashedPassword,
            enrolledSubject
        });

        await newStudent.save();
        res.status(201).json({ message: "Student registered successfully! දැන් ලොගින් විය හැක." });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: "මෙම ඊමේල් ලිපිනය දැනටමත් පද්ධතියේ පවතී!" });
        }
        res.status(500).json({ error: error.message });
    }
});

// 🔑 (API - 02) Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const student = await Student.findOne({ email });
        if (!student) return res.status(400).json({ error: "User not found!" });

        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid password!" });

        const token = jwt.sign({ id: student._id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, student: { fullName: student.fullName, email: student.email } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 👤 (API - 03) Profile
router.get('/profile', async (req, res) => {
    try {
        const token = req.headers['authorization'];
        if (!token) return res.status(401).json({ error: "No token, authorization denied" });

        const decoded = jwt.verify(token, JWT_SECRET);
        const student = await Student.findById(decoded.id).select('-password');
        res.json(student);
    } catch (error) {
        res.status(401).json({ error: "Token is not valid" });
    }
});

module.exports = router;