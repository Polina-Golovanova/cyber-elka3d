const cv = document.getElementById('cv');

/*
  alpha: false делает canvas полностью непрозрачным.
  Это помогает убрать прозрачность фона и объектов.
*/
const ctx = cv.getContext('2d', {
  alpha: false
});

const W = cv.width;
const H = cv.height;

const F = 8;
const EYE = 10;
const PXY = 95;

// Всегда рисуем обычными непрозрачными цветами
ctx.globalAlpha = 1;
ctx.globalCompositeOperation = 'source-over';

// --------------------------------------------------
// Ёлка: ярусы
// --------------------------------------------------

const tiers = [
  { r: 4.2, y0: 0.0, h: 2.2, color: '#176b27' },
  { r: 3.2, y0: 1.8, h: 2.0, color: '#1f7a2d' },
  { r: 2.3, y0: 3.4, h: 1.8, color: '#258a35' },
  { r: 1.4, y0: 4.8, h: 1.6, color: '#319b40' }
];

const TOP_Y = 6.4;

function radiusAt(y) {
  for (const tier of tiers) {
    if (y >= tier.y0 && y <= tier.y0 + tier.h) {
      return tier.r * (
        1 - ((y - tier.y0) / tier.h) * 0.75
      );
    }
  }

  return 0.5;
}

// --------------------------------------------------
// Шарики-календарь
// --------------------------------------------------

const balls = [];

for (let i = 0; i < 31; i++) {
  const t = i / 30;

  const y = -0.3 + t * (TOP_Y - 0.5);
  const r = radiusAt(y) * 1.12 + 0.15;
  const a = t * Math.PI * 4;

  balls.push({
    x: r * Math.cos(a),
    y,
    z: r * Math.sin(a),

    num: i + 1,
    lit: false,
    phase: i * 0.4,

    sx: 0,
    sy: 0,
    sr: 0
  });
}

// --------------------------------------------------
// Мини-квесты
// --------------------------------------------------

const QUESTIONS = [
  {
    q: 'Кто приносит подарки на Новый год?',
    a: ['дед мороз', 'дедушка мороз', 'санта']
  },
  {
    q: 'Как зовут внучку Деда Мороза?',
    a: ['снегурочка']
  },
  {
    q: 'Из чего лепят снеговика?',
    a: ['снег', 'из снега']
  },
  {
    q: 'Месяц, с которого начинается год?',
    a: ['январь']
  },
  {
    q: 'Что зажигают на ёлке вечерами?',
    a: ['гирлянда', 'огоньки', 'гирлянду']
  },
  {
    q: 'Какого цвета снег?',
    a: ['белый', 'белого', 'белым']
  },
  {
    q: 'Что происходит со льдом в тепле?',
    a: ['тает', 'растает', 'таять']
  },
  {
    q: 'Кто тянет сани Деда Мороза?',
    a: ['олени', 'олень', 'северные олени']
  },
  {
    q: 'Что кладут под ёлку?',
    a: ['подарки', 'подарок']
  },
  {
    q: 'Как называется ёлочная игрушка-кругляш?',
    a: ['шар', 'шарик', 'бусина']
  },
  {
    q: 'Песня про что? «В лесу родилась…»',
    a: ['ёлка', 'елка', 'ёлочка', 'елочка']
  },
  {
    q: 'Сколько дней в декабре?',
    a: ['31', 'тридцать один']
  },
  {
    q: 'На чём дети зимой катаются с горки?',
    a: ['санках', 'санки']
  },
  {
    q: 'Какой сейчас год по этому календарю на ёлке?',
    a: ['2026']
  },
  {
    q: 'Чем пахнет хвоя?',
    a: ['ёлка', 'хвоя', 'ель', 'сосна']
  },
  {
    q: 'Крыша обледенела, с крыши свисают…',
    a: ['сосульки', 'сосулька', 'ледышки']
  }
];

const quest = document.getElementById('quest');
const dayTitle = document.getElementById('dayTitle');
const question = document.getElementById('question');
const answerInput = document.getElementById('answer');
const message = document.getElementById('msg');

let activeBall = null;

// --------------------------------------------------
// Окно квеста
// --------------------------------------------------

function normalizeAnswer(value) {
  return value
    .trim()
    .toLowerCase()
    .replaceAll('ё', 'е');
}

function openQuest(ball) {
  if (ball.lit) {
    flashMessage('Этот шарик уже зажжён ✨');
    return;
  }

  activeBall = ball;

  const currentQuestion =
    QUESTIONS[(ball.num - 1) % QUESTIONS.length];

  dayTitle.textContent = `Шарик №${ball.num} из 31`;
  question.textContent = currentQuestion.q;

  message.textContent = '';
  message.style.color = '#ff7788';

  answerInput.value = '';

  quest.style.display = 'flex';

  setTimeout(() => {
    answerInput.focus();
  }, 50);
}

