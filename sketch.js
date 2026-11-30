let angle = 0;
let rotationSpeed = 0.005; // Movimento inicial sutil para a galeria
let numCircles = 14;
let initialOffsets = [0, 10, 20, 30, 40, 50, 60, 50, 40, 30, 20, 10, 0, -10];
let sliders = [];

// Paletas de duplas vibrantes e contrastantes
let palettes = [
  { name: 'Preto & Amarelo', c1: '#000000', c2: '#FFFF00' },
  { name: 'Azul & Laranja', c1: '#0033CC', c2: '#FF5500' },
  { name: 'Magenta & Esmeralda', c1: '#E6007E', c2: '#00C853' },
  { name: 'Roxo & Lima', c1: '#3D0075', c2: '#CCFF00' },
  { name: 'Carmim & Ciano', c1: '#D50000', c2: '#00E5FF' },
  { name: 'Preto & Branco', c1: '#000000', c2: '#FFFFFF' }
];
let currentPalette = 0;
let paletteButtons = [];

let uiContainer, toggleBtn, resetBtn, randomBtn, speedSlider, signature;
let uiVisible = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(displayDensity()); // Máxima nitidez em telas Retina/OLED
  colorMode(RGB);

  // Botão flutuante para mostrar/esconder controles
  toggleBtn = createButton('⚙️ Controles');
  toggleBtn.position(15, 15);
  styleButton(toggleBtn);
  toggleBtn.mousePressed(toggleUI);

  // Assinatura discreta no canto inferior direito
  signature = createDiv('olavo tenório 2026');
  signature.style('position', 'fixed');
  signature.style('bottom', '14px');
  signature.style('right', '18px');
  signature.style('font-family', 'sans-serif');
  signature.style('font-size', '12px');
  signature.style('letter-spacing', '0.8px');
  signature.style('color', 'rgba(0, 0, 0, 0.45)');
  signature.style('pointer-events', 'none');
  signature.style('user-select', 'none');

  // Painel recolhível semi-transparente
  uiContainer = createDiv('');
  uiContainer.position(15, 55);
  uiContainer.style('background', 'rgba(255, 255, 255, 0.94)');
  uiContainer.style('padding', '12px');
  uiContainer.style('border-radius', '12px');
  uiContainer.style('box-shadow', '0 4px 15px rgba(0,0,0,0.15)');
  uiContainer.style('width', min(windowWidth - 54, 300) + 'px');
  uiContainer.style('max-height', (windowHeight - 85) + 'px');
  uiContainer.style('overflow-y', 'auto');
  uiContainer.style('font-family', 'sans-serif');
  uiContainer.style('font-size', '12px');
  uiContainer.style('display', 'none');

  // Botão Nova Composição (Aleatória)
  randomBtn = createButton('🎲 Nova Composição');
  randomBtn.parent(uiContainer);
  randomBtn.style('width', '100%');
  randomBtn.style('margin-bottom', '6px');
  styleButton(randomBtn);
  randomBtn.mousePressed(randomizeArt);

  // Botão Reset
  resetBtn = createButton('↺ Resetar Obra');
  resetBtn.parent(uiContainer);
  resetBtn.style('width', '100%');
  resetBtn.style('margin-bottom', '10px');
  styleButton(resetBtn);
  resetBtn.style('background', '#444');
  resetBtn.mousePressed(resetArt);

  // Seletor de Duplas de Cores
  createLabel('Duplas de Cores', uiContainer);
  let paletteGrid = createDiv('');
  paletteGrid.parent(uiContainer);
  paletteGrid.style('display', 'grid');
  paletteGrid.style('grid-template-columns', '1fr 1fr');
  paletteGrid.style('gap', '6px');
  paletteGrid.style('margin-top', '4px');

  for (let i = 0; i < palettes.length; i++) {
    let p = palettes[i];
    let btn = createButton('');
    btn.parent(paletteGrid);
    btn.style('height', '30px');
    btn.style('border-radius', '8px');
    btn.style('cursor', 'pointer');
    btn.style('background', `linear-gradient(90deg, ${p.c1} 50%, ${p.c2} 50%)`);
    btn.attribute('title', p.name);
    btn.mousePressed(() => selectPalette(i));
    paletteButtons.push(btn);
  }
  updatePaletteBorders();

  // Controle de Velocidade
  createLabel('Velocidade de Rotação', uiContainer);
  speedSlider = createSlider(-0.1, 0.1, rotationSpeed, 0.001);
  speedSlider.parent(uiContainer);
  speedSlider.style('width', '100%');
  speedSlider.input(() => rotationSpeed = speedSlider.value());

  // Sliders dos 14 círculos
  createLabel('Deslocamento dos Círculos', uiContainer);
  for (let i = 0; i < numCircles; i++) {
    let slider = createSlider(-150, 150, initialOffsets[i], 1);
    slider.parent(uiContainer);
    slider.style('width', '100%');
    slider.style('margin', '3px 0');
    sliders.push(slider);
  }
}

