/**
 * OmniTools - Main Application Initializer
 * Scalable modular tool loader and UI shell navigator.
 */

import { ToolRegistry } from './core/registry.js';
import { renderNumberConverterUI } from './tools/number-converter/ui.js';
import { renderAsciiConverterUI } from './tools/ascii-converter/ascii.js';
import { renderReferenceTablesUI } from './tools/reference-tables/reference.js';

// 1. Tool: Number System Base Converter
ToolRegistry.registerTool({
  id: 'number-base-converter',
  name: 'Konversi Sistem Bilangan Multi-Metode',
  description: 'Konversi Biner, Oktal, Desimal, Heksadesimal dengan berbagai metode perhitungan (Sisa Bagi, 8421, Polinomial, Horner, Perantara).',
  category: 'Sistem Bilangan',
  render: (container) => renderNumberConverterUI(container)
});

// 2. Tool: Text & ASCII Code Converter
ToolRegistry.registerTool({
  id: 'ascii-converter',
  name: 'Konverter Teks & Kode ASCII',
  description: 'Konversi Teks ke/dari Kode ASCII Desimal, Heksadesimal, Biner, dan Oktal beserta rincian tabel per-karakter.',
  category: 'Teks & ASCII',
  render: (container) => renderAsciiConverterUI(container)
});

// 3. Tool: Interactive Reference Tables (Tabel Padanan & ASCII)
ToolRegistry.registerTool({
  id: 'reference-tables',
  name: 'Tabel Padanan Sistem Bilangan & ASCII',
  description: 'Panduan tabel referensi cepat untuk padanan Biner-Oktal (421), Biner-Heksadesimal (8421), serta Tabel ASCII Lengkap (0–127).',
  category: 'Referensi & Panduan',
  render: (container) => renderReferenceTablesUI(container)
});

// 4. Placeholder Tool: Logic Gates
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
