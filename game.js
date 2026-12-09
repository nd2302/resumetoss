import * as THREE from './lib/three.module.min.js';
import { GOOD, BAD } from './samples.js';
THREE.ColorManagement.enabled = false;
{
const $ = s => document.querySelector(s);
const V3 = THREE.Vector3;
const PI = Math.PI;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem('rt.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('rt.' + k, JSON.stringify(v)); } catch { } } };

/* ---------------- sound ---------------- */
let AC = null, soundOn = store.get('snd', true);
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type = 'square', g = .06, f2 = f, delay = 0) {
  const a = soundOn && ac(); if (!a) return; const t = a.currentTime + delay;
  const o = a.createOscillator(), v = a.createGain(); o.type = type;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(v).connect(a.destination); o.start(t); o.stop(t + d + .02);
}
let nbuf = null;
function noise(d, f = 2000, q = 1, g = .2, delay = 0, type = 'bandpass') {
  const a = soundOn && ac(); if (!a) return; const t = a.currentTime + delay;
  if (!nbuf) { nbuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const c = nbuf.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = nbuf; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const v = a.createGain(); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl).connect(v).connect(a.destination); s.start(t, Math.random() * .5); s.stop(t + d + .02);
}
const sfx = {
  crumple() { for (let i = 0; i < 14; i++) noise(.05 + Math.random() * .05, 1500 + Math.random() * 3500, 2, .25, i * .05 + Math.random() * .03); },
  fold() { [0, .22, .45, .62, .8].forEach(d => { noise(.09, 5000, 1.5, .18, d); noise(.06, 900, 2, .12, d + .04); }); },
  whoosh() { noise(.35, 700, .7, .25, 0, 'bandpass'); },
  rim() { tone(1250, .25, 'triangle', .09, 1180); tone(1870, .2, 'triangle', .05, 1800); },
  tap() { noise(.06, 400, 1, .2); },
  thud() { noise(.12, 160, 1, .5, 0, 'lowpass'); },
  in() { tone(523, .09, 'square', .05); tone(659, .09, 'square', .05, 659, .08); tone(784, .18, 'square', .05, 784, .16); },
  miss() { tone(300, .25, 'sawtooth', .04, 150); },
  knock() { tone(180, .07, 'sine', .3, 120); tone(180, .07, 'sine', .3, 120, .14); },
  click() { tone(900, .03, 'square', .03); },
  pop() { tone(660, .06, 'square', .04, 990); }
};

/* ---------------- data ---------------- */
const DEFAULT_BRIEF = [
  { t: 'Figma fluency', kw: ['figma'] },
  { t: 'Built or ran a design system', kw: ['design system'] },
  { t: 'Talks to actual users', kw: ['user research', 'usability', 'interviews', 'clinicians'] },
  { t: 'Has shipped real things', kw: ['shipped', 'launched', 'released'] },
  { t: 'Shows impact in numbers', kw: ['%'] },
  { t: 'Prototypes beyond static mockups', kw: ['prototyp', 'protopie', 'framer'] },
  { t: 'Zero rockstars, ninjas or gurus', kw: ['rockstar', 'ninja', 'guru', 'wizard', 'thought leader'], neg: true }
];
const CHAT = [
  ['Gary', 'Hiring Manager', 'Can we make the role junior but with 10 years of experience?'],
  ['Gary', 'Hiring Manager', 'Also they need to know COBOL and TikTok. Not a dealbreaker. It is a dealbreaker.'],
  ['Priya', 'Finance', 'Headcount is frozen. Unfrozen. Frozen again. Carry on.'],
  ['Dana', 'CEO', 'Quick one: are we hiring rockstars or ninjas this quarter?'],
  ['Calendar', 'Reminder', 'Sync about the sync starts in 2 minutes.'],
  ['IT Desk', 'Helpdesk', 'Your laptop will restart in 5 minutes to install updates (1 of 247).'],
  ['Dave', 'Sales', 'Did you see my email about my email?'],
  ['Legal', 'Compliance', 'Please stop calling the bin "the other pipeline".'],
  ['A candidate', 'via LinkedIn', 'Just following up on my follow-up.'],
  ['Gary', 'Hiring Manager', 'Any update? No pressure. Some pressure.'],
  ['Facilities', 'Operations', 'Who keeps leaving paper planes in the filing cabinet?'],
  ['HR Bot', 'Automated', 'Reminder: be your authentic self (within policy).'],
  ['Mo', 'Design', 'can u look at my portfolio. its 94 slides'],
  ['Office', 'Status', 'You appear Away. Wiggle the mouse to prove you are working.'],
  ['Gary', 'Hiring Manager', 'Love this one. Can we see 40 more exactly like them but different?'],
  ['Gary', 'Hiring Manager', 'Can the final round be a 9-hour take-home? Unpaid, obviously. Culture.'],
  ['Dana', 'CEO', 'We are a family here. A family with a 4-stage interview loop.'],
  ['Priya', 'Finance', 'Approved: 1 senior hire at intern salary. Good luck!'],
  ['A candidate', 'via email', 'Hi! Is the role still open? Asking for the 6th time since March.'],
  ['Calendar', 'Reminder', 'Debrief for the debrief has been moved to the debrief.'],
  ['IT Desk', 'Helpdesk', 'We noticed you are using a desk fan. Please log a ticket for it.'],
  ['Legal', 'Compliance', 'Reminder: "culture fit" is not a measurable skill. Neither is aim.'],
  ['Mo', 'Design', 'my CV is a Figma prototype. press R to restart it'],
  ['Recruiter Bot', 'Sourcing', 'Found 3,000 matches for "unicorn". 2,999 are actual horses.'],
  ['Gary', 'Hiring Manager', 'Quick one: what does ATS stand for. Asking for me.'],
  ['HR Bot', 'Automated', 'Mandatory fun is on Friday. Attendance is tracked.'],
  ['Facilities', 'Operations', 'The bin is not a basketball hoop. Please stop scoring.'],
  ['Dave', 'Sales', 'can we hire someone to reply to my emails'],
  ['LinkedIn', 'Notification', 'You appeared in 4 searches this week. 3 were Gary.']
];
const TIPS = [
  'Rejecting a resume does not reject the person. Only their paper.',
  'The fan cannot be negotiated with. Many have tried.',
  'A clean shot (no rim, no wall) scores double. Like a clean reference.',
  'Three in a row doubles your points. Like a referral bonus, but real.',
  'Paper planes glide. Paper balls do not. Neither does the hiring budget.',
  'Gary will message you. There is nothing you can do about this.',
  'Do Not Disturb works most of the time. Gary has admin rights.',
  'Click things in the office. They have opinions.',
  'Head of TA has 15 seconds per resume. The industry has 6.',
  'If a resume says rockstar, the bin says hello.',
  'The filing cabinet is cloud storage, but heavier.',
  'Typing "hireme" does nothing. Officially.',
  'Swipe the resume on a phone. Wrong app, same energy.',
  'The top drawer is open. The hiring manager is not.',
  'Loading candidates. Please hold, like they did.'
];
const TIMEOUT = ['Too slow. They took an offer at a startup that sells socks.', 'Gone. A competitor called first.', 'They withdrew. Your silence was very loud.', 'Auto-rejected by the clock. Very modern.'];
const REPLIES = ['Per my last message.', 'Let us take this offline.', 'Circling back.', 'Noted with thanks.', 'Happy to help!!', 'Thumbs up emoji.'];
const COLORS = ['#6466d8', '#d9534f', '#2f9e5b', '#c07a12', '#3a7bd5', '#8a4fbf'];
const QUIPS = {
  plant: ['I have been in this cubicle since 2009. Still pending feedback.', 'Water me or promote me. Either works.', 'Fake plant. Real feelings.'],
  mug: ["WORLD'S OKAYEST RECRUITER. A gift from your team.", 'Cold since the 9am standup.'],
  clock: ['It is always 4:59 here.', 'Time to hire: yes.', 'Time since Gary said "quick sync": 3 hours.'],
  fan: ['The fan is not a fan of your aim.', 'Facilities says the fan is "load-bearing".'],
  monitor: ['137 unread. All of them say "quick question".', 'The screensaver has a better work-life balance than you.'],
  cooler: ['Gossip unlocked: Gary\'s "quick sync" lasted 2 hours.', 'The water cooler is the real Slack.'],
  chair: ['The chair of a candidate who accepted another offer.', 'Ergonomic. Allegedly.'],
  poster: ['HANG IN THERE (UNTIL Q4)', 'Motivation levels: poster-grade.'],
  bin: ['The other pipeline.', 'Every great hire was nearly in here once.', 'Talent pool (shallow end).'],
  cab: ['Drawer 1: shortlist. Drawer 2: "maybe". Drawer 3: snacks.', 'A filing cabinet. Like the cloud, but heavier.'],
  pc: ['Your PC. 1 GB of RAM, 0 GB of patience.', 'The sticky note on the monitor is the password. Security approved it.'],
  phone: ['It is a recruiter. For you. About a role. Ironic.', 'Line 1 is on hold since 2019.'],
  copier: ['Paper jam in tray 2. There is no tray 2.', 'Jammed. Spiritually.', 'It only copies resumes that say "team player".']
};
// Intern: short room, light breeze, full arc + landing ring, wide targets, quiet chat.
// Senior: longer room, real wind with gusts, half the arc, x2 points, chattier.
// Head of TA: far room, strong gusty wind, no arc, a bin on a hybrid schedule, 15 s per resume, x3 points, Gary.
const DIFF = [
  { D: 2.3, wind: 1.1, gust: 0, name: 'INTERN', reveal: 1, ring: true, green: true, assist: .045, mult: 1, chat: [26000, 16000], timer: 0, binMove: 0, line: 'Light breeze. Full aim guide. The bin is very forgiving.' },
  { D: 3.6, wind: 3.4, gust: .3, name: 'SENIOR', reveal: .5, ring: false, green: false, assist: .01, mult: 2, chat: [15000, 12000], timer: 0, binMove: 0, line: 'Real wind, half an aim guide, twice the points.' },
  { D: 4.8, wind: 5.6, gust: .55, name: 'HEAD OF TA', reveal: 0, ring: false, green: false, assist: 0, mult: 3, chat: [8000, 8000], timer: 15, binMove: .38, line: 'No guide. Gusts. 15 seconds a resume. The bin works hybrid.' }
];

/* ---------------- renderer ---------------- */
const canvas = $('#gl'), stage = $('#stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setClearColor(0x5a5852);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(58, 1, .05, 40);
const camBase = new V3(0, 1.26, .82);
cam.position.copy(camBase);
let rt = null, lowW = 320, lowH = 240;
const G = { uRes: { value: new THREE.Vector2(320, 240) }, uFog: { value: new THREE.Vector2(5, 16) }, uFogC: { value: new THREE.Color(0x5a5852) }, uCam: { value: cam.position } };
const VS = `uniform vec2 uRes;uniform vec2 uRep;uniform vec2 uFog;varying vec3 vUvw;varying vec3 vW;varying vec3 vN;varying float vFog;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);vec4 mv=viewMatrix*wp;vec4 cp=projectionMatrix*mv;
if(cp.w>0.){vec2 g=uRes*.5;cp.xy=floor(cp.xy/cp.w*g+.5)/g*cp.w;}gl_Position=cp;vUvw=vec3(uv*uRep*cp.w,cp.w);vFog=clamp((-mv.z-uFog.x)/(uFog.y-uFog.x),0.,1.);}`;
const FS = `uniform sampler2D uMap;uniform float uHasMap;uniform vec3 uCol;uniform vec3 uEm;uniform float uFlat;uniform float uTwo;uniform vec3 uBack;uniform vec3 uFogC;uniform vec3 uCam;
varying vec3 vUvw;varying vec3 vW;varying vec3 vN;varying float vFog;
void main(){vec2 uv=vUvw.xy/vUvw.z;vec4 t=uHasMap>.5?texture2D(uMap,uv):vec4(1.);if(t.a<.5)discard;vec3 b=t.rgb*uCol;if(uTwo>.5&&!gl_FrontFacing)b=uBack;
vec3 n=uFlat>.5?normalize(cross(dFdx(vW),dFdy(vW))):normalize(vN);vec3 V=normalize(uCam-vW);if(dot(n,V)<0.)n=-n;
float d1=max(dot(n,normalize(vec3(.25,1.,.35))),0.);float d2=max(dot(n,normalize(vec3(-.6,.25,1.))),0.);
vec3 c=b*(vec3(.56,.56,.6)+vec3(.6,.58,.52)*d1+vec3(.16,.18,.22)*d2)+uEm;c=mix(c,uFogC,vFog*.7);gl_FragColor=vec4(c,1.);}`;
function M(o = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, side: o.side ?? (o.two || o.ds ? THREE.DoubleSide : THREE.FrontSide),
    uniforms: { uRes: G.uRes, uFog: G.uFog, uFogC: G.uFogC, uCam: G.uCam, uMap: { value: o.map || null }, uHasMap: { value: o.map ? 1 : 0 }, uRep: { value: new THREE.Vector2(...(o.rep || [1, 1])) }, uCol: { value: new THREE.Color(o.col ?? 0xffffff) }, uEm: { value: new THREE.Color(o.em ?? 0) }, uFlat: { value: o.flat ? 1 : 0 }, uTwo: { value: o.two ? 1 : 0 }, uBack: { value: new THREE.Color(o.back ?? 0xf4f2ea) } }
  });
}
const post = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postMat = new THREE.ShaderMaterial({
  uniforms: { tD: { value: null }, uLow: { value: new THREE.Vector2(320, 240) } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tD;uniform vec2 uLow;varying vec2 vUv;const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){vec2 px=floor(vUv*uLow);vec3 c=texture2D(tD,(px+.5)/uLow).rgb;float b=B[int(mod(px.x,4.))+int(mod(px.y,4.))*4]/16.-.47;c+=b/22.;c=floor(c*31.+.5)/31.;vec2 q=vUv-.5;c*=1.-dot(q,q)*.45;gl_FragColor=vec4(c,1.);}`
});
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  lowH = clamp(Math.round(h / 2.6), 200, 300); lowW = Math.round(lowH * w / h);
  if (rt) rt.dispose();
  rt = new THREE.WebGLRenderTarget(lowW, lowH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  postMat.uniforms.tD.value = rt.texture; postMat.uniforms.uLow.value.set(lowW, lowH);
  G.uRes.value.set(lowW / 1.4, lowH / 1.4);
  cam.aspect = w / h; cam.fov = w / h < .8 ? 64 : 58; cam.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);

/* ---------------- textures ---------------- */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function ctex(w, h, draw, wrap) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.userData.g = g; t.userData.c = c; return t;
}
function speck(g, w, h, base, cols, n) { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1 + (rnd() < .2), 1); } }
const T = {};
T.carpet = ctex(64, 64, (g, w, h) => { speck(g, w, h, '#36585b', ['#2c4a4d', '#456b6c', '#2a4144', '#58777a', '#3d6261'], 1500); g.fillStyle = '#2b4447'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); }, 1);
T.fabric = ctex(32, 32, (g, w, h) => speck(g, w, h, '#8c8493', ['#7f7787', '#9a92a0', '#857c8c', '#a39caa'], 500), 1);
T.desk = ctex(64, 32, (g, w, h) => { g.fillStyle = '#cbbd9f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < .5 ? '#c1b293' : '#d4c7aa'; g.fillRect(0, Math.floor(rnd() * h), w, 1); } }, 1);
T.ceil = ctex(32, 32, (g, w, h) => { speck(g, w, h, '#d8d4c8', ['#c7c2b5', '#cfcabd', '#bdb8aa'], 120); g.fillStyle = '#9c988d'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); }, 1);
T.light = ctex(16, 32, (g, w, h) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c6bb'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); g.fillRect(7, 0, 2, h); });
T.wall = ctex(32, 32, (g, w, h) => speck(g, w, h, '#cfc7ae', ['#c5bda3', '#d6cfb8', '#c9c1a8'], 200), 1);
T.wire = ctex(32, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#2a2c30'; for (let i = 0; i < w; i += 4) { g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); } g.fillRect(0, 0, w, 3); }, 1);
T.metal = ctex(32, 32, (g, w, h) => speck(g, w, h, '#b9b29e', ['#aea792', '#c2bba8', '#a8a18c'], 220), 1);
T.cab = ctex(48, 48, (g, w, h) => { speck(g, w, h, '#b9b29e', ['#aea792', '#c2bba8'], 200); g.fillStyle = '#25231f'; g.fillRect(2, 4, 44, 17); g.fillStyle = '#7d7666'; [24].forEach(y => { g.fillRect(2, y, 44, 1); g.fillStyle = '#e9e4d6'; g.fillRect(20, y + 5, 8, 5); g.fillStyle = '#5d584c'; g.fillRect(18, y + 13, 12, 2); g.fillStyle = '#7d7666'; }); [].forEach(y => { g.fillRect(2, y, 28, 1); g.fillStyle = '#e9e4d6'; g.fillRect(12, y + 4, 8, 5); g.fillStyle = '#5d584c'; g.fillRect(11, y + 11, 10, 2); g.fillStyle = '#7d7666'; }); });
T.drawer = ctex(32, 16, (g, w, h) => { speck(g, w, h, '#bdb6a2', ['#aea792', '#c8c1ad'], 80); g.fillStyle = '#f2b630'; g.fillRect(9, 2, 14, 6); g.fillStyle = '#1a1a1a'; g.fillRect(11, 4, 10, 1); g.fillRect(11, 6, 7, 1); g.fillStyle = '#5d584c'; g.fillRect(10, 11, 12, 2); });
T.folder = ctex(16, 16, (g, w, h) => { g.fillStyle = '#e2bd6b'; g.fillRect(0, 3, w, h); g.fillStyle = '#c99d44'; g.fillRect(2, 0, 6, 4); g.fillRect(0, 3, w, 1); });
T.grill = ctex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#d9d2bf'; g.lineWidth = 1; for (let r = 4; r < 31; r += 4) { g.beginPath(); g.arc(32, 32, r, 0, 7); g.stroke(); } for (let a = 0; a < 16; a++) { g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a / 16 * PI * 2) * 31, 32 + Math.sin(a / 16 * PI * 2) * 31); g.stroke(); } g.fillStyle = '#7a7364'; g.fillRect(28, 28, 8, 8); });
T.beige = ctex(16, 16, (g, w, h) => speck(g, w, h, '#d6ceb6', ['#cdc5ac', '#ddd6c0'], 50), 1);
T.pot = ctex(16, 16, (g, w, h) => { speck(g, w, h, '#b5603a', ['#a65434', '#c06d45'], 60); g.fillStyle = '#8e4529'; g.fillRect(0, 0, w, 3); });
T.leaf = ctex(32, 32, (g) => { g.clearRect(0, 0, 32, 32); for (let i = 0; i < 9; i++) { g.fillStyle = ['#3f7a3a', '#2f6a33', '#4f8c44'][i % 3]; const x = 4 + rnd() * 22, y = 2 + rnd() * 20; g.beginPath(); g.ellipse(x, y, 3, 7, rnd() * 2 - 1, 0, 7); g.fill(); } g.fillStyle = '#2b5a2c'; g.fillRect(15, 18, 2, 14); });
T.mug = ctex(32, 16, (g, w, h) => { g.fillStyle = '#efeee8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c23b31'; g.font = 'bold 6px monospace'; g.fillText('OKAYEST', 3, 7); g.fillText('RECRUITR', 1, 14); });
T.kb = ctex(64, 16, (g, w, h) => { g.fillStyle = '#cfc7b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#a29a84'; for (let y = 2; y < 14; y += 3) for (let x = 2; x < 60; x += 3) g.fillRect(x, y, 2, 2); });
T.clock = ctex(32, 32, (g) => { g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(16, 16, 15, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#222'; for (let i = 0; i < 12; i++) g.fillRect(16 + Math.cos(i / 6 * PI) * 12 - 1, 16 + Math.sin(i / 6 * PI) * 12 - 1, 2, 2); g.lineWidth = 2; g.beginPath(); g.moveTo(16, 16); g.lineTo(16 + Math.cos(-PI / 2 + 4.98 / 6 * PI) * 7, 16 + Math.sin(-PI / 2 + 4.98 / 6 * PI) * 7); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(16, 16); g.lineTo(16 + Math.cos(-PI / 2 + 59 / 30 * PI) * 11, 16 + Math.sin(-PI / 2 + 59 / 30 * PI) * 11); g.stroke(); });
T.poster = ctex(48, 64, (g, w, h) => { g.fillStyle = '#101820'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 4, 0, 44); gr.addColorStop(0, '#f08a4b'); gr.addColorStop(1, '#6a3c6b'); g.fillStyle = gr; g.fillRect(4, 4, 40, 40); g.fillStyle = '#1d2a33'; g.beginPath(); g.moveTo(4, 44); g.lineTo(18, 22); g.lineTo(26, 32); g.lineTo(34, 18); g.lineTo(44, 44); g.fill(); g.fillStyle = '#fff'; g.fillRect(20, 10, 1, 13); g.fillStyle = '#e8e2d0'; g.font = 'bold 8px monospace'; g.fillText('SYNERGY', 6, 54); g.font = '5px monospace'; g.fillText('HANG IN THERE', 6, 60); });
T.sticky = ctex(16, 16, (g) => { g.fillStyle = '#f5e26b'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#c23b31'; g.font = 'bold 7px monospace'; g.fillText('NO', 2, 10); });
T.binLabel = ctex(32, 8, (g) => { g.fillStyle = '#e9e5d8'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#c23b31'; g.font = 'bold 6px monospace'; g.fillText('REJECTS', 2, 6); });
T.copier = ctex(32, 32, (g, w, h) => { speck(g, w, h, '#cfccc3', ['#c3c0b6', '#dad7cf'], 80); g.fillStyle = '#3a3c40'; g.fillRect(4, 4, 10, 5); g.fillStyle = '#7fd07a'; g.fillRect(5, 5, 2, 2); g.fillStyle = '#9b988f'; g.fillRect(0, 16, 32, 1); g.fillRect(0, 24, 32, 1); });
T.screen = ctex(64, 48, () => { });
T.cork = ctex(32, 32, (g, w, h) => speck(g, w, h, '#b8875a', ['#a97a50', '#c69466', '#9c6f47'], 300), 1);
T.memo = ctex(16, 20, (g) => { g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, 16, 20); g.fillStyle = '#9aa'; for (let y = 4; y < 18; y += 3) g.fillRect(2, y, 8 + rnd() * 5, 1); g.fillStyle = '#c23b31'; g.fillRect(2, 1, 6, 2); });

/* ---------------- scene helpers ---------------- */
const clickables = [];
function box(w, h, d, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; }
function cyl(rt_, rb, h, seg, mat, x, y, z, parent = scene, open = false) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt_, rb, h, seg, 1, open), mat); m.position.set(x, y, z); parent.add(m); return m; }
function plane(w, h, mat, x, y, z, ry = 0, parent = scene) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
function tag(obj, key) { obj.traverse(o => { o.userData.q = key; }); clickables.push(obj); }
const mFab = M({ map: T.fabric, rep: [3, 3] }), mTrim = M({ col: 0x8f897d }), mDark = M({ col: 0x2c2d31 }), mBeige = M({ map: T.beige }), mMetal = M({ map: T.metal });

/* room */
const floor = plane(9, 12, M({ map: T.carpet, rep: [14, 18] }), 0.5, 0, -4.5); floor.rotation.x = -PI / 2;
const ceil = plane(9, 12, M({ map: T.ceil, rep: [15, 20] }), 0.5, 2.7, -4.5); ceil.rotation.x = PI / 2;
const lights = [];
for (let z = -1; z > -10; z -= 2.4) for (const x of [-0.6, 1.8]) { const l = plane(.6, 1.2, M({ map: T.light, em: 0x6a6658 }), x, 2.69, z); l.rotation.x = PI / 2; lights.push(l); }
plane(9, 2.7, M({ map: T.wall, rep: [6, 2] }), 0.5, 1.35, -10.5);
const sideWall = plane(12, 2.7, M({ map: T.wall, rep: [8, 2] }), 4.2, 1.35, -4.5, -PI / 2);
plane(12, 2.7, M({ map: T.wall, rep: [8, 2] }), -3.6, 1.35, -4.5, PI / 2);
// left partition running away from the player
const part = new THREE.Group(); scene.add(part);
box(.06, 1.55, 7.4, M({ map: T.fabric, rep: [10, 2] }), -1.5, .775, -2.9, part);
box(.08, .04, 7.4, mTrim, -1.5, 1.57, -2.9, part);
box(.03, .5, .7, M({ map: T.cork, rep: [2, 1] }), -1.46, 1.15, -1.2, part);
const memo1 = plane(.14, .18, M({ map: T.memo }), -1.44, 1.2, -1.0, PI / 2, part);
const pst = plane(.36, .48, M({ map: T.poster }), -1.44, 1.1, -2.4, PI / 2, part); tag(pst, 'poster');
// back cubicle (desk, CRT, chair)
const back = new THREE.Group(); scene.add(back);
const BZ = -6.6;
box(3.4, 1.55, .06, M({ map: T.fabric, rep: [5, 2] }), 0.2, .775, BZ - .45, back);
box(3.4, .04, .08, mTrim, 0.2, 1.57, BZ - .45, back);
box(.06, 1.55, 1.6, M({ map: T.fabric, rep: [2, 2] }), 1.9, .775, BZ + .35, back);
const deskTop = box(2.2, .04, .75, M({ map: T.desk, rep: [3, 1] }), 0.5, .74, BZ - .05, back);
box(.04, .72, .7, mTrim, -0.58, .36, BZ - .05, back); box(.04, .72, .7, mTrim, 1.58, .36, BZ - .05, back);
const crt = new THREE.Group(); back.add(crt); crt.position.set(0.85, .76, BZ - .12);
box(.44, .36, .42, mBeige, 0, .26, 0, crt); box(.3, .26, .14, mBeige, 0, .25, -.26, crt); box(.2, .06, .2, mBeige, 0, .03, 0, crt);
const scr = plane(.36, .27, M({ map: T.screen, em: 0x101010 }), 0, .27, .212, 0, crt);
tag(crt, 'monitor');
box(.18, .4, .42, mBeige, 1.35, .96, BZ - .1, back);
const kb = box(.42, .02, .14, M({ map: T.kb }), .8, .77, BZ + .2, back);
const mug = cyl(.04, .035, .1, 7, M({ map: T.mug }), .25, .81, BZ + .05, back); tag(mug, 'mug');
const plant = new THREE.Group(); back.add(plant); plant.position.set(-.35, .76, BZ - .2);
cyl(.09, .07, .16, 6, M({ map: T.pot }), 0, .08, 0, plant);
for (let i = 0; i < 3; i++) { const p = plane(.34, .4, M({ map: T.leaf, ds: true }), 0, .34, 0, i * PI / 3, plant); }
tag(plant, 'plant');
const phone = box(.16, .06, .18, mDark, 0.0, .79, BZ + .08, back); tag(phone, 'phone');
const chair = new THREE.Group(); back.add(chair); chair.position.set(.75, 0, BZ + .75); chair.rotation.y = .5;
const mChair = M({ col: 0x3b3f4a });
box(.46, .08, .44, mChair, 0, .48, 0, chair); box(.44, .5, .06, mChair, 0, .8, .22, chair); cyl(.025, .025, .4, 5, mDark, 0, .26, 0, chair);
for (let i = 0; i < 5; i++) { const a = box(.3, .03, .04, mDark, 0, .05, 0, chair); a.rotation.y = i / 5 * PI * 2; a.translateX(.15); }
tag(chair, 'chair');
const clock = cyl(.2, .2, .04, 10, M({ map: T.clock }), 0.2, 2.15, -10.45); clock.rotation.x = PI / 2; clock.rotation.y = 0; tag(clock, 'clock');
// right side: copier, water cooler, distant cubicles
const copier = new THREE.Group(); scene.add(copier); copier.position.set(3.4, 0, -3.2);
box(.7, .95, .6, M({ map: T.copier }), 0, .475, 0, copier); box(.6, .08, .5, mDark, 0, .99, 0, copier); tag(copier, 'copier');
const cooler = new THREE.Group(); scene.add(cooler); cooler.position.set(3.5, 0, -1.4);
box(.32, .9, .32, M({ col: 0xe8e4da }), 0, .45, 0, cooler); cyl(.13, .13, .4, 7, M({ col: 0x6fa8d8, em: 0x0b1a2a }), 0, 1.1, 0, cooler); tag(cooler, 'cooler');
for (const z of [-5.5, -8.4]) { box(.06, 1.3, 2.2, mFab, 2.4, .65, z); box(2.2, 1.3, .06, mFab, 3.3, .65, z - 1.1); }
// player desk edge (foreground)
T.deskD = ctex(64, 32, (g, w, h) => { g.fillStyle = '#5e4a36'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < .5 ? '#523f2d' : '#6a5540'; g.fillRect(0, Math.floor(rnd() * h), w, 1); } }, 1);
const mDeskD = M({ map: T.deskD, rep: [5, 1] });
const myDesk = box(2.8, .05, .43, mDeskD, 0, .735, .365); // one dark L-shaped desk: front run for the paper...
const deskRet = box(1.17, .05, .69, M({ map: T.deskD, rep: [2, 1] }), -.875, .735, -.185); // ...and the return the PC sits on (side set per layout)
T.pc = ctex(64, 48, () => { });
const PCG = T.pc.userData.g;
function drawPC(n) {
  const g = PCG; g.fillStyle = '#2b6f78'; g.fillRect(0, 0, 64, 48);
  const icon = (x, y, c, l) => { g.fillStyle = c; g.fillRect(x, y, 8, 7); g.fillStyle = '#fff'; g.font = '4px monospace'; g.fillText(l, x - 2, y + 12); };
  icon(4, 4, '#f2b630', 'CVs'); icon(4, 20, '#9aa0a8', 'Bin'); icon(18, 4, '#6466d8', 'Chat');
  if (n) { g.fillStyle = '#e4483f'; g.fillRect(24, 2, 7, 6); g.fillStyle = '#fff'; g.font = 'bold 5px monospace'; g.fillText(String(Math.min(n, 9)), 26, 7); }
  g.fillStyle = '#c9c4b4'; g.fillRect(0, 42, 64, 6); g.fillStyle = '#2f9e5b'; g.fillRect(1, 43, 9, 4); g.fillStyle = '#111'; g.font = '4px monospace'; g.fillText('16:59', 48, 47);
  T.pc.needsUpdate = true;
}
const deskPC = new THREE.Group(); scene.add(deskPC); deskPC.position.set(-.42, .76, -.12); deskPC.rotation.y = .45; deskPC.scale.setScalar(.85);
box(.4, .34, .38, mBeige, 0, .23, 0, deskPC); box(.28, .24, .16, mBeige, 0, .22, -.26, deskPC); box(.22, .05, .22, mBeige, 0, .025, 0, deskPC);
box(.34, .27, .01, mDark, 0, .24, .19, deskPC);
const pcScreen = plane(.3, .225, M({ map: T.pc, em: 0x161616 }), 0, .24, .197, 0, deskPC);
const pcNote = plane(.06, .06, M({ map: ctex(16, 16, g => { g.fillStyle = '#f5e26b'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#333'; g.font = '4px monospace'; g.fillText('pw:', 1, 6); g.fillText('pass', 1, 11); g.fillText('123', 1, 15); }) }), .16, .1, .192, 0, deskPC); pcNote.rotation.z = .2;
const pcKb = box(.38, .025, .13, M({ map: T.kb }), .06, .012, .36, deskPC);
const pcMouse = box(.05, .02, .08, mBeige, .3, .01, .36, deskPC);
tag(deskPC, 'pc');
drawPC(0);
box(1.32, .03, .04, mTrim, 0, .735, .1);

/* targets */
const bin = new THREE.Group(); scene.add(bin);
const BIN = { R: .19, rim: .44, floor: .03 };
cyl(.19, .15, .44, 10, M({ map: T.wire, rep: [3, 1], ds: true }), 0, .22, 0, bin, true);
cyl(.15, .15, .02, 10, mDark, 0, .01, 0, bin);
const rim = new THREE.Mesh(new THREE.TorusGeometry(.19, .012, 3, 10), mDark); rim.rotation.x = PI / 2; rim.position.y = .44; bin.add(rim);
plane(.14, .035, M({ map: T.binLabel }), 0, .32, .18, 0, bin).rotation.x = -.09;
tag(bin, 'bin');
const cab = new THREE.Group(); scene.add(cab);
const CAB = { w: .62, h: .74, d: .56, top: .68, pull: .44, floor: .45 };
const hw = CAB.w / 2, hd = CAB.d / 2;
box(CAB.w, CAB.h, CAB.d, mMetal, 0, CAB.h / 2, 0, cab);
plane(CAB.w, CAB.h, M({ map: T.cab }), 0, CAB.h / 2, hd + .001, 0, cab);
const drawer = new THREE.Group(); cab.add(drawer); drawer.position.set(0, 0, hd);
const mDr = M({ map: T.metal, ds: true });
box(CAB.w - .02, .26, .02, M({ map: T.drawer }), 0, .56, CAB.pull, drawer);
box(.02, .24, CAB.pull, mDr, -hw + .02, .56, CAB.pull / 2, drawer); box(.02, .24, CAB.pull, mDr, hw - .02, .56, CAB.pull / 2, drawer);
box(CAB.w - .04, .02, CAB.pull, mDark, 0, CAB.floor - .01, CAB.pull / 2, drawer);
for (let i = 0; i < 6; i++) { const f = plane(CAB.w - .1, .2, M({ map: T.folder, ds: true }), 0, .56, .04 + i * .07, 0, drawer); f.rotation.x = -.15; }
const sticky = plane(.08, .08, M({ map: T.sticky }), .2, .6, CAB.pull + .012, 0, drawer); sticky.material.uniforms.uMap.value = ctex(16, 16, g => { g.fillStyle = '#f5e26b'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#2f9e5b'; g.font = 'bold 7px monospace'; g.fillText('YES', 1, 10); });
tag(cab, 'cab');
/* fan */
const fan = new THREE.Group(); scene.add(fan);
const fanBody = new THREE.Group(); fan.add(fanBody);
box(.04, .5, .18, mBeige, -.25, .33, 0, fanBody); box(.04, .5, .18, mBeige, .25, .33, 0, fanBody);
box(.5, .04, .18, mBeige, 0, .58, 0, fanBody); box(.5, .04, .18, mBeige, 0, .08, 0, fanBody);
box(.08, .04, .04, mDark, 0, .62, 0, fanBody);
const grill = M({ map: T.grill, ds: true });
plane(.46, .46, grill, 0, .33, .095, 0, fanBody); plane(.46, .46, grill, 0, .33, -.095, 0, fanBody);
const blades = new THREE.Group(); blades.position.set(0, .33, 0); fanBody.add(blades);
const mBlade = M({ col: 0x7f9fb8, ds: true });
for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.09, .2), mBlade); b.position.set(0, .1, 0); const p = new THREE.Group(); p.add(b); b.rotation.y = .5; p.rotation.z = i / 5 * PI * 2; blades.add(p); }
box(.22, .06, .22, mDark, 0, .03, 0, fan);
T.ream = ctex(32, 16, (g, w, h) => { speck(g, w, h, '#b48a5a', ['#a77d50', '#c09566'], 60); g.fillStyle = '#f3efe2'; g.fillRect(4, 4, 24, 7); g.fillStyle = '#333'; g.font = 'bold 5px monospace'; g.fillText('A4 x5', 6, 10); });
const reams = box(.5, .46, .4, M({ map: T.ream }), 0, -.23, 0, fan);
tag(fan, 'fan');

/* wind streaks */
const NW = 90, wPos = new Float32Array(NW * 6), wBase = [];
for (let i = 0; i < NW; i++) wBase.push({ x: Math.random() * 5 - 2, y: .15 + Math.random() * 1.7, z: -Math.random() * 6 + .2, s: .7 + Math.random() * .6 });
const wGeo = new THREE.BufferGeometry(); wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
const wLines = new THREE.LineSegments(wGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false })); wLines.frustumCulled = false; scene.add(wLines);
function windFx(dt) {
  const w = wind * fanBoost, n = Math.round(Math.min(1, Math.abs(w) / 5) * NW), len = .08 + Math.abs(w) * .07;
  for (let i = 0; i < NW; i++) {
    const b = wBase[i]; b.x += w * .55 * b.s * dt; if (b.x > 3) b.x -= 5; if (b.x < -2) b.x += 5;
    const wob = Math.sin(performance.now() / 300 + i) * .02;
    wPos.set([b.x, b.y + wob, b.z, b.x - Math.sign(w) * len * b.s, b.y + wob, b.z], i * 6);
  }
  wGeo.attributes.position.needsUpdate = true; wGeo.setDrawRange(0, state === 'title' || state === 'report' ? 0 : n * 2);
}

/* ---------------- layout per difficulty ---------------- */
let diff = store.get('diff', 0), wind = 0;
const tgt = { bin: new V3(), file: new V3() };
function placeDeskPC() { // keep the PC screen in view so chat pings land on it (phones get it nearer the middle)
  const narrow = cam.aspect < .8, x = narrow ? .28 : -.5, z = narrow ? -.1 : -.32; // corner of the desk, allowed to crop at the edge; keeps the moving bin clear
  deskPC.position.set(x, .76, z); deskPC.rotation.y = narrow ? -.6 : .5; deskRet.position.x = narrow ? .815 : -.815; // inner edge reaches past the mouse
  pcKb.position.set(narrow ? .06 : -.14, .012, narrow ? .36 : .3); pcMouse.position.set(narrow ? .3 : .1, .01, narrow ? .36 : .3); // keyboard fully on the desk deskPC.scale.setScalar(narrow ? .62 : .85);
}
function layout() {
  placeDeskPC(); const D = DIFF[diff].D;
  bin.position.set(-.4, 0, -D); cab.position.set(.62, 0, -D - .42);
  tgt.bin.set(-.4, BIN.rim, -D); tgt.file.set(.62, CAB.top, -D - .42 + hd + CAB.pull / 2);
}
function setWind(w) {
  wind = w; const side = w >= 0 ? -1 : 1, D = DIFF[diff].D;
  fan.position.set(side * (cam.aspect < .8 ? .8 : 1.15), .46, -D * .75); fan.rotation.y = side < 0 ? PI / 2 - .55 : -PI / 2 + .55;
  const a = Math.abs(w).toFixed(2); $('#windv').textContent = w === 0 ? 'OFF' : w < 0 ? '← ' + a : a + ' →';
  $('#windbars').style.width = (4 + Math.abs(w) / 5.6 * 70) + 'px';
}

/* ---------------- paper: fold + crumple ---------------- */
const H = Math.SQRT2, SC = .105, SX = 22, SY = 30;
const PG = new THREE.PlaneGeometry(2, 2 * H, SX, SY);
const BASE = Float32Array.from(PG.attributes.position.array);
const NV = BASE.length / 3;
function rotArr(arr, st, t) {
  const q = new THREE.Quaternion().setFromAxisAngle(st.D, st.ang * t), v = new V3();
  for (const i of st.sel) { v.set(arr[i * 3] - st.A.x, arr[i * 3 + 1] - st.A.y, arr[i * 3 + 2] - st.A.z).applyQuaternion(q); arr[i * 3] = v.x + st.A.x; arr[i * 3 + 1] = v.y + st.A.y; arr[i * 3 + 2] = v.z + st.A.z + st.lift * t; }
}
const FOLD = (() => {
  const cur = Float32Array.from(BASE), steps = [];
  const P = i => ({ x: cur[i * 3], y: cur[i * 3 + 1], z: cur[i * 3 + 2] });
  const cr = (ax, ay, dx, dy) => { const l = Math.hypot(dx, dy); return { A: new V3(ax, ay, 0), D: new V3(dx / l, dy / l, 0) }; };
  const side = (c, p) => c.D.x * (p.y - c.A.y) - c.D.y * (p.x - c.A.x);
  function step(c, ang, pred, lift, t0, t1, flat = true, sel = null) {
    if (!sel) { sel = []; for (let i = 0; i < NV; i++) if (pred(P(i))) sel.push(i); }
    let a = ang;
    if (flat && sel.length) { const m = new V3(); sel.forEach(i => m.add(new V3(cur[i * 3], cur[i * 3 + 1], cur[i * 3 + 2]))); m.divideScalar(sel.length).sub(c.A).applyAxisAngle(c.D, PI / 2); if (m.z < 0) a = -ang; }
    const st = { A: c.A.clone(), D: c.D.clone(), ang: a, sel, lift, t0, t1 }; rotArr(cur, st, 1); steps.push(st); return st;
  }
  step(cr(0, H, -1, -1), PI, p => p.x < -1e-4 && p.y > p.x + H + 1e-4, .004, 0, .2);
  step(cr(0, H, 1, -1), PI, p => p.x > 1e-4 && p.y > -p.x + H + 1e-4, .004, 0, .2);
  const s8 = Math.sin(PI / 8), c8 = Math.cos(PI / 8);
  const cl = cr(0, H, -s8, -c8), sl = side(cl, { x: -1, y: H - 1.2 });
  step(cl, PI, p => p.x < -1e-4 && side(cl, p) * sl > 1e-5, .011, .24, .44);
  const crr = cr(0, H, s8, -c8), sr = side(crr, { x: 1, y: H - 1.2 });
  step(crr, PI, p => p.x > 1e-4 && side(crr, p) * sr > 1e-5, .011, .24, .44);
  const w = .3, wl = [], wr = [];
  for (let i = 0; i < NV; i++) { if (cur[i * 3] < -w) wl.push(i); else if (cur[i * 3] > w) wr.push(i); }
  const k = 85 * PI / 180, ax = cr(0, 0, 0, 1);
  step(ax, k, p => p.x < -1e-4, 0, .5, .7, false);
  step(ax, -k, p => p.x > 1e-4, 0, .5, .7, false);
  const pl = new V3(-w, 0, 0).applyAxisAngle(new V3(0, 1, 0), k), pr = new V3(w, 0, 0).applyAxisAngle(new V3(0, 1, 0), -k);
  const wk = 78 * PI / 180;
  step({ A: pl, D: new V3(0, 1, 0) }, -wk, null, 0, .74, .94, false, wl);
  step({ A: pr, D: new V3(0, 1, 0) }, wk, null, 0, .74, .94, false, wr);
  return steps;
})();
const CRUMP = (() => {
  const out = new Float32Array(BASE.length);
  for (let i = 0; i < NV; i++) {
    const x = BASE[i * 3], y = BASE[i * 3 + 1], u = (x + 1) / 2, v = (y + H) / (2 * H);
    const h1 = Math.sin(i * 12.9898) * 43758.5453 % 1, h2 = Math.sin(i * 78.233) * 12345.678 % 1;
    const ph = u * 5.6 + h1 * .5, th = .3 + v * 2.55 + h2 * .4;
    const r = .6 * (.8 + .14 * Math.sin(u * 13 + v * 7) + .12 * Math.sin(u * 5 - v * 11) + .08 * h1);
    out[i * 3] = Math.sin(th) * Math.cos(ph) * r; out[i * 3 + 1] = Math.cos(th) * r; out[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * r;
  }
  return out;
})();
const Q_REST = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0)));
const Q_FLY = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(-1, 0, 0), new V3(0, 0, -1), new V3(0, -1, 0)));
class Paper {
  constructor(tex, gold) {
    this.geo = PG.clone(); this.pos = this.geo.attributes.position;
    this.mat = M({ map: tex, two: true, flat: true, back: gold ? 0xf0c040 : 0xf4f2ea, col: gold ? 0xffd860 : 0xffffff });
    this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.scale.setScalar(SC); this.mesh.quaternion.copy(Q_REST);
    this.g = new THREE.Group(); this.g.add(this.mesh); scene.add(this.g); this.tex = tex;
  }
  fold(t) {
    const a = this.pos.array; a.set(BASE);
    for (const st of FOLD) { const lt = clamp((t - st.t0) / (st.t1 - st.t0), 0, 1); if (lt > 0) rotArr(a, st, ease(lt)); }
    this.pos.needsUpdate = true;
    const r = ease(clamp((t - .45) / .55, 0, 1)); this.mesh.quaternion.slerpQuaternions(Q_REST, Q_FLY, r);
  }
  crumple(t) {
    const a = this.pos.array, e = ease(clamp(t, 0, 1)), wob = Math.sin(PI * clamp(t, 0, 1));
    for (let i = 0; i < NV; i++) {
      const x = BASE[i * 3], y = BASE[i * 3 + 1];
      const curl = -(x * x + y * y) * .35 * clamp(t * 2, 0, 1) * (1 - e);
      a[i * 3] = lerp(x, CRUMP[i * 3], e) + Math.sin(y * 9 + x * 3) * .1 * wob;
      a[i * 3 + 1] = lerp(y, CRUMP[i * 3 + 1], e) + Math.sin(x * 8) * .08 * wob;
      a[i * 3 + 2] = lerp(curl, CRUMP[i * 3 + 2], e) + Math.sin(x * 7 + y * 11) * .18 * wob;
    }
    this.pos.needsUpdate = true;
  }
  dispose() { this.g.removeFromParent(); this.geo.dispose(); this.mat.dispose(); if (this.tex) this.tex.dispose(); }
}

/* ---------------- resume textures ---------------- */
function resumeTex(r) {
  return ctex(96, 136, (g, w, h) => {
    const L = r.look; seed = r.name.length * 97 + 3;
    const bars = (x, y, n, col, max = 70, gap = 4) => { for (let l = 0; l < n; l++) { g.fillStyle = col; g.fillRect(x, y, Math.min(max, 30 + rnd() * 50), 1); y += gap; } return y; };
    g.fillStyle = L === 'term' ? '#101410' : '#fbfaf6'; g.fillRect(0, 0, w, h);
    if (r.canvas) { g.drawImage(r.canvas, 0, 0, w, h); return; }
    if (L === 'good') {
      g.fillStyle = '#111'; g.font = 'bold 7px serif'; g.textAlign = 'center'; g.fillText(r.name.slice(0, 22).toUpperCase(), 48, 11); g.font = '4px serif'; g.fillStyle = '#555'; g.fillText('+44 7700 900 | email | /in/', 48, 17); g.textAlign = 'left';
      let y = 23; for (let s = 0; s < 5; s++) { g.fillStyle = '#222'; g.fillRect(6, y, 84, 1); g.fillRect(6, y + 2, 22, 2); y += 7; y = bars(9, y, s === 1 ? 7 : 3, '#8d8d8d', 76, 3) + 3; }
    } else if (L === 'chad') {
      const gr = g.createLinearGradient(0, 0, w, 0); ['#ff3b3b', '#ffb03b', '#3bff7a', '#3bb0ff', '#c93bff'].forEach((c, i) => gr.addColorStop(i / 4, c));
      g.fillStyle = gr; g.fillRect(0, 0, w, 26); g.fillStyle = '#fff'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText('CHAD!!!', 48, 17); g.textAlign = 'left';
      let y = 34; for (let s = 0; s < 6; s++) { g.fillStyle = ['#e0f', '#0a0', '#f60'][s % 3]; g.fillRect(20 + s * 3, y, 56 - s * 6, 3); y += 7; y = bars(14, y, 2, '#99a', 68) + 4; }
    } else if (L === 'term') {
      g.fillStyle = '#5dff7a'; g.font = '6px monospace'; ['$ cat cv.txt', 'NAME: Dev Null', 'ROLE: designer', 'PW: in portfolio', '', 'ERR 404', 'education', 'not found', '', '$ _'].forEach((t, i) => g.fillText(t, 5, 12 + i * 9));
    } else if (L === 'cat') {
      g.fillStyle = '#cfa874'; g.globalAlpha = .45; g.beginPath(); g.arc(64, 84, 18, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fbfaf6'; g.beginPath(); g.arc(64, 84, 13, 0, 7); g.fill();
      g.fillStyle = '#333'; g.font = 'bold 12px serif'; g.fillText('MITTENS', 10, 20); bars(10, 30, 8, '#999', 60, 5);
      g.fillStyle = '#6b4a2a'; [[20, 110], [30, 104], [26, 118]].forEach(([x, yy]) => { g.beginPath(); g.arc(x, yy, 3, 0, 7); g.fill(); });
    } else if (L === 'wall') {
      g.fillStyle = '#111'; g.font = 'bold 5px serif'; g.fillText('DR DR DR MAX, PhD, PhD, PhD', 4, 9); bars(4, 14, 30, '#666', 88, 4);
    } else if (L === 'linkedin') {
      g.fillStyle = '#0a66c2'; g.fillRect(0, 0, w, 14); g.fillStyle = '#ccc'; g.beginPath(); g.arc(16, 26, 8, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = 'bold 6px sans-serif'; g.fillText('Kevin T.', 28, 25); bars(8, 42, 12, '#888', 70, 6); g.fillStyle = '#0a66c2'; g.fillText('#passion', 8, 124);
    } else if (L === 'bars') {
      g.fillStyle = '#222'; g.font = 'bold 8px sans-serif'; g.fillText('Jordan F.', 8, 16); for (let i = 0; i < 6; i++) { g.fillStyle = '#ddd'; g.fillRect(8, 30 + i * 10, 80, 5); g.fillStyle = '#ff5fa2'; g.fillRect(8, 30 + i * 10, 40 + rnd() * 40, 5); } bars(8, 96, 6, '#999', 70, 5);
    } else {
      g.fillStyle = L === 'template' ? '#2f5597' : '#16181d'; g.font = 'bold 9px sans-serif'; g.fillText(r.name.slice(0, 16), 8, 16);
      let y = 28; for (let s = 0; s < 4; s++) { g.fillStyle = L === 'template' ? '#2f5597' : '#9b9fa8'; g.fillRect(8, y, 26, 2); y += 6; y = bars(8, y, 4, '#c4c6cc', 80, 5) + 4; }
    }
  });
}

/* ---------------- brief / checklist ---------------- */
let brief = DEFAULT_BRIEF.map(x => ({ ...x }));
let overrides = {};
const STOP = new Set('with and the for has have that this from into able good strong great experience years year skills skill knowledge ability candidate who can someone must should using use about least plus'.split(' '));
function kwFor(item) { if (item.kw && item.kw.length) return item.kw; return item.t.toLowerCase().replace(/[^a-z0-9+#%. ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)).slice(0, 3); }
function scan(text) {
  const low = (text || '').toLowerCase();
  return brief.map(it => {
    const kws = kwFor(it); let found = [];
    if (!it.kw || !it.kw.length) { if (kws.length && kws.every(k => low.includes(k))) found = kws; }
    else for (const k of kws) { if (k === '%' ? /\d+\s?%/.test(low) : low.includes(k)) found.push(k); }
    return { hit: found.length > 0, found };
  });
}
function renderBrief() {
  const res = cur ? scan(cur.text) : null;
  $('#list').innerHTML = brief.map((it, i) => {
    let st = '', mark = '', why = '';
    if (res) {
      const r = res[i], ov = overrides[i];
      let ok = it.neg ? !r.hit : r.hit; if (ov != null) ok = ov;
      st = ok ? 'hit' : (it.neg && r.hit ? 'flag' : ''); mark = ok ? '✓' : (it.neg && r.hit ? '✕' : '');
      why = ov != null ? 'Your call' : r.hit ? (it.neg ? 'Spotted: ' : 'Spotted: ') + r.found.slice(0, 2).map(f => f === '%' ? 'numbers' : f === 'prototyp' ? 'prototyping' : f).join(', ') : (cur.noText ? 'No text to scan' : it.neg ? 'Clean' : 'Not mentioned');
    }
    return `<li class="${st}" title="${esc(why)}"><button class="box" data-i="${i}" aria-label="Toggle ${esc(it.t)}">${mark}</button><span>${esc(it.t)}</span></li>`;
  }).join('');
  if (res) {
    const n = brief.filter((it, i) => { const ov = overrides[i]; return ov != null ? ov : it.neg ? !res[i].hit : res[i].hit; }).length;
    $('#fitNum').textContent = n + ' / ' + brief.length;
    $('#fit').textContent = `${n}/${brief.length} MATCH`; $('#miniName').textContent = cur.name;
  } else { $('#fitNum').textContent = '-'; }
}
$('#list').addEventListener('click', e => {
  const b = e.target.closest('.box');
  if (b && cur) { const i = +b.dataset.i, res = scan(cur.text)[i], it = brief[i]; const auto = it.neg ? !res.hit : res.hit; const now = overrides[i] != null ? overrides[i] : auto; overrides[i] = !now; sfx.click(); renderBrief(); }
});
let roleName = store.get('role', 'Senior Product Designer');
const BRIEF_POOL = [
  ...DEFAULT_BRIEF,
  { t: 'Cares about accessibility', kw: ['accessib', 'wcag', 'screen-reader'] },
  { t: 'Can code a little', kw: ['react', 'html', 'css', 'typescript', 'sql'] },
  { t: 'Mentors other people', kw: ['mentor', 'coach'] },
  { t: 'Speaks a second language', kw: ['spanish', 'hindi', 'portuguese', 'yoruba', 'gujarati', 'latin'] },
  { t: 'Has a real degree', kw: ['university', 'bsc', 'phd'] },
  { t: 'Not a cat', kw: ['mittens', 'napping'], neg: true },
  { t: 'No lorem ipsum left in', kw: ['lorem', 'your name here'], neg: true },
  { t: 'Not 14 pages long', kw: ['page 1 of 14'], neg: true }
];
const ROLES = ['Senior Product Designer', 'Lead Product Designer', 'Design Systems Lead', 'Product Designer (must love fans)', 'UX Unicorn (budget: one horse)', 'Staff Designer, Office Morale'];
let briefMode = store.get('bmode', 'random'), randBrief = null, pendingStack = null;
function rollBrief() {
  const pool = [...BRIEF_POOL].sort(() => Math.random() - .5), picked = pool.slice(0, 5 + Math.floor(Math.random() * 2));
  randBrief = { role: pick(ROLES), items: picked.map(x => ({ ...x })) };
  $('#rRole').textContent = randBrief.role;
  $('#rList').innerHTML = randBrief.items.map(it => `<li class="${it.neg ? 'neg' : ''}">${esc(it.t)}</li>`).join('');
}
function setMode(m) { briefMode = m; $('#bRandom').setAttribute('aria-selected', m === 'random'); $('#bCustom').setAttribute('aria-selected', m === 'custom'); $('#paneR').hidden = m !== 'random'; $('#paneC').hidden = m !== 'custom'; sfx.click(); }
function openBriefStep(list) {
  pendingStack = list; $('#title').hidden = true; $('#briefstep').hidden = false;
  const custom = store.get('custom', null);
  $('#cRole').value = custom ? custom.role : 'Senior Product Designer';
  $('#cList').value = (custom ? custom.items : DEFAULT_BRIEF).map(it => (it.neg ? 'NO ' : '') + it.t).join('\n');
  rollBrief(); setMode(briefMode);
}
function parseCustom() {
  const items = $('#cList').value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 12).map(l => {
    const neg = /^no\s+/i.test(l), t = l.replace(/^no\s+/i, '');
    const known = DEFAULT_BRIEF.find(d => d.t.toLowerCase() === t.toLowerCase());
    return known ? { ...known } : { t: t.slice(0, 80), neg, kw: neg ? kwFor({ t }) : undefined };
  });
  return { role: $('#cRole').value.trim() || 'Mystery role', items: items.length ? items : DEFAULT_BRIEF.map(x => ({ ...x })) };
}
$('#bRandom').onclick = () => setMode('random'); $('#bCustom').onclick = () => setMode('custom');
$('#reroll').onclick = () => { rollBrief(); sfx.pop(); };
$('#bGo').onclick = () => {
  const b = briefMode === 'random' ? randBrief : parseCustom();
  if (briefMode === 'custom') store.set('custom', b);
  store.set('bmode', briefMode); brief = b.items; roleName = b.role; overrides = {};
  $('#briefstep').hidden = true; loading(() => start(pendingStack));
};
function loading(then) {
  const t = TIPS[Math.floor(Math.random() * TIPS.length)];
  $('#tip').innerHTML = '<b>TIP</b>' + esc(t); $('#loading').hidden = false; state = 'loading';
  setTimeout(() => { $('#loading').hidden = true; then(); }, 2200);
}
$('#bBack').onclick = () => { $('#briefstep').hidden = true; $('#title').hidden = false; };
['#cRole', '#cList'].forEach(q => $(q).addEventListener('keydown', e => e.stopPropagation()));
$('#briefBtn').onclick = () => $('#brief').classList.toggle('open');
$('#closeBrief').onclick = () => $('#brief').classList.remove('open');

/* ---------------- resumes ---------------- */
function cvHTML(c) {
  const e = esc, row = (l, r) => `<div class="cvrow"><b>${e(l)}</b><span>${e(r)}</span></div>`;
  return `<div class="imp"><h2>${e(c.n)}</h2><p class="contact">${e(c.contact)}</p>` +
    `<h3>Education</h3>` + c.edu.map(x => row(x[0], x[1]) + `<p><i>${e(x[2])}</i></p>` + (x[3] ? `<p>${e(x[3])}</p>` : '')).join('<div class="gap"></div>') +
    `<h3>Professional Experience</h3>` + c.exp.map(x => row(x[0], x[1]) + `<p><b>${e(x[2])}</b></p><ul>${x[3].map(b => `<li>${e(b)}</li>`).join('')}</ul>`).join('') +
    `<h3>Achievements</h3>` + c.ach.map(x => row(x[0], x[1]) + `<ul><li>${e(x[2])}</li></ul>`).join('') +
    `<h3>Additional Skills</h3><p><b>Technical Skills</b></p><p>${e(c.tech)}</p><div class="gap"></div><p><b>Languages</b></p><p>${e(c.lang)}</p>` +
    `<h3>Extra-curricular &amp; Interests</h3><ul>${c.int.map(b => `<li>${e(b)}</li>`).join('')}</ul></div>`;
}
const stripTags = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
function goodResume(c) { const html = cvHTML(c); return { name: c.n, title: c.role, html, text: stripTags(html), look: 'good' }; }
function badResume(b) { return { name: b.n, html: b.html, text: stripTags(b.html), look: b.look }; }
function highlight(root, kws) {
  if (!kws.length) return;
  const parts = kws.map(({ k }) => k === '%' ? '\\d+\\s?%' : k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp('(' + parts.join('|') + ')', 'gi');
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; re.lastIndex = 0; if (!re.test(t)) continue; re.lastIndex = 0;
    const f = document.createDocumentFragment(); let last = 0, m;
    while ((m = re.exec(t))) {
      f.append(t.slice(last, m.index)); const mk = document.createElement('mark'); mk.textContent = m[0];
      const hit = kws.find(x => x.k === '%' ? /\d/.test(m[0]) : m[0].toLowerCase() === x.k.toLowerCase() || m[0].toLowerCase().startsWith(x.k)); if (hit && hit.neg) mk.className = 'neg';
      f.append(mk); last = m.index + m[0].length;
    }
    f.append(t.slice(last)); n.replaceWith(f);
  }
}
function showCard() {
  const r = cur, res = scan(r.text), kws = [];
  brief.forEach((it, i) => res[i].found.forEach(k => kws.push({ k, neg: !!it.neg })));
  const card = $('#card'); card.className = 'cv look-' + (r.look || 'upload');
  if (r.html) card.innerHTML = r.html;
  else if (r.img) card.innerHTML = `<img src="${r.img}" alt="Page 1 of ${esc(r.name)}">` + (r.text ? `<p class="note">Text found: ${esc(r.text.slice(0, 400))}…</p>` : '<p class="note">No readable text. Squint and decide.</p>');
  else card.innerHTML = `<h2>${esc(r.name)}</h2><pre>${esc(r.text.slice(0, 5000))}</pre>`;
  highlight(card, kws); card.scrollTop = 0;
  renderBrief();
}

let stack = [], idx = 0, cur = null, results = [], gold = false, score = 0, streak = 0;
let best = store.get('best', [0, 0, 0]);
function hud() { $('#sScore').textContent = score; $('#sStreak').textContent = streak; $('#sBest').textContent = best[diff]; $('#stk').hidden = streak < 2; }
function tally() { $('#tY').textContent = results.filter(r => r.pile === 'file').length; $('#tN').textContent = results.filter(r => r.pile === 'bin').length; $('#tL').textContent = results.filter(r => r.pile === 'floor').length; }

/* uploads */
let pdfjs = null;
async function readFile(f) {
  const ext = (f.name.split('.').pop() || '').toLowerCase(), base = f.name.replace(/\.[^.]+$/, '');
  if (ext === 'pdf') {
    if (!pdfjs) { pdfjs = await import('./lib/pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = new URL('./lib/pdf.worker.min.mjs', import.meta.url).href; }
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
    const pg = await doc.getPage(1), vp = pg.getViewport({ scale: 1.6 }), c = document.createElement('canvas');
    c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    let text = ''; for (let i = 1; i <= Math.min(doc.numPages, 4); i++) { const tc = await (await doc.getPage(i)).getTextContent(); text += tc.items.map(t => t.str).join(' ') + '\n'; }
    const name = (text.trim().split(/\s{2,}|\n/)[0] || base).slice(0, 48);
    return { name: name.length > 2 ? name : base, text, img: c.toDataURL('image/jpeg', .85), canvas: c, noText: !text.trim() };
  }
  if (ext === 'docx') {
    if (!window.mammoth) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = './lib/mammoth.browser.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const r = await window.mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() });
    const text = r.value || ''; return { name: (text.trim().split('\n')[0] || base).slice(0, 48), text };
  }
  if (/^(png|jpe?g|webp)$/.test(ext)) {
    const url = await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(f); });
    const im = new Image(); im.src = url; await im.decode();
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
    return { name: base, text: '', img: url, canvas: c, noText: true };
  }
  const text = await f.text(); return { name: (text.trim().split('\n')[0] || base).slice(0, 48), text };
}
$('#uplBtn').onclick = () => { ac(); $('#upl').click(); };
$('#upl').onchange = async e => {
  const files = [...e.target.files].slice(0, 60); if (!files.length) return;
  const out = [];
  for (let i = 0; i < files.length; i++) {
    $('#loadmsg').textContent = `Reading ${i + 1} of ${files.length}: ${files[i].name.slice(0, 40)}`;
    try { out.push(await readFile(files[i])); } catch (err) { console.warn(err); }
  }
  e.target.value = '';
  if (!out.length) { $('#loadmsg').textContent = 'Could not read those files. Try PDF, DOCX, TXT or images.'; return; }
  $('#loadmsg').textContent = ''; openBriefStep(out);
};
$('#playSample').onclick = () => { ac(); openBriefStep([...GOOD.map(goodResume), ...BAD.map(badResume)].sort(() => Math.random() - .5)); };
function setDiff(n) {
  diff = (n + DIFF.length) % DIFF.length; store.set('diff', diff);
  document.querySelectorAll('.dname').forEach(e => e.textContent = DIFF[diff].name); $('#dLine').textContent = DIFF[diff].line;
  if (state === 'title') { layout(); setWind(0); }
  if (!DIFF[diff].timer && reviewLeft) { reviewLeft = 0; $('#clock').hidden = true; $('#miniClock').textContent = ''; }
  hud();
}
document.querySelectorAll('[data-dstep] .arr').forEach(b => b.onclick = e => { e.stopPropagation(); setDiff(diff + +b.dataset.d); sfx.click(); });
/* period menus: one highlighted item, arrows/hover move it, Enter picks it */
function activeMenu() { const v = ['#menu', '#title'].map(q => $(q)).find(e => !e.hidden); return v ? v.querySelector('.pmenu') : null; }
function menuSel(m, i, quiet) { const it = [...m.querySelectorAll('.mi')]; i = (i + it.length) % it.length; it.forEach((x, k) => x.classList.toggle('sel', k === i)); m.dataset.i = i; if (!quiet) sfx.click(); }
document.querySelectorAll('.pmenu').forEach(m => { menuSel(m, 0, true); m.querySelectorAll('.mi').forEach((x, k) => x.addEventListener('pointerenter', () => { if (+m.dataset.i !== k) menuSel(m, k); })); });
addEventListener('keydown', e => {
  if (!$('#briefstep').hidden && e.key === 'Enter' && !e.target.matches('textarea')) { e.preventDefault(); $('#bGo').click(); return; }
  const m = activeMenu(); if (!m || e.target.matches('input,textarea')) return;
  const it = [...m.querySelectorAll('.mi')], i = +m.dataset.i, cur = it[i];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); menuSel(m, i + (e.key === 'ArrowDown' ? 1 : -1)); }
  else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && cur.matches('[data-dstep]')) { e.preventDefault(); setDiff(diff + (e.key === 'ArrowRight' ? 1 : -1)); sfx.click(); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cur.matches('[data-dstep]')) { setDiff(diff + 1); sfx.click(); } else cur.click(); }
}, true);
let logoClicks = 0;
$('#tLogo').onclick = () => { const l = $('#tLogo'); l.classList.remove('spin'); void l.offsetWidth; l.classList.add('spin'); sfx.pop(); logoClicks++; if (logoClicks === 5) { gold = !gold; banner(gold ? 'GOLDEN PAPER' : 'RECYCLED PAPER', gold ? 'Finance has been notified.' : 'Budget restored. Sadly.', 'good'); } };

/* ---------------- menus ---------------- */
let pausedFrom = null;
function openMenu() { if (state === 'title' || state === 'report' || state === 'paused' || state === 'loading') return; if (aiming || holding) { aiming = false; holding = false; drag = null; drawAim(); } pausedFrom = state; state = 'paused'; menuSel($('#menu .pmenu'), 0, true); $('#menu').hidden = false; sfx.pop(); }
function closeMenu() { if (state !== 'paused') return; $('#menu').hidden = true; state = pausedFrom; }
$('#menuBtn').onclick = openMenu; $('#mResume').onclick = closeMenu;
$('#mRestart').onclick = () => { $('#menu').hidden = true; state = 'idle'; if (paper) { paper.dispose(); paper = null; } aiming = false; drawAim(); $('#tmark').hidden = true; coachOff(); start(stack.sort(() => Math.random() - .5)); };
$('#mQuit').onclick = () => { $('#menu').hidden = true; clearLitter(); clearToasts(); $('#clock').hidden = true; document.body.classList.add('splash'); setTimeout(resize, 0); if (paper) { paper.dispose(); paper = null; } aiming = false; drawAim(); $('#tmark').hidden = true; coachOff(); $('#review').hidden = true; $('#mini').hidden = true; $('#hud').hidden = true; $('#pcscreen').hidden = true; $('#briefBtn').hidden = true; $('#menuBtn').hidden = true; $('#windtag').style.display = 'none'; hint(''); clearTimeout(chatTimer); state = 'title'; cur = null; renderBrief(); $('#title').hidden = false; menuSel($('#title .pmenu'), 0, true); layout(); setWind(0); };
function clearToasts() { $('#toasts').innerHTML = ''; $('#pcscreen').hidden = true; clearTimeout(pcKill); unread = 0; drawPC(0); drawScreen(); }
addEventListener('keydown', e => { if (e.key === 'Escape') { state === 'paused' ? closeMenu() : openMenu(); } });

/* ---------------- game flow ---------------- */
let state = 'title', paper = null, decision = null, aimYaw = 0, phaseT = 0, reviewStart = 0;
const litter = [];
function clearLitter() { while (litter.length) litter.pop().dispose(); if (paper) { paper.dispose(); paper = null; } }
function start(list) {
  clearLitter(); document.body.classList.remove('splash'); $('#roleTxt').textContent = roleName; renderBrief(); resize();
  stack = list; idx = 0; results = []; score = 0; streak = 0; t0 = performance.now(); hud(); tally(); clearToasts();
  $('#title').hidden = true; $('#report').hidden = true; $('#hud').hidden = false; $('#menuBtn').hidden = false; $('#briefBtn').hidden = false;
  layout(); scheduleChat(diff === 2 ? 3000 : 7000); next();
}
function next() {
  if (paper) { litter.push(paper); paper = null; while (litter.length > 14) litter.shift().dispose(); }
  if (idx >= stack.length) return report();
  cur = stack[idx]; overrides = {}; layout();
  $('#cnt').textContent = `RESUME ${idx + 1}/${stack.length}`; $('#mini').hidden = true;
  $('#cvfile').textContent = (cur.name || 'resume').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24) + (cur.img ? '.PDF' : '.DOC');
  reviewLeft = DIFF[diff].timer; $('#clock').hidden = !reviewLeft; $('#miniClock').textContent = ''; tickClock();
  $('#card').classList.remove('fly'); $('#card').style.transform = '';
  showCard(); $('#review').hidden = false; state = 'review'; reviewStart = performance.now(); hint('');
  const w = DIFF[diff].wind; setWind(Math.random() < .12 ? 0 : +((Math.random() * 2 - 1) * w).toFixed(2));
  $('#windtag').style.display = 'block';
}
let swipedOnce = false, reviewLeft = 0;
const drop = { p0: new V3(), q0: new THREE.Quaternion(), p1: new V3(0, .77, .3), q1: new THREE.Quaternion() };
function tickClock() { if (!reviewLeft) return; const s = Math.ceil(reviewLeft), t = '0:' + String(s).padStart(2, '0'); for (const q of ['#clock', '#miniClock']) { $(q).textContent = t; $(q).classList.toggle('warn', s <= 5); } }
function decide(yes, viaSwipe) {
  if (state !== 'review') return;
  reviewLeft = 0; $('#clock').hidden = true; $('#miniClock').textContent = '';
  if (viaSwipe && !swipedOnce) { swipedOnce = true; setTimeout(() => say(yes ? 'Swiped right. Wrong app, same energy.' : 'Swiped left. Brutal. Efficient.'), 900); }
  decision = yes ? 'file' : 'bin'; state = 'fold'; phaseT = 0; $('#mini').hidden = true;
  const sr = stage.getBoundingClientRect(); let cr = $('#card').getBoundingClientRect();
  if (cr.width < 10) { const w = Math.min(sr.width * .5, 300); cr = { left: sr.left + sr.width / 2 - w / 2, top: sr.top + sr.height * .62, width: w, height: w * 1.414 }; }
  $('#review').hidden = true;
  paper = new Paper(resumeTex(cur), gold); paper.fold(0);
  // start where the card was: a sheet held up facing the camera, then it drops to the desk while it folds or crumples
  cam.updateMatrixWorld(); const cx = cr.left + cr.width / 2 - sr.left, cy = cr.top + Math.min(cr.height, cr.width * 1.414) / 2 - sr.top;
  ndc.set(cx / sr.width * 2 - 1, -(cy / sr.height) * 2 + 1); ray.setFromCamera(ndc, cam);
  const d = clamp(2 * SC * sr.height / (2 * Math.tan(cam.fov * PI / 360) * Math.max(cr.width, 60)), .18, 1.2);
  const X = new V3(), Y = new V3(), Z = new V3(); cam.matrixWorld.extractBasis(X, Y, Z);
  drop.p0.copy(ray.ray.origin).addScaledVector(ray.ray.direction, d); drop.q0.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Z, Y.clone().negate()));
  paper.g.position.copy(drop.p0); paper.g.quaternion.copy(drop.q0); phaseT = -1;
  yes ? sfx.fold() : sfx.crumple();
  if (yes && /DROP TABLE/.test(cur.name)) setTimeout(() => toast(['IT Desk', 'Helpdesk', 'Why is the Candidates table suddenly empty?']), 2500);
  if (yes && /Chad/.test(cur.name)) setTimeout(() => toast(['Dana', 'CEO', 'Bold. I like it. Make him a VP.']), 2500);
  if (yes && /Mittens/.test(cur.name)) setTimeout(() => toast(['HR Bot', 'Automated', 'Welcome aboard, Mittens! Please complete your I-9.']), 2500);
  if (!yes && /Your Name Here/.test(cur.name)) setTimeout(() => say('Rejected a template. It will be back. They always are.'), 1600);
}
$('#yes').onclick = () => decide(true); $('#no').onclick = () => decide(false);
$('#yes2').onclick = () => decide(true); $('#no2').onclick = () => decide(false);
$('#minBtn').onclick = () => { $('#review').hidden = true; $('#mini').hidden = false; sfx.click(); };
$('#maxBtn').onclick = () => { $('#review').hidden = false; $('#mini').hidden = true; sfx.click(); };
// swipe card
{
  let sx = null, dx = 0; const c = $('#card');
  c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; sx = e.clientX; dx = 0; c.classList.add('swipe'); });
  c.addEventListener('pointermove', e => { if (sx == null) return; dx = e.clientX - sx; if (Math.abs(dx) > 8) c.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`; });
  const end = () => { if (sx == null) return; sx = null; c.classList.remove('swipe'); if (Math.abs(dx) > 110) decide(dx > 0, true); else c.style.transform = ''; };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
}
function hint(t) { const h = $('#hint'); if (t) { h.textContent = t; h.classList.add('on'); } else h.classList.remove('on'); }
let bannerT = 0;
function banner(title, sub, kind) { const b = $('#banner'); b.className = kind || ''; b.querySelector('h2').textContent = title; b.querySelector('p').textContent = sub; b.querySelector('p').style.display = sub ? '' : 'none'; requestAnimationFrame(() => b.classList.add('on')); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), 2100); }

