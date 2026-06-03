// register.js

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault(); // ෆෝම් එක Submit වෙද්දී පිටුව Refresh වීම වැළැක්වීම

    // ෆීල්ඩ්ස් වල තියෙන දත්ත ටික ලබා ගැනීම
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const grade = document.getElementById('studentGrade').value;
    const enrolledSubject = document.getElementById('enrolledSubject').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // 1. Password දෙක සමානද කියා පරික්ෂා කිරීම
    if (password !== confirmPassword) {
        alert("⚠️ ඇතුළත් කළ Password දෙක එකිනෙකට සමාන නොවේ! කරුණාකර නැවත පරීක්ෂා කරන්න.");
        return;
    }

    // 2. Password එකේ දිග පරීක්ෂා කිරීම (අවම 6ක්)
    if (password.length < 6) {
        alert("⚠️ රහස් පදය සඳහා අවම වශයෙන් අකුරු/ඉලක්කම් 6ක්වත් තිබිය යුතුය.");
        return;
    }

    // Submit කරන බටන් එක සොයාගෙන, එක පාරකට වඩා ක්ලික් කර සර්වර් එක ලෝඩ් වීම වැළැක්වීම
    const submitBtn = e.target.querySelector('.auth-btn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "⏳ Creating Account...";
    }

    try {
        // Backend API එකට දත්ත යැවීම
        const response = await fetch('http://localhost:3000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                fullName,
                email,
                grade, 
                enrolledSubject,
                password
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("🎉 ලියාපදිංචි වීම සාර්ථකයි! කරුණාකර දැන් ලොගින් වන්න.");
            window.location.href = 'login.html'; // සාර්ථක නම් Login පිටුවට යවනවා
        } else {
            alert("❌ " + (data.error || "ලියාපදිංචි වීමට නොහැකි විය."));
            // Error එකක් ආවොත් බටන් එක ආපහු සාමාන්‍ය තත්ත්වයට පත් කිරීම
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerText = "🚀 Create Account";
            }
        }

    } catch (error) {
        console.error("Registration Error:", error);
        alert("🌐 සර්වර් එක සමඟ සම්බන්ධ වීමට නොහැකි විය.");
        
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = "🚀 Create Account";
        }
    }
});