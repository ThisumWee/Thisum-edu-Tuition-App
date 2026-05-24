const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Student = require('../models/Student'); 
// සටහන: ඔයාගේ කේතයේ 'Lesson' කියලා Model එකක් තිබ්බේ නැති නිසා, LiveClass එකට අදාළව මම මේක හැදුවා.
const LiveClass = require('../models/LiveClass'); 

const JWT_SECRET = "THISUM_SUPER_SECRET_KEY_2026";

router.get('/dashboard-content', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // 'Bearer TOKEN_HERE' ආකෘතියෙන් ආවොත්

        if (!token) return res.status(401).json({ error: "Access Denied!" });

        const verifiedStudent = jwt.verify(token, JWT_SECRET);
        
        const student = await Student.findById(verifiedStudent.id);
        if (!student) return res.status(404).json({ error: "Student not found!" });

        // ළමයා තෝරලා තියෙන විෂයට (enrolledSubject) අදාළ පන්ති විතරක් filter කරගන්නවා
        const content = await LiveClass.find({ subject: student.enrolledSubject }); 

        res.status(200).json({
            studentName: student.fullName,
            studentSubject: student.enrolledSubject,
            classes: content
        });

    } catch (error) {
        res.status(500).json({ error: "සර්වර් දෝෂයකි" });
    }
});

module.exports = router;