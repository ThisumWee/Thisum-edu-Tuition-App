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


// 🛡️ SECURITY 1: Helmet Security (CSS/Fonts/Zoom කිසිවක් බ්ලොක් නොවන පරිදි දැඩි කළ ආරක්ෂාව)
const helmet = require('helmet');
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                // CSS, Google Fonts, Unpkg සහ Font Awesome වලට අවසර දීම
                styleSrc: [
                    "'self'", 
                    "'unsafe-inline'", 
                    "https://fonts.googleapis.com", 
                    "https://unpkg.com", 
                    "https://cdnjs.cloudflare.com",
                    "https://source.zoom.us"
                ],
                // Icons සහ Google Fonts කියවීමට අවසර දීම
                fontSrc: [
                    "'self'", 
                    "https://fonts.gstatic.com", 
                    "https://unpkg.com", 
                    "https://cdnjs.cloudflare.com"
                ],
                // පින්තූර ලෝඩ් කිරීමට අවසර දීම
                imgSrc: ["'self'", "data:", "https://images.unsplash.com", "https://source.zoom.us"],
                // Script සහ Zoom පද්ධති ක්‍රියාත්මක වීමට අවසර දීම
                scriptSrc: ["'self'", "'unsafe-inline'", "https://source.zoom.us", "https://unpkg.com"],
                connectSrc: ["'self'", "https://source.zoom.us"],
                frameSrc: ["'self'", "https://source.zoom.us"]
            },
        },
    })
);


// 🛡️ SECURITY 2: CUSTOM MONGO SANITIZE (සර්වර් එක Crash නොවෙන සුපිරි ක්‍රමය)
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
// (ඔයාගේ Root එකේ Public තියෙන නිසා path එක නිවැරදි කර ඇත)
app.use(express.static(path.join(__dirname, 'Public'))); 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// --- 3. SECURITY 3: RATE LIMITING (FOR API ONLY) ---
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


// 🏠 මුල් පිටුව (index.html) බ්‍රවුසර් එකට නිවැරදිව ලබාදීම
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Public', 'index.html'));
});


// --- 5. START SERVER ---
app.listen(PORT, () => {
    console.log(`THISUM Edu Server is running on http://localhost:${PORT} 🚀`);
});