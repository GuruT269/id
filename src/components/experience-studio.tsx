'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bird, Bug, CloudSun, Flower2, TreeDeciduous, Fish, Sun, Leaf, ArrowRight, Volume2, RotateCcw, Pause, Play, Check, ShoppingBasket, Plus, Minus, Waves } from 'lucide-react';
import type { ActivityDefinition } from '@/lib/activities';

type Progress = { attempts: number; correctItems?: number; metadata: Record<string, unknown> };
type Props = { activity: ActivityDefinition; soundEnabled: boolean; ageBand: string; resume: Record<string, unknown>; onProgress: (p: Progress) => void; onComplete: (p: Progress) => void; onSpeak: (text: string) => void; onRestart?: () => void };
const objects = [
  { id: 'flower', name: 'Flower', place: 'garden', clue: 'A flower grows in the soil and gives visiting insects a place to find food.', icon: Flower2, color: '#db718b' },
  { id: 'butterfly', name: 'Butterfly', place: 'garden', clue: 'A butterfly visits flowers to find nectar.', icon: Bug, color: '#8e6cc0' },
  { id: 'cloud', name: 'Cloud', place: 'weather', clue: 'Clouds move across the sky and can bring rain.', icon: CloudSun, color: '#6991b1' },
  { id: 'tree', name: 'Tree', place: 'trees', clue: 'A tree grows in the ground and offers shelter to animals.', icon: TreeDeciduous, color: '#4d895a' },
  { id: 'bird', name: 'Bird', place: 'animals', clue: 'Birds can make nests in safe places among branches.', icon: Bird, color: '#cb8949' },
  { id: 'sun', name: 'Sun', place: 'weather', clue: 'Sunlight warms the garden and helps plants grow.', icon: Sun, color: '#d69c35' },
  { id: 'leaf', name: 'Leaf', place: 'trees', clue: 'Leaves grow on plants and help them use sunlight.', icon: Leaf, color: '#5b9d60' },
  { id: 'fish', name: 'Fish', place: 'pond', clue: 'A fish lives in water, where it can swim and find food.', icon: Fish, color: '#438caa' },
];
const places = [
  { id: 'garden', name: 'Flower garden', icon: Flower2, color: '#f4dce3' },
  { id: 'animals', name: 'Animal habitat', icon: Bird, color: '#f4e6cf' },
  { id: 'weather', name: 'Weather station', icon: CloudSun, color: '#dceaf3' },
  { id: 'trees', name: 'Trees and plants', icon: TreeDeciduous, color: '#dcebd9' },
  { id: 'pond', name: 'Pond', icon: Waves, color: '#d9edf0' },
];

function stored(resume: Record<string, unknown>, key: string, fallback: string[] = []) { return Array.isArray(resume[key]) ? resume[key].filter((v): v is string => typeof v === 'string') : fallback; }

export function ExperienceStudio({ activity, soundEnabled, ageBand, resume, onProgress, onComplete, onSpeak, onRestart }: Props) {
  if (activity.experience === 'explore') return <GardenStudio soundEnabled={soundEnabled} ageBand={ageBand} resume={resume} onProgress={onProgress} onComplete={onComplete} onSpeak={onSpeak} onRestart={onRestart} />;
  if (activity.experience === 'build') return <BuildStudio resume={resume} onProgress={onProgress} onComplete={onComplete} />;
  if (activity.experience === 'simulate') return <MarketStudio resume={resume} onProgress={onProgress} onComplete={onComplete} />;
  if (activity.experience === 'story') return <StoryStudio activity={activity} resume={resume} onProgress={onProgress} onComplete={onComplete} onSpeak={onSpeak} />;
  if (activity.experience === 'experiment') return <ColourStudio resume={resume} onProgress={onProgress} onComplete={onComplete} />;
  if (activity.experience === 'move') return <RhythmStudio resume={resume} onProgress={onProgress} onComplete={onComplete} />;
  return null;
}

