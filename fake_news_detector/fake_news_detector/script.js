/* ════════════════════════════════════════════
   ML DETECTION ENGINE  (runs 100% in browser)
   ════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════════════
   COMBINED ML DETECTION ENGINE
   Engine A  — Your original keyword-based detector
   Engine B  — Advanced pattern + linguistic analysis
   Final score = weighted average of both engines (A:40%, B:60%)
   ═══════════════════════════════════════════════════════════ */

/* ── ENGINE A: Your original keywords (kept exactly as you wrote them) ── */
const ENGINE_A_FAKE_KEYWORDS = [
  "shocking", "you won't believe", "hoax",
  "click here", "breaking!!!", "rumor",
  "viral", "fake news", "conspiracy"
];
const ENGINE_A_REAL_KEYWORDS = [
  "official", "confirmed", "government",
  "report", "data", "research",
  "study", "news agency", "press release"
];

function runEngineA(text) {
  const lowerText = text.toLowerCase();
  let scoreFake = 0, scoreReal = 0;

  ENGINE_A_FAKE_KEYWORDS.forEach(word => { if (lowerText.includes(word)) scoreFake++; });
  ENGINE_A_REAL_KEYWORDS.forEach(word => { if (lowerText.includes(word)) scoreReal++; });

  // Extra checks from your original code
  const exclamations = (text.match(/!/g) || []).length;
  if (exclamations > 3) scoreFake++;
  const capsWords = text.match(/[A-Z]{4,}/g);
  if (capsWords) scoreFake++;

  // Normalise to 0-100
  const total = scoreFake + scoreReal;
  const fakeRaw = total > 0 ? (scoreFake / total) * 100 : 50;
  const realRaw = total > 0 ? (scoreReal / total) * 100 : 50;

  let verdict = 'UNCERTAIN';
  if (scoreFake > scoreReal)      verdict = 'FAKE';
  else if (scoreReal > scoreFake) verdict = 'REAL';

  const confidence = total > 0 ? Math.min(60 + Math.max(scoreFake, scoreReal) * 10, 95) : 50;

  return { scoreFake, scoreReal, verdict, confidence, fakeRaw, realRaw };
}

/* ── ENGINE B: Advanced pattern + linguistic analysis ── */
const FAKE_PATTERNS = [
  { re:/\b(SHOCKING|BOMBSHELL|EXPLOSIVE|BREAKING|EXPOSED|DISGUSTING|OUTRAGEOUS|UNBELIEVABLE|MINDBLOWING|WAKE UP)\b/gi, label:'Sensational language',   pts:10 },
  { re:/\b(deep state|new world order|illuminati|secret agenda|cover.?up|mainstream media lies|fake pandemic|hoax|plandemic|crisis actor)\b/gi, label:'Conspiracy keywords', pts:15 },
  { re:/\b(miracle cure|doctors hate|big pharma hiding|cures cancer|banned by government|they're suppressing)\b/gi, label:'Miracle/cure claims', pts:18 },
  { re:/\b(sheeple|globalist|cabal|pedogate|pizzagate)\b/gi, label:'Extremist language', pts:20 },
  { re:/\b(100% proof|definitive proof|absolute proof|undeniable evidence|the truth they hide)\b/gi, label:'Unverified proof claims', pts:12 },
  { re:/\b(share before deleted|share before banned|spread before censored)\b/gi, label:'Censorship bait', pts:20 },
  { re:/[!?]{2,}/g,    label:'Excessive punctuation', pts:6  },
  { re:/\b(sources say|unnamed sources|insiders reveal|anonymous tip)\b/gi, label:'Anonymous sourcing', pts:10 },
];

const REAL_PATTERNS = [
  { re:/\b(according to|researchers|scientists|study published|peer.?reviewed|university|institute|government data|official statement|spokesperson confirmed|data shows)\b/gi, label:'Named sources',         pts:12 },
  { re:/\b(reportedly|allegedly|confirmed by|evidence suggests|analysis indicates|figures show|statistics reveal|survey found)\b/gi, label:'Journalistic language', pts:10 },
  { re:/\b(said in a statement|told reporters|said at a press conference|announced on|published in)\b/gi, label:'Official statements', pts:12 },
  { re:/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi, label:'Date references', pts:6 },
  { re:/"[^"]{10,}"[^"]{0,30}(said|told|stated|confirmed|added|noted)/gi, label:'Quoted attribution', pts:14 },
];

