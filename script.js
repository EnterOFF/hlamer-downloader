// ==UserScript==
// @name         Hlamer.ru MP4 Link
// @namespace    http://tampermonkey.net/
// @version      15.0
// @description  Добавляет ссылку на MP4 в блок video-counters, берёт url2 если есть
// @author       EnterOFF
// @match        https://hlamer.ru/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=hlamer.ru
// @grant        GM_xmlhttpRequest
// ==/UserScript==

(function() {
    'use strict';

    function getMp4Url(video) {
        // Приоритет: url2 (прямая ссылка на mp4)
        let url = video.getAttribute('url2');
        if (url && url.includes('.mp4')) return url;

        // Затем проверяем src, если это не blob
        url = video.getAttribute('src');
        if (url && url.includes('.mp4') && !url.startsWith('blob:')) return url;

        // Затем проверяем обычный url (если там mp4, а не mpd)
        url = video.getAttribute('url');
        if (url && url.includes('.mp4')) return url;

        // Если ничего не найдено — вернуть null
        return null;
    }

    function addLink() {
        const video = document.getElementById('video-flash');
        const counters = document.getElementById('video-counters');
        if (!video || !counters) return;

        const mp4Url = getMp4Url(video);
        if (!mp4Url) {
            console.warn('[Hlamer] Не найдена ссылка на MP4 (url2, src, url)');
            return;
        }

        if (counters.querySelector('.hlamer-mp4-link')) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'counter';
        wrapper.style.marginLeft = '15px';
        wrapper.style.display = 'inline-block';

        const link = document.createElement('a');
        link.href = mp4Url;
        link.textContent = '⬇️ Скачать MP4';
        link.className = 'hlamer-mp4-link';
        link.title = 'Правой кнопкой → Сохранить ссылку как...';
        link.style.cssText = `
            background: #2c7da0;
            border: none;
            color: white;
            padding: 4px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 13px;
            font-weight: bold;
            text-decoration: none;
            display: inline-block;
            transition: background-color 0.2s ease;
        `;
        link.onmouseenter = () => link.style.backgroundColor = '#1f5e7a';
        link.onmouseleave = () => link.style.backgroundColor = '#2c7da0';

        wrapper.appendChild(link);
        counters.appendChild(wrapper);
        console.log('[Hlamer] Ссылка добавлена, URL:', mp4Url);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(addLink, 500));
    } else {
        setTimeout(addLink, 500);
    }

    const observer = new MutationObserver(() => {
        if (document.getElementById('video-flash') && document.getElementById('video-counters')) {
            addLink();
            observer.disconnect();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 10000);
})();