function GardenStudio({ soundEnabled, ageBand, resume, onProgress, onComplete, onSpeak, onRestart }: Omit<Props, 'activity'>) {
  const [selected, setSelected] = useState('');
  const [placed, setPlaced] = useState<string[]>(() => stored(resume, 'placed'));
  const [discovered, setDiscovered] = useState<string[]>(() => stored(resume, 'discovered'));
  const [attempts, setAttempts] = useState(Number(resume.attempts) || 0);
  const [hints, setHints] = useState(Number(resume.hints) || 0);
  const [note, setNote] = useState('Welcome to the garden. Choose an object to discover it, then place it in a garden area.');
  const [paused, setPaused] = useState(Boolean(resume.paused));
  const [finished, setFinished] = useState(false);
  const done = useMemo(() => new Set(placed), [placed]);
  const persist = (nextPlaced: string[], nextDiscovered: string[], nextAttempts: number, nextHints: number, isPaused = paused) => onProgress({ attempts: nextAttempts, metadata: { experience: 'explore', placed: nextPlaced, discovered: nextDiscovered, attempts: nextAttempts, hints: nextHints, assistance: hints > 0 ? 'hint-used' : 'self-directed', paused: isPaused, observations: nextPlaced.map((id) => `${id} placed in its habitat`) } });
  const selectObject = (id: string) => {
    const item = objects.find((x) => x.id === id)!;
    setSelected(id);
    const next = discovered.includes(id) ? discovered : [...discovered, id];
    setDiscovered(next);
    const discoveryText = ageBand === 'independent' ? `${item.clue} What relationships do you notice in this garden?` : item.clue;
    setNote(discoveryText);
    persist(placed, next, attempts, hints);
    if (soundEnabled) onSpeak(`${item.name}. ${discoveryText}`);
  };
  const attemptPlacement = (objectId: string, placeId: string) => {
    if (!objectId || done.has(objectId) || paused) return;
    const item = objects.find((x) => x.id === objectId);
    if (!item) return;
    const nextDiscovered = discovered.includes(objectId) ? discovered : [...discovered, objectId];
    setDiscovered(nextDiscovered);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (item.place === placeId) {
      const next = [...placed, objectId];
      setPlaced(next);
      setNote(`${item.name} belongs in the ${places.find((x) => x.id === placeId)?.name.toLowerCase()}. ${item.clue}`);
      setSelected('');
      persist(next, nextDiscovered, nextAttempts, hints);
      if (soundEnabled) onSpeak(`${item.name} found a good place. ${item.clue}`);
    } else {
      setSelected(objectId);
      setNote(`That area is different. ${item.name} clue: ${item.clue}`);
      persist(placed, nextDiscovered, nextAttempts, hints);
    }
  };
  const placeObject = (placeId: string) => attemptPlacement(selected, placeId);
  const hint = () => {
    if (!selected) { setNote('Choose an object first. You can tap any object to learn about it.'); return; }
    const object = objects.find((x) => x.id === selected)!;
    const next = hints + 1;
    setHints(next);
    const target = places.find((x) => x.id === object.place)!.name;
    setNote(`Hint: look for the ${target.toLowerCase()}.`);
    persist(placed, discovered, attempts, next);
    if (soundEnabled) onSpeak(`Hint. Look for the ${target}.`);
  };
  if (paused) return <section className="studio-pause"><Pause size={36} /><h2>Your garden is taking a rest</h2><p>Your discoveries are saved. Come back when you are ready.</p><button onClick={() => { setPaused(false); persist(placed, discovered, attempts, hints, false); }}><Play size={18} /> Resume garden</button></section>;
  if (finished) return <section className="studio-finish"><Flower2 size={56} /><h2>You explored the garden</h2><p>You discovered {discovered.length} things and found a home for {placed.length} of them. Each discovery helps us learn what you explored.</p><div className="garden-discovery-list">{discovered.map((id) => <span key={id}>{objects.find((o) => o.id === id)?.name}</span>)}</div><button onClick={() => onComplete({ attempts, metadata: { experience: 'explore', placed, discovered, attempts, hints, objectiveEvidence: `Explored ${discovered.length} objects and placed ${placed.length} in matching garden areas`, outcome: 'completed' } })}>Save garden visit</button></section>;
  return <section className={`garden-studio garden-age-${ageBand}`} aria-label="Interactive nature discovery garden">
    <div className="studio-toolbar"><div><span className="studio-eyebrow">DISCOVERY GARDEN · YOUR PACE</span><h2>What can you find?</h2></div><div className="studio-actions"><button aria-label="Pause and save" onClick={() => { setPaused(true); persist(placed, discovered, attempts, hints, true); }}><Pause size={17} /> Pause</button><button aria-label="Restart garden" onClick={onRestart}><RotateCcw size={17} /> Restart</button><button aria-label="Repeat garden instruction" onClick={() => onSpeak('Choose a nature object, discover it, then tap a place in the garden.') }><Volume2 size={17} /> Listen</button><button aria-label="Get a hint" onClick={hint}>Hint</button></div></div>
    <div className="garden-landscape"><div className="garden-sky"><span className="garden-sun"/><span className="garden-cloud cloud-one"/><span className="garden-cloud cloud-two"/></div><div className="garden-hills"/>
      <div className="garden-zones">{places.map((place) => { const Icon = place.icon; const found = placed.filter((id) => objects.find((o) => o.id === id)?.place === place.id); return <button key={place.id} className={`garden-zone zone-${place.id} ${selected ? 'zone-ready' : ''}`} style={{ '--zone-tint': place.color } as React.CSSProperties} onClick={() => placeObject(place.id)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id) { setSelected(id); const obj = objects.find((x) => x.id === id); if (obj && !discovered.includes(id)) setDiscovered([...discovered, id]); setTimeout(() => { const item = objects.find((x) => x.id === id); if (item?.place === place.id) { const next = [...placed, id]; setPlaced(next); setSelected(''); setNote(`${item.name} found a good place. ${item.clue}`); persist(next, discovered.includes(id) ? discovered : [...discovered, id], attempts + 1, hints); } else { setAttempts((n) => n + 1); setNote(`That area is different. ${item?.clue ?? ''}`); } }, 0); } }} aria-label={`Place selected object in ${place.name}`}><span className="zone-symbol"><Icon size={26}/></span><strong>{place.name}</strong><div className="zone-found">{found.map((id) => { const o = objects.find((x) => x.id === id)!; const O = o.icon; return <span key={id} className="placed-nature" aria-label={o.name}><O size={30} color={o.color}/></span>; })}</div></button>; })}</div>
    </div><div className="garden-lower"><div className="object-discovery"><div className="garden-row-title"><h3>Nature objects</h3><span>{placed.length} placed · {discovered.length} discovered</span></div><div className="nature-object-tray">{objects.map((obj) => { const Icon = obj.icon; return <button key={obj.id} draggable={!done.has(obj.id)} disabled={done.has(obj.id)} className={`nature-object ${selected === obj.id ? 'is-selected' : ''} ${done.has(obj.id) ? 'is-placed' : ''}`} onClick={() => selectObject(obj.id)} onDragStart={(e) => { setSelected(obj.id); e.dataTransfer.setData('text/plain', obj.id); }} aria-pressed={selected === obj.id}><span><Icon size={28} color={obj.color}/></span>{obj.name}{done.has(obj.id) && <Check size={15}/>}</button>; })}</div></div><aside className="garden-guide" aria-live="polite"><span className="guide-spark"><Flower2/></span><div><strong>Garden guide</strong><p>{note}</p></div></aside></div>
    <div className="garden-bottom"><span>Take your time. Objects can be moved by dragging or by tapping an object and a place.</span><button onClick={hint}>Need a clue?</button>{discovered.length >= 5 && <button className="garden-finish-button" onClick={() => setFinished(true)}>Finish garden visit <ArrowRight size={16}/></button>}</div>
  </section>;
}

