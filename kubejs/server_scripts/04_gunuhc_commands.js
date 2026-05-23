// ============================================================
// GUNUHC — 04_gunuhc_commands.js
// Registers all /gunuhc admin commands (requires OP level 2).
//
//  /gunuhc help
//  /gunuhc start
//  /gunuhc start <minX> <maxX> <minZ> <maxZ>
//  /gunuhc stop
//  /gunuhc border <size>
//  /gunuhc border shrink      <blocks>
//  /gunuhc border expand      <blocks>
//  /gunuhc border setfinal    <blocks>
//  /gunuhc border setshrinktime <seconds>
//  /gunuhc border setgrace    <seconds>
//  /gunuhc border setpvpgrace <seconds>
//  /gunuhc status
//  /gunuhc dev togglewin
//  /gunuhc team list
// ============================================================

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event;

    // Shorthand: reply to the command source (player or console)
    const reply = (ctx, msg) => {
        const p = ctx.source.player;
        if (p) p.tell(msg);
    };

    // ── Root ─────────────────────────────────────────────────
    const root = Commands.literal('gunuhc')
        .requires(src => src.hasPermission(2));

    // ── /gunuhc help ─────────────────────────────────────────
    root.then(
        Commands.literal('help').executes(ctx => {
            const g = global.GUNUHC;
            [
                '§6══════════ GUNUHC Commands ══════════',
                '§e/gunuhc start §7— Start with default 2000x2000 bounds',
                '§e/gunuhc start <minX> <maxX> <minZ> <maxZ> §7— Start with custom bounds',
                '§e/gunuhc stop §7— Stop game',
                '§e/gunuhc border <size> §7— Set border centre & size from map bounds',
                '§e/gunuhc border shrink <blocks> §7— Manually shrink border',
                '§e/gunuhc border expand <blocks> §7— Manually expand border',
                '§e/gunuhc border setfinal <blocks> §7— Change target border size after full shrink',
                '§e/gunuhc border setshrinktime <seconds> §7— Change total shrink duration',
                '§e/gunuhc border setgrace <seconds> §7— Change grace period before shrink starts',
                '§e/gunuhc team list §7— Show online team members',
                `§7Config: shrink to §f${g.borderFinalSize}§7 over §f${Math.floor(g.borderShrinkSeconds / 60)}§7 min | grace §f${g.borderGracePeriodSeconds}§7s`,
            ].forEach(line => reply(ctx, line));
            return 1;
        })
    );

    // ── /gunuhc start [minX maxX minZ maxZ] ──────────────────
    // Shared logic used by both the no-arg and 4-arg forms.
    const runStart = (ctx, minX, maxX, minZ, maxZ) => {
        if (minX >= maxX || minZ >= maxZ) {
            reply(ctx, '§cInvalid bounds: minX must be < maxX and minZ must be < maxZ.');
            return 0;
        }

        const g      = global.GUNUHC;
        const server = ctx.source.server;

        g.mapMinX = minX; g.mapMaxX = maxX;
        g.mapMinZ = minZ; g.mapMaxZ = maxZ;

        const cx       = Math.floor((minX + maxX) / 2);
        const cz       = Math.floor((minZ + maxZ) / 2);
        const maxRange = Math.floor(Math.min(maxX - minX, maxZ - minZ) / 2);

        // Tag all current online players as game participants.
        // Clear stale tags first in case a previous game didn't clean up.
        server.runCommandSilent('tag @a remove gunuhc_playing');
        server.runCommandSilent('tag @a add gunuhc_playing');

        // Clear inventories so all players start fresh
        server.runCommandSilent('clear @a[tag=gunuhc_playing]');

        // Scatter teams FIRST — players may be at the lobby (outside the game border).
        // The border must not be set until after they are inside the map.
        var spawns = g.teamSpawns;
        for (var team in spawns) {
            var pos = spawns[team];
            server.runCommandSilent(
                'execute in ' + g.gameDimension + ' run spreadplayers ' + pos.x + ' ' + pos.z + ' 0 20 false @a[team=' + team + ',tag=gunuhc_playing]'
            );
        }
        // Fallback: scatter any players not assigned to a team
        server.runCommandSilent(
            'execute in ' + g.gameDimension + ' run spreadplayers ' + cx + ' ' + cz + ' 50 ' + maxRange + ' false @a[team=,tag=gunuhc_playing]'
        );

        // Now safe to set the world border — all players are inside the map
        const borderDiameter = Math.min(maxX - minX, maxZ - minZ);
        g.currentBorderSize = borderDiameter;
        server.runCommandSilent(`execute in ${g.gameDimension} run worldborder center ${cx} ${cz}`);
        server.runCommandSilent(`execute in ${g.gameDimension} run worldborder set ${borderDiameter}`);

        // Apply blindness and slowness for the 5-second countdown
        server.runCommandSilent('effect give @a minecraft:blindness 6 0 true');
        server.runCommandSilent('effect give @a minecraft:slowness 6 10 true');

        // Reset kill counts for the new game
        server.runCommandSilent('scoreboard players reset * kills');

        // Queue the pre-game countdown — tick loop handles the rest
        g.gameActive          = false;
        g.killboardActive     = false;
        g.startCountdownTicks = 5 * 20;

        reply(ctx, `§aStarting ${borderDiameter}x${borderDiameter} game centred at ${cx}, ${cz}. 5-second countdown started.`);
        return 1;
    };

    const startCmd = Commands.literal('start');

    // /gunuhc start  — uses default 2000x2000 bounds from config
    startCmd.executes(ctx => {
        const g = global.GUNUHC;
        return runStart(ctx, g.mapMinX, g.mapMaxX, g.mapMinZ, g.mapMaxZ);
    });

    // /gunuhc start <minX> <maxX> <minZ> <maxZ>  — custom bounds
    startCmd.then(
        Commands.argument('minX', Arguments.INTEGER.create(event))
        .then(Commands.argument('maxX', Arguments.INTEGER.create(event))
        .then(Commands.argument('minZ', Arguments.INTEGER.create(event))
        .then(Commands.argument('maxZ', Arguments.INTEGER.create(event))
        .executes(ctx => {
            return runStart(
                ctx,
                Arguments.INTEGER.getResult(ctx, 'minX'),
                Arguments.INTEGER.getResult(ctx, 'maxX'),
                Arguments.INTEGER.getResult(ctx, 'minZ'),
                Arguments.INTEGER.getResult(ctx, 'maxZ')
            );
        }))))
    );

    root.then(startCmd);

    // ── /gunuhc stop ──────────────────────────────────────────
    root.then(
        Commands.literal('stop').executes(ctx => {
            const g      = global.GUNUHC;
            const server = ctx.source.server;
            g.gameActive          = false;
            g.killboardActive     = false;
            g.pvpGraceTicks       = 0;
            g.gracePeriodTicks    = 0;
            g.startCountdownTicks = 0;  // abort pre-game countdown if still running
            g.deadCount           = 0;
            g.borderShrinkStartTick = 0;

            server.runCommandSilent('scoreboard objectives setdisplay sidebar');
            server.runCommandSilent('scoreboard players reset * kills');
            // Return all participants to the lobby before removing tags so we
            // can still filter by gunuhc_playing when giving the arena kit.
            server.runCommandSilent(`execute in ${g.gameDimension} run worldborder set 29999984`);
            server.runCommandSilent('gamemode adventure @a[tag=gunuhc_playing]');
            server.runCommandSilent(
                `execute in ${g.lobbyDimension} run tp @a[tag=gunuhc_playing] ${g.lobbySpawnX} ${g.lobbySpawnY} ${g.lobbySpawnZ}`
            );
            server.players
                .filter(p => p.tags.contains('gunuhc_playing'))
                .forEach(p => global.GUNUHC.giveArenaKit(p));
            server.runCommandSilent('tag @a remove gunuhc_dead');
            server.runCommandSilent('tag @a remove gunuhc_playing');
            server.runCommandSilent('gamerule naturalRegeneration true');
            server.runCommandSilent(
                'tellraw @a {"text":"[GUNUHC] ■ Game stopped by an admin.","color":"red"}'
            );
            reply(ctx, '§cGame stopped.');
            return 1;
        })
    );

    // ── /gunuhc border ────────────────────────────────────────
    const border = Commands.literal('border');

    // /gunuhc border <size> — centre on stored map bounds and set border size
    border.then(
        Commands.argument('size', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const size = Arguments.INTEGER.getResult(ctx, 'size');
                if (size < 1) { reply(ctx, '§cSize must be at least 1.'); return 0; }

                const g  = global.GUNUHC;
                const cx = Math.floor((g.mapMinX + g.mapMaxX) / 2);
                const cz = Math.floor((g.mapMinZ + g.mapMaxZ) / 2);

                const server = ctx.source.server;
                global.GUNUHC.currentBorderSize = size;
                global.GUNUHC.borderShrinkStartTick = 0; // cancels any in-progress continuous shrink
                server.runCommandSilent(`execute in ${global.GUNUHC.gameDimension} run worldborder center ${cx} ${cz}`);
                server.runCommandSilent(`execute in ${global.GUNUHC.gameDimension} run worldborder set ${size}`);
                reply(ctx, `§aBorder centred on §f${cx}, ${cz}§a and set to §f${size}§a blocks.`);
                return 1;
            })
    );

    // Helper: re-issue worldborder set preserving the remaining shrink time,
    // so manual shrink/expand adjustments don't cancel the continuous transition.
    const adjustBorder = (ctx, delta) => {
        const g      = global.GUNUHC;
        const server = ctx.source.server;
        const isShrinking = g.borderShrinkStartTick > 0 && g.gameActive && g.gracePeriodTicks <= 0;

        if (isShrinking) {
            const elapsedSecs   = Math.floor((server.tickCount - g.borderShrinkStartTick) / 20);
            const remainingSecs = Math.max(1, g.borderShrinkSeconds - elapsedSecs);
            g.borderFinalSize   = Math.max(1, g.borderFinalSize + delta);
            g.currentBorderSize = g.borderFinalSize;
            server.runCommandSilent(`execute in ${g.gameDimension} run worldborder set ${g.borderFinalSize} ${remainingSecs}`);
        } else {
            g.currentBorderSize = Math.max(1, g.currentBorderSize + delta);
            server.runCommandSilent(`execute in ${g.gameDimension} run worldborder add ${delta}`);
        }
    };

    // /gunuhc border shrink <blocks>
    border.then(
        Commands.literal('shrink')
            .then(Commands.argument('blocks', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const g   = global.GUNUHC;
                const isShrinking = g.borderShrinkStartTick > 0 && g.gameActive && g.gracePeriodTicks <= 0;
                if (!isShrinking) {
                    reply(ctx, '§cThe border has not started shrinking yet. Wait for the grace period to end.');
                    return 0;
                }

                const amt = Arguments.INTEGER.getResult(ctx, 'blocks');
                if (amt < 1) { reply(ctx, '§cMust be at least 1.'); return 0; }

                adjustBorder(ctx, -amt);
                ctx.source.server.runCommandSilent(
                    `tellraw @a {"text":"[GUNUHC] Admin shrunk the border by ${amt} blocks.","color":"red"}`
                );
                reply(ctx, `§cBorder shrunk by ${amt} blocks.`);
                return 1;
            }))
    );

    // /gunuhc border expand <blocks>
    border.then(
        Commands.literal('expand')
            .then(Commands.argument('blocks', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const amt = Arguments.INTEGER.getResult(ctx, 'blocks');
                if (amt < 1) { reply(ctx, '§cMust be at least 1.'); return 0; }

                adjustBorder(ctx, amt);
                ctx.source.server.runCommandSilent(
                    `tellraw @a {"text":"[GUNUHC] Admin expanded the border by ${amt} blocks.","color":"green"}`
                );
                reply(ctx, `§aBorder expanded by ${amt} blocks.`);
                return 1;
            }))
    );

    // /gunuhc border setfinal <blocks>
    border.then(
        Commands.literal('setfinal')
            .then(Commands.argument('blocks', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const blocks = Arguments.INTEGER.getResult(ctx, 'blocks');
                if (blocks < 1) { reply(ctx, '§cMust be at least 1 block.'); return 0; }

                global.GUNUHC.borderFinalSize = blocks;
                reply(ctx, `§aBorder final size set to §f${blocks}§ax${blocks}. Takes effect when shrink starts.`);
                return 1;
            }))
    );

    // /gunuhc border setshrinktime <seconds>
    border.then(
        Commands.literal('setshrinktime')
            .then(Commands.argument('seconds', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const secs = Arguments.INTEGER.getResult(ctx, 'seconds');
                if (secs < 1) { reply(ctx, '§cMinimum is 1 second.'); return 0; }

                global.GUNUHC.borderShrinkSeconds = secs;
                reply(ctx, `§aBorder shrink duration set to §f${secs}§a seconds (${Math.floor(secs / 60)}m ${secs % 60}s). Takes effect when shrink starts.`);
                return 1;
            }))
    );

    // /gunuhc border setgrace <seconds>
    border.then(
        Commands.literal('setgrace')
            .then(Commands.argument('seconds', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const secs = Arguments.INTEGER.getResult(ctx, 'seconds');
                if (secs < 0) { reply(ctx, '§cMust be 0 or greater.'); return 0; }

                const g = global.GUNUHC;
                g.borderGracePeriodSeconds = secs;
                if (g.gameActive) {
                    g.gracePeriodTicks = secs * 20;
                    if (secs === 0) {
                        // Immediately start the continuous shrink
                        ctx.source.server.runCommandSilent(
                            `execute in ${g.gameDimension} run worldborder set ${g.borderFinalSize} ${g.borderShrinkSeconds}`
                        );
                        g.currentBorderSize = g.borderFinalSize;
                        g.borderShrinkStartTick = ctx.source.server.tickCount;
                        ctx.source.server.runCommandSilent(
                            `tellraw @a ["",{"text":"[GUNUHC] ","color":"gold"},{"text":"\u26a0 The border is now shrinking to ${g.borderFinalSize}x${g.borderFinalSize} over ${Math.floor(g.borderShrinkSeconds / 60)} minutes!","color":"yellow","bold":true}]`
                        );
                        reply(ctx, '§aBorder grace ended. Shrink started.');
                    } else {
                        reply(ctx, `§aBorder grace set to §f${secs}§a seconds (applied immediately).`);
                    }
                } else {
                    reply(ctx, `§aGrace period set to §f${secs}§a seconds (takes effect on next /gunuhc start).`);
                }
                return 1;
            }))
    );

    // /gunuhc border setpvpgrace <seconds>
    border.then(
        Commands.literal('setpvpgrace')
            .then(Commands.argument('seconds', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const secs = Arguments.INTEGER.getResult(ctx, 'seconds');
                if (secs < 0) { reply(ctx, '§cMust be 0 or greater.'); return 0; }

                const g      = global.GUNUHC;
                const server = ctx.source.server;
                g.pvpGracePeriodSeconds = secs;
                if (g.gameActive) {
                    if (secs === 0) {
                        // Immediately end PvP grace
                        g.pvpGraceTicks = 0;
                        server.runCommandSilent(
                            'tellraw @a {"text":"[GUNUHC] \u2694 PVP is now ENABLED!","color":"red","bold":true}'
                        );
                        server.runCommandSilent('title @a times 10 40 10');
                        server.runCommandSilent(
                            'title @a title {"text":"\u2694 PVP Enabled!","color":"red","bold":true}'
                        );
                        server.runCommandSilent(
                            'execute as @a at @s run playsound minecraft:entity.wither.ambient master @s ~ ~ ~ 1 1.5'
                        );
                        reply(ctx, '§cPVP grace ended. PvP is now active.');
                    } else {
                        g.pvpGraceTicks = secs * 20;
                        reply(ctx, `§aPVP grace set to §f${secs}§a seconds (applied immediately).`);
                    }
                } else {
                    reply(ctx, secs === 0
                        ? '§aPVP grace disabled (takes effect on next /gunuhc start).'
                        : `§aPVP grace set to §f${secs}§a seconds (takes effect on next /gunuhc start).`);
                }
                return 1;
            }))
    );

    root.then(border);

    // ── /gunuhc status ───────────────────────────────────────
    root.then(
        Commands.literal('status').executes(ctx => {
            const g   = global.GUNUHC;
            const fmt = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
            reply(ctx, '§6══════════ GUNUHC Status ══════════');
            reply(ctx, `§7Game: ${g.gameActive ? '§aACTIVE' : '§cINACTIVE'}`);
            if (g.gameActive) {
                reply(ctx, g.pvpGraceTicks > 0
                    ? `§7PVP Grace: §c${fmt(Math.ceil(g.pvpGraceTicks / 20))} remaining`
                    : '§7PVP Grace: §cPVP ENABLED');
                if (g.gracePeriodTicks > 0) {
                    reply(ctx, `§7Border Grace: §e${fmt(Math.ceil(g.gracePeriodTicks / 20))} until shrink starts`);
                }
                if (g.currentBorderSize > 0) reply(ctx, `§7Border Size: §f${Math.round(g.currentBorderSize)}m`);
                const srv = ctx.source.server;
                let aliveCount = 0, totalCount = 0;
                srv.players.forEach(p => {
                    if (!p.tags.contains('gunuhc_playing')) return;
                    totalCount++;
                    if (!p.tags.contains('gunuhc_dead')) aliveCount++;
                });
                reply(ctx, `§7Players Alive: §f${aliveCount} / ${totalCount}`);
                reply(ctx, `§7Win Condition: ${g.winConditionEnabled ? '§aENABLED' : '§7DISABLED §8(dev)'}`);
            }
            return 1;
        })
    );

    // ── /gunuhc dev ───────────────────────────────────────────
    const dev = Commands.literal('dev');
    dev.then(
        Commands.literal('togglewin').executes(ctx => {
            global.GUNUHC.winConditionEnabled = !global.GUNUHC.winConditionEnabled;
            const state = global.GUNUHC.winConditionEnabled ? '§aENABLED' : '§cDISABLED';
            reply(ctx, `§7Win condition: ${state}`);
            return 1;
        })
    );
    root.then(dev);

    // ── /gunuhc team list ─────────────────────────────────────
    const teamCmd = Commands.literal('team');
    teamCmd.then(
        Commands.literal('list').executes(ctx => {
            const server = ctx.source.server;
            reply(ctx, '§6══ Online Team Members ══');
            let any = false;

            global.GUNUHC.teams.forEach(name => {
                const members = [];
                server.players.forEach(p => {
                    if (p.team && String(p.team.name) === name) members.push(p.username);
                });
                if (members.length === 0) return;
                any = true;
                const names = members.join('§7, §f');
                reply(ctx, `  §e${name}§7: §f${names}`);
            });

            if (!any) reply(ctx, '§7No players are assigned to any team.');
            return 1;
        })
    );
    root.then(teamCmd);

    // Register the root literal
    event.register(root);
});
