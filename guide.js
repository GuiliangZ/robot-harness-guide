'use strict';

const all = (selector) => [...document.querySelectorAll(selector)];
const one = (selector) => document.querySelector(selector);

const nav = one('#nav');
const menu = one('#menu');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) showMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width:68rem)').addEventListener('change', () => showMenu(false));

const links = all('#nav a');
function currentSection() {
  const visibleLinks = links.filter(a => !a.hidden);
  const sections = visibleLinks.map(a => one(a.hash)).filter(Boolean);
  const line = one('.header').offsetHeight + 52;
  let current = -1;
  sections.forEach((s, i) => {
    if (s.getBoundingClientRect().top <= line) current = i;
  });
  if (visibleLinks.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) {
    current = visibleLinks.length - 1;
  }
  links.forEach(a => a.removeAttribute('aria-current'));
  visibleLinks.forEach((a, i) => {
    if (i === current) a.setAttribute('aria-current', 'location');
  });
}
window.addEventListener('scroll', currentSection, {passive:true});
window.addEventListener('resize', currentSection);

const output = one('#flow-output');
const flowText = [
  [output.querySelector('h3').textContent, output.querySelector('p').textContent],
  ['02 · 离线模拟正常和异常场景', '先查已复核的经验，按失败原因试参数。局部快查用来挑候选，重复动作单独标记。旧版模拟可与新版验证并行。胜出方案要从头独立完整复核，解压后再跑原用例和新难例，不自动上机。'],
  ['03 · 复杂轨迹可用手拖示教', '绕障和贴边路径难以用文字说明时，可以按本机手册记录示范、关键点和观测。常规任务可跳过，再用离线回放复核动作。'],
  ['04 · 核对本机和工位后再分步验证', '核对设备状态、任务、控制权、急停、标定和授权。需要重摆物料时，确认停稳和现场安全后，请现场人员协助。重新核对清场与运行条件，不能凭回复启动。'],
  ['05 · 交付同一份程序，分别复核工位', 'verify 测试临时安装的技能包，audit 按版本核对结果。工位测量表留在本机。换台或换桌后，重新核对档案、两臂测量范围和现场条件。']
];
const v3Output = one('#v3-flow-output');
const v3FlowText = v3Output ? [
  [v3Output.querySelector('h3').textContent, v3Output.querySelector('p').textContent],
  ['02 · 按任务共商仿真深度（轻仿真 / MuJoCo / Isaac / saipine）与切真机节点', '不是所有任务都要用重型仿真，也不是仿真 100% 过关才上真机：Agent 先给建议并与人共商选哪一级仿真，以及仿真测到哪一步就直接切真机做真实物理实验。'],
  ['03 · 真机自动迭代：边按 Subtask 试错，边把数据喂进飞轮', '真机实验在 v2 安全电闸和 iterate 看图复盘门禁保护下按批次/分段迭代，每次试跑录下的轨迹、力觉、阶段相机帧和人工复盘标签自动沉淀为多工况训练集。'],
  ['04 · 像人类工程师一样调用全工具箱（代码 + 标定 + 小神经网络 + 寻优）', '不局限于纯 Code-as-Policy：大范围几何与避障靠确定性代码，反光定位、实时防滑判别与末段手感按需训练轻量神经网络（先跑 Shadow Mode 过关再晋升），统一受底层包络保护。'],
  ['05 · 面向真实变化的强泛化与强 Adaptation 能力', '通过相对坐标表示、多工况试错数据微调、Modality Dropout 抗传感缺失与 OOD 弃权回退，让同一套技能换位置、换光照、换物体微差、换同型机器都能稳健适应。']
] : [];

const versionTabs = all('[data-version-tab]');
const versionPanels = new Map(versionTabs.map(button => [
  button.dataset.versionTab, document.getElementById(button.getAttribute('aria-controls'))
]));
const header = one('.header');
function measureHeader() {
  document.documentElement.style.setProperty('--nav-height', header.offsetHeight + 'px');
  currentSection();
}
if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
else window.addEventListener('resize', measureHeader);

