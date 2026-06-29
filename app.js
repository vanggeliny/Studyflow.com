/* ================================================
   STUDY FLOW — app.js
   Full Interactive Logic
   ================================================ */

// ===== TOAST =====
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

// ===== MODAL =====
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); });
});

// ===== SCROLL NAV =====
function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Sidebar active state on scroll
const sections = document.querySelectorAll('.sf-section');
const navItems = document.querySelectorAll('.nav-item[data-sec]');
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navItems.forEach(n => n.classList.remove('active'));
      const active = document.querySelector(`.nav-item[data-sec="${e.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-30% 0px -60% 0px' });
sections.forEach(s => observer.observe(s));

// Animate sections on scroll
const visObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      visObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
sections.forEach(s => visObs.observe(s));

// ===== HEADER DATE =====
(function() {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const now = new Date();
  const el = document.getElementById('heroDt');
  if (el) el.textContent = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()} · You have 4 classes today`;
})();

// ===== NOTIFICATIONS =====
let notifOpen = false;
const notifDot = document.getElementById('notifDot');
function toggleNotif() {
  if (!notifOpen) {
    toast('🔔 3 new notifications: Assignment due soon, Study group invite, Achievement unlocked!');
    notifDot.style.display = 'none';
  } else {
    toast('🔔 No new notifications');
  }
  notifOpen = !notifOpen;
}

// ===== SEARCH =====
function handleSearch(val) {
  if (!val.trim()) return;
  const sections = ['dashboard','schedule','assignments','pomodoro','statistics','subjects','notes','resources','achievements','about'];
  const matched = sections.filter(s => s.includes(val.toLowerCase()));
  if (matched.length) {
    toast(`🔍 Found results in: ${matched.join(', ')}`);
  }
}

// ===== CALENDAR =====
let calMonth = 5; // June (0-indexed)
let calYear = 2026;
let selectedDay = null;

const calEvents = {
  '2026-6-4':  { type: 'assign', label: 'Sociology Essay Due' },
  '2026-6-10': { type: 'exam',   label: 'Macroeconomics Midterm Exam' },
  '2026-6-13': { type: 'assign', label: 'Business Modeling Report Due' },
  '2026-6-18': { type: 'exam',   label: 'Chemistry Lab Final Exam' },
  '2026-6-19': { type: 'assign', label: 'Calculus Problem Set 8 Due' },
  '2026-6-24': { type: 'assign', label: 'Photography Portfolio Due' },
  '2026-6-26': { type: 'today',  label: 'Today · 4 classes scheduled' },
  '2026-6-29': { type: 'exam',   label: 'Mathematics Finals Exam' },
};

const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function renderCalendar() {
  const grid = document.getElementById('calGrid');
  const label = document.getElementById('calMonthFull');
  const secLabel = document.getElementById('calMonthLabel');
  if (!grid) return;

  label.textContent = `${monthNames[calMonth]} ${calYear}`;
  secLabel.textContent = `${monthNames[calMonth]} ${calYear}`;

  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  let html = days.map(d => `<div class="cal-head">${d}</div>`).join('');

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date();

  for (let i = 0; i < firstDay; i++) html += `<div class="cal-day empty"></div>`;

  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${calYear}-${calMonth + 1}-${d}`;
    const ev = calEvents[key];
    const isToday = today.getDate() === d && today.getMonth() === calMonth && today.getFullYear() === calYear;
    const isSel = selectedDay === d;
    let cls = 'cal-day';
    if (isToday) cls += ' today';
    else if (ev?.type === 'exam') cls += ' exam';
    else if (ev?.type === 'assign') cls += ' assign';
    if (isSel && !isToday) cls += ' selected';
    html += `<div class="${cls}" onclick="selectDay(${d})">${d}</div>`;
  }

  grid.innerHTML = html;
}

function selectDay(d) {
  selectedDay = d;
  renderCalendar();
  const key = `${calYear}-${calMonth + 1}-${d}`;
  const ev = calEvents[key];
  const detail = document.getElementById('calDetail');
  const title = document.getElementById('calDetailTitle');
  const list = document.getElementById('calDetailList');
  title.textContent = `📅 ${monthNames[calMonth]} ${d}, ${calYear}`;
  if (ev) {
    list.innerHTML = `<li>${ev.label}</li>`;
  } else {
    list.innerHTML = `<li>No events on this day — free to study! 📚</li>`;
  }
  detail.classList.add('show');
}

function changeMonth(dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth < 0) { calMonth = 11; calYear--; }
  selectedDay = null;
  document.getElementById('calDetail').classList.remove('show');
  renderCalendar();
}

renderCalendar();

// ===== SUBMIT TASK =====
const dlProgress = { 1: 75, 2: 40, 3: 20 };
function submitTask(id) {
  const btn = document.getElementById(`dl${id}btn`);
  const fill = document.getElementById(`dl${id}fill`);
  const label = document.getElementById(`dl${id}label`);
  if (btn.classList.contains('done')) { toast('✅ Already submitted!'); return; }
  btn.innerHTML = '<i class="ti ti-check"></i> Submitted!';
  btn.classList.add('done');
  fill.style.width = '100%';
  label.textContent = '100% complete';
  toast('🎉 Assignment submitted successfully! Great job, Nuy!');
  addActivity('check', '#EEF6FF', '#7DB9F6', `Submitted assignment #${id}`);
}