function BuildStudio({ resume, onProgress, onComplete }: Omit<Props, 'activity' | 'soundEnabled' | 'ageBand' | 'onSpeak'>) {
  const target = ['leaf', 'flower', 'leaf', 'flower', 'leaf', 'flower'];
  const types = [{ id: 'leaf', title: 'Leaf', icon: Leaf, color: '#5b9d60' }, { id: 'flower', title: 'Flower', icon: Flower2, color: '#d97891' }, { id: 'sun', title: 'Sun', icon: Sun, color: '#d69c35' }];
  const [slots, setSlots] = useState<string[]>(() => stored(resume, 'slots').slice(0, target.length));
  const [picked, setPicked] = useState(''); const [attempts, setAttempts] = useState(Number(resume.attempts) || 0); const [note, setNote] = useState('Choose a tile, then tap a space to build a garden path.'); const [paused, setPaused] = useState(false);
  const place = (i: number, tile = picked) => { if (!tile || paused) return; const next = [...slots]; next[i] = tile; setSlots(next); setPicked(''); const n = attempts + 1; setAttempts(n); const correct = next.reduce((sum, id, pos) => sum + (id === target[pos] ? 1 : 0), 0); const isFull = target.every((_, pos) => Boolean(next[pos])); setNote(isFull ? (correct === target.length ? 'Your path repeats a pattern. Save it when you are ready.' : 'Your path is ready. Change pieces or save it whenever you like.') : 'The path is growing. Choose another tile.'); onProgress({ attempts: n, metadata: { experience: 'build', slots: next, attempts: n, objectiveEvidence: `Placed ${next.filter(Boolean).length} path tiles` } }); };
   const resetPath = () => {
     setSlots([]);
     setNote('Choose a tile, then tap a space to build a garden path.');
     onProgress({ attempts, metadata: { experience: 'build', slots: [], attempts } });
   };
   return <section className="build-studio">
     <header className="studio-toolbar"><div><span className="studio-eyebrow">BUILD WORKSHOP</span><h2>Make a garden path</h2></div><button onClick={() => setPaused(!paused)}>{paused ? <Play/> : <Pause/>}{paused ? 'Resume' : 'Pause'}</button></header>
     {paused ? <div className="studio-pause"><h2>Build paused</h2><p>Your path is saved.</p></div> : <>
       <div className="build-scene"><div className="build-hill"/><div className="build-path">
         {target.map((_, i) => {
           const found = types.find((type) => type.id === slots[i]);
           const Icon = found?.icon;
           return <button key={i} aria-label={`Path space ${i + 1}`} className={`build-slot ${slots[i] ? 'filled' : ''}`} onClick={() => place(i)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); place(i, event.dataTransfer.getData('text/plain')); }}>
             {Icon && found ? <Icon size={38} color={found.color}/> : <span>{i + 1}</span>}
           </button>;
         })}
       </div></div>
       <div className="build-pieces"><h3>Choose a garden tile</h3>
         {types.map((type) => { const Icon = type.icon; return <button key={type.id} draggable onClick={() => setPicked(type.id)} onDragStart={(event) => event.dataTransfer.setData('text/plain', type.id)} aria-pressed={picked === type.id} className={picked === type.id ? 'is-selected' : ''}><Icon color={type.color}/>{type.title}</button>; })}
         <button className="build-reset" onClick={resetPath}><RotateCcw/> Clear path</button>
         {target.every((_, pos) => Boolean(slots[pos])) && <button className="build-save" onClick={() => onComplete({ attempts, metadata: { experience: 'build', slots, attempts, objectiveEvidence: `Created a garden path with ${slots.filter(Boolean).length} tiles`, outcome: 'completed' } })}>Save my path</button>}
       </div>
       <p className="studio-feedback" aria-live="polite">{note}</p><p className="studio-support-text">Tap a tile and a space, or drag a tile. There is no time limit.</p>
     </>}
   </section>;
}