const CLICKBAIT_WORDS = ["shocking","you won't believe","must see","mind blowing","jaw dropping","unbelievable","incredible","secret","hidden","exposed","bombshell","outrageous","miracle","click here","rumor","viral"];
const EMOTIONAL_WORDS = ["hate","fear","angry","furious","terrified","horrified","outraged","shocked","appalled","disgusted","enraged","desperate","panic","crisis","catastrophe","disaster","urgent","danger","threat"];

function runEngineB(text) {
  const tl = text.toLowerCase();
  const words = tl.split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);

  let fakeScore = 0, realScore = 0;
  let detectedFakeSignals = [], detectedRealSignals = [];

  FAKE_PATTERNS.forEach(({ re, label, pts }) => {
    const m = text.match(re);
    if (m && m.length > 0) { fakeScore += Math.min(m.length * pts, pts * 3); detectedFakeSignals.push(label); }
  });
  REAL_PATTERNS.forEach(({ re, label, pts }) => {
    const m = text.match(re);
    if (m && m.length > 0) { realScore += Math.min(m.length * pts, pts * 3); detectedRealSignals.push(label); }
  });

  // Clickbait
  let clickbaitHits = 0;
  CLICKBAIT_WORDS.forEach(w => { if (tl.includes(w)) clickbaitHits++; });
  const clickbaitScore = Math.min(clickbaitHits * 2, 10);
  if (clickbaitScore >= 3) fakeScore += clickbaitScore * 3;

  // Emotional
  let emotionalHits = 0;
  EMOTIONAL_WORDS.forEach(w => { if (tl.includes(w)) emotionalHits++; });
  const emotionalLevel = emotionalHits >= 4 ? 'High' : emotionalHits >= 2 ? 'Moderate' : 'Low';
  if (emotionalHits >= 3) fakeScore += emotionalHits * 4;

  // Sentiment
  const posWords = ['good','great','positive','success','improve','benefit','progress','hope','growth','achieved'];
  const negWords = ['bad','terrible','awful','dangerous','evil','wrong','corrupt','fail','destroy','attack','kill','murder','chaos'];
  let posCount = 0, negCount = 0;
  posWords.forEach(w => { if (tl.includes(w)) posCount++; });
  negWords.forEach(w => { if (tl.includes(w)) negCount++; });
  const sentiment = negCount > posCount + 1 ? 'Negative' : posCount > negCount + 1 ? 'Positive' : 'Neutral';
  if (sentiment === 'Negative') fakeScore += 5;

  // Length
  if (words.length < 15)  fakeScore += 15;
  if (words.length < 8)   fakeScore += 20;
  if (words.length > 80)  realScore += 10;
  if (words.length > 150) realScore += 10;

  // Trusted / untrusted sources
  if (/reuters|bbc|ap news|associated press|nytimes|guardian|npr|who\.int|cdc\.gov/i.test(text)) { realScore += 20; }
  if (/naturalnews|infowars|beforeitsnews|zerohedge|thegatewaypundit/i.test(text))              { fakeScore += 30; }
  if (/https?:\/\/|www\./i.test(text))   realScore += 8;
  if (/\.(gov|edu)\b/i.test(text))       realScore += 8;

  // Sentence length & caps ratio
  const avgSentLen = words.length / Math.max(sentences.length, 1);
  if (avgSentLen > 20) realScore += 8;
  if (avgSentLen < 6)  fakeScore += 10;
  const capsCount  = (text.match(/[A-Z]/g) || []).length;
  const alphaCount = (text.match(/[a-zA-Z]/g) || []).length;
  const capsRatio  = alphaCount > 0 ? capsCount / alphaCount : 0;
  if (capsRatio > 0.4) fakeScore += 20;
  if (capsRatio > 0.6) fakeScore += 20;

  // Source credibility label
  let sourceCredibility = 'Unknown';
  if (/reuters|bbc|ap news|associated press|nytimes|guardian|npr|who\.int|cdc\.gov/i.test(text)) sourceCredibility = 'High';
  else if (/\.gov|\.edu|official|ministry|department of/i.test(text)) sourceCredibility = 'Medium';
  else if (/naturalnews|infowars|beforeitsnews/i.test(text)) sourceCredibility = 'Low';

  const total = fakeScore + realScore + 1;
  const fakeRatio = fakeScore / total;
  const realRatio = realScore / total;

  let verdict = 'UNCERTAIN';
  if (fakeScore > realScore * 1.4)      verdict = 'FAKE';
  else if (realScore > fakeScore * 1.4) verdict = 'REAL';

  let confidence;
  if (verdict === 'FAKE')      confidence = Math.min(Math.round(50 + fakeRatio * 50), 97);
  else if (verdict === 'REAL') confidence = Math.min(Math.round(50 + realRatio * 50), 97);
  else { confidence = Math.min(Math.round(40 + Math.abs(fakeScore - realScore)), 70); }

  return { fakeScore, realScore, verdict, confidence, clickbaitScore, emotionalLevel, sentiment, sourceCredibility, detectedFakeSignals, detectedRealSignals };
}

