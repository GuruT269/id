# SAMANVAYA design system

The previous garden interface is not the source of this system. Learner, teacher, and parent surfaces now use separate visual languages on shared tokens.

## Tokens

Spacing steps are `--space-1` (4px) through `--space-8`. Radii are 14, 28, and 42. Motion durations are 160ms, 480ms, and slow ambient loops. Breakpoints are 640, 900, and 1200. Focus is a 3px gold outline.

## Typography

Outfit is the UI face. Fraunces is the learner display face. Literata is the teacher and parent editorial face. Noto Sans Kannada is used when the interface language is Kannada.

## Palettes

- Learner orbit: ink `#07060f`, comet gold `#ffe08a`, violet `#7c5cff`, coral `#ff8f6b`.
- Each world has its own hue and accent: aurora language, crystal thinking, lab science, town everyday, studio creative, gathering social, deck digital, and a pale breath circle for wellbeing.
- Teacher studio: walnut rail and warm paper, copper `#c9844a`.
- Parent studio: dusk plum rail and the same paper sheet, so the family view is calm rather than playful.
- Light and dark: learners switch night orbit and daylight. Teachers and parents switch paper and dark.

## Illustration

Luma is a round comet guide with a visor and two boots, drawn as SVG. Worlds are irregular planet shapes, not a card grid. Motion is a slow float and a dashed orbit. Reduced motion, sensory-friendly mode, and `prefers-reduced-motion` stop those loops.

## Components

Primary pill buttons, 48px minimum targets, choice tiles, a ledger of large numbers, a timeline, and a single paper sheet for staff. High contrast adds yellow borders. Text scale has standard, large, and largest.

## Motion guidelines

Ambient motion is decorative. Activity feedback does not depend on motion. Wellbeing breathing scales a circle between inhale and exhale and stops immediately. Dragging always has a button alternative.
