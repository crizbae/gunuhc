// ============================================================
// GUNUHC — 02_gunuhc_killboard.js
// Detects PvP kills, announces them in chat, increments the
// 'kills' scoreboard, and reveals the sidebar after the first
// kill of the game.
// ============================================================

EntityEvents.death('minecraft:player', event => {
    const g = global.GUNUHC;
    if (!g.gameActive) return;

    const victim = event.entity;
    const source = event.source;

    // source.entity = the entity responsible for the kill
    const killer = source.entity;
    if (!killer) return;                             // environment kill (fall, fire, etc.)
    if (killer.type !== 'minecraft:player') return; // mob kill — not tracked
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

    // Activate the sidebar on the very first kill
    if (!g.killboardActive) {
        g.killboardActive = true;
        server.runCommandSilent('scoreboard objectives setdisplay sidebar kills');
        server.runCommandSilent(
            'tellraw @a {"text":"[GUNUHC] ★ Killboard is now live!","color":"yellow","bold":true}'
        );
    }
});