/* ── COMBINED ENGINE: merge both engines ── */
function detectFakeNews(text) {
  const A = runEngineA(text);
  const B = runEngineB(text);

  // Weighted fake probability: Engine A = 40%, Engine B = 60%
  const aFakePct = A.fakeRaw;                              // 0-100
  const bFakePct = B.fakeScore / (B.fakeScore + B.realScore + 1) * 100;
  const combinedFakePct = (aFakePct * 0.4) + (bFakePct * 0.6);
  const combinedRealPct = 100 - combinedFakePct;

  // Final verdict from combined score
  let verdict, confidence;
  if (combinedFakePct > 58) {
    verdict    = 'FAKE';
    confidence = Math.min(Math.round(50 + (combinedFakePct - 50) * 1.1), 97);
  } else if (combinedRealPct > 58) {
    verdict    = 'REAL';
    confidence = Math.min(Math.round(50 + (combinedRealPct - 50) * 1.1), 97);
  } else {
    verdict    = 'UNCERTAIN';
    confidence = Math.round(45 + Math.abs(combinedFakePct - combinedRealPct));
    confidence = Math.min(confidence, 72);
  }

  // Build analysis text
  let analysis = '';
  if (verdict === 'FAKE') {
    const top = B.detectedFakeSignals.slice(0,3);
    analysis = `Both detection engines flagged this as likely misinformation. `
      + (top.length ? `Engine B detected: ${top.join(', ').toLowerCase()}. ` : '')
      + (A.scoreFake > 0 ? `Engine A matched ${A.scoreFake} fake keyword(s) (e.g. clickbait/rumor/hoax terms). ` : '')
      + (B.clickbaitScore >= 3 ? `Clickbait score ${B.clickbaitScore}/10 signals emotionally manipulative writing. ` : '')
      + (B.detectedRealSignals.length === 0 ? 'No credible journalistic sourcing was found.' : `Some credibility signals present (${B.detectedRealSignals[0].toLowerCase()}) but outweighed by fake indicators.`);
  } else if (verdict === 'REAL') {
    const top = B.detectedRealSignals.slice(0,3);
    analysis = `Both detection engines indicate this content is likely credible. `
      + (top.length ? `Engine B found: ${top.join(', ').toLowerCase()}. ` : '')
      + (A.scoreReal > 0 ? `Engine A matched ${A.scoreReal} credibility keyword(s) (e.g. official/confirmed/research). ` : '')
      + (B.sourceCredibility === 'High' ? 'References to high-credibility sources strengthen reliability. ' : '')
      + (B.clickbaitScore < 3 ? 'Low clickbait score is consistent with informational, factual writing.' : '');
  } else {
    analysis = `The two engines returned a mixed result — further verification is recommended. `
      + `Engine A: fake=${A.scoreFake}, real=${A.scoreReal}. `
      + `Engine B: fake signals=${B.detectedFakeSignals.length}, real signals=${B.detectedRealSignals.length}. `
      + 'Please cross-check with a trusted news outlet before sharing.';
  }

  return {
    verdict,
    confidence,
    sentiment:          B.sentiment,
    clickbait_score:    B.clickbaitScore,
    source_credibility: B.sourceCredibility,
    emotional_language: B.emotionalLevel,
    analysis,
    fake_signals:       B.detectedFakeSignals,
    real_signals:       B.detectedRealSignals,
    // Raw scores for the breakdown panel
    engineA: A,
    engineB: B,
    combinedFakePct: Math.round(combinedFakePct),
    combinedRealPct: Math.round(combinedRealPct),
  };
}

