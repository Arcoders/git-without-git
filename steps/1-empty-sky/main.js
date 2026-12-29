// Draws every layer it finds in layers/. A new file grows into the city, an
// edited one is swapped, and a deleted one stops and falls.
const names = ["sky", "skyline", "train", "rain"];
const buildTime = 2600;
const fallTime = 3200;
const stagger = 650;

const canvas = document.querySelector("canvas");
const pen = canvas.getContext("2d");
const city = new Map();
let version = 0;

async function readLayer(name) {
  const file = await fetch(`layers/${name}.js`, { cache: "no-store" });
  return file.ok ? file.text() : null;
}

async function look() {
  const isFirstLook = version === 0;
  const now = performance.now();
  const texts = await Promise.all(names.map(readLayer));
  let order = 0;

  for (const [index, name] of names.entries()) {
    const text = texts[index];
    const layer = city.get(name);
    if (text === null || (layer?.isAlive && layer.text === text)) continue;
    const { draw } = await import(`./layers/${name}.js?${++version}`);
    const start = isFirstLook ? -buildTime : now + order++ * stagger;
    if (layer?.isAlive) Object.assign(layer, { draw, text });
    else city.set(name, { draw, text, start, born: start, isAlive: true });
  }

  // The newest layer goes first, like the commits.
  const gone = names.filter((name, i) => !texts[i] && city.get(name)?.isAlive);
  for (const [index, name] of gone.reverse().entries()) {
    const start = now + index * stagger * 0.3;
    Object.assign(city.get(name), { start, isAlive: false });
  }
  setTimeout(look, 100);
}

function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
}

function frame(now) {
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  for (const name of names) {
    const layer = city.get(name);
    if (!layer) continue;
    const { draw, start, isAlive } = layer;
    const progress = (now - start) / (isAlive ? buildTime : fallTime);
    const done = Math.min(1, Math.max(0, progress));
    const life = isAlive ? done : 1 - done;
    // A deleted layer's clock stops: the rain hangs in the air.
    if (isAlive || now < start) layer.time = (now - layer.born) / 1000;
    const { time } = layer;
    if (life > 0) draw(pen, innerWidth, innerHeight, time, life, !isAlive);
  }
  requestAnimationFrame(frame);
}

addEventListener("resize", resize);
resize();
look();
requestAnimationFrame(frame);