function MarketStudio({ resume, onProgress, onComplete }: Omit<Props,'activity'|'soundEnabled'|'ageBand'|'onSpeak'>) {
  const goods=[{id:'apple',name:'Apple',price:15,color:'#d96754',icon:'A'},{id:'bread',name:'Bread',price:30,color:'#bc8b4e',icon:'B'},{id:'milk',name:'Milk',price:25,color:'#6f9db6',icon:'M'},{id:'book',name:'Notebook',price:35,color:'#8977ae',icon:'N'}];
  const [cart,setCart]=useState<Record<string,number>>(()=>resume.cart&&typeof resume.cart==='object'?resume.cart as Record<string,number>:{});const [budget]=useState(100);const [note,setNote]=useState('Welcome! You have 100 practice coins. Add or remove items whenever you like.');const [paused,setPaused]=useState(false);const [attemptCount,setAttemptCount]=useState(Number(resume.attempts)||0);
  const total=goods.reduce((s,g)=>s+g.price*(cart[g.id]||0),0); const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const change=(id:string,delta:number)=>{const next={...cart,[id]:Math.max(0,(cart[id]||0)+delta)};const sum=goods.reduce((s,g)=>s+g.price*(next[g.id]||0),0);if(sum>budget){setNote('That costs more than the practice coins you have. You can choose fewer things.');return;}const nextAttempts=attemptCount+1;setAttemptCount(nextAttempts);setCart(next);setNote(delta>0?'Added to your basket. You can change your mind at any time.':'Removed from your basket.');onProgress({attempts:nextAttempts,metadata:{experience:'simulate',cart:next,budget,total:sum,attempts:nextAttempts,objectiveEvidence:`Explored ${Object.values(next).reduce((a,b)=>a+b,0)} items in a practice market`}});};
  const finish=()=>onComplete({attempts:attemptCount,metadata:{experience:'simulate',cart,budget,total,assistance:'self-directed',objectiveEvidence:`Selected ${count} item(s) costing ${total} of ${budget} practice coins`,outcome:'completed'}});
  return <section className="market-studio"><header className="studio-toolbar"><div><span className="studio-eyebrow">EVERYDAY PRACTICE · NEIGHBOURHOOD MARKET</span><h2>Choose what goes in your basket</h2></div><button onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}{paused?'Resume':'Pause'}</button></header>{paused?<div className="studio-pause"><ShoppingBasket size={38}/><h2>Market paused</h2><p>Your basket and budget are saved.</p></div>:<><div className="market-layout"><div className="market-shelves">{goods.map(g=><article className="market-good" key={g.id}><span className="market-product" style={{'--product-color':g.color} as React.CSSProperties}>{g.icon}</span><div><strong>{g.name}</strong><small>{g.price} practice coins</small></div><button onClick={()=>change(g.id,1)} aria-label={`Add ${g.name}`}><Plus/></button></article>)}</div><aside className="market-basket"><ShoppingBasket size={28}/><h3>Your basket</h3>{goods.filter(g=>cart[g.id]).map(g=><div className="basket-row" key={g.id}><span>{g.name} × {cart[g.id]}</span><div><button aria-label={`Remove one ${g.name}`} onClick={()=>change(g.id,-1)}><Minus/></button><button aria-label={`Add one ${g.name}`} onClick={()=>change(g.id,1)}><Plus/></button></div></div>)}{!count&&<p>Choose something from the shelves to begin.</p>}<div className="market-total"><span>Practice budget</span><strong>{budget} coins</strong></div><div className="market-total"><span>Basket total</span><strong>{total} coins</strong></div><div className="budget-track"><span style={{width:`${Math.max(0,(budget-total)/budget*100)}%`}}/></div><p>{budget-total} coins left</p><button className="market-done" disabled={!count} onClick={finish}>Finish this shop visit</button></aside></div><p className="studio-feedback" aria-live="polite">{note}</p><p className="studio-support-text">This is practice only. There is no real money and you can change your basket.</p></>}</section>;
}

