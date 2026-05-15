const user = requireAuth();
if (user && document.getElementById('userNameSpan')) {
    document.getElementById('userNameSpan').innerText = user.name;
}

document.getElementById('logoutLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

let currentEditId = null;

function getBrands() {
    const allBrands = JSON.parse(localStorage.getItem('brands') || '[]');
    const currentUser = getCurrentUser();
    return allBrands.filter(b => b.userId === currentUser?.id);
}

function saveBrands(brands) {
    const allBrands = JSON.parse(localStorage.getItem('brands') || '[]');
    const currentUser = getCurrentUser();
    const otherBrands = allBrands.filter(b => b.userId !== currentUser?.id);
    const merged = [...otherBrands, ...brands];
    localStorage.setItem('brands', JSON.stringify(merged));
}

function addBrand(brand) {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;
    const brands = getBrands();
    const newBrand = {
        id: Date.now(),
        userId: currentUser.id,
        name: brand.name,
        keywords: brand.keywords,
        status: 'active',
        createdAt: new Date().toISOString()
    };
    brands.push(newBrand);
    saveBrands(brands);
    initBrandReviews(brand.name);
    return newBrand;
}

function updateBrand(id, updates) {
    const brands = getBrands();
    const index = brands.findIndex(b => b.id == id);
    if (index !== -1) {
        brands[index] = { ...brands[index], ...updates };
        saveBrands(brands);
        return true;
    }
    return false;
}

function deleteBrand(id) {
    const brands = getBrands();
    const brandToDelete = brands.find(b => b.id == id);
    if (brandToDelete) {
        localStorage.removeItem(`reviews_${brandToDelete.name}`);
    }
    const filtered = brands.filter(b => b.id != id);
    saveBrands(filtered);
}

function initBrandReviews(brandName) {
    const storageKey = `reviews_${brandName}`;
    const existing = localStorage.getItem(storageKey);
    if (existing) return;
    const mockReviews = [
        { title: "Отличный банк", text: "Пользуюсь много лет, всё нравится", rating: "5", review_date: "2025-03-10", pros: "", cons: "" },
        { title: "Долгое обслуживание", text: "Очень большие очереди в отделениях", rating: "2", review_date: "2025-03-15", pros: "", cons: "" },
        { title: "Удобное приложение", text: "Мобильное приложение работает отлично", rating: "4", review_date: "2025-03-20", pros: "", cons: "" },
        { title: "Комиссии большие", text: "Платные услуги, которые раньше были бесплатными", rating: "3", review_date: "2025-04-01", pros: "", cons: "" },
        { title: "Отличная поддержка", text: "Операторы быстро решают проблемы", rating: "5", review_date: "2025-04-05", pros: "", cons: "" },
        { title: "Кредит одобрили быстро", text: "Рассмотрение за 5 минут, спасибо", rating: "5", review_date: "2025-04-10", pros: "", cons: "" },
        { title: "Карта не пришла вовремя", text: "Ждал доставку 2 недели", rating: "2", review_date: "2025-04-12", pros: "", cons: "" },
        { title: "Кэшбек хороший", text: "Возвращают много, спасибо", rating: "4", review_date: "2025-04-15", pros: "", cons: "" },
        { title: "Приложение виснет", text: "Последнее обновление сломалось", rating: "2", review_date: "2025-04-18", pros: "", cons: "" },
        { title: "Всё супер", text: "Пользуюсь 5 лет, рекомендую", rating: "5", review_date: "2025-04-20", pros: "", cons: "" }
    ];
    localStorage.setItem(storageKey, JSON.stringify(mockReviews));
}

function getReviewsForBrand(brandName) {
    const storageKey = `reviews_${brandName}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved);
    return [];
}

function loadBrands() {
    const container = document.getElementById('brandsList');
    if (!container) return;
    const brands = getBrands();
    if (brands.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">Нет добавленных брендов</p>';
        return;
    }
    container.innerHTML = brands.map(brand => `
        <div class="brand-card">
            <div class="brand-info">
                <h3>${escapeHtml(brand.name)}</h3>
                <p>Ключевые слова: ${escapeHtml(brand.keywords)}</p>
                <p style="font-size: 12px;">Статус: ${brand.status === 'active' ? 'Активен' : 'Приостановлен'}</p>
            </div>
            <div class="brand-actions">
                <button onclick="editBrand(${brand.id})">✏️</button>
                <button onclick="deleteBrandHandler(${brand.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

function openModal(editMode = false) {
    const modal = document.getElementById('brandModal');
    if (modal) modal.style.display = 'flex';
    const title = document.getElementById('modalTitle');
    if (title) title.textContent = editMode ? 'Редактировать бренд' : 'Добавить бренд';
}

function closeModal() {
    const modal = document.getElementById('brandModal');
    if (modal) modal.style.display = 'none';
    const nameInput = document.getElementById('brandName');
    const keywordsInput = document.getElementById('brandKeywords');
    if (nameInput) nameInput.value = '';
    if (keywordsInput) keywordsInput.value = '';
    currentEditId = null;
}

function editBrand(id) {
    const brands = getBrands();
    const brand = brands.find(b => b.id == id);
    if (brand) {
        currentEditId = id;
        const nameInput = document.getElementById('brandName');
        const keywordsInput = document.getElementById('brandKeywords');
        if (nameInput) nameInput.value = brand.name;
        if (keywordsInput) keywordsInput.value = brand.keywords;
        openModal(true);
    }
}

function deleteBrandHandler(id) {
    if (confirm('Удалить этот бренд? Все отзывы по нему тоже будут удалены.')) {
        deleteBrand(id);
        loadBrands();
    }
}

function saveBrand() {
    const nameInput = document.getElementById('brandName');
    const keywordsInput = document.getElementById('brandKeywords');
    if (!nameInput || !keywordsInput) return;
    const name = nameInput.value.trim();
    const keywords = keywordsInput.value.trim();
    if (!name) {
        alert('Введите название бренда');
        return;
    }
    if (currentEditId) {
        updateBrand(currentEditId, { name, keywords });
    } else {
        addBrand({ name, keywords });
    }
    closeModal();
    loadBrands();
}

document.getElementById('addBtn')?.addEventListener('click', () => openModal(false));
document.getElementById('saveBrandBtn')?.addEventListener('click', saveBrand);
document.getElementById('cancelBtn')?.addEventListener('click', closeModal);
document.getElementById('backBtn')?.addEventListener('click', () => {
    window.location.href = 'dashboard.html';
});

loadBrands();