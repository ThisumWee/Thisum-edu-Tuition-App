const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Student = require('../models/Student'); 
const LiveClass = require('../models/LiveClass'); 

const JWT_SECRET = process.env.JWT_SECRET || "THISUM_SUPER_SECRET_KEY_2026";

// =========================================================================
// 🌐 1. STUDENT DASHBOARD CONTENT (GET ROUTE) - ළමයාගේ දත්ත පෙන්වීමට
// =========================================================================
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
        // 📌 සටහන: Admin Form එකෙන් සේව් කරද්දී 'grade' කියන නමෙන්ම සේව් කරන නිසා මෙතන ප්‍රශ්නයක් වෙන්නේ නැහැ.
        const content = await LiveClass.find({ 
            subject: student.enrolledSubject,
            grade: student.grade 
        }); 

        // 6. Frontend එකට දත්ත යැවීම
        res.status(200).json({
            studentName: student.fullName,
            studentSubject: student.enrolledSubject,
            studentGrade: student.grade, 
            classes: content
        });

    } catch (error) {
        console.error("🚨 Dashboard content error:", error.message);
        res.status(500).json({ error: "සර්වර් දෝෂයකි" });
    }
});


router.post('/add-class', async (req, res) => {
    try {
        // 🔒 [ADMIN SECURITY CHECK] ---------------------------------------
        const authHeader = req.headers['authorization'];
        if (!authHeader) {
            return res.status(401).json({ success: false, message: "Unauthorized! No token provided." });
        }

        const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
        
        // Token එක පරික්ෂා කර එහි ඇඩ්මින් දත්ත (role: admin) තිබේදැයි බැලීම
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== 'admin') {
            return res.status(403).json({ success: false, message: "Access Denied! You are not an admin." });
        }
        
        // 📝 ටෝකන් එක නිවැරදි නම් පමණක් පන්තිය සේව් කරන පහත කොටස වැඩ කරයි:
        const { title, description, subject, studentGrade, classType, classTime, meetingUrl } = req.body;

        if (!title || !subject || !studentGrade || !classType || !meetingUrl) {
            return res.status(400).json({ success: false, message: "Required fields are missing!" });
        }

        const newClass = new LiveClass({
            title,
            description,
            subject,
            grade: studentGrade,
            classType,
            classTime,
            meetingUrl
        });

        await newClass.save();
        return res.status(200).json({ success: true, message: "Class added successfully by Authorized Admin!" });

    } catch (error) {
        console.error(error);
        return res.status(401).json({ success: false, message: "Session expired or Invalid Admin Token!" });
    }
});

module.exports = router;