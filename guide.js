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
  ['这台机器人做过什么？', '知识库把每台机器的能力、操作限制和历史记录整理成手册。先区分真机做过的动作、仅有代码的节点，以及从别的机器借来的经验。'],
  ['现有动作能拼成流程吗？', '用 talk2dag 把识别、抓取、放下等动作按顺序连起来。先校验流程，再用本地假机器人试跑，找出缺少的节点。'],
  ['动作到底做成了吗？', 'robot-dev 检查授权、占用和状态后，才允许提交真机任务。每一步都核对读数和现场画面。程序返回成功，仍需确认物体的位置和姿态。'],
  ['下次怎样重复这个任务？', '先把流程和运行条件存成草稿，记录每次实物结果。满足转正条件并由你确认后，可以按固定流程复用。新发现的限制也要写回手册。']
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
}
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
