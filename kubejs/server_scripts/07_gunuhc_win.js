// ============================================================
// GUNUHC — 07_gunuhc_win.js
// Win condition — checked once per second.  When only one
// team (or solo player) has surviving members, the game
// ends and the winner is announced.
// Disable for single-team testing:  /gunuhc dev togglewin
// ============================================================

// ── Win condition ─────────────────────────────────────────────
ServerEvents.tick(event => {
    const g      = global.GUNUHC;
    const server = event.server;

    if (!g.gameActive || !g.winConditionEnabled) return;
    if (server.tickCount % 20 !== 0) return;   // check once per second

    // Only consider players who were tagged as participants at game start.
    // This prevents admins or observers online from interfering with win detection.
    const participants = server.players.filter(p => p.tags.contains('gunuhc_playing'));
    const alive = participants.filter(p => !p.tags.contains('gunuhc_dead'));

    // Nobody has died yet — don't check for a winner
    if (g.deadCount === 0) return;

    // Everyone is dead — declare a draw
    if (alive.length === 0) {
        g.gameActive = false; g.killboardActive = false; g.pvpGraceTicks = 0; g.borderShrinkStartTick = 0;
        server.runCommandSilent('gamerule naturalRegeneration true');
        server.runCommandSilent('title @a times 10 80 30');
        server.runCommandSilent('title @a title {"text":"Draw!","color":"gray","bold":true}');
        server.runCommandSilent(
            'tellraw @a {"text":"[GUNUHC] No survivors — it\'s a draw!","color":"gray","bold":true}'
        );
        server.runCommandSilent(
            'execute as @a at @s run playsound minecraft:entity.wither.death master @s ~ ~ ~ 1 1'
        );
        server.runCommandSilent('scoreboard objectives setdisplay sidebar kills');
        server.runCommandSilent('gamemode adventure @a[tag=gunuhc_playing]');
        // Reset worldborder so the lobby is accessible, then return participants.
        server.runCommandSilent(`execute in ${g.gameDimension} run worldborder set 29999984`);
        server.runCommandSilent(
            `execute in ${g.lobbyDimension} run tp @a[tag=gunuhc_playing] ${g.lobbySpawnX} ${g.lobbySpawnY} ${g.lobbySpawnZ}`
        );
        server.players
            .filter(p => p.tags.contains('gunuhc_playing'))
            .forEach(p => g.giveArenaKit(p));
        server.runCommandSilent('tag @a remove gunuhc_dead');
        server.runCommandSilent('tag @a remove gunuhc_playing');
        return;
    }

    const getTeam = p => p.team ? String(p.team.name) : null;

    const groups = new Set();
    alive.forEach(p => {
        const t = getTeam(p);
        groups.add(t ? t : `__solo__${p.username}`);
    });

    if (groups.size !== 1) return; // multiple groups still alive

    // ── One group remains — declare victory ──
    g.gameActive      = false;
    g.killboardActive = false;
    g.pvpGraceTicks   = 0;
    g.borderShrinkStartTick = 0;
    server.runCommandSilent('gamerule naturalRegeneration true');

    // Winning team name (falls back to player name only for solo/no-team games)
    const winTeamName   = getTeam(alive[0]);
    const displayTeam   = winTeamName ? winTeamName.charAt(0).toUpperCase() + winTeamName.slice(1) : null;
    const titleText     = displayTeam || alive[0].username;
    const chatLabel     = displayTeam ? `Team ${displayTeam}` : alive[0].username;

    server.runCommandSilent('title @a times 10 80 30');
    server.runCommandSilent(
        `title @a title ["",{"text":"${titleText}","color":"gold","bold":true},{"text":" wins!","color":"white","bold":true}]`
    );
    server.runCommandSilent(
        `tellraw @a ["",{"text":"[GUNUHC] ","color":"gold","bold":true},{"text":"${chatLabel} wins the game! Congratulations!","color":"yellow","bold":true}]`
    );
    server.runCommandSilent(
        'execute as @a at @s run playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 1 1'
    );

    server.runCommandSilent('scoreboard objectives setdisplay sidebar kills');
    // Kill scores are intentionally NOT reset here so players can see the
    // final counts. They are reset at the start of the next game.
    server.runCommandSilent('gamemode adventure @a[tag=gunuhc_playing]');
    // Reset worldborder so the lobby is accessible, then return participants.
    server.runCommandSilent(`execute in ${g.gameDimension} run worldborder set 29999984`);
    server.runCommandSilent(
        `execute in ${g.lobbyDimension} run tp @a[tag=gunuhc_playing] ${g.lobbySpawnX} ${g.lobbySpawnY} ${g.lobbySpawnZ}`
    );
    server.players
        .filter(p => p.tags.contains('gunuhc_playing'))
        .forEach(p => g.giveArenaKit(p));
    server.runCommandSilent('tag @a remove gunuhc_dead');
    server.runCommandSilent('tag @a remove gunuhc_playing');
});
