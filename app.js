const $=id=>document.getElementById(id),money=n=>Number(n).toLocaleString('en-GB',{style:'currency',currency:'GBP'}),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let tab=0,salary=36000,paye=4686,clients=['Studio A','Studio B'],invoices=[{client:'Studio A',ref:'INV-001',amount:9000,paid:true,date:'2026-11-01',paidDate:'2026-11-01'},{client:'Studio B',ref:'INV-002',amount:2000,paid:false,date:'2026-12-01'}];const invoiceTotal = paid => invoices.filter(invoice => invoice.paid === paid)
  .reduce((total, invoice) => total + Math.round(invoice.amount * 100), 0) / 100;

const metric = (label, value) => `<div class="card"><small>${label}</small><div class="num">${money(value)}</div></div>`;
function renderHome() {
  const received = invoiceTotal(true);
  $('freelance').innerHTML = [
    ['Received', received],
    ['Outstanding invoices', invoiceTotal(false)],
    ['Recorded expenses', taxInputs.expenses],
    ['Cash profit', received - taxInputs.expenses]
  ].map(([label, value]) => metric(label, value)).join('');
  $('employment').innerHTML = [
    ['Gross earnings recorded', salary],
    ['PAYE income tax paid', paye]
  ].map(([label, value]) => metric(label, value)).join('');
}
function showPage(page) {
  currentPage = page;
  for (const name of ['home', 'income', 'wealth', 'tax', 'settings']) {
    $(name).hidden = name !== page;
    const button = $(name + '-nav');
    if (name === page) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (page === 'home') {renderHome();renderWealth();renderTax();}
  if (page === 'wealth') renderWealth();
  if (page === 'tax') {fillTax();renderTax();}
  window.scrollTo(0, 0);
}
const names=['Employment','Add Invoice','Invoices','Clients'];function render(){ $('tabs').innerHTML=names.map((n,i)=>`<button class="${tab===i?'active':''}" aria-pressed="${tab===i}" onclick="go(${i})">${n}</button>`).join('');let v=$('view');if(tab===0)v.innerHTML=`<div class="card hero"><small>GROSS EMPLOYMENT EARNINGS</small><div class="amount">${money(salary)}</div><small>Recorded tax-year total</small></div><div class="card"><small>PAYE income tax paid</small><div class="num">${money(paye)}</div></div><form class="card" id="form"><h2>Update employment</h2><label for="field-salary">Taxable employment income (£)</label><input id="field-salary" name="salary" type="number" min="0" step=".01" required value="${salary}"><label for="field-paye">PAYE income tax paid (£)</label><input id="field-paye" name="paye" type="number" min="0" step=".01" required value="${paye}"><button class="primary">Save employment</button></form>`;if(tab===1)v.innerHTML=`<form class="card" id="form"><h2>New invoice</h2><label for="field-client">Client</label><select id="field-client" name="client">${clients.map(c=>`<option>${esc(c)}</option>`).join('')}</select><label for="field-ref">Invoice reference</label><input id="field-ref" name="ref" required placeholder="INV-003"><label for="field-date">Invoice date</label><input id="field-date" name="date" type="date" required><label for="field-amount">Amount (£)</label><input id="field-amount" name="amount" type="number" min=".01" step=".01" required placeholder="0.00"><label for="field-paid">Status</label><select id="field-paid" name="paid"><option value="false">Outstanding</option><option value="true">Paid</option></select><label for="field-paid-date">Payment date if paid</label><input id="field-paid-date" name="paidDate" type="date"><button class="primary">Add invoice</button></form>`;if(tab===2)v.innerHTML=`<div class="grid"><div class="card"><small>Received</small><div class="num">${money(invoiceTotal(true))}</div></div><div class="card"><small>Outstanding</small><div class="num">${money(invoiceTotal(false))}</div></div></div><div class="card"><h2>Invoices</h2>${invoices.map((i,j)=>`<div class="line"><div class="row"><strong>${esc(i.client)}</strong><strong>${money(i.amount)}</strong></div><div class="row"><small>${esc(i.ref)} · ${esc(i.date)} · ${i.paid?'Paid ' + esc(i.paidDate):'Outstanding'}</small>${i.paid?'':`<label for="paid-${j}">Payment received</label><input id="paid-${j}" type="date" value="${today()}"><button onclick="pay(${j})">Mark paid</button>`}</div></div>`).join('')}</div>`;if(tab===3)v.innerHTML=`<div class="card"><h2>Your clients</h2>${clients.map(c=>`<div class="line row"><strong>${esc(c)}</strong><small>${invoices.filter(i=>i.client===c).length} invoice(s)</small></div>`).join('')}</div><form class="card" id="form"><h2>Add client</h2><label for="field-client">Client name</label><input id="field-client" name="client" required><button class="primary">Add client</button></form>`;let f=$('form');if(f)f.onsubmit=e=>{e.preventDefault();let d=new FormData(f);if(tab===0){salary=+d.get('salary');paye=+d.get('paye');queueSave();render();$('msg').textContent='Employment updated.'}else if(tab===1){const paid = d.get('paid') === 'true';
  if (paid && !d.get('paidDate')) { $('msg').textContent='Enter the payment date for a paid invoice.'; return; }
  if (!clients.length) { $('msg').textContent='Add a client before recording an invoice.'; return; }
  invoices.push({client:d.get('client'),ref:d.get('ref').trim(),date:d.get('date'),amount:+d.get('amount'),paid,paidDate:paid?d.get('paidDate'):''});queueSave();go(2);$('msg').textContent='Invoice added.'}else{let c=d.get('client').trim();if(c&&!clients.includes(c)){clients.push(c);queueSave();}render();$('msg').textContent='Client list updated.'}}}function go(i){tab=i;$('msg').textContent='';render()}function pay(i){const paidDate = $('paid-'+i).value;
  if (!paidDate) { $('msg').textContent='Choose the date payment was received.'; return; }
  invoices[i].paid=true;invoices[i].paidDate=paidDate;queueSave();render();$('msg').textContent='Invoice marked paid.'}
const dateText = date => new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric'
}).format(new Date(date + 'T00:00:00Z'));
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/London'}).format(new Date());
const valuation = entry => entry.cash + entry.investments + entry.other - entry.debt;
const seed = [
  {date:'2026-08-01',cash:25000,investments:16000,other:1500,debt:500},
  {date:'2026-09-01',cash:26000,investments:17900,other:1500,debt:500},
  {date:'2026-10-01',cash:26600,investments:16500,other:1500,debt:500},
  {date:'2026-11-01',cash:27000,investments:19500,other:1500,debt:500},
  {date:'2026-12-01',cash:28000,investments:21000,other:1500,debt:500}
];
let snapshots = structuredClone(seed);
let taxInputs = {expenses:1800, deducted:594, reserve:1000, plan2:true};
let currentPage = 'home';

