# K-VIBE Apple Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restyle K-VIBE Apple-like with scroll-linked motion; features unchanged.
**Architecture:** Static site; vendor libs self-hosted; `motion.js` owns all animation; `app.js` owns DOM/state and fires events.
**Tech Stack:** HTML/CSS/ES modules, GSAP 3.15.1 + ScrollTrigger, Lenis 1.3.30.
**Spec:** docs/superpowers/specs/2026-12-13-k-vibe-apple-redesign-design.md

## Global Constraints
- CSP stays `script-src 'self'; style-src 'self'` (no inline `<style>`/`<script>`).
- `npm test` (14 tests) must still pass; IDs `#go #days #cities #interests #pace #result #pro-cta #pro-msg`, classes `.city .chip .day .result-head` kept.

## Review Focus
- Reduced-motion users: no Lenis, no pinning, content fully visible.
- Libraries fail to load: page fully usable (no hidden content).
- Language switch after load: statement highlight + pinned section still work (ScrollTrigger.refresh).
- Mobile 390px: horizontal city pin fits, no horizontal page overflow.
- Console errors under production CSP: zero.

### Task 1: Vendor libs + markup + CSS + motion
Files: `K-VIBE/vendor/*`, `K-VIBE/index.html`, `K-VIBE/css/style.css`, `K-VIBE/js/motion.js`, `K-VIBE/js/app.js`, `K-VIBE/js/i18n.js`
- [ ] Copy gsap.min.js, ScrollTrigger.min.js, lenis.min.js, lenis.css + licenses into vendor/
- [ ] Rewrite markup/CSS/i18n; add motion.js
- [ ] Playwright: desktop+mobile screenshots at several scroll points, reduced-motion run, CSP run, 0 errors; `npm test` passes
- [ ] Commit, push, redeploy, verify live files
