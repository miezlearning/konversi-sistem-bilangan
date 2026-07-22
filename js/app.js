/**
 * OmniTools - Main Application Initializer
 * Scalable modular tool loader and UI shell navigator.
 */

import { ToolRegistry } from './core/registry.js';
import { renderNumberConverterUI } from './tools/number-converter/ui.js';

// Register standard tools into ToolRegistry
ToolRegistry.registerTool({
  id: 'number-base-converter',
  name: 'Konversi Sistem Bilangan Multi-Metode',
  description: 'Konversi Biner, Oktal, Desimal, Heksadesimal dengan berbagai metode perhitungan (Sisa Bagi, 8421, Polinomial, Horner, Perantara).',
  category: 'Sistem Bilangan',
  render: (container) => renderNumberConverterUI(container)
});

// Register placeholder tools for scalability demonstration
ToolRegistry.registerTool({
  id: 'logic-gate-simulator',
  name: 'Kalkulator & Tabel Kebenaran Gerbang Logika',
  description: 'Simulasi gerbang logika (AND, OR, NOT, NAND, NOR, XOR) dan generator tabel kebenaran.',
  category: 'Kalkulator Logika',
  render: (container) => {
    container.innerHTML = `
      <div class="card animate-fade-in" style="text-align: center; padding: 40px;">
        <i class="fas fa-microchip" style="font-size: 3rem; color: var(--primary); margin-bottom: 16px;"></i>
        <h2>Kalkulator Logika & Gerbang Digital</h2>
        <p style="color: var(--text-muted); max-width: 500px; margin: 10px auto 20px;">
          Modul ini dirancang dalam arsitektur scalable OmniTools. Anda dapat menambahkan modul gerbang logika & Boolean algebra di sini dengan mudah.
        </p>
        <button class="btn btn-primary" onclick="window.OmniApp.switchTool('number-base-converter')">
          <i class="fas fa-arrow-left"></i> Kembali ke Konverter Sistem Bilangan
        </button>
      </div>
    `;
  }
});

ToolRegistry.registerTool({
  id: 'crypto-encoder',
  name: 'Kriptografi & Pengodean Teks',
  description: 'Encode/Decode ASCII, Base64, Hexadecimal, Binary, Hash MD5/SHA256.',
  category: 'Kriptografi',
  render: (container) => {
    container.innerHTML = `
      <div class="card animate-fade-in" style="text-align: center; padding: 40px;">
        <i class="fas fa-key" style="font-size: 3rem; color: var(--secondary-hover); margin-bottom: 16px;"></i>
        <h2>Modul Kriptografi & Pengodean</h2>
        <p style="color: var(--text-muted); max-width: 500px; margin: 10px auto 20px;">
          Modul pengodean teks dan enkripsi dasar. Siap diekspansi kapan saja.
        </p>
        <button class="btn btn-primary" onclick="window.OmniApp.switchTool('number-base-converter')">
          <i class="fas fa-arrow-left"></i> Kembali ke Konverter Sistem Bilangan
        </button>
      </div>
    `;
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('tool-container');
  const sidebar = document.getElementById('sidebar');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const searchInput = document.getElementById('global-search-input');

  // Mobile menu toggle
  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
  }

  // Load default tool
  ToolRegistry.loadTool('number-base-converter', container);

  // Global helper for switching tools
  window.OmniApp = {
    switchTool: (id) => {
      ToolRegistry.loadTool(id, container);
      if (window.innerWidth <= 992) {
        sidebar.classList.remove('active');
      }
    }
  };

  // Bind Sidebar Nav Links
  document.querySelectorAll('[data-tool]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const toolId = item.dataset.tool;
      window.OmniApp.switchTool(toolId);
    });
  });

  // Global search input filtering
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      document.querySelectorAll('.nav-item').forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(q)) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  }
});
