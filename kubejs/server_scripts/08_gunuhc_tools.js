// ============================================================
// GUNUHC — 08_gunuhc_tools.js
// Replaces vanilla crafting recipes for all tool types so the
// crafted output is pre-enchanted with Efficiency III and
// Unbreaking I. Netherite upgrades (smithing table) inherit
// enchantments from the diamond base automatically.
// ============================================================

ServerEvents.recipes(event => {
    const MATERIALS = [
        { suffix: 'wooden',  mat: '#minecraft:planks' },
        { suffix: 'stone',   mat: '#minecraft:stone_tool_materials' },
        { suffix: 'iron',    mat: 'minecraft:iron_ingot' },
        { suffix: 'golden',  mat: 'minecraft:gold_ingot' },
        { suffix: 'diamond', mat: 'minecraft:diamond' },
    ];
    const S = 'minecraft:stick';

    const out = id =>
        Item.of(id).enchant('minecraft:efficiency', 3).enchant('minecraft:unbreaking', 1);

    MATERIALS.forEach(function(entry) {
        const suffix = entry.suffix;
        const M = entry.mat;

        ['pickaxe', 'axe', 'shovel', 'hoe'].forEach(function(type) {
            event.remove({ output: 'minecraft:' + suffix + '_' + type });
        });

        // Pickaxe
        event.shaped(out('minecraft:' + suffix + '_pickaxe'),
            ['MMM', ' S ', ' S '], { M: M, S: S });

        // Shovel
        event.shaped(out('minecraft:' + suffix + '_shovel'),
            [' M ', ' S ', ' S '], { M: M, S: S });

        // Axe — both orientations (vanilla ships left + right mirror as separate recipes)
        event.shaped(out('minecraft:' + suffix + '_axe'),
            ['MM ', 'MS ', ' S '], { M: M, S: S });
        event.shaped(out('minecraft:' + suffix + '_axe'),
            [' MM', ' SM', ' S '], { M: M, S: S });

        // Hoe — both orientations
        event.shaped(out('minecraft:' + suffix + '_hoe'),
            ['MM ', ' S ', ' S '], { M: M, S: S });
        event.shaped(out('minecraft:' + suffix + '_hoe'),
            [' MM', ' S ', ' S '], { M: M, S: S });
    });
});
