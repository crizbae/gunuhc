// ============================================================
// GUNUHC — 01_gunuhc_items.js
// Overrides the golden apple so it heals 20 hearts (40 HP)
// instead of vanilla's Regeneration II + Absorption IV.
// Players have 80 HP max (40 hearts), set via init_player.
// ============================================================

// NOTE: If ItemEvents.foodEaten is not recognised by your
// KubeJS version, rename to PlayerEvents.foodEaten — both
// are used across different KubeJS 6 builds.
ItemEvents.foodEaten('minecraft:golden_apple', event => {
    const { player } = event;

    // Strip the vanilla effects that are applied on eat
    player.removeEffect('minecraft:absorption');
    player.removeEffect('minecraft:regeneration');

    // Heal 40 HP = 20 hearts (capped at player's max health)
    player.health = Math.min(player.maxHealth, player.health + 40);

    player.tell('§6✦ Golden Apple restored §c20 hearts§6.');
});
