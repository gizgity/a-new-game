// One east-facing A1 commit pose. Coordinates are in the 80 × 56 texture.
// Keep limb overlaps explicit so the right sword and far left gun stay distinct.
function makePose() {
  const canvas = document.createElement('canvas');
  canvas.width = 80;
  canvas.height = 56;
  const context = canvas.getContext('2d');
  const image = context.createImageData(canvas.width, canvas.height);
  const ink = '#081620';
  const deep = '#112a35';
  const dark = '#1b454c';
  const jade = '#2d706d';
  const bevel = '#4f9e8c';
  const mint = '#9dffe2';
  const ivory = '#e9fff0';
  const plates = [
    // Far leg and cloak plates
    [deep, [23,34,30,32,35,35,34,41,38,44,37,47,31,47,28,43,25,43,21,39]],
    [jade, [27,34,32,34,33,38,30,40,26,38]],
    [dark, [31,40,34,40,35,44,32,45,30,43]],
    [ink, [20,15,23,17,25,29,19,34,15,42,4,46,7,37,13,26,12,23]],
    [dark, [17,20,20,23,18,29,8,39,10,32,13,26]],
    [jade, [16,23,18,23,15,30,9,34,11,28]],
    [deep, [18,26,21,27,19,34,13,42,5,44,9,38,15,34]],
    [bevel, [15,31,17,31,14,36,9,39,11,36]],
    // Far arm and gun, behind the chest
    [ink, [28,16,33,14,38,17,39,21,43,20,45,22,45,27,40,29,36,27,32,29,27,24]],
    [dark, [32,17,36,17,38,21,34,24,31,21]],
    [bevel, [33,17,36,18,36,20,33,21,31,20]],
    [jade, [38,23,42,21,44,23,43,25,40,27,37,26]],
    [ivory, [42,22,44,23,43,24,41,24]],
    // Hips, bent near leg and boot
    [ink, [18,26,25,27,28,33,26,38,21,42,21,46,16,50,10,49,10,46,13,43,14,37,16,33]],
    [dark, [17,30,24,29,26,33,23,38,17,38,15,35]],
    [jade, [18,32,22,30,24,32,23,36,18,39,16,37]],
    [mint, [21,32,22,32,21,35,17,37,17,35]],
    [dark, [16,39,20,40,19,44,16,46,13,44]],
    [bevel, [13,45,16,44,18,46,16,48,12,48]],
    // Breastplate, neck and pale mask
    [ink, [20,13,28,12,33,16,34,22,31,27,27,32,22,33,17,28,16,22]],
    [jade, [23,16,29,16,32,19,30,24,26,29,22,28,19,24]],
    [bevel, [24,18,29,19,28,22,24,24,21,23]],
    [deep, [25,25,28,22,31,23,32,26,28,30,25,29]],
    [mint, [28,24,31,26,28,28,26,26]],
    [ink, [22,15,23,9,27,4,31,7,34,5,37,10,38,15,35,20,31,22,26,19]],
    [dark, [23,13,25,8,28,6,31,9,30,15,26,17]],
    [jade, [26,9,28,7,30,10,29,13,26,14]],
    [bevel, [25,9,28,6,29,8,26,11]],
    [ivory, [34,7,36,10,36,14,34,18,31,20,29,17,30,13]],
    [bevel, [34,14,36,11,35,16,32,19,31,18]],
    // Near shoulder and right arm extending east
    [ink, [18,17,22,16,26,19,26,23,23,26,27,28,31,27,34,27,39,29,39,34,34,37,30,35,25,36,20,32,18,27,15,24,15,20]],
    [jade, [18,19,22,17,25,20,24,24,21,26,17,24,16,22]],
    [mint, [18,19,22,18,24,20,23,22,19,23,17,22]],
    [ivory, [19,19,22,19,22,20,19,21]],
    [bevel, [20,25,23,25,24,28,27,30,25,34,22,32,20,29]],
    [dark, [27,30,32,28,34,29,34,32,30,34,27,33]],
    [bevel, [28,30,32,28,33,29,30,31]],
    [jade, [33,29,36,29,38,31,37,34,34,35,33,33]],
    [mint, [34,30,36,30,37,32,35,32]],
    // Guard and fractured blade, above the glove
    [ink, [39,25,42,25,43,28,54,24,55,27,50,32,43,33,43,36,40,37,38,34,37,28]],
    [jade, [39,26,42,27,43,33,41,36,39,34]],
    [mint, [42,29,48,27,54,25,52,28,48,30,42,32]],
    [ivory, [43,29,53,26,50,28,44,30]],
  ];
  for (const [color, points] of plates) fillPlate(image, color, points);
  context.putImageData(image, 0, 0);
  return canvas;
}

function fillPlate(image, hex, points) {
  const red = parseInt(hex.slice(1, 3), 16);
  const green = parseInt(hex.slice(3, 5), 16);
  const blue = parseInt(hex.slice(5, 7), 16);
  // Evaluate edges at pixel centers to keep the mask and blade sharp at game scale.
  for (let row = 0; row < image.height; row++) {
    const y = (row + .5 - 2) / .88;
    const spans = [];
    for (let next = 0, last = points.length - 2; next < points.length; last = next, next += 2) {
      const y1 = points[last + 1], y2 = points[next + 1];
      if ((y1 > y) === (y2 > y)) continue;
      const x1 = points[last], x2 = points[next];
      spans.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
    }
    spans.sort((a, b) => a - b);
    for (let span = 0; span < spans.length; span += 2) {
      const end = Math.min(image.width, Math.ceil(spans[span + 1] - .5));
      for (let x = Math.max(0, Math.ceil(spans[span] - .5)); x < end; x++) {
        const i = (row * image.width + x) * 4;
        image.data[i] = red;
        image.data[i + 1] = green;
        image.data[i + 2] = blue;
        image.data[i + 3] = 255;
      }
    }
  }
}

function drawSweep(context, x, y, zoom, q, angle, color, opacity, threat = false) {
  const radius = (threat ? 74 : 3.2 * 32) * zoom;
  const halfAngle = (threat ? 55 : 75) * Math.PI / 180;
  const start = angle - halfAngle;
  const end = angle + halfAngle;
  context.save();
  context.globalAlpha = opacity;
  context.translate(x, y);
  context.scale(1, q);
  context.beginPath();
  context.moveTo(0, 0);
  context.arc(0, 0, radius, start, end);
  context.closePath();
  if (!threat) {
    context.fillStyle = '#6bf3d015';
    context.fill();
  }
  context.strokeStyle = color;
  context.lineWidth = threat ? 2 : 1.2;
  context.stroke();
  if (!threat) {
    context.beginPath();
    context.arc(0, 0, radius, angle - 0.43, angle + 0.43);
    context.lineWidth = 2.5;
    context.stroke();
  }
  context.restore();
}