function closeQuest() {
  quest.style.display = 'none';
  activeBall = null;
}

function checkAnswer() {
  if (!activeBall) {
    return;
  }

  const userAnswer = normalizeAnswer(answerInput.value);

  const currentQuestion =
    QUESTIONS[(activeBall.num - 1) % QUESTIONS.length];

  const isCorrect = currentQuestion.a.some(answer => {
    return normalizeAnswer(answer) === userAnswer;
  });

  if (isCorrect) {
    activeBall.lit = true;

    closeQuest();
    updateProgress();
  } else {
    message.textContent = 'Не то… Попробуй ещё!';
    message.style.color = '#ff7788';
  }
}

function flashMessage(text) {
  message.textContent = text;
  message.style.color = '#ffd700';

  setTimeout(() => {
    message.textContent = '';
  }, 1500);
}

document.getElementById('ok').addEventListener('click', checkAnswer);
document.getElementById('close').addEventListener('click', closeQuest);

answerInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    checkAnswer();
  }
});

quest.addEventListener('click', event => {
  if (event.target === quest) {
    closeQuest();
  }
});

function updateProgress() {
  const litCount = balls.filter(ball => ball.lit).length;

  document.getElementById('panel').textContent =
    `Зажжено: ${litCount} из 31`;
}

// --------------------------------------------------
// 3D-проекция
// --------------------------------------------------

let angle = 0;
let targetSpeed = 0.4;

function project(x, y, z) {
  const cosAngle = Math.cos(angle);
  const sinAngle = Math.sin(angle);

  const rotatedX = x * cosAngle - z * sinAngle;
  const rotatedZ = x * sinAngle + z * cosAngle;

  const scale = F / (F + rotatedZ + EYE);

  return {
    sx: W / 2 + rotatedX * scale * PXY,
    sy: H * 0.60 - (y - 2) * scale * PXY,
    s: scale,
    z: rotatedZ
  };
}

// --------------------------------------------------
// Выпуклая оболочка
// --------------------------------------------------

