# ============================================================
# GUNUHC — load.mcfunction
# Runs once on world load / datapack reload.
# KubeJS handles: scatter, border, killboard, golden apple.
# ============================================================
function gunuhc:setup/create_scoreboards
function gunuhc:setup/create_teams

tellraw @a {"text":"[GUNUHC] Datapack loaded! Use /gunuhc help for commands.","color":"green"}
