// ---------- Helpers ----------
const $ = s => document.querySelector(s);
const app = $('#app'), overlay = $('#overlay');
// Draw a matrix from a 2D array
const M = r => `<span class="matrix" style="grid-template-columns:repeat(${r[0].length},auto)">${r.flat().map(x => `<span>${x}</span>`).join('')}</span>`;

// ---------- Question data (edit here) ----------
// answer is the index of the correct option: 0=A, 1=B, 2=C, 3=D
const LEVELS = [
 {title:'Pattern Breach', attack:'The hacker is guessing the unlock pattern.', brief:'Use matrix order and elements to lock the pattern.', taunt:'Let’s see how strong your security really is!', questions:[
  {q:'What is the order of A = '+M([[2,5,7],[1,4,9]])+'?', options:['3 × 2','2 × 3','2 × 2','3 × 3'], answer:1, why:'Order is rows × columns. A has 2 rows and 3 columns.'},
  {q:'In B = '+M([[3,8],[6,1]])+', find the element b<sub>21</sub>.', options:['8','3','6','1'], answer:2, why:'b21 is in row 2, column 1. That element is 6.'}]},
 {title:'PIN Intrusion', attack:'The hacker is guessing the device PIN.', brief:'Matrix types and equality guard the PIN.', taunt:'I’ve almost got access!', questions:[
  {q:'What type of matrix is '+M([[5,0],[0,5]])+'?', options:['Scalar matrix','Row matrix','Column matrix','Zero matrix'], answer:0, why:'It is square, has equal diagonal elements and zeros elsewhere.'},
  {q:'If '+M([['x',3],[4,'y']])+' = '+M([[7,3],[4,2]])+', find x + y.', options:['5','10','7','9'], answer:3, why:'Equal matrices have equal matching elements: x = 7, y = 2, so x + y = 9.'}]},
 {title:'Data Interception', attack:'The hacker is intercepting a fictional authentication message.', brief:'Transpose the data to verify it.', taunt:'Wait... another security barrier?', questions:[
  {q:'Find the transpose of '+M([[1,2],[3,4]])+'.', options:[M([[4,3],[2,1]]),M([[2,1],[4,3]]),M([[1,3],[2,4]]),M([[3,4],[1,2]])], answer:2, why:'Transpose turns rows into columns. Row (1, 2) becomes the first column.'},
  {q:'If A has order 3 × 2, what is the order of its transpose?', options:['3 × 2','2 × 3','3 × 3','2 × 2'], answer:1, why:'Transpose swaps rows and columns, so 3 × 2 becomes 2 × 3.'}]},
 {title:'Firewall Failure', attack:'The hacker is disrupting the fictional firewall.', brief:'Rebuild it with addition and scalar multiplication.', taunt:'Why isn’t this working?!', questions:[
  {q:M([[1,2],[3,4]])+' + '+M([[4,3],[2,1]])+' = ?', options:[M([[5,5],[5,5]]),M([[4,6],[6,4]]),M([[3,1],[1,3]]),M([[5,6],[5,4]])], answer:0, why:'Add matching elements: 1+4, 2+3, 3+2 and 4+1 all equal 5.'},
  {q:'Find 3 × '+M([[2,0],[1,4]])+'.', options:[M([[5,3],[4,7]]),M([[6,0],[1,4]]),M([[6,3],[3,12]]),M([[6,0],[3,12]])], answer:3, why:'Multiply every element by 3. Zero stays zero.'}]},
 {title:'Final System Breach', attack:'The hacker launches a final attempt on all devices.', brief:'Matrix multiplication seals the system.', taunt:'This is my last chance!', questions:[
  {q:M([[1,2]])+' × '+M([[3],[4]])+' = ?', options:[M([[7]]),M([[11]]),M([[3,8]]),M([[3],[8]])], answer:1, why:'Row × column: (1 × 3) + (2 × 4) = 11.'},
  {q:M([[1,2],[0,1]])+' × '+M([[2,0],[1,3]])+' = ?', options:[M([[2,0],[0,3]]),M([[3,2],[1,4]]),M([[4,6],[1,3]]),M([[2,4],[1,5]])], answer:2, why:'Multiply rows by columns: row 1 gives 4 and 6; row 2 gives 1 and 3.'}]}
];

