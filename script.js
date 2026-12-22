:root{--deep:#260914;--wine:#4A0D25;--cherry:#9F1239;--rose:#FF315F;--pink:#FF8DAA;--bg:#10070C;--text:#F8E8ED;--ok:#4ade80}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.5 "Segoe UI",system-ui,sans-serif;min-height:100vh}
#rain{position:fixed;inset:0;width:100%;height:100%;opacity:.22;z-index:-1}
main{max-width:1100px;margin:auto;padding:56px 16px 24px}
h1,h2,h3{font-family:"Bahnschrift","Segoe UI",sans-serif;line-height:1.15;margin:.3em 0}
h1{font-size:clamp(2rem,7vw,4rem);text-shadow:0 0 18px var(--rose)}
button{font:600 1rem inherit;font-family:inherit;color:var(--text);background:var(--cherry);border:1px solid var(--rose);border-radius:4px;padding:11px 22px;cursor:pointer}
button:hover:not(:disabled),button:focus-visible{box-shadow:0 0 14px var(--rose)}
button:disabled{opacity:.5;cursor:default}
.ghost{background:var(--deep)}
#mute{position:fixed;top:8px;right:8px;padding:5px 10px;font-size:.85rem;z-index:5}
.panel{background:rgba(38,9,20,.93);border:1px solid var(--cherry);border-radius:6px;padding:18px;box-shadow:0 0 20px #9f123944}
.center{text-align:center}
.intro{min-height:75vh;display:flex;flex-direction:column;align-items:center;justify-content:center}
.intro>*{opacity:0;animation:show .5s forwards}
.hacker{width:110px}
.warn{color:var(--rose);font-weight:700;border:2px solid var(--rose);padding:4px 14px}
.cursor{font:2rem monospace;color:var(--rose)}
@keyframes show{to{opacity:1}}
.levels{display:flex;gap:6px;list-style:none;padding:0;flex-wrap:wrap}
.levels li{flex:1;min-width:130px;border:1px solid var(--wine);padding:6px;font-size:.85rem;opacity:.55}
.levels .done{opacity:1;border-color:var(--ok);color:var(--ok)}
.levels .now{opacity:1;border-color:var(--rose);box-shadow:0 0 12px var(--rose)}
.grid{display:grid;grid-template-columns:1.2fr 1fr;gap:14px}
.option{display:block;width:100%;text-align:left;background:var(--deep);border-color:var(--wine);margin:7px 0}
.option.sel{background:var(--wine);border-color:var(--pink)}
.option.right{border-color:var(--ok);background:#12351f}
.option.wrong{border-color:var(--rose);background:var(--cherry)}
.matrix{display:inline-grid;gap:2px 14px;padding:4px 9px;margin:4px;vertical-align:middle;text-align:center;font-family:Consolas,monospace;border:2px solid var(--pink);border-block:0;position:relative;border-radius:8px}
.terminal{font:14px/1.6 Consolas,monospace;border-width:2px;background:rgba(10,3,7,.96)}
.status{color:var(--pink);border-bottom:1px solid var(--wine);padding-bottom:8px}
.log{height:190px;overflow-y:auto;overflow-wrap:anywhere}
.log div{animation:show .4s}
.talk{border-left:3px solid var(--rose);padding-left:8px}
.ok{color:var(--ok)}.bad{color:var(--rose)}
.success{animation:glow 1s}.denied{animation:glitch .5s}
@keyframes glow{40%{box-shadow:0 0 40px var(--ok);border-color:var(--ok)}}
@keyframes glitch{20%{transform:translateX(-7px)}40%{transform:translateX(7px);box-shadow:0 0 35px var(--rose)}60%{transform:translateX(-4px)}}
#overlay{position:fixed;inset:0;background:#10070cf2;display:grid;place-content:center;text-align:center;padding:20px;z-index:4}
#overlay[hidden]{display:none}
.shield{font-size:6rem;color:var(--ok);animation:pop .8s}
@keyframes pop{from{transform:scale(0)}70%{transform:scale(1.25)}}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.stats b{display:block;font-size:2rem;color:var(--pink)}
.bar{height:20px;background:var(--ok);margin:4px 0 12px;min-width:2px}
.bar.red{background:var(--rose)}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%}
td,th{border-bottom:1px solid var(--wine);padding:7px;text-align:left}
.locked{opacity:.4;filter:grayscale(1)}
@media(max-width:760px){.grid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.success,.denied,.shield{animation:none}}

/* ===== Cinematic workstation redesign ===== */
main{max-width:1040px;padding-top:44px;transition:opacity .45s}
main.fade{opacity:0}
.levels{margin:0 0 8px;flex-wrap:nowrap;overflow-x:auto}
.levels li{min-width:120px;font-size:.75rem;padding:3px 6px}
.monitor{width:min(860px,100%);margin:auto;padding:12px 12px 4px;border-radius:14px;border:2px solid var(--cherry);background:linear-gradient(145deg,#3a1220,#0b0306 45%,#2a0b17);box-shadow:0 0 28px #9f123988,inset 0 1px #ff8daa55}
.screen{position:relative;overflow:hidden;display:grid;grid-template-columns:1.3fr 1fr;gap:12px;padding:12px 16px;min-height:220px;border-radius:4px;background:repeating-linear-gradient(0deg,#1b0610 0 3px,#22081370 3px 4px),#160509}
.screen::after{content:"";position:absolute;left:0;right:0;top:-20%;height:18%;background:linear-gradient(transparent,#ff315f22,transparent);animation:scan 6s linear infinite;pointer-events:none}
@keyframes scan{to{top:110%}}
.threat{text-align:center}.threat p{margin:4px 0}
.alarm{font:700 clamp(1.5rem,4.5vw,2.7rem) Bahnschrift,"Segoe UI",sans-serif;color:var(--rose);text-shadow:0 0 16px var(--rose);animation:jolt 5s infinite}
@keyframes jolt{92%,100%{transform:none}94%{transform:translateX(4px);text-shadow:-4px 0 var(--pink)}96%{transform:translateX(-3px)}}
.success .alarm{color:var(--ok);text-shadow:0 0 16px var(--ok);animation:none}
.success .screen{box-shadow:inset 0 0 45px #4ade8055}
.success,.denied{animation-duration:1.4s}
.screen .log{height:190px;font-size:12px;border-left:1px solid var(--wine);padding-left:10px}
.chin{display:flex;gap:7px;align-items:center;padding-top:5px}
.chin i{width:7px;height:7px;border-radius:50%;background:var(--rose);box-shadow:0 0 7px var(--rose)}
.success .chin i{background:var(--ok);box-shadow:0 0 7px var(--ok)}
.chin span{margin-left:auto;width:120px;height:8px;background:repeating-linear-gradient(90deg,#000 0 4px,#4a0d25 4px 7px)}
.stand{width:120px;height:18px;margin:auto;background:linear-gradient(90deg,#14060b,#5a1830,#14060b)}
.keyboard{display:grid;grid-template-columns:repeat(14,1fr);gap:4px;width:min(720px,94%);margin:auto;padding:8px;border-radius:6px 6px 14px 14px;background:linear-gradient(#35101f,#12050a);border-bottom:4px solid var(--cherry);transform:perspective(500px) rotateX(22deg)}
.keyboard b{height:9px;border-radius:2px;background:#0b0306;box-shadow:0 1px 2px #ff315f99}
.keyboard .space{grid-column:5/11}
.console{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:6px auto 0;width:min(940px,100%);padding:12px 18px;background:#2a0a16e6}
.console h2{font-size:1.25rem}.console p{margin:4px 0}
.keypad{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start}
.keypad .option{margin:0;min-height:68px;text-align:center;background:linear-gradient(#3d0f22,#1a060e);border:1px solid #ff315f88;border-bottom-width:4px;border-radius:8px;transition:.3s}
.keypad .option:hover:not(:disabled){transform:translateY(-2px)}
.keypad .option:disabled{opacity:.8}
.keypad .option.sel{border-color:var(--pink);box-shadow:0 0 18px var(--rose),inset 0 0 14px #ff315f77}
.keypad .option.right{opacity:1;border-color:var(--ok);background:#12351f}
.keypad .option.wrong{background:var(--cherry)}
kbd{float:left;font:700 .85rem Consolas,monospace;color:var(--pink);border:1px solid var(--cherry);border-radius:3px;padding:0 6px}
#submit{grid-column:1/-1}
#back{position:fixed;inset:0;z-index:-1;pointer-events:none;color:var(--pink);opacity:.13;font-size:1.6rem}
#back>.matrix{position:absolute;left:2%;top:18%}
#back>.matrix:nth-child(2){left:auto;right:2%;top:30%}
#back>.matrix:nth-child(3){top:68%}
#back>.matrix:nth-child(4){left:auto;right:3%;top:74%}
@media(max-width:760px){.screen,.console{grid-template-columns:1fr}.screen .log{height:70px;border:0}.keyboard{display:none}}
@media(prefers-reduced-motion:reduce){.alarm,.screen::after{animation:none}}
