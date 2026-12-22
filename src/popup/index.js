/* global chrome */
import './popup.css';

document.querySelector('#root').innerHTML = `<main class="popup"><header><strong>inspecto</strong><span lang="ja" aria-label="インスペクト">${Array.from("インスペクト", (character, index) => `<span class="kana-character" aria-hidden="true" style="--kana-index:${index}">${character}</span>`).join("")}</span></header><p class="eyebrow">Page inspection</p><h1>Look closer.</h1><p class="description">Inspect elements and their CSS on this page.</p><div class="status"><div><strong>Inspector</strong><small id="state">Loading…</small></div><span class="dot" aria-hidden="true"></span></div><button class="primary" disabled>Start inspection</button><section><h2>Display</h2><label><span><strong>Highlight element</strong><small>Show a border around the selected element</small></span><span class="checkbox"><input type="checkbox" disabled><span class="checkbox-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 12L10 16L18 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></label></section><p class="error" role="alert" hidden></p><footer>v${chrome.runtime.getManifest().version}</footer></main>`;
const button = document.querySelector('.primary');
const checkbox = document.querySelector('input');
const status = document.querySelector('#state');
const dot = document.querySelector('.dot');
const error = document.querySelector('.error');
let tabId;
let settings = { active: false, showBorder: true };

async function connectToPage() {
  try {
    const state = await chrome.tabs.sendMessage(tabId, { action: 'INSPECTO_GET_STATE' });
    if (state) return state;
  } catch {
    // Pages opened before the extension was loaded need the content script injected.
  }

  await chrome.scripting.insertCSS({ target: { tabId }, files: ['assets/content.css'] });
  await chrome.scripting.executeScript({ target: { tabId }, files: ['assets/content.js'] });

  // React registers the message listener after mounting the content script.
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const state = await chrome.tabs.sendMessage(tabId, { action: 'INSPECTO_GET_STATE' });
      if (state) return state;
    } catch {
      // The listener may not be ready yet.
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error('Inspector did not initialize');
}

function render() {
  status.textContent = settings.active ? 'Active on this tab' : 'Off on this tab';
  button.textContent = settings.active ? 'Stop inspection' : 'Start inspection';
  checkbox.checked = settings.showBorder;
  dot.classList.toggle('active', settings.active);
}
function fail(message) {
  button.disabled = true;
  checkbox.disabled = true;
  status.textContent = 'Unavailable';
  error.textContent = message;
  error.hidden = false;
}
async function change(value) {
  button.disabled = true;
  checkbox.disabled = true;
  try {
    settings = await chrome.tabs.sendMessage(tabId, { action: 'INSPECTO_SET_STATE', value });
    if (!settings) throw new Error('Inspector unavailable');
    render();
    button.disabled = false;
    checkbox.disabled = false;
    await chrome.action.setIcon({ tabId, path: chrome.runtime.getURL(settings.active ? 'icon-enabled.png' : 'icon.png') }).catch(() => {});
    if (typeof value.active === 'boolean' && settings.active === value.active) window.close();
  } catch {
    fail('Could not update inspection. Refresh the page and try again.');
  }
}
button.addEventListener('click', () => change({ active: !settings.active }));
checkbox.addEventListener('change', () => change({ showBorder: checkbox.checked }));
async function load() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error('No active tab');
    tabId = tab.id;
    settings = await connectToPage();
    render();
    button.disabled = false;
    checkbox.disabled = false;
    chrome.action.setIcon({ tabId, path: chrome.runtime.getURL(settings.active ? 'icon-enabled.png' : 'icon.png') }).catch(() => {});
  } catch {
    fail('Inspecto could not access this page. Browser pages and extension stores are restricted; check site permissions or refresh and try again.');
  }
}
load();
