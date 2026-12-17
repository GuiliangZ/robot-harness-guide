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
const sections = links.map(a => one(a.hash)).filter(Boolean);
function currentSection() {
  const line = one('.header').offsetHeight + 52;
  let current = -1;
  sections.forEach((s, i) => {
    if (s.getBoundingClientRect().top <= line) current = i;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) {
    current = links.length - 1;
  }
  links.forEach((a, i) => {
    if (i === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', currentSection, {passive:true});
window.addEventListener('resize', currentSection);
currentSection();

const output = one('#flow-output');
const flowText = [
  [output.querySelector('h3').textContent, output.querySelector('p').textContent],
  ['02 · 先在自己电脑离线仿真，跑通九成再上机', 'AI 写完策略代码后，直接在本地轻仿真和历史“翻车博物馆”里反复压测，比如物体被推偏、桌面变高、传感器临时掉线，不用天天守着真机排队。'],
  ['03 ·【可选】难用嘴讲清的动作，边手拖边聊天教给 AI', '常规任务可直接跳过这一步；只有遇上绕开障碍物、贴桌轻抠等刁钻动作时，才双手握着机械臂示范，边拖边喊它记关键点、帮忙降导轨或合爪，最后直接转成闭环代码。'],
  ['04 · 真机安全“电闸”保底，引导式迭代 + 3 秒热重载', '上真机后，底层安全代理像墙上电闸常驻守着防撞和 0.2 秒刹停不松爪；开启 iterate 迭代闭环后，每轮自动拍前后对比图防“假成功”，失败自动分诊是 AI 3 秒热重载自修，还是引导人一步步配合改进。'],
  ['05 · 打包交付成品，换台同型机器不用 AI 直接复跑', '新机器花 15 分钟跑完自动体检后，同一份技能包不用改代码、也不用再开 AI 对话框，命令行一行直接跑，或者挂进 talk2dag 网页点按钮反复运行。']
];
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
