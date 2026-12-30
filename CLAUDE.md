
# FitPulse rules

## Code
- TypeScript strict. No `any`.
- Components: PascalCase.tsx. Logic files: camelCase.ts.
- One small component per file.
- Every formula has a comment. Every agent has a test.
- Agents are pure functions and never import another agent.

## Security
- No keys, secrets or tokens in code.
- Secrets live in .env.local and Vercel settings.
- .env*.local stays in .gitignore.
- Database tables use row-level security.

## UI
- Background #09090B, cards #141418, Inter font.
- Big tabular numbers, muted uppercase labels, glass on hero cards.
- Spring animations, 0.08s stagger, dashboard entrance under 1.5s.
- Card hover: lift 4px, deeper shadow, agent-colour glow.
- Button tap scale 0.97 (auth button: hover 1.02, tap 0.98).
- Page change: fade + 8px slide (sign-up to connect: horizontal slide).
- Skeletons while loading. Never a blank screen.
- Respect prefers-reduced-motion.

## Work
- Test, then commit after each working step.
- Check `git status` before every commit.