// ---------- State (reset on restart) ----------
let level, num, chosen, locked, record, logs;
function reset(){ level = 0; num = 0; logs = []; record = LEVELS.map(l => l.questions.map(() => ({first:null, retries:0, done:false}))); }

// ---------- Optional sound ----------
let muted = false, audio;
function beep(freq){
  if (muted) return;
  try { audio = audio || new AudioContext(); const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; g.gain.value = .05; o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + .15); } catch(e) {}
}
$('#mute').onclick = e => { muted = !muted; e.target.textContent = 'Sound: ' + (muted ? 'off' : 'on'); };

// ---------- Matrix rain ----------
const cv = $('#rain'), cx = cv.getContext('2d'); let drops = [];
function size(){ cv.width = innerWidth; cv.height = innerHeight; drops = Array.from({length:Math.ceil(innerWidth/18)}, () => Math.random()*40); }
addEventListener('resize', size); size();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  cx.fillStyle = 'rgba(16,7,12,.18)'; cx.fillRect(0,0,cv.width,cv.height); cx.fillStyle = '#FF315F'; cx.font = '15px monospace';
  drops.forEach((y,i) => { cx.fillText('0123456789[]×+='[Math.random()*15|0], i*18, y*18); drops[i] = y*18 > cv.height && Math.random() > .97 ? 0 : y+1; });
}, 160);

// ---------- Intro ----------
function intro(){
  reset();
  const lines = [
   '<div class="cursor">&gt;_</div>',
   '<svg class="hacker" viewBox="0 0 100 100" aria-label="Hooded hacker"><path fill="#4A0D25" stroke="#FF315F" stroke-width="2" d="M10 98Q14 70 30 62Q18 5 50 5T70 62Q86 70 90 98Z"/><path fill="#10070C" d="M34 55Q30 20 50 20T66 55Q50 68 34 55"/><path stroke="#FF8DAA" stroke-width="4" d="M39 40h8M53 40h8"/></svg>',
   '<p class="warn">UNAUTHORIZED ACCESS DETECTED</p>', '<h1>OH NO!</h1>',
   '<h3>A hacker is infiltrating our futuristic phones!</h3>',
   '<p>Quick! Solve the security challenges to protect and secure the devices!</p>',
   '<h2>PROTECT THE DEVICES.<br>SOLVE THE QUIZZES.<br>SECURE THE SYSTEM.</h2>',
   '<button id="start">START MISSION</button>'];
  app.innerHTML = `<section class="intro center">${lines.join('')}</section>`;
  [...$('.intro').children].forEach((el,i) => el.style.animationDelay = i*1.1 + 's');
  $('#start').onclick = () => { beep(600); log('SYSTEM INITIALIZED'); log('UNKNOWN USER DETECTED'); startLevel(); };
}

// ---------- Terminal ----------
function log(text, cls=''){
  logs.push(`<div class="${cls}">[${new Date().toTimeString().slice(0,8)}] ${text}</div>`);
  const box = $('.log'); if (box) { box.innerHTML = logs.slice(-30).join(''); box.scrollTop = box.scrollHeight; }
}
function status(auth, cls, hacker, dev){
  $('#auth').textContent = auth; $('#auth').className = cls;
  $('#hack').textContent = 'Hacker: ' + hacker; $('#dev').textContent = 'Defender: ' + dev;
}

// ---------- Gameplay ----------
function startLevel(){ num = 0; log(`SECURITY BREACH ATTEMPT: ${LEVELS[level].title.toUpperCase()}`, 'bad'); showQuestion(); }

