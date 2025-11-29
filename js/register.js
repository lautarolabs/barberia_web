document.getElementById('registerForm').addEventListener('submit', function(event) {
    event.preventDefault(); 

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    const errorMessageDiv = document.getElementById('errorMessage');

    function displayError(message) {
        errorMessageDiv.textContent = message;
        errorMessageDiv.style.display = 'block';
        errorMessageDiv.style.backgroundColor = '#6e1d1d'; // Color de error
    }

    function clearError() {
        errorMessageDiv.style.display = 'none';
        errorMessageDiv.textContent = '';
    }

    clearError();

    // Validación Básica de Frontend 
    // Contraseñas deben coincidir
    if (password !== confirmPassword) {
        displayError("Las contraseñas no coinciden.");
        return;
    }

    // Longitud mínima 
    if (password.length < 8) {
        displayError("La contraseña debe tener al menos 8 caracteres.");
        return;
    }

    // Si las validaciones básicas pasan, llama a la API de registro
    registerUser(nombre, email, password);
});


async function registerUser(nombre, email, password) {
    const errorMessageDiv = document.getElementById('errorMessage');
    
    try {
        // Apuntando al endpoint de registro
        const response = await fetch('http://127.0.0.1:3000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre, email, password })
        });

        const data = await response.json();

        if (response.ok) { 
            console.log("Registro Exitoso:", data);
            errorMessageDiv.style.backgroundColor = '#1f4a21';
            errorMessageDiv.style.color = '#4CAF50';
            errorMessageDiv.textContent = data.message + " Redirigiendo...";
            errorMessageDiv.style.display = 'block';

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);

        } else { 

            displayError(data.message || 'Error desconocido durante el registro.');
        }

    } catch (error) {
        console.error('Error de red o conexión:', error);
        displayError('No se pudo conectar con el servidor.');
    }
}