function renderWealth() {
  const entries = [...snapshots].sort((a,b) => a.date.localeCompare(b.date));
  const last = entries.at(-1);
  let chart = '<p>No valuations recorded.</p>';
  if (last) {
    const amounts = entries.map(valuation);
    const low = Math.min(...amounts), high = Math.max(...amounts);
    const firstDate = Date.parse(entries[0].date);
    const span = Date.parse(last.date) - firstDate;
    const coords = entries.map((entry, i) => [
      span ? 12 + 296 * (Date.parse(entry.date) - firstDate) / span : 160,
      high > low ? 76 - 62 * (amounts[i] - low) / (high - low) : 45
    ]);
    chart = `<div class="amount">${money(valuation(last))}</div>
      <svg viewBox="0 0 320 90" width="100%" role="img" aria-label="${esc('Recorded net worth from ' + money(valuation(entries[0])) + ' to ' + money(valuation(last)))}">
      <polyline points="${coords.map(point=>point.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5"/>
      ${coords.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`).join('')}</svg>
      <small>Latest valuation · ${dateText(last.date)}</small>`;
  }
  const card = '<small>NET WORTH</small>' + chart;
  $('wealth-chart').innerHTML = card;
  $('home-wealth').innerHTML = card;
  $('history').innerHTML = [...entries].reverse().map(entry => `<div class="line">
    <div class="row"><strong>${dateText(entry.date)}</strong><strong>${money(valuation(entry))}</strong></div>
    <small>Cash ${money(entry.cash)} · Investments ${money(entry.investments)} · Other ${money(entry.other)} · Debts ${money(entry.debt)}</small>
    <button type="button" onclick="editSnapshot(${snapshots.indexOf(entry)})">Edit valuation</button>
  </div>`).join('') || '<p>No valuations recorded.</p>';
}

function editSnapshot(index) {
  const entry = snapshots[index];
  const form = $('wealth-form');
  for (const [name, value] of Object.entries(entry)) form.elements.namedItem(name).value = value;
  form.elements.namedItem('cash').focus();
}

function setSnapshot(entry) {
  snapshots = snapshots.filter(item => item.date !== entry.date);
  snapshots.push(entry);
  renderWealth();
  queueSave();
}

const positive = value => Math.max(0, value);
const penny = value => Math.round((value + Number.EPSILON) * 100) / 100;
function estimateTax(employment, payeTax, received, assumptions) {
  const profit = positive(penny(received - assumptions.expenses));
  const income = penny(employment + profit);
  const allowance = positive(12570 - Math.floor(positive(income - 100000) / 2));
  const taxable = positive(income - allowance);
  const grossTax = penny(Math.min(taxable, 37700) * .2
    + Math.min(positive(taxable - 37700), 87440) * .4
    + positive(taxable - 125140) * .45);
  const class4 = penny(Math.min(positive(profit - 12570), 37700) * .06
    + positive(profit - 50270) * .02);
  const loan = assumptions.plan2 ? positive(Math.floor(positive(income - 29385) * .09) - assumptions.deducted) : 0;
  const taxBalance = penny(grossTax - payeTax);
  const total = penny(taxBalance + class4 + loan);
  return {profit, taxBalance, class4, loan, total, toReserve:positive(penny(total - assumptions.reserve))};
}

function renderTax() {
  const result = estimateTax(salary, paye, penny(invoices.filter(invoice => invoice.paid && invoice.paidDate >= '2026-04-06' && invoice.paidDate < '2027-04-06').reduce((sum, invoice) => sum + invoice.amount, 0)), taxInputs);
  $('tax-results').innerHTML = [
    ['Freelance taxable profit', result.profit],
    ['Income Tax after PAYE', result.taxBalance],
    ['Class 4 National Insurance', result.class4],
    ['Plan 2 after payroll deductions', result.loan],
    ['Estimated balance', result.total],
    ['Extra to set aside', result.toReserve]
  ].map(([label, value]) => metric(label, value)).join('');
  $('home-tax').innerHTML = metric('Estimated Self Assessment balance', result.total);
}

function fillTax() {
  const form = $('tax-form');
  for (const [name, value] of Object.entries(taxInputs)) {
    const field = form.elements.namedItem(name);
    if (field.type === 'checkbox') field.checked = value;
    else field.value = value;
  }
}

const vaultName = 'balance.v3.vault';
const iterations = 600000;
const formatVersion = 1;
const associatedData = new TextEncoder().encode('Balance V3 vault format 1');
let key = null;
let salt = null;
let idleTimer;
let pendingSave = Promise.resolve();
let writeNumber = 0;
let savedNumber = 0;
let busy = false;
let vaultReady = false;
let storedEnvelope = null;

const base64 = bytes => btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
const fromBase64 = text => Uint8Array.from(atob(text), character => character.charCodeAt(0));
function state() {
  return {salary, paye, clients, invoices, snapshots, taxInputs};
}

function applyState(data) {
  ({salary, paye, clients, invoices, snapshots, taxInputs} = data);
  tab = 0;
}

async function deriveKey(passphrase, saltValue) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({
    name:'PBKDF2', hash:'SHA-256', iterations, salt:saltValue
  }, material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}

async function encryptState(data, secret, saltValue) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:associatedData}, secret, bytes);
  return JSON.stringify({version:formatVersion,salt:base64(saltValue),iv:base64(iv),data:base64(new Uint8Array(ciphertext))});
}

async function openVault(text, passphrase) {
  if (text.length > 4000000) throw new Error('The backup exceeds the supported size.');
  const envelope = JSON.parse(text);
  if (envelope.version !== formatVersion) throw new Error('Unsupported Balance backup format.');
  const s = fromBase64(envelope.salt), iv = fromBase64(envelope.iv);
  if (s.length !== 16 || iv.length !== 12) throw new Error('Invalid Balance backup.');
  const secret = await deriveKey(passphrase, s);
  const decrypted = await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:associatedData}, secret, fromBase64(envelope.data));
  const data = JSON.parse(new TextDecoder().decode(decrypted));
  const moneyValue = value => Number.isFinite(value) && value >= 0;
  const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));
  const validInvoice = invoice => invoice && typeof invoice.client === 'string' && typeof invoice.ref === 'string'
    && moneyValue(invoice.amount) && validDate(invoice.date) && typeof invoice.paid === 'boolean'
    && (invoice.paid ? validDate(invoice.paidDate) : invoice.paidDate === '');
  const validSnapshot = entry => entry && validDate(entry.date)
    && [entry.cash, entry.investments, entry.other, entry.debt].every(moneyValue);
  if (!data || !Array.isArray(data.clients) || !data.clients.every(client => typeof client === 'string')
      || !Array.isArray(data.invoices) || !data.invoices.every(validInvoice)
      || !Array.isArray(data.snapshots) || !data.snapshots.every(validSnapshot) || !data.taxInputs
      || ![data.salary, data.paye, data.taxInputs.expenses, data.taxInputs.deducted, data.taxInputs.reserve].every(moneyValue)
      || typeof data.taxInputs.plan2 !== 'boolean') throw new Error('Invalid Balance data.');
  return {data, secret, salt:s};
}

function showSaveWarning(message = '') {
  const warning = $('save-warning');
  warning.textContent = message;
  warning.hidden = !message;
}

function queueSave() {
  if (!key) return;
  const data = structuredClone(state()), secret = key, saltValue = salt;
  const number = ++writeNumber;
  pendingSave = pendingSave.then(async () => {
    const encrypted = await encryptState(data, secret, saltValue);
    if (encrypted.length > 4000000) throw new Error('The vault exceeds the supported size.');
    const commit = () => {
      if (localStorage.getItem(vaultName) !== storedEnvelope) throw new Error('Vault changed in another tab.');
      localStorage.setItem(vaultName, encrypted);
      storedEnvelope = encrypted;
      savedNumber = number;
    };
    if (navigator.locks) await navigator.locks.request(vaultName, commit);
    else commit();
    showSaveWarning();
    $('vault-message').textContent = 'Encrypted changes saved.';
  }).catch(() => {
    const message = 'Changes could not be saved. Keep Balance open and use Settings to export an encrypted backup.';
    showSaveWarning(message);
    $('vault-message').textContent = message;
  });
}

function resetIdle() {
  clearTimeout(idleTimer);
  if (key) idleTimer = setTimeout(lockVault, 5 * 60 * 1000);
}

function displayVault(locked) {
  for (const id of ['app-content', 'app-nav']) $(id).hidden = locked;
  $('unlock-panel').hidden = !locked;
  $('data-status').textContent = key ? 'PRIVATE VAULT' : 'DEMO DATA · RESETS ON RELOAD';
  $('create-form').hidden = !!key || !vaultReady;
  $('restore-form').hidden = !!key || !vaultReady;
  $('vault-controls').hidden = !key;
}

async function lockVault() {
  if (!key || busy) return;
  busy = true;
  displayVault(true);
  $('unlock-form').hidden = true;
  $('unlock-message').textContent = 'Saving and locking…';
  clearTimeout(idleTimer);
  await pendingSave;
  if (writeNumber !== savedNumber) {
    displayVault(false);
    $('unlock-form').hidden = false;
    $('unlock-message').textContent = '';
    showPage('settings');
    busy = false;
    return;
  }
  key = salt = storedEnvelope = null;
  applyState({salary:0,paye:0,clients:[],invoices:[],snapshots:[],taxInputs:{expenses:0,deducted:0,reserve:0,plan2:true}});
  render();
  renderHome();
  renderWealth();
  renderTax();
  fillTax();
  $('wealth-form').reset();
  $('msg').textContent = '';
  $('wealth-message').textContent = '';
  $('unlock-form').hidden = false;
  $('unlock-message').textContent = '';
  $('unlock-password').focus();
  busy = false;
}

function enterVault(data, secret, saltValue, envelope) {
  applyState(data);
  key = secret;
  salt = saltValue;
  storedEnvelope = envelope;
  writeNumber = savedNumber = 0;
  showSaveWarning();
  $('wealth-form').reset();
  $('wealth-form').elements.namedItem('date').value = today();
  $('wealth-message').textContent = '';
  $('msg').textContent = '';
  $('vault-message').textContent = '';
  render();
  displayVault(false);
  showPage('home');
  resetIdle();
}

async function exportVault() {
  if (!key || busy) return;
  busy = true;
  try {
    const payload = await encryptState(state(), key, salt);
    if (payload.length > 4000000) throw new Error('The backup exceeds the supported size.');
    const url = URL.createObjectURL(new Blob([payload],{type:'application/json'}));
    const link = Object.assign(document.createElement('a'), {href:url,download:`balance-backup-${today()}.json`});
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('vault-message').textContent = 'Encrypted backup exported.';
  } catch {
    $('vault-message').textContent = 'Could not export an encrypted backup.';
  } finally {
    busy = false;
    resetIdle();
  }
}

function initVault() {
  let existing = false;
  try {
    existing = !!localStorage.getItem(vaultName);
    vaultReady = !!globalThis.crypto?.subtle;
  } catch {}
  displayVault(existing);
  if (!vaultReady) {
    $('vault-message').textContent = 'Encrypted storage requires a supported browser over HTTPS.';
    $('unlock-message').textContent = 'Open Balance over HTTPS in a browser that supports encrypted storage.';
    if (existing) $('unlock-form').hidden = true;
    return;
  }
  const empty = () => ({salary:0,paye:0,clients:[],invoices:[],snapshots:[],taxInputs:{expenses:0,deducted:0,reserve:0,plan2:true}});
  $('create-form').onsubmit = async event => {
    event.preventDefault();
    if (busy || key) return;
    if (localStorage.getItem(vaultName)) {
      displayVault(true);
      return;
    }
    const form = event.currentTarget, fields = new FormData(form);
    const passphrase = fields.get('password');
    if (passphrase !== fields.get('confirm')) {
      $('vault-message').textContent = 'The passphrases do not match.';
      return;
    }
    busy = true;
    try {
      const data = empty();
      const s = crypto.getRandomValues(new Uint8Array(16));
      const secret = await deriveKey(passphrase, s);
      const encrypted = await encryptState(data, secret, s);
      if (localStorage.getItem(vaultName)) throw new Error('Vault already exists.');
      localStorage.setItem(vaultName, encrypted);
      form.reset();
      enterVault(data, secret, s, encrypted);
    } catch {
      $('vault-message').textContent = 'Could not create the vault. Browser storage may be unavailable.';
    } finally { busy = false; }
  };
  $('unlock-form').onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    const form = event.currentTarget;
    try {
      const text = localStorage.getItem(vaultName);
      const result = await openVault(text, new FormData(form).get('password'));
      form.reset();
      enterVault(result.data, result.secret, result.salt, text);
      $('unlock-message').textContent = '';
    } catch {
      $('unlock-message').textContent = 'Could not unlock. Check your passphrase.';
    } finally { busy = false; }
  };
  $('restore-form').onsubmit = async event => {
    event.preventDefault();
    if (busy || key) return;
    if (localStorage.getItem(vaultName)) {
      displayVault(true);
      return;
    }
    busy = true;
    const form = event.currentTarget, fields = new FormData(form);
    try {
      const file = fields.get('backup');
      if (file.size > 4000000) throw new Error('The backup exceeds the supported size.');
      const text = await file.text();
      const result = await openVault(text, fields.get('password'));
      if (localStorage.getItem(vaultName)) throw new Error('Vault already exists.');
      localStorage.setItem(vaultName, text);
      form.reset();
      enterVault(result.data, result.secret, result.salt, text);
    } catch {
      $('vault-message').textContent = 'Could not restore. Check the backup file and its passphrase.';
    } finally { busy = false; }
  };
  for (const event of ['pointerdown','keydown','touchstart']) document.addEventListener(event, resetIdle, {passive:true});
  window.addEventListener('storage', event => {
    if (event.key === vaultName && key) {
      const message = writeNumber === savedNumber
        ? 'The vault changed in another tab. Reopen Balance here before making edits.'
        : 'The vault changed in another tab. Export a backup of this tab’s unsaved changes before closing it.';
      showSaveWarning(message);
      $('vault-message').textContent = message;
    }
  });
  window.addEventListener('beforeunload', event => {
    if (key && writeNumber !== savedNumber) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
}


$('wealth-form').elements.namedItem('date').value = today();
$('wealth-form').onsubmit = event => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const value = {date:fields.get('date')};
  for (const balance of ['cash','investments','other','debt']) value[balance] = Number(fields.get(balance));
  setSnapshot(value);
  $('wealth-message').textContent = 'Valuation recorded.';
};
$('tax-form').onsubmit = event => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  taxInputs = {expenses:Number(fields.get('expenses')),deducted:Number(fields.get('deducted')),reserve:Number(fields.get('reserve')),plan2:fields.has('plan2')};
  renderTax();
  queueSave();
};
render();
showPage('home');
initVault();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
