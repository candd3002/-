const F={
home:'<path d="M12 2.8 2 11.2h3V20.5h5.2v-5.4h3.6v5.4H19V11.2h3z"/>',
book:'<path d="M1.8 5.2c3.6-1.7 7.2-1.5 9.4 1.2v14c-2.2-2.1-5.8-2.3-9.4-.9zM22.2 5.2c-3.6-1.7-7.2-1.5-9.4 1.2v14c2.2-2.1 5.8-2.3 9.4-.9z"/>',
quran:'<path d="M2 4.6c3.6-1.4 7-1 9.2 1.6v10.6C9 14.4 5.6 14 2 15.4zM22 4.6c-3.6-1.4-7-1-9.2 1.6v10.6c2.2-2.4 5.6-2.8 9.2-1.4z"/><path d="M3 22l9-4.6 9 4.6-1.4 1L12 19.3 4.4 23z"/>',
kitab:'<rect x="2.5" y="3" width="4.6" height="18" rx="1.2"/><rect x="8.4" y="5" width="4.6" height="16" rx="1.2"/><rect x="14.3" y="3.6" width="4.4" height="17.6" rx="1.2" transform="rotate(-12 16.5 12)"/>',
sliders:'<rect x="3" y="5.6" width="18" height="2.8" rx="1.4"/><rect x="3" y="15.6" width="18" height="2.8" rx="1.4"/><circle cx="15.5" cy="7" r="3.2"/><circle cx="8.5" cy="17" r="3.2"/>',
play:'<path d="M7 4.5v15l12.5-7.5z"/>',
spk:'<path d="M3 9h4l5-4.5v15L7 15H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
chev:'<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
scroll:'<path d="M6 3h12a2.5 2.5 0 0 1 0 5h-1v11a2 2 0 0 1-2 2H5.5a2.5 2.5 0 0 1 0-5H6z"/>',
moon:'<path d="M14.5 2.5a9.5 9.5 0 1 0 7 15.6A8 8 0 0 1 14.5 2.5z"/>',
star8:'<path d="M12 1.5 14.7 5h4.4l.4 4.4L23 12l-3.5 2.6-.4 4.4h-4.4L12 22.5 9.3 19H4.9l-.4-4.4L1 12l3.5-2.6.4-4.4h4.4z"/>',
lamp:'<rect x="9" y="1.5" width="6" height="2.5" rx="1"/><path d="M7 5.5h10l-1.2 11.5H8.2z"/><rect x="5.5" y="18" width="13" height="3.5" rx="1.2"/>',
mosque:'<path d="M4 20.5v-6.5a8 8 0 0 1 16 0v6.5z"/><rect x="11" y="1.8" width="2" height="5" rx="1"/><rect x="2" y="19.5" width="20" height="2.5" rx="1"/>',
};
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',`<svg class="i" viewBox="0 0 24 24">${F[e.dataset.i]}</svg>`));
const NAV=`<a data-i="home">باش بەت</a><a data-i="book">دەرسلەر</a><a data-i="quran">قۇرئان</a><a data-i="kitab">كۈتۈپخانا</a><a data-i="sliders">تەڭشەك</a>`;
document.querySelectorAll('.nav').forEach(n=>{n.innerHTML=NAV;n.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',`<svg class="i" viewBox="0 0 24 24">${F[e.dataset.i]}</svg>`));const k=+(n.dataset.on||0);n.children[k].classList.add('on')});
Object.assign(F,{
repeat:'<path d="M5 12a7 7 0 0 1 12-4.9l2 2M19 3.8v5.4h-5.4M19 12a7 7 0 0 1-12 4.9l-2-2M5 20.2v-5.4h5.4" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
letter:'<path d="M4 18h16M7 14c0-4 2-7 5-7s5 3 5 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="20.5" r="1.6"/>',
pic:'<path fill-rule="evenodd" d="M5.5 3.5h13a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3zM5 17.5h14l-4.5-5.5-3 3.5-2.2-2.2zM8.5 7.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
chat:'<path d="M3 4h18v12.5H10.5L5 21v-4.5H3z"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
heart:'<path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/>',
});
document.querySelectorAll('[data-j]').forEach(e=>e.insertAdjacentHTML('afterbegin',`<svg class="i" viewBox="0 0 24 24">${F[e.dataset.j]}</svg>`));