function StoryStudio({activity,resume,onProgress,onComplete,onSpeak}:Omit<Props,'soundEnabled'|'ageBand'>){const [index,setIndex]=useState(Number(resume.index)||0);const [paused,setPaused]=useState(false);const [choices,setChoices]=useState<string[]>(()=>stored(resume,'choices'));const [note,setNote]=useState('Mina is waiting to see what you think.');const item=activity.items[index];if(!item)return null;const choose=(option:string)=>{const next=[...choices,option];setChoices(next);const attempts=next.length;setNote(option===item.answer?'Mina smiles and continues her garden adventure.':'That is one possible idea. Let’s see where the story goes.');const progress={attempts,metadata:{experience:'story',index,choices:next,attempts,objectiveEvidence:`Chose a story response at scene ${index+1}`}};if(index<activity.items.length-1){setIndex(index+1);onProgress({...progress,metadata:{...progress.metadata,index:index+1}});}else { const endingDescription = option === item.answer ? 'Mina plants the seed. Later, she sees a new plant growing and feels proud of caring for it.' : `Mina imagines: ${option}. Her garden story can take many paths.`; onComplete({...progress,metadata:{...progress.metadata,outcome:'completed',ending:option,endingDescription}}); }};return <section className="story-studio"><header className="studio-toolbar"><div><span className="studio-eyebrow">STORY GARDEN · CHAPTER {index+1}</span><h2>{activity.title}</h2></div><div className="studio-actions"><button onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}{paused?'Resume':'Pause'}</button><button onClick={()=>onSpeak(`${item.scene} ${item.prompt}`)}><Volume2/> Listen</button></div></header>{paused?<div className="studio-pause"><h2>Story paused</h2><p>Your place in the story is saved.</p></div>:<><div className="story-world"><div className="story-sun"/><div className={`story-character story-character-${index}`} aria-hidden="true"><span className="character-hair"/><span className="character-face"/><span className="character-body"/></div><div className="story-garden-path"/><div className="story-speech"><p>{item.scene}</p></div></div><div className="story-choice-area"><h3>{item.prompt}</h3><div>{item.options.map((o,i)=><button key={o} onClick={()=>choose(o)}><span>{String.fromCharCode(65+i)}</span>{o}</button>)}</div><p className="studio-feedback" aria-live="polite">{note}</p></div></>}</section>;}