/* ---------------- aiming + throwing ---------------- */
function enterAim() {
  state = 'aim'; aimYaw = 0; power = 0; aiming = false;
  const where = decision === 'file' ? 'the open drawer' : 'the bin';
  hint(throws < 6 ? 'DRAG UP TO THROW' : '');
  $('#tmark').hidden = false; $('#tmark').className = decision; $('#tmark span').textContent = decision === 'file' ? 'SHORTLIST' : 'REJECT';
  if (throws < 3) { $('#coach').hidden = false; }
}
function coachOff() { $('#coach').hidden = true; }
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function toScreen(v) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * stage.clientWidth, y: (1 - p.y) / 2 * stage.clientHeight }; }
function groundAt(sx, sy, y) { ndc.set(sx / stage.clientWidth * 2 - 1, -(sy / stage.clientHeight) * 2 + 1); ray.setFromCamera(ndc, cam); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -1e-3) return null; const t = (y - o.y) / d.y; return o.clone().addScaledVector(d, t); }
function yawFromSwipe(dx, dy) {
  const tp = tgt[decision], P0 = toScreen(paper.g.position), PT = toScreen(tp);
  const L = Math.hypot(PT.x - P0.x, PT.y - P0.y), n = Math.hypot(dx, dy) || 1;
  const g = groundAt(P0.x + dx / n * L, P0.y + dy / n * L, tp.y);
  const s = paper.g.position;
  if (!g) return clamp(Math.atan2(dx, -dy) * .6, -.7, .7);
  return clamp(Math.atan2(g.x - s.x, -(g.z - s.z)), -.7, .7);
}
const POWER_PX = () => Math.max(220, Math.min(stage.clientHeight, 800) * .62); // drag length for full power
function onTarget(L) { if (decision === 'bin') return Math.hypot(L.x - bin.position.x, L.z - bin.position.z) < BIN.R - .03 + DIFF[diff].assist; const cx = cab.position.x, f0 = cab.position.z + hd; return Math.abs(L.x - cx) < hw - .04 && L.z > f0 && L.z < f0 + CAB.pull; }
let power = 0, aiming = false, holding = false;
const launchSpeed = (ball, p) => ball ? 2.4 + p * 5.4 : 3.2 + p * 4.6;
function launchVel(ball, yaw, p) { const e = (ball ? 50 : 16) * PI / 180, v = launchSpeed(ball, p); return new V3(Math.sin(yaw) * Math.cos(e) * v, Math.sin(e) * v, -Math.cos(yaw) * Math.cos(e) * v); }
const _a = new V3();
function accel(o, out, windOn) {
  const v = o.v; out.set(0, -7.5, 0);
  if (!o.ball && !o.tumble && !o.inside) { const vh = Math.hypot(v.x, v.z), sp = v.length(); out.y += Math.min(.18 * vh * vh, 9) - .36 * sp * v.y; out.x -= .1 * sp * v.x; out.z -= .1 * sp * v.z; }
  if (o.tumble || o.inside) out.addScaledVector(v, -.4);
  if (windOn && !o.inside && o.p.y > o.r + .05) out.x += wind * fanBoost * (1 + DIFF[diff].gust * Math.sin((o.t || 0) * 3.3 + gustPh)) * (o.ball ? .24 : .34);
  return out;
}
function predict(ball, yaw, p) {
  const o = { ball, p: paper.g.position.clone(), v: launchVel(ball, yaw, p), r: .05 }, pts = [o.p.clone()], ty = tgt[decision].y, dt = 1 / 60;
  for (let i = 0; i < 300; i++) { accel(o, _a, false); o.v.addScaledVector(_a, dt); const py = o.p.y; o.p.addScaledVector(o.v, dt); pts.push(o.p.clone()); if ((py >= ty && o.p.y < ty && o.v.y < 0) || o.p.y < 0) break; }
  return pts;
}
function drawAim() {
  const svg = $('#aim'); if (!aiming || !paper) { svg.innerHTML = ''; $('#meter').hidden = true; return; }
  const ball = decision === 'bin', pts = predict(ball, aimYaw, power), n = Math.floor(pts.length * DIFF[diff].reveal);
  let dots = '';
  const good = DIFF[diff].green && onTarget(pts[pts.length - 1]), col = good ? '#5dff7a' : '#fff';
  for (let i = 2; i < n; i += 2) { const q = toScreen(pts[i]), a = 1 - i / n * .5, r = 8 - i / n * 3; dots += `<rect x="${q.x - r / 2}" y="${q.y - r / 2}" width="${r}" height="${r}" fill="${col}" opacity="${a}" stroke="#000" stroke-width="2"/>`; }
  $('#meter').classList.toggle('good', good);
  if (DIFF[diff].ring && n === pts.length) { const L = pts[pts.length - 1], c = toScreen(L), e = toScreen(L.clone().add(new V3(.12, 0, 0))), f = toScreen(L.clone().add(new V3(0, 0, .12))); dots += `<ellipse cx="${c.x}" cy="${c.y}" rx="${Math.abs(e.x - c.x)}" ry="${Math.max(3, Math.abs(f.y - c.y))}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="4 3"/>`; }
  if (drag && drag.cx != null) dots += `<path d="M${drag.x - stage.getBoundingClientRect().left} ${drag.y - stage.getBoundingClientRect().top}L${drag.cx} ${drag.cy}" stroke="#fff" stroke-width="3" stroke-dasharray="2 5" opacity=".7"/><circle cx="${drag.cx}" cy="${drag.cy}" r="14" fill="none" stroke="#fff" stroke-width="3"/>`;
  svg.innerHTML = dots;
  const m = $('#meter'); m.hidden = false; const ps = toScreen(paper.g.position);
  m.style.left = Math.max(ps.x - 80, 30) + 'px'; m.style.top = Math.max(90, ps.y - 150) + 'px';
  $('#mfill').style.height = (power * 100) + '%'; $('#mval').textContent = Math.round(power * 100);
}
let drag = null;
stage.addEventListener('pointerdown', e => {
  if (e.target !== canvas) return;
  drag = { x: e.clientX, y: e.clientY, t: performance.now() }; canvas.setPointerCapture(e.pointerId);
  if (state === 'aim') { coachOff(); }
});
stage.addEventListener('pointermove', e => {
  if (!drag || state !== 'aim') return; const r = stage.getBoundingClientRect();
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.cx = e.clientX - r.left; drag.cy = e.clientY - r.top;
  if (dy < -6) {
    if (!aiming) hint(''); aiming = true; aimYaw = yawFromSwipe(dx, dy);
    power = clamp(Math.hypot(dx, dy) / POWER_PX(), 0, 1);
  } else { aiming = false; power = 0; }
  drawAim();
});
stage.addEventListener('pointerup', e => {
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = null;
  if (Math.hypot(dx, dy) < 8) { aiming = false; drawAim(); poke(e); return; }
  if (state === 'aim' && aiming && power > .06) { try { navigator.vibrate && navigator.vibrate(12); } catch { } throwIt(); }
  else { aiming = false; drawAim(); }
});
stage.addEventListener('pointercancel', () => { drag = null; aiming = false; drawAim(); });
function poke(e) {
  const r = stage.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, cam); const hit = ray.intersectObjects(clickables, true)[0];
  if (hit && QUIPS[hit.object.userData.q]) { sfx.pop(); bubble(pick(QUIPS[hit.object.userData.q]), e.clientX - r.left, e.clientY - r.top); if (hit.object.userData.q === 'fan') fanBoost = 1.5; }
}
let quipT = 0;
function bubble(t, x, y) { const q = $('#quip'); q.textContent = t; q.style.left = clamp(x, 130, stage.clientWidth - 130) + 'px'; q.style.top = Math.max(y, 70) + 'px'; q.classList.add('on'); clearTimeout(quipT); quipT = setTimeout(() => q.classList.remove('on'), 2600); }
function say(t) { bubble(t, stage.clientWidth / 2, stage.clientHeight * .42); }

