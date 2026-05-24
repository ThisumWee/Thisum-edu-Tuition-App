// පේජ් එක ලෝඩ් වෙද්දීම මේ කේතය ක්‍රියාත්මක වෙනවා
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Login වෙද්දී Browser එකේ සේව් කරපු Token එක ලබා ගැනීම
    const token = localStorage.getItem('token');

    // 2. Token එකක් නැත්නම්, ළමයා හොරෙන් Dashboard එකට ඇවිත් තියෙන්නේ. 
    // ඒ නිසා එයාව කෙලින්ම Login පේජ් එකට හරවා යවනවා (Security)
    if (!token) {
        alert("කරුණාකර පළමුව පද්ධතියට ඇතුළු වන්න (Login)!");
        window.location.href = 'login.html';
        return;
    }

    // 3. 🎯 Backend එකේ අපි හදපු Dashboard Route එකට (api/dashboard/dashboard-content) Request එක යැවීම
    fetch('http://localhost:3000/api/dashboard/dashboard-content', {
        method: 'GET',
        headers: {
            // Token එක 'Authorization' Header එකක් විදිහට සර්වර් එකට යවනවා
            'Authorization': `Bearer ${token}` 
        }
    })
    .then(res => {
        if (res.status === 401 || res.status === 403) {
            // Token එක කල් ඉකුත් වී හෝ වැරදි නම් ලොගින් පේජ් එකට යවනවා
            localStorage.removeItem('token');
            window.location.href = 'login.html';
            throw new Error("Session expired");
        }
        return res.json();
    })
    .then(data => {
        console.log("Dashboard Data:", data);

        // 4. HTML එක ඇතුළට Backend එකෙන් ආපු ළමයාගේ විස්තර දමා අප්ඩේට් කිරීම
        if(document.getElementById('welcomeText')) {
            document.getElementById('welcomeText').innerText = `Welcome, ${data.studentName}! 👋`;
        }
        if(document.getElementById('studentSubject')) {
            document.getElementById('studentSubject').innerText = `Your Course: ${data.studentSubject}`;
        }

        // 5. Zoom Live Class විස්තර ටික HTML එකට එකතු කිරීම
        const classContainer = document.getElementById('classContainer');
        if (classContainer) {
            classContainer.innerHTML = ''; // කලින් තිබ්බ ඒවා හිස් කිරීම

            if (data.classes && data.classes.length > 0) {
                // පන්ති තිබේ නම්, හැම පන්තියකටම අදාළව Card එකක් බැගින් හදනවා
                data.classes.forEach(liveClass => {
                    const classCard = document.createElement('div');
                    classCard.className = 'class-card'; // CSS ස්ටයිල් සඳහා
                    
                    classCard.innerHTML = `
                        <h3>${liveClass.topic}</h3>
                        <p><strong>Subject:</strong> ${liveClass.subject}</p>
                        <p><strong>Meeting ID:</strong> ${liveClass.meetingId}</p>
                        <p><strong>Date/Time:</strong> ${new Date(liveClass.classDate).toLocaleString()}</p>
                        <button onclick="joinZoomMeeting('${liveClass.meetingId}')" class="join-btn">
                            🚀 Join Live Class
                        </button>
                    `;
                    classContainer.appendChild(classCard);
                });
            } else {
                // පන්ති කිසිවක් දැනට නැත්නම්
                classContainer.innerHTML = `<p class="no-class">දැනට ඔබට අදාළ සජීවී පන්ති කිසිවක් නොමැත.</p>`;
            }
        }
    })
    .catch(err => console.error("Dashboard Error:", err));
});

// 🚪 Logout වීමට අවශ්‍ය නම් පාවිච්චි කරන්න පුළුවන් Function එකක්
function logoutUser() {
    localStorage.removeItem('token'); // Token එක මකනවා
    alert("පද්ධතියෙන් ඉවත් වීම සාර්ථකයි!");
    window.location.href = 'login.html'; // Login පේජ් එකට යවනවා
}

// 🎥 Zoom එකට සම්බන්ධ වීමේ function එක (පසුව ඔයා ලියන Zoom SDK එකට මේක ලින්ක් කරන්න පුළුවන්)
function joinZoomMeeting(meetingId) {
    console.log("Joining meeting:", meetingId);
    // Zoom සම්බන්ධ කේතයන් මෙතනට...
}