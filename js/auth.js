const STORAGE_USERS_KEY = 'registered_users';

function loadUsers() {
    const saved = localStorage.getItem(STORAGE_USERS_KEY);
    if (saved) {
        return JSON.parse(saved);
    }
    const defaultUsers = [
        { id: 1, login: "admin", password: "admin", name: "Администратор", role: "admin" },
        { id: 2, login: "client", password: "client", name: "Клиент", role: "client" }
    ];
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

function login(login, password) {
    const users = loadUsers();
    const user = users.find(u => u.login === login && u.password === password);
    if (!user) return null;
    return {
        id: user.id,
        login: user.login,
        name: user.name,
        role: user.role
    };
}

function register(login, password, name) {
    const users = loadUsers();
    if (users.find(u => u.login === login)) {
        return { success: false, error: "Пользователь с таким логином уже существует" };
    }
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newUser = {
        id: newId,
        login: login,
        password: password,
        name: name || login,
        role: "client"
    };
    users.push(newUser);
    saveUsers(users);
    return { success: true, user: newUser };
}

function saveUserToStorage(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

function getCurrentUser() {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'index.html';
    }
    return user;
}

function updateUserInfo() {
    const user = getCurrentUser();
    if (user && document.getElementById('userNameSpan')) {
        document.getElementById('userNameSpan').innerText = user.name;
    }
}