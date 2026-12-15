'use strict';

// Illustrations only. The pose, readings and captions all come from the same
// normalized time, so moving the slider needs no timers or queued transitions.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const between = (t, start, end) => Math.max(0, Math.min(1, (t - start) / (end - start)));
  function ease(t, start, end) {
    const x = between(t, start, end);
    return x * x * (3 - 2 * x);
  }
  function move(node, x, y, extra = '') {
    node.setAttribute('transform', 'translate(' + x + ' ' + y + ')' + extra);
  }
  function write(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }

  function player(id, duration, stops, setup) {
    const root = document.getElementById(id);
    const title = root.querySelector('h3').textContent;
    const caption = root.querySelector('figcaption');
    caption.append(document.getElementById('playback').content.cloneNode(true));
    const toggle = root.querySelector('.play-toggle');
    const rewind = root.querySelector('.rewind');
    const range = root.querySelector('input');
    const heading = root.querySelector('.demo-explain h4');
    const detail = root.querySelector('.demo-explain p');
    const variants = [...root.querySelectorAll('.variants button')];
    const frame = setup(root);
    const max = Number(range.max);
    let t = 0;
    let selected = 0;
    let running = false;
    let touched = false;
    let startTime, request;

    range.setAttribute('aria-label', title + ' 演示进度');
    rewind.setAttribute('aria-label', '回到起点 · ' + title);
    function controls() {
      const step = reduced.matches;
      const action = t === 1 ? '重播' : step ? '下一步' : running ? '暂停' : t > 0 ? '继续' : '播放';
      const icon = t === 1 ? 'replay' : step ? 'next' : running ? 'pause' : 'play';
      write(toggle.querySelector('span'), action);
      toggle.querySelector('use').setAttribute('href', '#i-' + icon);
      toggle.setAttribute('aria-label', action + ' · ' + title);
    }
    function draw(value) {
      t = Math.max(0, Math.min(1, value));
      const [label, explanation, result] = frame(t, selected);
      if (root.dataset.result !== result) {
        if (result) root.dataset.result = result;
        else delete root.dataset.result;
      }
      write(heading, label);
      write(detail, explanation);
      range.value = String(Math.round(t * max));
      range.setAttribute('aria-valuetext', Math.round(t * 100) + '% · ' + label);
    }
    function tick(now) {
      draw((now - startTime) / duration);
      if (t === 1) {
        running = false;
        controls();
      } else {
        request = requestAnimationFrame(tick);
      }
    }
    function pause() {
      cancelAnimationFrame(request);
      running = false;
      controls();
    }
    function play() {
      if (running || reduced.matches) return;
      running = true;
      startTime = performance.now() - t * duration;
      controls();
      request = requestAnimationFrame(tick);
    }
    function restart() {
      touched = true;
      pause();
      draw(0);
      if (reduced.matches) controls();
      else play();
    }
    toggle.addEventListener('click', () => {
      touched = true;
      if (t === 1) return restart();
      if (reduced.matches) {
        draw(stops.find(value => value > t) ?? 1);
        controls();
      } else if (running) pause();
      else play();
    });
    rewind.addEventListener('click', () => {
      touched = true;
      pause();
      draw(0);
      controls();
    });
    range.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      range.valueAsNumber += ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -50 : 50;
      range.dispatchEvent(new Event('input'));
    });
    range.addEventListener('input', () => {
      touched = true;
      pause();
      draw(Number(range.value) / max);
      controls();
    });
    variants.forEach((button, index) => {
      button.addEventListener('click', () => {
        selected = index;
        variants.forEach((other, i) => other.setAttribute('aria-pressed', String(i === index)));
        restart();
      });
      button.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const next = variants[(index + (event.key === 'ArrowRight' ? 1 : -1) + variants.length) % variants.length];
        next.focus();
        next.click();
      });
    });
    reduced.addEventListener('change', () => {
      touched = true;
      pause();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && running) pause();
    });
    root.hidden = false;
    draw(0);
    controls();
    if ('IntersectionObserver' in window) {
      // One preview per lesson. Scrolling never restarts a paused animation.
      new IntersectionObserver(([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= .45;
        if (!entry.isIntersecting && running) pause();
        if (visible && !touched && !document.hidden && !reduced.matches) {
          touched = true;
          play();
        }
      }, {threshold:[0, .45]}).observe(root);
    }
  }

  player('match-demo', 8400, [.35, .52, .71, 1], root => {
    const scan = root.querySelector('.scan-light');
    const boxes = [...root.querySelectorAll('.candidate')];
    const wire = root.querySelector('.result-wire');
    const payload = root.querySelector('.payload-label');
    const tokens = [...root.querySelectorAll('.priority li')];
    const pipeline = [...document.querySelectorAll('.pipeline > div')];
    const goods = ['蓝袋', '橙罐', '绿盒'];
    const lists = [['紫盒', '蓝袋', '橙罐'], ['紫盒', '橙罐', '蓝袋'], ['紫盒', '红瓶']];
    const paths = [wire.getAttribute('d'), 'M280 219V262'];
    return (t, selected) => {
      const list = lists[selected];
      const match = list.find(name => goods.includes(name));
      const box = goods.indexOf(match);
      const step = t < .36 ? 0 : t < .54 ? 1 : t < .75 ? 2 : 3;
      const routed = step === 3 && box >= 0;
      const result = t >= .86;
      const scanned = between(t, .015, .34);
      move(scan, 25 + 514 * scanned, 0);
      scan.style.opacity = Math.min(between(t, .01, .04), 1 - between(t, .3, .35));
      boxes.forEach((el, i) => {
        const reveal = .045 + i * .104;
        const detected = ease(t, reveal, reveal + .08);
        const dim = box !== i ? ease(t, .54, .64) : 0;
        el.style.opacity = (.32 + .68 * detected) * (1 - dim * .75);
        el.classList.toggle('selected', i === box && step >= 2);
      });
      tokens.forEach((el, i) => {
        el.hidden = i >= list.length;
        write(el, list[i] || '');
        el.classList.toggle('missing', step > i && !goods.includes(list[i]));
        el.classList.toggle('found', step >= 2 && list[i] === match);
      });
      pipeline.forEach((el, i) => el.classList.toggle('lit', i === (routed ? 2 : step === 0 ? 0 : 1)));
      wire.setAttribute('d', paths[box] || paths[0]);
      wire.setAttribute('stroke-dashoffset', routed ? 1 - ease(t, .72, .86) : 1);
      const tag = 'ABC'[box];
      write(payload, result ? (routed ? '图 027 + 框 ' + tag + '  →  抓取' : '无匹配  ·  跳过抓取') :
        step === 0 ? '识别候选物' : step === 1 ? '查找紫盒' : '查找' + list[1]);
      if (step === 0) return ['01  识别候选物', '相机只拍一次。记录这张参考图和每件物品的候选框，换清单时仍使用同一帧。'];
      if (step === 1) return ['02  第一项没有找到', '这张图里没有紫盒。保留识别结果，继续按清单顺序查找' + list[1] + '。'];
      if (!result) return match
        ? ['02  匹配到' + match, '候选框 ' + tag + ' 对应' + match + '。找到第一件符合要求的物品后，就不用再查后面的选项。']
        : ['02  第二项也没有找到', '候选里也没有红瓶。三件物品都不符合要求，不能随便选一个框。'];
      return match
        ? ['03  把框 ' + tag + ' 和参考图交给抓取', '切换优先级再看一次。选中的框会变，识别和抓取两个节点都可以复用。', 'ok']
        : ['03  没有目标，流程在这里结束', '匹配节点不输出目标框，跳过抓取和验收。可以先检查清单或重新取图。', 'miss'];
    };
  });

  // The same pad spacing drives the jaw positions and the opening trace.
  // Both cans have the same width, so the two grasps yield identical traces.
  function readings(t, missed) {
    const gap = 112 - (missed ? 108 : 40) * ease(t, .37, missed ? .62 : .51);
    const force = missed ? 0 : .85 * ease(t, .5, .56) - .22 * ease(t, .56, .63);
    return {gap, force};
  }
  player('grip-demo', 7600, [.22, .36, .56, .79, 1], root => {
    const claw = root.querySelector('.claw');
    const left = root.querySelector('.jaw-left');
    const right = root.querySelector('.jaw-right');
    const contact = [...root.querySelectorAll('.contact')];
    const cans = [...root.querySelectorAll('.grip-object')];
    const shadows = [root.querySelector('.orange-shadow'), root.querySelector('.mint-shadow')];
    const target = root.querySelector('#grip-reticle');
    const cursor = root.querySelector('.timeline');
    const tracks = [root.querySelector('.gap-trace'), root.querySelector('.force-trace')];
    const positions = [132, 280, 428];
    const y = (i, sample) => i === 0 ? 43 - sample.gap / 112 * 34 : 46 - sample.force * 25;
    // Samples are illustrative relative changes, not calibrated measurements.
    const plots = [false, true].map(missed => tracks.map((_, i) =>
      Array.from({length:171}, (_, n) => (n ? 'L' : 'M') + (n * 2) + ' ' + y(i, readings(n / 170, missed)).toFixed(2))
    ));
    return (t, selected) => {
      const missed = selected === 1;
      const x = 280 + (positions[selected] - 280) * ease(t, 0, .2);
      const lift = 86 * ease(t, .64, .88);
      const down = 103 * ease(t, .2, .37) - lift;
      const sample = readings(t, missed);
      move(claw, x, down);
      move(left, -sample.gap / 2, 0);
      move(right, sample.gap / 2, 0, ' scale(-1 1)');
      contact.forEach(el => el.style.opacity = sample.force);
      cans.forEach((el, i) => {
        const amount = selected === i * 2 ? lift : 0;
        move(el, positions[i * 2], 235 - amount);
        shadows[i].setAttribute('opacity', .54 - amount * .004);
      });
      move(target, positions[0], 235 - (selected === 0 ? lift : 0));
      target.setAttribute('stroke', selected === 0 && t >= .88 ? '#62edca' : '#ffca77');
      target.setAttribute('opacity', between(t, .84, .88));
      move(cursor, t * 340, 0);
      tracks.forEach((line, i) => {
        const samplePoints = plots[Number(missed)][i].slice(0, Math.floor(t * 170) + 1);
        line.setAttribute('d', samplePoints.join('') + 'L' + (t * 340) + ' ' + y(i, sample));
      });
      if (t < .2) return ['01  找到橙罐', '目标是左侧的橙罐。先看夹爪是否对准，再观察开度和受力如何变化。'];
      if (t < .37) return ['02  夹爪下降', missed ? '夹爪对着两只罐子之间的空隙。看看接下来合爪时指垫有没有受力。' :
        '夹爪保持张开。开度曲线接近水平，指垫尚未碰到罐身。'];
      if (t < .64) return ['03  观察合爪', missed ? '开度减小，指垫受力却没有明显变化。要结合画面再判断有没有夹住。' :
        '接触罐身后，开度不再减小，指垫受力上升。单凭这两条曲线能认出罐子吗？'];
      if (t < .88) return ['04  抬起后看画面', '留意哪只罐子离开了桌面。程序完成动作后，还要核对提起的是不是目标。'];
      return [
        ['验收通过 · 拿到了橙罐', '橙罐随夹爪提起，青罐还在桌上。试试「拿错」，对比两次夹持的曲线。', 'ok'],
        ['验收未通过 · 夹空了', '合爪动作完成，但两只罐子都留在桌上。先检查目标框与实际位置是否一致。', 'miss'],
        ['验收未通过 · 拿到了青罐', '开度和受力曲线与拿对时相同。画面显示橙罐仍在桌上，需要复查选框。', 'miss']
      ][selected];
    };
  });
  document.querySelectorAll('.demo-link').forEach(link => { link.hidden = false; });
})();
