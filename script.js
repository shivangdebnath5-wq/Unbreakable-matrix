// ---------- Helpers ----------
const $ = s => document.querySelector(s);
const app = $('#app'), overlay = $('#overlay');
// Draw a matrix from a 2D array
const M = r => `<span class="matrix" style="grid-template-columns:repeat(${r[0].length},auto)">${r.flat().map(x => `<span>${x}</span>`).join('')}</span>`;

// ---------- Question data (edit here) ----------
// answer is the index of the correct option: 0=A, 1=B, 2=C, 3=D
const col = (a,b) => M([[a],[b]]);
const LEVELS = [
 {title:'Pattern Breach', attack:'The hacker is scanning your lock grid.', brief:'Decode how the matrix is built.', questions:[
  {q:'A 3 × 3 lock matrix has a<sub>ij</sub> = 2i − j. What is the sum of all nine elements?', options:['9','18','27','36'], answer:1, why:'Sum of 2i over nine cells is 36. Sum of j is 18. So 36 − 18 = 18.'},
  {q:'How many 2 × 2 symmetric matrices can be made using only 0s and 1s?', options:['4','6','16','8'], answer:3, why:'Symmetric means the off-diagonal entries match. That leaves 3 free choices: 2³ = 8.'}]},
 {title:'PIN Intrusion', attack:'The hacker has split your PIN into fragments.', brief:'Use equality and transpose to rebuild it.', questions:[
  {q:M([['x+y',2],[5,'xy']])+' = '+M([[6,2],[5,8]])+' and x > y. Find x − y.', options:['2','4','−2','6'], answer:0, why:'x + y = 6 and xy = 8 give 4 and 2. Since x > y, x − y = 2.'},
  {q:'A + A<sup>T</sup> = '+M([[4,10],[10,-2]])+' and A − A<sup>T</sup> = '+M([[0,4],[-4,0]])+'. Find A.', options:[M([[4,14],[6,-2]]),M([[2,3],[7,-1]]),M([[2,7],[3,-1]]),M([[2,5],[5,-1]])], answer:2, why:'Add the two equations to get 2A, then divide by 2.'}]},
 {title:'Data Interception', attack:'The hacker has captured an encrypted message.', brief:'Decrypt it and predict the pattern.', questions:[
  {q:'A secret column P is encrypted as '+M([[2,1],[1,1]])+' P = '+col(23,14)+'. Find P.', options:[col(5,9),col(9,5),col(8,7),col(60,37)], answer:1, why:'If P has entries a and b: 2a + b = 23 and a + b = 14, so a = 9, b = 5.'},
  {q:'If A = '+M([[1,1],[0,1]])+', find A<sup>10</sup>.', options:[M([[10,10],[0,10]]),M([[1,1],[0,1]]),M([[1,512],[0,1]]),M([[1,10],[0,1]])], answer:3, why:'A² has 2 in the top right, A³ has 3. The pattern gives 10 for A¹⁰.'}]},
 {title:'Firewall Failure', attack:'The hacker is rewriting the firewall rules.', brief:'Use matrix algebra to prove them.', questions:[
  {q:'A square matrix satisfies A² = A. Simplify (I + A)³ − 7A.', options:['I','A','7A','I − A'], answer:0, why:'(I + A)³ = I + 3A + 3A² + A³ = I + 7A. Subtracting 7A leaves I.'},
  {q:'A and B are symmetric matrices of the same order. AB − BA is always:', options:['Symmetric','An identity matrix','Skew-symmetric','A diagonal matrix'], answer:2, why:'(AB − BA)<sup>T</sup> = BA − AB = −(AB − BA).'}]},
 {title:'Final System Breach', attack:'The hacker launches the final attack.', brief:'Crack the matrix powers to seal the system.', questions:[
  {q:'A = '+M([[2,3],[1,2]])+' satisfies A² = kA − I. Find k.', options:['2','3','5','4'], answer:3, why:'A² = '+M([[7,12],[4,7]])+'. Comparing top-right entries: 3k = 12, so k = 4.'},
  {q:'R = '+M([[0,-1],[1,0]])+'. The final key is R<sup>2027</sup>'+col(3,5)+'. Find it.', options:[col('−5',3),col(5,'−3'),col('−3','−5'),col(3,5)], answer:1, why:'R⁴ = I and 2027 leaves remainder 3 when divided by 4. So apply R three times.'}]}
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
  cx.globalCompositeOperation = 'destination-out'; cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(0,0,cv.width,cv.height); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#FF315F'; cx.font = '15px monospace';
  drops.forEach((y,i) => { cx.fillText('0123456789[]×+='[Math.random()*15|0], i*18, y*18); drops[i] = y*18 > cv.height && Math.random() > .97 ? 0 : y+1; });
}, 160);

