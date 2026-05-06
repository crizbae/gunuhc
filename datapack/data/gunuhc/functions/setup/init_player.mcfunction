# ============================================================
# GUNUHC — setup/init_player.mcfunction
# Runs once per player (via tick when tag is absent).
# Sets max health to 80 HP (40 hearts) and heals to full.
# ============================================================
attribute @s minecraft:generic.max_health base set 80
effect give @s minecraft:instant_health 1 255 true
tag @s add gunuhc_init