function draw() {
  background(255);
  
  translate(width / 2, height / 2);

  angle += rotationSpeed;
  rotate(angle);

  // Proporção matemática exata do código original
  let baseRadius = min(width, height) * 0.36;
  let scaleFactor = baseRadius / 200;

  stroke(0);
  strokeWeight(1.5 * scaleFactor);

  let activePal = palettes[currentPalette];

  for (let i = 0; i < numCircles; i++) {
    let adjustedOffset = sliders[i].value() * scaleFactor;
    let radius = (200 - i * 15) * scaleFactor;
    let fillColor = (i % 2 == 0) ? activePal.c1 : activePal.c2;

    fill(fillColor);
    ellipse(adjustedOffset, 0, radius * 2, radius * 2);
  }
}

function selectPalette(index) {
  currentPalette = index;
  updatePaletteBorders();
}

function updatePaletteBorders() {
  for (let i = 0; i < paletteButtons.length; i++) {
    if (i === currentPalette) {
      paletteButtons[i].style('border', '3px solid #000');
      paletteButtons[i].style('transform', 'scale(1.03)');
    } else {
      paletteButtons[i].style('border', '1px solid #ccc');
      paletteButtons[i].style('transform', 'scale(1)');
    }
  }
}

// Controle de rotação pelo toque/arraste direto na tela
function touchMoved() {
  if (!uiVisible) {
    let deltaX = mouseX - pmouseX;
    rotationSpeed = constrain(rotationSpeed + deltaX * 0.0004, -0.1, 0.1);
    speedSlider.value(rotationSpeed);
    return false;
  }
}

function mouseDragged() {
  if (!uiVisible) {
    let deltaX = mouseX - pmouseX;
    rotationSpeed = constrain(rotationSpeed + deltaX * 0.0004, -0.1, 0.1);
    speedSlider.value(rotationSpeed);
  }
}

// Gera uma curva orgânica aleatória e sorteia uma dupla de cores
function randomizeArt() {
  let amplitude = random(30, 110);
  let frequency = random(0.2, 0.6);
  let phase = random(TWO_PI);

  for (let i = 0; i < numCircles; i++) {
    let val = round(sin(i * frequency + phase) * amplitude);
    sliders[i].value(val);
  }

  let nextPal = floor(random(palettes.length));
  selectPalette(nextPal);
}

function toggleUI() {
  uiVisible = !uiVisible;
  uiContainer.style('display', uiVisible ? 'block' : 'none');
  toggleBtn.html(uiVisible ? '✕ Fechar' : '⚙️ Controles');
}

function resetArt() {
  angle = 0;
  rotationSpeed = 0.005;
  selectPalette(0); // Volta para Preto & Amarelo original
  speedSlider.value(rotationSpeed);
  for (let i = 0; i < numCircles; i++) {
    sliders[i].value(initialOffsets[i]);
  }
}

function createLabel(txt, parent) {
  let p = createP(txt);
  p.parent(parent);
  p.style('margin', '10px 0 4px 0');
  p.style('font-weight', 'bold');
  p.style('color', '#222');
}

function styleButton(btn) {
  btn.style('background', '#000');
  btn.style('color', '#fff');
  btn.style('border', 'none');
  btn.style('padding', '8px 14px');
  btn.style('border-radius', '8px');
  btn.style('font-size', '13px');
  btn.style('cursor', 'pointer');
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  uiContainer.style('width', min(windowWidth - 54, 300) + 'px');
  uiContainer.style('max-height', (windowHeight - 85) + 'px');
}
