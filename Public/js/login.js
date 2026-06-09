// 🎯 HTML එකේ තියෙන Form එක සහ Submit කරන Button එක ලබා ගැනීම
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault(); // පේජ් එක Refresh වෙන එක නවත්වන්න

        // HTML Inputs වලින් අගයන් ලබා ගැනීම
        const emailInput = document.getElementById('email').value.trim();
        const passwordInput = document.getElementById('password').value;

        // හිස්ව තිබේ නම් චෙක් කිරීම
        if (!emailInput || !passwordInput) {
            alert("⚠️ කරුණාකර ඊමේල් ලිපිනය සහ මුරපදය ඇතුළත් කරන්න!");
            return;
        }

        // ⏳ එක දිගට ක්ලික් කිරීම වැළැක්වීමට බටන් එක ලෝඩින් තත්ත්වයට පත් කිරීම
        if (loginBtn) {
            loginBtn.disabled = true;
            loginBtn.innerText = "⏳ Logging in...";
        }

        try {
            // 🌐 සර්වර් එකේ Auth Route එකට (api/auth/login) දත්ත යැවීම
            const response = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: emailInput,
                    password: passwordInput
                })
            });

            const data = await response.json();
            console.log("Server Response:", data);

            if (response.ok && data.token) {
                // 🔥 සර්වර් එකෙන් එවපු Token එක Browser එකේ සේව් කරගන්නවා
                localStorage.setItem('token', data.token);
                
                alert("🎉 ලොගින් වීම සාර්ථකයි!");
                window.location.href = 'dashboard.html'; // ළමයව කෙලින්ම Dashboard එකට යවනවා
            } else {
                // වැරදි Password හෝ Email ආවොත් සර්වර් එකේ error එක පෙන්වනවා
                alert("❌ " + (data.error || "ලොගින් වීමට නොහැකි විය."));
                
                // Error එකක් ආවොත් බටන් එක ආපහු සාමාන්‍ය තත්ත්වයට පත් කිරීම
                if (loginBtn) {
                    loginBtn.disabled = false;
                    loginBtn.innerText = "Login";
                }
            }

        } catch (err) {
            console.error("Login Error:", err);
            alert("🌐 සර්වර් එක සම්බන්ධ කරගැනීමට නොහැකි වුණා!");
            
            // සර්වර් Error එකකදී බටන් එක ආපහු සාමාන්‍ය තත්ත්වයට පත් කිරීම
            if (loginBtn) {
                loginBtn.disabled = false;
                loginBtn.innerText = "Login";
            }
        }
    });
} else {
    console.error("Error: 'loginForm' කියන ID එක HTML එකෙන් සොයාගත නොහැක.");
}