function ColourStudio({resume,onProgress,onComplete}:Omit<Props,'activity'|'soundEnabled'|'ageBand'|'onSpeak'>){const pigments=[{id:'blue',name:'Blue',color:'#4187bd'},{id:'yellow',name:'Yellow',color:'#edc44f'},{id:'red',name:'Red',color:'#d85e5e'}];const [mix,setMix]=useState<string[]>(()=>stored(resume,'mix'));const [mixed,setMixed]=useState<string[]>(()=>stored(resume,'mixed'));const [paused,setPaused]=useState(false);const product=(a:string,b:string)=>a===b?a==='blue'?'Deep blue':a==='red'?'Deep red':'Golden yellow':([a,b].sort().join('+')==='blue+yellow'?'Green':[a,b].sort().join('+')==='blue+red'?'Purple':'Orange');const add=(id:string)=>{if(mix.length>=2)return;const next=[...mix,id];setMix(next);if(next.length===2){const result=product(next[0],next[1]);const records=[...mixed,`${next[0]}+${next[1]}=${result}`];setMixed(records);setMix([]);onProgress({attempts:records.length,metadata:{experience:'experiment',mixed:records,mix:[],attempts:records.length,objectiveEvidence:`Observed ${result} after mixing ${next.join(' and ')}`}});}};const result=mixed.at(-1)?.split('=').at(-1);return <section className="colour-studio"><header className="studio-toolbar"><div><span className="studio-eyebrow">DISCOVERY LAB · COLOUR MIXING</span><h2>Mix paints and see what happens</h2></div><button onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}{paused?'Resume':'Pause'}</button></header>{paused?<div className="studio-pause"><h2>Lab paused</h2><p>Your experiment notes are saved.</p></div>:<><div className="lab-bench"><div className="lab-beakers"><div className="mix-beaker"><span style={{background:mix[0]?pigments.find(p=>p.id===mix[0])?.color:'#e5edf0'}}/></div><span className="lab-plus">+</span><div className="mix-beaker"><span style={{background:mix[1]?pigments.find(p=>p.id===mix[1])?.color:'#e5edf0'}}/></div><span className="lab-arrow">→</span><div className="mix-beaker result-beaker"><span style={{background:result?.toLowerCase()==='green'?'#63aa72':result?.toLowerCase()==='purple'?'#9278bd':result?.toLowerCase()==='orange'?'#e99353':'#e5edf0'}}/></div></div><p>{result?`You observed ${result}. Try another pair and compare.`:'Choose two paint colours to mix.'}</p></div><div className="lab-paints">{pigments.map(p=><button key={p.id} onClick={()=>add(p.id)} disabled={mix.length>=2} style={{'--paint':p.color} as React.CSSProperties} aria-label={`Add ${p.name} paint`}><span/>{p.name}</button>)}</div><div className="lab-record"><strong>Experiment notes</strong>{mixed.length?mixed.map((m,i)=><span key={`${m}-${i}`}>{m.replaceAll('+',' + ').replace('=',' → ')}</span>):<span>Your discoveries will appear here.</span>}</div><p className="studio-support-text">You can predict a result before mixing, or simply explore. Colours on the screen are only a model.</p><button className="lab-finish" disabled={!mixed.length} onClick={()=>onComplete({attempts:mixed.length,metadata:{experience:'experiment',mixed,attempts:mixed.length,objectiveEvidence:`Completed ${mixed.length} colour mixing experiment(s)`,outcome:'completed'}})}>Finish experiment</button></>}</section>;}