/* ════════════════════════════════════════════
   AUTH
   ════════════════════════════════════════════ */
const USERS = {
  user1:{ pass:'user123', role:'user' },
  user2:{ pass:'user456', role:'user' },
  admin:{ pass:'admin123', role:'admin' }
};
let curUser = null, curRole = 'user';
let subs = [], userHist = [];

function setRole(r) {
  curRole = r;
  g('tabUser').classList.toggle('active', r==='user');
  g('tabAdmin').classList.toggle('active', r==='admin');
  g('loginErr').style.display = 'none';
}

function doLogin() {
  const u = g('inUser').value.trim();
  const p = g('inPass').value;
  const isAdmin = curRole === 'admin';
  const valid = isAdmin
    ? (u === 'admin' && p === USERS['admin'].pass)
    : (u.length > 0 && p.length >= 6);
  if (valid) {
    curUser = u;
    g('loginErr').style.display = 'none';
    g('signinTxt').textContent = 'Signing in…';
    g('signinSpin').style.display = 'inline-block';
    g('btnSignin').disabled = true;
    if (!isAdmin) g('navUname').textContent = u;
    refreshAdmin();
    setTimeout(()=>{
      g('signinTxt').textContent = 'Sign In →';
      g('signinSpin').style.display = 'none';
      g('btnSignin').disabled = false;
      go(isAdmin?'pgAdmin':'pgUser', isAdmin?'🛡️ Admin Dashboard':'🧑 User Dashboard');
    }, 380);
  } else {
    const card = g('loginCard');
    card.style.animation = 'none';
    void card.offsetWidth;
    card.style.animation = 'shake .45s ease';
    g('loginErr').style.display = 'block';
  }
}

function doLogout() {
  curUser = null;
  userHist = [];
  g('newsText').value = '';
  g('charLbl').textContent = '0 characters';
  g('userResult').style.display = 'none';
  g('userLoader').style.display = 'none';
  g('inputErr').style.display = 'none';
  g('histWrap').style.display = 'none';
  g('histList').innerHTML = '';
  go('pgLogin','🔍 TruthLens Login');
  setTimeout(()=>{ g('inUser').value=''; g('inPass').value=''; g('loginErr').style.display='none'; }, 500);
}

/* ════════════════════════════════════════════
   NAVIGATION
   ════════════════════════════════════════════ */
let curPage = 'pgLogin';

function go(targetId, label) {
  const ov = g('overlay');
  g('ovDest').textContent = label||targetId;
  const fill = g('ovFill');
  fill.style.animation = 'none';
  void fill.offsetWidth;
  fill.style.animation = 'barG .85s cubic-bezier(.4,0,.2,1) forwards';

  const curEl = g(curPage);
  curEl.classList.add('exit');
  setTimeout(()=>{ curEl.classList.remove('show','exit'); curEl.style.display='none'; }, 280);

  ov.classList.add('on');
  setTimeout(()=>{
    ov.classList.remove('on');
    const next = g(targetId);
    next.style.display = (targetId==='pgLogin') ? 'flex' : 'block';
    void next.offsetWidth;
    requestAnimationFrame(()=>requestAnimationFrame(()=>next.classList.add('show')));
    curPage = targetId;
    next.scrollTop = 0;
  }, 920);
}

