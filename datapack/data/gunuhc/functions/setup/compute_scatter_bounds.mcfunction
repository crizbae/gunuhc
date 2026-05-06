# ============================================================
# GUNUHC — setup/compute_scatter_bounds.mcfunction
# Derives centre (cx, cz) and scatter radius from stored
# min/max coordinates and writes them to data storage so the
# spreadplayers macro can read them.
# ============================================================

# Centre X = (minX + maxX) / 2
scoreboard players operation $cx br_config = $minX br_config
scoreboard players operation $cx br_config += $maxX br_config
scoreboard players operation $cx br_config /= 2 br_const

# Centre Z = (minZ + maxZ) / 2
scoreboard players operation $cz br_config = $minZ br_config
scoreboard players operation $cz br_config += $maxZ br_config
scoreboard players operation $cz br_config /= 2 br_const

# Half-width  = (maxX - minX) / 2
scoreboard players operation $half_w br_config = $maxX br_config
scoreboard players operation $half_w br_config -= $minX br_config
scoreboard players operation $half_w br_config /= 2 br_const

# Half-depth  = (maxZ - minZ) / 2
scoreboard players operation $half_d br_config = $maxZ br_config
scoreboard players operation $half_d br_config -= $minZ br_config
scoreboard players operation $half_d br_config /= 2 br_const

# Radius = smaller of the two halves (keeps teams inside the map)
scoreboard players operation $radius br_config = $half_w br_config
execute if score $half_d br_config < $half_w br_config run scoreboard players operation $radius br_config = $half_d br_config

# Push to data storage so spread_leaders macro can consume them
execute store result storage gunuhc:config cx    int 1 run scoreboard players get $cx     br_config
execute store result storage gunuhc:config cz    int 1 run scoreboard players get $cz     br_config
execute store result storage gunuhc:config radius int 1 run scoreboard players get $radius br_config
