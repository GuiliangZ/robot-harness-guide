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
  ['Auto-SysID · 15 分钟自动体检与档案解耦', '新机先运行自动体检脚本，量出关节滞后、镜头畸变 k1、手眼偏移与底盘刹车响应，直接写入单机档案与 harness_kb。策略代码严禁写死单机参数；传感器缺失时按能力清单自动降级。'],
  ['Agent 主导拖动示教 + 三态轻仿真', '遇上绕障或贴边抠取等刁钻动作，直接跟 Agent 对话即可：Agent 切入原生 drag / manual 模式主导全场、边聊边自动打标存 note，并顺手代控夹爪与导轨；随后泛化成闭环并在轻仿真与“翻车博物馆”先跑通。'],
  ['双进程隔离 · 50 Hz 无感安全闭环代理', '机器人本机采用双进程隔离：安全代理像墙上电闸常驻，唯一持有硬件租约并守住 3 根保险丝；策略子进程跑在机器人本机，3 秒热重载不丢租约、策略崩溃也不挂代理。'],
  ['技能打包 · 0-Agent 跨机复跑与 talk2dag 桥接', '验证稳定的闭环技能发布进技能仓后，同型机器跑完 Auto-SysID 即可 0 改代码、0-Agent 直接运行。通过薄桥接器与 RoboSkillServer 自动交接租约，挂回 talk2dag 网页拼流或一行 CLI 复跑。']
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
