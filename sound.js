// Music for Bus Stops — algorithmic ambience on the cheap.
// Click the album art to start generating; click again to stop. Random
// samples are layered, at most three at a time, with a random pause between
// each, over an FFT drawing of what is playing.

let samples = [];
let activeSounds = [];
let ffts = [];
let playing;
let bg;
let size;
let cnv;

function preload() {
  soundFormats('mp3');
  for (let i = 1; i <= 8; i++) {
    samples.push(loadSound('samples/p' + i + '.mp3'));
  }
  bg = loadImage('map.png');
}

function setup() {
  angleMode(DEGREES);
  playing = false;
  size = Math.min(windowWidth, 600);
  cnv = createCanvas(size, size);
  cnv.parent('song-container');
  cnv.mousePressed(toggleMusic);

  for (let sample of samples) {
    let fft = new p5.FFT();
    fft.setInput(sample);
    ffts.push(fft);
  }
}

function toggleMusic() {
  // Browsers suspend the AudioContext until a user gesture; resume
  // explicitly here so the first sample isn't silenced while we wait
  // for the context to wake up.
  userStartAudio();
  playing = !playing;
  if (playing === true) {
    playMusic();
  }
}

async function playMusic() {
  while (playing === true) {
    // Remove any sounds that have finished playing.
    activeSounds = activeSounds.filter((sample) => sample.isPlaying());
    // Cap concurrent samples at 3 — if three are already going, wait
    // for one to end before adding another.
    if (activeSounds.length < 3) {
      playSample();
    }
    let waitMs = random(1, 4) * 1000;
    // Poll during the wait. Break out early when:
    //   - everything's stopped → fill the silence immediately
    //   - a slot freed at the 3-cap → eligible to add another sample
    const startedAt = Date.now();
    while (playing && Date.now() - startedAt < waitMs) {
      await new Promise((r) => setTimeout(r, 100));
      const before = activeSounds.length;
      activeSounds = activeSounds.filter((sample) => sample.isPlaying());
      if (activeSounds.length === 0) break;
      if (before >= 3 && activeSounds.length < 3) break;
    }
  }
}

function playSample() {
  let sampleIndex = Math.floor(random(0, samples.length - 1));
  let sample = samples[sampleIndex];
  sample.play(0, 0.5, 0.05, 0, sample.duration());
  activeSounds.push(sample);
}

function windowResized() {
  size = Math.min(windowWidth, 600);
  resizeCanvas(size, size);
}

function draw() {
  fill(230, 220, 200);
  push();
  tint(255, 127);
  image(bg, 0, 0, size, size);
  pop();
  strokeWeight(0);
  rect(0, 10, size, 120);
  textSize(48);
  fill(230, 220, 200);
  rect(size - 75, size - 75, 160, 160);
  fill(0);
  text(playing === true ? '⏸' : '⏵', size - 50, size - 20);

  noFill();
  strokeWeight(1);
  translate(250, 20);
  for (let fft of ffts) {
    translate(0, 11);
    let spectrum = fft.analyze();
    beginShape();
    for (let i = 0; i < spectrum.length; i++) {
      vertex(i * 2, map(spectrum[i] / 50, 0, width, 0, height));
    }
    endShape();
  }
}
