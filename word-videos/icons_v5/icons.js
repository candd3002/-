// thin-line luxury icon set (stroke icons, 24 grid)
const I={
home:'<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9v11.5h13V9"/><path d="M10 20.5v-4.2a2 2 0 0 1 4 0v4.2"/>',
lessons:'<path d="M12 6.8C9.8 5.2 6.6 4.7 3 5.3v13.2c3.6-.6 6.8-.1 9 1.5 2.2-1.6 5.4-2.1 9-1.5V5.3c-3.6-.6-6.8-.1-9 1.5z"/><path d="M12 6.8V20"/>',
quran:'<path d="M12 5.6C10 4.2 7.2 3.8 4 4.3v9.2c3.2-.5 6 0 8 1.4 2-1.4 4.8-1.9 8-1.4V4.3c-3.2-.5-6-.1-8 1.3z"/><path d="M12 5.6v9.3"/><path d="M6 21l12-5.2M18 21 6 15.8"/>',
library:'<rect x="4" y="4" width="3.6" height="16" rx=".8"/><rect x="9.6" y="6" width="3.6" height="14" rx=".8"/><path d="m15.4 6.6 3-.8 3.4 13.6-3 .8z"/><path d="M4 8h3.6M9.6 9.5h3.6"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/>',
mosque:'<path d="M7 20.5v-5.2a5 5 0 0 1 10 0v5.2"/><path d="M12 7.2v3.1"/><path d="M12.9 4.4a1.6 1.6 0 1 0 0 2.4 1.9 1.9 0 0 1 0-2.4z"/><path d="M3.5 20.5V10.8l1-1.8 1 1.8v9.7M18.5 20.5V10.8l1-1.8 1 1.8v9.7"/><path d="M2 20.5h20"/><path d="M10.5 20.5v-2.6a1.5 1.5 0 0 1 3 0v2.6"/>',
hadith:'<path d="M7.5 3.5h10a2 2 0 0 1 2 2V7h-3"/><path d="M7.5 3.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2"/><path d="M7.5 3.5a2 2 0 0 0-2 2V7h4"/><path d="M7.5 20.5h9a2 2 0 0 0 2-2V7"/><path d="M12 10h4M12 13h4M12 16h2.5"/>',
dua:'<path d="M15.8 3.6A8.6 8.6 0 1 0 20.4 17a7 7 0 0 1-4.6-13.4z"/><path d="m17.6 7 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z"/>',
names:'<path d="M12 2.8l2.7 2.7h3.8v3.8l2.7 2.7-2.7 2.7v3.8h-3.8L12 21.2l-2.7-2.7H5.5v-3.8L2.8 12l2.7-2.7V5.5h3.8z"/><path d="M12 7.6l1.3 3.1 3.1 1.3-3.1 1.3L12 16.4l-1.3-3.1L7.6 12l3.1-1.3z"/>',
stories:'<path d="M12 2v2.2"/><path d="M9 4.2h6l1.2 2.6H7.8z"/><path d="M7.8 6.8c-1.3 3.4-1.3 7.2 0 10.4h8.4c1.3-3.2 1.3-7 0-10.4"/><path d="M8.8 17.2 7.8 21h8.4l-1-3.8"/><path d="M12 9.4c1.4 1.3 1.4 3.6 0 5-1.4-1.4-1.4-3.7 0-5z"/>',
tasbih:'<circle cx="12" cy="4.5" r="1.6"/><circle cx="7.2" cy="6.6" r="1.6"/><circle cx="16.8" cy="6.6" r="1.6"/><circle cx="5.2" cy="11.2" r="1.6"/><circle cx="18.8" cy="11.2" r="1.6"/><circle cx="7.2" cy="15.8" r="1.6"/><circle cx="16.8" cy="15.8" r="1.6"/><path d="M12 17.6v4M10.4 21.6h3.2"/>',
review:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.6h-4.6"/><path d="M12 8v4.2l2.8 1.8"/>',
words:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="m3.5 16 5-5 4 4 2.5-2.5 5 5"/><circle cx="15.5" cy="9" r="1.6"/>',
play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
speaker:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
lock:'<rect x="5.5" y="10.5" width="13" height="10" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};
const svg=(n,c="")=>`<svg class="li ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
document.querySelectorAll('[data-l]').forEach(e=>e.insertAdjacentHTML('afterbegin',svg(e.dataset.l)));