function switchVersion(version) {
  versionTabs.forEach(button => {
    const active = button.dataset.versionTab === version;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  versionPanels.forEach((panel, key) => { panel.hidden = key !== version; });
  all('[data-nav-for]').forEach(link => { link.hidden = link.dataset.navFor !== version; });
  one('.footer a:last-of-type').href = version === 'v2' ? '#top' : '#' + version;
  showMenu(false);
  measureHeader();
}

function navigateFromAddress() {
  const key = location.hash.slice(1);
  const dest = key && document.getElementById(key);
  const panel = dest && dest.closest('.version-panel');
  const requested = new URLSearchParams(location.search).get('tab');
  const tab = versionPanels.has(key) ? key :
    (panel ? panel.id.slice('panel-'.length) :
      (!key && versionPanels.has(requested) ? requested : 'v2'));
  switchVersion(tab);
  if (dest && panel) {
    if (dest.tagName === 'DETAILS') dest.open = true;
    dest.scrollIntoView({behavior:'instant'});
  }
  else if (versionPanels.has(key) || key === 'top') window.scrollTo({top:0, behavior:'instant'});
  currentSection();
}

function openVersion(version) {
  if (!versionPanels.has(version)) return;
  const url = new URL(location.href);
  url.searchParams.delete('tab');
  url.hash = version === 'v2' ? 'top' : version;
  if (url.href !== location.href) {
    try { history.pushState(null, '', url.href); }
    catch { location.hash = url.hash; }
  }
  switchVersion(version);
  window.scrollTo({top:0, behavior:'instant'});
  currentSection();
}

versionTabs.forEach((btn, idx) => {
  btn.addEventListener('click', () => openVersion(btn.dataset.versionTab));
  btn.addEventListener('keydown', event => {
    const total = versionTabs.length;
    const next = {ArrowLeft:(idx + total - 1) % total, ArrowRight:(idx+1) % total, Home:0, End:total-1}[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    versionTabs[next].focus();
    openVersion(versionTabs[next].dataset.versionTab);
  });
});
all('[data-switch-tab]').forEach(button => button.addEventListener('click', () => {
  const version = button.dataset.switchTab;
  openVersion(version);
  one('[data-version-tab="' + version + '"]').focus({preventScroll:true});
}));
window.addEventListener('hashchange', navigateFromAddress);
window.addEventListener('popstate', navigateFromAddress);
navigateFromAddress();

function bindGroup(selector, change) {
  const choices = all(selector);
  function activate(index) {
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    change(index);
  }
  choices.forEach((button, index) => {
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', event => {
      const distance = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1}[event.key];
      if (!distance) return;
      event.preventDefault();
      const next = (index + choices.length + distance) % choices.length;
      choices[next].focus();
      activate(next);
    });
  });
  return activate;
}
const selectProfile = bindGroup('[data-profile]', index => {
  all('.profile-data article').forEach((el, i) => { el.hidden = i !== index; });
});
all('[data-jump]').forEach(link => link.addEventListener('click', () => {
  selectProfile(Number(link.dataset.jump));
}));
bindGroup('[data-flow]', index => {
  output.querySelector('h3').textContent = flowText[index][0];
  output.querySelector('p').textContent = flowText[index][1];
});
if (v3Output) {
  bindGroup('[data-v3-flow]', index => {
    v3Output.querySelector('h3').textContent = v3FlowText[index][0];
    v3Output.querySelector('p').textContent = v3FlowText[index][1];
  });
}
const experiment = one('.surface-lab');
const benchCopy = {
  baseline: ['参考面重合', '标定有效', '桌高和测量表一致，仿真任务完成。'],
  raised: ['当前桌面', '第一拍拦截', '新观测与旧标定不符，尚未发出动作。'],
  refit: ['新参考面', '恢复运行', '按新高度复测并复核，仿真再次完成。']
};
bindGroup('[data-bench]', index => {
  const state = all('[data-bench]')[index].dataset.bench;
  const [label, status, detail] = benchCopy[state];
  experiment.dataset.state = state;
  one('#bench-surface').textContent = label;
  one('#bench-result strong').textContent = status;
  one('#bench-result span').textContent = detail;
});
bindGroup('[data-reuse]', index => {
  all('.reuse-panels article').forEach((article, i) => { article.hidden = i !== index; });
});

