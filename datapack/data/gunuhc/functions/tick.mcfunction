# ============================================================
# GUNUHC — tick.mcfunction
# Runs every game tick (20×/second).
# Border, killboard, and scatter are handled by KubeJS.
# ============================================================

# Initialise new players: set 80 max HP and heal to full
execute as @a[tag=!gunuhc_init] run function gunuhc:setup/init_player
