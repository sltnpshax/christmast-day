'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Melodi chorus "Jingle Bells" (domain publik) dalam C mayor.
// Format: [langkah ke-8 (0-31), nada, durasi].
const BELLS_MELODY = [
  [0, 'E5', '8n'], [1, 'E5', '8n'], [2, 'E5', '4n'],
  [4, 'E5', '8n'], [5, 'E5', '8n'], [6, 'E5', '4n'],
  [8, 'E5', '8n'], [9, 'G5', '8n'], [10, 'C5', '8n'], [11, 'D5', '8n'], [12, 'E5', '2n'],
  [16, 'F5', '8n'], [17, 'F5', '8n'], [18, 'F5', '8n'], [19, 'F5', '8n'],
  [20, 'F5', '8n'], [21, 'E5', '8n'], [22, 'E5', '8n'], [23, 'E5', '8n'],
  [24, 'G5', '8n'], [25, 'G5', '8n'], [26, 'F5', '8n'], [27, 'D5', '8n'], [28, 'C5', '2n'],
];
const MELODY_BY_STEP = new Map(
  BELLS_MELODY.map(([step, note, duration]) => [step, { note, duration }])
);
export const LOOP_STEPS = 32;

export function useAudio(onToast) {
  const [audioOn, setAudioOn] = useState(false);
  const refs = useRef({
    tone: null,
    transport: null,
    synth: null,
    melody: null,
    sleigh: null,
    bell: null,
    loop: null,
    ready: false,
    on: false,
  });

  const init = useCallback(async () => {
    if (refs.current.ready) return true;
    try {
      const Tone = await import('tone');
      await Tone.start();
      const transport = Tone.getTransport ? Tone.getTransport() : Tone.Transport;

      // Akor lembut sebagai pengiring
      const synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.04, decay: 0.8, sustain: 0.12, release: 1.6 },
        volume: -22,
      }).toDestination();

      // Melodi lonceng Natal
      const melody = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.28, sustain: 0.18, release: 0.6 },
        volume: -11,
      }).toDestination();

      // Gesekan lonceng salju tipis di tiap ketukan
      const sleigh = new Tone.NoiseSynth({
        noise: { type: 'pink' },
        envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.02 },
      }).toDestination();
      sleigh.volume.value = -28;

      // Lonceng untuk efek UI (klik/buka/bintang)
      const bell = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.005, decay: 0.3, sustain: 0, release: 0.7 },
        volume: -12,
      }).toDestination();

      let step = 0;
      transport.bpm.value = 108;
      const loop = new Tone.Loop((time) => {
        try {
          const s = step % LOOP_STEPS;
          const melodyEvent = MELODY_BY_STEP.get(s);
          if (melodyEvent) {
            melody.triggerAttackRelease(
              melodyEvent.note,
              melodyEvent.duration,
              time
            );
          }

          if (s === 0 || s === 8) {
            synth.triggerAttackRelease(['C4', 'E4', 'G4'], '1m', time);
          } else if (s === 16) {
            synth.triggerAttackRelease(['F4', 'A4', 'C5'], '1m', time);
          } else if (s === 24) {
            synth.triggerAttackRelease(['G4', 'B4', 'D5'], '2n', time);
          } else if (s === 28) {
            synth.triggerAttackRelease(['C4', 'E4', 'G4'], '2n', time);
          }

          if (s % 2 === 0) sleigh.triggerAttackRelease('32n', time);

          step += 1;
        } catch (_err) {}
      }, '8n');

      refs.current.tone = Tone;
      refs.current.transport = transport;
      refs.current.synth = synth;
      refs.current.melody = melody;
      refs.current.sleigh = sleigh;
      refs.current.bell = bell;
      refs.current.loop = loop;
      refs.current.ready = true;
      return true;
    } catch (_err) {
      return false;
    }
  }, []);

  const playChime = useCallback((kind = 'tap') => {
    const { on, bell, tone } = refs.current;
    if (!on || !bell || !tone) return;
    try {
      const now = tone.now() + 0.01;
      if (kind === 'open') {
        bell.triggerAttackRelease(['C5', 'E5', 'G5'], '8n', now);
        bell.triggerAttackRelease('C6', '4n', now + 0.11);
      } else if (kind === 'win') {
        ['C5', 'E5', 'G5', 'C6'].forEach((note, i) => {
          bell.triggerAttackRelease(note, '8n', now + i * 0.075);
        });
      } else {
        bell.triggerAttackRelease('G5', '16n', now);
      }
    } catch (_err) {}
  }, []);

  const toggleAudio = useCallback(async () => {
    if (!refs.current.on) {
      const ok = await init();
      if (!ok) {
        if (onToast) onToast('Audio belum tersedia di perangkat ini');
        return;
      }
      const { transport, loop } = refs.current;
      try {
        if (loop && loop.state !== 'started') loop.start(0);
        transport.start();
        refs.current.on = true;
        setAudioOn(true);
        playChime('open');
        if (onToast) onToast('Jingle Bells diputar ♪');
      } catch (_err) {}
    } else {
      try {
        refs.current.transport?.pause();
      } catch (_err) {}
      refs.current.on = false;
      setAudioOn(false);
      if (onToast) onToast('Musik dijeda');
    }
  }, [init, onToast, playChime]);

  useEffect(() => {
    return () => {
      const { transport, loop, synth, melody, sleigh, bell } = refs.current;
      try {
        transport?.pause();
        loop?.dispose();
        synth?.dispose();
        melody?.dispose();
        sleigh?.dispose();
        bell?.dispose();
      } catch (_err) {}
    };
  }, []);

  return { audioOn, toggleAudio, playChime };
}