// ---------- Intro ----------
function intro(){
  reset();
  const lines = [
   '<div class="cursor">&gt;_</div>',
   '<div id="boast"></div>',
   '<p class="warn">UNAUTHORIZED ACCESS DETECTED</p>', '<h1>OH NO!</h1>',
   '<h3>A hacker is infiltrating our futuristic phones!</h3>',
   '<p>Quick! Solve the security challenges to protect and secure the devices!</p>',
   '<h2>PROTECT THE DEVICES.<br>SOLVE THE QUIZZES.<br>SECURE THE SYSTEM.</h2>',
   '<button id="start">START MISSION</button>'];
  app.innerHTML = `<section class="intro center">${lines.join('')}</section>`;
  [...$('.intro').children].forEach((el,i) => el.style.animationDelay = i*1.1 + 's');
  used.clear(); level = 0; talk('#boast', 'cocky', SAY.intro.join(' '));
  $('#start').onclick = () => { beep(600); log('SYSTEM INITIALIZED'); log('UNKNOWN USER DETECTED'); startLevel(); };
}

// ---------- Terminal ----------
function log(text, cls=''){
  logs.push(`<div class="${cls}">[${new Date().toTimeString().slice(0,8)}] ${text}</div>`);
  const box = $('.log'); if (box) { box.innerHTML = logs.slice(-30).join(''); box.scrollTop = box.scrollHeight; }
}
function status(auth, cls, mood, line){
  $('#auth').textContent = auth; $('#auth').className = cls;
  talk('#hack', mood, line);
  const secured = record.filter(l => l.every(r => r.done)).length, good = cls === 'ok', bad = cls === 'bad';
  $('#sec').textContent = good ? 'STATUS: VERIFIED' : bad ? 'STATUS: ALERT' : 'STATUS: BREACH';
  $('#devs').textContent = good ? 'SHIELDED' : 'AT RISK';
  $('#bars').innerHTML = `${barrier(secured)} ${secured}/5`;
  $('#fill').style.width = record.flat().filter(r => r.done).length * 10 + '%';
  $('#you').innerHTML = `<b>You</b> ${pick(good ? REPLY.right : bad ? REPLY.wrong : REPLY.ask)}`;
}

