const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// 🎥 (API - 05) Zoom Signature Generate
router.post('/generate-signature', async (req, res) => {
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

module.exports = router;