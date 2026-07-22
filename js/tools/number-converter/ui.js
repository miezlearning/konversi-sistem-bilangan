/**
 * OmniTools - Number System Converter UI Controller
 * Renders interactive UI, method tabs, step visualizers, and preset handlers.
 */

import { convertBase, getAvailableMethods } from './converter.js';
import { generateMethodSteps } from './methods.js';
import { getBaseName, isValidBaseString, copyToClipboard } from '../../core/utils.js';

export function renderNumberConverterUI(container) {
  let state = {
    sourceBase: 10,
    targetBase: 2,
    inputValue: '255',
    activeMethodId: 'division'
  };

  container.innerHTML = `
    <div class="animate-fade-in">
      <!-- Input Controls Section -->
      <div class="converter-grid">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <i class="fas fa-sliders-h"></i> Input & Pilih Basis
            </div>
            <span class="badge">Live Converter</span>
          </div>

          <div class="base-swap-wrapper">
            <div class="form-group" style="flex: 1; margin: 0;">
              <label class="form-label">Basis Asal (Source)</label>
              <select id="select-source-base" class="form-select">
                <option value="2">Biner (Base 2)</option>
                <option value="8">Oktal (Base 8)</option>
                <option value="10" selected>Desimal (Base 10)</option>
                <option value="16">Heksadesimal (Base 16)</option>
              </select>
            </div>

            <button id="btn-swap-bases" class="swap-btn" title="Tukar Basis Asal & Tujuan">
              <i class="fas fa-exchange-alt"></i>
            </button>

            <div class="form-group" style="flex: 1; margin: 0;">
              <label class="form-label">Basis Tujuan (Target)</label>
              <select id="select-target-base" class="form-select">
                <option value="2" selected>Biner (Base 2)</option>
                <option value="8">Oktal (Base 8)</option>
                <option value="10">Desimal (Base 10)</option>
                <option value="16">Heksadesimal (Base 16)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">
              <span>Masukkan Nilai</span>
              <span id="input-base-hint" style="color: var(--primary); font-size: 0.75rem;">Allowed: 0-9</span>
            </label>
            <input type="text" id="input-number-value" class="form-input" placeholder="Contoh: 255" value="${state.inputValue}" autocomplete="off" spellcheck="false" />
            <div id="input-error-hint" class="error-hint" style="display: none;"></div>
          </div>

          <div>
            <span class="form-label">Contoh Preset Cepat:</span>
            <div class="preset-list">
              <button class="preset-chip" data-val="255" data-src="10" data-tgt="2">255 (10) → Biner</button>
              <button class="preset-chip" data-val="AF" data-src="16" data-tgt="2">AF (16) → Biner</button>
              <button class="preset-chip" data-val="101101" data-src="2" data-tgt="10">101101 (2) → Desimal</button>
              <button class="preset-chip" data-val="754" data-src="8" data-tgt="10">754 (8) → Desimal</button>
              <button class="preset-chip" data-val="1F4" data-src="16" data-tgt="8">1F4 (16) → Oktal</button>
            </div>
          </div>
        </div>

        <!-- Result Display Card -->
        <div class="result-display-card">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Hasil Konversi</span>
            <button id="btn-copy-result" class="btn btn-secondary btn-sm" title="Salin Hasil">
              <i class="far fa-copy"></i> Salin
            </button>
          </div>

          <div id="result-output-value" class="result-main-value">11111111</div>

          <div class="result-sub-info">
            <div class="info-tag">Forma: <strong id="tag-format">255₍₁₀₎ = 11111111₍₂₎</strong></div>
            <div class="info-tag">Panjang: <strong id="tag-length">8 Digit</strong></div>
          </div>

          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border-color);">
            <div style="font-size: 0.8rem; color: var(--text-dim); margin-bottom: 8px;">Pilihan Ringkasan Basis Lain:</div>
            <div id="other-bases-preview" style="display: flex; gap: 8px; flex-wrap: wrap;"></div>
          </div>
        </div>
      </div>

      <!-- Multi-Method Calculations Section -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <i class="fas fa-graduation-cap"></i> Tahapan Perhitungan & Multi-Metode
          </div>
          <button id="btn-copy-steps" class="btn btn-secondary btn-sm">
            <i class="far fa-file-alt"></i> Salin Langkah
          </button>
        </div>

        <!-- Method Tabs -->
        <div id="method-tabs-container" class="method-tabs"></div>

        <!-- Method Information Banner -->
        <div id="method-info-banner" class="method-info-banner"></div>

        <!-- Steps Content Area -->
        <div id="steps-output-container" class="steps-container"></div>
      </div>
    </div>
  `;

  // DOM References
  const srcSelect = container.querySelector('#select-source-base');
  const tgtSelect = container.querySelector('#select-target-base');
  const swapBtn = container.querySelector('#btn-swap-bases');
  const valInput = container.querySelector('#input-number-value');
  const inputHint = container.querySelector('#input-base-hint');
  const errorHint = container.querySelector('#input-error-hint');
  
  const resultOutput = container.querySelector('#result-output-value');
  const tagFormat = container.querySelector('#tag-format');
  const tagLength = container.querySelector('#tag-length');
  const otherBasesPreview = container.querySelector('#other-bases-preview');
  
  const copyResultBtn = container.querySelector('#btn-copy-result');
  const copyStepsBtn = container.querySelector('#btn-copy-steps');
  
  const methodTabsContainer = container.querySelector('#method-tabs-container');
  const methodInfoBanner = container.querySelector('#method-info-banner');
  const stepsOutputContainer = container.querySelector('#steps-output-container');

  // Update Input Allowed Hint
  function updateAllowedHint() {
    const b = state.sourceBase;
    let hint = 'Allowed: 0-1';
    if (b === 8) hint = 'Allowed: 0-7';
    else if (b === 10) hint = 'Allowed: 0-9';
    else if (b === 16) hint = 'Allowed: 0-9, A-F';
    else hint = `Allowed: Base ${b} digits`;
    inputHint.textContent = hint;
  }

  // Update Method Tabs List
  function updateMethodTabs() {
    const available = getAvailableMethods(state.sourceBase, state.targetBase);
    
    // Ensure activeMethodId is valid
    if (!available.some(m => m.id === state.activeMethodId)) {
      state.activeMethodId = available[0].id;
    }

    methodTabsContainer.innerHTML = available.map(m => `
      <button class="method-tab-btn ${m.id === state.activeMethodId ? 'active' : ''}" data-method="${m.id}">
        <i class="fas ${getMethodIcon(m.id)}"></i> ${m.name}
      </button>
    `).join('');

    // Bind tab clicks
    methodTabsContainer.querySelectorAll('.method-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeMethodId = btn.dataset.method;
        updateMethodTabs();
        recalculate();
      });
    });
  }

  function getMethodIcon(id) {
    switch (id) {
      case 'division': return 'fa-divide';
      case 'weighting_8421': return 'fa-layer-group';
      case 'polynomial': return 'fa-square-root-alt';
      case 'horner': return 'fa-bolt';
      case 'indirect': return 'fa-route';
      default: return 'fa-calculator';
    }
  }

  // Recalculate and update UI
  function recalculate() {
    const rawVal = valInput.value.trim();
    state.inputValue = rawVal;

    if (!rawVal) {
      resultOutput.textContent = '-';
      tagFormat.textContent = '-';
      tagLength.textContent = '0 Digit';
      stepsOutputContainer.innerHTML = '<div style="color: var(--text-dim); text-align: center; padding: 20px;">Masukkan angka untuk melihat tahapan perhitungan.</div>';
      errorHint.style.display = 'none';
      valInput.classList.remove('is-invalid');
      return;
    }

    // Validate Input
    if (!isValidBaseString(rawVal, state.sourceBase)) {
      valInput.classList.add('is-invalid');
      errorHint.style.display = 'flex';
      errorHint.innerHTML = `<i class="fas fa-exclamation-circle"></i> Karakter '${rawVal}' mengandung digit yang tidak valid untuk ${getBaseName(state.sourceBase)}`;
      resultOutput.textContent = 'Invalid Input';
      stepsOutputContainer.innerHTML = `<div style="color: var(--accent-pink); padding: 20px; text-align: center;">Perbaiki input terlebih dahulu.</div>`;
      return;
    }

    valInput.classList.remove('is-invalid');
    errorHint.style.display = 'none';

    try {
      // 1. Calculate Main Result
      const result = convertBase(rawVal, state.sourceBase, state.targetBase);
      resultOutput.textContent = result;
      tagFormat.textContent = `${rawVal}₍${state.sourceBase}₎ = ${result}₍${state.targetBase}₎`;
      tagLength.textContent = `${result.length} Digit`;

      // 2. Render Other Base Previews
      renderOtherBasesPreview(rawVal, state.sourceBase, state.targetBase);

      // 3. Generate Method Steps
      const stepData = generateMethodSteps(rawVal, state.sourceBase, state.targetBase, state.activeMethodId);
      renderStepsUI(stepData);

    } catch (err) {
      console.error(err);
      resultOutput.textContent = 'Error';
      stepsOutputContainer.innerHTML = `<div style="color: var(--accent-pink); padding: 20px;">Error: ${err.message}</div>`;
    }
  }

  function renderOtherBasesPreview(val, srcBase, currentTarget) {
    const bases = [2, 8, 10, 16].filter(b => b !== currentTarget);
    otherBasesPreview.innerHTML = bases.map(b => {
      try {
        const res = convertBase(val, srcBase, b);
        return `
          <div class="info-tag" style="cursor: pointer;" title="Klik untuk pilih basis ${b}" data-target-base="${b}">
            ${getBaseName(b).split(' ')[0]}: <strong>${res}</strong>
          </div>
        `;
      } catch (e) {
        return '';
      }
    }).join('');

    otherBasesPreview.querySelectorAll('[data-target-base]').forEach(el => {
      el.addEventListener('click', () => {
        state.targetBase = parseInt(el.dataset.targetBase, 10);
        tgtSelect.value = state.targetBase;
        updateMethodTabs();
        recalculate();
      });
    });
  }

  function renderStepsUI(stepData) {
    if (!stepData) {
      stepsOutputContainer.innerHTML = `<div>Tidak ada langkah tersedia.</div>`;
      return;
    }

    // Render Banner Info
    methodInfoBanner.innerHTML = `
      <div class="method-info-icon"><i class="fas ${getMethodIcon(state.activeMethodId)}"></i></div>
      <div class="method-info-text">
        <h3>${stepData.title}</h3>
        <p>${stepData.explanation}</p>
      </div>
    `;

    // Render Step Contents based on type
    if (stepData.type === 'division') {
      renderDivisionUI(stepData);
    } else if (stepData.type === 'bit_grouping') {
      renderBitGroupingUI(stepData);
    } else if (stepData.type === 'hex_to_bin_8421' || stepData.type === 'oct_to_bin_421') {
      renderHexOctToBinUI(stepData);
    } else if (stepData.type === 'dec_bin_weighting') {
      renderDecBinWeightingUI(stepData);
    } else if (stepData.type === 'polynomial') {
      renderPolynomialUI(stepData);
    } else if (stepData.type === 'horner') {
      renderHornerUI(stepData);
    } else if (stepData.type === 'indirect') {
      renderIndirectUI(stepData);
    }
  }

  // --- SUB RENDERERS FOR EACH METHOD --- //

  function renderDivisionUI(data) {
    let html = '';
    if (data.preStep) {
      html += `
        <div class="step-card">
          <div class="step-header">
            <div class="step-number">1</div>
            <div class="step-title">${data.preStep.title}</div>
          </div>
          <p style="color: var(--text-muted); font-size: 0.9rem;">${data.preStep.description}</p>
          <div class="math-step-box">Hasil Desimal = <span class="math-highlight">${data.preStep.resultDec}</span></div>
        </div>
      `;
    }

    html += `
      <div class="step-card">
        <div class="step-header">
          <div class="step-number">${data.preStep ? 2 : 1}</div>
          <div class="step-title">Tabel Pembagian Berulang dengan Basis ${data.targetBase}</div>
        </div>

        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>Langkah</th>
                <th>Bilangan (Dividend)</th>
                <th>Pembagi (Divisor)</th>
                <th>Hasil Bagi (Quotient)</th>
                <th>Sisa Bagi (Remainder)</th>
              </tr>
            </thead>
            <tbody>
              ${data.rows.map((row, idx) => `
                <tr>
                  <td>Langkah ${idx + 1}</td>
                  <td>${row.dividend}</td>
                  <td>÷ ${row.divisor}</td>
                  <td>${row.quotient}</td>
                  <td><span class="remainder-badge">${row.remChar}</span> (${row.remainder})</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="read-direction-notice">
          <i class="fas fa-arrow-up"></i> Baca sisa pembagian dari **BAWAH ke ATAS** untuk mendapatkan hasil konversi:
          <strong style="margin-left: auto; font-family: var(--font-code); font-size: 1.1rem; color: #fff;">${data.finalResult}</strong>
        </div>
      </div>
    `;

    stepsOutputContainer.innerHTML = html;
  }

  function renderBitGroupingUI(data) {
    stepsOutputContainer.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-number">1</div>
          <div class="step-title">Visualisasi Pengelompokan ${data.groupSize}-Bit (${data.weights.join('-')})</div>
        </div>

        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 14px;">
          Biner yang dirapikan (ditambah padding 0 jika perlu): <code style="color: var(--primary); font-size: 1rem;">${data.paddedBin}</code>
        </p>

        <div class="bit-grouping-visualizer">
          ${data.groups.map((grp, idx) => `
            <div class="bit-group-box">
              <div class="bit-group-header">Kelompok ${idx + 1}</div>
              <div class="bit-bits-container">
                ${grp.bits.split('').map((b, bIdx) => `
                  <div class="bit-cell">
                    <div class="bit-value" style="${b === '1' ? 'border-color: var(--primary); color: var(--primary); box-shadow: var(--shadow-glow);' : 'opacity: 0.6;'}">${b}</div>
                    <div class="bit-weight">${grp.weights[bIdx]}</div>
                  </div>
                `).join('')}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-dim); margin-top: 4px;">${grp.calculation}</div>
              <div class="bit-group-result">${grp.digit}</div>
            </div>
          `).join('')}
        </div>

        <div class="math-step-box" style="text-align: center; margin-top: 16px;">
          Gabungan digit: ${data.groups.map(g => `<span class="math-highlight" style="margin: 0 2px;">${g.digit}</span>`).join(' + ')} = 
          <span class="math-highlight" style="font-size: 1.2rem; text-decoration: underline;">${data.finalResult}</span>
        </div>
      </div>
    `;
  }

  function renderHexOctToBinUI(data) {
    stepsOutputContainer.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-number">1</div>
          <div class="step-title">Ekspansi Digit ke Bits</div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${data.groups.map(grp => `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--bg-surface-3); border-radius: var(--radius-md); border: 1px solid var(--border-color);">
              <div style="display: flex; align-items: center; gap: 12px;">
                <span class="bit-group-result" style="margin: 0;">${grp.digit}</span>
                <span style="font-size: 0.85rem; color: var(--text-muted);">${grp.breakdown}</span>
              </div>
              <div style="font-family: var(--font-code); font-size: 1.2rem; font-weight: 700; color: var(--primary); letter-spacing: 2px;">
                ${grp.bits}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="math-step-box" style="text-align: center; margin-top: 16px;">
          Hasil Penggabungan Bit: <span class="math-highlight" style="font-size: 1.2rem;">${data.finalResult}</span>
        </div>
      </div>
    `;
  }

  function renderDecBinWeightingUI(data) {
    stepsOutputContainer.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-number">1</div>
          <div class="step-title">Tabel Deret Nilai Tempat 2ⁿ</div>
        </div>

        <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 14px;">
          Nilai Desimal Awal: <strong style="color: var(--primary);">${data.decVal}</strong>
        </p>

        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>Bobot Posisi (2ⁿ)</th>
                <th>Bisa Dikurangi?</th>
                <th>Bit Hasil</th>
                <th>Sisa Setelah Pengurangan</th>
              </tr>
            </thead>
            <tbody>
              ${data.breakdown.map(b => `
                <tr style="${b.active ? 'background: rgba(0, 242, 254, 0.06);' : ''}">
                  <td><strong>${b.power}</strong></td>
                  <td>${b.active ? '<span style="color: var(--accent-emerald);">Ya (≥ ' + b.power + ')</span>' : '<span style="color: var(--text-dim);">Tidak</span>'}</td>
                  <td><span class="remainder-badge" style="${b.active ? 'background: var(--primary-glow); color: var(--primary);' : ''}">${b.active ? '1' : '0'}</span></td>
                  <td>${b.remAfter}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="math-step-box" style="text-align: center; margin-top: 16px;">
          Hasil Biner: <span class="math-highlight" style="font-size: 1.2rem;">${data.finalResult}</span>
        </div>
      </div>
    `;
  }

  function renderPolynomialUI(data) {
    stepsOutputContainer.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-number">1</div>
          <div class="step-title">Persamaan Ekspansi Polinomial</div>
        </div>

        <div class="math-step-box">
          <div><strong>Langkah 1 (Persamaan Bobot Basis):</strong></div>
          <div style="color: var(--primary); margin-bottom: 10px;">${data.val}₍${data.sourceBase}₎ = ${data.formulaLine1}</div>

          <div><strong>Langkah 2 (Nilai Perkalian Posisi):</strong></div>
          <div style="color: var(--accent-amber); margin-bottom: 10px;">= ${data.formulaLine2}</div>

          <div><strong>Langkah 3 (Penjumlahan Term):</strong></div>
          <div style="color: var(--secondary-hover); margin-bottom: 10px;">= ${data.formulaLine3}</div>

          <div style="border-top: 1px dashed var(--border-color); padding-top: 10px; margin-top: 10px;">
            = <span class="math-highlight" style="font-size: 1.25rem;">${data.totalSum}₍₁₀₎</span>
          </div>
        </div>
      </div>

      <div class="step-card">
        <div class="step-header">
          <div class="step-number">2</div>
          <div class="step-title">Rincian Per Digit</div>
        </div>
        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>Digit</th>
                <th>Nilai Digit (d)</th>
                <th>Posisi (Pangkat n)</th>
                <th>Bobot (${data.sourceBase}ⁿ)</th>
                <th>Hasil Term (d × ${data.sourceBase}ⁿ)</th>
              </tr>
            </thead>
            <tbody>
              ${data.terms.map(t => `
                <tr>
                  <td><strong style="color: var(--primary);">${t.digit}</strong></td>
                  <td>${t.digitVal}</td>
                  <td>${t.power}</td>
                  <td>${t.weight}</td>
                  <td><strong>${t.termVal}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderHornerUI(data) {
    stepsOutputContainer.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-number">1</div>
          <div class="step-title">Langkah-Langkah Skema Horner</div>
        </div>

        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>Langkah</th>
                <th>Digit Input</th>
                <th>Nilai (d)</th>
                <th>Akumulator Sebelumnya</th>
                <th>Operasi ((Sebelumnya × ${data.sourceBase}) + d)</th>
                <th>Akumulator Baru</th>
              </tr>
            </thead>
            <tbody>
              ${data.steps.map(s => `
                <tr>
                  <td>Langkah ${s.stepNum}</td>
                  <td><strong style="color: var(--primary);">${s.digitChar}</strong></td>
                  <td>${s.digitVal}</td>
                  <td>${s.prevAccum}</td>
                  <td><code>${s.expr}</code></td>
                  <td><strong style="color: var(--accent-emerald); font-size: 1.05rem;">${s.accum}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="math-step-box" style="text-align: center; margin-top: 16px;">
          Hasil Akumulasi Akhir (Desimal): <span class="math-highlight" style="font-size: 1.2rem;">${data.finalResult}</span>
        </div>
      </div>
    `;
  }

  function renderIndirectUI(data) {
    stepsOutputContainer.innerHTML = `
      <div class="step-card" style="margin-bottom: 16px;">
        <div class="step-header">
          <div class="step-number">1</div>
          <div class="step-title">Langkah 1: Konversi ke Biner (${data.val}₍${data.step1.sourceBase || 16}₎ → Biner)</div>
        </div>
        <p style="color: var(--text-muted); font-size: 0.88rem;">Hasil Biner Perantara: <code style="color: var(--primary); font-size: 1.05rem;">${data.intermediateBin}</code></p>
      </div>

      <div class="step-card">
        <div class="step-header">
          <div class="step-number">2</div>
          <div class="step-title">Langkah 2: Pengelompokan Biner ke Basis Tujuan (${data.intermediateBin} → ${data.finalResult}₍${data.step2.targetBase || 8}₎)</div>
        </div>
        <div class="math-step-box" style="text-align: center;">
          Hasil Akhir: <span class="math-highlight" style="font-size: 1.25rem;">${data.finalResult}</span>
        </div>
      </div>
    `;
  }

  // --- EVENT LISTENERS BINDING --- //

  srcSelect.addEventListener('change', (e) => {
    state.sourceBase = parseInt(e.target.value, 10);
    updateAllowedHint();
    updateMethodTabs();
    recalculate();
  });

  tgtSelect.addEventListener('change', (e) => {
    state.targetBase = parseInt(e.target.value, 10);
    updateMethodTabs();
    recalculate();
  });

  swapBtn.addEventListener('click', () => {
    const temp = state.sourceBase;
    state.sourceBase = state.targetBase;
    state.targetBase = temp;

    srcSelect.value = state.sourceBase;
    tgtSelect.value = state.targetBase;

    // Swap input and output value if output is valid
    const currentRes = resultOutput.textContent;
    if (currentRes && currentRes !== '-' && currentRes !== 'Invalid Input' && currentRes !== 'Error') {
      valInput.value = currentRes;
    }

    updateAllowedHint();
    updateMethodTabs();
    recalculate();
  });

  valInput.addEventListener('input', () => recalculate());

  // Bind Preset Chips
  container.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const val = chip.dataset.val;
      const src = parseInt(chip.dataset.src, 10);
      const tgt = parseInt(chip.dataset.tgt, 10);

      state.sourceBase = src;
      state.targetBase = tgt;
      state.inputValue = val;

      srcSelect.value = src;
      tgtSelect.value = tgt;
      valInput.value = val;

      updateAllowedHint();
      updateMethodTabs();
      recalculate();
    });
  });

  // Copy Result Button
  copyResultBtn.addEventListener('click', () => {
    const res = resultOutput.textContent;
    if (res && res !== '-' && res !== 'Invalid Input') {
      copyToClipboard(res, 'Hasil Konversi');
    }
  });

  // Copy Steps Button
  copyStepsBtn.addEventListener('click', () => {
    const bannerText = methodInfoBanner.innerText;
    const stepsText = stepsOutputContainer.innerText;
    const fullText = `${bannerText}\n\n====================\nTAHAPAN PERHITUNGAN:\n====================\n${stepsText}`;
    copyToClipboard(fullText, 'Tahapan Perhitungan');
  });

  // Initial Run
  updateAllowedHint();
  updateMethodTabs();
  recalculate();
}
