# Bengkel Rush

A 60-second motorcycle workshop mini game built for the **Cloud9 × JetBrains: Sky's The Limit** hackathon (Event Mini Game category).

A bike rolls into the service bay with a customer complaint. Read the symptom, pick the correct part from four options, and keep the combo alive before the clock runs out.

## How to play

- 60 seconds per shift.
- Correct part: **+10 points × current combo**.
- Wrong part: **−3 seconds**, combo resets to ×1.
- Every 4 correct picks: level up and **+2 seconds** (capped at 60).
- Combo multiplier caps at **×5**, so scores stay readable.
- Higher levels make wrong answers more plausible: distractors increasingly come from the same repair family as the real fault.
- The results screen shows score, level, best combo, accuracy, bikes fixed, and a rank from TRAINEE to MASTER.
- Keys `1`–`4` also answer.
- Scores are saved to a **local leaderboard** (top 5, stored in the browser); each run can be saved once.
- Restart is one click; clearing the leaderboard takes two clicks (the second confirms).
- If the browser tab is hidden, the clock effectively pauses: animation frames stop, and at most 0.5s is deducted when you come back.
- No pop-up dialogs are used.
- The game screen fits one screen on 390×844, 360×640, and 320×568 phones; the start and results screens scroll on shorter phones.

## Run it

Open `index.html` in any modern browser. No build step, no server, no network needed after first load. Live demo: https://nasharjuno-stack.github.io/bengkel-rush/ (GitHub Pages).

## Tooling / JetBrains usage

- Project configuration for **JetBrains WebStorm** is committed under `.idea/` so the workspace opens with the right HTML/CSS/JS setup.
- `.junie/` holds AI-assisted development guidelines prepared for Junie. They are used once the JetBrains license arrives.
- Status, stated plainly: the JetBrains trial has been requested after joining the hackathon and the email has not arrived yet. No JetBrains tool has been used for this project so far, and nothing here claims otherwise. Final review in WebStorm/Junie will happen once the license arrives. No license key or credential is stored in this repository.

## Files

| Path | Author | Purpose |
| --- | --- | --- |
| `index.html` | Arjuno | Game layout and screens |
| `styles.css` | Arjuno | Responsive dark workshop UI |
| `game.js` | Arjuno | Game loop, scoring, leaderboard |
| `README.md` | Arjuno | Documentation |
| `.idea/`, `.junie/` | Arjuno | JetBrains project configuration (trial requested) |
| Design assets, QC, video, submission copy | Zemo | Separate ownership |

One file, one author. No credentials, tokens, or trial codes are stored here.

## License

MIT — see `LICENSE`.
