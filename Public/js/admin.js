// 🔒 1. LocalStorage එකෙන් Admin ටෝකන් එක ලබා ගැනීම
const adminToken = localStorage.getItem('adminToken');

// 🔒 2. ඇඩ්මින් ලොග් වෙලා නැත්නම් කෙලින්ම ලොගින් පේජ් එකට හරවා යැවීම (Security Redirect)
if (!adminToken) {
    window.location.href = 'admin-login.html';
}

document.getElementById('addClassForm').addEventListener('submit', async (e) => {
    e.preventDefault(); // Page එක Refresh වෙන එක නතර කරනවා

    const alertBox = document.getElementById('messageAlert');

    // Form එකේ දත්ත ටික Variables වලට ගන්නවා (හිස්තැන් අයින් කරන්න .trim() එකතු කර ඇත)
    const title = document.getElementById('classTitle').value.trim();
    const description = document.getElementById('classDescription').value.trim();
    const subject = document.getElementById('subject').value;
    const studentGrade = document.getElementById('studentGrade').value;
    const classType = document.getElementById('classType').value;
    const classTime = document.getElementById('classTime').value.trim();
    const meetingUrl = document.getElementById('meetingUrl').value.trim();

    // Backend එකට යවන්න ඕන JSON Object එක සදනවා
    const classData = {
        title,
        description: description || "No description available",
        subject,
        studentGrade,
        classType,
        classTime: classTime || "Time not specified",
        meetingUrl
    };

    try {
        // බටන් එක එක දිගට ක්ලික් කිරීම වැළැක්වීමට Disable කිරීම
        const submitBtn = e.target.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        // 🚀 Backend API එකට POST Request එකක් යැවීම
        const response = await fetch('/api/dashboard/add-class', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}` // 👈 🔒 මෙන්න මේ ආරක්ෂක ටෝකන් Header එක අපි එකතු කළා!
            },
            body: JSON.stringify(classData)
        });

        const result = await response.json();

        if (response.ok) {
            // සාර්ථක නම් Success Message එකක් පෙන්වනවා
            alertBox.className = "alert success";
            alertBox.innerText = "🎉 Class added successfully!";
            alertBox.style.display = "block";
            
            // Form එක හිස් කරනවා
            document.getElementById('addClassForm').reset();

            // තත්පර 4කින් මැසේජ් එක අතුරුදහන් කිරීම
            setTimeout(() => {
                alertBox.style.display = "none";
            }, 4000);
        } else {
            // සර්වර් එකෙන් Token එක අවුල් කියලා එවන මැසේජ් එකක් තිබුණොත් ඒක පෙන්වීම
            throw new Error(result.message || "Failed to add class");
        }

    } catch (error) {
        // අවුලක් ගියොත් Error එක පෙන්වනවා
        alertBox.className = "alert error";
        alertBox.innerText = "❌ Error: " + error.message;
        alertBox.style.display = "block";
        
        // ටෝකන් එක කල් ඉකුත් වී ඇත්නම් (Expired) නැවත ලොගින් පේජ් එකට යැවීම
        if (error.message.includes("Expired") || error.message.includes("token")) {
            setTimeout(() => {
                window.location.href = 'admin-login.html';
            }, 2000);
        }
    } finally {
        // වැඩේ ඉවර වුණාම බටන් එක ආයෙත් Enable කිරීම
        const submitBtn = e.target.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = false;
    }
});