// ===== ADD ASSIGNMENT =====
function addAssignment() {
  const title = document.getElementById('aTitle').value.trim();
  const subject = document.getElementById('aSubject').value;
  const due = document.getElementById('aDue').value;
  const priority = document.getElementById('aPriority').value;
  if (!title) { toast('⚠️ Please enter a title!'); return; }

  const grid = document.getElementById('deadlineGrid');
  const colors = { High: '#FFE5E5', Medium: '#FFF2E5', Low: '#F5F0FF' };
  const textColors = { High: '#CC3333', Medium: '#CC7700', Low: '#6633CC' };
  const id = Date.now();
  const card = document.createElement('div');
  card.className = 'dl-card';
  card.innerHTML = `
    <span class="dl-priority" style="background:${colors[priority]};color:${textColors[priority]}">${priority} Priority</span>
    <div class="dl-title">${title}</div>
    <div class="dl-subject">${subject}${due ? ' · Due: ' + due : ''}</div>
    <div class="prog-bar"><div class="prog-fill" id="dlxfill${id}" style="width:0%;background:var(--blue)"></div></div>
    <span class="prog-label" id="dlxlabel${id}">0% complete</span>
    <div class="dl-bottom"><span class="dl-days">📅 New assignment</span>
    <button class="dl-submit-btn" id="dlxbtn${id}" onclick="
      this.innerHTML='<i class=\\'ti ti-check\\'></i> Submitted!';
      this.classList.add('done');
      document.getElementById('dlxfill${id}').style.width='100%';
      document.getElementById('dlxlabel${id}').textContent='100% complete';
      toast('✅ Submitted successfully!');
    "><i class='ti ti-send'></i> Submit</button></div>`;
  grid.appendChild(card);
  closeModal('modalAssign');
  document.getElementById('aTitle').value = '';
  toast(`✅ Assignment "${title}" added to ${subject}!`);
  addActivity('plus', '#EEF9F4', '#3BB77E', `Added assignment: ${title}`);
}

// ===== ADD NOTE =====
function addNote() {
  const title = document.getElementById('nTitle').value.trim();
  const body = document.getElementById('nBody').value.trim();
  const color = document.getElementById('nColor').value;
  if (!title) { toast('⚠️ Please enter a title!'); return; }

  const grid = document.getElementById('notesGrid');
  const today = new Date();
  const dateStr = `${today.toLocaleString('default',{month:'long'})} ${today.getDate()}, ${today.getFullYear()}`;
  const note = document.createElement('div');
  note.className = 'note-card';
  note.style.background = color;
  note.innerHTML = `
    <div class="note-title">${title}</div>
    <div class="note-body">${body || 'Empty note...'}</div>
    <div class="note-date">${dateStr}</div>`;
  note.onclick = () => toast(`📝 Opening: ${title}`);
  grid.insertBefore(note, grid.firstChild);
  closeModal('modalNote');
  document.getElementById('nTitle').value = '';
  document.getElementById('nBody').value = '';
  toast(`📝 Note "${title}" saved!`);
  addActivity('notes', '#FFF8E5', '#B89000', `Created note: ${title}`);
}

