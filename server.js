const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// --- 1. MIDDLEWARES ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 💡 🔒 [මෙන්න මේ පේළිය අපි අලුතින් එකතු කළා] - HTML, CSS, JS ෆයිල්ස් බ්‍රවුසර් එකට පෙන්වීමට
app.use(express.static(path.join(__dirname, 'Public'))); 

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- 2. MONGODB DATABASE CONNECTION ---
mongoose.connect('mongodb://127.0.0.1:27017/thisum_edu')
.then(() => console.log('Connected to MongoDB Successfully! 🔥'))
.catch(err => console.error('MongoDB Connection Error:', err));

// --- 3. IMPORT ROUTES ---
const authRoutes = require('./server/routes/auth');
const paymentRoutes = require('./server/routes/payment');
const zoomRoutes = require('./server/routes/zoom');
const dashboardRoutes = require('./server/routes/dashboard');

// --- 4. USE ROUTES (API Endpoints) ---
app.use('/api/auth', authRoutes);         // e.g: http://localhost:3000/api/auth/register
app.use('/api/payments', paymentRoutes); // e.g: http://localhost:3000/api/payments/upload
app.use('/api/zoom', zoomRoutes);         // e.g: http://localhost:3000/api/zoom/generate-signature
app.use('/api/dashboard', dashboardRoutes); // e.g: http://localhost:3000/api/dashboard/dashboard-content

// --- 5. START SERVER ---
app.listen(PORT, () => {
    console.log(`THISUM Edu Server is running on http://localhost:${PORT} 🚀`);
});