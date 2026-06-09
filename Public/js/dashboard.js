// dashboard.js (Frontend)

document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem('token'); 

    if (!token) {
        alert("Access Denied! Please login first.");
        window.location.href = 'login.html';
        return;
    }

    // 📅 අද දිනය පෙන්වන කොටස
    const today = new Date();
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const badge = document.getElementById('todayDateBadge');
    if (badge) {
        badge.innerText = `📅 ${today.toLocaleDateString('en-US', options)}`;
    }

    try {
        // 🎯 Backend එකට Token එක යවා දත්ත ලබාගැනීම
        const response = await fetch('http://localhost:3000/api/dashboard/dashboard-content', {
            method: 'GET',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (response.ok) {
            console.log("Backend Data received successfully:", data);

            // 🔀 Backend එකෙන් එන ඕනෑම ක්‍රමයක Key Name එකක් ආරක්ෂිතව තෝරාගැනීම
            const resolvedName = data.studentName || data.fullName || "Student";
            const resolvedSubject = data.studentSubject || data.enrolledSubject || "---------";
            const resolvedGrade = data.studentGrade || data.grade || "--";

            // 🅰️ ළමයාගේ නම Sidebar සහ Heading වලට දැමීම
            if(document.querySelector('.student-info h4')) {
                document.querySelector('.student-info h4').innerText = resolvedName;
            }
            
            if(document.getElementById('welcomeHeading')) {
                const firstName = resolvedName.split(' ')[0];
                document.getElementById('welcomeHeading').innerText = `Ayubowan, ${firstName}! 👋`;
            }
            
            // 🅱️ විෂය Sidebar එකට දැමීම
            if(document.querySelector('.student-info p')) {
                document.querySelector('.student-info p').innerText = `Subject: ${resolvedSubject}`;
            }
            
            // 🅲 ශ්‍රේණිය (Grade Badge) එකට දැමීම
            const gradeBadge = document.getElementById('studentGradeBadge') || document.querySelector('.student-info .grade-badge') || document.querySelector('.student-info span');
            if(gradeBadge) {
                if(!resolvedGrade.toString().includes("Grade")) {
                    gradeBadge.innerText = `Grade: ${resolvedGrade}`;
                } else {
                    gradeBadge.innerText = resolvedGrade;
                }
            }
            
            if(document.getElementById('updateGradeSelect')) {
                document.getElementById('updateGradeSelect').value = resolvedGrade;
            }
            
            // Zoom එක සඳහා Email එක තබා ගැනීම
            localStorage.setItem('studentEmail', data.studentEmail || '');

            // 🎯 WhatsApp/Telegram Links ජෙනරේට් කිරීම
            if(resolvedGrade) {
                generateDynamicSocialLinks(resolvedGrade.toString());
            }

            // 🔔 Notifications ලෝඩ් කිරීම (ආරක්ෂිතව)
            try {
                await fetchStudentNotifications();
            } catch(notiError) {
                console.warn("Notification system layout skipped.");
            }

            // 🆃 📅 Classes / Materials පෙන්වන ප්‍රධාන කොටස
            const materialsContainer = document.getElementById('dynamicMaterialsContainer') || document.querySelector('.class-schedule-container');
            const liveNowSection = document.querySelector('.live-now-section');
            
            if (materialsContainer) {
                materialsContainer.innerHTML = ''; // පරණ දත්ත Clear කිරීම

                if (!data.classes || data.classes.length === 0) {
                    materialsContainer.innerHTML = `
                        <div style="color: #ef4444; font-size: 14px; background: #fee2e2; padding: 15px; border-radius: 8px; border-left: 5px solid #ef4444; width: 100%; text-align: center;">
                            ⚠️ ඔබගේ ශ්‍රේණියට (${resolvedGrade}) සහ විෂයට අදාළ පන්ති හෝ ඉගෙනුම් ද්‍රව්‍ය කිසිවක් තවමත් ඇතුළත් කර නොමැත.
                        </div>`;
                    if(liveNowSection) liveNowSection.style.display = 'none';
                } else {
                    
                    let hasLiveClass = false;

                    data.classes.forEach(liveClass => {
                        // 1. පන්තිය LIVE එකක් නම් එය උඩින්ම ඇති රතු බොක්ස් එකට දැමීම
                        if (liveClass.classType === 'live' && liveNowSection) {
                            hasLiveClass = true;
                            liveNowSection.style.display = 'block';
                            liveNowSection.innerHTML = `
                                <span style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: bold; letter-spacing: 1px;">🔴 LIVE NOW</span>
                                <h2 style="font-size: 24px; margin-top: 12px; margin-bottom: 8px; font-weight: 700; color: white;">${liveClass.title}</h2>
                                <p style="color: #fee2e2; font-size: 14px; margin-bottom: 20px;">${liveClass.description || 'Discussion is currently ongoing.'}</p>
                                <button onclick="window.open('${liveClass.meetingUrl || '#'}', '_blank')" style="background: white; color: #dc2626; border: none; padding: 12px 24px; border-radius: 30px; font-weight: bold; font-size: 14px; cursor: pointer; transition: 0.3s; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">Join Zoom Class Now</button>
                            `;
                        }

                        // 2. Material List එක (පහළ Cards ටික) සාදා එකතු කිරීම
                        const materialCard = document.createElement('div');
                        materialCard.className = 'material-card';
                        
                        const isRecording = liveClass.classType === 'recording';
                        const icon = isRecording ? '🎬' : '🚀';
                        const btnText = isRecording ? 'Watch Video' : 'Join Class';
                        const btnClass = isRecording ? 'mat-download-btn video-btn' : 'mat-download-btn';
                        const targetUrl = liveClass.meetingUrl || liveClass.fileUrl || '#';

                        materialCard.innerHTML = `
                            <div class="mat-icon">${icon}</div>
                            <div class="mat-info">
                                <h4>${liveClass.title}</h4>
                                <p><strong>${liveClass.subject}</strong> | ${liveClass.description || 'No description available'}</p>
                                ${liveClass.classTime ? `<span style="font-size: 12px; color: #64748b;">🕒 ${liveClass.classTime}</span>` : ''}
                            </div>
                            <button class="${btnClass}" onclick="window.open('${targetUrl}', '_blank')">${btnText}</button>
                        `;
                        materialsContainer.appendChild(materialCard);
                    });

                    // Live එකක් නැත්නම් රතු බොක්ස් එක හංගන්න
                    if (!hasLiveClass && liveNowSection) {
                        liveNowSection.style.display = 'none';
                    }
                }
            }

        } else {
            alert("Session expired. Please login again.");
            localStorage.removeItem('token');
            window.location.href = 'login.html';
        }
    } catch (error) {
        console.error("Error fetching dashboard content:", error);
    }
});

