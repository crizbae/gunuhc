// ============================================================
// GUNUHC — 03_gunuhc_border.js
// Three-phase game loop:
//
//  Phase 1 — Pre-game countdown (startCountdownTicks > 0):
//    Players have blindness + slowness. 5-4-3-2-1 title
//    countdown plays with a note sound. At 0 the game begins.
//
//  Phase 2 — Grace period (gracePeriodTicks > 0):
//    Actionbar shows time until PvP and/or border starts moving.
//    PVP grace (pvpGraceTicks) runs in parallel.
//
//  Phase 3 — Border shrinking (gameActive, grace over):
//    A single worldborder set command is issued, causing Minecraft
//    to linearly interpolate the border to borderFinalSize over
//    borderShrinkSeconds.  No further tick work is needed.
//
// All values live in global.GUNUHC (00_gunuhc_config.js).
// ============================================================

/** Format a whole-second value as M:SS (e.g. 125 → "2:05"). */
const fmtTime = secs => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
};

ServerEvents.tick(event => {
    const g      = global.GUNUHC;
    const server = event.server;

    // ── Phase 1: Pre-game countdown ──────────────────────────
    if (g.startCountdownTicks > 0) {

        // Check BEFORE decrement so the number shown is accurate
        if (g.startCountdownTicks % 20 === 0) {
            const secsLeft = g.startCountdownTicks / 20;
            server.runCommandSilent(`title @a times 0 22 5`);
            server.runCommandSilent(
                `title @a title {"text":"${secsLeft}","color":"yellow","bold":true}`
            );
            server.runCommandSilent(
                `execute as @a at @s run playsound minecraft:block.note_block.pling master @s ~ ~ ~ 1 1`
            );
        }

        g.startCountdownTicks--;

        if (g.startCountdownTicks === 0) {
            // Ensure max HP is 80 and instantly heal to full before regen tops up any remainder
            server.runCommandSilent('gamemode survival @a[tag=gunuhc_playing]');
            server.runCommandSilent('execute as @a[tag=gunuhc_playing] run attribute @s minecraft:generic.max_health base set 80');
            server.runCommandSilent('effect give @a[tag=gunuhc_playing] minecraft:instant_health 1 255 true');
            server.runCommandSilent('effect give @a[tag=gunuhc_playing] minecraft:regeneration 10 4 false');
            server.runCommandSilent('effect give @a[tag=gunuhc_playing] minecraft:saturation 10 255 true');

            g.gameActive       = true;
            g.killboardActive  = false;
            g.borderShrinkStartTick = 0;
            g.gracePeriodTicks = g.borderGracePeriodSeconds * 20;
            g.pvpGraceTicks    = g.pvpGracePeriodSeconds * 20;
            g.deadCount        = 0;

            server.runCommandSilent('gamerule naturalRegeneration false');
            server.runCommandSilent('scoreboard objectives setdisplay sidebar');
            server.runCommandSilent('title @a times 5 40 10');
            server.runCommandSilent(
                'title @a title {"text":"GO!","color":"green","bold":true}'
            );
            server.runCommandSilent(
                'execute as @a at @s run playsound minecraft:entity.player.levelup master @s ~ ~ ~ 1 1'
            );
            server.runCommandSilent(
                'tellraw @a {"text":"[GUNUHC] ▶ Game started! Good luck!","color":"green","bold":true}'
            );
        }
        return;
    }

    if (!g.gameActive) return;

    // ── PVP grace countdown (runs across all game phases) ────
    if (g.pvpGraceTicks > 0) {
        if      (g.pvpGraceTicks === 600 * 20) {
            server.runCommandSilent(
                'tellraw @a ["",{"text":"[GUNUHC] ","color":"gold"},{"text":"⚔ PvP enabled in 10:00","color":"red","bold":true}]'
            );
        } else if (g.pvpGraceTicks === 300 * 20) {
            server.runCommandSilent(
                'tellraw @a ["",{"text":"[GUNUHC] ","color":"gold"},{"text":"⚔ PvP enabled in 5:00","color":"red","bold":true}]'
            );
        } else if (g.pvpGraceTicks === 60 * 20) {
            server.runCommandSilent(
                'tellraw @a ["",{"text":"[GUNUHC] ","color":"gold"},{"text":"⚔ PvP enabled in 1:00","color":"red","bold":true}]'
            );
        } else if (g.pvpGraceTicks === 30 * 20) {
            server.runCommandSilent(
                'tellraw @a ["",{"text":"[GUNUHC] ","color":"gold"},{"text":"⚔ PvP enabled in 0:30!","color":"red","bold":true}]'
            );
        } else if (g.pvpGraceTicks === 10 * 20) {
            server.runCommandSilent(
                'tellraw @a ["",{"text":"[GUNUHC] ","color":"gold"},{"text":"⚔ PvP enabled in 0:10!","color":"red","bold":true}]'
            );
        }

        g.pvpGraceTicks--;

        if (g.pvpGraceTicks === 0) {
            server.runCommandSilent(
                'tellraw @a {"text":"[GUNUHC] ⚔ PVP is now ENABLED!","color":"red","bold":true}'
            );
            server.runCommandSilent('title @a times 10 40 10');
            server.runCommandSilent(
                'title @a title {"text":"⚔ PVP Enabled!","color":"red","bold":true}'
            );
            server.runCommandSilent(
                'execute as @a at @s run playsound minecraft:entity.wither.ambient master @s ~ ~ ~ 1 1.5'
            );
        }
    }

    // ── Phase 2: Grace period countdown ──────────────────────
    if (g.gracePeriodTicks > 0) {

        if (g.gracePeriodTicks % 20 === 0) {
            const pvpSecs    = g.pvpGraceTicks > 0 ? Math.ceil(g.pvpGraceTicks / 20) : 0;
            const borderSecs = g.gracePeriodTicks / 20;
            let bar;
            if (pvpSecs > 0) {
                bar = `[""` +
                    `,{"text":"\u2694 No PvP: ${fmtTime(pvpSecs)}","color":"red"}` +
                    `,{"text":"  \u00b7  ","color":"dark_gray"}` +
                    `,{"text":"\u26a0 Border: ${fmtTime(borderSecs)}","color":"yellow"}]`;
            } else {
                bar = `{"text":"\u26a0 Border: ${fmtTime(borderSecs)}","color":"yellow"}`;
            }
            server.runCommandSilent(`title @a actionbar ${bar}`);
        }

        g.gracePeriodTicks--;

        if (g.gracePeriodTicks === 0) {
            // Fire a single continuous shrink — Minecraft interpolates smoothly
            server.runCommandSilent(
                `execute in ${g.gameDimension} run worldborder set ${g.borderFinalSize} ${g.borderShrinkSeconds}`
            );
            g.currentBorderSize = g.borderFinalSize; // reflects end state
            g.borderShrinkStartTick = server.tickCount;
            server.runCommandSilent(
                `tellraw @a [""` +
                `,{"text":"[GUNUHC] ","color":"gold"}` +
                `,{"text":"\u26a0 The border is now shrinking to ${g.borderFinalSize}x${g.borderFinalSize} over ${Math.floor(g.borderShrinkSeconds / 60)} minutes!","color":"yellow","bold":true}]`
            );
        }
        return;
    }
});

// ── Night vision loop ─────────────────────────────────────────────────────
// Refreshes night vision on ALL participants every 10 s — including dead
// spectators so they can watch the game clearly.
// Effect duration is 300 s so it can never expire between refreshes.
ServerEvents.tick(event => {
    if (!global.GUNUHC.gameActive) return;
    if (event.server.tickCount % 200 !== 0) return;
    event.server.runCommandSilent(
        'effect give @a[tag=gunuhc_playing] minecraft:night_vision infinite 0 true'
    );
});

// ── PVP grace: cancel player-vs-player damage ─────────────────────────────
// EntityEvents.hurt fires before damage is applied and can be cancelled.
// This covers melee, projectiles, and all other player-sourced damage.
EntityEvents.hurt('minecraft:player', event => {
    const g = global.GUNUHC;
    if (!g.gameActive || g.pvpGraceTicks <= 0) return;
    if (event.source.player) {
        event.cancel();
    }
});
