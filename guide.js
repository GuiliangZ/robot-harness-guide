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
  ['02 · 先在自己电脑离线仿真，跑通九成再上机', 'AI 写完策略代码后，直接在本地轻仿真和历史“翻车博物馆”里反复压测，比如物体被推偏、桌面变高、传感器临时掉线，不用天天守着真机排队。'],
  ['03 ·【可选】难用嘴讲清的动作，边手拖边聊天教给 AI', '常规任务可直接跳过这一步；只有遇上绕开障碍物、贴桌轻抠等刁钻动作时，才双手握着机械臂示范，边拖边喊它记关键点、帮忙降导轨或合爪，最后直接转成闭环代码。'],
  ['04 · 真机安全“电闸”保底，引导式迭代 + 3 秒热重载', '上真机后，底层安全代理像墙上电闸常驻守着防撞和 0.2 秒刹停不松爪；开启 iterate 迭代闭环后，每轮自动拍前后对比图防“假成功”，失败自动分诊是 AI 3 秒热重载自修，还是引导人一步步配合改进。'],
  ['05 · 打包交付成品，换台同型机器不用 AI 直接复跑', '新机器花 15 分钟跑完自动体检后，同一份技能包不用改代码、也不用再开 AI 对话框，命令行一行直接跑，或者挂进 talk2dag 网页点按钮反复运行。']
];
const v3Output = one('#v3-flow-output');
const v3FlowText = v3Output ? [
  [v3Output.querySelector('h3').textContent, v3Output.querySelector('p').textContent],
  ['02 · 试跑黑匣子与示教自动转成抗缺失训练集', '前面试跑存下的黑匣子、手拖示教和翻车片段不再只用来验尸，自动抽成相对坐标数据集并做伪标注与增广；训练时故意遮住部分传感通道（Modality Dropout），换台缺传感器的机器也照常稳跑。'],
  ['03 · 机端算力互斥锁保护下，GPU 几十秒原地炼出 3 类小模型', '机械臂动时锁死训练、只做推理；停稳空闲才放行机端 GPU 快训，吃缓存特征几十秒炼出“视觉定位头 + 实时判别器 + 末端残差”3 个轻量模型，绝不拖垮 50 Hz 控制心跳。'],
  ['04 · 数学优化器在安全框内自主冲刺（最多 20 轮，防退化秒回滚）', 'Agent 定大方向，连续参数和残差交给贝叶斯优化 / CMA-ES / Bandit 在 ±4 cm / ±0.2 rad / ±10 N 安全框内自主试错；遇陌生画面平滑退回纯代码，连退 2 次亚百毫秒回滚 Champion，连触急停 2 次立刻叫人。'],
  ['05 · 每次真机跑完都反哺仿真与账本，下个 Demo 起步更快', '黑匣子顺手喂给 Neural-SysID 拟合残差动力学校准仿真器（越跑越像真机），有效配方记入探索账本并脱敏联动 fix-bank，下一次做新任务直接热启动。']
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
