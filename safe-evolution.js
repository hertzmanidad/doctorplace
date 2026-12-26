(function () {
  function init() {
    if (document.getElementById('safe-evolution-panel')) return;
    const panel = document.createElement('div');
    panel.id = 'safe-evolution-panel';
    panel.style.cssText = 'position:fixed;right:14px;top:14px;width:310px;max-height:75vh;overflow:auto;z-index:9999;background:#111827;color:#f9fafb;border:1px solid #4b5563;border-radius:12px;padding:12px;font:13px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px #0008';
    panel.innerHTML = '<strong style="font-size:15px">Doctor Place · evolución segura</strong>' +
      '<div style="color:#d1d5db;margin:6px 0">Conversación local + propuestas revisables. No reescribe el código.</div>' +
      '<div id="safe-status" style="color:#fbbf24;margin:6px 0">Cargando…</div>' +
      '<button id="safe-open-chat" type="button" style="display:block;width:100%;margin:5px 0;padding:7px;border:0;border-radius:7px;background:#2563eb;color:white;cursor:pointer">Hablar con Doctor Place</button>' +
      '<button id="safe-generate" type="button" style="display:block;width:100%;margin:5px 0;padding:7px;border:0;border-radius:7px;background:#047857;color:white;cursor:pointer">Generar propuesta local</button>' +
      '<div id="safe-proposals" style="margin-top:8px"></div>' +
      '<div style="color:#9ca3af;font-size:11px;margin-top:8px">Aplicar requiere tu aprobación explícita. Sin Telegram ni IPFS automáticos.</div>';
    document.body.appendChild(panel);

    const status = panel.querySelector('#safe-status');
    const list = panel.querySelector('#safe-proposals');
    const generate = panel.querySelector('#safe-generate');

    function request(path, options) {
      return fetch(path, options).then(response => response.json().then(data => {
        if (!response.ok) throw new Error(data.error || ('HTTP ' + response.status));
        return data;
      }));
    }

    function button(label, color, handler) {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = label;
      element.style.cssText = 'margin:3px 4px 3px 0;padding:4px 7px;border:0;border-radius:5px;background:' + color + ';color:white;cursor:pointer;font-size:11px';
      element.addEventListener('click', handler);
      return element;
    }

    function render(proposals) {
      list.replaceChildren();
      if (!proposals.length) {
        const empty = document.createElement('div');
        empty.textContent = 'Aún no hay propuestas.';
        empty.style.color = '#9ca3af';
        list.appendChild(empty);
        return;
      }
      proposals.forEach(proposal => {
        const item = document.createElement('div');
        item.style.cssText = 'border-top:1px solid #374151;padding:7px 0';
        const title = document.createElement('div');
        title.textContent = proposal.status + ' · ' + proposal.records_count + ' Q&A · score ' + (proposal.score == null ? '—' : proposal.score);
        item.appendChild(title);
        const id = document.createElement('div');
        id.textContent = String(proposal.id || '').slice(0, 12) + '…';
        id.style.cssText = 'color:#9ca3af;font-size:10px;word-break:break-all';
        item.appendChild(id);
        if (proposal.status === 'pending' && proposal.approval_required) {
          item.appendChild(button('Aprobar', '#047857', () => approve(proposal.id)));
          item.appendChild(button('Rechazar', '#b91c1c', () => reject(proposal.id)));
        }
        list.appendChild(item);
      });
    }

    function refresh() {
      return Promise.all([
        request('./api/status'),
        request('./api/evolution/proposals')
      ]).then(([statusData, proposalData]) => {
        status.textContent = 'Brain gen ' + statusData.gen + ' · pendientes ' + statusData.pending + ' · aplicadas ' + statusData.applied;
        render(proposalData.proposals || []);
      }).catch(error => {
        status.textContent = 'API no disponible: ' + error.message + '. El chat local sigue disponible.';
      });
    }

    function approve(id) {
      status.textContent = 'Aplicando propuesta con tu aprobación…';
      request('./api/evolution/approve', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id, approved: true})
      }).then(() => {
        status.textContent = 'Propuesta aplicada localmente.';
        if (window.DOCTOR_BRAIN && typeof window.DOCTOR_BRAIN.reload === 'function') {
          return window.DOCTOR_BRAIN.reload();
        }
      }).then(refresh).catch(error => { status.textContent = 'Error: ' + error.message; });
    }

    function reject(id) {
      request('./api/evolution/reject', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id})
      }).then(refresh).catch(error => { status.textContent = 'Error: ' + error.message; });
    }

    panel.querySelector('#safe-open-chat').addEventListener('click', () => {
      if (typeof setState === 'function') setState('OFFERING');
      const input = document.getElementById('ta');
      if (input) input.focus();
    });
    generate.addEventListener('click', () => {
      generate.disabled = true;
      status.textContent = 'Generando y verificando Q&A locales…';
      request('./api/evolution/propose', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({batch_size: 2})
      }).then(data => {
        status.textContent = 'Propuesta creada: ' + data.proposal.id.slice(0, 12) + '… (aún no aplicada).';
        return refresh();
      }).catch(error => { status.textContent = 'Error: ' + error.message; })
        .finally(() => { generate.disabled = false; });
    });
    refresh();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
