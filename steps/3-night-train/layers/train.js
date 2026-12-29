// An elevated line, and a night train that crosses the city every nine seconds.
const cars = 6;
const carWidth = 170;
const carHeight = 48;
const secondsPerLap = 9;
const trackLevel = 0.72;

function drawTrack(pen, width, track, bottom) {
  pen.fillStyle = "#06050c";
  pen.fillRect(0, track, width, 12);
  for (let pillar = 60; pillar < width; pillar += 190) {
    pen.fillRect(pillar, track, 14, bottom - track);
  }
}

function drawCar(pen, left, top, isFirst, hasPower) {
  pen.fillStyle = hasPower ? "#ff4a3d" : "#4a1a22";
  pen.beginPath();
  pen.roundRect(
    left,
    top,
    carWidth - 6,
    carHeight,
    isFirst ? [8, 28, 6, 8] : 8,
  );
  pen.fill();

  pen.fillStyle = hasPower ? "#fff1c9" : "#1a1220";
  for (let seat = 0; seat < 6; seat++) {
    pen.fillRect(left + 12 + seat * 25, top + 11, 17, 15);
  }
}

function drawHeadlight(pen, left, top) {
  const beam = pen.createLinearGradient(left, 0, left + 340, 0);
  beam.addColorStop(0, "rgba(255, 241, 201, 0.75)");
  beam.addColorStop(1, "rgba(255, 241, 201, 0)");
  pen.fillStyle = beam;
  pen.beginPath();
  pen.moveTo(left, top + 22);
  pen.lineTo(left + 340, top - 14);
  pen.lineTo(left + 340, top + 84);
  pen.lineTo(left, top + 34);
  pen.fill();
}

export function draw(pen, width, height, time, life, isFalling) {
  // A dead train loses its power, and then it drops with the track.
  const hasPower = !isFalling || life > 0.8;
  const drop = isFalling ? Math.max(0, 0.7 - life) ** 2 * height * 2 : 0;
  const track = height * trackLevel + drop;

  pen.save();
  pen.beginPath();
  pen.rect(0, 0, width, height * 0.88);
  pen.clip();
  if (!isFalling) pen.globalAlpha = Math.min(1, life * 5);
  drawTrack(pen, width, track, height);

  const trainWidth = cars * carWidth;
  const lap = (time / secondsPerLap) % 1;
  const nose = lap * (width + trainWidth + 340);
  for (let car = 0; car < cars; car++) {
    const left = nose - (car + 1) * carWidth;
    drawCar(pen, left, track - carHeight, car === 0, hasPower);
  }
  if (hasPower) drawHeadlight(pen, nose - 8, track - carHeight);
  pen.restore();
}