const commands = one('#verify-commands');
const initialCommand = commands.textContent;
const selectedProfile = one('[data-sim][aria-pressed="true"]').dataset.sim;
bindGroup('[data-sim]', index => {
  const profile = all('[data-sim]')[index].dataset.sim;
  commands.textContent = initialCommand.replaceAll(selectedProfile, profile);
  one('.dir-tip code').textContent = 'output/' + profile + '-check';
  one('#notice').textContent = '已切换到虚拟档案 ' + profile;
  commands.closest('.snippet').dispatchEvent(new Event('contentchange'));
});

// Only explain the example. No device or event data is read or sent.
const receipt = one('#release-verdict');
function showDecision() {
  const arrival = one('#arrival').value;
  const assistance = one('#assistance').value;
  const stopped = one('#stopping').value === 'confirmed';
  const result = receipt.querySelector('.decision');
  let example;
  if (arrival === 'no') {
    example = ['failed', '实物未达标', '程序已结束，工件仍在槽外，任务失败。'];
  } else if (assistance === 'help') {
    example = ['intervened', '人工协助', '有人帮忙扶正，不能记为自主完成。'];
  } else if (arrival === 'unknown') {
    example = ['unknown', '结果未知', '缺少工件到位证据，无法确认任务完成。'];
  } else if (!stopped) {
    example = ['stop_unconfirmed', '停稳未确认', '工件已入槽，仍需单独确认停稳。'];
  } else {
    example = ['passed', '自主完成', assistance === 'disturbance'
      ? '只施加预设干扰，机器人自行完成入槽。'
      : '工件已入槽，未接受人工协助。'];
  }
  const [status, label, reason] = example;
  result.dataset.verdict = status;
  result.querySelector('strong').textContent = label;
  result.querySelector('code').textContent = status;
  result.querySelector('p').textContent = reason + (stopped ? '停稳已确认。' :
    '收到停止请求，尚未确认持续静止、目标清除和租约归还。');
}
receipt.addEventListener('change', showDecision);
window.addEventListener('pageshow', showDecision);
showDecision();

const stepTotal = all('[data-step]').length;
const formatStep = (idx) => String(idx + 1).padStart(2, '0') + ' / ' + String(stepTotal).padStart(2, '0');
bindGroup('[data-step]', index => {
  all('.terminal article').forEach((el, i) => { el.hidden = i !== index; });
  one('#step-counter').textContent = formatStep(index);
});