let throws = store.get('throws', 0);
const fly = { p: new V3(), v: new V3(), py: 0, r: .06, inside: null, t: 0, still: 0, tumble: false, hits: 0 };
let fanBoost = 1, gustPh = 0;
function throwIt() {
  if (state !== 'aim') return;
  const ball = decision === 'bin', s0 = paper.g.position.clone();
  if (!aiming) { power = power || .5; }
  aiming = false; holding = false; drawAim(); hint(''); coachOff(); $('#tmark').hidden = true;
  Object.assign(fly, { r: ball ? .062 : .05, inside: null, t: 0, still: 0, tumble: false, hits: 0, ball });
  fly.p.copy(s0); fly.py = s0.y; fly.v.copy(launchVel(ball, aimYaw, power));
  gustPh = Math.random() * 6.28; state = 'flight'; sfx.whoosh(); throws++; store.set('throws', throws);
  if (($('#toasts').children.length || !$('#pcscreen').hidden) && Math.random() < .6) setTimeout(() => say('Threw it mid-chat. Respect.'), 400);
}
function collideBox(o, x0, x1, y0, y1, z0, z1, rest = .3) {
  const p = o.p, v = o.v, r = o.r;
  if (p.x < x0 - r || p.x > x1 + r || p.y < y0 - r || p.y > y1 + r || p.z < z0 - r || p.z > z1 + r) return false;
  const pen = [[p.x - (x0 - r), 0, -1], [(x1 + r) - p.x, 0, 1], [p.y - (y0 - r), 1, -1], [(y1 + r) - p.y, 1, 1], [p.z - (z0 - r), 2, -1], [(z1 + r) - p.z, 2, 1]].sort((a, b) => a[0] - b[0])[0];
  const k = ['x', 'y', 'z'][pen[1]]; p[k] += pen[0] * pen[2];
  if (v[k] * pen[2] < 0) { v[k] *= -rest; if (k === 'y') { v.x *= .7; v.z *= .7; } }
  return true;
}
function stepFly(dt) {
  const o = fly, p = o.p, v = o.v, ball = o.ball;
  accel(o, _a, true); v.addScaledVector(_a, dt);
  if (!ball && !o.tumble) v.y += Math.sin(o.t * 11) * .5 * dt;
  o.py = p.y; p.addScaledVector(v, dt); o.t += dt;
  let hit = false;
  // bin
  const bx = p.x - bin.position.x, bz = p.z - bin.position.z, rho = Math.hypot(bx, bz) || 1e-4, R = BIN.R;
  if (o.inside === 'bin') {
    if (rho > R - o.r * .7) { const nx = bx / rho, nz = bz / rho; p.x = bin.position.x + nx * (R - o.r * .7); p.z = bin.position.z + nz * (R - o.r * .7); const vr = v.x * nx + v.z * nz; if (vr > 0) { v.x -= nx * vr * 1.5; v.z -= nz * vr * 1.5; } }
    if (p.y < BIN.floor + o.r) { p.y = BIN.floor + o.r; if (v.y < -.5) sfx.thud(); v.y *= -.2; v.x *= .8; v.z *= .8; }
  } else {
    if (o.py >= BIN.rim && p.y < BIN.rim && rho < R + o.r * .8 + DIFF[diff].assist) {
      if (rho < R - o.r * .55 + DIFF[diff].assist) { o.inside = 'bin'; }
      else { const nx = bx / rho, nz = bz / rho, dir = rho < R ? -1 : 1; v.x += nx * dir * 1.1; v.z += nz * dir * 1.1; v.y = Math.abs(v.y) * .35; p.y = BIN.rim + .001; sfx.rim(); hit = true; }
    } else if (p.y < BIN.rim && p.y > 0 && rho < R + o.r) { const nx = bx / rho, nz = bz / rho; p.x = bin.position.x + nx * (R + o.r); p.z = bin.position.z + nz * (R + o.r); const vr = v.x * nx + v.z * nz; if (vr < 0) { v.x -= nx * vr * 1.4; v.z -= nz * vr * 1.4; } sfx.tap(); hit = true; }
  }
  // cabinet + drawer
  const cx = cab.position.x, cz = cab.position.z, f0 = cz + hd, f1 = f0 + CAB.pull, ix = hw - .03;
  if (o.inside === 'file') {
    const m = o.r * .6; if (p.x < cx - ix + m) { p.x = cx - ix + m; v.x = Math.abs(v.x) * .3; } if (p.x > cx + ix - m) { p.x = cx + ix - m; v.x = -Math.abs(v.x) * .3; }
    if (p.z < f0 + m) { p.z = f0 + m; v.z = Math.abs(v.z) * .3; } if (p.z > f1 - m) { p.z = f1 - m; v.z = -Math.abs(v.z) * .3; }
    if (p.y < CAB.floor + o.r * .5) { p.y = CAB.floor + o.r * .5; if (v.y < -.5) sfx.thud(); v.y *= -.15; v.x *= .7; v.z *= .7; }
  } else {
    if (o.py >= CAB.top && p.y < CAB.top && p.x > cx - ix - o.r * .3 && p.x < cx + ix + o.r * .3 && p.z > f0 - o.r * .3 && p.z < f1 + o.r * .3) { o.inside = 'file'; p.x = clamp(p.x, cx - ix, cx + ix); p.z = clamp(p.z, f0, f1); sfx.tap(); }
    else {
      if (collideBox(o, cx - hw, cx + hw, 0, CAB.h, cz - hd, cz + hd)) { hit = true; sfx.tap(); }
      if (p.y < CAB.top && collideBox(o, cx - hw, cx + hw, 0, CAB.top, f0, f1)) { hit = true; sfx.tap(); }
    }
  }
  // room
  if (!o.inside && p.y < o.r) { p.y = o.r; if (v.y < -.6) sfx.tap(); v.y *= -.3; v.x *= .82; v.z *= .82; hit = true; }
  if (p.z < BZ - .4 + o.r) { p.z = BZ - .4 + o.r; v.z *= -.3; hit = true; }
  if (p.x < -1.45 + o.r) { p.x = -1.45 + o.r; v.x *= -.3; hit = true; }
  if (p.x > 4 - o.r) { p.x = 4 - o.r; v.x *= -.3; hit = true; }
  if (hit) { o.hits++; if (!ball) o.tumble = true; }
}
function updateFly(dt) {
  const n = 8; for (let i = 0; i < n; i++) stepFly(dt / n);
  const o = fly, g = paper.g;
  g.position.copy(o.p);
  if (o.ball) { g.rotation.x -= dt * (o.v.length() * 5); g.rotation.z += dt * wind * .3; }
  else if (!o.tumble && !o.inside) { const v = o.v; g.rotation.set(Math.atan2(v.y, Math.hypot(v.x, v.z)) * .8, Math.atan2(-v.x, -v.z), -v.x * .6, 'YXZ'); }
  else { g.rotation.x += dt * 2.5 * (o.inside ? .2 : 1); g.rotation.z += dt * 1.5 * (o.inside ? .2 : 1); }
  const speed = o.v.length(); const grounded = o.inside || o.p.y < o.r + .02;
  if (grounded && speed < .35) o.still += dt; else o.still = 0;
  if (o.still > .35 || o.t > 5) resolve();
}
function resolve() {
  state = 'result'; fanBoost = 1;
  if (fly.inside === 'bin' && paper) bin.attach(paper.g);
  const where = fly.inside, intended = decision, pile = where || 'floor';
  results.push({ name: cur.name, call: intended, pile });
  let title, sub, kind;
  if (where === intended) {
    streak++; const pts = (1 + (fly.hits === 0 ? 1 : 0)) * (streak >= 3 ? 2 : 1) * DIFF[diff].mult; score += pts; if (score > best[diff]) { best[diff] = score; store.set('best', best); }
    sfx.in(); kind = 'good';
    title = pick(intended === 'file' ? ['FILED!', 'SHORTLISTED!', 'NICE FOLD!'] : ['SWISH!', 'BINNED!', 'NOTHING BUT WIRE!']);
    sub = intended === 'file' ? pick(['They will hear back in 6 to 8 business weeks.', 'Filed under "Promising". Then lost under "Promising".', 'Straight into the shortlist. Gary will want 4 more rounds.', 'Landed. Somewhere a candidate just felt hope.']) : pick(['We have decided to move forward with other paper.', 'Thank you for your interest in this bin.', 'We will keep your resume on file. The file is the bin.', 'Clean rejection. No feedback, as is tradition.']);
    if (streak === 3) sub = 'Three in a row. Talent acquisition? More like talent accuracy.';
    if (streak === 5) { sub = 'Five straight. Your sourcing is on fire.'; toast(['Dana', 'CEO', 'Saw your numbers. Have you considered being in more meetings?']); }
    if (streak === 10) { sub = 'Ten in a row. Recruiter of the Year (self-nominated).'; confetti(); }
    sub = `+${pts}${fly.hits === 0 ? ' CLEAN' : ''}${streak >= 3 ? ' STREAK' : ''}. ` + sub;
  } else if (where) {
    streak = 0; sfx.rim(); kind = 'bad';
    title = where === 'file' ? 'ACCIDENTALLY HIRED' : 'ACCIDENTALLY REJECTED';
    sub = where === 'file' ? 'You binned them, but the filing cabinet had other plans. Onboarding starts Monday.' : 'That was meant for the shortlist. Honestly, this is how most pipelines work.';
  } else {
    streak = 0; sfx.miss(); kind = 'bad';
    title = pick(['MISSED', 'NOPE', 'AIR BALL']);
    sub = intended === 'file' ? pick(['Lost in the pipeline. They will get an automated email in 2027.', 'The shortlist was right there. The candidate is now on the carpet.', 'Candidate ghosted by gravity.']) : pick(['Rejected, but it refused to leave. Very on brand.', 'Facilities will handle it. Facilities will not handle it.', 'Even the bin passed on this one.']);
  }
  hud(); tally(); banner(title, sub, kind); $('#windtag').style.display = 'none'; $('#tmark').hidden = true;
  setTimeout(function go() { if (state === 'paused') return setTimeout(go, 300); if (state !== 'result') return; idx++; next(); }, 2300);
}

