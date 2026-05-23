# ============================================================
# GUNUHC — tick.mcfunction
# Runs every game tick (20×/second).
# Border, killboard, and scatter are handled by KubeJS.
# ============================================================

# Initialise new players: set 80 max HP and heal to full
execute as @a[tag=!gunuhc_init] run function gunuhc:setup/init_player

# Re-apply spectator to dead players who reconnected in the wrong game mode.
# Requires gunuhc_playing so stale gunuhc_dead tags left on offline players
# after a game ends do not trap them in spectator on their next login.
execute as @a[tag=gunuhc_dead,tag=gunuhc_playing,gamemode=!spectator] run gamemode spectator @s

# Lobby players (adventure mode) get permanent saturation and regeneration
effect give @a[gamemode=adventure] minecraft:saturation 2 0 true
effect give @a[gamemode=adventure] minecraft:regeneration 2 5 true
