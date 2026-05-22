const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto'); // Zoom Signature එක සඳහා

const app = express();
const PORT = 3000;
const JWT_SECRET = "THISUM_SUPER_SECRET_KEY_2026"; // ආරක්ෂිත යතුරක්

// --- 1. MIDDLEWARES ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Upload කරන සල්ලි ස්ලිප් බැලීමට

// --- 2. MONGODB DATABASE CONNECTION ---
mongoose.connect('mongodb://127.0.0.1:27017/thisum_edu')
.then(() => console.log('Connected to MongoDB Successfully! 🔥'))
.catch(err => console.error('MongoDB Connection Error:', err));

// --- 3. DATABASE SCHEMAS & MODELS ---

// (A) Student Model
const StudentSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // මෙතනට ශිෂ්‍යයා ඇතුළත් කරන රහස් පදය Encrypt වී සේව් වේ.
    enrolledSubject: { type: String, required: true },
    registeredAt: { type: Date, default: Date.now }
});
const Student = mongoose.model('Student', StudentSchema);

// (B) Payment Model
const paymentSchema = new mongoose.Schema({
    studentId: String,
    studentName: String,
    month: String,
    slipPath: String,
    status: { type: String, default: 'Pending' }, // Pending, Approved, Rejected
    uploadedAt: { type: Date, default: Date.now }
});
const Payment = mongoose.model('Payment', paymentSchema);

// (C) Live Class Model (Zoom විස්තර සේဝ် කිරීමට)
const liveClassSchema = new mongoose.Schema({
    topic: String,
    meetingId: String,
    password: String,
    classDate: Date,
    subject: String,
    isActive: { type: Boolean, default: true }
});
const LiveClass = mongoose.model('LiveClass', liveClassSchema);

// --- 4. MULTER SETUP (FILE UPLOAD) ---
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // සල්ලි ස්ලිප් සේව් වන ෆෝල්ඩරය
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname); 
    }
});
const upload = multer({ storage: storage });


// --- 5. API ROUTES ---

// 🚪 (API - 01) [ක්‍රමය 2] සිසුන් තමන්ට කැමති රහස් පදයක් සමඟ ලියාපදිංචි වීම (Register with Custom Password)
app.post('/api/register', async (req, res) => {
    try {
        // 🎯 දැන් Frontend එකෙන් ළමයා දාපු password එකත් අපි ලබාගන්නවා
        const { fullName, email, password, enrolledSubject } = req.body;

        // Validation: දත්ත සියල්ල ලැබී ඇත්දැයි බැලීම
        if (!fullName || !email || !password || !enrolledSubject) {
            return res.status(400).json({ error: "කරුණාකර සියලුම විස්තර ඇතුළත් කරන්න!" });
        }

        // ළමයා එවපු ඇත්තම password එක ආරක්ෂිතව Hash (Encrypt) කිරීම
        const hashedPassword = await bcrypt.hash(password, 10);

        const newStudent = new Student({
            fullName,
            email,
            password: hashedPassword, // Encrypt කරපු password එක database යනවා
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

// 🔑 (API - 02) සිසුන් පද්ධතියට ඇතුළු වීම (Login)
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const student = await Student.findOne({ email });
        if (!student) return res.status(400).json({ error: "User not found!" });

        // ළමයා දෙන password එක database එකේ තියෙන hashed password එක එක්ක සසඳා බැලීම
        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid password!" });

        const token = jwt.sign({ id: student._id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, student: { fullName: student.fullName, email: student.email } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 👤 (API - 03) සිසුවාගේ තොරතුරු ලබා ගැනීම (Profile)
app.get('/api/profile', async (req, res) => {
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

// 💳 (API - 04) බෑංකු රිසිට්පත් Upload කිරීම (Payment Upload)
app.post('/api/payments/upload', upload.single('slip'), async (req, res) => {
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


// 🎥 (API - 05) ZOOM SIGNATURE GENERATE API ROUTE
app.post('/api/zoom/generate-signature', async (req, res) => {
    try {
        const { meetingNumber, role } = req.body; 
        
        if (!meetingNumber) {
            return res.status(400).json({ error: "Meeting number is required" });
        }

        const ZOOM_CLIENT_ID = "n1gvSsywTaWLHtKiNl_aNQ"; 
        const ZOOM_CLIENT_SECRET = "xIEnnEzwUGf8qssuZ7IFxVSBi6IzKuiX"; 

        const iat = Math.round(new Date().getTime() / 1000) - 30;
        const exp = iat + 60 * 60 * 2; 

        const oHeader = { alg: 'HS256', typ: 'JWT' };
        const oPayload = {
            sdkKey: ZOOM_CLIENT_ID,
            mn: meetingNumber,
            role: role || 0,
            iat: iat,
            exp: exp,
            appKey: ZOOM_CLIENT_ID,
            tokenExp: iat + 60 * 60 * 2
        };

        const sHeader = Buffer.from(JSON.stringify(oHeader)).toString('base64').replace(/=/g, '');
        const sPayload = Buffer.from(JSON.stringify(oPayload)).toString('base64').replace(/=/g, '');
        
        const signatureInput = `${sHeader}.${sPayload}`;
        const signature = crypto
            .createHmac('sha256', ZOOM_CLIENT_SECRET)
            .update(signatureInput)
            .digest('base64')
            .replace(/=/g, '')
            .replace(/\+/g, '-')
            .replace(/\//g, '_');

        res.json({
            signature: signature,
            sdkKey: ZOOM_CLIENT_ID
        });

    } catch (error) {
        console.error("Zoom Signature Error:", error);
        res.status(500).json({ error: error.message });
    }
});


// --- 6. START SERVER ---
app.listen(PORT, () => {
    console.log(`THISUM Edu Server is running on http://localhost:${PORT} 🚀`);
});