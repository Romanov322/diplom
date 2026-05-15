const user = requireAuth();
if (user && document.getElementById('userNameSpan')) {
    document.getElementById('userNameSpan').innerText = user.name;
}

document.getElementById('logoutLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

const brands = JSON.parse(localStorage.getItem('brands') || '[]');
const container = document.getElementById('brandsList');

if (brands.length) {
    container.innerHTML = brands.map(b => `
        <div class="brand-item">
            <div><strong>${escapeHtml(b.name)}</strong><br><span style="font-size:12px;color:#6b7280;">${b.keywords || ''}</span></div>
            <span>Активен</span>
        </div>
    `).join('');
} else {
    container.innerHTML = '<p style="padding:20px;text-align:center;color:#999;">У вас пока нет брендов. Добавьте первый!</p>';
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}