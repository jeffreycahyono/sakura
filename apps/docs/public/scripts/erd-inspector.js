(() => {
  if (!window.location.pathname.includes('/architecture/erd-database')) return;

  document.body.classList.add('has-erd-inspector');

  /**
   * Parse all `CREATE TYPE <name> AS ENUM (...)` definitions from Section 2 SQL blocks.
   */
  function parseEnumsFromPage() {
    const enums = new Map();
    const codeBlocks = document.querySelectorAll('.sl-markdown-content pre');
    const enumRegex = /CREATE\s+TYPE\s+([a-zA-Z0-9_]+)\s+AS\s+ENUM\s*\(([\s\S]*?)\);/g;

    codeBlocks.forEach((pre) => {
      const text = pre.textContent || '';
      if (!text.includes('CREATE TYPE')) return;
      let match;
      while ((match = enumRegex.exec(text)) !== null) {
        const enumName = match[1].trim();
        const rawBody = match[2];
        const values = [];
        const valRegex = /'([^']+)'/g;
        let vm;
        while ((vm = valRegex.exec(rawBody)) !== null) {
          values.push(vm[1]);
        }
        if (values.length > 0) {
          enums.set(enumName, values);
        }
      }
    });

    return enums;
  }

  /**
   * Parse all 31 table specifications from `#### N. Tabel \`table_name\`` headings + following <table>.
   */
  function parseTablesFromPage(enumsMap) {
    const tables = new Map();
    const headings = document.querySelectorAll('.sl-markdown-content h4');

    headings.forEach((h4) => {
      const codeEl = h4.querySelector('code');
      if (!codeEl) return;
      const tableName = codeEl.textContent.trim();
      if (!tableName) return;

      const wrapper = h4.closest('.sl-heading-wrapper') || h4;
      let el = wrapper.nextElementSibling;
      let specTable = null;
      while (el) {
        if (el.tagName === 'TABLE') {
          specTable = el;
          break;
        }
        if (el.matches('h2, h3, h4, .sl-heading-wrapper')) break;
        el = el.nextElementSibling;
      }

      if (!specTable) return;

      const fields = [];
      const rows = specTable.querySelectorAll('tbody tr');
      rows.forEach((tr) => {
        const cells = tr.querySelectorAll('td');
        if (cells.length < 5) return;
        const name = cells[0].textContent.trim();
        const type = cells[1].textContent.trim();
        const required = cells[2].textContent.trim();
        const defaultVal = cells[3].textContent.trim();
        const description = cells[4].textContent.trim();

        const enumMatch = type.match(/[a-zA-Z0-9_]*_enum\b/);
        const enumName = enumMatch ? enumMatch[0] : null;
        const enumValues = enumName && enumsMap.has(enumName) ? enumsMap.get(enumName) : null;

        fields.push({
          name,
          type,
          required,
          defaultVal,
          description,
          enumName,
          enumValues,
        });
      });

      tables.set(tableName, {
        tableName,
        title: h4.textContent.trim(),
        anchorId: h4.id || '',
        fields,
      });
    });

    return tables;
  }

  function getEntityTableName(nodeEl, tablesMap) {
    const id = nodeEl.getAttribute('id') || '';
    const idMatch = id.match(/^entity-([a-z0-9_]+)-\d+$/i);
    if (idMatch && tablesMap.has(idMatch[1])) {
      return idMatch[1];
    }

    const nameEl = nodeEl.querySelector('.name, .nodeLabel, text, span, p');
    if (nameEl) {
      const candidate = nameEl.textContent.trim();
      if (tablesMap.has(candidate)) return candidate;
    }

    return null;
  }

  function createTooltip() {
    let tip = document.getElementById('erd-field-tooltip');
    if (tip) return tip;

    tip = document.createElement('div');
    tip.id = 'erd-field-tooltip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);
    return tip;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function renderTooltipContent(tip, tableName, field) {
    const reqClass = field.required.toLowerCase() === 'ya' ? 'is-required' : 'is-optional';
    const reqLabel = field.required.toLowerCase() === 'ya' ? 'NOT NULL' : 'NULLABLE';

    let enumHtml = '';
    if (field.enumValues && field.enumValues.length > 0) {
      const pills = field.enumValues
        .map((v) => `<span class="erd-enum-pill">${escapeHtml(v)}</span>`)
        .join('');
      enumHtml = `
        <div class="erd-tip-enum">
          <div class="erd-tip-enum-title">Enum <code>${escapeHtml(field.enumName)}</code>:</div>
          <div class="erd-enum-pills">${pills}</div>
        </div>
      `;
    }

    tip.innerHTML = `
      <div class="erd-tip-header">
        <span class="erd-tip-field">${escapeHtml(tableName)}.<strong>${escapeHtml(field.name)}</strong></span>
        <span class="erd-tip-badge ${reqClass}">${reqLabel}</span>
      </div>
      <div class="erd-tip-meta">
        <code>${escapeHtml(field.type)}</code>
        ${field.defaultVal && field.defaultVal !== '—' ? `<span>Default: <code>${escapeHtml(field.defaultVal)}</code></span>` : ''}
      </div>
      <div class="erd-tip-desc">${escapeHtml(field.description)}</div>
      ${enumHtml}
    `;
  }

  function positionTooltip(tip, clientX, clientY) {
    const pad = 14;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    tip.style.left = '0px';
    tip.style.top = '0px';
    tip.hidden = false;

    const rect = tip.getBoundingClientRect();
    let left = clientX + pad;
    let top = clientY + pad;

    if (left + rect.width > vw - 12) {
      left = Math.max(12, clientX - rect.width - pad);
    }
    if (top + rect.height > vh - 12) {
      top = Math.max(12, clientY - rect.height - pad);
    }

    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function ensureSidebarInspector() {
    const sidebarPanel = document.querySelector('.right-sidebar-panel');
    if (!sidebarPanel) return null;

    let panel = document.getElementById('erd-sidebar-inspector');
    if (panel) return panel;

    panel = document.createElement('section');
    panel.id = 'erd-sidebar-inspector';
    panel.setAttribute('aria-label', 'ERD Table Inspector');
    panel.innerHTML = `
      <div class="erd-inspector-empty">
        <strong>ERD Table Inspector</strong>
        <p>Arahkan kursor (<em>hover</em>) atau klik tabel pada <em>Global ERD Overview</em> untuk menampilkan seluruh kolomnya di panel ini.</p>
      </div>
    `;

    sidebarPanel.insertBefore(panel, sidebarPanel.firstChild);
    return panel;
  }

  function renderSidebarTable(panel, tableData, isPinned, onUnpin) {
    if (!panel) return;
    if (!tableData) {
      panel.innerHTML = `
        <div class="erd-inspector-empty">
          <strong>ERD Table Inspector</strong>
          <p>Arahkan kursor (<em>hover</em>) atau klik tabel pada <em>Global ERD Overview</em> untuk menampilkan seluruh kolomnya di panel ini.</p>
        </div>
      `;
      return;
    }

    const rowsHtml = tableData.fields
      .map((f) => {
        const enumBlock = f.enumValues
          ? `<div class="erd-enum-pills erd-sidebar-enums">${f.enumValues
              .map((v) => `<span class="erd-enum-pill">${escapeHtml(v)}</span>`)
              .join('')}</div>`
          : '';
        const reqStar =
          f.required.toLowerCase() === 'ya'
            ? '<span class="erd-req-star" title="Wajib (NOT NULL)">*</span>'
            : '';
        const defaultInfo =
          f.defaultVal && f.defaultVal !== '—'
            ? `<div class="erd-inspector-default">Default: <code>${escapeHtml(f.defaultVal)}</code></div>`
            : '';

        return `
          <tr>
            <td class="erd-col-name">
              <code>${escapeHtml(f.name)}</code>${reqStar}
              <div class="erd-col-type">${escapeHtml(f.type)}</div>
            </td>
            <td class="erd-col-desc">
              <div>${escapeHtml(f.description)}</div>
              ${defaultInfo}
              ${enumBlock}
            </td>
          </tr>
        `;
      })
      .join('');

    panel.innerHTML = `
      <div class="erd-inspector-header">
        <div>
          <div class="erd-inspector-kicker">${isPinned ? 'Pinned' : 'Table'} (${tableData.fields.length} cols)</div>
          <h3 class="erd-inspector-title"><code>${escapeHtml(tableData.tableName)}</code></h3>
        </div>
        <div class="erd-inspector-controls">
          ${
            tableData.anchorId
              ? `<a class="erd-inspector-jump" href="#${escapeHtml(tableData.anchorId)}" title="Lompat ke spesifikasi tabel">↓ Detail</a>`
              : ''
          }
          ${
            isPinned
              ? `<button type="button" class="erd-inspector-unpin" title="Lepas pin tabel">✕</button>`
              : ''
          }
        </div>
      </div>
      <div class="erd-inspector-table-wrap">
        <table class="erd-inspector-table">
          <thead>
            <tr>
              <th>Kolom / Tipe</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    if (isPinned) {
      const unpinBtn = panel.querySelector('.erd-inspector-unpin');
      if (unpinBtn) {
        unpinBtn.addEventListener('click', onUnpin);
      }
    }
  }

  function initErdInspector() {
    const enumsMap = parseEnumsFromPage();
    const tablesMap = parseTablesFromPage(enumsMap);
    if (tablesMap.size === 0) return;

    const sidebarPanel = ensureSidebarInspector();
    const tooltip = createTooltip();

    let pinnedTableName = null;
    let lastTableData = null;
    let activeNodeEl = null;

    function unpinTable() {
      pinnedTableName = null;
      if (activeNodeEl) {
        activeNodeEl.classList.remove('erd-node-pinned');
        activeNodeEl = null;
      }
      // Keep the last inspected table visible even after unpinning
      renderSidebarTable(sidebarPanel, lastTableData, false, unpinTable);
    }

    function bindSvg(svg, isGlobalOverview) {
      if (svg.dataset.erdInspectorBound === 'true') return;
      svg.dataset.erdInspectorBound = 'true';

      const nodes = svg.querySelectorAll('g.node, g[id^="entity-"]');
      nodes.forEach((node) => {
        const tableName = getEntityTableName(node, tablesMap);
        if (!tableName) return;
        const tableData = tablesMap.get(tableName);

        // 1. Global ERD Overview: hover/click -> right sidebar table inspector (persists on mouseleave)
        if (isGlobalOverview) {
          node.classList.add('erd-interactive-table');

          node.addEventListener('mouseenter', () => {
            if (!pinnedTableName) {
              lastTableData = tableData;
              renderSidebarTable(sidebarPanel, tableData, false, unpinTable);
            }
          });

          let downX = 0;
          let downY = 0;
          node.addEventListener('mousedown', (e) => {
            downX = e.clientX;
            downY = e.clientY;
          });

          node.addEventListener('mouseup', (e) => {
            const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
            if (dist > 5) return; // Ignore drag-to-scroll gestures

            if (pinnedTableName === tableName && activeNodeEl === node) {
              unpinTable();
              return;
            }
            if (activeNodeEl) activeNodeEl.classList.remove('erd-node-pinned');
            pinnedTableName = tableName;
            lastTableData = tableData;
            activeNodeEl = node;
            node.classList.add('erd-node-pinned');
            renderSidebarTable(sidebarPanel, tableData, true, unpinTable);
          });
        }

        // 2. Domain ERD diagrams: hover field -> tooltip with description + enum values
        const fieldByName = new Map(tableData.fields.map((f) => [f.name, f]));
        const labelCandidates = node.querySelectorAll('.label.attribute-name, .label, text, span, p');

        labelCandidates.forEach((el) => {
          if (el.querySelector('.label.attribute-name')) return;
          const text = (el.textContent || '').trim();
          const field = fieldByName.get(text);
          if (!field) return;

          el.classList.add('erd-interactive-field');

          el.addEventListener('mouseenter', (e) => {
            renderTooltipContent(tooltip, tableName, field);
            positionTooltip(tooltip, e.clientX, e.clientY);
          });

          el.addEventListener('mousemove', (e) => {
            if (!tooltip.hidden) {
              positionTooltip(tooltip, e.clientX, e.clientY);
            }
          });

          el.addEventListener('mouseleave', () => {
            tooltip.hidden = true;
          });
        });
      });
    }

    const mermaidContainers = Array.from(
      document.querySelectorAll('.sl-markdown-content pre.mermaid, .sl-markdown-content .mermaid')
    );

    mermaidContainers.forEach((container, index) => {
      const isGlobalOverview = index === 0;

      const checkSvg = () => {
        const svg = container.querySelector('svg');
        if (svg) bindSvg(svg, isGlobalOverview);
      };

      checkSvg();
      const observer = new MutationObserver(checkSvg);
      observer.observe(container, { childList: true, subtree: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initErdInspector);
  } else {
    initErdInspector();
  }
})();