// ===== ADD SCHEDULE =====
function addSchedule() {
  const subject = document.getElementById('sSubject').value.trim();
  const time = document.getElementById('sTime').value;
  const room = document.getElementById('sRoom').value.trim();
  if (!subject) { toast('⚠️ Please enter a subject!'); return; }

  const list = document.getElementById('scheduleList');
  const colors = ['#7DB9F6','#B8E6D3','#D8C6F2','#FFD6C9','#FFF2B3'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const item = document.createElement('div');
  item.className = 'tl-item';
  item.innerHTML = `
    <span class="tl-time">${time || 'TBD'}</span>
    <span class="tl-dot" style="background:${color}"></span>
    <div class="tl-info">
      <div class="tl-subj">${subject}</div>
      <div class="tl-room">${room || 'Location TBD'}</div>
    </div>
    <span class="tl-badge" style="background:#FFF2EE;color:#C05830">Scheduled</span>`;
  item.onclick = () => toast(`📅 ${subject} — ${room || 'TBD'}`);
  list.appendChild(item);
  closeModal('modalSchedule');
  document.getElementById('sSubject').value = '';
  document.getElementById('sTime').value = '';
  document.getElementById('sRoom').value = '';
  toast(`📅 "${subject}" added to schedule!`);
}

// ===== UPLOAD FILE =====
function uploadFile() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.pdf,.pptx,.docx,.mp4,.png,.jpg';
  input.onchange = e => {
    const f = e.target.files[0];
    if (f) {
      toast(`📁 "${f.name}" uploaded successfully!`);
      addActivity('upload', '#EEF9F4', '#3BB77E', `Uploaded: ${f.name}`);
    }
  };
  input.click();
}

// ===== ACTIVITY FEED =====
function addActivity(icon, bg, color, text) {
  const list = document.getElementById('activityList');
  const now = 'Just now';
  const item = document.createElement('div');
  item.className = 'act-item';
  item.style.animation = 'fadeIn .3s ease';
  item.innerHTML = `
    <div class="act-icon" style="background:${bg}"><i class="ti ti-${icon}" style="color:${color}"></i></div>
    <span class="act-text">${text}</span>
    <span class="act-time">${now}</span>`;
  list.insertBefore(item, list.firstChild);
}

// ===== SUBJECT MODAL =====
function openSubject(name, owner, pct, done, total, assign, examDays) {
  const icons = { Economics:'📈', 'Business Modeling':'💼', Mathematics:'📐', Chemistry:'⚗️', Photography:'📷', Sociology:'🌍' };
  const colors = { Economics:'#EEF6FF', 'Business Modeling':'#EEF9F4', Mathematics:'#F5F0FF', Chemistry:'#FFF2EE', Photography:'#FFF8E5', Sociology:'#F0FFF8' };
  const fills = { Economics:'#7DB9F6', 'Business Modeling':'#B8E6D3', Mathematics:'#D8C6F2', Chemistry:'#FFD6C9', Photography:'#FFF2B3', Sociology:'#A8DCC0' };

  const modal = document.getElementById('modalAch');
  document.getElementById('achModalContent').innerHTML = `
    <div style="font-size:48px;margin-bottom:8px">${icons[name] || '📚'}</div>
    <h2 style="font-size:18px;font-weight:700;margin-bottom:4px">${name}</h2>
    <p style="color:var(--muted);font-size:12px;margin-bottom:20px">Owner: ${owner}</p>
    <div style="background:#F5F5F7;border-radius:12px;height:8px;overflow:hidden;margin-bottom:8px">
      <div style="height:100%;width:${pct}%;background:${fills[name] || '#7DB9F6'};border-radius:12px;transition:width .5s"></div>
    </div>
    <p style="font-size:13px;color:var(--muted);margin-bottom:20px">${pct}% complete · ${done}/${total} topics</p>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:20px">
      <div style="background:${colors[name] || '#EEF6FF'};border-radius:12px;padding:12px;text-align:center">
        <div style="font-size:18px;font-weight:700">${done}/${total}</div>
        <div style="font-size:10px;color:var(--muted)">Topics Done</div>
      </div>
      <div style="background:${colors[name] || '#EEF6FF'};border-radius:12px;padding:12px;text-align:center">
        <div style="font-size:18px;font-weight:700">${assign}</div>
        <div style="font-size:10px;color:var(--muted)">Assignments</div>
      </div>
      <div style="background:${colors[name] || '#EEF6FF'};border-radius:12px;padding:12px;text-align:center">
        <div style="font-size:18px;font-weight:700">${examDays}d</div>
        <div style="font-size:10px;color:var(--muted)">To Exam</div>
      </div>
    </div>
    <button class="btn-primary" onclick="closeModal('modalAch');toast('📖 Opening ${name} learning module...')">
      Continue Learning →
    </button>`;
  openModal('modalAch');
}