// ---------- Hacker personality (edit lines here) ----------
const SAY = {
  intro:["HAHA! Was your security system built during a lunch break?", "Five barriers? How adorable. I expected an actual challenge."],
  // one list per level: his confidence drops as you climb
  ask:[["Oh, a maths question? Did your team run out of ideas?", "Let’s see if those little matrices can save you.", "I’ve hacked toasters with better security."],
    ["Come on, defender. Even my calculator is getting impatient.", "Guess the PIN all you like. I already am!", "Tick tock. I’m redecorating your files."],
    ["Fine, use your matrices. It won’t help... right?", "I’m not worried. This is my relaxed typing.", "Rows, columns, whatever. I totally knew that."],
    ["Okay, who taught you this? I just want to talk.", "Please get this one wrong. My reputation needs it.", "Take a break! Defenders deserve naps. Long ones."],
    ["Alright, enough games. I’m taking this system down!", "This is my final attempt. Don’t mess this up for me!", "There’s no way you’re stopping my final breach!"]],
  wrong:["ACCESS DENIED? Wait, that’s supposed to be MY message!", "Ouch. Even the calculator looked disappointed.", "Are you defending the system or helping me break it?", "Bold choice. Wrong, but very bold.", "I’d clap, but I’m busy hacking."],
  retry:["One more attempt? Take your time. I’ll just be over here taking your computer.", "Round two! I saved your seat in the Access Denied club.", "Trying again? How heroic. How suspicious."],
  right:[["Lucky guess. Don’t get too comfortable.", "WHAT?! You actually got that one?", "Enjoy that little victory. I’m not finished!"],
    ["Ugh! Another security barrier?!", "Who gave you the answers? Was it the calculator?"],
    ["No no no. That was supposed to confuse you!", "Stop being correct. It’s very rude."],
    ["My firewall-breaker! You’re breaking my firewall-breaker!", "I practised this evil laugh for nothing!"],
    ["NOT the final level too! Mum, they’re doing maths at me!", "Please stop. I only have one plan and this is it."]],
  level:["Fine. You survived that one. But don’t start celebrating.", "Interesting... someone actually knows their matrices.", "Your security is getting annoying. VERY annoying.", "I’m not sweating. My keyboard is just... humid."],
  win:["NOOO! HOW DID YOU EVEN DO THAT?!", "Defeated by a bunch of matrices?! You’ve got to be kidding me!", "I’ll be back... probably after I study mathematics."]
};
let used = new Set(), typing;
function pick(list){
  let fresh = list.filter(t => !used.has(t));
  if (!fresh.length) { list.forEach(t => used.delete(t)); fresh = list; }
  const t = fresh[Math.random()*fresh.length|0]; used.add(t); return t;
}
const FACES = { // eyes, mouth
  cocky:['M32 42l12 3M68 42l-12 3', 'M38 57q14 9 26-4'],
  amused:['M32 45q6-8 12 0M56 45q6-8 12 0', 'M36 54h28q-14 20-28 0'],
  shocked:['M38 39v9M62 39v9', 'M44 58a6 7 0 1 0 12 0a6 7 0 1 0-12 0'],
  annoyed:['M31 39l13 7M69 39l-13 7', 'M39 61q11-8 22 0'],
  defeated:['M33 39l10 10M43 39l-10 10M57 39l10 10M67 39l-10 10', 'M36 63q7-8 14 0t14 0']
};
const hacker = (mood, sweat) => `<div class="villain ${mood}"><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#4A0D25" stroke="#FF315F" stroke-width="3" d="M6 98Q12 72 28 66Q14 6 50 5T72 66Q88 72 94 98Z"/><ellipse cx="50" cy="48" rx="26" ry="27" fill="#10070C"/><g fill="none" stroke="#FF8DAA" stroke-width="4" stroke-linecap="round"><path d="${FACES[mood][0]}"/><path d="${FACES[mood][1]}"/></g>${sweat ? '<path fill="#FFF1F5" d="M76 24q10 14 0 16t0-16"/>' : ''}</svg><p class="bubble"><span class="typed" aria-hidden="true"></span><span class="sr" role="status"></span></p></div>`;
function talk(root, mood, text){
  const box = $(root); box.innerHTML = hacker(mood, level >= 3 || mood === 'defeated');
  const out = box.querySelector('.typed'); box.querySelector('.sr').textContent = 'Hacker: ' + text;
  clearInterval(typing);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { out.textContent = text; return; }
  let i = 0; typing = setInterval(() => { out.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(typing); }, 18);
}

