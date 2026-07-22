/**
 * OmniTools - Core Utilities
 */

/**
 * Copy text to user clipboard with toast notification
 * @param {string} text Text to copy
 * @param {string} label Notification label
 */
export function copyToClipboard(text, label = 'Teks') {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label} berhasil disalin ke clipboard!`, 'success');
    }).catch(() => {
      fallbackCopy(text, label);
    });
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showToast(`${label} berhasil disalin ke clipboard!`, 'success');
  } catch (err) {
    showToast(`Gagal menyalin ${label}`, 'error');
  }
  document.body.removeChild(textArea);
}

/**
 * Display toast notification
 * @param {string} message 
 * @param {string} type 'info' | 'success' | 'error'
 */
export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type === 'success' ? 'toast-success' : ''}`;
  
  const icon = type === 'success' 
    ? '✓' 
    : type === 'error' ? '✕' : 'ℹ';

  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/**
 * Base name mapping helper
 */
export const BASE_NAMES = {
  2: 'Biner (2)',
  8: 'Oktal (8)',
  10: 'Desimal (10)',
  16: 'Heksadesimal (16)'
};

export function getBaseName(base) {
  return BASE_NAMES[base] || `Basis ${base}`;
}

/**
 * Validate if input string is valid for target base
 * @param {string} str 
 * @param {number} base 
 * @returns {boolean}
 */
export function isValidBaseString(str, base) {
  if (!str || typeof str !== 'string') return false;
  const cleanStr = str.trim().toUpperCase();
  if (cleanStr === '') return false;

  // Handle optional negative sign or decimal point
  const validChars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".slice(0, base);
  const regexStr = `^[-+]?[${validChars}]+(\\.[${validChars}]+)?$`;
  const regex = new RegExp(regexStr);
  return regex.test(cleanStr);
}
