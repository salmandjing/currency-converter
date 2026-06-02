(() => {
  'use strict';

  // Fallback rates
  const FALLBACK = { VND: 25400, THB: 33.5 };
  let rates = { VND: FALLBACK.VND, THB: FALLBACK.THB };
  let rateTime = null;

  // Elements
  const $ = (s) => document.querySelector(s);
  const tabs = document.querySelectorAll('.tab');

  // Vietnam elements
  const usdVn = $('#usd-input-vn');
  const vndIn = $('#vnd-input');
  const resultVnCompact = $('#result-vn-compact');
  const resultVnFull = $('#result-vn-full');
  const vndRateEl = $('#vnd-rate');
  const vndTimeEl = $('#vnd-time');

  // Thailand elements
  const usdTh = $('#usd-input-th');
  const thbIn = $('#thb-input');
  const resultThCompact = $('#result-th-compact');
  const resultThFull = $('#result-th-full');
  const thbRateEl = $('#thb-rate');
  const thbTimeEl = $('#thb-time');

  // === Tab switching ===
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
      $(`#tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // === Number formatting ===
  function formatNumber(n) {
    return new Intl.NumberFormat('en-US').format(Math.round(n));
  }

  function compactNumber(n, symbol) {
    const abs = Math.abs(n);
    if (abs >= 1_000_000) {
      const m = n / 1_000_000;
      return `${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)}M ${symbol}`;
    }
    if (abs >= 10_000) {
      const k = n / 1_000;
      return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K ${symbol}`;
    }
    return `${formatNumber(n)} ${symbol}`;
  }

  function formatUSD(n) {
    return `$${n < 0.01 && n > 0 ? n.toFixed(4) : n.toFixed(2)}`;
  }

  // === Conversion logic ===
  // direction: 'toLocal' = USD→local, 'toUSD' = local→USD
  function convertVN(direction) {
    if (direction === 'toLocal') {
      const usd = parseFloat(usdVn.value);
      if (isNaN(usd) || usd === 0) {
        vndIn.value = '';
        resultVnCompact.textContent = '';
        resultVnFull.textContent = '';
        return;
      }
      const vnd = usd * rates.VND;
      vndIn.value = '';
      resultVnCompact.textContent = compactNumber(vnd, '₫');
      resultVnFull.textContent = vnd >= 10000 ? `${formatNumber(vnd)} ₫` : '';
    } else {
      const vnd = parseFloat(vndIn.value);
      if (isNaN(vnd) || vnd === 0) {
        usdVn.value = '';
        resultVnCompact.textContent = '';
        resultVnFull.textContent = '';
        return;
      }
      const usd = vnd / rates.VND;
      usdVn.value = '';
      resultVnCompact.textContent = formatUSD(usd);
      resultVnFull.textContent = `${formatNumber(vnd)} ₫`;
    }
  }

  function convertTH(direction) {
    if (direction === 'toLocal') {
      const usd = parseFloat(usdTh.value);
      if (isNaN(usd) || usd === 0) {
        thbIn.value = '';
        resultThCompact.textContent = '';
        resultThFull.textContent = '';
        return;
      }
      const thb = usd * rates.THB;
      thbIn.value = '';
      resultThCompact.textContent = `${formatNumber(thb)} ฿`;
      resultThFull.textContent = thb >= 1000 ? compactNumber(thb, '฿') : '';
    } else {
      const thb = parseFloat(thbIn.value);
      if (isNaN(thb) || thb === 0) {
        usdTh.value = '';
        resultThCompact.textContent = '';
        resultThFull.textContent = '';
        return;
      }
      const usd = thb / rates.THB;
      usdTh.value = '';
      resultThCompact.textContent = formatUSD(usd);
      resultThFull.textContent = `${formatNumber(thb)} ฿`;
    }
  }

  // Input listeners
  usdVn.addEventListener('input', () => convertVN('toLocal'));
  vndIn.addEventListener('input', () => convertVN('toUSD'));
  usdTh.addEventListener('input', () => convertTH('toLocal'));
  thbIn.addEventListener('input', () => convertTH('toUSD'));

  // Swap buttons
  $('#swap-vn').addEventListener('click', () => {
    const uv = usdVn.value;
    const vv = vndIn.value;
    usdVn.value = '';
    vndIn.value = '';
    if (vv) {
      usdVn.value = vv;
      // Treat as "local → USD" by putting local value in local field
      // Actually swap: if user had USD, put that number in VND field and vice versa
    }
    // Simple: swap focus
    if (uv) {
      vndIn.value = uv;
      convertVN('toUSD');
      vndIn.focus();
    } else if (vv) {
      usdVn.value = vv;
      convertVN('toLocal');
      usdVn.focus();
    }
  });

  $('#swap-th').addEventListener('click', () => {
    const ut = usdTh.value;
    const tv = thbIn.value;
    usdTh.value = '';
    thbIn.value = '';
    if (ut) {
      thbIn.value = ut;
      convertTH('toUSD');
      thbIn.focus();
    } else if (tv) {
      usdTh.value = tv;
      convertTH('toLocal');
      usdTh.focus();
    }
  });

  // === Bill cards ===
  const vnBills = [
    { denom: 10000, label: '10,000₫', css: 'bill-vn-10000' },
    { denom: 20000, label: '20,000₫', css: 'bill-vn-20000' },
    { denom: 50000, label: '50,000₫', css: 'bill-vn-50000' },
    { denom: 100000, label: '100,000₫', css: 'bill-vn-100000' },
    { denom: 200000, label: '200,000₫', css: 'bill-vn-200000' },
    { denom: 500000, label: '500,000₫', css: 'bill-vn-500000' },
  ];

  const thBills = [
    { denom: 20, label: '20฿', css: 'bill-th-20' },
    { denom: 50, label: '50฿', css: 'bill-th-50' },
    { denom: 100, label: '100฿', css: 'bill-th-100' },
    { denom: 500, label: '500฿', css: 'bill-th-500' },
    { denom: 1000, label: '1,000฿', css: 'bill-th-1000' },
  ];

  function renderBills() {
    const vnGrid = $('#bills-vn');
    vnGrid.innerHTML = vnBills
      .map((b) => {
        const usd = b.denom / rates.VND;
        return `<div class="bill-card ${b.css}">
          <div class="bill-denom">${b.label}</div>
          <div class="bill-usd">≈ ${formatUSD(usd)}</div>
        </div>`;
      })
      .join('');

    const thGrid = $('#bills-th');
    thGrid.innerHTML = thBills
      .map((b) => {
        const usd = b.denom / rates.THB;
        return `<div class="bill-card ${b.css}">
          <div class="bill-denom">${b.label}</div>
          <div class="bill-usd">≈ ${formatUSD(usd)}</div>
        </div>`;
      })
      .join('');
  }

  // === Rate display ===
  function updateRateDisplay() {
    vndRateEl.textContent = formatNumber(rates.VND);
    thbRateEl.textContent = rates.THB.toFixed(2);
    const timeStr = rateTime
      ? `Updated ${new Date(rateTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
      : 'Offline rates';
    vndTimeEl.textContent = timeStr;
    thbTimeEl.textContent = timeStr;
  }

  // === Fetch rates ===
  async function fetchRates() {
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      const data = await res.json();
      if (data.result === 'success' && data.rates) {
        rates.VND = data.rates.VND || FALLBACK.VND;
        rates.THB = data.rates.THB || FALLBACK.THB;
        rateTime = Date.now();
        // Cache for offline
        localStorage.setItem('rates', JSON.stringify({ ...rates, time: rateTime }));
      }
    } catch {
      // Try cached
      const cached = localStorage.getItem('rates');
      if (cached) {
        const parsed = JSON.parse(cached);
        rates.VND = parsed.VND || FALLBACK.VND;
        rates.THB = parsed.THB || FALLBACK.THB;
        rateTime = parsed.time || null;
      }
    }
    updateRateDisplay();
    renderBills();
  }

  // === Init ===
  // Load cached rates first for instant display
  const cached = localStorage.getItem('rates');
  if (cached) {
    const parsed = JSON.parse(cached);
    rates.VND = parsed.VND || FALLBACK.VND;
    rates.THB = parsed.THB || FALLBACK.THB;
    rateTime = parsed.time || null;
  }
  updateRateDisplay();
  renderBills();
  fetchRates();

  // === Register SW ===
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js');
  }
})();