// ---------- NOVA OS ----------
const REPLY = {
  ask:['Our matrix protocol is online.', 'Bring it on. We know our matrices.', 'Scanning the question. Stay calm.'],
  right:['Another barrier activated. Your plan isn’t working.', 'Keep talking. Your access is still denied.', 'That’s what happens when you underestimate mathematics.'],
  wrong:['One slip. The system is still ours.', 'Noted. Checking the rule and going again.', 'Laugh now. We read the explanation.']
};
const barrier = n => `<span class="segs">${[0,1,2,3,4].map(i => `<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
const cable = '<svg class="cable" viewBox="0 0 60 240" preserveAspectRatio="none" aria-hidden="true"><path d="M60 30C0 40 0 190 60 215" stroke="#59606a" stroke-width="9"/><path d="M60 60C18 80 18 160 60 180" stroke="#9F1239" stroke-width="5"/><path d="M60 100C32 110 32 135 60 145" stroke="#697B70" stroke-width="4"/><g fill="#FFB547"><circle cx="54" cy="30" r="5"/><circle cx="54" cy="215" r="5"/></g></svg>';

// ---------- Gameplay ----------
function startLevel(){ num = 0; log(`SECURITY BREACH ATTEMPT: ${LEVELS[level].title.toUpperCase()}`, 'bad'); showQuestion(); }

function showQuestion(){
  const L = LEVELS[level], Q = L.questions[num]; chosen = null; locked = false;
  const nav = LEVELS.map((l,i) => `<li class="${i<level?'done':i===level?'now':''}">0${i+1} ${l.title} ${i<level?'✓':i>level?'🔒':''}</li>`).join('');
  // Workstation: monitor on top, keyboard below it, challenge console in front of the desk
  app.innerHTML = `<ol class="levels">${nav}</ol>
   <div class="monitor terminal">${cable}${cable}<div class="screen">
     <div class="osbar"><b>◈ NOVA SECURITY OS</b><span><i class="dot"></i>LINK ACTIVE</span><span>DEVICE NV-07</span><span id="sec"></span></div>
     <div class="threat"><div class="tri" aria-hidden="true"><span>!</span></div><div class="alarm" id="alarm">⚠ SYSTEM HACKED</div><p id="note">Unauthorized access to protected devices</p>
       <div>Protocol MATRIX-0${level+1} | Authentication: <span id="auth"></span></div>
       <div class="authbar" aria-hidden="true"><i id="fill"></i></div><div id="hack"></div><p id="you"></p></div>
     <div class="sys"><div class="mods"><span>MATRIX PROTOCOL<b>M-0${level+1} ONLINE</b></span><span>DEVICES<b id="devs"></b></span><span>BARRIERS<b id="bars"></b></span><span>CONNECTION<b class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></b></span></div><div class="log"></div></div></div>
     <div class="chin"><i></i><i></i><i></i><span></span></div></div>
   <div class="stand"></div><div class="desk" aria-hidden="true"><div class="pod"><i></i><i></i><i></i><em></em><em></em><span>PWR 87%</span></div><div class="keyboard">${'<b></b>'.repeat(42)}<b class="space"></b></div><div class="pod"><em></em><em></em><i></i><i></i><i></i><span>LINK LOCK</span></div></div>
   <div class="deck" aria-hidden="true">
     <div class="unit"><u class="knob"></u><u class="knob k2"></u><u class="knob"></u></div>
     <div class="unit"><u class="toggle"></u><u class="toggle off"></u><u class="toggle"></u></div>
     <div class="unit mini">CORE 0${level+1}<br>SYNC ${level*2+num+1}/10</div>
     <div class="unit"><u class="round"></u><u class="round amber"></u><u class="round"></u></div>
     <div class="unit mini warnbox">⚠ BREACH<br>WATCH</div>
     <div class="unit"><u class="vent"></u></div></div>
   <section class="panel console"><div>
     <h2>Level 0${level+1}: ${L.title}</h2><p>${L.attack} ${L.brief}</p>
     <progress max="10" value="${level*2+num}"></progress> Question ${level*2+num+1} of 10
     <h3>${Q.q}</h3><div id="feedback" aria-live="polite"></div></div>
     <div class="keypad">${Q.options.map((o,i) => `<button class="option" data-i="${i}" aria-pressed="false"><kbd>${'ABCD'[i]}</kbd><span class="lcd${o.length > 14 && o[0] !== '<' ? ' long' : ''}">${o}</span></button>`).join('')}
     <button id="submit" disabled>Submit Answer</button></div></section>`;
  log($('.log') ? `QUESTION ${level*2+num+1} LOADED` : '');
  status('PENDING', '', level < 2 ? 'cocky' : 'annoyed', pick(record[level][num].retries ? SAY.retry : SAY.ask[level]));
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
    $('#alarm').textContent = 'ACCESS GRANTED ✓'; $('#note').textContent = 'AUTHENTICATION VERIFIED';
    r.done = true; beep(880); opts[chosen].classList.add('right'); term.classList.add('success');
    $('#feedback').innerHTML = '<h3 class="ok">ACCESS GRANTED ✓</h3><p>AUTHENTICATION VERIFIED ✓<br>SECURITY BARRIER ACTIVATED<br>Great defending!</p>';
    status('VERIFIED', 'ok', level < 2 ? 'shocked' : 'annoyed', pick(SAY.right[level]));
    log('ANSWER CORRECT. BARRIER ACTIVATED', 'ok');
    setTimeout(next, 2400);
  } else {
    $('#alarm').textContent = 'ACCESS DENIED ✕'; $('#note').textContent = 'INCORRECT RESPONSE';
    beep(180); opts[chosen].classList.add('wrong'); opts[Q.answer].classList.add('right'); term.classList.add('denied');
    $('#feedback').innerHTML = `<h3 class="bad">ACCESS DENIED ✕</h3><p>INCORRECT RESPONSE</p>
     <p><b>CORRECT ANSWER: ${'ABCD'[Q.answer]}</b> — ${Q.options[Q.answer]}</p><p><b>EXPLANATION:</b> ${Q.why}</p><button id="retry">TRY AGAIN</button>`;
    status('DENIED', 'bad', 'amused', pick(SAY.wrong));
    log('ANSWER INCORRECT. ACCESS DENIED', 'bad');
    $('#retry').onclick = () => { r.retries++; showQuestion(); };
  }
}

