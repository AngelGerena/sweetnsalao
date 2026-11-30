# Aviva Kids Bible-story clips — standing rules

- **Every story ends with the Aviva Kids logo sign-off**, exactly like Noah (`noah/noah-style.js`, section 7):
  the logo (`brand/aviva-kids-logo-cut.webp`) springs up from behind the pop-up book as a die-cut card on a
  coral stick, twirls, wobbles, throws paper confetti, and holds ~3 s, with the whoosh / boing / chime sound tail.
- Always deliver **both English and Spanish** versions (MP4 + the interactive player).
- Stories should run **longer than Noah** (Noah was 41 s and felt short): aim for roughly 75–90 s.
- Narration: AI voices only (no real children). Current voices: Mark (EN), Hellen (ES) on ElevenLabs.
- Style: Paper Pop-Up book, Aviva Kids palette (sun yellow #FCE557, cream #FFF6D6, coral #FF6B6B, navy #1B2452).
- Storyboard / script approval first, then build.
- Deliver MP4s **under ~50 MB** so they download from the Claude app (render master at CRF 18, then send a
  2-pass `-b:v 4300k` copy named `*-share.mp4`; a 78 s master at 106 MB would not download).