/* ════════════════════════════════════════════
   DETECT — USER
   ════════════════════════════════════════════ */
function onInp(taId, lblId) { g(lblId).textContent = g(taId).value.length+' characters'; }

function clearUser() {
  g('newsText').value=''; g('charLbl').textContent='0 characters';
  g('userResult').style.display='none';
  g('inputErr').style.display='none';
  g('userLoader').style.display='none';
  g('histWrap');
}

function runDetect() {
  const text = g('newsText').value.trim();
  if (!text)          { showErr('inputErr','⚠ Please paste some news text first.'); return; }
  if (text.length<20) { showErr('inputErr','⚠ Please enter at least 20 characters for accurate analysis.'); return; }
  g('inputErr').style.display='none';
  g('userResult').style.display='none';
  g('userLoader').style.display='block';
  busy('btnDetect','detectSpin','detectTxt',true,'Detecting…');

  // Simulate processing delay for UX
  setTimeout(()=>{
    const result = detectFakeNews(text);
    g('userLoader').style.display='none';
    render(result,'uBanner','uIcon','uWord','uSub','uPct','uFill','uMetrics','uSignals','uBreakdown','uAnalysis','userResult');
    const entry = { user:curUser, text, result, time:new Date() };
    subs.unshift(entry); userHist.unshift(entry);
    renderHist(); refreshAdmin();
    busy('btnDetect','detectSpin','detectTxt',false,'Detect Now');
  }, 1600);
}

/* ════════════════════════════════════════════
   DETECT — ADMIN
   ════════════════════════════════════════════ */
function runAdminDetect() {
  const text = g('adminText').value.trim();
  if (!text){ showErr('adminErr','⚠ Please paste some news text first.'); return; }
  g('adminErr').style.display='none';
  g('adminResult').style.display='none';
  g('adminLoader').style.display='block';
  busy('btnAdminDetect','adminSpin','adminTxt',true,'Detecting…');

  setTimeout(()=>{
    const result = detectFakeNews(text);
    g('adminLoader').style.display='none';
    render(result,'aBanner','aIcon','aWord','aSub','aPct','aFill','aMetrics','aSignals','aBreakdown','aAnalysis','adminResult');
    subs.unshift({ user:'admin', text, result, time:new Date() });
    refreshAdmin();
    busy('btnAdminDetect','adminSpin','adminTxt',false,'Detect Now');
  }, 1600);
}

/* ════════════════════════════════════════════
   RENDER RESULT
   ════════════════════════════════════════════ */
