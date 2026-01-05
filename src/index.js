/**
 * European Theatre: Total Conflict
 * A WWII turn-based strategy game deployed on Cloudflare Workers
 */

const gameHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>European Theatre: Total Conflict</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Courier New', monospace;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: #eee;
            overflow: hidden;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }

        #gameContainer {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px;
            max-width: 1400px;
            width: 100%;
        }

        h1 {
            color: #f39c12;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
            margin-bottom: 10px;
            font-size: 2.5em;
            text-align: center;
        }

        #gameInfo {
            background: rgba(0,0,0,0.7);
            padding: 15px;
            border-radius: 10px;
            margin-bottom: 15px;
            width: 100%;
            max-width: 900px;
            border: 2px solid #f39c12;
        }

        .info-row {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            flex-wrap: wrap;
        }

        .info-item {
            margin: 5px 10px;
        }

        #canvas {
            border: 3px solid #f39c12;
            border-radius: 5px;
            box-shadow: 0 0 20px rgba(243, 156, 18, 0.3);
            background: #0f3460;
            cursor: pointer;
        }

        #controls {
            margin-top: 20px;
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            justify-content: center;
        }

        button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            font-weight: bold;
            transition: all 0.3s;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }

        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0,0,0,0.4);
        }

        button:active {
            transform: translateY(0);
        }

        button:disabled {
            background: #555;
            cursor: not-allowed;
            opacity: 0.5;
        }

        #musicBtn {
            background: linear-gradient(135deg, #f39c12 0%, #e74c3c 100%);
        }

        #logContainer {
            background: rgba(0,0,0,0.8);
            padding: 15px;
            border-radius: 10px;
            margin-top: 15px;
            width: 100%;
            max-width: 900px;
            height: 150px;
            overflow-y: auto;
            border: 2px solid #3498db;
            font-size: 12px;
        }

        .log-entry {
            margin: 3px 0;
            padding: 3px;
            border-left: 3px solid #3498db;
            padding-left: 8px;
        }

        .log-combat {
            border-left-color: #e74c3c;
            color: #ff6b6b;
        }

        .log-turn {
            border-left-color: #f39c12;
            color: #ffd93d;
            font-weight: bold;
        }

        .modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }

        .modal-content {
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            padding: 30px;
            border-radius: 15px;
            border: 3px solid #f39c12;
            text-align: center;
            max-width: 500px;
        }

        .modal-content h2 {
            color: #f39c12;
            margin-bottom: 20px;
            font-size: 2em;
        }

        .modal-content button {
            margin: 10px;
        }
    </style>
