const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

// .env ගොනුවෙන් Secret Key එක ලබා ගැනීම (නොමැති නම් fallback එකක් භාවිත වේ)
const JWT_SECRET = process.env.JWT_SECRET || "THISUM_SUPER_SECRET_KEY_2026";

// 🚪 (API - 01) Register
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, enrolledSubject, grade } = req.body;

        // සියලුම දත්ත ලැබී ඇත්දැයි පරීක්ෂා කිරීම
        if (!fullName || !email || !password || !enrolledSubject || !grade) {
            return res.status(400).json({ error: "කරුණාකර සියලුම විස්තර ඇතුළත් කරන්න!" });
        }

        // මුරපදයේ ආරක්ෂාව පරීක්ෂා කිරීම (Validation)
        if (password.length < 6) {
            return res.status(400).json({ error: "මුරපදය සඳහා අවම වශයෙන් අක්ෂර 6ක්වත් තිබිය යුතුය!" });
        }

        // Password එක Hashing කිරීම
        const hashedPassword = await bcrypt.hash(password, 10);

        const newStudent = new Student({
            fullName,
            email: email.toLowerCase().trim(), // Email එක lowercase කර whitespace ඉවත් කිරීම
            password: hashedPassword,
            enrolledSubject,
            grade
        });

        await newStudent.save();
        res.status(201).json({ message: "Student registered successfully! දැන් ලොගින් විය හැක." });
    } catch (error) {
        // MongoDB Duplicate Key Error (Email එක කලින් ඇතුළත් කර ඇති විට)
        if (error.code === 11000) {
            return res.status(400).json({ error: "මෙම ඊමේල් ලිපිනය දැනටමත් පද්ධතියේ පවතී!" });
        }
        res.status(500).json({ error: "පද්ධතියේ දෝෂයක් පවතී! කරුණාකර පසුව උත්සාහ කරන්න." });
    }
});

// 🔑 (API - 02) Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "කරුණාකර විස්තර ඇතුළත් කරන්න!" });
        }

        // Email එකකින් Student කෙනෙකු සෙවීම
        const student = await Student.findOne({ email: email.toLowerCase().trim() });
        
        // ආරක්ෂක හේතූන් මත User සහ Password වැරදි වූ විට එකම පොදු දෝෂ පණිවිඩයක් පෙන්වීම වඩාත් සුදුසුය
        if (!student) {
            return res.status(400).json({ error: "ඊමේල් ලිපිනය හෝ මුරපදය වැරදියි!" });
        }

        // Password එක ගැලපේදැයි බැලීම
        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) {
            return res.status(400).json({ error: "ඊමේල් ලිපිනය හෝ මුරපදය වැරදියි!" });
        }

        // JWT Token එකක් නිර්මාණය කිරීම
        const token = jwt.sign({ id: student._id }, JWT_SECRET, { expiresIn: '1h' });
        
        res.json({ 
            token, 
            student: { 
                id: student._id,
                fullName: student.fullName, 
                email: student.email,
                grade: student.grade,
                enrolledSubject: student.enrolledSubject
            } 
        });
    } catch (error) {
        res.status(500).json({ error: "පද්ධතියේ දෝෂයක් පවතී!" });
    }
});

// 👤 (API - 03) Profile
router.get('/profile', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader) return res.status(401).json({ error: "පද්ධතියට ඇතුළු වීමට අවසර නැත! (No Token)" });

        // 'Bearer <token>' ආකාරයෙන් එන Header එකෙන් ටෝකන් එක පමණක් වෙන් කර ගැනීම
        const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

        // ටෝකන් එක පරික්ෂා කිරීම
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // මුරපදය රහිතව ශිෂ්‍යයාගේ තොරතුරු ලබා ගැනීම
        const student = await Student.findById(decoded.id).select('-password');
        
        if (!student) return res.status(404).json({ error: "ශිෂ්‍යයා සොයාගත නොහැකි විය!" });

        res.json(student);
    } catch (error) {
        res.status(401).json({ error: "වලංගු නොවන ටෝකනයකි (Invalid Token). කරුණාකර නැවත ලොග් වන්න." });
    }
});

module.exports = router;

// 💡 ටෙස්ට් කරන්න ලේසි වෙන්න මම කෙලින්ම Hardcoded Email/Password දැම්මා. 
// (පස්සේ කාලෙක මේක .env එකට දාන්න පුළුවන්)
const ADMIN_EMAIL = "admin@thisumedu.com";
const ADMIN_PASSWORD = "thisum1192"; 

router.post('/admin-login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
            return res.status(401).json({ error: "Invalid Admin Credentials!" });
        }

        // ඇඩ්මින් කෙනෙක් බව හඟවමින් Token එකක් සෑදීම (role: 'admin')
        const token = jwt.sign(
            { id: "ADMIN_PROD_ID", role: "admin" }, 
            JWT_SECRET, 
            { expiresIn: '1d' }
        );

        return res.status(200).json({ success: true, token });
    } catch (error) {
        res.status(500).json({ error: "Server error during admin login" });
    }
});