// ===== ACHIEVEMENTS MODAL =====
function showAch(emoji, name, sub, desc, meta, locked) {
  document.getElementById('achModalContent').innerHTML = `
    <div style="font-size:56px;margin-bottom:8px;${locked ? 'filter:grayscale(1);opacity:.5' : ''}">${emoji}</div>
    <h2 style="font-size:18px;font-weight:700;margin-bottom:4px">${name}</h2>
    <p style="color:var(--muted);font-size:12px;margin-bottom:16px">${sub}</p>
    <div style="background:${locked ? '#F5F5F7' : '#EEF6FF'};border-radius:14px;padding:16px;margin-bottom:16px;font-size:13px;color:#555;line-height:1.6;text-align:left">${desc}</div>
    <p style="font-size:11px;color:var(--muted)">${locked ? '🔒 ' : '✅ '}${meta}</p>`;
  openModal('modalAch');
}

// ===== POMODORO =====
let pomoSeconds = 25 * 60;
let pomoTotal = 25 * 60;
let pomoRunning = false;
let pomoInterval = null;
let pomoSessionsCount = 0;
let pomoFocusMinutes = 0;
const circumference = 2 * Math.PI * 88; // r=88

function fmt(s) {
  const m = Math.floor(s / 60), ss = s % 60;
  return `${m < 10 ? '0' : ''}${m}:${ss < 10 ? '0' : ''}${ss}`;
}

function updateRing(seconds) {
  const ring = document.getElementById('pomoRing');
  const pct = seconds / pomoTotal;
  const dash = pct * circumference;
  ring.setAttribute('stroke-dasharray', `${dash} ${circumference}`);
}

function pomoAction(action) {
  if (action === 'start') {
    if (pomoRunning) return;
    pomoRunning = true;
    document.getElementById('sessionBanner').classList.remove('show');
    pomoInterval = setInterval(() => {
      pomoSeconds--;
      document.getElementById('pomoTime').textContent = fmt(pomoSeconds);
      updateRing(pomoSeconds);
      if (pomoSeconds <= 0) {
        clearInterval(pomoInterval);
        pomoRunning = false;
        pomoSessionsCount++;
        pomoFocusMinutes += Math.floor(pomoTotal / 60);
        document.getElementById('pomoSessions').textContent = pomoSessionsCount;
        document.getElementById('pomoFocusTime').textContent = pomoFocusMinutes + 'm';
        document.getElementById('sessionBanner').classList.add('show');
        toast('🎉 Session complete! Take a break, Nuy!');
        addActivity('clock', '#EEF6FF', '#7DB9F6', `Completed Pomodoro session (${Math.floor(pomoTotal/60)}min)`);
        pomoSeconds = pomoTotal;
        document.getElementById('pomoTime').textContent = fmt(pomoSeconds);
        updateRing(pomoSeconds);
      }
    }, 1000);
    toast('▶️ Focus session started! You got this, Nuy!');
  } else if (action === 'pause') {
    clearInterval(pomoInterval);
    pomoRunning = false;
    toast('⏸ Timer paused');
  } else if (action === 'reset') {
    clearInterval(pomoInterval);
    pomoRunning = false;
    pomoSeconds = pomoTotal;
    document.getElementById('pomoTime').textContent = fmt(pomoSeconds);
    updateRing(pomoSeconds);
    document.getElementById('sessionBanner').classList.remove('show');
    toast('↺ Timer reset');
  }
}