</head>
<body>
    <div id="gameContainer">
        <h1>⚔️ European Theatre: Total Conflict ⚔️</h1>

        <div id="gameInfo">
            <div class="info-row">
                <div class="info-item"><strong>Current Turn:</strong> <span id="currentTurn">1</span></div>
                <div class="info-item"><strong>Active Player:</strong> <span id="activePlayer">Germany</span></div>
                <div class="info-item"><strong>War Funds:</strong> <span id="warFunds">100</span></div>
            </div>
            <div class="info-row">
                <div class="info-item"><strong>Selected Unit:</strong> <span id="selectedUnit">None</span></div>
                <div class="info-item"><strong>Mode:</strong> <span id="gameMode">Select Unit</span></div>
            </div>
        </div>

        <canvas id="canvas" width="900" height="600"></canvas>

        <div id="controls">
            <button id="musicBtn" onclick="toggleMusic()">🎵 Play Music</button>
            <button onclick="endTurn()">End Turn</button>
            <button onclick="recruitUnit()">Recruit Unit (Cost: 50)</button>
            <button onclick="showHelp()">❓ Help</button>
            <button onclick="resetGame()">🔄 New Game</button>
        </div>

        <div id="logContainer">
            <div class="log-entry log-turn">⚡ Game Started! Germany's turn.</div>
        </div>
    </div>

    <div id="helpModal" class="modal">
        <div class="modal-content">
            <h2>How to Play</h2>
            <p style="margin: 15px 0; text-align: left;">
                <strong>Objective:</strong> Defeat enemy forces and control the European theatre!<br><br>
                <strong>Controls:</strong><br>
                • Click a unit to select it<br>
                • Click a tile to move selected unit<br>
                • Move onto enemy units to attack<br>
                • Recruit units with War Funds<br>
                • War Funds regenerate each turn<br><br>
                <strong>Combat:</strong> Attacker power vs Defender defense<br>
                <strong>Landmarks:</strong> Special strategic locations on the map
            </p>
            <button onclick="closeHelp()">Got it!</button>
        </div>
    </div>

    <div id="victoryModal" class="modal">
        <div class="modal-content">
            <h2 id="victoryText">Victory!</h2>
            <p id="victoryMessage"></p>
            <button onclick="resetGame(); closeVictory();">Play Again</button>
        </div>
    </div>

    <audio id="bgMusic" loop>
        <!-- To add music: place erika_marschlied.mp3 in your project and update the source below -->
        <!-- <source src="erika_marschlied.mp3" type="audio/mpeg"> -->
    </audio>

    <script>
        // Canvas setup
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');

        // Game constants
        const GRID_SIZE = 15;
        const TILE_SIZE = 60;
        const FUNDS_PER_TURN = 30;
        const RECRUIT_COST = 50;

        // Terrain types with color-coding
        const TERRAIN = {
            PLAINS: { color: '#2ecc71', name: 'Plains' },
            CHANNEL: { color: '#3498db', name: 'English Channel' },
            MOUNTAINS: { color: '#95a5a6', name: 'Mountains' },
            FOREST: { color: '#27ae60', name: 'Forest' }
        };

        // Landmarks - strategic locations hardcoded on specific tiles
        const LANDMARKS = {
            '5,5': { name: 'Paris 🗼', color: '#e74c3c' },
            '8,2': { name: 'Berlin 🏛️', color: '#95a5a6' },
            '2,3': { name: 'London 👑', color: '#3498db' },
            '12,4': { name: 'Moscow ⭐', color: '#c0392b' },
            '7,7': { name: 'Rome 🏛️', color: '#f39c12' },
            '4,10': { name: 'Madrid 🏰', color: '#d35400' }
        };

        // Faction definitions with leaders and units
        const FACTIONS = {
            GERMANY: {
                name: 'Germany',
                color: '#7f8c8d',
                leaderColor: '#2c3e50',
                leader: { name: 'Hitler', type: 'Leader', power: 8, defense: 6 },
                units: {
                    SS: { name: 'SS', power: 7, defense: 5, cost: 50 },
                    PANZER: { name: 'Panzer', power: 9, defense: 7, cost: 75 },
                    UBOAT: { name: 'U-Boat', power: 6, defense: 4, cost: 40 }
                }
            },
            BRITAIN: {
                name: 'Britain',
                color: '#3498db',
                leaderColor: '#2980b9',
                leader: { name: 'Churchill', type: 'Leader', power: 7, defense: 6 },
                units: {
                    SAS: { name: 'SAS', power: 7, defense: 5, cost: 50 },
                    UCLASS: { name: 'U-Class', power: 6, defense: 4, cost: 40 }
                }
            },
            USA: {
                name: 'USA',
                color: '#e74c3c',
                leaderColor: '#c0392b',
                leader: { name: 'Eisenhower', type: 'Leader', power: 8, defense: 6 },
                units: {
                    AIRBORNE: { name: 'Airborne', power: 7, defense: 5, cost: 50 },
                    B17: { name: 'B-17', power: 8, defense: 3, cost: 60 }
                }
            },
            CANADA: {
                name: 'Canada',
                color: '#e67e22',
                leaderColor: '#d35400',
                leader: { name: 'King', type: 'Leader', power: 6, defense: 5 },
                units: {
                    DEVILS_BRIGADE: { name: 'Devils Brigade', power: 7, defense: 6, cost: 55 }
                }
            },
            RUSSIA: {
                name: 'Russia',
                color: '#c0392b',
                leaderColor: '#922b21',
                leader: { name: 'Stalin', type: 'Leader', power: 8, defense: 7 }
            }
        };

        // Game state
        let gameState = {
            turn: 1,
            currentFaction: 'GERMANY',
            factions: {},
            units: [],
            selectedUnit: null,
            map: [],
            gameLog: []
        };

        // Initialize the game
        function initGame() {
            // Create terrain map with varied geography
            gameState.map = [];
            for (let y = 0; y < GRID_SIZE; y++) {
                gameState.map[y] = [];
                for (let x = 0; x < GRID_SIZE; x++) {
                    // English Channel (Blue)
                    if ((x < 2 || x > 13) && y < 5) {
                        gameState.map[y][x] = TERRAIN.CHANNEL;
                    }
                    // Mountains (Grey)
                    else if ((x === 9 || x === 10) && (y > 8 && y < 12)) {
                        gameState.map[y][x] = TERRAIN.MOUNTAINS;
                    }
                    // Forest (Green)
                    else if ((x > 5 && x < 8) && (y > 10)) {
                        gameState.map[y][x] = TERRAIN.FOREST;
                    }
                    // Plains (Green)
                    else {
                        gameState.map[y][x] = TERRAIN.PLAINS;
                    }
                }
            }

            // Initialize faction resources
            Object.keys(FACTIONS).forEach(factionKey => {
                gameState.factions[factionKey] = {
                    warFunds: 100,
                    isActive: ['GERMANY', 'BRITAIN'].includes(factionKey) // Start with 2 active factions
                };
            });

            // Place initial units - Leaders and starting forces
            gameState.units = [
                {
                    x: 8, y: 2,
                    faction: 'GERMANY',
                    ...FACTIONS.GERMANY.leader,
                    id: 'germany-leader'
                },
                {
                    x: 2, y: 3,
                    faction: 'BRITAIN',
                    ...FACTIONS.BRITAIN.leader,
                    id: 'britain-leader'
                },
                {
                    x: 9, y: 3,
                    faction: 'GERMANY',
                    ...FACTIONS.GERMANY.units.SS,
                    id: 'germany-ss-1'
                },
                {
                    x: 3, y: 3,
                    faction: 'BRITAIN',
                    ...FACTIONS.BRITAIN.units.SAS,
                    id: 'britain-sas-1'
                }
            ];

            addLog('⚡ Game Started! Germany\\'s turn.');
            updateUI();
            render();
        }

        // Draw a character/unit on canvas (colored squares with text)
        function drawCharacter(x, y, name, color, isLeader = false) {
            const pixelX = x * TILE_SIZE;
            const pixelY = y * TILE_SIZE;

            // Draw unit square with gradient effect
            const gradient = ctx.createLinearGradient(pixelX, pixelY, pixelX + TILE_SIZE, pixelY + TILE_SIZE);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, adjustBrightness(color, -20));

            ctx.fillStyle = gradient;
            ctx.fillRect(pixelX + 5, pixelY + 5, TILE_SIZE - 10, TILE_SIZE - 10);

            // Special border for leader units
            if (isLeader) {
                ctx.strokeStyle = '#f39c12';
                ctx.lineWidth = 3;
                ctx.strokeRect(pixelX + 5, pixelY + 5, TILE_SIZE - 10, TILE_SIZE - 10);
            } else {
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.strokeRect(pixelX + 5, pixelY + 5, TILE_SIZE - 10, TILE_SIZE - 10);
            }

            // Draw name text on unit
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px Courier New';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(name, pixelX + TILE_SIZE / 2, pixelY + TILE_SIZE / 2);

            // If you have image files, uncomment and modify:
            // const img = new Image();
            // img.onload = function() {
            //     ctx.drawImage(img, pixelX + 5, pixelY + 5, TILE_SIZE - 10, TILE_SIZE - 10);
            // };
            // img.src = 'path/to/' + name.toLowerCase() + '.jpg';
        }

        // Render the entire game state
        function render() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw terrain grid
            for (let y = 0; y < GRID_SIZE; y++) {
                for (let x = 0; x < GRID_SIZE; x++) {
                    const terrain = gameState.map[y][x];
                    ctx.fillStyle = terrain.color;
                    ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);

                    // Grid lines
                    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);

                    // Draw landmarks
                    const key = \`\${x},\${y}\`;
                    if (LANDMARKS[key]) {
                        ctx.fillStyle = LANDMARKS[key].color;
                        ctx.globalAlpha = 0.4;
                        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                        ctx.globalAlpha = 1.0;

                        ctx.fillStyle = '#fff';
                        ctx.font = 'bold 9px Courier New';
                        ctx.textAlign = 'center';
                        ctx.fillText(LANDMARKS[key].name, x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + 10);
                    }
                }
            }

            // Draw all units
            gameState.units.forEach(unit => {
                const faction = FACTIONS[unit.faction];
                const color = unit.type === 'Leader' ? faction.leaderColor : faction.color;
                drawCharacter(unit.x, unit.y, unit.name, color, unit.type === 'Leader');

                // Highlight selected unit
                if (gameState.selectedUnit && gameState.selectedUnit.id === unit.id) {
                    ctx.strokeStyle = '#f1c40f';
                    ctx.lineWidth = 4;
                    ctx.strokeRect(unit.x * TILE_SIZE + 2, unit.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                }
            });
        }

        // Handle canvas clicks
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = Math.floor((e.clientX - rect.left) / TILE_SIZE);
            const y = Math.floor((e.clientY - rect.top) / TILE_SIZE);

            handleTileClick(x, y);
        });

        // Handle tile clicks for unit selection and movement
        function handleTileClick(x, y) {
            // Boundary check
            if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return;

            const clickedUnit = gameState.units.find(u => u.x === x && u.y === y);

            // Select own unit
            if (clickedUnit && clickedUnit.faction === gameState.currentFaction) {
                gameState.selectedUnit = clickedUnit;
                addLog(\`Selected \${clickedUnit.name} at (\${x}, \${y})\`);
                updateUI();
                render();
                return;
            }

            // Move or attack with selected unit
            if (gameState.selectedUnit) {
                const distance = Math.abs(gameState.selectedUnit.x - x) + Math.abs(gameState.selectedUnit.y - y);

                // Movement range limit (2 tiles max)
                if (distance > 2) {
                    addLog('❌ Cannot move that far! (Max 2 tiles)');
                    return;
                }

                // Attack enemy unit
                if (clickedUnit && clickedUnit.faction !== gameState.currentFaction) {
                    combat(gameState.selectedUnit, clickedUnit);
                }
                // Move to empty tile
                else if (!clickedUnit) {
                    gameState.selectedUnit.x = x;
                    gameState.selectedUnit.y = y;
                    addLog(\`\${gameState.selectedUnit.name} moved to (\${x}, \${y})\`);
                    gameState.selectedUnit = null;
                }

                updateUI();
                render();
            }
        }

        // Combat system: if (attacker.power > defender.defense) defender.die()
        function combat(attacker, defender) {
            addLog(\`⚔️ COMBAT: \${attacker.name} (PWR:\${attacker.power}) attacks \${defender.name} (DEF:\${defender.defense})\`, true);

            // Simple combat calculation as specified
            if (attacker.power > defender.defense) {
                addLog(\`💥 \${defender.name} was destroyed!\`, true);

                // Remove defeated unit
                const index = gameState.units.indexOf(defender);
                if (index > -1) {
                    gameState.units.splice(index, 1);
                }

                // Move attacker to defender's position
                attacker.x = defender.x;
                attacker.y = defender.y;

                // Check for victory condition
                checkVictory();
            } else {
                addLog(\`🛡️ \${defender.name} defended successfully!\`, true);

                // Counter-attack if defender is stronger
                if (defender.power > attacker.defense) {
                    addLog(\`💥 Counter-attack destroys \${attacker.name}!\`, true);
                    const index = gameState.units.indexOf(attacker);
                    if (index > -1) {
                        gameState.units.splice(index, 1);
                    }
                }
            }

            gameState.selectedUnit = null;
        }

        // Check if any faction has won
        function checkVictory() {
            const activeFactions = new Set(gameState.units.map(u => u.faction));

            if (activeFactions.size === 1) {
                const winner = Array.from(activeFactions)[0];
                showVictory(FACTIONS[winner].name);
            }
        }

        // End current turn (Player 1 -> Player 2 turn-based logic)
        function endTurn() {
            // Regenerate war funds each turn
            const factionKey = gameState.currentFaction;
            gameState.factions[factionKey].warFunds += FUNDS_PER_TURN;

            // Switch to next active faction
            const factionKeys = Object.keys(FACTIONS);
            let currentIndex = factionKeys.indexOf(gameState.currentFaction);

            do {
                currentIndex = (currentIndex + 1) % factionKeys.length;
                gameState.currentFaction = factionKeys[currentIndex];
            } while (!gameState.factions[gameState.currentFaction].isActive);

            gameState.turn++;
            gameState.selectedUnit = null;

            addLog(\`🔄 Turn \${gameState.turn}: \${FACTIONS[gameState.currentFaction].name}'s turn\`, true);
            updateUI();
            render();
        }

        // Recruit new unit (costs War Funds)
        function recruitUnit() {
            const factionKey = gameState.currentFaction;
            const faction = FACTIONS[factionKey];
            const factionState = gameState.factions[factionKey];

            if (factionState.warFunds < RECRUIT_COST) {
                addLog('❌ Not enough War Funds!');
                return;
            }

            // Get available unit types for this faction
            const unitTypes = Object.values(faction.units || {});
            if (unitTypes.length === 0) {
                addLog('❌ This faction has no units to recruit!');
                return;
            }

            const unitTemplate = unitTypes[Math.floor(Math.random() * unitTypes.length)];

            // Find free spot near faction's existing units
            const factionUnits = gameState.units.filter(u => u.faction === factionKey);
            if (factionUnits.length === 0) {
                addLog('❌ No units on map to recruit near!');
                return;
            }

            const baseUnit = factionUnits[0];
            let placed = false;

            // Try to place within 1 tile of existing unit
            for (let dy = -1; dy <= 1 && !placed; dy++) {
                for (let dx = -1; dx <= 1 && !placed; dx++) {
                    const nx = baseUnit.x + dx;
                    const ny = baseUnit.y + dy;

                    if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                        const occupied = gameState.units.find(u => u.x === nx && u.y === ny);
                        if (!occupied) {
                            const newUnit = {
                                x: nx,
                                y: ny,
                                faction: factionKey,
                                ...unitTemplate,
                                id: \`\${factionKey}-\${unitTemplate.name}-\${Date.now()}\`
                            };
                            gameState.units.push(newUnit);
                            factionState.warFunds -= RECRUIT_COST;
                            addLog(\`✅ Recruited \${unitTemplate.name} at (\${nx}, \${ny})\`);
                            placed = true;
                        }
                    }
                }
            }

            if (!placed) {
                addLog('❌ No free space to recruit unit!');
            }

            updateUI();
            render();
        }

        // Update UI display elements
        function updateUI() {
            document.getElementById('currentTurn').textContent = gameState.turn;
            document.getElementById('activePlayer').textContent = FACTIONS[gameState.currentFaction].name;
            document.getElementById('warFunds').textContent = gameState.factions[gameState.currentFaction].warFunds;
            document.getElementById('selectedUnit').textContent = gameState.selectedUnit ?
                \`\${gameState.selectedUnit.name} (\${gameState.selectedUnit.x}, \${gameState.selectedUnit.y})\` : 'None';
            document.getElementById('gameMode').textContent = gameState.selectedUnit ? 'Move/Attack' : 'Select Unit';
        }

        // Add entry to game log
        function addLog(message, isCombat = false) {
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry';
            if (isCombat) logEntry.classList.add('log-combat');
            if (message.includes('Turn')) logEntry.classList.add('log-turn');
            logEntry.textContent = message;

            const logContainer = document.getElementById('logContainer');
            logContainer.insertBefore(logEntry, logContainer.firstChild);

            // Keep only last 50 log entries
            while (logContainer.children.length > 50) {
                logContainer.removeChild(logContainer.lastChild);
            }
        }

        // Music controls (user-triggered to avoid browser autoplay blocking)
        let musicPlaying = false;
        function toggleMusic() {
            const audio = document.getElementById('bgMusic');
            const btn = document.getElementById('musicBtn');

            if (musicPlaying) {
                audio.pause();
                btn.textContent = '🎵 Play Music';
                musicPlaying = false;
            } else {
                audio.play().catch(e => {
                    addLog('❌ Music file not found. Add erika_marschlied.mp3 to enable background music.');
                });
                btn.textContent = '🔇 Stop Music';
                musicPlaying = true;
            }
        }

        // Help modal controls
        function showHelp() {
            document.getElementById('helpModal').style.display = 'flex';
        }

        function closeHelp() {
            document.getElementById('helpModal').style.display = 'none';
        }

        // Victory modal controls
        function showVictory(winnerName) {
            document.getElementById('victoryText').textContent = \`\${winnerName} Wins!\`;
            document.getElementById('victoryMessage').textContent =
                \`\${winnerName} has dominated the European Theatre! All enemy forces have been eliminated.\`;
            document.getElementById('victoryModal').style.display = 'flex';
        }

        function closeVictory() {
            document.getElementById('victoryModal').style.display = 'none';
        }

        // Reset game to initial state
        function resetGame() {
            gameState = {
                turn: 1,
                currentFaction: 'GERMANY',
                factions: {},
                units: [],
                selectedUnit: null,
                map: [],
                gameLog: []
            };

            document.getElementById('logContainer').innerHTML = '';
            document.getElementById('victoryModal').style.display = 'none';
            initGame();
        }

        // Utility: Adjust color brightness for gradients
        function adjustBrightness(color, amount) {
            const num = parseInt(color.replace('#', ''), 16);
            const r = Math.max(0, Math.min(255, (num >> 16) + amount));
            const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
            const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
            return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
        }

        // Initialize game on window load
        window.addEventListener('load', initGame);

        // Re-render on window resize (optional)
        window.addEventListener('resize', render);
    </script>
</body>
</html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Serve the game on root and /game paths
    if (url.pathname === '/' || url.pathname === '/game') {
      return new Response(gameHTML, {
        headers: {
          'content-type': 'text/html;charset=UTF-8',
          'cache-control': 'public, max-age=3600',
        },
      });
    }

    // API health check endpoint
    if (url.pathname === '/api/health') {
      return new Response(JSON.stringify({
        status: 'ok',
        game: 'European Theatre: Total Conflict',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      }), {
        headers: {
          'content-type': 'application/json',
        },
      });
    }

    // 404 for unknown paths
    return new Response('Not Found - Visit / to play European Theatre: Total Conflict!', {
      status: 404,
      headers: {
        'content-type': 'text/plain',
      },
    });
  },
};
