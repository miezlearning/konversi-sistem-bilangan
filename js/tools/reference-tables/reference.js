/**
 * OmniTools - Interactive Number Base & ASCII Reference Tables Module
 * Interactive reference tables for Binary-Octal (421), Binary-Hexadecimal (8421), and ASCII Chart.
 */

export function renderReferenceTablesUI(container) {
  let activeTab = 'tab-bin-oct'; // 'tab-bin-oct' | 'tab-bin-hex' | 'tab-ascii'

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <div class="card-title">
            <i class="fas fa-table"></i> Tabel Padanan Sistem Bilangan & Karakter ASCII
          </div>
          <span class="badge">Panduan Referensi</span>
        </div>

        <div class="method-tabs" style="margin-bottom: 16px;">
          <button class="method-tab-btn active" data-tab="tab-bin-oct">
            <i class="fas fa-cubes"></i> Tabel Biner ↔ Oktal (421)
          </button>
          <button class="method-tab-btn" data-tab="tab-bin-hex">
            <i class="fas fa-th"></i> Tabel Biner ↔ Heksadesimal (8421)
          </button>
          <button class="method-tab-btn" data-tab="tab-ascii">
            <i class="fas fa-font"></i> Tabel Karakter ASCII Lengkap (0–127)
          </button>
        </div>

        <div id="search-ascii-wrapper" class="search-box" style="width: 100%; max-width: 400px; display: none; margin-bottom: 16px;">
          <i class="fas fa-search"></i>
          <input type="text" id="filter-ascii-input" placeholder="Cari karakter, kode desimal, hex, atau biner..." />
        </div>
      </div>

      <div id="reference-content-area"></div>
    </div>
  `;

  const tabs = container.querySelectorAll('.method-tab-btn');
  const contentArea = container.querySelector('#reference-content-area');
  const searchWrapper = container.querySelector('#search-ascii-wrapper');
  const filterInput = container.querySelector('#filter-ascii-input');

  function renderTabContent() {
    if (activeTab === 'tab-bin-oct') {
      searchWrapper.style.display = 'none';
      renderOctalTable();
    } else if (activeTab === 'tab-bin-hex') {
      searchWrapper.style.display = 'none';
      renderHexTable();
    } else {
      searchWrapper.style.display = 'block';
      renderAsciiChart(filterInput.value.toLowerCase().trim());
    }
  }

  function renderOctalTable() {
    const octalData = [
      { oct: '0', dec: 0, bin: '000', breakdown: '0×4 + 0×2 + 0×1 = 0' },
      { oct: '1', dec: 1, bin: '001', breakdown: '0×4 + 0×2 + 1×1 = 1' },
      { oct: '2', dec: 2, bin: '010', breakdown: '0×4 + 1×2 + 0×1 = 2' },
      { oct: '3', dec: 3, bin: '011', breakdown: '0×4 + 1×2 + 1×1 = 3' },
      { oct: '4', dec: 4, bin: '100', breakdown: '1×4 + 0×2 + 0×1 = 4' },
      { oct: '5', dec: 5, bin: '101', breakdown: '1×4 + 0×2 + 1×1 = 5' },
      { oct: '6', dec: 6, bin: '110', breakdown: '1×4 + 1×2 + 0×1 = 6' },
      { oct: '7', dec: 7, bin: '111', breakdown: '1×4 + 1×2 + 1×1 = 7' }
    ];

    contentArea.innerHTML = `
      <div class="card animate-fade-in">
        <div style="margin-bottom: 16px;">
          <h3 style="font-size: 1.1rem; color: var(--text-main); margin-bottom: 6px;">Tabel Padanan Biner (3 Bit) ↔ Oktal</h3>
          <p style="color: var(--text-muted); font-size: 0.88rem;">
            Setiap digit Oktal (0–7) diwakili secara tepat oleh 3 bit Biner berdasarkan deret bobot <strong>4-2-1</strong>.
          </p>
        </div>

        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>Digit Oktal (8)</th>
                <th>Nilai Desimal (10)</th>
                <th>Kode Biner 3-Bit (4-2-1)</th>
                <th>Rincian Bobot (4-2-1)</th>
              </tr>
            </thead>
            <tbody>
              ${octalData.map(item => `
                <tr>
                  <td><strong style="color: var(--primary); font-size: 1.15rem;">${item.oct}</strong></td>
                  <td>${item.dec}</td>
                  <td><code style="color: var(--accent-emerald); font-size: 1.05rem; font-weight: 700;">${item.bin}</code></td>
                  <td><span style="color: var(--text-muted); font-size: 0.85rem;">${item.breakdown}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderHexTable() {
    const hexData = [
      { hex: '0', dec: 0, bin: '0000', breakdown: '0×8 + 0×4 + 0×2 + 0×1 = 0' },
      { hex: '1', dec: 1, bin: '0001', breakdown: '0×8 + 0×4 + 0×2 + 1×1 = 1' },
      { hex: '2', dec: 2, bin: '0010', breakdown: '0×8 + 0×4 + 1×2 + 0×1 = 2' },
      { hex: '3', dec: 3, bin: '0011', breakdown: '0×8 + 0×4 + 1×2 + 1×1 = 3' },
      { hex: '4', dec: 4, bin: '0100', breakdown: '0×8 + 1×4 + 0×2 + 0×1 = 4' },
      { hex: '5', dec: 5, bin: '0101', breakdown: '0×8 + 1×4 + 0×2 + 1×1 = 5' },
      { hex: '6', dec: 6, bin: '0110', breakdown: '0×8 + 1×4 + 1×2 + 0×1 = 6' },
      { hex: '7', dec: 7, bin: '0111', breakdown: '0×8 + 1×4 + 1×2 + 1×1 = 7' },
      { hex: '8', dec: 8, bin: '1000', breakdown: '1×8 + 0×4 + 0×2 + 0×1 = 8' },
      { hex: '9', dec: 9, bin: '1001', breakdown: '1×8 + 0×4 + 0×2 + 1×1 = 9' },
      { hex: 'A', dec: 10, bin: '1010', breakdown: '1×8 + 0×4 + 1×2 + 0×1 = 10' },
      { hex: 'B', dec: 11, bin: '1011', breakdown: '1×8 + 0×4 + 1×2 + 1×1 = 11' },
      { hex: 'C', dec: 12, bin: '1100', breakdown: '1×8 + 1×4 + 0×2 + 0×1 = 12' },
      { hex: 'D', dec: 13, bin: '1101', breakdown: '1×8 + 1×4 + 0×2 + 1×1 = 13' },
      { hex: 'E', dec: 14, bin: '1110', breakdown: '1×8 + 1×4 + 1×2 + 0×1 = 14' },
      { hex: 'F', dec: 15, bin: '1111', breakdown: '1×8 + 1×4 + 1×2 + 1×1 = 15' }
    ];

    contentArea.innerHTML = `
      <div class="card animate-fade-in">
        <div style="margin-bottom: 16px;">
          <h3 style="font-size: 1.1rem; color: var(--text-main); margin-bottom: 6px;">Tabel Padanan Biner (4 Bit) ↔ Heksadesimal</h3>
          <p style="color: var(--text-muted); font-size: 0.88rem;">
            Setiap digit Heksadesimal (0–F) diwakili secara tepat oleh 4 bit Biner berdasarkan deret bobot <strong>8-4-2-1</strong>.
          </p>
        </div>

        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>Digit Heksa (16)</th>
                <th>Nilai Desimal (10)</th>
                <th>Kode Biner 4-Bit (8-4-2-1)</th>
                <th>Rincian Bobot (8-4-2-1)</th>
              </tr>
            </thead>
            <tbody>
              ${hexData.map(item => `
                <tr>
                  <td><strong style="color: var(--accent-amber); font-size: 1.15rem;">${item.hex}</strong></td>
                  <td>${item.dec}</td>
                  <td><code style="color: var(--primary); font-size: 1.05rem; font-weight: 700;">${item.bin}</code></td>
                  <td><span style="color: var(--text-muted); font-size: 0.85rem;">${item.breakdown}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAsciiChart(query = '') {
    const asciiList = [];

    // Control character labels for 0-31
    const controlNames = [
      "NUL (Null)", "SOH (Start of Heading)", "STX (Start of Text)", "ETX (End of Text)",
      "EOT (End of Trans.)", "ENQ (Enquiry)", "ACK (Acknowledge)", "BEL (Bell)",
      "BS (Backspace)", "TAB (Horizontal Tab)", "LF (Line Feed)", "VT (Vertical Tab)",
      "FF (Form Feed)", "CR (Carriage Return)", "SO (Shift Out)", "SI (Shift In)",
      "DLE (Data Link Escape)", "DC1 (Device Control 1)", "DC2 (Device Control 2)", "DC3 (Device Control 3)",
      "DC4 (Device Control 4)", "NAK (Negative Ack.)", "SYN (Synchronous Idle)", "ETB (End of Trans. Block)",
      "CAN (Cancel)", "EM (End of Medium)", "SUB (Substitute)", "ESC (Escape)",
      "FS (File Separator)", "GS (Group Separator)", "RS (Record Separator)", "US (Unit Separator)"
    ];

    for (let i = 0; i < 128; i++) {
      const dec = i;
      const hex = i.toString(16).toUpperCase().padStart(2, '0');
      const bin = i.toString(2).padStart(8, '0');
      const oct = i.toString(8).padStart(3, '0');
      
      let charDisp = String.fromCharCode(i);
      let desc = 'Printable Character';

      if (i < 32) {
        charDisp = controlNames[i].split(' ')[0];
        desc = controlNames[i];
      } else if (i === 32) {
        charDisp = 'SPACE';
        desc = 'Space';
      } else if (i === 127) {
        charDisp = 'DEL';
        desc = 'Delete Control';
      } else if (i >= 48 && i <= 57) {
        desc = 'Angka / Digit';
      } else if (i >= 65 && i <= 90) {
        desc = 'Huruf Kapital (A-Z)';
      } else if (i >= 97 && i <= 122) {
        desc = 'Huruf Kecil (a-z)';
      } else {
        desc = 'Simbol / Tanda Baca';
      }

      asciiList.push({ dec, hex, bin, oct, charDisp, desc, isControl: i < 32 || i === 127 });
    }

    const filtered = asciiList.filter(item => {
      if (!query) return true;
      return (
        item.dec.toString().includes(query) ||
        item.hex.toLowerCase().includes(query) ||
        item.bin.includes(query) ||
        item.charDisp.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query)
      );
    });

    contentArea.innerHTML = `
      <div class="card animate-fade-in">
        <div style="margin-bottom: 16px;">
          <h3 style="font-size: 1.1rem; color: var(--text-main); margin-bottom: 6px;">Tabel Standar Karakter ASCII (Kode 0 hingga 127)</h3>
          <p style="color: var(--text-muted); font-size: 0.88rem;">
            Daftar lengkap representasi Desimal, Heksadesimal, Biner, dan Karakter ASCII.
          </p>
        </div>

        <div class="division-table-wrapper">
          <table class="division-table">
            <thead>
              <tr>
                <th>Desimal (10)</th>
                <th>Heksadesimal (16)</th>
                <th>Biner (8-Bit)</th>
                <th>Oktal (8)</th>
                <th>Karakter</th>
                <th>Kategori / Keterangan</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length > 0 ? filtered.map(item => `
                <tr>
                  <td><strong>${item.dec}</strong></td>
                  <td><code style="color: var(--accent-amber);">${item.hex}</code></td>
                  <td><code style="color: var(--primary);">${item.bin}</code></td>
                  <td><code>${item.oct}</code></td>
                  <td>
                    ${item.isControl 
                      ? `<span class="badge" style="background: rgba(255, 0, 127, 0.2); color: var(--accent-pink);">${item.charDisp}</span>`
                      : `<strong style="font-size: 1.15rem; color: #fff;">${item.charDisp}</strong>`
                    }
                  </td>
                  <td><span style="font-size: 0.82rem; color: var(--text-muted);">${item.desc}</span></td>
                </tr>
              `).join('') : `
                <tr>
                  <td colspan="6" style="text-align: center; color: var(--text-dim);">Tidak ditemukan karakter yang cocok dengan "${query}"</td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Bind events
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeTab = tab.dataset.tab;
      renderTabContent();
    });
  });

  filterInput.addEventListener('input', () => {
    if (activeTab === 'tab-ascii') {
      renderAsciiChart(filterInput.value.toLowerCase().trim());
    }
  });

  // Initial render
  renderTabContent();
}