function setMode(mins, label, btn) {
  clearInterval(pomoInterval);
  pomoRunning = false;
  pomoTotal = mins * 60;
  pomoSeconds = pomoTotal;
  document.getElementById('pomoTime').textContent = fmt(pomoSeconds);
  document.getElementById('pomoLbl').textContent = label;
  document.getElementById('sessionBanner').classList.remove('show');
  updateRing(pomoSeconds);
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  // Ring color
  const colors = { 'Focus': '#7DB9F6', 'Short Break': '#B8E6D3', 'Long Break': '#D8C6F2' };
  document.getElementById('pomoRing').style.stroke = colors[label] || '#7DB9F6';
  toast(`⏱️ Mode: ${label} (${mins} min)`);
}

function setSound(btn, name) {
  document.querySelectorAll('.sound-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  toast(`🎵 Now playing: ${name}`);
}

updateRing(pomoSeconds);

// ===== HEATMAP =====
(function() {
  const wrap = document.getElementById('heatmap');
  if (!wrap) return;
  const colors = ['#F0F0F0','#C8E3FC','#9DC8F8','#7DB9F6','#5AA0E8','#3D8FD8'];
  const dows = ['S','M','T','W','T','F','S'];
  let html = '';
  for (let d = 0; d < 7; d++) {
    html += '<div class="heatmap-row">';
    html += `<span style="font-size:10px;color:#bbb;width:14px;text-align:center;line-height:16px;margin-right:3px">${dows[d]}</span>`;
    for (let w = 0; w < 12; w++) {
      const v = Math.random();
      const c = v < 0.25 ? colors[0] : v < 0.45 ? colors[1] : v < 0.62 ? colors[2] : v < 0.78 ? colors[3] : v < 0.9 ? colors[4] : colors[5];
      const hrs = v < 0.25 ? 0 : Math.round(v * 10);
      html += `<div class="hm-cell" style="background:${c}" title="${hrs}h studied" onclick="toast('Week ${w+1}, ${dows[d]}: ${hrs} hours studied')"></div>`;
    }
    html += '</div>';
  }
  wrap.innerHTML = html;
})();

// ===== QUOTES =====
const quotes = [
  { q: '"Education is the most powerful weapon which you can use to change the world."', a: '— Nelson Mandela' },
  { q: '"The secret of getting ahead is getting started."', a: '— Mark Twain' },
  { q: '"It always seems impossible until it\'s done."', a: '— Nelson Mandela' },
  { q: '"Success is the sum of small efforts, repeated day in and day out."', a: '— Robert Collier' },
  { q: '"The more that you read, the more things you will know."', a: '— Dr. Seuss' },
  { q: '"Live as if you were to die tomorrow. Learn as if you were to live forever."', a: '— Mahatma Gandhi' },
  { q: '"An investment in knowledge pays the best interest."', a: '— Benjamin Franklin' },
];
let quoteIndex = 0;
function newQuote() {
  quoteIndex = (quoteIndex + 1) % quotes.length;
  document.getElementById('motivQuote').textContent = quotes[quoteIndex].q;
  document.getElementById('motivAuthor').textContent = quotes[quoteIndex].a;
  toast('✨ New quote loaded!');
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'f' || e.key === 'F') { scrollTo('pomodoro'); toast('⌨️ F — Jump to Focus Timer'); }
  if (e.key === 'n' || e.key === 'N') { openModal('modalNote'); }
  if (e.key === 'a' || e.key === 'A') { openModal('modalAssign'); }
  if (e.key === ' ') { e.preventDefault(); pomoAction(pomoRunning ? 'pause' : 'start'); }
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});

// ===== HIDE NOTIF DOT AFTER 5S =====
setTimeout(() => {
  const dot = document.getElementById('notifDot');
  if (dot) dot.style.animation = 'pulse 2s infinite';
}, 5000);

// Add pulse animation for notif
const style = document.createElement('style');
style.textContent = '@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}';
document.head.appendChild(style);

console.log('%cStudy Flow v1.0 — Keyboard Shortcuts: F=Timer, N=Note, A=Assignment, Space=Start/Pause', 'color:#7DB9F6;font-weight:bold;font-size:14px');
