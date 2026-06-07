const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Student = require('../models/Student'); 
const LiveClass = require('../models/LiveClass'); 

const JWT_SECRET = process.env.JWT_SECRET || "THISUM_SUPER_SECRET_KEY_2026";

router.get('/dashboard-content', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        
        // 1. Header එකක් ඇත්තටම ඇවිත් තියෙනවාදැයි ස්ථිරවම පරික්ෂා කිරීම
        if (!authHeader) {
            return res.status(401).json({ error: "Access Denied! No Authorization Header found." });
        }

        // 2. 'Bearer TOKEN' ආකෘතියෙන් ආවොත් ටෝකන් එක වෙන් කර ගැනීම
        const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

        if (!token || token === 'null' || token === 'undefined') {
            return res.status(401).json({ error: "Access Denied! Invalid Token Format." });
        }

        // 3. Token එක Verify කිරීම
        const verifiedStudent = jwt.verify(token, JWT_SECRET);
        
        // 4. ශිෂ්‍යයාගේ තොරතුරු ලබා ගැනීම
        const student = await Student.findById(verifiedStudent.id);
        if (!student) {
            return res.status(404).json({ error: "Student not found!" });
        }

        // 5. 💡 ශිෂ්‍යයාගේ විෂය (enrolledSubject) සහ පන්තිය (grade) දෙකම ගැලපෙන පන්ති විතරක් filter කිරීම
        // (මඟින් ළමයාට අදාළ නිවැරදිම පන්ති පමණක් පෙන්වයි)
        const content = await LiveClass.find({ 
            subject: student.enrolledSubject,
            grade: student.grade 
        }); 

        // 6. Frontend එකට දත්ත යැවීම
        res.status(200).json({
            studentName: student.fullName,
            studentSubject: student.enrolledSubject,
            studentGrade: student.grade, // 👈 මේකත් Frontend එකට යැවිය හැක
            classes: content
        });

    } catch (error) {
        // 🚨 ඇත්තම ලෙඩේ බලාගන්න සර්වර් Terminal එකේ මේක පෙන්වන්න සලස්වන්න
        console.error("🚨 Dashboard content error:", error.message);
        
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ error: "ටෝකනය වලංගු නැත! කරුණාකර නැවත ලොග් වන්න." });
        }
        
        res.status(500).json({ error: "සර්වර් දෝෂයකි: " + error.message });
    }
});

module.exports = router;