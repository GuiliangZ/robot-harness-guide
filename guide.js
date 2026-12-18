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
matchMedia('(max-width:57rem)').addEventListener('change', () => showMenu(false));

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
  ['02 · 按任务共商分级仿真，并定好“何时切真机”', '常规刚体逻辑用秒级轻仿真（SimBackend），复杂接触或柔性体可共商接入 MuJoCo / Isaac Sim / saipine；不是每次仿真都要 100% 跑通才上机，仿真把可达性与逻辑测稳后，人机共同判断切入真机的时机。'],
  ['03 ·【可选】难用嘴讲清的动作，边手拖边聊天教给 AI', '常规任务可直接跳过这一步；只有遇上绕开障碍物、贴桌轻抠等刁钻动作时，才双手握着机械臂示范，边拖边喊它记关键点、帮忙降导轨或合爪，最后直接转成闭环代码。'],
  ['04 · 真机安全“电闸”保底，按 Subtask 迭代 + 3 秒热重载', '上真机后先按需做小步空间探边，再按拆好的 Subtask 逐段试跑；底层安全代理守着防撞和 0.2 秒刹停不松爪，iterate 闭环强制看图防“假成功”，并把试错数据留下来做后续泛化。'],
  ['05 · 打包交付成品，换台同型机器不用 AI 直接复跑', '新机器花 15 分钟跑完自动体检后，同一份技能包不用改代码、也不用再开 AI 对话框，命令行一行直接跑，或者挂进 talk2dag 网页点按钮反复运行。']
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
const versionPanels = {v2: one('#panel-v2'), v3: one('#panel-v3')};
let activeVersion = 'v2';

function switchVersion(ver, {updateUrl = true, scrollTop = false, targetHash = ''} = {}) {
  const next = ver === 'v3' ? 'v3' : 'v2';
  activeVersion = next;
  versionTabs.forEach(btn => {
    const on = btn.dataset.versionTab === next;
    btn.setAttribute('aria-selected', String(on));
    btn.tabIndex = on ? 0 : -1;
  });
  Object.entries(versionPanels).forEach(([key, panel]) => {
    if (panel) panel.hidden = key !== next;
  });
  all('[data-nav-for]').forEach(link => {
    link.hidden = link.dataset.navFor !== next;
  });
  showMenu(false);
  if (updateUrl && history.replaceState) {
    const url = new URL(location.href);
    url.searchParams.delete('tab');
    if (targetHash) url.hash = targetHash;
    else if (next === 'v3') url.hash = '#v3';
    else if (url.hash.startsWith('#v3')) url.hash = '';
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
  if (targetHash && targetHash !== '#v3') {
    const dest = one(targetHash);
    if (dest) dest.scrollIntoView({behavior: 'auto'});
  } else if (scrollTop) {
    window.scrollTo({top: 0, behavior: 'auto'});
  }
  currentSection();
}

function resolveVersionFromLocation() {
  const params = new URLSearchParams(location.search);
  const hash = location.hash || '';
  if (hash === '#v3' || hash.startsWith('#v3-')) return {ver: 'v3', hash};
  if (params.get('tab') === 'v3') return {ver: 'v3', hash: ''};
  if (hash && one('#panel-v2 ' + hash)) return {ver: 'v2', hash};
  return {ver: 'v2', hash: ''};
}

versionTabs.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.versionTab === activeVersion) {
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }
    switchVersion(btn.dataset.versionTab, {updateUrl: true, scrollTop: true});
  });
  btn.addEventListener('keydown', event => {
    const map = {ArrowLeft: -1, ArrowRight: 1, Home: 'start', End: 'end'};
    if (!(event.key in map)) return;
    event.preventDefault();
    const nextIdx = map[event.key] === 'start'
      ? 0
      : map[event.key] === 'end'
        ? versionTabs.length - 1
        : (idx + versionTabs.length + map[event.key]) % versionTabs.length;
    const target = versionTabs[nextIdx];
    target.focus();
    switchVersion(target.dataset.versionTab, {updateUrl: true, scrollTop: true});
  });
});

all('[data-switch-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    switchVersion(btn.dataset.switchTab, {updateUrl: true, scrollTop: true});
  });
});

window.addEventListener('hashchange', () => {
  const loc = resolveVersionFromLocation();
  if (loc.ver !== activeVersion) {
    switchVersion(loc.ver, {updateUrl: false, targetHash: loc.hash});
  } else {
    currentSection();
  }
});

const initLoc = resolveVersionFromLocation();
switchVersion(initLoc.ver, {updateUrl: false, targetHash: initLoc.hash});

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
const stepTotal = all('[data-step]').length;
const formatStep = (idx) => String(idx + 1).padStart(2, '0') + ' / ' + String(stepTotal).padStart(2, '0');
bindGroup('[data-step]', index => {
  all('.terminal article').forEach((el, i) => { el.hidden = i !== index; });
  one('#step-counter').textContent = formatStep(index);
});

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
  let reset;
  button.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(paragraph.textContent);
      copied = true;
    } catch {
      selectSnippet(paragraph);
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      if (copied) window.getSelection().removeAllRanges();
    }
    button.classList.toggle('copied', copied);
    button.querySelector('use').setAttribute('href', copied ? '#i-check' : '#i-copy');
    button.querySelector('span').textContent = copied ? '已复制' : '请手动复制';
    one('#notice').textContent = copied ? '示例已复制' : '文字已选中，请手动复制';
    clearTimeout(reset);
    reset = setTimeout(() => {
      button.classList.remove('copied');
      button.querySelector('use').setAttribute('href', '#i-copy');
      button.querySelector('span').textContent = '复制';
      one('#notice').textContent = '';
    }, 2200);
  });
  snippet.appendChild(button);
});

// 离线包已经在本地，下载按钮只在网站上显示。
if (location.protocol === 'file:') document.querySelector('.footer .offline')?.remove();
