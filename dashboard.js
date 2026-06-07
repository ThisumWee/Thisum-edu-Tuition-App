// dashboard.js (Frontend)

// 🌍 පිටුව මුලින්ම Load වෙද්දී ක්‍රියාත්මක වන ප්‍රධාන කොටස
document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem('token'); 

    if (!token) {
        alert("Access Denied! Please login first.");
        window.location.href = 'login.html';
        return;
    }

    try {
        // 🎯 1. Headers ඇතුළේ 'Bearer ' සහිතව ආරක්ෂිතව Token එක සර්වර් එකට යැවීම
        const response = await fetch('http://localhost:3000/api/dashboard/dashboard-content', {
            method: 'GET',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (response.ok) {
            // 🅰️ Profile විස්තර Screen එකට දාන්න (Backend එකෙන් එන අලුත් Field Names වලට අනුව):
            if(document.querySelector('.student-info h4')) {
                document.querySelector('.student-info h4').innerText = data.studentName || "Student";
            }
            
            if(document.querySelector('.student-info p')) {
                document.querySelector('.student-info p').innerText = `Subject: ${data.studentSubject || '---------'}`;
            }
            
            if(document.getElementById('studentGradeBadge')) {
                document.getElementById('studentGradeBadge').innerText = `Grade: ${data.studentGrade || '--'}`;
            }
            
            if(document.getElementById('welcomeHeading')) {
                const firstName = data.studentName ? data.studentName.split(' ')[0] : "Student";
                document.getElementById('welcomeHeading').innerText = `Ayubowan, ${firstName}! 👋`;
            }
            
            if(document.getElementById('updateGradeSelect') && data.studentGrade) {
                document.getElementById('updateGradeSelect').value = data.studentGrade;
            }
            
            // Zoom එකට අවශ්‍ය නිසා email එක save කරගන්නවා
            localStorage.setItem('studentEmail', data.studentEmail || '');

            // 🎯 🅱️ ශිෂ්‍යයාගේ Grade එක අනුව ආරක්ෂිතව WhatsApp/Telegram Links ජෙනරේට් කිරීම
            if(data.studentGrade) {
                generateDynamicSocialLinks(data.studentGrade);
            }

            // 🔔 🅲 Backend එකෙන් Dynamic Notifications Fetch කරලා පෙන්වීම
            fetchStudentNotifications();

            // 🆃 Live Classes / Materials පෙන්වීම (පරණ data.lessons වෙනුවට data.classes)
            const materialsContainer = document.getElementById('dynamicMaterialsContainer');
            if (materialsContainer) {
                materialsContainer.innerHTML = ''; 

                if (!data.classes || data.classes.length === 0) {
                    materialsContainer.innerHTML = `<p style="color: #ef4444; font-size: 14px; background: #fee2e2; padding: 10px; border-radius: 6px;">⚠️ ඔබගේ ශ්‍රේණියට (${data.studentGrade || 'ඔබගේ ශ්‍රේණිය'}) සහ විෂයට අදාළ පන්ති හෝ ඉගෙනුම් ද්‍රව්‍ය කිසිවක් තවමත් ඇතුළත් කර නොමැත.</p>`;
                } else {
                    data.classes.forEach(liveClass => {
                        const materialCard = document.createElement('div');
                        materialCard.className = 'material-card';
                        
                        // Live class එකක්ද නැතහොත් Recording/Document එකක්ද යන්න අනුව Icon එක සහ Button එක වෙනස් කිරීම
                        const icon = liveClass.classType === 'recording' ? '🎬' : '🚀';
                        const btnText = liveClass.classType === 'recording' ? 'Watch' : 'Join Class';
                        const btnClass = liveClass.classType === 'recording' ? 'mat-download-btn video-btn' : 'mat-download-btn';
                        
                        // URL එක තියෙන තැන අනුව (meetingUrl හෝ fileUrl) ලින්ක් එක තෝරාගැනීම
                        const targetUrl = liveClass.meetingUrl || liveClass.fileUrl || '#';
                        const actionClick = `window.open('${targetUrl}', '_blank')`;

                        materialCard.innerHTML = `
                            <div class="mat-icon">${icon}</div>
                            <div class="mat-info">
                                <h4>${liveClass.title}</h4>
                                <p>${liveClass.subject} | ${liveClass.description || 'No description'}</p>
                            </div>
                            <button class="${btnClass}" onclick="${actionClick}">${btnText}</button>
                        `;
                        materialsContainer.appendChild(materialCard);
                    });
                }
            }

        } else {
            alert("Session expired. Please login again.");
            localStorage.removeItem('token');
            window.location.href = 'login.html';
        }
    } catch (error) {
        console.error("Error fetching dashboard content:", error);
        alert("🌐 සර්වර් එක ක්‍රියාත්මක නැත හෝ දෝෂයක් පවතී.");
    }
});

