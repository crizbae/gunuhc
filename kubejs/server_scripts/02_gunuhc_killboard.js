// ============================================================
// GUNUHC — 02_gunuhc_killboard.js
// Detects PvP kills, announces them in chat, increments the
// 'kills' scoreboard, and reveals the sidebar after the first
// kill of the game.
// ============================================================

// Deduplication guard: EntityEvents.death can fire twice for the same death
// in some KubeJS/Forge builds. Track the last tick each victim was processed.
const killProcessedTick = new Map(); // victimUUID -> server tickCount

EntityEvents.death('minecraft:player', event => {
    const g = global.GUNUHC;
    if (!g.gameActive) return;

    const victim = event.entity;
    const source = event.source;

    // Deduplicate — skip if this death was already handled this tick
    const uuid = victim.uuid.toString();
    const tick = event.server.tickCount;
    if (killProcessedTick.get(uuid) === tick) return;
    killProcessedTick.set(uuid, tick);

    // source.entity = the entity responsible for the kill
    const killer = source.player;  // resolves through projectiles to the attacking player
    if (!killer) return;           // environment kill, mob kill — not tracked
    if (killer.uuid.equals(victim.uuid)) return;    // self-kill — not tracked

    const server = event.server;

    // Increment kill counter on the vanilla 'kills' scoreboard
    server.runCommandSilent(`scoreboard players add ${killer.username} kills 1`);

    // Build kill announcement with team tags if present
    const kTeam = killer.team ? `§7[${killer.team.name}] ` : '';
    const vTeam = victim.team  ? `§7[${victim.team.name}] `  : '';
    server.runCommandSilent(
        `tellraw @a ["",` +
        `{"text":"☠ ","color":"red"},` +
        `{"text":"${kTeam}","color":"gray"},{"text":"${killer.username}","color":"white","bold":true},` +
        `{"text":" killed ","color":"gray"},` +
        `{"text":"${vTeam}","color":"gray"},{"text":"${victim.username}","color":"white","bold":true}]`
    );

    // Ensure the kills sidebar is always showing after a PvP kill
    server.runCommandSilent('scoreboard objectives setdisplay sidebar kills');

    // Announce the killboard on the very first kill
    if (!g.killboardActive) {
        g.killboardActive = true;
        server.runCommandSilent(
            'tellraw @a {"text":"[GUNUHC] ★ Killboard is now live!","color":"yellow","bold":true}'
        );
    }
});