// 🔔 Backend එකෙන් Notifications Fetch කරලා පෙන්වන ශ්‍රිතය (Fixed 404 Crash)
async function fetchStudentNotifications() {
    const token = localStorage.getItem('token'); 
    const notiBody = document.querySelector('.noti-body');
    const notiCountBadge = document.getElementById('notiCount');

    if (!token || !notiBody) return;

    try {
        const response = await fetch('http://localhost:3000/api/notifications', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            throw new Error("404 Route Not Found");
        }

        const notifications = await response.json();
        notiBody.innerHTML = ''; 

        if (!notifications || notifications.length === 0) {
            notiBody.innerHTML = `<p style="color: #64748b; text-align: center; font-size: 13px; padding: 20px;">නව දැනුම්දීම් කිසිවක් නැත.</p>`;
            if(notiCountBadge) notiCountBadge.style.display = 'none';
            return;
        }

        if(notiCountBadge) {
            notiCountBadge.innerText = notifications.length;
            notiCountBadge.style.display = 'flex';
        }

        notifications.forEach(noti => {
            const notiTime = new Date(noti.createdAt).toLocaleDateString() + ' ' + new Date(noti.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            const notiItem = document.createElement('div');
            notiItem.className = 'noti-item unread'; 
            notiItem.innerHTML = `<p>📢 <strong>${noti.title}:</strong> ${noti.message}</p><span>📅 ${notiTime}</span>`;
            notiBody.appendChild(notiItem);
        });
    } catch (error) {
        console.log("⚠️ Notification API is currently unreachable:", error.message);
        notiBody.innerHTML = `<p style="color: #64748b; text-align: center; font-size: 12px; padding: 15px;">🔔 දැනුම්දීම් පද්ධතිය ක්‍රියා විරහිතයි.</p>`;
        if(notiCountBadge) notiCountBadge.style.display = 'none';
    }
}

// 🎯 Grade එක අනුව Group Links වෙනස් කරන Function එක
function generateDynamicSocialLinks(studentGrade) {
    const container = document.getElementById('dynamicSocialLinksContainer');
    let whatsappUrl = "#";
    let telegramUrl = "https://t.me/thisum_edu_official"; 

    if (studentGrade.includes("6")) whatsappUrl = "https://chat.whatsapp.com/Grade6GroupLinkHere";
    else if (studentGrade.includes("7")) whatsappUrl = "https://chat.whatsapp.com/Grade7GroupLinkHere";
    else if (studentGrade.includes("8")) whatsappUrl = "https://chat.whatsapp.com/Grade8GroupLinkHere";
    else if (studentGrade.includes("9")) whatsappUrl = "https://chat.whatsapp.com/Grade9GroupLinkHere";
    else if (studentGrade.includes("10")) whatsappUrl = "https://chat.whatsapp.com/Grade10GroupLinkHere";
    else if (studentGrade.includes("11")) whatsappUrl = "https://chat.whatsapp.com/Grade11GroupLinkHere";

    if(container) {
        container.innerHTML = `
            <div style="background-color: #1d2138; border: 1px solid #232946; padding: 20px; border-radius: 12px; margin-top: 25px; text-align: center; max-width:600px; margin-left:auto; margin-right:auto;">
                <h4 style="color: #fff; margin-bottom: 8px; font-size:15px;">🔊 නිල සමාජ මාධ්‍ය සමූහයන් වෙත එකතු වන්න</h4>
                <p style="color: #b8c1ec; font-size: 12px; margin-bottom: 15px;">ඔබගේ පන්තිය වන <strong>${studentGrade}</strong> සඳහා වන නිල සමූහයන්ට පමණක් මෙතැනින් ආරක්ෂිතව සම්බන්ධ වන්න.</p>
                <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
                    <a href="${whatsappUrl}" target="_blank" style="background-color: #25D366; color: white; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 13px; display: flex; align-items: center; gap: 8px;">
                        💬 Join WhatsApp Group
                    </a>
                    <a href="${telegramUrl}" target="_blank" style="background-color: #0088cc; color: white; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 13px; display: flex; align-items: center; gap: 8px;">
                        ✈️ Join Telegram Channel
                    </a>
                </div>
            </div>
        `;
    }
}

// 🚪 Logout වෙන කොටස
const logoutLink = document.querySelector('.logout-link') || document.querySelector('a[href="login.html"]');
if(logoutLink) {
    logoutLink.addEventListener('click', (e) => {
        localStorage.removeItem('token'); 
        localStorage.removeItem('studentEmail');
        window.location.href = 'login.html';
    });
}