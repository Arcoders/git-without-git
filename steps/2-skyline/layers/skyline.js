// Three rows of buildings, their windows, and a neon sign that is always open.
const rows = [
  { count: 26, min: 0.3, max: 0.66, color: "#4b2357", isLit: false },
  { count: 17, min: 0.26, max: 0.6, color: "#2a1840", isLit: true },
  { count: 11, min: 0.16, max: 0.47, color: "#120e20", isLit: true },
];
const windowSize = 6;
const windowGap = 15;
const groundLevel = 0.88;

const clamp = (value) => Math.min(1, Math.max(0, value));

// The same "random" number for the same building, every time.
function luck(...seeds) {
  const wave =
    Math.sin(seeds.reduce((sum, seed) => sum * 57.3 + seed, 1)) * 1e4;
  return wave - Math.floor(wave);
}

// How much of a building is standing. They rise with a small bounce, and sink.
function standing(life, isFalling, delay) {
  if (isFalling) return clamp((life - 0.28 - delay * 0.2) / 0.3) ** 0.6;
  const rise = clamp((life - delay * 0.35) / 0.35) - 1;
  return 1 + 2.7 * rise ** 3 + 1.7 * rise ** 2;
}

function drawWindows(pen, box, seed, time, lights) {
  const columns = Math.floor((box.width - 12) / windowGap);
  const floors = Math.floor((box.height - 18) / windowGap);
  for (let floor = 0; floor < floors; floor++) {
    for (let column = 0; column < columns; column++) {
      const chance = luck(seed, floor, column);
      const blink = Math.floor(time / 3 + chance * 40) % 29 === 0;
      if (chance < 0.5 || blink || luck(column, floor, seed) > lights) continue;
      pen.fillStyle = chance > 0.93 ? "#3df5ff" : "#ffcf7a";
      pen.fillRect(
        box.left + 9 + column * windowGap,
        box.top + 12 + floor * windowGap,
        windowSize,
        windowSize + 2,
      );
    }
  }
}

function drawRoof(pen, box, seed) {
  const middle = box.left + box.width / 2;
  if (seed % 3 === 0) pen.fillRect(middle - 2, box.top - 46, 4, 46);
  if (seed % 3 === 1) {
    pen.fillRect(box.left + box.width * 0.2, box.top - 16, box.width * 0.6, 16);
  }
}

function drawSign(pen, x, y, size, time, isOn) {
  if (!isOn) return;
  const buzz = Math.sin(time * 9) + Math.sin(time * 23) > -1.7;
  pen.save();
  pen.font = `800 ${size}px ui-monospace, Menlo, monospace`;
  pen.textAlign = "center";
  pen.fillStyle = buzz ? "#d4ff5c" : "#5d7a26";
  pen.shadowColor = "#c6ff3d";
  pen.shadowBlur = buzz ? 38 : 0;
  pen.fillText("OPEN 24H", x, y);
  pen.fillText("OPEN 24H", x, y);
  pen.restore();
}

// The sign flickers before it settles, and it's the last light to go out.
function isSignOn(life, isFalling) {
  if (life >= 1) return true;
  if (!isFalling) return life > 0.95 || (life > 0.86 && (life * 100) % 4 > 2);
  return life > 0.1 || (life > 0.02 && (life * 100) % 3 > 1.2);
}

export function draw(pen, width, height, time, life, isFalling) {
  const ground = height * groundLevel;
  const shake = isFalling && life > 0.25 && life < 0.75 ? 5 : 0;
  const lights = isFalling
    ? clamp((life - 0.72) / 0.2)
    : clamp((life - 0.5) / 0.4);

  pen.save();
  pen.beginPath();
  pen.rect(0, 0, width, ground);
  pen.clip();
  pen.translate(Math.sin(life * 400) * shake, Math.cos(life * 310) * shake);
  rows.forEach((row, depth) => {
    const slot = width / row.count;
    for (let index = -1; index <= row.count; index++) {
      const seed = depth * 100 + index + 7;
      const size = row.min + (row.max - row.min) * luck(seed, 3);
      const up = standing(life, isFalling, luck(seed, 5));
      const box = {
        left: index * slot + luck(seed, 1) * slot * 0.2,
        top: ground - size * height * up,
        width: slot * (0.8 + luck(seed, 2) * 0.35),
        height: size * height,
      };
      if (up <= 0) continue;
      pen.fillStyle = row.color;
      pen.fillRect(box.left, box.top, box.width, box.height + 60);
      drawRoof(pen, box, seed);
      if (row.isLit) drawWindows(pen, box, seed, time, lights);
    }
  });
  pen.restore();

  const signSize = Math.min(64, width * 0.05);
  const isOn = isSignOn(life, isFalling);
  drawSign(pen, width * 0.444, height * 0.27, signSize, time, isOn);

  const sink = (1 - clamp(life * 4)) * (height - ground);
  pen.fillStyle = "#0b0813";
  pen.fillRect(0, ground + sink, width, height - ground);
}