// The prompt stays in memory and never enters the page URL or a network request.
const brief = one('#prompt-text');
const fields = {
  station: one('#prompt-station'),
  task: one('#prompt-task'),
  criteria: one('#prompt-criteria')
};
const examples = {
  general: ['', ''],
  cloth: ['把桌上方布的四个角向内折，再推到指定区域', '四角都收好，推送后布包不散开，整包进入目标区域'],
  cell: ['逐颗夹取电芯并插入盒内的指定槽位', '每颗电芯都按规定方向落座，没有卡住或滑脱。只完成插入动作不算通过'],
  sort: ['把桌上的物品按类别放进对应的分拣槽', '逐件核对目标、实际抓持与松手，物品最终在正确的槽位内，没有错分或遗漏']
};
const drafts = new Map(Object.entries(examples));
let activeExample = 'general';
const presetButtons = all('[data-example]');
const defaultIntro = one('#prompt-intro').textContent;
const resetTemplates = {
  general: ['恢复起始摆放', '恢复物料的位置和朝向'],
  cloth: ['从平铺的方布开始', '铺好方布，对齐起始位置和方向'],
  cell: ['从入槽前的状态开始', '恢复电芯和盒子的起始摆放'],
  sort: ['从物品尚未分拣的状态开始', '恢复待分拣物品和分拣槽的初始摆放']
};
const replyTemplate = one('#reset-response').textContent;
function updateHandoff(station, name) {
  const kind = fields.task.value.trim() === examples[activeExample][0] ? activeExample : 'general';
  const [reason, instruction] = resetTemplates[kind];
  const where = '【' + (station || '台号／工位') + '】';
  one('#reset-name').textContent = name + ' · 按实际情况填写';
  one('#reset-request').textContent = where + '下一轮需要' + reason +
    '。请先按现场规程确认设备停稳、可以安全接近，再按参考图' + instruction +
    '。若仍有夹持、卡料或安全状态不明，请勿靠近，立即报告。请告知摆放情况和人员是否已退出工作区。';
  one('#reset-response').textContent = where + replyTemplate.slice(replyTemplate.indexOf('】') + 1);
  all('.exchange [data-copy-target]').forEach(btn => btn.dispatchEvent(new Event('contentchange')));
}
function promptText() {
  return all('#prompt-text p:not([hidden])').map(p => p.textContent).join('\n\n');
}
function renderPrompt() {
  const [station, task, criteria] = Object.values(fields).map(f => f.value.trim());
  const fieldWork = one('[name=scope]:checked').value === 'field';
  const sentences = [];
  if (station || task || criteria) {
    const sentence = text => /[。！？.!?]$/.test(text) ? text : text + '。';
    sentences.push('请接手这个机器人技能的研发。' + (station ? '目标台号或工位为' + sentence(station) : '沿用已确认的台号。'));
    sentences.push(task ? '任务是' + sentence(task) : '沿用项目中已确认的任务目标。');
    sentences.push(criteria ? '验收时请确认' + sentence(criteria) : '沿用项目中已确认的验收标准。');
  }
  one('#prompt-intro').textContent = sentences.join('\n') || defaultIntro;
  const short = one('#short-prompt').checked;
  const scope = fieldWork
    ? '先离线。真机仅在已有明确授权和本机预检、清场通过后分步验证。轮间摆料优先用已验证、获准的快捷方法，没有现成办法、试过没成或耗时大，先确认停稳和安全，再请人协助，别专门开发。复位后重新核验，不能凭回复复跑。异常立即按规程停机，停稳不明或失联立即通知现场人员按规程拍实体急停。'
    : '本轮只做离线研发，不连接、部署或操作真机。';
  one('#short-text').textContent = one('#prompt-intro').textContent.replaceAll('\n', ' ') +
    '请查档锁定目标，先找经验，再针对失败试参数，标出重复动作。能快筛就先筛，最后独立完整复核，不降低标准或放宽保护，不自动上机。' + scope +
    '能自己解决的直接做，确需人时集中说明原因和最少要做的事。分别汇报仿真、实机、人工协助和未验证项。';
  all('#prompt-text p').forEach(p => { p.hidden = p.id === 'short-text' ? !short : short; });
  one('#scope-offline').hidden = short || fieldWork;
  one('#scope-field').hidden = one('#scope-material').hidden = short || !fieldWork;
  const template = presetButtons.find(button => button.dataset.example === activeExample);
  const name = activeExample === 'general' && sentences.length ? '自定义' : template.textContent;
  one('#prompt-name').textContent = name + (short ? '精简版' : '提示词');
  updateHandoff(station, name);
  one('#copy-prompt').dispatchEvent(new Event('contentchange'));
  one('#clear-prompt').disabled = !Object.values(fields).some(f => f.value) &&
    !short && fieldWork && activeExample === 'general' &&
    [...drafts].every(([key, values]) => values.every((s, i) => s === examples[key][i]));
}
function stashDraft() {
  drafts.set(activeExample, [fields.task.value, fields.criteria.value]);
}
const chooseExample = bindGroup('[data-example]', index => {
  stashDraft();
  activeExample = presetButtons[index].dataset.example;
  [fields.task.value, fields.criteria.value] = drafts.get(activeExample);
  renderPrompt();
});
Object.values(fields).forEach(f => f.addEventListener('input', renderPrompt));
all('[name=scope], #short-prompt').forEach(radio => radio.addEventListener('change', renderPrompt));
one('#clear-prompt').addEventListener('click', () => {
  fields.station.value = fields.task.value = fields.criteria.value = '';
  for (const [key, values] of Object.entries(examples)) drafts.set(key, values);
  activeExample = 'general';
  one('[name=scope][value=field]').checked = true;
  one('#short-prompt').checked = false;
  chooseExample(0);
  if (one('#prompt-fields').offsetHeight) fields.station.focus({preventScroll:true});
  else one('#edit-brief').focus({preventScroll:true});
});
const editBrief = one('#edit-brief');
editBrief.addEventListener('click', () => {
  const open = editBrief.getAttribute('aria-expanded') !== 'true';
  editBrief.setAttribute('aria-expanded', String(open));
  editBrief.textContent = open ? '收起填写区' : '填写或修改任务';
});
one('#save-prompt').addEventListener('click', () => {
  const file = new Blob([promptText() + '\n'], {type:'text/plain;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'robot-harness-' + activeExample + '.txt';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
window.addEventListener('pageshow', renderPrompt);
renderPrompt();

function selectSnippet(paragraph) {
  const range = document.createRange();
  range.selectNodeContents(paragraph);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}
all('.snippet').forEach(snippet => {
  const paragraph = snippet.querySelector('p');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy';
  button.innerHTML = '<svg aria-hidden="true"><use href="#i-copy"/></svg><span>复制</span>';
  const heading = snippet.closest('article').querySelector('h3').textContent;
  const label = paragraph.textContent.length <= 14 ? paragraph.textContent : heading;
  button.setAttribute('aria-label', '复制示例 · ' + label);
  snippet.appendChild(button);
  bindCopy(button, paragraph, snippet);
});
all('[data-copy-target]').forEach(button => {
  bindCopy(button, document.getElementById(button.dataset.copyTarget), button);
});
function bindCopy(button, paragraph, changeTarget) {
  const originalText = button.querySelector('span').textContent;
  const read = paragraph === brief ? promptText : () => paragraph.textContent;
  let sequence = 0;
  let reset;
  function restoreCopy() {
    sequence++;
    clearTimeout(reset);
    button.classList.remove('copied');
    button.querySelector('use').setAttribute('href', '#i-copy');
    button.querySelector('span').textContent = originalText;
  }
  changeTarget.addEventListener('contentchange', restoreCopy);
  button.addEventListener('click', async () => {
    const text = read();
    const run = ++sequence;
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      if (sequence !== run || read() !== text) return;
      selectSnippet(paragraph);
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      if (copied) window.getSelection().removeAllRanges();
    }
    if (sequence !== run || read() !== text) return;
    button.classList.toggle('copied', copied);
    button.querySelector('use').setAttribute('href', copied ? '#i-check' : '#i-copy');
    button.querySelector('span').textContent = copied ? '已复制' : '请手动复制';
    one('#notice').textContent = copied ? originalText + '完成' : '文字已选中，请手动复制';
    clearTimeout(reset);
    reset = setTimeout(() => {
      restoreCopy();
      one('#notice').textContent = '';
    }, 2200);
  });
}

// 离线包已经在本地，下载按钮只在网站上显示。
if (location.protocol === 'file:') document.querySelector('.footer .offline')?.remove();
