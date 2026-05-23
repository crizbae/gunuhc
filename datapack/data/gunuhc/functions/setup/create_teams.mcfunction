# ============================================================
# GUNUHC — setup/create_teams.mcfunction
# Creates up to 12 colour-coded teams (friendly fire OFF).
#
# ASSIGNING PLAYERS:
#   /team join red        <PlayerName>
#   /team join blue       <PlayerName>
#   /team join green      <PlayerName>
#   /team join yellow     <PlayerName>
#   /team join aqua       <PlayerName>
#   /team join gold       <PlayerName>
#   /team join pink       <PlayerName>
#   /team join white      <PlayerName>
#   /team join gray       <PlayerName>
#   /team join dark_green <PlayerName>
#   /team join dark_red    <PlayerName>
#   /team join purple     <PlayerName>
# ============================================================

team add red
team modify red color red
team modify red displayName "Red Team"
team modify red friendlyFire false

team add blue
team modify blue color blue
team modify blue displayName "Blue Team"
team modify blue friendlyFire false

team add green
team modify green color green
team modify green displayName "Green Team"
team modify green friendlyFire false

team add yellow
team modify yellow color yellow
team modify yellow displayName "Yellow Team"
team modify yellow friendlyFire false

team add aqua
team modify aqua color aqua
team modify aqua displayName "Aqua Team"
team modify aqua friendlyFire false

team add gold
team modify gold color gold
team modify gold displayName "Gold Team"
team modify gold friendlyFire false

team add pink
team modify pink color light_purple
team modify pink displayName "Pink Team"
team modify pink friendlyFire false

team add white
team modify white color white
team modify white displayName "White Team"
team modify white friendlyFire false

team add gray
team modify gray color gray
team modify gray displayName "Gray Team"
team modify gray friendlyFire false

team add dark_green
team modify dark_green color dark_green
team modify dark_green displayName "Dark Green Team"
team modify dark_green friendlyFire false

team add dark_red
team modify dark_red color dark_red
team modify dark_red displayName "Dark Red Team"
team modify dark_red friendlyFire false

team add purple
team modify purple color dark_purple
team modify purple displayName "Purple Team"
team modify purple friendlyFire false

# Internal team used during the PVP grace period.
# All players are moved here so friendly-fire off prevents cross-player damage.
team add gunuhc_nopvp
team modify gunuhc_nopvp friendlyFire false
team modify gunuhc_nopvp nametagVisibility never
