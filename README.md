# ai-meta-prompting-ultimate-risk-game

Dominate the European Theatre in this WWII turn-based strategy game. Command factions under leaders like Churchill or Hitler. Deploy iconic units—from Panzers to U-Boats—manage resources, and battle for territory. Victory awaits.

## 🌐 Live Deployment

🚀 **Production**: [https://ai-meta-prompting-ultimate-risk-game.dilger.dev](https://ai-meta-prompting-ultimate-risk-game.dilger.dev)

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/cdilga/ai-meta-prompting-ultimate-risk-game.git
cd ai-meta-prompting-ultimate-risk-game

# Install dependencies
npm install

# Run locally
npm run dev
```

## 📦 Deployment

This project automatically deploys to Cloudflare Workers when you push to the main branch.

### Manual Deployment
```bash
npm run deploy
```

## 🛠️ Development

### Local Development
```bash
# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

### Environment Variables
- `CLOUDFLARE_API_TOKEN`: Used for deployment (set in GitHub Secrets)

## 📝 Requirements

Role: You are a Senior Full-Stack Game Developer specializing in HTML5 Canvas and Historical Strategy Games.
Objective: Write a complete, bug-free, single-file HTML5 game (HTML, CSS, and JS all in one file) titled "European Theatre: Total Conflict".
Core Requirement: The game must be a Minimum Viable Product (MVP) that runs immediately in a browser without crashing. Prioritize a working game loop over complex graphics.
Game Specifications:
Visuals & Assets:
Use the HTML5 Canvas API for rendering.
Images: Since you cannot generate image files, create a drawCharacter() function that renders a distinct colored square with text for leaders (e.g., "Hitler" on a grey background, "Churchill" on a blue background).
Code Structure for Images: Include commented-out lines showing exactly where I should paste my file paths (e.g., // img.src = 'churchill.jpg';).
Map Design (Europe):
Create a fixed grid map representing the European theatre.
Landmarks: Hardcode specific tiles to represent landmarks (e.g., Tile [5,5] is "Paris/Eiffel Tower", Tile [8,2] is "Berlin/Reichstag").
Geography: Color-code tiles to represent terrain (Blue for English Channel, Green for Plains, Grey for Mountains).
Factions & Leaders (Data Structures):
Implement JavaScript objects for: Nazi Germany (Hitler, SS, Panzer, U-Boat), Britain (Churchill, SAS, U-Class), USA (Eisenhower, Airborne, B-17), Canada (King, Devils Brigade), Russia (Stalin).
Gameplay Mechanics:
Turn-Based Logic: Player 1 moves -> Player 2 moves.
Currency: Simple "War Funds" that regenerate per turn.
Combat: Simple calculation: if (attacker.power > defender.defense) defender.die().
Audio:
Include an <audio> element with id="bgMusic".
Set the source to "erika_marschlied.mp3" but add a "Play Music" button in the UI so the browser allows audio to start (browsers block auto-play by default).
Technical Constraints:
NO external dependencies. Do not use Phaser or React. Use vanilla JS only.
Error Handling: Ensure the game does not freeze if an invalid move is attempted.
Output: The complete, single-file HTML code.

## 🤖 Created with Claude

This project was automatically generated using [the-ultimate-bootstrap](https://github.com/cdilga/the-ultimate-bootstrap).
