document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const alertBox = document.getElementById('loginAlert');

    try {
        const response = await fetch('/api/auth/admin-login', { // අපි මේ Backend API එක ඊළඟට හදනවා
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (response.ok) {
            // ඇඩ්මින් ටෝකන් එක වෙනම සේව් කර ගැනීම
            localStorage.setItem('adminToken', result.token);
            // කෙලින්ම පන්ති දාන පේජ් එකට යැවීම
            window.location.href = 'admin.html';
        } else {
            alertBox.innerText = result.error || "Login Failed!";
            alertBox.style.display = "block";
        }
    } catch (error) {
        alertBox.innerText = "Error connecting to server.";
        alertBox.style.display = "block";
    }
});