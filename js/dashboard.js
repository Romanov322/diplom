const user = requireAuth();
if (user && document.getElementById('userNameSpan')) {
    document.getElementById('userNameSpan').innerText = user.name;
}

document.getElementById('logoutLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

let currentReviews = [];

function getReviewsFromStorage(brand) {
    const storageKey = `reviews_${brand}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
        return JSON.parse(saved);
    }
    const mock = [
        { title: "Отличный банк", text: "Пользуюсь много лет, всё нравится", rating: "5", review_date: "2025-03-10" },
        { title: "Долгое обслуживание", text: "Очень большие очереди", rating: "2", review_date: "2025-03-15" },
        { title: "Удобное приложение", text: "Мобильное приложение работает отлично", rating: "4", review_date: "2025-03-20" },
        { title: "Комиссии большие", text: "Платные услуги, которые раньше были бесплатными", rating: "3", review_date: "2025-04-01" }
    ];
    localStorage.setItem(storageKey, JSON.stringify(mock));
    return mock;
}

async function fetchReviews(brand, fromDate, toDate) {
    let reviews = getReviewsFromStorage(brand);
    if (fromDate) reviews = reviews.filter(r => r.review_date >= fromDate);
    if (toDate) reviews = reviews.filter(r => r.review_date <= toDate);
    currentReviews = reviews;
    return reviews;
}

async function fetchWords(brand) {
    const reviews = getReviewsFromStorage(brand);
    const wordFreq = {};
    reviews.forEach(review => {
        const words = (review.title + ' ' + review.text).toLowerCase().split(/\s+/);
        words.forEach(word => {
            if (word.length > 3 && !['что', 'это', 'все', 'очень', 'много', 'также'].includes(word)) {
                wordFreq[word] = (wordFreq[word] || 0) + 1;
            }
        });
    });
    return Object.entries(wordFreq)
        .map(([word, frequency]) => ({ word, frequency }))
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 10);
}

function updateMetrics(reviews) {
    const total = reviews.length;
    if (!total) {
        document.getElementById('totalCount').innerText = "0";
        document.getElementById('avgRating').innerText = "-";
        document.getElementById('positivePercent').innerText = "0%";
        document.getElementById('negativePercent').innerText = "0%";
        return;
    }
    const sumRating = reviews.reduce((s, r) => s + (parseFloat(r.rating) || 0), 0);
    const avg = (sumRating / total).toFixed(1);
    const positive = reviews.filter(r => (parseFloat(r.rating) || 0) >= 4).length;
    const negative = reviews.filter(r => (parseFloat(r.rating) || 0) <= 2).length;
    document.getElementById('totalCount').innerText = total;
    document.getElementById('avgRating').innerText = avg;
    document.getElementById('positivePercent').innerText = `${(positive / total * 100).toFixed(1)}%`;
    document.getElementById('negativePercent').innerText = `${(negative / total * 100).toFixed(1)}%`;
}

function renderReviews(reviews) {
    const tbody = document.getElementById('reviewsBody');
    if (!reviews.length) {
        tbody.innerHTML = '<tr><td colspan="4" class="loading">Нет отзывов</td></tr>';
        return;
    }
    tbody.innerHTML = reviews.map(r => `
        <tr>
            <td><strong>${escapeHtml(r.title || 'Без заголовка')}</strong></td>
            <td>${escapeHtml((r.text || '').substring(0, 180))}${(r.text || '').length > 180 ? '…' : ''}</td>
            <td>${r.rating || '-'}</td>
            <td>${r.review_date || '-'}</td>
        </tr>
    `).join('');
}

function renderWords(words) {
    const container = document.getElementById('wordsContainer');
    if (!words || !words.length) {
        container.innerHTML = '<div class="word-tag">нет данных</div>';
        return;
    }
    container.innerHTML = words.map(w => `<div class="word-tag">${escapeHtml(w.word)} (${w.frequency})</div>`).join('');
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

async function refreshDashboard() {
    const brand = document.getElementById('brandSelect').value;
    const from = document.getElementById('dateFrom').value;
    const to = document.getElementById('dateTo').value;
    document.getElementById('reviewsBody').innerHTML = '<tr><td colspan="4" class="loading">Загрузка...</td></tr>';
    const reviews = await fetchReviews(brand, from, to);
    updateMetrics(reviews);
    renderReviews(reviews);
    const words = await fetchWords(brand);
    renderWords(words);
}

function exportToExcel() {
    if (!currentReviews.length) return alert("Нет данных");
    const headers = ["Заголовок","Текст","Рейтинг","Дата"];
    const rows = currentReviews.map(r => [r.title || "", (r.text || "").replace(/\n/g, " "), r.rating || "", r.review_date || ""]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "отзывы.csv";
    link.click();
    URL.revokeObjectURL(link.href);
}

function exportToPdf() {
    if (!currentReviews.length) return alert("Нет данных");
    const brand = document.getElementById('brandSelect').value;
    const win = window.open();
    win.document.write(`
        <html><head><title>Отзывы ${brand}</title>
        <style>body{font-family:sans-serif;padding:20px;} td{border:1px solid #ccc;padding:8px;}</style>
        </head><body><h1>Отзывы: ${brand}</h1><p>Всего: ${currentReviews.length}</p><table>
        ${currentReviews.map(r => `<tr><td><strong>${escapeHtml(r.title)}</strong><br>${escapeHtml(r.text)}</td><td>⭐ ${r.rating}<br>${r.review_date}</td></tr>`).join('')}
        </table></body></html>
    `);
    win.document.close();
    win.print();
}

document.getElementById('applyFilterBtn')?.addEventListener('click', refreshDashboard);
document.getElementById('exportExcelBtn')?.addEventListener('click', exportToExcel);
document.getElementById('exportPdfBtn')?.addEventListener('click', exportToPdf);
document.getElementById('brandSelect')?.addEventListener('change', refreshDashboard);

refreshDashboard();