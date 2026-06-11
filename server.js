require('dotenv').config(); 

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// --- 1. MONGODB DATABASE CONNECTION ---
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('Connected to MongoDB Successfully! 🔥'))
.catch(err => console.error('MongoDB Connection Error:', err));

// --- 2. GLOBAL MIDDLEWARES & STATIC FILES ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🛡️ SECURITY 1: Helmet (CSS/JS බ්ලොක් නොවී ආරක්ෂාව දැඩි කිරීමට)
const helmet = require('helmet');
app.use(helmet({ contentSecurityPolicy: false })); 

// 🛡️ SECURITY 2: CUSTOM MONGO SANITIZE (පරණ පැකේජ් එක වෙනුවට සර්වර් එක Crash නොවෙන සුපිරි ක්‍රමය)
app.use((req, res, next) => {
    if (req.body) {
        const bodyStr = JSON.stringify(req.body);
        if (bodyStr.includes('$') || bodyStr.includes('.')) {
            return res.status(400).json({ error: "Malicious request detected and blocked! 🛑" });
        }
    }
    next();
});

// 📂 [STATIC FILES] - HTML, CSS, JS ෆයිල්ස් සර්වර් එකට නිදහසේ කියවන්න දීම
app.use(express.static(path.join(__dirname, 'Public'))); 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// --- 3. SECURITY 3: RATE LIMITING (FOR API ONLY) ---
// Static ෆයිල්ස් (HTML/CSS) බ්ලොක් නොවී, API endpoints විතරක් ආරක්ෂා කිරීමට
const rateLimit = require('express-rate-limit');
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100, 
    message: { error: "Too many requests, please try again after 15 minutes." }
});


// --- 4. IMPORT & USE ROUTES ---
const authRoutes = require('./server/routes/auth');
const paymentRoutes = require('./server/routes/payment');
const zoomRoutes = require('./server/routes/zoom');
const dashboardRoutes = require('./server/routes/dashboard');

// API Routes වලට විතරක් Rate Limiter එක දීම
app.use('/api/auth', apiLimiter, authRoutes);         
app.use('/api/payments', apiLimiter, paymentRoutes); 
app.use('/api/zoom', apiLimiter, zoomRoutes);         
app.use('/api/dashboard', apiLimiter, dashboardRoutes); 


// --- 5. START SERVER ---
app.listen(PORT, () => {
    console.log(`THISUM Edu Server is running on http://localhost:${PORT} 🚀`);
});