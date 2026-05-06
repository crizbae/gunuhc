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
    gracePeriodTicks:     0,    // counts down to 0 before border starts
    borderTicks:          0,    // counts up toward next shrink trigger

    // ── Border / Shrink ──────────────────────────────────────
    borderIntervalSeconds:       60,  // Shrink every X seconds
    borderShrinkAmount:          10,  // Blocks removed per interval
    borderShrinkDurationSeconds:  5,  // Seconds the border takes to move per shrink
    borderGracePeriodSeconds:   120,  // Grace period before first shrink

    // ── Teams ────────────────────────────────────────────────
    // All 10 available team names (must match /team names in-game)
    teams: [
        'red', 'blue', 'green', 'yellow', 'aqua',
        'gold', 'pink', 'white', 'gray', 'dark_green'
    ],

    // ── Map bounds (updated when /gunuhc scatter is run) ─────
    mapMinX: -500, mapMaxX: 500,
    mapMinZ: -500, mapMaxZ: 500
};
