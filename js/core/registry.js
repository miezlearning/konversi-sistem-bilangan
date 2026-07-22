/**
 * OmniTools - Core Tool Registry System
 * Enables scalable registration and switching of web tools.
 */

class ToolRegistryClass {
  constructor() {
    this.tools = new Map();
    this.activeToolId = null;
  }

  /**
   * Register a new tool module into the platform
   * @param {Object} config Tool configuration object
   */
  registerTool(config) {
    if (!config.id || !config.name || !config.render) {
      console.error("Invalid tool registration configuration:", config);
      return;
    }
    this.tools.set(config.id, config);
    console.log(`[ToolRegistry] Registered tool: ${config.name} (${config.id})`);
  }

  /**
   * Get registered tool by ID
   * @param {string} id 
   */
  getTool(id) {
    return this.tools.get(id);
  }

  /**
   * Get all registered tools
   */
  getAllTools() {
    return Array.from(this.tools.values());
  }

  /**
   * Load tool into main view container
   * @param {string} id 
   * @param {HTMLElement} container 
   */
  loadTool(id, container) {
    const tool = this.tools.get(id);
    if (!tool) {
      container.innerHTML = `<div class="card animate-fade-in"><h3>Tool not found</h3></div>`;
      return;
    }

    this.activeToolId = id;
    container.innerHTML = '';
    
    // Update Page Header Info
    const titleEl = document.getElementById('current-tool-title');
    const descEl = document.getElementById('current-tool-desc');
    if (titleEl) titleEl.textContent = tool.name;
    if (descEl) descEl.textContent = tool.description || 'Tools Interaktif';

    // Update Nav Active State
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.dataset.tool === id) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Render tool UI
    tool.render(container);
  }
}

export const ToolRegistry = new ToolRegistryClass();