function RhythmStudio({resume,onProgress,onComplete}:Omit<Props,'activity'|'soundEnabled'|'ageBand'|'onSpeak'>){const [taps,setTaps]=useState<number[]>(()=>Array.isArray(resume.taps)?resume.taps as number[]:[]);const [paused,setPaused]=useState(false);const sequence=[0,1,0,2];const [showing,setShowing]=useState(false);useEffect(()=>{if(!showing)return;const timer=window.setTimeout(()=>setShowing(false),700);return()=>window.clearTimeout(timer);},[showing]);const tap=(pad:number)=>{if(paused||taps.length>=8)return;const next=[...taps,pad];setTaps(next);setShowing(true);const progress={attempts:next.length,metadata:{experience:'move',taps:next,attempts:next.length,objectiveEvidence:`Repeated ${next.length} rhythm tap(s)`}};if(next.length>=8)onComplete({...progress,metadata:{...progress.metadata,outcome:'completed'}});else onProgress(progress);};return <section className="rhythm-studio"><header className="studio-toolbar"><div><span className="studio-eyebrow">MOVE & INTERACT · RHYTHM STUDIO</span><h2>Make a gentle garden rhythm</h2></div><button onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}{paused?'Resume':'Pause'}</button></header>{paused?<div className="studio-pause"><h2>Rhythm paused</h2><p>Your practice is saved.</p></div>:<><div className="rhythm-scene"><div className="rhythm-pulse-row">{sequence.map((v,i)=><span key={i} className={showing&&i===taps.length%4?'pulse-on':''}>{v===0?<Flower2/>:v===1?<Sun/>:<Leaf/>}</span>)}</div><p>{taps.length<8?`Tap a large rhythm pad to copy the pattern. ${taps.length} of 8 taps recorded.`:'Great rhythm practice! Your activity is saved.'}</p></div><div className="rhythm-pads">{[0,1,2].map((v)=><button key={v} onClick={()=>tap(v)} disabled={taps.length>=8} aria-label={`Tap ${v===0?'flower':v===1?'sun':'leaf'} rhythm pad`} className={showing&&taps.at(-1)===v?'pad-active':''}>{v===0?<Flower2/>:v===1?<Sun/>:<Leaf/>}<span>{v===0?'Flower beat':v===1?'Sun beat':'Leaf beat'}</span></button>)}</div><p className="studio-support-text">Use the buttons, your keyboard or a touch screen. Camera access is not used.</p></>}</section>;}
