'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Circle, Eraser, Save, Star } from 'lucide-react';

export type CreativeMark = {
  kind: 'pen' | 'circle' | 'star';
  color: string;
  size: number;
  points: Array<{ x: number; y: number }>;
};

const palette = [
  { name: 'Forest green', value: '#347b50' },
  { name: 'Ocean blue', value: '#3985a3' },
  { name: 'Sunshine yellow', value: '#e6b347' },
  { name: 'Warm coral', value: '#d77e68' },
  { name: 'Violet', value: '#8b70aa' },
];

function drawMark(context: CanvasRenderingContext2D, mark: CreativeMark) {
  const width = context.canvas.width;
  const height = context.canvas.height;
  context.strokeStyle = mark.color;
  context.fillStyle = mark.color;
  context.lineWidth = mark.size;
  context.lineCap = 'round';
  context.lineJoin = 'round';

  if (mark.kind === 'circle') {
    const point = mark.points[0];
    if (!point) return;
    context.beginPath();
    context.arc(point.x * width, point.y * height, mark.size * 2.8, 0, Math.PI * 2);
    context.stroke();
    return;
  }

  if (mark.kind === 'star') {
    const point = mark.points[0];
    if (!point) return;
    const cx = point.x * width;
    const cy = point.y * height;
    const radius = mark.size * 3.5;
    context.beginPath();
    for (let pointIndex = 0; pointIndex < 10; pointIndex += 1) {
      const angle = -Math.PI / 2 + pointIndex * Math.PI / 5;
      const pointRadius = pointIndex % 2 === 0 ? radius : radius * 0.45;
      const x = cx + Math.cos(angle) * pointRadius;
      const y = cy + Math.sin(angle) * pointRadius;
      if (pointIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
    context.fill();
    return;
  }

  if (mark.points.length < 2) return;
  context.beginPath();
  context.moveTo(mark.points[0].x * width, mark.points[0].y * height);
  for (const point of mark.points.slice(1)) context.lineTo(point.x * width, point.y * height);
  context.stroke();
}

export function CreativeCanvas({ busy, onSave, savedCreations = [] }: { busy: boolean; onSave: (marks: CreativeMark[]) => void; savedCreations?: CreativeMark[][] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<CreativeMark | null>(null);
  const [marks, setMarks] = useState<CreativeMark[]>([]);
  const [color, setColor] = useState(palette[0].value);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#fffdf8';
    context.fillRect(0, 0, canvas.width, canvas.height);
    marks.forEach((mark) => drawMark(context, mark));
  }, [marks]);

  useEffect(() => redraw(), [redraw]);

  function pointFromEvent(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
      y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
    };
  }

  function startDrawing(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const mark: CreativeMark = { kind: 'pen', color, size: 4, points: [pointFromEvent(event)] };
    drawingRef.current = mark;
    setMarks((current) => [...current, mark]);
  }

  function continueDrawing(event: PointerEvent<HTMLCanvasElement>) {
    const mark = drawingRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    const previous = mark?.points.at(-1);
    if (!mark || !previous || !canvas || !context) return;
    const next = pointFromEvent(event);
    mark.points.push(next);
    context.strokeStyle = mark.color;
    context.lineWidth = mark.size;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(previous.x * canvas.width, previous.y * canvas.height);
    context.lineTo(next.x * canvas.width, next.y * canvas.height);
    context.stroke();
  }

  function stopDrawing() {
    const mark = drawingRef.current;
    drawingRef.current = null;
    if (mark) setMarks((current) => current.map((item) => item === mark ? { ...mark, points: [...mark.points] } : item));
  }

  function addShape(kind: 'circle' | 'star') {
    const position = 0.18 + (marks.length % 4) * 0.2;
    setMarks((current) => [...current, { kind, color, size: 9, points: [{ x: position, y: 0.5 }] }]);
  }

  function clearCanvas() {
    drawingRef.current = null;
    setMarks([]);
  }

  return <section className="creative-practice" aria-label="Make a picture">
    {savedCreations.length > 0 && <section className="creation-library" aria-label="Your previous pictures"><h3>Revisit a picture you made</h3><div>{savedCreations.map((creation, index) => <button key={index} type="button" onClick={() => setMarks(creation.map((mark) => ({ ...mark, points: mark.points.map((point) => ({ ...point })) })))}><span aria-hidden="true">✎</span><strong>Picture {index + 1}</strong><small>{creation.length} marks · choose to continue editing</small></button>)}</div></section>}
    <div className="creative-tools">
      <div className="creative-palette" role="group" aria-label="Choose a drawing colour">
        {palette.map((item) => <button aria-label={item.name} aria-pressed={color === item.value} className="creative-color" key={item.value} onClick={() => setColor(item.value)} style={{ backgroundColor: item.value }} type="button" />)}
      </div>
      <button type="button" onClick={() => addShape('circle')}><Circle size={16} /> Add a circle</button>
      <button type="button" onClick={() => addShape('star')}><Star size={16} /> Add a star</button>
      <button type="button" onClick={clearCanvas} disabled={!marks.length}><Eraser size={16} /> Clear</button>
    </div>
    <canvas ref={canvasRef} className="creative-drawing-canvas" width={720} height={360} aria-label="Drawing area. Draw with a finger or pointer, or use the circle and star buttons." onPointerDown={startDrawing} onPointerMove={continueDrawing} onPointerUp={stopDrawing} onPointerCancel={stopDrawing} />
    <div className="creative-save-row"><p>{marks.length ? 'Your picture is ready to save.' : 'Draw a line or add a shape to begin.'} This creation is saved as an unscored activity.</p><button type="button" className="primary-action" disabled={busy || !marks.length} onClick={() => onSave(marks)}><Save size={16} /> {busy ? 'Saving…' : 'Save my picture'}</button></div>
  </section>;
}
