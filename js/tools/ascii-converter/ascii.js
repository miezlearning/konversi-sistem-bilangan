/**
 * OmniTools - ASCII & Text Converter Module
 * Converts Text to/from ASCII Decimal, Hexadecimal, Binary, and Octal.
 */

import { copyToClipboard, showToast } from '../../core/utils.js';

export function renderAsciiConverterUI(container) {
  let mode = 'text-to-code'; // 'text-to-code' | 'code-to-text'
  let targetFormat = 'hex'; // 'dec' | 'hex' | 'bin' | 'oct'

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <div class="card-title">
            <i class="fas fa-font"></i> Konverter Teks & Kode ASCII
          </div>
          <span class="badge">Text & ASCII</span>
        </div>

        <div style="display: flex; gap: 16px; margin-bottom: 20px; flex-wrap: wrap;">
          <div class="form-group" style="flex: 1; min-width: 200px; margin: 0;">
            <label class="form-label">Mode Konversi</label>
            <select id="select-ascii-mode" class="form-select">
              <option value="text-to-code" selected>Teks / Karakter → Kode ASCII</option>
              <option value="code-to-text">Kode ASCII → Teks / Karakter</option>
            </select>
          </div>

          <div class="form-group" style="flex: 1; min-width: 200px; margin: 0;">
            <label class="form-label">Format Kode</label>
            <select id="select-ascii-format" class="form-select">
              <option value="hex" selected>Heksadesimal (Contoh: 48 65 6C 6C 6F)</option>
              <option value="dec">Desimal (Contoh: 72 101 108 108 111)</option>
              <option value="bin">Biner (Contoh: 01001000 01100101)</option>
              <option value="oct">Oktal (Contoh: 110 145 154 154 157)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" id="label-ascii-input">Input Teks:</label>
          <textarea id="input-ascii-text" class="form-input" rows="3" placeholder="Ketik teks di sini... (Contoh: Hello World)"></textarea>
        </div>

        <div class="preset-list" style="margin-top: 10px;">
          <span style="font-size: 0.8rem; color: var(--text-dim); margin-right: 8px;">Contoh Teks:</span>
          <button class="preset-chip ascii-preset" data-val="Hello World!">Hello World!</button>
          <button class="preset-chip ascii-preset" data-val="Teknik Informatika">Teknik Informatika</button>
          <button class="preset-chip ascii-preset" data-val="ASCII 8421">ASCII 8421</button>
          <button class="preset-chip ascii-preset" data-val="72 101 108 108 111">72 101 108 108 111 (Dec → Teks)</button>
        </div>
      </div>

      <!-- Result Card & Detail Breakdown -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <i class="fas fa-list-ol"></i> Hasil & Tabel Rincian ASCII Per Karakter
          </div>
          <button id="btn-copy-ascii-result" class="btn btn-secondary btn-sm">
            <i class="far fa-copy"></i> Salin Hasil
          </button>
        </div>

        <div class="result-display-card" style="margin-bottom: 24px;">
          <div style="font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase;">Hasil Konversi Utama:</div>
          <div id="output-ascii-result" class="result-main-value" style="font-size: 1.6rem; min-height: 48px;">-</div>
        </div>

        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Karakter</th>
                <th>ASCII Desimal</th>
                <th>Heksadesimal</th>
                <th>Biner (8-bit)</th>
                <th>Oktal</th>
              </tr>
            </thead>
            <tbody id="ascii-breakdown-tbody">
              <tr><td colspan="6" style="text-align: center; color: var(--text-dim);">Ketik input untuk melihat rincian tabel ASCII.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // DOM elements
  const modeSelect = container.querySelector('#select-ascii-mode');
  const formatSelect = container.querySelector('#select-ascii-format');
  const asciiInput = container.querySelector('#input-ascii-text');
  const labelInput = container.querySelector('#label-ascii-input');
  const outputResult = container.querySelector('#output-ascii-result');
  const tbody = container.querySelector('#ascii-breakdown-tbody');
  const copyBtn = container.querySelector('#btn-copy-ascii-result');

  function updateInputPlaceholder() {
    if (mode === 'text-to-code') {
      labelInput.textContent = 'Input Teks / Karakter:';
      asciiInput.placeholder = 'Ketik teks di sini... (Contoh: Hello World)';
    } else {
      labelInput.textContent = `Input Kode ASCII (${targetFormat.toUpperCase()} dipisahkan spasi):`;
      if (targetFormat === 'hex') asciiInput.placeholder = 'Contoh: 48 65 6C 6C 6F';
      else if (targetFormat === 'dec') asciiInput.placeholder = 'Contoh: 72 101 108 108 111';
      else if (targetFormat === 'bin') asciiInput.placeholder = 'Contoh: 01001000 01100101';
      else asciiInput.placeholder = 'Contoh: 110 145 154 154 157';
    }
  }

  function processConversion() {
    const input = asciiInput.value;
    if (!input) {
      outputResult.textContent = '-';
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-dim);">Ketik input untuk melihat rincian tabel ASCII.</td></tr>`;
      return;
    }

    if (mode === 'text-to-code') {
      // Text -> Code
      const charArr = input.split('');
      const rows = [];
      const codes = [];

      charArr.forEach((ch, idx) => {
        const dec = ch.charCodeAt(0);
        const hex = dec.toString(16).toUpperCase().padStart(2, '0');
        const bin = dec.toString(2).padStart(8, '0');
        const oct = dec.toString(8).padStart(3, '0');

        let codeVal = hex;
        if (targetFormat === 'dec') codeVal = dec.toString();
        else if (targetFormat === 'bin') codeVal = bin;
        else if (targetFormat === 'oct') codeVal = oct;

        codes.push(codeVal);

        const displayChar = ch === ' ' ? '<em style="color: var(--accent-amber);">(Spasi)</em>' : (ch === '\n' ? '<em style="color: var(--accent-pink);">(Newline)</em>' : ch);

        rows.push(`
          <tr>
            <td>${idx + 1}</td>
            <td><strong style="color: var(--primary); font-size: 1.1rem;">${displayChar}</strong></td>
            <td><code>${dec}</code></td>
            <td><code style="color: var(--accent-amber);">${hex}</code></td>
            <td><code style="color: var(--primary);">${bin}</code></td>
            <td><code>${oct}</code></td>
          </tr>
        `);
      });

      outputResult.textContent = codes.join(' ');
      tbody.innerHTML = rows.join('');

    } else {
      // Code -> Text
      const parts = input.trim().split(/\s+/);
      const rows = [];
      let resultText = '';

      parts.forEach((p, idx) => {
        let dec = NaN;
        if (targetFormat === 'hex') dec = parseInt(p, 16);
        else if (targetFormat === 'dec') dec = parseInt(p, 10);
        else if (targetFormat === 'bin') dec = parseInt(p, 2);
        else if (targetFormat === 'oct') dec = parseInt(p, 8);

        if (!isNaN(dec) && dec >= 0 && dec <= 255) {
          const ch = String.fromCharCode(dec);
          resultText += ch;

          const hex = dec.toString(16).toUpperCase().padStart(2, '0');
          const bin = dec.toString(2).padStart(8, '0');
          const oct = dec.toString(8).padStart(3, '0');

          const displayChar = ch === ' ' ? '<em style="color: var(--accent-amber);">(Spasi)</em>' : ch;

          rows.push(`
            <tr>
              <td>${idx + 1}</td>
              <td><strong style="color: var(--primary); font-size: 1.1rem;">${displayChar}</strong></td>
              <td><code>${dec}</code></td>
              <td><code style="color: var(--accent-amber);">${hex}</code></td>
              <td><code style="color: var(--primary);">${bin}</code></td>
              <td><code>${oct}</code></td>
            </tr>
          `);
        } else {
          rows.push(`
            <tr>
              <td>${idx + 1}</td>
              <td colspan="5" style="color: var(--accent-pink);">Input '${p}' tidak valid untuk ${targetFormat.toUpperCase()}</td>
            </tr>
          `);
        }
      });

      outputResult.textContent = resultText || '-';
      tbody.innerHTML = rows.join('');
    }
  }

  // Bind Events
  modeSelect.addEventListener('change', (e) => {
    mode = e.target.value;
    updateInputPlaceholder();
    processConversion();
  });

  formatSelect.addEventListener('change', (e) => {
    targetFormat = e.target.value;
    updateInputPlaceholder();
    processConversion();
  });

  asciiInput.addEventListener('input', () => processConversion());

  copyBtn.addEventListener('click', () => {
    const res = outputResult.textContent;
    if (res && res !== '-') {
      copyToClipboard(res, 'Hasil ASCII');
    }
  });

  container.querySelectorAll('.ascii-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.val;
      if (val.startsWith('72 101')) {
        mode = 'code-to-text';
        targetFormat = 'dec';
        modeSelect.value = mode;
        formatSelect.value = targetFormat;
        asciiInput.value = val;
      } else {
        mode = 'text-to-code';
        modeSelect.value = mode;
        asciiInput.value = val;
      }
      updateInputPlaceholder();
      processConversion();
    });
  });

  // Initial setup
  asciiInput.value = 'Hello World!';
  processConversion();
}
