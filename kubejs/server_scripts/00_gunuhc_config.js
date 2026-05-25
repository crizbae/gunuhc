// ============================================================
// GUNUHC — 00_gunuhc_config.js
// Loaded FIRST (alphabetical order). Defines all tuneable
// settings and runtime state shared across every script.
//
// Edit the values in the CONFIG block, then run
//   /kubejs reload server
// for changes to take effect.
// ============================================================

global.GUNUHC = {

    // ── Runtime state (modified at runtime — do not edit) ────
    gameActive:           false,
    killboardActive:      false,
    startCountdownTicks:  0,    // pre-game countdown ticks (set by /gunuhc start)
    gracePeriodTicks:       0,    // counts down to 0 before border starts
    pvpGraceTicks:          0,    // counts down; PVP is blocked while > 0
    borderShrinkStartTick:  0,    // server tick when continuous shrink was fired (0 = not shrinking)
    currentBorderSize:    0,    // tracks worldborder diameter (blocks); set by /gunuhc border
    deadCount:            0,    // incremented each time a participant dies; used by win condition
    // ── Win Condition ─────────────────────────────────────────
    winConditionEnabled:  true,     // /gunuhc dev togglewin to disable for single-team testing

    // ── PVP Grace ────────────────────────────────────────────
    pvpGracePeriodSeconds: 1800,    // PVP disabled for this many seconds after game start

    // ── Border / Shrink ──────────────────────────────────────
    borderFinalSize:           500,   // Border diameter (blocks) at the end of the shrink
    borderShrinkSeconds:      3600,   // Seconds to continuously shrink from start size to borderFinalSize (3600 = 60 min)
    borderGracePeriodSeconds: 3600,   // Grace period (seconds) before shrink begins

    // ── Teams ────────────────────────────────────────────────
    // All 12 available team names (must match /team names in-game)
    teams: [
        'red', 'blue', 'green', 'yellow', 'aqua',
        'gold', 'pink', 'white', 'gray', 'dark_green',
        'dark_red', 'purple'
    ],
    // Hardcoded surface spawn points for each team (X/Z only —
    // spreadplayers finds the correct Y automatically).
    // 12 teams evenly distributed on a circle of radius 850
    // within the default 2000x2000 map (-1000 to 1000).
    // ~445 blocks between adjacent team spawns.
    teamSpawns: {
        red:        { x:    0, z: -850 },  // N      (0°)
        blue:       { x:  431, z: -755 },  // NNE    (30°)
        green:      { x:  687, z: -430 },  // ENE    (60°)
        yellow:     { x:  850, z:    0 },  // E      (90°)
        aqua:       { x:  736, z:  425 },  // ESE    (120°)
        gold:       { x:  426, z:  736 },  // SSE    (150°)
        pink:       { x:    0, z:  850 },  // S      (180°)
        white:      { x: -425, z:  736 },  // SSW    (210°)
        gray:       { x: -738, z:  428 },  // WSW    (240°)
        dark_green: { x: -850, z:    0 },  // W      (270°)
        dark_red:   { x: -736, z: -425 },  // WNW    (300°)
        purple:     { x: -425, z: -736 }   // NNW    (330°)
    },
    // ── Map bounds (updated when /gunuhc scatter is run) ─────
    mapMinX: -1000, mapMaxX: 1000,
    mapMinZ: -1000, mapMaxZ: 1000,

    // ── Dimensions ────────────────────────────────────────────
    // lobbyDimension: players wait here between games (arena kit is active).
    // gameDimension:  the UHC match runs here; terrain generates fresh each
    //                 scatter because players are pushed into unexplored chunks.
    // lobbySpawn:     coordinates players are returned to when a game ends.
    //
    // NOTE: Run  /setworldspawn 0 100 0  once in-game to make the lobby spawn
    // the default spawn point for new players.
    lobbyDimension: 'minecraft:overworld',
    gameDimension:  'minecraft:overworld',
    lobbySpawnX:    3629,
    lobbySpawnY:    175,
    lobbySpawnZ:    4170,

    // ── Arena spawn & PvP zone ──────────────────────────────────
    // arenaPvpRadius: horizontal radius (blocks) around arenaSpawnX/Z
    // where PvP is permitted outside of a UHC game.
    // arenaPvpMaxY:  players above this Y are considered in the lobby,
    //                not the arena, even if they are within the radius.
    arenaSpawnX:    3629,
    arenaSpawnY:    64,
    arenaSpawnZ:    4170,
    arenaPvpRadius: 200,
    arenaPvpMaxY:   167
};
