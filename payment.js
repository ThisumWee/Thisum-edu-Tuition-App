// payment.js එක පටන් ගනිද්දීම ලියන්න පුළුවන් කෑල්ලක්
document.addEventListener('DOMContentLoaded', () => {
    // Browser එකේ නම සේව් කරලා තිබ්බොත් ඒක අරන් Input එකට දානවා
    if(localStorage.getItem('studentName')) {
        document.getElementById('studentName').value = localStorage.getItem('studentName');
    }
});

const paymentForm = document.getElementById('paymentForm');

paymentForm.addEventListener('submit', (event) => {
    event.preventDefault(); // Form එක Submit වෙද්දී පේජ් එක Refresh වෙන එක නවත්වනවා

    // 1. HTML Inputs වලින් අගයන් ලබා ගැනීම
    const studentId = document.getElementById('studentId').value;
    const studentName = document.getElementById('studentName').value;
    const month = document.getElementById('month').value;
    const slipFile = document.getElementById('slipInput').files[0]; // ළමයා තෝරපු File එක

    // 2. විස්තර සියල්ල සහ File එකක් ඇතුළත් කරලාදැයි බැලීම
    if (!studentId || !studentName || !month || !slipFile) {
        alert("කරුණාකර සියලුම විස්තර පුරවා රිසිට්පතේ ඡායාරූපයක් ඇතුළත් කරන්න!");
        return;
    }

    // 3. 🔥 ෆයිල් එකක් Backend යවන නිසා FormData එකක් සාදා ගැනීම
    const formData = new FormData();
    formData.append('studentId', studentId);
    formData.append('studentName', studentName);
    formData.append('month', month);
    formData.append('slip', slipFile); // Backend එකේ upload.single('slip') එකේ නමට සමාන විය යුතුයි

    alert("රිසිට්පත Upload වෙමින් පවතී... කරුණාකර රැඳී සිටින්න.");

    // 4. 🎯 Backend එකේ අපි හදපු Payment Route එකට (api/payments/upload) දත්ත යැවීම
    fetch('http://localhost:3000/api/payments/upload', {
        method: 'POST',
        body: formData // FormData යවන විට headers වල 'Content-Type' දාන්න ඕනෙ නැහැ, Browser එකෙන්ම හදාගන්නවා
    })
    .then(res => res.json())
    .then(data => {
        console.log("Payment Response:", data);

        if (data.message) {
            alert(data.message); // 'Slip එක සාර්ථකව ලැබුණා!...' මැසේජ් එක පෙන්වයි
            paymentForm.reset(); // Form එකේ ලියපුවා ඔක්කොම ක්ලියර් කරනවා
        } else {
            alert(data.error || "යම් දෝෂයක් සිදු වී ඇත.");
        }
    })
    .catch(err => {
        console.error("Payment Error:", err);
        alert("සර්වර් එක සම්බන්ධ කරගැනීමට නොහැකි වුණා!");
    });
});