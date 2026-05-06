// ============================================================
// GUNUHC — 04_gunuhc_commands.js
// Registers all /gunuhc admin commands (requires OP level 2).
//
//  /gunuhc help
//  /gunuhc start <minX> <maxX> <minZ> <maxZ>
//  /gunuhc stop
//  /gunuhc border <size>
//  /gunuhc border shrink      <blocks>
//  /gunuhc border expand      <blocks>
//  /gunuhc border setinterval <seconds>
//  /gunuhc border setamount   <blocks>
//  /gunuhc border setspeed    <seconds>
//  /gunuhc border setgrace    <seconds>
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
                '§e/gunuhc start <minX> <maxX> <minZ> <maxZ> §7— Scatter, countdown & start',
                '§e/gunuhc stop §7— Stop game',
                '§e/gunuhc border <size> §7— Set border centre & size from map bounds',
                '§e/gunuhc border shrink <blocks> §7— Manually shrink border',
                '§e/gunuhc border expand <blocks> §7— Manually expand border',
                '§e/gunuhc border setinterval <seconds> §7— Change shrink interval',
                '§e/gunuhc border setamount <blocks> §7— Change blocks per interval',
                '§e/gunuhc border setspeed <seconds> §7— Change shrink animation duration',
                '§e/gunuhc border setgrace <seconds> §7— Change grace period',
                '§e/gunuhc team list §7— Show online team members',
                `§7Config: shrink §f${g.borderShrinkAmount}§7 blocks over §f${g.borderShrinkDurationSeconds}§7s every §f${g.borderIntervalSeconds}§7s | grace §f${g.borderGracePeriodSeconds}§7s`,
            ].forEach(line => reply(ctx, line));
            return 1;
        })
    );

    // ── /gunuhc start <minX> <maxX> <minZ> <maxZ> ────────────
    root.then(
        Commands.literal('start')
            .then(Commands.argument('minX', Arguments.INTEGER.create(event))
            .then(Commands.argument('maxX', Arguments.INTEGER.create(event))
            .then(Commands.argument('minZ', Arguments.INTEGER.create(event))
            .then(Commands.argument('maxZ', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const minX = Arguments.INTEGER.getResult(ctx, 'minX');
                const maxX = Arguments.INTEGER.getResult(ctx, 'maxX');
                const minZ = Arguments.INTEGER.getResult(ctx, 'minZ');
                const maxZ = Arguments.INTEGER.getResult(ctx, 'maxZ');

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

                // Scatter all teams onto the surface
                server.runCommandSilent(
                    `spreadplayers ${cx} ${cz} 5 ${maxRange} true @a`
                );

                // Blindness + near-total slowness lasting exactly the countdown
                server.runCommandSilent('effect give @a minecraft:blindness 5 0 true');
                server.runCommandSilent('effect give @a minecraft:slowness 5 10 true');

                // Queue the pre-game countdown — tick loop handles the rest
                g.gameActive          = false;
                g.killboardActive     = false;
                g.startCountdownTicks = 5 * 20;

                reply(ctx, '§aPlayers scattered. 5-second countdown started.');
                return 1;
            })))))
    );

    // ── /gunuhc stop ──────────────────────────────────────────
    root.then(
        Commands.literal('stop').executes(ctx => {
            const g = global.GUNUHC;
            g.gameActive      = false;
            g.killboardActive = false;

            ctx.source.server.runCommandSilent(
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
                server.runCommandSilent(`worldborder center ${cx} ${cz}`);
                server.runCommandSilent(`worldborder set ${size}`);
                reply(ctx, `§aBorder centred on §f${cx}, ${cz}§a and set to §f${size}§a blocks.`);
                return 1;
            })
    );

    // /gunuhc border shrink <blocks>
    border.then(
        Commands.literal('shrink')
            .then(Commands.argument('blocks', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const amt = Arguments.INTEGER.getResult(ctx, 'blocks');
                if (amt < 1) { reply(ctx, '§cMust be at least 1.'); return 0; }

                ctx.source.server.runCommandSilent(`worldborder add -${amt}`);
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

                ctx.source.server.runCommandSilent(`worldborder add ${amt}`);
                ctx.source.server.runCommandSilent(
                    `tellraw @a {"text":"[GUNUHC] Admin expanded the border by ${amt} blocks.","color":"green"}`
                );
                reply(ctx, `§aBorder expanded by ${amt} blocks.`);
                return 1;
            }))
    );

    // /gunuhc border setinterval <seconds>
    border.then(
        Commands.literal('setinterval')
            .then(Commands.argument('seconds', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const secs = Arguments.INTEGER.getResult(ctx, 'seconds');
                if (secs < 5) { reply(ctx, '§cMinimum interval is 5 seconds.'); return 0; }

                global.GUNUHC.borderIntervalSeconds = secs;
                global.GUNUHC.borderTicks = 0; // reset current counter
                reply(ctx, `§aBorder interval set to §f${secs}§a seconds.`);
                return 1;
            }))
    );

    // /gunuhc border setamount <blocks>
    border.then(
        Commands.literal('setamount')
            .then(Commands.argument('blocks', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const blocks = Arguments.INTEGER.getResult(ctx, 'blocks');
                if (blocks < 1) { reply(ctx, '§cMust be at least 1.'); return 0; }

                global.GUNUHC.borderShrinkAmount = blocks;
                reply(ctx, `§aBorder shrink amount set to §f${blocks}§a blocks per interval.`);
                return 1;
            }))
    );

    // /gunuhc border setspeed <seconds>
    border.then(
        Commands.literal('setspeed')
            .then(Commands.argument('seconds', Arguments.INTEGER.create(event))
            .executes(ctx => {
                const secs = Arguments.INTEGER.getResult(ctx, 'seconds');
                if (secs < 1) { reply(ctx, '§cMinimum is 1 second.'); return 0; }

                global.GUNUHC.borderShrinkDurationSeconds = secs;
                reply(ctx, `§aBorder shrink animation set to §f${secs}§a second(s).`);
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

                global.GUNUHC.borderGracePeriodSeconds = secs;
                reply(ctx, `§aGrace period set to §f${secs}§a seconds (takes effect on next /gunuhc start).`);
                return 1;
            }))
    );

    root.then(border);

    // ── /gunuhc team list ─────────────────────────────────────
    const teamCmd = Commands.literal('team');
    teamCmd.then(
        Commands.literal('list').executes(ctx => {
            const server = ctx.source.server;
            reply(ctx, '§6══ Online Team Members ══');
            let any = false;

            global.GUNUHC.teams.forEach(name => {
                const members = server.players.filter(
                    p => p.team && p.team.name === name
                );
                if (members.length === 0) return;
                any = true;
                const names = members.map(p => p.username).join('§7, §f');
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
