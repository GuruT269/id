'use client';

import { useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';

const cues = ['Breathe in gently', 'Pause if that feels comfortable', 'Breathe out slowly'];

export function BreathingPause() {
  const [active, setActive] = useState(false);
  const [cue, setCue] = useState(0);

  function nextCue() {
    setCue((value) => (value + 1) % cues.length);
  }

  function speakCue() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const instruction = new SpeechSynthesisUtterance(cues[cue]);
    instruction.lang = 'en-IN';
    instruction.rate = 0.85;
    window.speechSynthesis.speak(instruction);
  }

  return <section className="breathing-pause" aria-labelledby="breathing-title">
    <div className="breathing-copy"><span className="world-kicker">OPTIONAL QUIET MOMENT</span><h2 id="breathing-title">A gentle breathing pause</h2><p>Follow one cue at a time, or simply sit quietly. This is an optional break, not a test or a treatment. You can stop whenever you want.</p><div className="breathing-controls"><button type="button" onClick={() => setActive((value) => !value)}>{active ? <Pause size={17} /> : <Play size={17} />}{active ? 'Pause' : 'Begin'}</button><button type="button" onClick={nextCue}><RotateCcw size={16} /> Next cue</button><button type="button" onClick={speakCue}><Volume2 size={16} /> Listen</button></div></div>
    <div className={`breathing-orbit ${active ? 'is-active' : ''}`} aria-live="polite"><span className="breathing-orbit-core">{active ? cues[cue] : 'Ready when you are'}</span></div>
  </section>;
}
