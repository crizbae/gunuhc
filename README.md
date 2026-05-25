# GUNUHC

GUNUHC is a Minecraft 1.20.1 UHC battle royale tool built with a small datapack and KubeJS server scripts. It automates the parts of running a UHC match that are usually tedious: team scattering, border timing, PvP grace, spectator handling, kill tracking, lobby behavior, and UHC-friendly loot changes.

The project is designed for server operators who want a repeatable, admin-controlled match flow without command blocks or a separate minigame plugin.

## Features

- Admin `/gunuhc` command suite for starting, stopping, inspecting, and tuning matches.
- Up to 12 color-coded teams with friendly fire disabled.
- Team-based scatter points across the configured map area.
- Unassigned players are put in spectator mode instead of being scattered.
- 5-second start countdown with blindness, slowness, titles, and sounds.
- Configurable PvP grace period and world border grace period.
- Continuous world border shrink to a configurable final size.
- Kill announcements and a sidebar killboard that appears after the first PvP kill.
- Automatic spectator handling for eliminated players, including reconnect protection.
- Win detection for team and solo play.
- Lobby mode with adventure mode, arena PvP bounds, and reset behavior between games.
- UHC balance changes:
  - Players use 80 HP / 40 hearts.
  - Golden apples heal 20 hearts directly.
  - Natural regeneration is disabled during matches.
  - Ores and animals use cut-clean loot tables.
  - Tools craft with Efficiency III and Unbreaking I.
  - XP is restored for cut-clean ore and animal drops.

## Requirements

- Minecraft Java Edition 1.20.1
- A server loader and mod setup compatible with KubeJS 6
- KubeJS installed on the server
- Operator permissions for match admins

The datapack uses `pack_format` 15 and is intended for Minecraft 1.20.1.

## Installation

1. Install KubeJS on your Minecraft 1.20.1 server.
2. Copy the `kubejs/server_scripts` files into your server's `kubejs/server_scripts` directory.
3. Copy the `datapack` directory into your world datapacks folder, for example:

   ```text
   world/datapacks/gunuhc/
   ```

4. Start or reload the server.
5. Run:

   ```mcfunction
   /reload
   /kubejs reload server
   ```

6. Confirm the datapack is loaded:

   ```mcfunction
   /datapack list
   ```

7. In-game, run:

   ```mcfunction
   /gunuhc help
   ```

## Configuration

Most match settings live in:

```text
kubejs/server_scripts/00_gunuhc_config.js
```

Useful values to review before hosting:

| Setting | Purpose |
| --- | --- |
| `pvpGracePeriodSeconds` | Time before player-vs-player damage is allowed. |
| `borderGracePeriodSeconds` | Time before the world border starts shrinking. |
| `borderShrinkSeconds` | Duration of the continuous border shrink. |
| `borderFinalSize` | Final border diameter in blocks. |
| `mapMinX`, `mapMaxX`, `mapMinZ`, `mapMaxZ` | Default game area used by `/gunuhc start`. |
| `teamSpawns` | Hardcoded scatter centers for each team. |
| `lobbySpawnX/Y/Z` | Where players return after a match. |
| `arenaSpawnX/Y/Z`, `arenaPvpRadius`, `arenaPvpMaxY` | Lobby arena PvP bounds. |

After editing configuration, reload server scripts:

```mcfunction
/kubejs reload server
```

## Running a Match

Create and assign participant teams with vanilla team commands:

```mcfunction
/team join red <PlayerName>
/team join blue <PlayerName>
/team join green <PlayerName>
```

Available teams:

```text
red, blue, green, yellow, aqua, gold, pink, white, gray, dark_green, dark_red, purple
```

Only assigned team members participate in the match. Leave spectators unassigned.

Start with the configured default bounds:

```mcfunction
/gunuhc start
```

Start with custom bounds:

```mcfunction
/gunuhc start <minX> <maxX> <minZ> <maxZ>
```

Example:

```mcfunction
/gunuhc start -1000 1000 -1000 1000
```

Check match state:

```mcfunction
/gunuhc status
```

Stop and reset the current match:

```mcfunction
/gunuhc stop
```

## Admin Commands

| Command | Description |
| --- | --- |
| `/gunuhc help` | Show command help in-game. |
| `/gunuhc start` | Start a match using configured map bounds. |
| `/gunuhc start <minX> <maxX> <minZ> <maxZ>` | Start a match using custom bounds. |
| `/gunuhc stop` | Stop the current match and return players to the lobby. |
| `/gunuhc status` | Show match status, timers, border, player count, and win condition state. |
| `/gunuhc border <size>` | Set the world border size around the current map center. |
| `/gunuhc border shrink <blocks>` | Manually shrink the active border target. |
| `/gunuhc border expand <blocks>` | Manually expand the active border target. |
| `/gunuhc border setfinal <blocks>` | Set the final border size for the next shrink. |
| `/gunuhc border setshrinktime <seconds>` | Set total shrink duration. |
| `/gunuhc border setgrace <seconds>` | Set or adjust border grace period. |
| `/gunuhc border setpvpgrace <seconds>` | Set or adjust PvP grace period. |
| `/gunuhc team list` | List online players by GUNUHC team. |
| `/gunuhc dev togglewin` | Toggle win detection for testing. |

## Host Notes

- Assign players to teams before starting the match.
- Assigned team members are scattered to their configured team spawn areas.
- Unassigned players are put in spectator mode and are not scattered.
- The final kill scores remain visible after a win and reset when the next match starts.
- Offline players who reconnect during a match keep their participant/death state.
