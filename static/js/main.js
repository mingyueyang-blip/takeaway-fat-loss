(function () {
  'use strict';

  const STORAGE_KEY = 'waimai_amounts';

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => el.querySelectorAll(sel);

  const page = document.querySelector('.page');
  const btnDraw = $('#btnDraw');
  const ballTrack = $('#ballTrack');
  const ball = $('#ball');
  const modalResult = $('#modalResult');
  const modalAmount = $('#modalAmount');
  const modalSummary = $('#modalSummary');
  const resultName = $('#resultName');
  const resultMode = $('#resultMode');
  const resultCalories = $('#resultCalories');
  const resultPairing = $('#resultPairing');
  const resultNotes = $('#resultNotes');
  const confettiContainer = $('#confettiContainer');
  const amountDate = $('#amountDate');
  const amountInput = $('#amountInput');
  const toast = $('#toast');

  let currentMode = 'diet';
  let lastResult = null;

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getDayOfWeek() {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[new Date().getDay()];
  }

  function getAmounts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function setAmounts(obj) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  }

  function addAmount(dateKey, value) {
    const amounts = getAmounts();
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) return false;
    const prev = amounts[dateKey] || 0;
    amounts[dateKey] = Math.round((prev + num) * 100) / 100;
    setAmounts(amounts);
    return true;
  }

  // ---------- 模式切换 ----------
  $$('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', function () {
      const mode = this.getAttribute('data-mode');
      currentMode = mode;
      $$('.mode-btn').forEach((b) => b.classList.remove('active'));
      $$('.mode-btn').forEach((b) => b.setAttribute('aria-pressed', b === this ? 'true' : 'false'));
      this.classList.add('active');
    });
  });

  // ---------- 抽卡流程 ----------
  function playBallAnimation() {
    ballTrack.classList.remove('playing');
    ball.offsetHeight;
    ballTrack.classList.add('playing');
    return new Promise((resolve) => {
      setTimeout(() => {
        ballTrack.classList.remove('playing');
        resolve();
      }, 1200);
    });
  }

  function showConfetti() {
    const colors = ['#FBBF24', '#F472B6', '#60A5FA', '#34D399', '#F97316'];
    const count = 50;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.cssText = [
        'position:absolute',
        'width:8px',
        'height:8px',
        'background:' + colors[Math.floor(Math.random() * colors.length)],
        'left:' + Math.random() * 100 + '%',
        'top:-10px',
        'opacity:0',
        'border-radius:2px',
        'animation: confetti-fall 2.5s ease-out forwards',
        'animation-delay:' + Math.random() * 0.5 + 's',
      ].join(';');
      confettiContainer.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }
  }

  function openResultModal(data) {
    lastResult = data;
    resultName.textContent = data.name;
    resultMode.textContent = data.mode === 'diet' ? '减脂模式' : '放纵模式';
    resultMode.style.color = data.mode === 'diet' ? '#0D9488' : '#EA580C';

    let calorieHtml = '约 ' + data.calories + ' kcal';
    if (data.calorie_note) {
      calorieHtml += ' <span class="calorie-note">' + escapeHtml(data.calorie_note) + '</span>';
    }
    resultCalories.innerHTML = calorieHtml;

    resultPairing.textContent = data['搭配'] || '';

    const notesTitle = $('#resultNotesTitle');
    const notes = data['注意事项'];
    resultNotes.innerHTML = '';
    if (Array.isArray(notes) && notes.length) {
      notesTitle.textContent = '# 注意事项';
      notes.forEach((n) => {
        const li = document.createElement('li');
        li.textContent = n;
        resultNotes.appendChild(li);
      });
    } else if (data['快乐提示']) {
      notesTitle.textContent = '# 快乐提示';
      const li = document.createElement('li');
      li.textContent = data['快乐提示'];
      resultNotes.appendChild(li);
    } else {
      notesTitle.textContent = '# 注意事项';
    }

    modalResult.hidden = false;
    showConfetti();
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function closeResultModal() {
    modalResult.hidden = true;
  }

  async function doDraw() {
    if (btnDraw.disabled) return;
    btnDraw.disabled = true;
    btnDraw.textContent = '抽取中…';

    let data;
    try {
      const res = await fetch('/draw?mode=' + encodeURIComponent(currentMode));
      if (!res.ok) throw new Error('draw failed');
      data = await res.json();
    } catch (e) {
      btnDraw.disabled = false;
      btnDraw.textContent = '点击抽取';
      alert('抽卡失败，请重试');
      return;
    }

    await playBallAnimation();
    btnDraw.disabled = false;
    btnDraw.textContent = '点击抽取';
    openResultModal(data);
  }

  btnDraw.addEventListener('click', doDraw);

  $('#btnDrawAgain').addEventListener('click', function () {
    closeResultModal();
    doDraw();
  });

  $('#btnEatThis').addEventListener('click', function () {
    closeResultModal();
    openAmountModal();
  });

  modalResult.querySelector('.modal-backdrop').addEventListener('click', closeResultModal);

  // ---------- 金额记录 ----------
  function openAmountModal() {
    amountDate.textContent = getTodayKey() + ' ' + getDayOfWeek();
    amountInput.value = '';
    amountInput.focus();
    modalAmount.hidden = false;
  }

  function closeAmountModal() {
    modalAmount.hidden = true;
  }

  $('#btnRecord').addEventListener('click', openAmountModal);

  $('#btnAmountCancel').addEventListener('click', closeAmountModal);
  $('#amountBackdrop').addEventListener('click', closeAmountModal);

  $('#btnAmountSave').addEventListener('click', function () {
    const raw = amountInput.value.trim();
    if (!raw) {
      alert('请输入金额');
      return;
    }
    const today = getTodayKey();
    if (!addAmount(today, raw)) {
      alert('请输入有效金额');
      return;
    }
    closeAmountModal();
    toast.textContent = '保存成功';
    toast.hidden = false;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      toast.hidden = true;
    }, 2000);
  });

  amountInput.addEventListener('input', function () {
    this.value = this.value.replace(/[^\d.]/g, '');
  });

  // ---------- 本周总结 ----------
  function getWeekRange() {
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    monday.setHours(0, 0, 0, 0);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const daysElapsed = Math.floor((today - monday) / (24 * 60 * 60 * 1000)) + 1;
    return { monday, daysElapsed: Math.min(7, Math.max(1, daysElapsed)) };
  }

  function dateToKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function isWeekend(d) {
    const day = d.getDay();
    return day === 0 || day === 6;
  }

  function openSummaryModal() {
    const amounts = getAmounts();
    const { monday, daysElapsed } = getWeekRange();

    let total = 0;
    let weekdayTotal = 0;
    let weekdayDays = 0;
    let weekendTotal = 0;
    let weekendDays = 0;

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const key = dateToKey(d);
      const val = amounts[key];
      if (val != null && val > 0) {
        total += val;
        if (isWeekend(d)) {
          weekendTotal += val;
          weekendDays += 1;
        } else {
          weekdayTotal += val;
          weekdayDays += 1;
        }
      }
    }

    const recordedDays = (weekdayDays + weekendDays);
    const weekdayAvg = weekdayDays ? (weekdayTotal / weekdayDays).toFixed(2) : '—';
    const weekendAvg = weekendDays ? (weekendTotal / weekendDays).toFixed(2) : '—';
    const overallAvg = daysElapsed > 0 ? (total / daysElapsed).toFixed(2) : '—';

    $('#summaryOverall').textContent =
      '本周已过 ' + daysElapsed + ' 天，已记录 ' + recordedDays + ' 天；总金额 ¥' + total.toFixed(2) + '，日均 ¥' + overallAvg;
    $('#summaryWeekday').textContent =
      weekdayDays ? '已记录 ' + weekdayDays + ' 天，总金额 ¥' + weekdayTotal.toFixed(2) + '，日均 ¥' + weekdayAvg : '暂无记录';
    $('#summaryWeekend').textContent =
      weekendDays ? '已记录 ' + weekendDays + ' 天，总金额 ¥' + weekendTotal.toFixed(2) + '，日均 ¥' + weekendAvg : '暂无记录';

    modalSummary.hidden = false;
  }

  $('#btnSummary').addEventListener('click', openSummaryModal);
  $('#btnSummaryClose').addEventListener('click', () => (modalSummary.hidden = true));
  $('#summaryBackdrop').addEventListener('click', () => (modalSummary.hidden = true));
})();
