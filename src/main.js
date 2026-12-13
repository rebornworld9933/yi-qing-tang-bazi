import { Solar } from 'lunar-typescript';
import './styles.css';

const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const WU_XING_GAN = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
const WU_XING_ZHI = { 子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水' };
const JIE = new Set(['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒']);
const CITIES = {
  '北京': [39.9042, 116.4074], '上海': [31.2304, 121.4737], '广州': [23.1291, 113.2644],
  '成都': [30.5728, 104.0668], '乌鲁木齐': [43.8256, 87.6168], '拉萨': [29.6520, 91.1721],
  '哈尔滨': [45.8038, 126.5350], '西安': [34.3416, 108.9398], '杭州': [30.2741, 120.1551],
  '南京': [32.0603, 118.7969], '昆明': [25.0389, 102.7183], '重庆': [29.5630, 106.5516]
};

const root = document.querySelector('#app');
root.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="一清堂首页"><span class="brand-mark">清</span><span><b>一清堂</b><small>八字排盘与起名</small></span></a>
      <div class="top-actions"><span class="local-badge"><i></i>本机计算</span><button class="quiet-button" id="aboutButton">排盘口径</button></div>
    </header>

    <main>
      <section class="intro">
        <div class="eyebrow">TRADITIONAL CALENDAR · PRIVATE WORKSPACE</div>
        <h1>把生辰排清楚，<em>再谈取名。</em></h1>
        <p>录入出生资料，查看四柱、十神、五行与大运。计算在浏览器本地完成，资料不会上传。</p>
      </section>

      <section class="workspace">
        <aside class="form-panel panel">
          <div class="section-title"><span class="number">01</span><div><h2>出生资料</h2><p>按出生地当时记录的钟表时间填写</p></div></div>
          <form id="birthForm">
            <label class="field"><span>命主称呼 <small>可选</small></span><input id="personName" type="text" maxlength="32" placeholder="姓名或档案备注" autocomplete="off" /></label>
            <div class="field-row">
              <label class="field"><span>出生日期 <b>*</b></span><input id="birthDate" type="date" min="1900-01-01" max="2099-12-31" value="2000-01-01" required /></label>
              <label class="field"><span>出生时间 <b>*</b></span><input id="birthTime" type="time" value="12:00" required /></label>
            </div>
            <label class="unknown-toggle"><input type="checkbox" id="unknownTime" /><span><b>时辰不详</b><small>按当地正午 12:00 假设，并标注为假定盘</small></span></label>

            <div class="field-row align-end">
              <label class="field"><span>出生地</span><select id="city"><option value="北京">北京</option>${Object.keys(CITIES).filter(c => c !== '北京').map(c => `<option value="${c}">${c}</option>`).join('')}<option value="custom">其他地区（手动填写）</option></select></label>
              <label class="field"><span>时区 <small>IANA</small></span><input id="timezone" value="Asia/Shanghai" placeholder="Asia/Shanghai" /></label>
            </div>
            <div class="field-row">
              <label class="field"><span>纬度</span><input id="latitude" type="number" min="-90" max="90" step="0.0001" value="39.9042" /></label>
              <label class="field"><span>经度</span><input id="longitude" type="number" min="-180" max="180" step="0.0001" value="116.4074" /></label>
            </div>
            <div class="field-row">
              <label class="field"><span>性别 <small>用于大运顺逆</small></span><select id="gender"><option value="male">男</option><option value="female">女</option></select></label>
              <label class="field"><span>年柱换年</span><select id="yearBoundary"><option value="lichun">立春 · FateTell口径</option><option value="spring">春节 · 本门口径</option></select></label>
            </div>

            <div class="option-stack">
              <label class="switch-row"><span><b>真太阳时校正</b><small>经度 + 当日均时差；需要出生地</small></span><input class="switch" id="trueSolar" type="checkbox" /><i></i></label>
              <label class="switch-row"><span><b>南半球月柱</b><small>月支取对冲位，再按年干重排月干</small></span><input class="switch" id="southern" type="checkbox" /><i></i></label>
            </div>
            <button class="primary-button" type="submit"><span>排出命盘</span><span aria-hidden="true">↗</span></button>
            <div id="formError" class="form-error" role="alert"></div>
            <p class="form-footnote">排盘支持公历 1900–2099。农历日期可先换算为公历后录入。</p>
          </form>
        </aside>

        <section class="result-panel" id="resultPanel">
          <div class="empty-state panel" id="emptyState">
            <div class="sun-mark">☼</div><div class="eyebrow">YOUR CHART, YOUR METHOD</div><h2>命盘会在这里展开</h2><p>先填写左侧资料。靠近立春、交节或子时的出生记录，建议核对校正时间。</p><div class="empty-lines"><span></span><span></span><span></span></div>
          </div>
          <div id="chart" hidden></div>
        </section>
      </section>
    </main>
    <footer><span>一清堂 · 八字排盘与起名</span><span>术数排盘工具 · 计算结果依所选规则显示</span></footer>
  </div>
  <dialog id="aboutDialog"><div class="dialog-head"><div><div class="eyebrow">CALCULATION CONVENTIONS</div><h2>排盘口径说明</h2></div><button class="icon-button" id="closeDialog" aria-label="关闭">×</button></div><div class="convention-list"><p><b>默认跟随公开的 FateTell 方法：</b>公历 1900–2099、立春换年、十二节换月、23:00 换日；真太阳时默认关闭。</p><p><b>本门年界：</b>保留“春节换年”选项。使用春节年界时，月令仍依节气确定，月干按所选年柱年干推算。</p><p><b>时区：</b>使用 IANA 时区标识处理当地时间与历史夏令时；重复时刻取第一次出现。不存在的当地时间会提示更正。</p><p><b>起运：</b>按出生时刻在前后两“节”之间的位置比例折算，十年一运。派别与软件若不同，结果可能不同。</p><p><b>资料：</b>姓名、出生时间与地点只在本机浏览器参与计算；本原型不提供账号或云端存档。</p></div><button class="primary-button dialog-done" id="closeDialogBottom">知道了</button></dialog>
`;

const $ = (id) => document.getElementById(id);
const birthday = $('birthDate');
const birthTime = $('birthTime');
const timezoneInput = $('timezone');
const citySelect = $('city');

$('aboutButton').addEventListener('click', () => $('aboutDialog').showModal());
$('closeDialog').addEventListener('click', () => $('aboutDialog').close());
$('closeDialogBottom').addEventListener('click', () => $('aboutDialog').close());
citySelect.addEventListener('change', () => {
  const coords = CITIES[citySelect.value];
  if (coords) { $('latitude').value = coords[0]; $('longitude').value = coords[1]; timezoneInput.value = 'Asia/Shanghai'; }
  else { $('latitude').value = ''; $('longitude').value = ''; timezoneInput.value = ''; }
});
$('unknownTime').addEventListener('change', (event) => {
  birthTime.disabled = event.target.checked;
  if (event.target.checked) birthTime.value = '12:00';
});

function mod(n, m) { return ((n % m) + m) % m; }
function parseWall(value, dateValue) {
  const [year, month, day] = dateValue.split('-').map(Number);
  const [hour, minute] = value.split(':').map(Number);
  return { year, month, day, hour, minute, second: 0 };
}
function scalar(parts) {
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second || 0);
}
function partsFromScalar(ms) {
  const d = new Date(ms);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds() };
}
function formatParts(ms, timezone) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const p = Object.fromEntries(formatter.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour, minute: +p.minute, second: +p.second };
}
function sameWall(a, b) { return ['year','month','day','hour','minute','second'].every(k => a[k] === b[k]); }
function zonedWallToEpoch(parts, timezone) {
  // Search around the naïve UTC timestamp. This detects daylight-saving gaps and folds.
  const target = scalar(parts);
  const matches = [];
  for (let ms = target - 15 * 3600000; ms <= target + 15 * 3600000; ms += 60000) {
    if (sameWall(formatParts(ms, timezone), parts)) matches.push(ms);
  }
  if (!matches.length) throw new Error('这个出生地时区在该时刻发生了夏令时跳变，钟表时间不存在。请核对原始记录或调整时区。');
  return Math.min(...matches); // ambiguous times use the first occurrence
}
function timezoneOffsetMinutes(epoch, timezone) {
  const p = formatParts(epoch, timezone);
  return (scalar(p) - Math.floor(epoch / 1000) * 1000) / 60000;
}
function dayOfYear(parts) { return Math.floor((Date.UTC(parts.year, parts.month - 1, parts.day) - Date.UTC(parts.year, 0, 1)) / 86400000) + 1; }
function equationOfTime(parts) {
  const leap = new Date(Date.UTC(parts.year, 1, 29)).getUTCDate() === 29;
  const denominator = leap ? 366 : 365;
  const minuteOfDay = parts.hour * 60 + parts.minute + parts.second / 60;
  const gamma = 2 * Math.PI / denominator * (dayOfYear(parts) - 1 + (minuteOfDay / 60 - 12) / 24);
  return 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
}
function solarAt(parts) { return Solar.fromYmdHms(parts.year, parts.month, parts.day, parts.hour, parts.minute, parts.second || 0); }
function getEightChar(parts) {
  const ec = solarAt(parts).getLunar().getEightChar();
  ec.setSect(1); // FateTell: 23:00 换日
  return ec;
}
function getJieEvents(centerYear) {
  const events = new Map();
  for (let year = centerYear - 2; year <= centerYear + 2; year++) {
    for (let month = 1; month <= 12; month++) {
      const lunar = Solar.fromYmdHms(year, month, 15, 12, 0, 0).getLunar();
      const table = lunar.getJieQiTable();
      for (const [name, term] of Object.entries(table)) {
        if (!JIE.has(name)) continue;
        const [date, time] = term.toYmdHms().split(' ');
        const [y, m, d] = date.split('-').map(Number);
        const [h, min, sec] = time.split(':').map(Number);
        const epoch = Date.UTC(y, m - 1, d, h, min, sec) - 8 * 3600000;
        events.set(`${name}-${epoch}`, { name, epoch, solar: term.toYmdHms() });
      }
    }
  }
  return [...events.values()].sort((a, b) => a.epoch - b.epoch);
}
function getJieBracket(events, epoch) {
  const jie = events.filter(x => JIE.has(x.name));
  let previous = null, next = null;
  for (const e of jie) {
    if (e.epoch <= epoch) previous = e;
    if (e.epoch > epoch) { next = e; break; }
  }
  if (!previous || !next) throw new Error('节气数据范围不足，请更换出生日期后重试。');
  return { previous, next };
}
function pillarFromCycleIndex(index) { return GAN[mod(index, 10)] + ZHI[mod(index, 12)]; }
function lunarNewYearPillar(year) { return pillarFromCycleIndex(year - 4); }
function monthStem(yearGan, monthZhi) {
  const yearIndex = GAN.indexOf(yearGan);
  const branchIndex = ZHI.indexOf(monthZhi);
  const offset = mod(branchIndex - 2, 12);
  return GAN[mod((yearIndex % 5) * 2 + 2 + offset, 10)] + monthZhi;
}
const ELEMENT_GENERATES = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
const ELEMENT_CONTROLS = { 木: '土', 火: '金', 土: '水', 金: '木', 水: '火' };
function tenGodFor(targetGan, dayGan) {
  if (!targetGan || !dayGan) return '';
  const targetElement = WU_XING_GAN[targetGan];
  const dayElement = WU_XING_GAN[dayGan];
  const samePolarity = GAN.indexOf(targetGan) % 2 === GAN.indexOf(dayGan) % 2;
  if (targetElement === dayElement) return samePolarity ? '比肩' : '劫财';
  if (ELEMENT_GENERATES[dayElement] === targetElement) return samePolarity ? '食神' : '伤官';
  if (ELEMENT_GENERATES[targetElement] === dayElement) return samePolarity ? '偏印' : '正印';
  if (ELEMENT_CONTROLS[dayElement] === targetElement) return samePolarity ? '偏财' : '正财';
  return samePolarity ? '七杀' : '正官';
}
function sexagenaryIndex(pillar) {
  const ganIndex = GAN.indexOf(pillar[0]);
  const zhiIndex = ZHI.indexOf(pillar[1]);
  for (let i = 0; i < 60; i++) if (i % 10 === ganIndex && i % 12 === zhiIndex) return i;
  throw new Error(`无效干支：${pillar}`);
}
function hidden(ec, which) {
  const fn = { year: 'getYearHideGan', month: 'getMonthHideGan', day: 'getDayHideGan', time: 'getTimeHideGan' }[which];
  return (ec[fn]?.() || []).join(' ');
}
function buildChart(form) {
  const dateValue = form.date;
  const timeValue = form.unknown ? '12:00' : form.time;
  const [year, month, day] = dateValue.split('-').map(Number);
  if (year < 1900 || year > 2099) throw new Error('当前版本支持 1900–2099 年出生资料。');
  if (!form.timezone) throw new Error('请填写有效的出生地时区，例如 Asia/Shanghai。');
  // Validate the IANA zone before the more expensive minute scan.
  new Intl.DateTimeFormat('en', { timeZone: form.timezone });
  const wall = parseWall(timeValue, dateValue);
  const birthEpoch = zonedWallToEpoch(wall, form.timezone);
  let correctedEpoch = birthEpoch;
  let correctedWallScalar = scalar(wall);
  let solarCorrection = 0;
  if (form.trueSolar && !form.unknown) {
    if (!Number.isFinite(form.longitude) || form.longitude < -180 || form.longitude > 180) throw new Error('请填写有效经度后再启用真太阳时。');
    const offset = timezoneOffsetMinutes(birthEpoch, form.timezone);
    solarCorrection = form.longitude * 4 - offset + equationOfTime(wall);
    correctedEpoch = birthEpoch + solarCorrection * 60000;
    correctedWallScalar = scalar(wall) + solarCorrection * 60000;
  }
  const effectiveWall = partsFromScalar(correctedWallScalar);
  const beijingMoment = partsFromScalar(correctedEpoch + 8 * 3600000);
  const yearMonthChar = getEightChar(beijingMoment);
  const dayTimeChar = getEightChar(effectiveWall);

  let yearPillar = yearMonthChar.getYear();
  let yearGan = yearPillar[0];
  let monthPillar = yearMonthChar.getMonth();
  let monthZhiValue = monthPillar[1];
  if (form.yearBoundary === 'spring') {
    const lunarYear = solarAt(beijingMoment).getLunar().getYear();
    yearPillar = lunarNewYearPillar(lunarYear);
    yearGan = yearPillar[0];
    monthPillar = monthStem(yearGan, monthZhiValue);
  }
  if (form.southern) {
    monthZhiValue = ZHI[mod(ZHI.indexOf(monthZhiValue) + 6, 12)];
    monthPillar = monthStem(yearGan, monthZhiValue);
  }
  const dayPillar = dayTimeChar.getDay();
  const timePillar = dayTimeChar.getTime();
  const pillars = [yearPillar, monthPillar, dayPillar, timePillar];
  const labels = ['年柱', '月柱', '日柱', '时柱'];
  const chars = [yearMonthChar, yearMonthChar, dayTimeChar, dayTimeChar];
  const keys = ['year', 'month', 'day', 'time'];
  const dayMaster = dayPillar[0];
  const details = pillars.map((p, i) => {
    const hideText = hidden(chars[i], keys[i]);
    const hiddenStems = hideText ? hideText.split(/\s+/) : [];
    const charKey = `${keys[i][0].toUpperCase()}${keys[i].slice(1)}`;
    return {
      label: labels[i], value: p, gan: p[0], zhi: p[1],
      ganElement: WU_XING_GAN[p[0]], zhiElement: WU_XING_ZHI[p[1]],
      hide: hideText, gods: { gan: i === 2 ? '日主' : tenGodFor(p[0], dayMaster), zhi: hiddenStems.map(stem => tenGodFor(stem, dayMaster)).join(' ') },
      nayin: chars[i][`get${charKey}NaYin`]?.() || ''
    };
  });
  const elementCounts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const p of pillars) { elementCounts[WU_XING_GAN[p[0]]]++; elementCounts[WU_XING_ZHI[p[1]]]++; }

  const events = getJieEvents(year);
  const { previous, next } = getJieBracket(events, correctedEpoch);
  const yangYear = ['甲', '丙', '戊', '庚', '壬'].includes(yearGan);
  const forward = (form.gender === 'male' && yangYear) || (form.gender === 'female' && !yangYear);
  const elapsed = forward ? next.epoch - correctedEpoch : correctedEpoch - previous.epoch;
  const interval = next.epoch - previous.epoch;
  const startAgeYears = Math.max(0, Math.min(10, elapsed / interval * 10));
  const startDays = startAgeYears * 365.2422;
  const startYearCount = Math.floor(startDays / 365.2422);
  const restAfterYears = startDays - startYearCount * 365.2422;
  const startMonthCount = Math.floor(restAfterYears / (365.2422 / 12));
  const startDayCount = Math.floor(restAfterYears - startMonthCount * (365.2422 / 12));
  const firstTransfer = new Date(correctedEpoch + startDays * 86400000);
  const dayun = Array.from({ length: 8 }, (_, i) => {
    const sexagenary = sexagenaryIndex(monthPillar);
    const step = sexagenary + (forward ? 1 : -1) * (i + 1);
    const age = startAgeYears + i * 10;
    const beginDate = new Date(firstTransfer.getTime() + i * 10 * 365.2422 * 86400000);
    return { pillar: pillarFromCycleIndex(step), age, begin: beginDate, index: i + 1 };
  });
  const lunarText = solarAt(effectiveWall).getLunar().toString();
  return {
    name: form.name, gender: form.gender === 'male' ? '男' : '女', dateValue, timeValue,
    timezone: form.timezone, trueSolar: form.trueSolar && !form.unknown, southern: form.southern,
    unknown: form.unknown, yearBoundary: form.yearBoundary, correctedEpoch, effectiveWall, solarCorrection,
    lunarText, details, pillars, elementCounts, forward, startAgeYears,
    startAgeText: `${startYearCount}年 ${startMonthCount}个月 ${startDayCount}天`,
    previousJie: previous, nextJie: next, dayun, currentYear: new Date().getFullYear()
  };
}

function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
function dateTimeInZone(epoch, zone, withSeconds = false) {
  return new Intl.DateTimeFormat('zh-CN', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', ...(withSeconds ? { second: '2-digit' } : {}), hourCycle: 'h23' }).format(new Date(epoch));
}
function monthDayunHtml(chart) {
  const elements = Object.entries(chart.elementCounts).map(([name, count]) => `<div class="element-item"><span>${name}</span><b>${count}</b><i class="element-track"><i style="width:${count * 12.5}%"></i></i></div>`).join('');
  const pillars = chart.details.map(d => `<div class="pillar-card">
      <div class="pillar-label">${d.label}</div><div class="pillar-god">${escapeHtml(d.gods.gan || '—')}</div>
      <div class="pillar-char ${d.ganElement}">${d.gan}</div><div class="pillar-char ${d.zhiElement}">${d.zhi}</div>
      <div class="pillar-elements"><span>${d.ganElement}</span><span>${d.zhiElement}</span></div>
      <div class="pillar-extra"><small>藏干</small><b>${escapeHtml(d.hide || '—')}</b></div>
      <div class="pillar-extra"><small>地支十神</small><b>${escapeHtml(d.gods.zhi || '—')}</b></div>
      <div class="pillar-extra"><small>纳音</small><b>${escapeHtml(d.nayin || '—')}</b></div>
    </div>`).join('');
  const dayun = chart.dayun.map(d => `<div class="luck-item"><span class="luck-age">${d.age.toFixed(1)}岁起</span><b>${d.pillar}</b><small>${dateTimeInZone(d.begin.getTime(), chart.timezone).split(' ')[0]}</small></div>`).join('');
  const boundaryText = chart.yearBoundary === 'spring' ? '春节换年 · 本门口径' : '立春换年 · FateTell口径';
  const solarText = chart.trueSolar ? `真太阳时校正 ${chart.solarCorrection >= 0 ? '+' : ''}${chart.solarCorrection.toFixed(1)} 分` : '未校正真太阳时';
  const assumptions = [boundaryText, '十二节换月', '23:00 换日', solarText, chart.southern ? '南半球月柱' : '北半球月柱', chart.unknown ? '时辰按正午假设' : '出生时辰已知'].map(x => `<span>${x}</span>`).join('');
  return `<div class="chart-wrap">
    <div class="chart-heading"><div><div class="eyebrow">FOUR PILLARS · ${escapeHtml(chart.timezone)}</div><h2>${escapeHtml(chart.name || '命盘')}<span>${chart.gender}命</span></h2><p>录入 ${escapeHtml(chart.dateValue)} ${escapeHtml(chart.timeValue)} · 排盘时间 ${chart.effectiveWall.year}-${String(chart.effectiveWall.month).padStart(2,'0')}-${String(chart.effectiveWall.day).padStart(2,'0')} ${String(chart.effectiveWall.hour).padStart(2,'0')}:${String(chart.effectiveWall.minute).padStart(2,'0')} · ${escapeHtml(chart.lunarText)}</p></div><button class="outline-button" id="copyChart">复制命盘</button></div>
    ${chart.unknown ? '<div class="notice"><b>假定时辰</b> 本盘按出生地正午 12:00 排时柱，且不启用真太阳时校正。</div>' : ''}
    <div class="rule-chips">${assumptions}</div>
    <div class="panel chart-card"><div class="chart-grid">${pillars}</div><div class="summary-row"><div class="summary-block"><span class="summary-label">日主</span><b class="day-master">${chart.details[2].gan}<small>${chart.details[2].ganElement}</small></b></div><div class="summary-block"><span class="summary-label">五行计数 <small>四干四支主五行</small></span><div class="elements">${elements}</div></div></div></div>
    <div class="panel luck-card"><div class="subhead"><div><div class="eyebrow">TEN-YEAR CYCLES</div><h3>大运</h3></div><div class="luck-meta"><span>${chart.forward ? '顺行' : '逆行'}</span><b>${chart.startAgeText} 起运</b></div></div><div class="luck-track">${dayun}</div><p class="small-note">起运位置：${chart.forward ? '出生至下一节' : '上一节至出生'} ÷ 本节气月时长 × 10 年。交节：${chart.previousJie.solar} → ${chart.nextJie.solar}</p></div>
    <div class="panel naming-card"><div class="naming-symbol">名</div><div class="naming-copy"><div class="eyebrow">YOUR HOUSE RULES · RESERVED MODULE</div><h3>本门起名方法</h3><p>独家规则接口已预留。等你提供选字、五行取舍、笔画与音形义规则后，再生成候选名字和逐条依据。</p></div><div class="reserved-tag">待填入门规</div></div>
    <p class="privacy-note">提示：五行计数只作结构展示，不直接等同旺衰或喜用判断。排盘采用上方列出的口径。</p>
  </div>`;
}

function renderChart(chart) {
  $('emptyState').hidden = true;
  const target = $('chart');
  target.hidden = false;
  target.innerHTML = monthDayunHtml(chart);
  $('copyChart').addEventListener('click', async () => {
    const text = `${chart.name || '命盘'} ${chart.gender}命\n${chart.details.map(d => `${d.label}：${d.value}`).join('\n')}\n${chart.yearBoundary === 'spring' ? '春节换年' : '立春换年'}，23:00换日，${chart.trueSolar ? '已校正真太阳时' : '未校正真太阳时'}`;
    try { await navigator.clipboard.writeText(text); $('copyChart').textContent = '已复制'; setTimeout(() => $('copyChart').textContent = '复制命盘', 1600); }
    catch { $('copyChart').textContent = '复制失败'; setTimeout(() => $('copyChart').textContent = '复制命盘', 1600); }
  });
}

$('birthForm').addEventListener('submit', (event) => {
  event.preventDefault();
  $('formError').textContent = '';
  try {
    const chart = buildChart({
      name: $('personName').value.trim(), date: birthday.value, time: birthTime.value,
      timezone: timezoneInput.value.trim(), longitude: Number($('longitude').value), latitude: Number($('latitude').value),
      gender: $('gender').value, yearBoundary: $('yearBoundary').value,
      trueSolar: $('trueSolar').checked, southern: $('southern').checked, unknown: $('unknownTime').checked
    });
    renderChart(chart);
  } catch (error) {
    $('formError').textContent = error instanceof Error ? error.message : '排盘遇到问题，请检查填写内容。';
  }
});

// The name engine is intentionally a plug-in boundary. The house method will live here,
// separate from the public-calendar calculation, once its rules and examples are supplied.
export const houseNamingMethod = {
  ready: false,
  generate(_chart, _surname, _constraints = {}) {
    return { status: 'rules-pending', candidates: [], reason: '待录入本门起名规则与校验样例。' };
  }
};
