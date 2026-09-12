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

// Always one voice going, up to three. The samples are trimmed to just their
// sound, so the space between entries is made here, not baked into the files:
// a spacious random gap while there's room, but when only one voice is left,
// the next comes in just before that one ends, so the sound never drops out.
const MAX_VOICES = 3;
// A perfect fifth down (2/3), rather than a full octave (0.5): still a musical
// interval, but it sits higher and clearer than the octave's mud. A fourth
// (0.75) is milder still.
const RATE = 2 / 3;

// Wall-clock seconds until a sample finishes, given the playback rate.
function remaining(sample) {
  return (sample.duration() - sample.currentTime()) / RATE;
}

async function sleep(ms) {
  const startedAt = Date.now();
  while (playing && Date.now() - startedAt < ms) {
    await new Promise((r) => setTimeout(r, 50));
  }
}

async function playMusic() {
  while (playing === true) {
    activeSounds = activeSounds.filter((sample) => sample.isPlaying());

    if (activeSounds.length === 0) {
      // Nothing going (just started, or everything ended at once): begin.
      playSample();
      continue;
    }

    if (activeSounds.length < MAX_VOICES) {
      let waitMs = random(3, 10) * 1000;
      if (activeSounds.length === 1) {
        // The last voice: bring the next in 0.25–1s before it ends — or
        // sooner, if the gap above is shorter.
        const bridgeMs = (remaining(activeSounds[0]) - random(0.25, 1)) * 1000;
        waitMs = Math.min(waitMs, Math.max(0, bridgeMs));
      }
      await sleep(waitMs);
      if (playing) playSample();
    } else {
      // At the cap: wait for a voice to free up, then re-decide.
      await sleep(random(1, 3) * 1000);
    }
  }
}

function playSample() {
  let sampleIndex = Math.floor(random(0, samples.length));
  let sample = samples[sampleIndex];
  sample.play(0, RATE, 0.05, 0, sample.duration());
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