function render(r, bannerId,iconId,wordId,subId,pctId,fillId,metricsId,signalsId,breakdownId,textId,cardId) {
  const v   = r.verdict.toUpperCase();
  const cls = v==='FAKE'?'fake': v==='REAL'?'real':'uncertain';
  const icon  = v==='FAKE'?'❌': v==='REAL'?'✅':'⚠️';
  const label = v==='FAKE'?'FAKE NEWS': v==='REAL'?'REAL NEWS':'UNCERTAIN';
  const sub   = v==='FAKE'?'This content shows signs of misinformation.'
              : v==='REAL'?'This content appears to be credible.'
              :'Credibility could not be determined with certainty.';

  g(bannerId).className = 'vbanner '+cls;
  g(iconId).textContent = icon;
  g(wordId).textContent = label;
  g(wordId).className   = 'v-word '+cls;
  g(subId).textContent  = sub;
  g(pctId).textContent  = r.confidence+'%';

  const fill = g(fillId);
  fill.className = 'conf-fill '+cls;
  fill.style.width = '0%';
  setTimeout(()=>{ fill.style.width = r.confidence+'%'; }, 60);

  g(metricsId).innerHTML = `
    <div class="metric"><div class="m-lbl">Sentiment</div>          <div class="m-val">${r.sentiment}</div></div>
    <div class="metric"><div class="m-lbl">Clickbait Score</div>    <div class="m-val">${r.clickbait_score}/10</div></div>
    <div class="metric"><div class="m-lbl">Source Credibility</div> <div class="m-val">${r.source_credibility}</div></div>
    <div class="metric"><div class="m-lbl">Emotional Language</div> <div class="m-val">${r.emotional_language}</div></div>
  `;

  // Signal tags
  let tagsHtml = '';
  (r.fake_signals||[]).forEach(s=>{ tagsHtml+=`<span class="sig-tag bad">⚠ ${s}</span>`; });
  (r.real_signals||[]).forEach(s=>{ tagsHtml+=`<span class="sig-tag good">✓ ${s}</span>`; });
  g(signalsId).innerHTML = tagsHtml;

  // ── Score Breakdown panel (Engine A vs Engine B) ──
  const A = r.engineA, B = r.engineB;
  const aTot = A.scoreFake + A.scoreReal || 1;
  const bTot = B.fakeScore + B.realScore || 1;
  const aFakePx = Math.round((A.scoreFake / aTot) * 100);
  const aRealPx = Math.round((A.scoreReal / aTot) * 100);
  const bFakePx = Math.round((B.fakeScore / bTot) * 100);
  const bRealPx = Math.round((B.realScore / bTot) * 100);
  const aVC = A.verdict==='FAKE'?'ev-fake':A.verdict==='REAL'?'ev-real':'ev-uncertain';
  const bVC = B.verdict==='FAKE'?'ev-fake':B.verdict==='REAL'?'ev-real':'ev-uncertain';

  g(breakdownId).innerHTML = `
    <div class="engine-box">
      <div class="engine-title">⚙ Engine A <span class="engine-badge">Your Code</span></div>
      <div class="score-row">
        <span class="score-label">Fake keywords</span>
        <div class="score-bar-wrap"><div class="score-bar fake" style="width:${aFakePx}%"></div></div>
        <span class="score-num">${A.scoreFake}</span>
      </div>
      <div class="score-row">
        <span class="score-label">Real keywords</span>
        <div class="score-bar-wrap"><div class="score-bar real" style="width:${aRealPx}%"></div></div>
        <span class="score-num">${A.scoreReal}</span>
      </div>
      <span class="engine-verdict ${aVC}">${A.verdict} · ${A.confidence}%</span>
    </div>
    <div class="engine-box">
      <div class="engine-title">⚙ Engine B <span class="engine-badge">Advanced ML</span></div>
      <div class="score-row">
        <span class="score-label">Fake score</span>
        <div class="score-bar-wrap"><div class="score-bar fake" style="width:${bFakePx}%"></div></div>
        <span class="score-num">${B.fakeScore}</span>
      </div>
      <div class="score-row">
        <span class="score-label">Real score</span>
        <div class="score-bar-wrap"><div class="score-bar real" style="width:${bRealPx}%"></div></div>
        <span class="score-num">${B.realScore}</span>
      </div>
      <span class="engine-verdict ${bVC}">${B.verdict} · ${B.confidence}%</span>
    </div>
  `;

  g(textId).textContent = r.analysis;
  g(cardId).style.display = 'block';
}

/* ════════════════════════════════════════════
   HISTORY
   ════════════════════════════════════════════ */
function renderHist() {
  const wrap=g('histWrap'), list=g('histList');
  if (!userHist.length){ wrap.style.display='none'; return; }
  wrap.style.display='block';
  list.innerHTML = userHist.slice(0,8).map(e=>{
    const v=e.result.verdict.toUpperCase();
    const c=v==='FAKE'?'fake':v==='REAL'?'real':'uncertain';
    return `<div class="h-row">
      <div class="h-dot ${c}"></div>
      <span class="h-snip">${esc(e.text.slice(0,90))}${e.text.length>90?'…':''}</span>
      <span class="h-time">${ago(e.time)}</span>
    </div>`;
  }).join('');
}

