(() => {
  'use strict';
  const D = globalThis.GSF.DEFAULT_OPTIONS;
  const ids = Object.keys(D);
  const $ = (id) => document.getElementById(id);
  const status = $('status');
  let timer;

  const get = (id) => ($(id).type === 'checkbox' ? $(id).checked : $(id).value);
  const set = (id, v) => ($(id).type === 'checkbox' ? ($(id).checked = !!v) : ($(id).value = v));

  function save() {
    const o = {};
    for (const id of ids) o[id] = get(id);
    chrome.storage.sync.set(o).then(() => {
      status.textContent = 'Saved';
      clearTimeout(timer);
      timer = setTimeout(() => (status.textContent = ''), 1200);
    });
  }

  chrome.storage.sync.get(D).then((o) => {
    for (const id of ids) {
      set(id, o[id]);
      $(id).addEventListener($(id).tagName === 'TEXTAREA' || $(id).type === 'text' ? 'change' : 'input', save);
    }
  });
})();
