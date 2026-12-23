# Working on this repo

I review code more or less line by line, and I also ask you to review code I wrote by hand.

- **Keep diffs small and focused.** One logical change per PR, at most 200–300 changed lines. Don't reformat, rename
  or refactor code you weren't asked to touch.
- **No surprise scope.** Build only what the task asks for. Don't add dependencies, config or "while I'm here" fixes
  without asking; mention them as suggestions instead.
- **Explain non-obvious lines** with a short comment saying why, not what. No comments that restate the code.
- **Ask before deciding anything this file leaves open.** Don't invent product behavior.

## UI Rules
- Always use semantic variables from `next/src/styles/tokens.css` (never hardcode hex, px radii, or font families).
- Reuse components from `next/src/components/ui` before creating new elements.
- Never read files inside `.stitch-export/` unless explicitly asked for a specific filename.

## TODOs
- Add a loading state for the scoring sheet (`ScoringSheet`).
- Make the team sheet open on the castaway page