function showQuestion(){
  const L = LEVELS[level], Q = L.questions[num]; chosen = null; locked = false;
  const nav = LEVELS.map((l,i) => `<li class="${i<level?'done':i===level?'now':''}">0${i+1} ${l.title} ${i<level?'✓':i>level?'🔒':''}</li>`).join('');
  // Workstation: monitor on top, keyboard below it, challenge console in front of the desk
  app.innerHTML = `<ol class="levels">${nav}</ol>
   <div class="monitor terminal"><div class="screen">
     <div class="threat"><div class="alarm" id="alarm">⚠ SYSTEM HACKED</div><p id="note">Unauthorized access to protected devices</p>
       <div>Protocol MATRIX-0${level+1} | Authentication: <span id="auth"></span></div>
       <p class="bad" id="hack"></p><p id="dev"></p></div>
     <div class="log"></div></div>
     <div class="chin"><i></i><i></i><i></i><span></span></div></div>
   <div class="stand"></div><div class="keyboard" aria-hidden="true">${'<b></b>'.repeat(42)}<b class="space"></b></div>
   <section class="panel console"><div>
     <h2>Level 0${level+1}: ${L.title}</h2><p>${L.attack} ${L.brief}</p>
     <progress max="10" value="${level*2+num}"></progress> Question ${level*2+num+1} of 10
     <h3>${Q.q}</h3><div id="feedback" aria-live="polite"></div></div>
     <div class="keypad">${Q.options.map((o,i) => `<button class="option" data-i="${i}" aria-pressed="false"><kbd>${'ABCD'[i]}</kbd> ${o}</button>`).join('')}
     <button id="submit" disabled>Submit Answer</button></div></section>`;
  log($('.log') ? `QUESTION ${level*2+num+1} LOADED` : '');
  status('PENDING', '', L.taunt, 'Not so fast. Our matrix protocol is online.');
  log('MATRIX PROTOCOL ACTIVATED'); log('AUTHENTICATION PENDING...');
  document.querySelectorAll('.option').forEach(b => b.onclick = () => {
    if (locked) return; chosen = +b.dataset.i;
    document.querySelectorAll('.option').forEach(x => { x.classList.toggle('sel', x===b); x.setAttribute('aria-pressed', x===b); });
    $('#submit').disabled = false;
  });
  $('#submit').onclick = submit;
}

function submit(){
  if (locked || chosen === null) return;
  locked = true; $('#submit').disabled = true;
  const Q = LEVELS[level].questions[num], r = record[level][num];
  if (r.first === null) r.first = chosen; // the first attempt is never overwritten
  const opts = document.querySelectorAll('.option'), term = $('.terminal');
  opts.forEach(b => b.disabled = true);
  log(`ANSWER ${'ABCD'[chosen]} SUBMITTED`);
  term.classList.remove('success','denied'); void term.offsetWidth; // restart animation
  if (chosen === Q.answer) {
    $('#alarm').textContent = 'ACCESS GRANTED ✓'; $('#note').textContent = 'Security barrier activated';
    r.done = true; beep(880); opts[chosen].classList.add('right'); term.classList.add('success');
    $('#feedback').innerHTML = '<h3 class="ok">ACCESS GRANTED ✓</h3><p>AUTHENTICATION VERIFIED ✓<br>SECURITY BARRIER ACTIVATED<br>Great defending!</p>';
    status('VERIFIED', 'ok', 'Wait... another security barrier?', 'Your attempt has been blocked!');
    log('ANSWER CORRECT. BARRIER ACTIVATED', 'ok');
    setTimeout(next, 1500);
  } else {
    $('#alarm').textContent = 'ACCESS DENIED ✕'; $('#note').textContent = 'Caution: incorrect response';
    beep(180); opts[chosen].classList.add('wrong'); opts[Q.answer].classList.add('right'); term.classList.add('denied');
    $('#feedback').innerHTML = `<h3 class="bad">ACCESS DENIED ✕</h3><p>INCORRECT RESPONSE</p>
     <p><b>CORRECT ANSWER: ${'ABCD'[Q.answer]}</b> — ${Q.options[Q.answer]}</p><p><b>EXPLANATION:</b> ${Q.why}</p><button id="retry">TRY AGAIN</button>`;
    status('DENIED', 'bad', 'Ha! A gap in your defence!', 'Read the clue and try again.');
    log('ANSWER INCORRECT. ACCESS DENIED', 'bad');
    $('#retry').onclick = () => { r.retries++; showQuestion(); };
  }
}

