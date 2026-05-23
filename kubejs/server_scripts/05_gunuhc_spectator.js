// ============================================================
// GUNUHC — 05_gunuhc_spectator.js
// When a player dies during an active game, records their
// death position then, on respawn, returns them to that spot
// in spectator mode.
// ============================================================

/** @type {Object.<string, {x: string, y: string, z: string, dim: string}>} */
const deathPositions = {};

// Deduplication guard shared with killboard — same double-fire defence.
const spectatorDeathTick = new Map(); // victimUUID -> server tickCount

EntityEvents.death('minecraft:player', event => {
    const g = global.GUNUHC;
    if (!g.gameActive) return;

    const player = event.entity;

    // Deduplicate — skip if this death was already handled this tick
    const uuid = player.uuid.toString();
    const tick = event.server.tickCount;
    if (spectatorDeathTick.get(uuid) === tick) return;
    spectatorDeathTick.set(uuid, tick);

    deathPositions[uuid] = {
        x:   player.x.toFixed(3),
        y:   player.y.toFixed(3),
        z:   player.z.toFixed(3),
        dim: player.level.dimension.toString()
    };
    // Tag the player as dead so reconnects and win-condition checks work
    event.server.runCommandSilent(`tag ${player.username} add gunuhc_dead`);
    global.GUNUHC.deadCount = (global.GUNUHC.deadCount || 0) + 1;
});

// If a living participant disconnects, eliminate them. This prevents the win
// condition from getting stuck (they'd drop out of server.players while still
// counted as alive) and is standard UHC behaviour.
PlayerEvents.loggedOut(event => {
    const g = global.GUNUHC;
    if (!g.gameActive) return;

    // Disconnected players are NOT eliminated — they can reconnect and
    // continue playing.  Their tags and death position are preserved.
});

PlayerEvents.respawned(event => {
    const g = global.GUNUHC;
    if (!g.gameActive) return;

    const player = event.player;
    const uuid   = player.uuid.toString();
    const pos    = deathPositions[uuid];
    if (!pos) return;

    delete deathPositions[uuid];

    const server = event.server;
    server.runCommandSilent(`gamemode spectator ${player.username}`);
    server.runCommandSilent(`attribute ${player.username} minecraft:generic.max_health base set 80`);
    server.runCommandSilent(`effect give ${player.username} minecraft:instant_health 1 255 true`);
    server.runCommandSilent(
        `execute in ${pos.dim} run tp ${player.username} ${pos.x} ${pos.y} ${pos.z}`
    );
});
