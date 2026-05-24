const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const verifyToken = require('../middleware/auth'); // ඔයා පාවිච්චි කරන Auth Middleware එක

// 🔔 ළමයාගේ ශ්‍රේණියට අදාළ Notifications ලබාගන්නා API එක
router.get('/api/notifications', verifyToken, async (req, res) => {
    try {
        // req.user.grade මඟින් Token එකෙන් ළමයාගේ Grade එක ගන්නවා (උදා: "Grade 11")
        const studentGrade = req.user.grade; 

        // ළමයාගේ Grade එකට අදාළ ඒවා සහ "All" (හැමෝටම පොදු) නිවේදන විතරක් Filter කරනවා
        const notifications = await Notification.find({
            targetGrade: { $in: [studentGrade, 'All'] }
        }).sort({ createdAt: -1 }); // අලුත්ම ඒවා උඩට එන්න sort කිරීම

        res.json(notifications);
    } catch (error) {
        res.status(500).json({ error: "Server error fetching notifications" });
    }
});

// ➕ (Admin සඳහා) අලුත් නිවේදනයක් ඇතුළත් කරන API එක
router.post('/api/notifications/add', async (req, res) => {
    try {
        const { title, message, targetGrade } = req.body;
        const newNotification = new Notification({ title, message, targetGrade });
        await newNotification.save();
        res.status(201).json({ success: true, message: "Notification Broadcasted!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;