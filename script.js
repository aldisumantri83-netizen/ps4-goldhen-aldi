const CACHE_NAME = 'orbit-ps4-host-v2';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.webmanifest',
  './payloads/goldhen.bin'
];

const button = document.getElementById('cache-button');
const buttonLabel = document.getElementById('button-label');
const title = document.getElementById('state-title');
const detail = document.getElementById('state-detail');
const message = document.getElementById('message');
const pulse = document.getElementById('pulse');
const fileState = document.getElementById('file-state');

function showReady() {
  title.textContent = 'CACHE READY';
  detail.textContent = 'Halaman dan GoldHEN BIN tersimpan di cache browser.';
  pulse.classList.add('ready');
  fileState.textContent = 'CACHED';
  fileState.classList.add('ready');
  buttonLabel.textContent = 'CACHE READY';
  button.disabled = true;
}

async function cachePackage() {
  button.disabled = true;
  buttonLabel.textContent = 'CACHING...';
  title.textContent = 'SAVING OFFLINE FILES';
  detail.textContent = 'Sedang menyimpan halaman, aset, dan payload.';
  message.textContent = 'Jangan tutup browser sampai proses selesai.';
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(FILES_TO_CACHE);
    showReady();
    message.textContent = 'CACHE DONE. Keluar dari browser PS4, lalu buka kembali halaman ini untuk memuat cache.';
  } catch (error) {
    button.disabled = false;
    buttonLabel.textContent = 'RETRY CACHE';
    title.textContent = 'CACHE FAILED';
    detail.textContent = 'Sebagian file gagal disimpan. Periksa koneksi lalu coba lagi.';
    message.textContent = 'Error: ' + error.message;
  }
}

button.addEventListener('click', cachePackage);

async function initialize() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) {
    title.textContent = 'OFFLINE CACHE UNSUPPORTED';
    detail.textContent = 'Browser ini tidak mendukung fitur cache yang diperlukan.';
    button.disabled = true;
    buttonLabel.textContent = 'NOT SUPPORTED';
    message.textContent = 'Cache offline tidak dapat diaktifkan pada browser ini.';
    return;
  }
  try {
    await navigator.serviceWorker.register('./sw.js');
    const cache = await caches.open(CACHE_NAME);
    const cachedPayload = await cache.match('./payloads/goldhen.bin');
    const cachedIndex = await cache.match('./index.html');
    if (cachedPayload && cachedIndex) {
      showReady();
      message.textContent = 'Cache ditemukan. Halaman dan payload tersedia secara offline.';
    } else {
      title.textContent = 'CACHE NOT INITIALIZED';
      detail.textContent = 'Tekan tombol untuk menyimpan file host.';
      message.textContent = 'Koneksi internet diperlukan untuk cache pertama kali.';
    }
  } catch (error) {
    title.textContent = 'CACHE INITIALIZATION ERROR';
    detail.textContent = 'Browser gagal mengaktifkan penyimpanan offline.';
    message.textContent = error.message;
  }
}
initialize();