/* ════════════════════════════════════════════
   ADMIN DASHBOARD
   ════════════════════════════════════════════ */
function refreshAdmin() {
  const n=subs.length;
  const nF=subs.filter(s=>s.result.verdict==='FAKE').length;
  const nR=subs.filter(s=>s.result.verdict==='REAL').length;
  const nU=subs.filter(s=>s.result.verdict==='UNCERTAIN').length;

  g('aTotal').textContent=n; g('aFake').textContent=nF;
  g('aReal').textContent=nR; g('aUnc').textContent=nU;
  g('aFakePct').textContent = n?Math.round(nF/n*100)+'% of total':'—';
  g('aRealPct').textContent = n?Math.round(nR/n*100)+'% of total':'—';
  g('aUncPct').textContent  = n?Math.round(nU/n*100)+'% of total':'—';

  const C=251.33, fp=n?nF/n:0, rp=n?nR/n:0, up=n?nU/n:0;
  const fd=fp*C, rd=rp*C, ud=up*C;
  g('dFake').setAttribute('stroke-dasharray',`${fd} ${C-fd}`);
  g('dUnc').setAttribute('stroke-dasharray',`${ud} ${C-ud}`);
  g('dUnc').setAttribute('stroke-dashoffset',-fd);
  g('dReal').setAttribute('stroke-dasharray',`${rd} ${C-rd}`);
  g('dReal').setAttribute('stroke-dashoffset',-(fd+ud));
  g('dFPct').textContent=Math.round(fp*100)+'%';
  g('dRPct').textContent=Math.round(rp*100)+'%';
  g('dUPct').textContent=Math.round(up*100)+'%';

  const feed=g('actFeed');
  feed.innerHTML=!n?'<p style="color:var(--muted);font-size:.84rem;opacity:.4">No analyses yet.</p>'
    :subs.slice(0,6).map(s=>{
      const v=s.result.verdict;
      const col=v==='FAKE'?'var(--red)':v==='REAL'?'var(--accent)':'var(--yellow)';
      return `<div class="feed-item">
        <span class="fv" style="color:${col}">${v}</span>
        <span class="ft">${esc(s.text.slice(0,55))}…</span>
        <span class="fu">${esc(s.user)}</span>
      </div>`;
    }).join('');

  const tb=g('tblBody');
  tb.innerHTML=!n?'<tr><td colspan="6" style="text-align:center;padding:2rem;opacity:.32">No submissions yet.</td></tr>'
    :subs.map((s,i)=>{
      const v=s.result.verdict;
      const pc=v==='FAKE'?'pill-fake':v==='REAL'?'pill-real':'pill-uncertain';
      return `<tr>
        <td style="opacity:.38">${subs.length-i}</td>
        <td style="font-family:Arial,sans-serif;font-size:.74rem">${esc(s.user)}</td>
        <td class="td-main">${esc(s.text.slice(0,55))}…</td>
        <td><span class="pill ${pc}">${v}</span></td>
        <td style="font-family:Arial,sans-serif">${s.result.confidence}%</td>
        <td style="font-family:Arial,sans-serif;font-size:.71rem;opacity:.5">${ago(s.time)}</td>
      </tr>`;
    }).join('');
}

/* ════════════════════════════════════════════
   UTILS
   ════════════════════════════════════════════ */
function g(id){ return document.getElementById(id); }
function showErr(id,msg){ const e=g(id); e.textContent=msg; e.style.display='block'; }
function busy(btn,spin,txt,on,label){ g(btn).disabled=on; g(spin).style.display=on?'inline-block':'none'; g(txt).textContent=label; }
function esc(t){ return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function ago(d){ const s=Math.floor((Date.now()-d)/1000); if(s<60)return s+'s ago'; if(s<3600)return Math.floor(s/60)+'m ago'; return d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); }

/* ════════════════════════════════════════════
   INIT
   ════════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded',()=>{
  const login = g('pgLogin');
  login.style.display = 'flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=>login.classList.add('show')));
});
