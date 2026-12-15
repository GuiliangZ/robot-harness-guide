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
const sections = links.map(a => one(a.hash));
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
  ['harness_kb · 找到可信依据', '根据任务选择机器手册与技能卡，区分可用节点、未核实的代码行为和本机实测记录。得到可复用的动作、前置条件和待验证清单。'],
  ['talk2dag · 定义先后关系', '用节点连接识别、匹配、导航和抓取。提交前检查参数与上下游输入是否匹配，再通过试编译、预检或本地假机器人检查流程。'],
  ['任务执行与电机直驱', '开发阶段，普通开工包含逐步控制。大模型自主选择执行方式，既可以用 robot-dev 提交并跟踪任务，也可以通过 SDK 直接驱动所有底层电机，根据反馈调整动作。'],
  ['技能包 · 固化已验证的流程', '把流程、运行时变量、设备前提、验收方法和运行记录一起保存。用户根据实物标记结果。得到确认并满足转正条件后，可按固定步骤重复运行。']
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
bindGroup('[data-skill]', index => {
  all('.cards article').forEach((el, i) => { el.hidden = i !== index; });
});
bindGroup('[data-flow]', index => {
  output.querySelector('h3').textContent = flowText[index][0];
  output.querySelector('p').textContent = flowText[index][1];
});
bindGroup('[data-step]', index => {
  all('.terminal article').forEach((el, i) => { el.hidden = i !== index; });
  one('#step-counter').textContent = '0' + (index + 1) + ' / 04';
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
