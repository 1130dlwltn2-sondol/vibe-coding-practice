# K-VIBE Apple-style redesign (short design)

## Intent
The user found the current UI "촌스럽다" and static — they would not use it. Goal: Apple.com-like look and organic, scroll-linked motion, with all planner features unchanged.

## Goals / non-goals / anti-goals
- Goals: big type, white/black sections, frosted sticky nav, hero word-rise + scroll-out, statement text that lights up on scroll, pinned horizontal city showcase, iOS-style planner controls, staggered result reveal, Pro dark glow section. Smooth on mobile.
- Non-goals: new features, photos (none in repo; gradients stand in), backend.
- Anti-goals: jank, motion for users who ask for reduced motion, breaking the CSP (`'self'` only), breaking planner logic/tests.

## Approaches
1. GSAP + ScrollTrigger + Lenis, self-hosted in `K-VIBE/vendor/` — chosen: industry standard for Apple-style scroll scenes, free (GSAP standard no-charge license, Lenis MIT).
2. Pure CSS scroll-driven animations — no deps but Safari support for pinning/scrub is incomplete; Apple-like pinning is hard.
3. Framer Motion/React rewrite — needs a build step and rewrite; disproportionate.

## Decisions
- Libraries loaded as classic `defer` scripts from `vendor/`; `js/motion.js` adds `html.motion` only if libs loaded and `prefers-reduced-motion` is not `reduce`. Without it, layout falls back to static + horizontal scroll-snap.
- `app.js` emits `kvibe:rendered` / `kvibe:result` events; motion hooks into them. Existing element IDs/classes used by tests stay.
- Fonts: system stack (SF Pro / Apple SD Gothic Neo on Apple devices) — no web-font download.
