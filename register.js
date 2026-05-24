const registerButton = document.getElementById('registerBtn'); 

registerButton.addEventListener('click', (event) => {
    event.preventDefault(); // Form එක Submit වෙද්දී පේජ් එක Refresh වෙන එක නවත්වන්න

    // HTML Inputs වලින් අගයන් ලබා ගැනීම
    const fullNameInput = document.getElementById('fullName').value;
    const emailInput = document.getElementById('email').value;
    const passwordInput = document.getElementById('password').value;
    const subjectInput = document.getElementById('subject').value; 

    // සියලුම විස්තර පුරවලාදැයි බැලීම
    if (!fullNameInput || !emailInput || !passwordInput || !subjectInput) {
        alert("කරුණාකර සියලුම විස්තර ඇතුළත් කරන්න!");
        return;
    }

    // Backend එකට දත්ත යැවීම
    fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            fullName: fullNameInput,
            email: emailInput,
            password: passwordInput,
            enrolledSubject: subjectInput
        })
    })
    .then(res => res.json())
    .then(data => {
        console.log(data);
        if (data.message) {
            alert(data.message);
            window.location.href = 'login.html'; // සාර්ථක නම් Login පේජ් එකට යවනවා
        } else {
            alert(data.error); // වැරැද්දක් ආවොත් ඒක පෙන්වනවා
        }
    })
    .catch(err => {
        console.error("Error:", err);
        alert("සර්වර් එක සම්බන්ධ කරගැනීමට නොහැකි වුණා!");
    });
});