// 🔔 Backend එකෙන් Notifications Fetch කරලා පෙන්වන ප්‍රධාන Dynamic Function එක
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

        const notifications = await response.json();

        if (response.ok) {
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
                
                notiItem.innerHTML = `
                    <p>📢 <strong>${noti.title}:</strong> ${noti.message}</p>
                    <span>📅 ${notiTime}</span>
                `;
                notiBody.appendChild(notiItem);
            });
        }
    } catch (error) {
        console.error("Error loading notifications:", error);
        notiBody.innerHTML = `<p style="color: #ef4444; text-align: center; font-size: 11px; padding: 10px;">දැනුම්දීම් Load වීමේ දෝෂයක්!</p>`;
    }
}

// 🎯 Grade එක අනුව Group Links වෙනස් කරන Function එක
function generateDynamicSocialLinks(studentGrade) {
    const container = document.getElementById('dynamicSocialLinksContainer');
    let whatsappUrl = "#";
    let telegramUrl = "https://t.me/thisum_edu_official"; 

    if (studentGrade === "Grade 6") whatsappUrl = "https://chat.whatsapp.com/Grade6GroupLinkHere";
    else if (studentGrade === "Grade 7") whatsappUrl = "https://chat.whatsapp.com/Grade7GroupLinkHere";
    else if (studentGrade === "Grade 8") whatsappUrl = "https://chat.whatsapp.com/Grade8GroupLinkHere";
    else if (studentGrade === "Grade 9") whatsappUrl = "https://chat.whatsapp.com/Grade9GroupLinkHere";
    else if (studentGrade === "Grade 10") whatsappUrl = "https://chat.whatsapp.com/Grade10GroupLinkHere";
    else if (studentGrade === "Grade 11") whatsappUrl = "https://chat.whatsapp.com/Grade11GroupLinkHere";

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

// 🔔 Notification Panel එක Open/Close කරන Function එක
function toggleNotificationPanel() {
    const panel = document.getElementById('notiPanel');
    if(panel) {
        panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
    }
}

// 🔔 සේරම කියවූ බව සලකුණු කිරීම
function markAllAsRead() {
    const unreadItems = document.querySelectorAll('.noti-item.unread');
    unreadItems.forEach(item => item.classList.remove('unread'));
    const notiCountBadge = document.getElementById('notiCount');
    if(notiCountBadge) notiCountBadge.style.display = 'none';
}

// 🚪 Logout වෙන කොටස
const logoutLink = document.querySelector('.logout-link');
if(logoutLink) {
    logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('token'); 
        localStorage.removeItem('studentEmail');
        window.location.href = 'login.html';
    });
}

// 🔄 Tabs මාරු කරන ශ්‍රිතය
function switchTab(tabId) {
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.style.display = 'none');
    
    const menuLinks = document.querySelectorAll('.sidebar-menu a');
    menuLinks.forEach(link => link.classList.remove('active'));

    const activeTab = document.getElementById(tabId);
    if(activeTab) activeTab.style.display = 'block';

    const clickedLink = document.getElementById(`menu-${tabId}`);
    if(clickedLink) clickedLink.classList.add('active');

    const notiPanel = document.getElementById('notiPanel');
    if(notiPanel) notiPanel.style.display = 'none';
}

