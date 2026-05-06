# ============================================================
# GUNUHC — setup/set_map_bounds.mcfunction  [MACRO]
# Sets the scatter area from two corner coordinates.
#
# USAGE:
#   function gunuhc:setup/set_map_bounds {minX:-500,maxX:500,minZ:-500,maxZ:500}
#
# Replace the values with your actual map corners.
# ============================================================
$scoreboard players set $minX br_config $(minX)
$scoreboard players set $maxX br_config $(maxX)
$scoreboard players set $minZ br_config $(minZ)
$scoreboard players set $maxZ br_config $(maxZ)
function gunuhc:setup/compute_scatter_bounds
tellraw @a {"text":"[GUNUHC] Map bounds updated. Scatter radius applied.","color":"green"}
