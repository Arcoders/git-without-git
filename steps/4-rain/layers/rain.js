// The rain, its one flash of lightning, and the wet street under the city.
const drops = 420;
const slant = 0.18;
const groundLevel = 0.88;

function drawReflection(pen, width, height, time, life) {
  const ground = height * groundLevel;
  const scale = pen.getTransform().a;
  pen.save();
  pen.globalAlpha = 0.55 * life;
  for (let line = 0; line < height - ground; line += 3) {
    const ripple = Math.sin(line * 0.35 + time * 4) * (2 + line * 0.06);
    const source = (ground - 3 - line * 3.2) * scale;
    pen.drawImage(
      pen.canvas,
      0,
      source,
      width * scale,
      3 * scale,
      ripple,
      ground + line,
      width,
      3,
    );
  }
  pen.restore();
}

function drawLightning(pen, width, height, life) {
  const age = life - 0.35;
  if (age < 0 || age > 0.25) return;
  pen.fillStyle = `rgba(214, 232, 255, ${0.55 * (1 - age / 0.25) ** 2})`;
  pen.fillRect(0, 0, width, height);
}

export function draw(pen, width, height, time, life, isFalling) {
  drawReflection(pen, width, height, time, life);
  if (!isFalling) drawLightning(pen, width, height, life);

  pen.strokeStyle = `rgba(200, 228, 255, ${0.4 * Math.min(1, life * 1.6)})`;
  pen.lineWidth = 1.6;
  pen.beginPath();
  for (let drop = 0; drop < drops; drop++) {
    const speed = 800 + (drop % 7) * 100;
    const length = 16 + (drop % 5) * 6;
    const y = ((drop * 97.1 + time * speed) % (height + 60)) - 30;
    const x = ((drop * 61.7 + y * -slant) % (width + 80)) + 40;
    pen.moveTo(x, y);
    pen.lineTo(x - length * slant, y + length);
  }
  pen.stroke();
}
