# ============================================================
# GUNUHC — setup/create_scoreboards.mcfunction
# KubeJS handles all game state. Only kills objective needed.
# ============================================================

# Kill tracking — sidebar is activated by KubeJS on first kill
# 'dummy' type used so KubeJS manual increments are the sole source of truth
scoreboard objectives add kills dummy

# Death tracking — auto-incremented by Minecraft on each player death
scoreboard objectives add deaths deathCount