function next(){
  if (num === 0) { // fade out, then load the second question
    app.classList.add('fade'); setTimeout(() => { num = 1; showQuestion(); app.classList.remove('fade'); }, 450); return; }
  log(`LEVEL 0${level+1} COMPLETED`, 'ok');
  if (level === 4) return victory();
  overlay.innerHTML = `<p class="novatag">◈ NOVA SECURITY OS: barrier ${level+1} of 5 secured</p>${barrier(level+1)}<div class="shield">✓</div><h2>LEVEL 0${level+1} COMPLETED</h2><p>${LEVELS[level].title} blocked. Security restored.</p><div id="rant"></div>`;
  overlay.hidden = false;
  talk('#rant', 'annoyed', SAY.level[level]);
  setTimeout(() => { overlay.hidden = true; level++; startLevel(); }, 3000);
}

// ---------- Ending and analytics ----------
function victory(){
  overlay.innerHTML = `<p class="novatag">◈ NOVA SECURITY OS: final confirmation</p>${barrier(5)}<div class="shield">🛡️✓</div><h1>ALL DEVICES SECURED</h1><h2 class="ok">SYSTEM SECURED ✓<br>MISSION COMPLETED</h2>
   <div id="rant"></div><button id="report">View performance report</button>`;
  overlay.hidden = false; beep(990);
  talk('#rant', 'defeated', SAY.win.join(' '));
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

// ---------- Alien-tech laboratory scenery ----------
const many = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
const box = (x,y,w,h,c='#260914') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" stroke="#35101F" stroke-width="3"/>`;
const ring = (r,d='') => `<circle cx="1465" cy="270" r="${r}" fill="none" stroke="#9F1239" stroke-width="7" stroke-dasharray="${d}"/>`;
const label = (x,y,t) => `<text x="${x}" y="${y}" fill="#FF8DAA" font="12px monospace" font-size="13">${t}</text>`;
const rack = x => box(x,540,170,330) + many(9, i => box(x+12,555+i*34,146,26,'#190811') +
  `<circle class="blink" style="animation-delay:${i*.7}s" cx="${x+28}" cy="${568+i*34}" r="4" fill="#FF315F"/>` + label(x+50,573+i*34,'1011 0'+i+'A7'));
const lab = document.createElement('div'); lab.id = 'lab'; lab.setAttribute('aria-hidden','true');
lab.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="none">
 <rect width="1600" height="900" fill="#10070C"/>
 ${many(8, i => box(i*200+4,70,192,660,'#190811'))}
 <path d="M0 40H1600M0 72H1600" stroke="#35101F" stroke-width="14"/>
 ${many(16, i => `<path d="M${i*100} 40l50 32 50-32" fill="none" stroke="#35101F" stroke-width="6"/>`)}
 <path d="M0 110H250Q290 110 290 160V760M1600 120H1360Q1320 120 1320 170V760" fill="none" stroke="#35101F" stroke-width="26"/>
 <path class="pulse" d="M290 300v90M1320 470v90M60 40H220M1380 40h160" stroke="#FF315F" stroke-width="6"/>
 <path d="M320 0q90 150 200 40M1080 40q120 130 220-40" fill="none" stroke="#35101F" stroke-width="7"/>
 <rect y="730" width="1600" height="170" fill="#190811"/>
 ${many(17, i => `<path d="M${i*100} 730L${(i*100-800)*1.8+800} 900" stroke="#35101F" stroke-width="3"/>`)}
 <path d="M0 732H1600M0 790H1600M0 865H1600" stroke="#35101F" stroke-width="3"/>
 <!-- vacuum chamber -->
 ${box(45,130,190,30,'#35101F')}${box(45,430,190,34,'#35101F')}
 <rect x="62" y="160" width="156" height="270" fill="#FF315F14" stroke="#FF8DAA" stroke-width="3"/>
 <path d="M80 165v260M200 165v260" stroke="#FF8DAA55" stroke-width="5"/>
 <rect class="sweep" x="66" y="170" width="148" height="7" fill="#FF315F"/>
 <ellipse cx="140" cy="160" rx="80" ry="12" fill="none" stroke="#FF315F" stroke-width="4"/>
 ${label(75,453,'⚠ VACUUM CHAMBER')}
 <!-- energy core -->
 <circle cx="1465" cy="270" r="130" fill="#260914" stroke="#35101F" stroke-width="16"/>
 <circle class="pulse" cx="1465" cy="270" r="46" fill="#FF315F"/><circle cx="1465" cy="270" r="20" fill="#FF8DAA"/>
 <g class="spin">${ring(70,'60 26')}</g><g class="spin back">${ring(98,'110 40')}</g>${ring(116,'6 14')}
 ${label(1405,428,'⚠ ENERGY CORE')}
 <!-- hatches, vents, racks -->
 ${[290,1320].map(x => `<circle cx="${x}" cy="660" r="34" fill="#260914" stroke="#9F1239" stroke-width="6"/><path d="M${x-22} 660h44M${x} 638v44" stroke="#35101F" stroke-width="7"/>`).join('')}
 ${many(5, i => `<path d="M350 ${90+i*9}h90M1160 ${90+i*9}h90" stroke="#35101F" stroke-width="4"/>`)}
 ${rack(30)}${rack(1400)}
 ${[250,1350].map((x,i) => `<circle class="steam" style="animation-delay:${i*5}s" cx="${x}" cy="200" r="22" fill="#FFF1F5"/>`).join('')}
</svg>`;
document.body.prepend(lab);

intro();
