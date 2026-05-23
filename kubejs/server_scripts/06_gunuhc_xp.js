// ============================================================
// GUNUHC — 06_gunuhc_xp.js
// Restores XP that cutclean would otherwise lose by bypassing
// the furnace.
//
// Ore mining:  grants the furnace smelting XP that would have
//              been earned had the player smelted the raw ore.
//              Skipped when silk touch is used (player will
//              still smelt the ore and earn XP naturally).
//
// Animal kills: grants the furnace cooking XP that would have
//               been earned for the cooked meat.  The mob's
//               inherent combat XP (1-3 pts) still drops from
//               the entity itself and is not doubled here.
// ============================================================

// XP awarded on block break (mirrors furnace smelting values,
// rounded to the nearest whole point).
// iron/gold/copper → 1 pt  |  ancient_debris → 2 pts
const ORE_XP = {
    'minecraft:iron_ore':             1,
    'minecraft:deepslate_iron_ore':   1,
    'minecraft:gold_ore':             1,
    'minecraft:deepslate_gold_ore':   1,
    'minecraft:copper_ore':           1,
    'minecraft:deepslate_copper_ore': 1,
    'minecraft:nether_gold_ore':      1,
    'minecraft:ancient_debris':       2,
};

// XP awarded on entity death (mirrors furnace cooking values).
const ANIMAL_XP = {
    'minecraft:chicken':   1,
    'minecraft:cod':       1,
    'minecraft:cow':       1,
    'minecraft:hoglin':    1,
    'minecraft:mooshroom': 1,
    'minecraft:pig':       1,
    'minecraft:rabbit':    1,
    'minecraft:salmon':    1,
    'minecraft:sheep':     1,
};

// ── Ore mining ──────────────────────────────────────────────
BlockEvents.broken(event => {
    const g = global.GUNUHC;
    if (!g.gameActive) return;

    const player = event.player;
    if (!player) return; // TNT, pistons, etc.

    const xp = ORE_XP[event.block.id];
    if (!xp) return;

    // If silk touch is used the ore block itself drops; the
    // player will smelt it and earn furnace XP the normal way.
    if (player.mainHandItem.getEnchantmentLevel('minecraft:silk_touch') > 0) return;

    event.server.runCommandSilent(`xp add ${player.username} ${xp} points`);
    event.server.runCommandSilent(
        `execute as ${player.username} at @s run playsound minecraft:entity.experience_orb.pickup player @s ~ ~ ~ 1 1`
    );
});

// ── Animal kills ─────────────────────────────────────────────
EntityEvents.death(event => {
    const g = global.GUNUHC;
    if (!g.gameActive) return;

    const xp = ANIMAL_XP[event.entity.type];
    if (!xp) return;

    const killer = event.source.player;  // resolves through projectiles to the attacking player
    if (!killer) return;

    event.server.runCommandSilent(`xp add ${killer.username} ${xp} points`);
});