function hullFill(points, fillColor) {
  if (points.length < 3) {
    return;
  }

  const sortedPoints = points
    .slice()
    .sort((a, b) => {
      return a.sx - b.sx || a.sy - b.sy;
    });

  function cross(o, a, b) {
    return (
      (a.sx - o.sx) * (b.sy - o.sy) -
      (a.sy - o.sy) * (b.sx - o.sx)
    );
  }

  const lower = [];
  const upper = [];

  for (const point of sortedPoints) {
    while (
      lower.length >= 2 &&
      cross(
        lower[lower.length - 2],
        lower[lower.length - 1],
        point
      ) <= 0
    ) {
      lower.pop();
    }

    lower.push(point);
  }

  for (let i = sortedPoints.length - 1; i >= 0; i--) {
    const point = sortedPoints[i];

    while (
      upper.length >= 2 &&
      cross(
        upper[upper.length - 2],
        upper[upper.length - 1],
        point
      ) <= 0
    ) {
      upper.pop();
    }

    upper.push(point);
  }

  const hull = lower.concat(upper.slice(1, -1));

  ctx.save();

  // Принудительно убираем прозрачность
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = fillColor;

  ctx.beginPath();
  ctx.moveTo(hull[0].sx, hull[0].sy);

  for (const point of hull.slice(1)) {
    ctx.lineTo(point.sx, point.sy);
  }

  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// --------------------------------------------------
// Снег
// --------------------------------------------------

const snow = [];

for (let i = 0; i < 180; i++) {
  snow.push({
    x: Math.random() * 26 - 13,
    y: Math.random() * 15 - 2,
    z: Math.random() * 26 - 13,
    s: Math.random() * 1.5 + 0.7
  });
}

// --------------------------------------------------
// Управление мышью
// --------------------------------------------------

cv.addEventListener('mousemove', event => {
  const rect = cv.getBoundingClientRect();

  const mouseX =
    (event.clientX - rect.left) / rect.width;

  targetSpeed = (mouseX - 0.5) * 3;
});

cv.addEventListener('click', event => {
  const rect = cv.getBoundingClientRect();

  const mouseX =
    (event.clientX - rect.left) * (W / rect.width);

  const mouseY =
    (event.clientY - rect.top) * (H / rect.height);

  let bestBall = null;
  let bestDistance = Infinity;

  for (const ball of balls) {
    const distance = Math.hypot(
      mouseX - ball.sx,
      mouseY - ball.sy
    );

    if (
      distance < ball.sr * 1.8 &&
      distance < bestDistance
    ) {
      bestBall = ball;
      bestDistance = distance;
    }
  }

  if (bestBall) {
    openQuest(bestBall);
  }
});

// --------------------------------------------------
// Отрисовка
// --------------------------------------------------

let lastTime = performance.now();

function drawFrame(currentTime) {
  const deltaTime = Math.min(
    0.05,
    (currentTime - lastTime) / 1000
  );

  lastTime = currentTime;

  angle += targetSpeed * deltaTime;

  const time = currentTime / 1000;

  // Движение снега
  for (const flake of snow) {
    flake.y -= flake.s * deltaTime;

    if (flake.y < -1) {
      flake.y = 13;
      flake.x = Math.random() * 26 - 13;
      flake.z = Math.random() * 26 - 13;
    }
  }

  // Непрозрачный фон
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#0a0a28';
  ctx.fillRect(0, 0, W, H);

  // Земля
  const ground = [];

  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;

    ground.push(
      project(
        11 * Math.cos(a),
        -1.15,
        11 * Math.sin(a)
      )
    );
  }

  hullFill(ground, '#1a2a4a');

  // Ствол
  const trunk = [];

  const trunkPoints = [
    [-0.55, -1.4, -0.55],
    [0.55, -1.4, -0.55],
    [0.55, -1.4, 0.55],
    [-0.55, -1.4, 0.55],

    [-0.55, 0, -0.55],
    [0.55, 0, -0.55],
    [0.55, 0, 0.55],
    [-0.55, 0, 0.55]
  ];

  for (const [x, y, z] of trunkPoints) {
    trunk.push(project(x, y, z));
  }

  hullFill(trunk, '#5a2d14');

  // Непрозрачные ярусы ёлки
  for (const tier of tiers) {
    const points = [];

    for (const level of [0, 0.45, 0.9]) {
      const radius = tier.r * (1 - level * 0.75);
      const y = tier.y0 + level * tier.h;

      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;

        points.push(
          project(
            radius * Math.cos(a),
            y,
            radius * Math.sin(a)
          )
        );
      }
    }

    points.push(
      project(0, tier.y0 + tier.h, 0)
    );

    hullFill(points, tier.color);
  }

  // Шарики: дальние рисуются первыми
  const projectedBalls = balls
    .map(ball => {
      const point = project(
        ball.x,
        ball.y,
        ball.z
      );

      ball.sx = point.sx;
      ball.sy = point.sy;
      ball.sr = 0.34 * point.s * PXY;

      return {
        ball,
        z: point.z
      };
    })
    .sort((a, b) => b.z - a.z);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const item of projectedBalls) {
    const ball = item.ball;

    const pulse = ball.lit
      ? 1 + 0.15 * Math.sin(time * 3 + ball.phase)
      : 1;

    const radius = Math.max(
      2,
      ball.sr * pulse
    );

    if (ball.lit) {
      const glow = ctx.createRadialGradient(
        ball.sx,
        ball.sy,
        0,
        ball.sx,
        ball.sy,
        radius * 2.2
      );

      glow.addColorStop(
        0,
        'rgba(255, 230, 120, 0.9)'
      );

      glow.addColorStop(
        1,
        'rgba(255, 230, 120, 0)'
      );

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(
        ball.sx,
        ball.sy,
        radius * 2.2,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.fillStyle = '#ffdd55';
    } else {
      const colors = [
        '#e03050',
        '#30a0e0',
        '#c8c8c8'
      ];

      ctx.fillStyle =
        colors[ball.num % colors.length];
    }

    ctx.beginPath();
    ctx.arc(
      ball.sx,
      ball.sy,
      radius,
      0,
      Math.PI * 2
    );
    ctx.fill();

    if (radius > 5) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `${Math.round(radius)}px sans-serif`;

      ctx.fillText(
        ball.num,
        ball.sx,
        ball.sy
      );
    }
  }

  // Снег
  for (const flake of snow) {
    const point = project(
      flake.x,
      flake.y,
      flake.z
    );

    ctx.beginPath();
    ctx.arc(
      point.sx,
      point.sy,
      Math.max(0.5, 0.09 * point.s * PXY),
      0,
      Math.PI * 2
    );

    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // Звезда
  const star = project(
    0,
    TOP_Y + 0.2,
    0
  );

  ctx.beginPath();

  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0
      ? 0.55
      : 0.25;

    const a =
      -Math.PI / 2 +
      i * Math.PI / 5;

    const x =
      star.sx +
      Math.cos(a) * radius * star.s * PXY;

    const y =
      star.sy +
      Math.sin(a) * radius * star.s * PXY;

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.closePath();

  ctx.fillStyle = '#ffd700';
  ctx.fill();

  requestAnimationFrame(drawFrame);
}

requestAnimationFrame(drawFrame);