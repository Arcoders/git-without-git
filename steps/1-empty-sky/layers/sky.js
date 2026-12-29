// The empty sky: dusk, a few stars and the moon.
export function draw(pen, width, height, time) {
  const dusk = pen.createLinearGradient(0, 0, 0, height);
  dusk.addColorStop(0, "#0a0c1c");
  dusk.addColorStop(0.5, "#2c1746");
  dusk.addColorStop(0.78, "#a8323f");
  dusk.addColorStop(0.93, "#ff8f4a");
  dusk.addColorStop(1, "#ffc06a");
  pen.fillStyle = dusk;
  pen.fillRect(0, 0, width, height);

  for (let star = 0; star < 140; star++) {
    const x = ((star * star * 7.31) % 1) * width;
    const y = ((star * star * 3.17) % 1) * height * 0.55;
    const twinkle = 0.4 + 0.35 * Math.sin(time * 2 + star);
    pen.fillStyle = `rgba(242, 238, 230, ${twinkle})`;
    pen.fillRect(x, y, 2, 2);
  }

  // A shooting star, every seven seconds.
  const fall = (time % 7) / 0.8;
  if (fall < 1) {
    const x = width * (0.3 + 0.22 * fall);
    const y = height * (0.12 + 0.2 * fall);
    const trail = pen.createLinearGradient(x - 170, y - 62, x, y);
    trail.addColorStop(0, "rgba(255, 255, 255, 0)");
    trail.addColorStop(1, `rgba(255, 255, 255, ${0.9 * (1 - fall)})`);
    pen.strokeStyle = trail;
    pen.lineWidth = 3;
    pen.beginPath();
    pen.moveTo(x - 170, y - 62);
    pen.lineTo(x, y);
    pen.stroke();
  }

  const moon = { x: width * 0.8, y: height * 0.21, size: height * 0.125 };
  const glow = pen.createRadialGradient(
    moon.x,
    moon.y,
    moon.size,
    moon.x,
    moon.y,
    moon.size * 3,
  );
  glow.addColorStop(0, "rgba(255, 236, 214, 0.28)");
  glow.addColorStop(1, "rgba(255, 236, 214, 0)");
  pen.fillStyle = glow;
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = "#f7efe2";
  pen.beginPath();
  pen.arc(moon.x, moon.y, moon.size, 0, Math.PI * 2);
  pen.fill();
}
