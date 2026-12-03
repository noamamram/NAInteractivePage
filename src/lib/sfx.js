// Synthesized UI sounds (Web Audio API, no files). Muted by default; the context
// is only created after the user turns audio on and interacts.
const AudioContext_ = typeof window !== "undefined" ? window.AudioContext || window.webkitAudioContext : null;
let _ctx = null;
function getCtx() {
    if (!_ctx) _ctx = new AudioContext_();
    if (_ctx.state === "suspended") _ctx.resume();
    return _ctx;
}

function playTone({ freq = 440, dur = 0.08, type = "square", vol = 0.05, slide = 0 }) {
    try {
        const ctx = getCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        if (slide) {
            osc.frequency.exponentialRampToValueAtTime(
                Math.max(freq + slide, 20),
                ctx.currentTime + dur
            );
        }
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
    } catch { /* audio not available */ }
}

function playNoise({ dur = 0.1, vol = 0.04, filterFreq = 800 }) {
    try {
        const ctx = getCtx();
        const bufferSize = ctx.sampleRate * dur;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = filterFreq;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
        noise.stop(ctx.currentTime + dur);
    } catch { /* audio not available */ }
}


export const SFX = {
    hover: (muted) => !muted && playTone({ freq: 880, dur: 0.04, type: "sine", vol: 0.03 }),
    click: (muted) => !muted && playTone({ freq: 1200, dur: 0.06, type: "square", vol: 0.04, slide: -400 }),
    glitch: (muted) => !muted && playNoise({ dur: 0.05, vol: 0.025, filterFreq: 2000 }),
    open: (muted) => {
        if (muted) return;
        playTone({ freq: 220, dur: 0.15, type: "sawtooth", vol: 0.04, slide: 600 });
    },
    close: (muted) => {
        if (muted) return;
        playTone({ freq: 800, dur: 0.1, type: "sawtooth", vol: 0.04, slide: -500 });
    },
    shoot: (muted) => !muted && playTone({ freq: 1400, dur: 0.05, type: "square", vol: 0.03, slide: -800 }),
    explode: (muted) => !muted && playNoise({ dur: 0.18, vol: 0.05, filterFreq: 400 }),
    detonate: (muted) => {
        if (muted) return;
        playNoise({ dur: 0.6, vol: 0.09, filterFreq: 260 });
        playTone({ freq: 120, dur: 0.5, type: "sawtooth", vol: 0.06, slide: -90 });
    },
    thud: (muted) => !muted && playTone({ freq: 80, dur: 0.08, type: "sine", vol: 0.05, slide: -30 }),
    engage: (muted) => {
        if (muted) return;
        playTone({ freq: 110, dur: 0.3, type: "sawtooth", vol: 0.05, slide: 500 });
        setTimeout(() => playTone({ freq: 660, dur: 0.1, type: "square", vol: 0.04 }), 200);
    },
    send: (muted) => {
        if (muted) return;
        playTone({ freq: 440, dur: 0.1, type: "sine", vol: 0.04 });
        setTimeout(() => playTone({ freq: 660, dur: 0.1, type: "sine", vol: 0.04 }), 80);
        setTimeout(() => playTone({ freq: 880, dur: 0.15, type: "sine", vol: 0.04 }), 160);
    },
};
