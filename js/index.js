const loginPanel = document.getElementById('loginPanel');
const registerPanel = document.getElementById('registerPanel');
const showRegisterLink = document.getElementById('showRegisterLink');
const showLoginLink = document.getElementById('showLoginLink');

showRegisterLink.addEventListener('click', () => {
    loginPanel.classList.add('hidden');
    registerPanel.classList.remove('hidden');
    document.getElementById('registerError').innerText = '';
    document.getElementById('regNameInput').value = '';
    document.getElementById('regLoginInput').value = '';
    document.getElementById('regPasswordInput').value = '';
});

showLoginLink.addEventListener('click', () => {
    registerPanel.classList.add('hidden');
    loginPanel.classList.remove('hidden');
    document.getElementById('loginError').innerText = '';
    document.getElementById('loginInput').value = '';
    document.getElementById('passwordInput').value = '';
});

document.getElementById('loginBtn').addEventListener('click', () => {
    const loginVal = document.getElementById('loginInput').value.trim();
    const passwordVal = document.getElementById('passwordInput').value.trim();
    const user = login(loginVal, passwordVal);
    if (user) {
        saveUserToStorage(user);
        window.location.href = 'dashboard.html';
    } else {
        document.getElementById('loginError').innerText = 'Неверный логин или пароль';
    }
});

document.getElementById('registerBtn').addEventListener('click', () => {
    const name = document.getElementById('regNameInput').value.trim();
    const loginVal = document.getElementById('regLoginInput').value.trim();
    const passwordVal = document.getElementById('regPasswordInput').value;
    if (!loginVal || !passwordVal) {
        document.getElementById('registerError').innerText = 'Заполните логин и пароль';
        return;
    }
    const result = register(loginVal, passwordVal, name);
    if (result.success) {
        document.getElementById('registerError').innerText = '';
        showLoginLink.click();
    } else {
        document.getElementById('registerError').innerText = result.error;
    }
});