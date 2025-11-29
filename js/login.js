const errorMessageDiv = document.getElementById('errorMessage');
const API_BASE = 'http://127.0.0.1:3000/api';


function displayError(message) {
    if (errorMessageDiv) {
        errorMessageDiv.style.backgroundColor = '#6e1d1d';
        errorMessageDiv.style.borderColor = '#c62828';
        errorMessageDiv.style.color = '#c62828';
        errorMessageDiv.textContent = message;
        errorMessageDiv.style.display = 'block';
    }
}


function clearError() {
    if (errorMessageDiv) {
        errorMessageDiv.style.display = 'none';
        errorMessageDiv.textContent = '';
        errorMessageDiv.removeAttribute('style');
    }
}




async function loginUsuario(email, password) {
    clearError();

    try {
        const response = await fetch(`${API_BASE}/auth/login`, { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json(); 

        if (response.ok) {
            console.log("Login Exitoso:", data);

            localStorage.setItem('userToken', data.token);
            localStorage.setItem('userName', data.user.nombre); 
            localStorage.setItem('userId', data.user.id);
            errorMessageDiv.style.backgroundColor = '#1f4a21';
            errorMessageDiv.style.borderColor = '#4CAF50';
            errorMessageDiv.style.color = '#4CAF50';
            errorMessageDiv.textContent = data.message + " Redirigiendo...";
            errorMessageDiv.style.display = 'block';

            setTimeout(() => {
                window.location.href = 'dashboard.html'; 
            }, 1500);

        } else { 
            displayError(data.message || 'Error desconocido al intentar iniciar sesión.');
        }
    } catch (error) {
        console.error('Error de red o conexión:', error); 
        displayError('No se pudo conectar con el servidor. Verifica que el Backend esté corriendo.');
    }
}


document.getElementById('loginForm').addEventListener('submit', function(event) {
    event.preventDefault(); 

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    clearError();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        displayError("Por favor, ingresa un formato de email válido.");
        emailInput.focus();
        return;
    }

    if (password.length < 8) {
        displayError("La contraseña debe tener al menos 8 caracteres.");
        passwordInput.focus();
        return;
    }

    loginUsuario(email, password); 
});