function next(){
  if (num === 0) { // fade out, then load the second question
    app.classList.add('fade'); setTimeout(() => { num = 1; showQuestion(); app.classList.remove('fade'); }, 450); return; }
  log(`LEVEL 0${level+1} COMPLETED`, 'ok');
  if (level === 4) return victory();
  overlay.innerHTML = `<div class="shield">✓</div><h2>LEVEL 0${level+1} COMPLETED</h2><p>${LEVELS[level].title} blocked. Security restored.</p>`;
  overlay.hidden = false;
  setTimeout(() => { overlay.hidden = true; level++; startLevel(); }, 2000);
}

// ---------- Ending and analytics ----------
function victory(){
  overlay.innerHTML = `<div class="shield">🛡️✓</div><h1>ALL DEVICES SECURED</h1><h2 class="ok">SYSTEM SECURED ✓<br>MISSION COMPLETED</h2>
   <p class="bad">Hacker: “Okay... I admit it. Your matrix security system is stronger than I expected!”</p>
   <p>Developer: “All five security barriers activated. The devices are now protected!”</p><button id="report">View performance report</button>`;
  overlay.hidden = false; beep(990);
  $('#report').onclick = () => { overlay.hidden = true; dashboard(); };
}

function dashboard(){
  // Every number below is calculated from the gameplay record
  const flat = record.flatMap((l,i) => l.map((r,j) => ({...r, Q:LEVELS[i].questions[j]})));
  const right = flat.filter(r => r.first === r.Q.answer).length;
  const done = flat.filter(r => r.done).length;
  const retries = flat.reduce((s,r) => s + r.retries, 0);
  const stat = (v,t) => `<div class="panel"><b>${v}</b>${t}</div>`;
  const badges = [['System Defender','Complete all five levels', done===10],['Perfect Protocol','10/10 on first attempt', right===10],
    ['Matrix Master','At least 8/10 on first attempt', right>=8],['Firewall Guardian','Complete the final level', record[4].every(r => r.done)]];
  app.innerHTML = `<h1>Performance report</h1>
   <div class="stats">${stat(10,'Total questions')}${stat(right,'First-attempt correct')}${stat(10-right,'First-attempt incorrect')}${stat(right*10+'%','First-attempt accuracy')}${stat(done,'Eventually completed')}${stat(retries,'Total retries')}</div>
   <h2>First attempts</h2>Correct: ${right}<div class="bar" style="width:${right*10}%"></div>Incorrect: ${10-right}<div class="bar red" style="width:${(10-right)*10}%"></div>
   <h2>Level-wise (first attempt)</h2>${record.map((l,i) => `<p>${LEVELS[i].title}: ${l.filter((r,j) => r.first===LEVELS[i].questions[j].answer).length}/2</p>`).join('')}
   <h2>Question by question</h2><div class="scroll"><table><tr><th>No.</th><th>First answer</th><th>Correct answer</th><th>First attempt</th><th>Retries</th></tr>
   ${flat.map((r,i) => { const ok = r.first===r.Q.answer; return `<tr><td>${i+1}</td><td>${'ABCD'[r.first]}. ${r.Q.options[r.first]}</td><td>${'ABCD'[r.Q.answer]}. ${r.Q.options[r.Q.answer]}</td><td class="${ok?'ok':'bad'}">${ok?'✓ Correct':'✕ Incorrect'}</td><td>${r.retries}</td></tr>`; }).join('')}</table></div>
   <h2>Badges</h2><div class="stats">${badges.map(([n,d,got]) => `<div class="panel ${got?'':'locked'}"><h3>${got?'🏅':'🔒'} ${n}</h3>${d}</div>`).join('')}</div>
   <p><button id="restart">RESTART GAME</button></p>`;
  scrollTo(0,0);
  $('#restart').onclick = intro;
}

// Faint background matrices; one number changes every few seconds
const back = document.createElement('div'); back.id = 'back'; back.setAttribute('aria-hidden','true');
back.innerHTML = [[[2,5,7],[1,4,9]], [[3,8],[6,1]], [[1,2],[3,4]], [[5,0],[0,5]]].map(M).join('');
document.body.prepend(back);
setInterval(() => { const n = back.querySelectorAll('.matrix span'); n[Math.random()*n.length|0].textContent = Math.random()*10|0; }, 2500);

intro();