// ⚙️ Grade එක Update කිරීම
async function updateStudentGrade() {
    const selectedGrade = document.getElementById('updateGradeSelect').value;
    const token = localStorage.getItem('token'); 
    const saveBtn = document.getElementById('saveGradeBtn');

    if (!token) {
        alert("කරුණාකර නැවත ලොග් වන්න!");
        window.location.href = 'login.html';
        return;
    }

    if(saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerText = "⏳ Saving Changes...";
    }

    try {
        const response = await fetch('http://localhost:3000/api/update-grade', {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ grade: selectedGrade })
        });

        const data = await response.json();

        if (response.ok) {
            alert(`🎉 සාර්ථකයි! ඔබගේ ශ්‍රේණිය ${selectedGrade} ලෙස යාවත්කාලීන වුණා.`);
            window.location.reload(); 
        } else {
            alert("❌ වෙනස් කිරීමට නොහැකි විය: " + data.error);
            if(saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerText = "Save Class Changes";
            }
        }
    } catch (error) {
        console.error("Error updating grade:", error);
        alert("🌐 සර්වර් දෝෂයකි. නැවත උත්සාහ කරන්න.");
        if(saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerText = "Save Class Changes";
        }
    }
}

// 🚀 Zoom Class එකට සම්බන්ධ වන專門 කොටස
async function initializeZoomInsideTab() {
    const loggedInName = document.querySelector('.student-info h4')?.innerText || "Student";
    const loggedInEmail = localStorage.getItem('studentEmail') || "Verified Student";
    
    const watermark = document.getElementById('dynamicWatermark');
    if (watermark) {
        watermark.innerText = `${loggedInName} (${loggedInEmail}) - THISUM Edu`;
        watermark.style.display = 'block';
    }

    const MEETING_NUMBER = "ඔයාගේ_ZOOM_MEETING_ID_එක"; 
    const MEETING_PASSWORD = "ඔයාගේ_ZOOM_MEETING_PASSWORD_එක"; 

    const startBtn = document.getElementById('startZoomBtn');
    if(startBtn) {
        startBtn.disabled = true;
        startBtn.innerText = "⏳ Connecting to Zoom...";
    }

    try {
        const response = await fetch('http://localhost:3000/api/zoom/generate-signature', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                meetingNumber: MEETING_NUMBER,
                role: 0 
            })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error || "Failed to generate Zoom signature");

        const signature = data.signature;
        const sdkKey = data.sdkKey;

        ZoomMtg.setZoomJSLib('https://source.zoom.us/3.1.0/lib', '/av');
        ZoomMtg.preLoadWasm();
        ZoomMtg.prepareWebSDK();

        ZoomMtg.init({
            leaveUrl: window.location.href,
            patchJsMedia: true,
            leaveOnPageUnload: true,
            success: function () {
                ZoomMtg.join({
                    meetingNumber: MEETING_NUMBER,
                    userName: loggedInName,
                    signature: signature,
                    sdkKey: sdkKey,
                    passWord: MEETING_PASSWORD,
                    success: function (res) {
                        console.log("Successfully joined the live class! 🎉");
                        if(startBtn) startBtn.style.display = 'none'; 
                    },
                    error: function (res) {
                        console.error("Zoom Join Error:", res);
                        alert("පන්තියට සම්බන්ධ වීමට නොහැකි විය. නැවත උත්සාහ කරන්න.");
                        resetConnectButton();
                    }
                });
            },
            error: function (res) {
                console.error("Zoom Init Error:", res);
                alert("Zoom පද්ධතිය ක්‍රියාත්මක කිරීමේදී දෝෂයක් ඇතිවිය.");
                resetConnectButton();
            }
        });

    } catch (error) {
        console.error("Error starting Zoom:", error);
        alert("සර්වර් එක සමඟ සම්බන්ධ වීමට නොහැකි විය! (Error: " + error.message + ")");
        resetConnectButton();
    }
}

function resetConnectButton() {
    const startBtn = document.getElementById('startZoomBtn');
    if(startBtn) {
        startBtn.disabled = false;
        startBtn.innerText = "🚀 Connect to Zoom Class";
    }
}

// Notification Panel එකෙන් පිටත Click කළහොත් එය Close වීමට
window.onclick = function(event) {
    if (!event.target.matches('.notification-btn') && !event.target.closest('.notification-panel')) {
        const panel = document.getElementById('notiPanel');
        if(panel) panel.style.display = 'none';
    }
}