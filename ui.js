// ui.js：纯展示增强。只读取页面上已渲染的数值，不修改任何游戏状态。
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const num = (el) => parseFloat((el && el.textContent || '').replace(/,/g, ''));

    // 涨跌停标尺
    const info = document.querySelector('.limit-price-info');
    if (info) {
        const rail = document.createElement('div');
        rail.className = 'limit-rail';
        rail.setAttribute('aria-hidden', 'true');
        rail.innerHTML = '<i class="limit-rail-fill"></i><i class="limit-rail-mark"></i>';
        info.appendChild(rail);

        const update = () => {
            const price = num($('detail-price'));
            const high = num($('limit-up-price'));
            const low = num($('limit-down-price'));
            const ok = high > low && Number.isFinite(price);
            rail.style.visibility = ok ? 'visible' : 'hidden';
            if (!ok) return;
            const pos = Math.min(100, Math.max(0, (price - low) / (high - low) * 100));
            rail.style.setProperty('--pos', pos.toFixed(2) + '%');
            rail.dataset.dir = pos >= 50 ? 'up' : 'down';
        };
        const observer = new MutationObserver(update);
        ['detail-price', 'limit-up-price', 'limit-down-price'].forEach((id) => {
            if ($(id)) observer.observe($(id), { childList: true, characterData: true, subtree: true });
        });
        update();
    }

    // 五档盘口深度条
    const book = document.querySelector('.detail-quote');
    if (book) {
        const rows = Array.from(book.querySelectorAll('.quote-item'));
        const volume = (row) => {
            const text = row.lastElementChild.textContent;
            const unit = /亿|B/.test(text) ? 1e8 : /万/.test(text) ? 1e4 : /M/.test(text) ? 1e6 : /K/i.test(text) ? 1e3 : 1;
            return (parseFloat(text.replace(/,/g, '')) || 0) * unit;
        };
        const update = () => {
            const values = rows.map(volume);
            const max = Math.max(...values, 1);
            rows.forEach((row, i) => row.style.setProperty('--depth', (values[i] / max * 100).toFixed(1) + '%'));
        };
        new MutationObserver(update).observe(book, { childList: true, characterData: true, subtree: true });
        update();
    }
})();
