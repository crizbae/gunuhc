// ============================================================
// GUNUHC — 03_gunuhc_border.js
// Three-phase game loop:
//
//  Phase 1 — Pre-game countdown (startCountdownTicks > 0):
//    Players have blindness + slowness. 5-4-3-2-1 title
//    countdown plays with a note sound. At 0 the game begins.
//
//  Phase 2 — Grace period (gracePeriodTicks > 0):
//    Actionbar shows time until first border shrink.
//
//  Phase 3 — Border shrinking (gameActive, grace over):
//    Border shrinks by borderShrinkAmount over
//    borderShrinkDurationSeconds every borderIntervalSeconds.
//    Actionbar always shows time until next shrink.
//
// All values live in global.GUNUHC (00_gunuhc_config.js).
// ============================================================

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
            // Start the game
            g.gameActive       = true;
            g.killboardActive  = false;
            g.borderTicks      = 0;
            g.gracePeriodTicks = g.borderGracePeriodSeconds * 20;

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

    // ── Phase 2: Grace period countdown ──────────────────────
    if (g.gracePeriodTicks > 0) {

        if (g.gracePeriodTicks % 20 === 0) {
            const secondsLeft = g.gracePeriodTicks / 20;
            server.runCommandSilent(
                `title @a actionbar {"text":"⚠ Border shrinks in ${secondsLeft}s","color":"yellow"}`
            );
        }

        g.gracePeriodTicks--;

        if (g.gracePeriodTicks === 0) {
            server.runCommandSilent(
                'tellraw @a {"text":"[GUNUHC] ⚠ The border is now shrinking!","color":"red","bold":true}'
            );
            server.runCommandSilent(`title @a times 10 40 10`);
            server.runCommandSilent(
                `title @a title {"text":"Border is shrinking!","color":"red","bold":true}`
            );
            server.runCommandSilent(
                `worldborder add -${g.borderShrinkAmount} ${g.borderShrinkDurationSeconds}`
            );
            g.borderTicks = 0;
        }
        return;
    }

    // ── Phase 3: Border shrink tick ──────────────────────────
    const intervalTicks = g.borderIntervalSeconds * 20;
    g.borderTicks++;

    if (g.borderTicks % 20 === 0) {
        const secsUntil = Math.ceil((intervalTicks - g.borderTicks) / 20);
        server.runCommandSilent(
            `title @a actionbar {"text":"Next border shrink in ${secsUntil}s","color":"yellow"}`
        );
    }

    if (g.borderTicks >= intervalTicks) {
        g.borderTicks = 0;
        server.runCommandSilent(
            `worldborder add -${g.borderShrinkAmount} ${g.borderShrinkDurationSeconds}`
        );
    }
});
