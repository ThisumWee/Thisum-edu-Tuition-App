const loginButton = document.getElementById('loginBtn');

loginButton.addEventListener('click', (event) => {
    event.preventDefault(); // පේජ් එක Refresh වෙන එක නවත්වන්න

    // HTML Inputs වලින් අගයන් ලබා ගැනීම
    const emailInput = document.getElementById('email').value;
    const passwordInput = document.getElementById('password').value;

    // හිස්ව තිබේ නම් චෙක් කිරීම
    if (!emailInput || !passwordInput) {
        alert("කරුණාකර ඊමේල් ලිපිනය සහ මුරපදය ඇතුළත් කරන්න!");
        return;
    }

    // 🎯 සර්වර් එකේ අලුත් Auth Route එකට (api/auth/login) දත්ත යැවීම
    fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: emailInput,
            password: passwordInput
        })
    })
    .then(res => res.json())
    .then(data => {
        console.log(data);

        if (data.token) {
            // 🔥 සර්වර් එකෙන් එවපු Token එක Browser එකේ සේව් කරගන්නවා
            localStorage.setItem('token', data.token);
            
            alert("ලොගින් වීම සාර්ථකයි!");
            window.location.href = 'dashboard.html'; // ළමයව කෙලින්ම Dashboard එකට යවනවා
        } else {
            // වැරදි Password හෝ Email ආවොත් සර්වර් එකේ error එක පෙන්වනවා
            alert(data.error); 
        }
    })
    .catch(err => {
        console.error("Error:", err);
        alert("සර්වර් එක සම්බන්ධ කරගැනීමට නොහැකි වුණා!");
    });
});