/* ---------------- chat interruptions ---------------- */
let chatTimer = 0, dnd = false, chatI = 0, unread = 0;
const chatOrder = CHAT.map((_, i) => i).sort(() => Math.random() - .5);
function scheduleChat(ms) { clearTimeout(chatTimer); chatTimer = setTimeout(() => { if (state === 'paused' || state === 'loading') return scheduleChat(3000); if (state === 'title' || state === 'report') return; if (!dnd || Math.random() < (diff === 2 ? .6 : .3)) toast(CHAT[chatOrder[chatI++ % CHAT.length]], dnd); const c = DIFF[diff].chat; scheduleChat(c[0] + Math.random() * c[1]); }, ms); }
function solveH(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
  return b.map((x, i) => x / A[i][i]);
}
function pcCorners() {
  pcScreen.updateMatrixWorld(); const W = stage.clientWidth, H = stage.clientHeight;
  const pts = [[-.15, .1125], [.15, .1125], [-.15, -.1125], [.15, -.1125]].map(([x, y]) => toScreen(pcScreen.localToWorld(new V3(x, y, .001))));
  // the screen may be partly cut by the stage edge on narrow layouts; it only needs to be mostly visible and big enough to read
  const vis = pts.filter(p => p.x > -4 && p.x < W + 4 && p.y > -4 && p.y < H + 4).length, cx = (pts[0].x + pts[3].x) / 2;
  const ok = vis >= 2 && cx > 10 && cx < W - 10 && Math.abs(pts[1].x - pts[0].x) > 80;
  return ok ? pts : null;
}
function placePC() {
  const el = $('#pcscreen'); if (el.hidden) return; const c = pcCorners(); if (!c) { el.style.visibility = 'hidden'; return; }
  el.style.visibility = ''; const h = solveH([[0, 0], [256, 0], [0, 192], [256, 192]], c.map(p => [p.x, p.y]));
  el.style.transform = `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
}
let pcKill = 0;
function toast(m, dndBreak) {
  const [who0, role0, msg0] = m;
  if (pcCorners()) {
    const el = $('#pcscreen'), col = COLORS[who0.length % COLORS.length], ini = who0.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    el.innerHTML = `<div class="ptop"><span>TEAMZZ</span><span>${esc(role0)}</span></div><div class="pmsg"><div class="av" style="background:${col}">${esc(ini)}</div><div><b>${esc(who0)}</b>${esc(msg0)}${dndBreak ? '<br><small style="color:#ffb3a8">(sent despite Do Not Disturb)</small>' : ''}</div></div><div class="pact"><button type="button">Reply</button><button type="button">Dismiss</button></div>`;
    el.hidden = false; el.classList.remove('blink'); void el.offsetWidth; el.classList.add('blink'); placePC();
    sfx.knock(); unread++; drawScreen(who0, msg0); drawPC(unread); clearTimeout(pcKill);
    const kill = () => { el.hidden = true; unread = Math.max(0, unread - 1); drawPC(unread); };
    const [rep, dis] = el.querySelectorAll('button');
    rep.onclick = () => { el.querySelector('.pact').innerHTML = `<span style="font-size:18px">You: "${esc(pick(REPLIES))}"</span>`; sfx.click(); pcKill = setTimeout(kill, 1300); };
    dis.onclick = () => { sfx.click(); kill(); };
    pcKill = setTimeout(kill, 9000);
    if (/restart/.test(msg0)) { fanBoost = 1.6; setTimeout(() => say('IT pushed a fan update. The fan is now 60% faster.'), 900); }
    return;
  }
  const [who, role, msg] = m, el = document.createElement('div'); el.className = 'toast';
  const col = COLORS[who.length % COLORS.length], ini = who.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  el.innerHTML = `<div class="top">Teamzz · ${esc(role)}<span>now</span></div><div class="body"><div class="av" style="background:${col}">${esc(ini)}</div><div><b>${esc(who)}</b><p>${esc(msg)}</p>${dndBreak ? '<p style="font-size:12px;color:#6b6f78">Delivered despite Do Not Disturb. Gary has admin rights.</p>' : ''}</div></div><div class="acts"><button type="button">Reply</button><button type="button">Dismiss</button></div>`;
  const box = $('#toasts'); box.prepend(el); while (box.children.length > 2) box.lastChild.remove();
  sfx.knock(); unread++; drawScreen(who, msg);
  const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); };
  const [rep, dis] = el.querySelectorAll('button');
  rep.onclick = () => { el.querySelector('.acts').innerHTML = `<span style="font-size:13px;color:#6b6f78;padding:6px 0">You: "${pick(REPLIES)}"</span>`; sfx.click(); setTimeout(kill, 1300); };
  dis.onclick = () => { sfx.click(); kill(); };
  setTimeout(() => el.isConnected && kill(), 8000);
  if (/restart/.test(msg)) { fanBoost = 1.6; setTimeout(() => say('IT pushed a fan update. The fan is now 60% faster.'), 900); }
}
const togTxt = (q, on) => { $(q).setAttribute('aria-pressed', on); $(q + ' em').textContent = on ? 'ON' : 'OFF'; };
$('#dndBtn').onclick = () => { dnd = !dnd; togTxt('#dndBtn', dnd); sfx.click(); if (dnd) say('Do Not Disturb is on. Mostly.'); };
togTxt('#sndBtn', soundOn);
$('#sndBtn').onclick = () => { soundOn = !soundOn; store.set('snd', soundOn); togTxt('#sndBtn', soundOn); sfx.click(); };

/* CRT screen */
const SG = T.screen.userData.g;
function drawScreen(who, msg) {
  const g = SG; g.fillStyle = '#1b2540'; g.fillRect(0, 0, 64, 48);
  if (who) { g.fillStyle = '#6466d8'; g.fillRect(0, 0, 64, 8); g.fillStyle = '#fff'; g.font = 'bold 6px monospace'; g.fillText('TEAMZZ', 2, 6); g.fillStyle = '#e9e9f5'; g.fillRect(4, 13, 56, 22); g.fillStyle = '#222'; g.font = '6px monospace'; g.fillText(who.slice(0, 10), 6, 21); g.fillText(msg.slice(0, 10) + '..', 6, 30); g.fillStyle = '#e4483f'; g.fillRect(50, 38, 10, 7); g.fillStyle = '#fff'; g.fillText(String(Math.min(unread, 99)), 51, 44); }
  T.screen.needsUpdate = true; scrMode = who ? 4 : 0;
}
let scrMode = 0, scrX = 6, scrY = 10, scrVX = 14, scrVY = 9;
function screensaver(dt) {
  if (scrMode > 0) { scrMode -= dt; return; }
  const g = SG; g.fillStyle = '#0b1020'; g.fillRect(0, 0, 64, 48);
  scrX += scrVX * dt; scrY += scrVY * dt; if (scrX < 1 || scrX > 33) scrVX *= -1; if (scrY < 7 || scrY > 46) scrVY *= -1;
  g.fillStyle = '#f2b630'; g.font = 'bold 7px monospace'; g.fillText('HIRE ME', scrX, scrY); T.screen.needsUpdate = true;
}

/* ---------------- report ---------------- */
function report() {
  clearLitter();
  state = 'report'; cur = null; renderBrief(); document.body.classList.add('splash'); setTimeout(resize, 0); clearToasts(); $('#clock').hidden = true; $('#hud').hidden = true; $('#menuBtn').hidden = true; $('#briefBtn').hidden = true; $('#pcscreen').hidden = true; $('#windtag').style.display = 'none'; clearTimeout(chatTimer);
  const y = results.filter(r => r.pile === 'file'), n = results.filter(r => r.pile === 'bin'), l = results.filter(r => r.pile === 'floor');
  const acc = results.length ? Math.round(results.filter(r => r.pile === r.call).length / results.length * 100) : 0;
  $('#rTitle').textContent = acc === 100 ? 'TALENT WHISPERER' : acc >= 75 ? 'HIRING LEGEND' : acc >= 50 ? 'SOLID RECRUITER' : acc >= 25 ? 'GARY-LEVEL HIRING' : 'THE FAN WON';
  $('#rTag').textContent = `${roleName}. Time to hire: ${Math.max(1, Math.round((performance.now() - t0) / 60000))} min (industry average: 44 days).`;
  $('#rStats').innerHTML = [[score, 'SCORE'], [acc + '%', 'ACCURACY'], [y.length, 'SHORTLIST'], [n.length + l.length, 'REJECT / LOST']].map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('');
  const lab = { file: ['SHORTLIST', 'y'], bin: ['REJECT', 'n'], floor: ['FLOOR', 'l'] };
  $('#rows').innerHTML = results.map(r => `<tr><td>${esc(r.name)}</td><td><span class="pill ${lab[r.pile][1]}">${lab[r.pile][0]}</span></td><td>${r.call === r.pile ? 'As intended' : r.pile === 'floor' ? 'Missed' : 'Physics decided'}</td></tr>`).join('');
  $('#copyMsg').textContent = ''; $('#report').hidden = false;
}
let t0 = performance.now();
$('#copyBtn').onclick = async () => {
  const y = results.filter(r => r.pile === 'file').map(r => '- ' + r.name);
  const txt = `Shortlist for ${roleName} (via ResumeToss)\n` + (y.length ? y.join('\n') : '(empty. The fan won.)');
  try { await navigator.clipboard.writeText(txt); $('#copyMsg').textContent = 'Copied. Paste it somewhere Gary will see it.'; } catch { $('#copyMsg').textContent = 'Clipboard blocked by the browser. Here it is: ' + txt.replace(/\n/g, ' '); }
};
$('#againBtn').onclick = () => { $('#report').hidden = true; $('#title').hidden = false; clearLitter(); document.body.classList.add('splash'); setTimeout(resize, 0); state = 'title'; cur = null; renderBrief(); menuSel($('#title .pmenu'), 0, true); layout(); setWind(0); };

/* ---------------- easter eggs ---------------- */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let kseq = [], typed = '';
function confetti() {
  const svg = $('#aim'), W = stage.clientWidth, Hh = stage.clientHeight; let s = '';
  for (let i = 0; i < 90; i++) { const x = Math.random() * W, c = pick(['#f2b630', '#e4483f', '#6466d8', '#2f9e5b', '#fff']); s += `<rect x="${x}" y="-20" width="8" height="8" fill="${c}"><animate attributeName="y" from="-20" to="${Hh + 20}" dur="${1.4 + Math.random() * 1.6}s" begin="${Math.random() * .6}s" fill="freeze"/></rect>`; }
  svg.innerHTML = s; setTimeout(() => { if (state !== 'aim') svg.innerHTML = ''; }, 3600);
}
addEventListener('keydown', e => {
  kseq.push(e.key); kseq = kseq.slice(-10);
  if (kseq.join() === KONAMI.join()) { gold = !gold; banner(gold ? 'UNLIMITED HEADCOUNT' : 'BUDGET CUTS', gold ? 'Golden paper unlocked. Finance has been notified.' : 'Back to recycled paper.', 'good'); confetti(); }
  if (e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-12); if (typed.endsWith('hireme')) { confetti(); say('Nice try. Please apply through the portal like everyone else.'); } if (typed.endsWith('coffee')) say('Coffee break denied. You have 3 syncs.'); if (typed.endsWith('gary') && state !== 'title') toast(['Gary', 'Hiring Manager', 'You rang? Also, any update?']); if (typed.endsWith('raise')) say('Your request has been forwarded to a bin.'); }
  if (state === 'review') { if (e.key === 'ArrowRight' || e.key === 's') decide(true); if (e.key === 'ArrowLeft' || e.key === 'x') decide(false); }
  else if (state === 'aim') {
    const k = { ArrowLeft: [-.012, 0], ArrowRight: [.012, 0], ArrowUp: [0, .025], ArrowDown: [0, -.025] }[e.key];
    if (k) { e.preventDefault(); coachOff(); if (!aiming) { aiming = true; power = power || .45; } aimYaw = clamp(aimYaw + k[0], -.7, .7); power = clamp(power + k[1], 0, 1); drawAim(); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!aiming) { aiming = true; power = .45; drawAim(); } else throwIt(); }
  }
});
// slow review nag
setInterval(() => { if (state === 'review' && performance.now() - reviewStart > 25000) { reviewStart = performance.now(); toast(['Gary', 'Hiring Manager', 'Still reading that one? It is one page. Mostly.']); } }, 3000);

/* ---------------- devlog showcase (export only, #devlog) ---------------- */
const SHOW = { on: false };
const bgScene = new THREE.Scene(), showScene = new THREE.Scene(), showCam = new THREE.PerspectiveCamera(28, 1, .05, 60);
const shadowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;void main(){float d=length(vUv-.5)*2.;gl_FragColor=vec4(0.,0.,0.,smoothstep(1.,.2,d)*.45);}' });
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat); blob.rotation.x = -PI / 2; showScene.add(blob);
const showObjs = {};
/* Blender-style solid viewport: gradient bg, grid + axes, grey studio shading, wire overlay */
const vpBg = new THREE.Scene(); vpBg.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.999,1.);}', fragmentShader: 'varying vec2 vUv;void main(){vec3 a=vec3(.157),b=vec3(.24);gl_FragColor=vec4(mix(a,b,smoothstep(0.,1.,vUv.y)),1.);}' })));
const vpGrid = new THREE.Group();
{ const g = new THREE.GridHelper(8, 80, 0x484848, 0x484848); g.material.transparent = true; g.material.opacity = .45; vpGrid.add(g);
  const g2 = new THREE.GridHelper(8, 8, 0x5a5a5a, 0x5a5a5a); g2.position.y = .0005; vpGrid.add(g2);
  const ax = (col, x2, z2) => { const ge = new THREE.BufferGeometry().setFromPoints([new V3(-x2, .001, -z2), new V3(x2, .001, z2)]); return new THREE.Line(ge, new THREE.LineBasicMaterial({ color: col })); };
  vpGrid.add(ax(0xb0393e, 4, 0), ax(0x6a9a23, 0, 4)); }
const vpSolid = new THREE.MeshStandardMaterial({ color: 0xbdbdbd, roughness: .55, metalness: 0, flatShading: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const vpWire = new THREE.MeshBasicMaterial({ color: 0x111111, wireframe: true, transparent: true, opacity: .6 });
const vpLights = [new THREE.HemisphereLight(0xffffff, 0x2a2a30, 1.05), new THREE.DirectionalLight(0xffffff, 2.2), new THREE.DirectionalLight(0xc8d4ff, .7)];
vpLights[1].position.set(2, 4, 3); vpLights[2].position.set(-3, 1, -2);
const vpDot = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), new THREE.MeshBasicMaterial({ color: 0xff9a1f, depthTest: false }));
function tris(o) { let n = 0; o.traverse(m => { if (m.geometry) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return Math.round(n); }
const show = {
  async setup(bgUrl) {
    SHOW.on = true; document.body.classList.add('devlog'); G.uFog.value.set(80, 120); resize();
    const t = await new THREE.TextureLoader().loadAsync(bgUrl); t.colorSpace = THREE.NoColorSpace;
    bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { t: { value: t } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.999,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 vUv;void main(){gl_FragColor=texture2D(t,vUv);}' })));
    const res = goodResume(GOOD[0]);
    const mk = (fn) => { const p = new Paper(resumeTex(res), false); scene.remove(p.g); fn(p); return p; };
    const ball = mk(p => p.crumple(1)), plane = mk(p => p.fold(1)), foldSeq = mk(p => p.fold(0)), crumpSeq = mk(p => p.crumple(0));
    Object.assign(showObjs, {
      bin: { o: bin, name: 'Wire bin', note: 'The other pipeline' }, cab: { o: cab, name: 'Filing cabinet', note: 'Where shortlists go to wait' },
      fan: { o: fan, name: 'Box fan', note: 'Antagonist. Spins with the wind value' }, pc: { o: deskPC, name: 'Desk PC', note: '' }, crt: { o: crt, name: 'Back-desk CRT', note: 'Runs the chat app and a HIRE ME screensaver' },
      plant: { o: plant, name: 'Desk plant', note: 'Crossed alpha cards, PS1 style' }, chair: { o: chair, name: 'Office chair', note: 'Belonged to someone who took another offer' },
      mug: { o: mug, name: 'Mug', note: "World's okayest recruiter" }, clock: { o: clock, name: 'Wall clock', note: 'Always 4:59' },
      cooler: { o: cooler, name: 'Water cooler', note: 'The real chat app' }, copier: { o: copier, name: 'Photocopier', note: 'Jammed, spiritually' },
      ball: { o: ball.g, name: 'Crumpled resume', note: 'Procedural crumple, 713 verts' }, plane: { o: plane.g, name: 'Paper plane', note: 'Folded live: 8 rigid folds' },
      fold: { o: foldSeq.g, p: foldSeq, name: 'Fold sequence', note: 'Shortlisted: corners, edges, keel, wings' }, crumple: { o: crumpSeq.g, p: crumpSeq, name: 'Crumple sequence', note: 'Rejected: curl, wrinkle, ball' }
    });
    for (const k in showObjs) { const s = showObjs[k]; s.home = { parent: s.o.parent, pos: s.o.position.clone(), rot: s.o.rotation.clone() }; }
    return Object.keys(showObjs);
  },
  frame(key, t, mode, a) {
    if (SHOW.ring) showScene.remove(SHOW.ring);
    const s = showObjs[key]; const o = s.o;
    for (const k in showObjs) if (showObjs[k].o !== o && showObjs[k].o.parent === showScene) showScene.remove(showObjs[k].o);
    if (o.parent !== showScene) showScene.add(o);
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0);
    if (key === 'clock') o.rotation.set(PI / 2, 0, 0);
    if (s.p) { const k = clamp((a == null ? t : a) / .7, 0, 1); key === 'fold' ? s.p.fold(ease(k)) : s.p.crumple(ease(k)); }
    o.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new V3()), sz = box.getSize(new V3()), r = Math.max(sz.x, sz.y, sz.z) * .5 + .02;
    const piv = new THREE.Group(); // rotate around own centre
    o.position.set(-c.x, -box.min.y, -c.z);
    const wrap = s.wrap || (s.wrap = new THREE.Group()); if (o.parent !== wrap) { wrap.add(o); } if (wrap.parent !== showScene) showScene.add(wrap);
    for (const k in showObjs) if (showObjs[k].wrap && showObjs[k].wrap !== wrap) showScene.remove(showObjs[k].wrap);
    wrap.rotation.set(0, t * PI * 2 + .6, 0);
    if (key === 'fan') blades.rotation.z -= .35;
    if (key === 'crt') screensaver(1 / 30);
    if (key === 'pc') drawPC(3);
    blob.scale.set(Math.max(sz.x, sz.z) * 1.5, Math.max(sz.x, sz.z) * 1.5, 1); blob.position.y = .002;
    const h = sz.y, d = r / Math.sin(showCam.fov * PI / 360) * 1.55;
    showCam.position.set(0, h * .5 + d * .32, d); showCam.lookAt(0, h * .36, 0); G.uCam.value = showCam.position;
    if (mode === 'viewport') {
      blob.visible = false; showScene.add(vpGrid, vpDot, ...vpLights);
      vpGrid.scale.setScalar(Math.max(.25, r * 1.2)); vpDot.scale.setScalar(d * .006); vpDot.position.set(0, .001, 0);
      renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(vpBg, postCam); renderer.autoClear = false;
      // selection outline: inflated back faces in Blender orange
      vpDot.visible = false; vpGrid.visible = true; showScene.overrideMaterial = null; renderer.clearDepth();
      const hideObj = (v) => o.visible = v;
      hideObj(false); renderer.render(showScene, showCam); hideObj(true); vpGrid.visible = false;
      showScene.overrideMaterial = vpSolid; renderer.render(showScene, showCam);
      showScene.overrideMaterial = vpWire; renderer.render(showScene, showCam);
      showScene.overrideMaterial = null; showScene.remove(vpGrid, ...vpLights);
      vpDot.visible = true; o.visible = false; renderer.render(showScene, showCam); o.visible = true; showScene.remove(vpDot);
      renderer.autoClear = true; blob.visible = true;
      return { name: s.name, note: s.note, tris: tris(o) };
    }
    renderer.setRenderTarget(rt); renderer.autoClear = true; renderer.render(bgScene, postCam); renderer.autoClear = false; renderer.clearDepth(); renderer.render(showScene, showCam); renderer.autoClear = true;
    renderer.setRenderTarget(null); renderer.render(post, postCam);
    return { name: s.name, note: s.note, tris: tris(o) };
  },
  // every prop on one turntable ring: used for the single 15 s roundup video
  all(t, mode) {
    const keys = ['copier', 'cooler', 'cab', 'chair', 'fan', 'crt', 'pc', 'bin', 'plant', 'clock', 'mug', 'plane', 'ball'], R = 2.05;
    for (const k in showObjs) if (showObjs[k].wrap) showScene.remove(showObjs[k].wrap);
    if (!SHOW.ring) {
      const ring = SHOW.ring = new THREE.Group();
      keys.forEach((k, i) => {
        const o = showObjs[k].o, holder = new THREE.Group(); holder.add(o);
        o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); if (k === 'clock') o.rotation.set(PI / 2, 0, 0); o.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new V3()), sz = box.getSize(new V3()), m = Math.max(sz.x, sz.y, sz.z);
        o.position.set(-c.x, -box.min.y, -c.z); holder.scale.setScalar((.5 + .5 * Math.min(m, 1.1)) / m); // lift the small props so they read
        const ang = i / keys.length * PI * 2; holder.position.set(Math.sin(ang) * R, 0, Math.cos(ang) * R); holder.rotation.y = ang;
        ring.add(holder);
      });
    }
    const ring = SHOW.ring; if (ring.parent !== showScene) showScene.add(ring);
    ring.rotation.y = -t * PI * 2;
    blades.rotation.z -= .35; screensaver(1 / 30); drawPC(3);
    const fov0 = showCam.fov; showCam.fov = 34; showCam.updateProjectionMatrix();
    const d = 9.6, el = .38; showCam.position.set(0, .3 + d * Math.sin(el), d * Math.cos(el)); showCam.lookAt(0, .15, 0); G.uCam.value = showCam.position;
    if (mode === 'viewport') {
      blob.visible = false; showScene.add(vpGrid, vpDot, ...vpLights);
      vpGrid.scale.setScalar(1); vpDot.scale.setScalar(.05); if (!SHOW.grid2) { SHOW.grid2 = new THREE.Group(); const g = new THREE.GridHelper(14, 56, 0x4a4a4a, 0x4a4a4a); SHOW.grid2.add(g); const g2 = new THREE.GridHelper(14, 7, 0x5c5c5c, 0x5c5c5c); g2.position.y = .002; SHOW.grid2.add(g2); for (const [c, x, z] of [[0xb0393e, 7, 0], [0x6a9a23, 0, 7]]) SHOW.grid2.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(-x, .004, -z), new V3(x, .004, z)]), new THREE.LineBasicMaterial({ color: c }))); } showScene.remove(vpGrid); showScene.add(SHOW.grid2); vpDot.position.set(0, .001, 0);
      renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(vpBg, postCam); renderer.autoClear = false; renderer.clearDepth();
      vpDot.visible = false; ring.visible = false; renderer.render(showScene, showCam); ring.visible = true; SHOW.grid2.visible = false;
      showScene.overrideMaterial = vpSolid; renderer.render(showScene, showCam);
      showScene.overrideMaterial = vpWire; renderer.render(showScene, showCam);
      showScene.overrideMaterial = null; showScene.remove(SHOW.grid2, ...vpLights); vpGrid.visible = true; SHOW.grid2.visible = true;
      vpDot.visible = true; ring.visible = false; renderer.render(showScene, showCam); ring.visible = true; showScene.remove(vpDot);
      renderer.autoClear = true; blob.visible = true;
    } else {
      // PS1 pass at a slightly higher internal resolution so the far props stay legible
      const big = SHOW.rtBig || (SHOW.rtBig = new THREE.WebGLRenderTarget(420, 420, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
      const t0 = postMat.uniforms.tD.value, u0 = postMat.uniforms.uLow.value.clone(), r0 = G.uRes.value.clone();
      postMat.uniforms.tD.value = big.texture; postMat.uniforms.uLow.value.set(420, 420); G.uRes.value.set(300, 300);
      blob.scale.set(R * 2.9, R * 2.9, 1); blob.position.y = .002;
      renderer.setRenderTarget(big); renderer.autoClear = true; renderer.render(bgScene, postCam); renderer.autoClear = false; renderer.clearDepth(); renderer.render(showScene, showCam); renderer.autoClear = true;
      renderer.setRenderTarget(null); renderer.render(post, postCam);
      postMat.uniforms.tD.value = t0; postMat.uniforms.uLow.value.copy(u0); G.uRes.value.copy(r0);
    }
    showCam.fov = fov0; showCam.updateProjectionMatrix();
    return { name: 'Prop roundup', count: keys.length };
  }
};

/* ---------------- loop ---------------- */
const clockT = new THREE.Clock(); let flick = 0, binT = 0;
function frame() {
  if (SHOW.on) return;
  const dt = Math.min(clockT.getDelta(), .05), now = performance.now() / 1000;
  blades.rotation.z -= dt * (state === 'title' ? 6 : 4 + Math.abs(wind) * 4 * fanBoost) * (wind >= 0 ? 1 : 1);
  fanBody.rotation.y = Math.sin(now * .6) * .05;
  screensaver(dt); windFx(dt);
  flick -= dt; if (flick < 0) { flick = 4 + Math.random() * 9; const l = pick(lights); const u = l.material.uniforms.uEm.value; u.setHex(0x111111); setTimeout(() => u.setHex(0x6a6658), 90); setTimeout(() => u.setHex(0x111111), 160); setTimeout(() => u.setHex(0x6a6658), 230); }
  if (state === 'title' || state === 'report') {
    cam.position.set(Math.sin(now * .15) * .25, 1.32 + Math.sin(now * .2) * .03, 1.0);
  } else { camBase.y = cam.aspect < .8 ? 1.42 : 1.28; cam.position.lerp(camBase, .08); }
  const D = DIFF[diff].D; if (cam.aspect < .8) cam.lookAt(0.1, .2, -D * .9); else cam.lookAt(0.1, .34, -Math.min(D, 3.6) * .62); // keep the paper on screen even when the room is long
  if (state === 'fold' && paper && phaseT < 0) {
    phaseT = Math.min(0, phaseT + dt / .42); const k = ease(phaseT + 1);
    paper.g.position.lerpVectors(drop.p0, drop.p1, k); paper.g.position.y += Math.sin(k * PI) * .04; paper.g.quaternion.slerpQuaternions(drop.q0, drop.q1, k);
  } else if (state === 'fold' && paper) {
    phaseT += dt / (decision === 'file' ? 1.25 : .85);
    if (decision === 'file') { paper.fold(Math.min(phaseT, 1)); paper.g.position.y = .77 + Math.sin(clamp(phaseT, 0, 1) * PI) * .06 + clamp(phaseT, 0, 1) * .06; }
    else { paper.crumple(Math.min(phaseT, 1)); paper.g.position.y = .77 + ease(clamp(phaseT, 0, 1)) * .063 + Math.sin(clamp(phaseT, 0, 1) * PI) * .05; paper.g.rotation.y = phaseT * 2; }
    if (phaseT >= 1) enterAim();
  }
  if (state === 'aim' && paper) { paper.g.position.y += Math.sin(now * 3) * .0003; if (decision === 'bin') paper.g.rotation.y += dt * .3; }
  if (state === 'flight') updateFly(dt);
  if ($('#windtag').style.display !== 'none') { const p = toScreen(fan.position.clone().add(new V3(0, .75, 0))); const t = $('#windtag'); t.style.left = clamp(p.x, 40, stage.clientWidth - 40) + 'px'; t.style.top = p.y + 'px'; }
  if (!$('#tmark').hidden) { const tp = tgt[decision]; const p = toScreen(new V3(tp.x, tp.y + (decision === 'file' ? .28 : .3) + Math.sin(now * 4) * .025, tp.z)); const t = $('#tmark'); t.style.left = p.x + 'px'; t.style.top = p.y + 'px'; }
  if (!$('#coach').hidden && paper) { const p = toScreen(paper.g.position); const c = $('#coach'); c.style.left = p.x + 'px'; c.style.top = p.y + 'px'; }
  if (state === 'aim' && aiming) drawAim();
  if (DIFF[diff].binMove && state !== 'title' && state !== 'paused') { binT += dt; bin.position.x = -.4 + Math.sin(binT * .55) * DIFF[diff].binMove; tgt.bin.x = bin.position.x; }
  if (state === 'review' && reviewLeft > 0) { reviewLeft -= dt; tickClock(); if (reviewLeft <= 0) { reviewLeft = 0; say(pick(TIMEOUT)); decide(false); } }
  placePC();
  renderer.setRenderTarget(rt); renderer.render(scene, cam);
  renderer.setRenderTarget(null); renderer.render(post, postCam);
  requestAnimationFrame(frame);
}
resize(); setDiff(diff); layout(); setWind(2.4); hud(); renderBrief(); drawScreen();
requestAnimationFrame(frame);
window.__rt = { show, toast, deskPC, pcCorners, skip() { idx++; if (idx < stack.length) { cur = stack[idx]; showCard(); } }, bestPower() { const ball = decision === 'bin'; const s = paper.g.position, tp = tgt[decision]; const want = Math.hypot(tp.x - s.x, tp.z - s.z); let best = 0, be = 1e9; for (let p = .05; p <= 1; p += .005) { const pts = predict(ball, Math.atan2(tp.x - s.x, -(tp.z - s.z)), p); const L = pts[pts.length - 1]; const d = Math.abs(Math.hypot(L.x - s.x, L.z - s.z) - want); if (d < be) { be = d; best = p; } } return best; },
  dirToTarget() { const a = toScreen(paper.g.position), b = toScreen(tgt[decision]); const l = Math.hypot(b.x - a.x, b.y - a.y); return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; }, get state() { return state; }, fly, tgt, decide, throwIt, setYaw: y => aimYaw = y, get wind() { return wind; }, setWind, cam, paperPos: () => paper && paper.g.position, setPower: p => { power = p; aiming = true; }, get power() { return power; }, bestLen() { return this.bestPower() * POWER_PX(); }, get diff() { return diff; }, setDiff, bin, predictLand: (yaw, p) => { const pts = predict(decision === 'bin', yaw, p); return pts[pts.length - 1]; } };
}
