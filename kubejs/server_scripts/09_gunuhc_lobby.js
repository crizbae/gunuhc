// ============================================================
// GUNUHC — 09_gunuhc_lobby.js
// Manages the pre-game lobby.
//
//  • Gives every player a fresh arena kit when they log in or
//    respawn while no game is active (lobby mode).
//  • Exposes global.GUNUHC.giveArenaKit(player) so the win
//    and stop handlers (04, 07) can call it directly when
//    returning players to the lobby after a game ends.
//
// Arena kit: expand the giveArenaKit function below whenever
// the user decides on additional items.
// ============================================================

/** Clear a player's inventory and give them the lobby arena kit. */
const giveArenaKit = player => {
    player.inventory.clear();
    // Ensure the player is at full HP on spawn
    player.server.runCommandSilent(`effect give ${player.username} minecraft:regeneration 10 1 false`);
    // Add more items here, e.g.:
    //   player.give(Item.of('minecraft:bow'));
    //   player.give(Item.of('minecraft:arrow', 16));
};

// Expose so scripts loaded before this one (04, 07) can call it at game-end.
// By the time any command or tick fires, all scripts are loaded, so this is safe.
global.GUNUHC.giveArenaKit = giveArenaKit;

// ── Ensure correct max HP on login (outside of an active game) ──────────
// Sets the HP attribute and fully heals on join.  Skipped mid-match so
// reconnecting players don't cheat a full heal.
PlayerEvents.loggedIn(event => {
    if (global.GUNUHC.gameActive) return;
    const player = event.player;
    event.server.runCommandSilent(`attribute ${player.username} minecraft:generic.max_health base set 80`);
    event.server.runCommandSilent(`effect give ${player.username} minecraft:instant_health 1 255 true`);
});

// ── Give kit on first login (no active game) ─────────────────
PlayerEvents.loggedIn(event => {
    if (global.GUNUHC.gameActive) return;

    const player = event.player;
    // Clean up stale game tags from players who were offline when a game ended.
    // The end-of-game cleanup uses @a (online only), so offline players can
    // retain these tags.  Removing them here prevents tick.mcfunction from
    // permanently forcing the player into spectator.
    if (player.tags.contains('gunuhc_dead'))    event.server.runCommandSilent(`tag ${player.username} remove gunuhc_dead`);
    if (player.tags.contains('gunuhc_playing')) event.server.runCommandSilent(`tag ${player.username} remove gunuhc_playing`);

    // Only hand out kits to players who spawn in the lobby dimension.
    if (player.level.dimension.toString() !== global.GUNUHC.lobbyDimension) return;

    event.server.runCommandSilent(`gamemode adventure ${player.username}`);
    giveArenaKit(player);
});

// ── Give kit on every respawn in the lobby ────────────────────
// Complements 05_gunuhc_spectator.js which handles in-game respawns:
// that handler returns early if !g.gameActive, this one returns early
// if g.gameActive — the two are mutually exclusive.
PlayerEvents.respawned(event => {
    if (global.GUNUHC.gameActive) return;

    const player = event.player;
    if (player.level.dimension.toString() !== global.GUNUHC.lobbyDimension) return;

    event.server.runCommandSilent(`gamemode adventure ${player.username}`);
    giveArenaKit(player);
});

// ── Lobby PvP guard ───────────────────────────────────────────
// Outside of a UHC game, only allow PvP if BOTH the attacker and
// the victim are within arenaPvpRadius blocks of the arena centre.
EntityEvents.hurt('minecraft:player', event => {
    const g = global.GUNUHC;
    if (g.gameActive) return;  // UHC game manages its own PvP rules
    if (!event.source.player) return;  // not player-vs-player damage

    const attacker = event.source.player;
    const victim   = event.entity;
    const r        = g.arenaPvpRadius;
    const ax       = g.arenaSpawnX;
    const az       = g.arenaSpawnZ;

    const maxY    = g.arenaPvpMaxY;
    const inArena = function(p) {
        if (p.y > maxY) return false;
        var dx = p.x - ax;
        var dz = p.z - az;
        return (dx * dx + dz * dz) <= (r * r);
    };

    if (!inArena(attacker) || !inArena(victim)) {
        event.cancel();
    }
});
