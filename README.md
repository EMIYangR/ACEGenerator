# ACE Generator

ACE Generator is a local, browser-only tool for building match-result wikitext. Open `index.html` directly; the interface uses `assets/css/index.css`, Bootstrap 5.3 and Bootstrap Icons. No backend, build step or network access is required.

#### Output effect

##### Complete example 1 — BO4, 4 games, 6 players, single-line output

Settings: **BO4**, VOD on, VOD rule = default, VOD stored per Match, Player output = single line. Paste the whole block below into **Template import**, fill ranks 1–6 in Game data, then copy the result from **Output**.

Input:

``` wikitext
==Grand Finals==
{{Matchlist
|M1header=Grand Finals
|M1={{Match|finished=true|p1=0
|twitch=|youtube=
|vod=https://youtu.be/aabbccddeef?t=30
    |map1={{Map|date=November 29, 2026 - 19:00 {{Abbr/CST}} |finished=true}}
    |map2={{Map|date=November 29, 2026 - 19:40 {{Abbr/CST}} |finished=true}}
    |map3={{Map|date=November 29, 2026 - 20:20 {{Abbr/CST}} |finished=true}}
    |map4={{Map|date=November 29, 2026 - 21:00 {{Abbr/CST}} |finished=true}}
    |opponent1={{SoloOpponent|Player A|flag=cn}}
    |opponent2={{SoloOpponent|Player B|flag=kr}}
    |opponent3={{SoloOpponent|Player C|flag=us}}
    |opponent4={{SoloOpponent|Player D|flag=jp}}
    |opponent5={{SoloOpponent|Player E|flag=de}}
    |opponent6={{SoloOpponent|Player F|flag=fr}}
}}
}}
```

Output with ranks `1,2,3,4,5,6` in G1, `2,1,4,3,6,5` in G2, `1,2,3,4,5,6` in G3 and `3,2,1,6,5,4` in G4:

``` wikitext
==Grand Finals==
{{Matchlist
|M1header=Grand Finals
|M1={{Match|finished=true|p1=0
    |twitch=|youtube=
    |vod=https://youtu.be/aabbccddeef?t=30
    |map1={{Map|date=November 29, 2026 - 19:00 {{Abbr/CST}} |finished=true}}
    |map2={{Map|date=November 29, 2026 - 19:40 {{Abbr/CST}} |finished=true}}
    |map3={{Map|date=November 29, 2026 - 20:20 {{Abbr/CST}} |finished=true}}
    |map4={{Map|date=November 29, 2026 - 21:00 {{Abbr/CST}} |finished=true}}
    |opponent1={{SoloOpponent|Player A|flag=cn
        |m1={{MS|1|p=10}}|m2={{MS|2|p=14}}|m3={{MS|1|p=20}}|m4={{MS|3|p=15}}
    }}
    |opponent2={{SoloOpponent|Player B|flag=kr
        |m1={{MS|2|p=7}} |m2={{MS|1|p=20}}|m3={{MS|2|p=14}}|m4={{MS|2|p=21}}
    }}
    |opponent3={{SoloOpponent|Player C|flag=us
        |m1={{MS|3|p=5}} |m2={{MS|4|p=6}} |m3={{MS|3|p=10}}|m4={{MS|1|p=30}}
    }}
    |opponent4={{SoloOpponent|Player D|flag=jp
        |m1={{MS|4|p=3}} |m2={{MS|3|p=10}}|m3={{MS|4|p=6}} |m4={{MS|6|p=3}}
    }}
    |opponent5={{SoloOpponent|Player E|flag=de
        |m1={{MS|5|p=2}} |m2={{MS|6|p=2}} |m3={{MS|5|p=4}} |m4={{MS|5|p=6}}
    }}
    |opponent6={{SoloOpponent|Player F|flag=fr
        |m1={{MS|6|p=1}} |m2={{MS|5|p=4}} |m3={{MS|6|p=2}} |m4={{MS|4|p=9}}
    }}
}}
}}
```

##### Complete example 2 — BO4, 8 games, 6 players, one round per line

Settings: **BO4**, VOD on, VOD rule = default, VOD stored per Match, Player output = one round per line. The eight games show both four-game rounds on separate lines.

Input:

``` wikitext
==Upper Bracket Final==
{{Matchlist
|M1header=Upper Bracket Final
|M1={{Match|finished=true|p1=0
|twitch=|youtube=
|vod=https://youtu.be/aabbccddeef?t=30
    |map1={{Map|date=November 29, 2026 - 19:00 {{Abbr/CST}} |finished=true}}
    |map2={{Map|date=November 29, 2026 - 19:40 {{Abbr/CST}} |finished=true}}
    |map3={{Map|date=November 29, 2026 - 20:20 {{Abbr/CST}} |finished=true}}
    |map4={{Map|date=November 29, 2026 - 21:00 {{Abbr/CST}} |finished=true}}
    |map5={{Map|date=November 29, 2026 - 21:40 {{Abbr/CST}} |finished=true}}
    |map6={{Map|date=November 29, 2026 - 22:20 {{Abbr/CST}} |finished=true}}
    |map7={{Map|date=November 29, 2026 - 23:00 {{Abbr/CST}} |finished=true}}
    |map8={{Map|date=November 29, 2026 - 23:40 {{Abbr/CST}} |finished=true}}
    |opponent1={{SoloOpponent|Player A|flag=cn}}
    |opponent2={{SoloOpponent|Player B|flag=kr}}
    |opponent3={{SoloOpponent|Player C|flag=us}}
    |opponent4={{SoloOpponent|Player D|flag=jp}}
    |opponent5={{SoloOpponent|Player E|flag=de}}
    |opponent6={{SoloOpponent|Player F|flag=fr}}
}}
}}
```

Output with a rotating rank pattern for G1–G8:

``` wikitext
==Upper Bracket Final==
{{Matchlist
|M1header=Upper Bracket Final
|M1={{Match|finished=true|p1=0
    |twitch=|youtube=
    |vod=https://youtu.be/aabbccddeef?t=30
    |map1={{Map|date=November 29, 2026 - 19:00 {{Abbr/CST}} |finished=true}}
    |map2={{Map|date=November 29, 2026 - 19:40 {{Abbr/CST}} |finished=true}}
    |map3={{Map|date=November 29, 2026 - 20:20 {{Abbr/CST}} |finished=true}}
    |map4={{Map|date=November 29, 2026 - 21:00 {{Abbr/CST}} |finished=true}}
    |map5={{Map|date=November 29, 2026 - 21:40 {{Abbr/CST}} |finished=true}}
    |map6={{Map|date=November 29, 2026 - 22:20 {{Abbr/CST}} |finished=true}}
    |map7={{Map|date=November 29, 2026 - 23:00 {{Abbr/CST}} |finished=true}}
    |map8={{Map|date=November 29, 2026 - 23:40 {{Abbr/CST}} |finished=true}}
    |opponent1={{SoloOpponent|Player A|flag=cn
        |m1={{MS|1|p=10}}|m2={{MS|2|p=14}}|m3={{MS|3|p=10}}|m4={{MS|4|p=9}}
        |m5={{MS|5|p=2}} |m6={{MS|6|p=2}} |m7={{MS|1|p=20}}|m8={{MS|2|p=21}}
    }}
    |opponent2={{SoloOpponent|Player B|flag=kr
        |m1={{MS|2|p=7}} |m2={{MS|3|p=10}}|m3={{MS|4|p=6}} |m4={{MS|5|p=6}}
        |m5={{MS|6|p=1}} |m6={{MS|1|p=20}}|m7={{MS|2|p=14}}|m8={{MS|3|p=15}}
    }}
    |opponent3={{SoloOpponent|Player C|flag=us
        |m1={{MS|3|p=5}} |m2={{MS|4|p=6}} |m3={{MS|5|p=4}} |m4={{MS|6|p=3}}
        |m5={{MS|1|p=10}}|m6={{MS|2|p=14}}|m7={{MS|3|p=10}}|m8={{MS|4|p=9}}
    }}
    |opponent4={{SoloOpponent|Player D|flag=jp
        |m1={{MS|4|p=3}} |m2={{MS|5|p=4}} |m3={{MS|6|p=2}} |m4={{MS|1|p=30}}
        |m5={{MS|2|p=7}} |m6={{MS|3|p=10}}|m7={{MS|4|p=6}} |m8={{MS|5|p=6}}
    }}
    |opponent5={{SoloOpponent|Player E|flag=de
        |m1={{MS|5|p=2}} |m2={{MS|6|p=2}} |m3={{MS|1|p=20}}|m4={{MS|2|p=21}}
        |m5={{MS|3|p=5}} |m6={{MS|4|p=6}} |m7={{MS|5|p=4}} |m8={{MS|6|p=3}}
    }}
    |opponent6={{SoloOpponent|Player F|flag=fr
        |m1={{MS|6|p=1}} |m2={{MS|1|p=20}}|m3={{MS|2|p=14}}|m4={{MS|3|p=15}}
        |m5={{MS|4|p=3}} |m6={{MS|5|p=4}} |m7={{MS|6|p=2}} |m8={{MS|1|p=30}}
    }}
}}
}}
```

##### Complete example 3 — BO1 single game

Settings: **BO1**, VOD on, VOD rule = default, VOD stored per Match, Games = 1. After importing, set the Games field to 1.

Input:

``` wikitext
==Qualifier==
{{Matchlist
|M1header=Qualifier
|M1={{Match|finished=true|p1=0
|twitch=|youtube=
|vod=https://youtu.be/aabbccddeef?t=30
    |map1={{Map|date=November 29, 2026 - 19:00 {{Abbr/CST}} |finished=true}}
    |opponent1={{SoloOpponent|Player A|flag=cn}}
    |opponent2={{SoloOpponent|Player B|flag=kr}}
    |opponent3={{SoloOpponent|Player C|flag=us}}
    |opponent4={{SoloOpponent|Player D|flag=jp}}
    |opponent5={{SoloOpponent|Player E|flag=de}}
    |opponent6={{SoloOpponent|Player F|flag=fr}}
}}
}}
```

Output:

``` wikitext
==Qualifier==
{{Matchlist
|M1header=Qualifier
|M1={{Match|finished=true|p1=0
    |twitch=|youtube=
    |vod=https://youtu.be/aabbccddeef?t=30
    |map1={{Map|date=November 29, 2026 - 19:00 {{Abbr/CST}} |finished=true}}
    |opponent1={{SoloOpponent|Player A|flag=cn
        |m1={{MS|1|p=10}}
    }}
    |opponent2={{SoloOpponent|Player B|flag=kr
        |m1={{MS|2|p=7}}
    }}
    |opponent3={{SoloOpponent|Player C|flag=us
        |m1={{MS|3|p=5}}
    }}
    |opponent4={{SoloOpponent|Player D|flag=jp
        |m1={{MS|4|p=3}}
    }}
    |opponent5={{SoloOpponent|Player E|flag=de
        |m1={{MS|5|p=2}}
    }}
    |opponent6={{SoloOpponent|Player F|flag=fr
        |m1={{MS|6|p=1}}
    }}
}}
}}
```

#### Usage Guide

##### Controls

The Controls row has seven checkboxes. Check only the sections you need; unchecked sections are neither shown nor exported. The Points checkbox is disabled because points always follow the selected preset table.

| Control | What it produces |
| --- | --- |
| Title | `Mxheader` line; Title sits in the match header |
| Match | Match status, `\|pX=` and stream placeholders |
| Points | Preset points fields only, selected by BO1 / BO4 V1 / BO4 V2 |
| Qualification | `\|bg=` rank segments and statuses |
| Games | Game count, dates and statuses |
| VOD | Match-level `\|vod=` by default; Split VOD switches to per-game fields |
| Players | Names, regions and per-game ranks |

##### Points rules

| Rule | Points by rank 1–6 |
| --- | --- |
| BO1 | 10 / 7 / 5 / 3 / 2 / 1 for every game |
| BO4 V1 M1 | 10 / 7 / 5 / 3 / 2 / 1 |
| BO4 V1 M2, M3 | 20 / 14 / 10 / 6 / 4 / 2 |
| BO4 V1 M4 | 30 / 21 / 15 / 9 / 6 / 3 |
| BO4 V2 M1, M2 | 10 / 7 / 5 / 3 / 2 / 1 |
| BO4 V2 M3, M4 | 20 / 14 / 10 / 6 / 4 / 2 |

Both BO4 tables repeat every four games. Points are recalculated whenever a rank changes. The **Preset points rules** note on the left always shows the table for the selected rule.

##### VOD rules

The VOD rule appears under the points rule only when the VOD checkbox is checked.

| Rule | Sample input | Output |
| --- | --- | --- |
| Default | `https://youtu.be/aabbccddeef?t=30` | `\|vod=https://youtu.be/aabbccddeef?t=30` |
| Tencent Video | `aabbccddeef` | `\|vod=https://v.qq.com/x/page/aabbccddeef.html` |
| Huya | `1122334455` | `\|vod=https://www.huya.com/video/play/1122334455.html` |
| Douyu | `aA1bB2cC3dD4eE5` | `\|vod=https://v.douyu.com/show/aA1bB2cC3dD4eE5` |

The examples in this document use YouTube short links by default. The **Default** rule keeps a full URL unchanged, including a `t=` parameter.

VOD is stored once per Match by default, so the game table hides the VOD column. **Split VOD** copies that value into every game's VOD field, shows the game column and switches output to per-game `\|vod=`. **Merge VOD** moves the first non-empty game value back to the Match, hides the game column and clears the game fields.

##### Match and game rules

- The match status sets `finished=true` only for **Finished**. Changing Finished back to Pending or Running asks for confirmation because reverting a match status may cause the status display of a finished match to be incorrect.
- The card actions bar holds Add / Remove games, Add / Remove players, a Split / Merge VOD button, the Match VOD field when VOD is match-level, and two checkboxes: Auto-fill and Halftime break.
- The Game data row has a fold arrow on its right, matching the player table. It holds Time zone, Games, and the interval fields controlled by those two checkboxes.
- Auto-fill copies the first game time forward. Halftime break adds ten minutes by default between game 2 and game 3 of every four-game group.
- The game table header is Games / Match time / Match status / VOD. Each game row has a datetime-local picker, a status dropdown and a `×` button that removes that game.
- Unchecking the VOD checkbox hides the VOD rule, the Match VOD field and game VOD fields, and omits `\|vod=` from the output.

##### Player and rank rules

- Add / Remove players changes the count by six; the Players number field also accepts a manual value.
- Player rows contain an index, name, region code, one rank field per game and a live total-points cell. The `×` button removes a single player.
- The total-points cell sums the preset points for that player across all games and updates as ranks change; it is display-only and does not alter the generated wikitext.
- A game is checked whenever the number of filled ranks reaches a multiple of six. Nearby rows are not treated as a fixed group; a six-player match is naturally one group.
- The warning lists duplicated and missing ranks below the Player section. Counts that are not multiples of six do not warn.
- Player output can be a single line or one round per line; columns stay space-aligned.

##### Match lists and time linking

- Multiple `{{Matchlist}}` blocks become separate match lists named after their level-3 heading. `M` numbering restarts per list.
- Lines the generator does not manage, such as comments and extra parameters like `|comment=`, stay in their original position inside Matchlist / Match. Content outside those blocks is left untouched.
- Add match appends a card before the outer `}}` of the imported Matchlist, with no blank line between Match templates.
- With two or more matches, the list header shows the batch time toggle. It is unchecked by default and copies the first match's G1–Gn sequence to later matches in the same list. Auto-fill and halftime changes regenerate that sequence.
- A list with one match hides and ignores the batch time toggle.

##### Navigation and export

The quick navigation bar is pinned to the top. The left column holds the notes card and the plain-text project links; the lower-right corner has a floating back-to-top button that appears after scrolling down one full screen height.

The output updates as you type, is capped at 600px tall, and shows a scrollbar when the result is longer. Copy exports to the clipboard; Download .txt saves `ACE-template.txt`. Clear cookies deletes only this project's `ace_` cookies. The header switches language and light/dark theme.

#### Button reference

| Button / control | Where | What it does |
| --- | --- | --- |
| Clear cookies | Header | Deletes this project's `ace_` cookies. |
| 中文 / EN | Header | Switches interface language. |
| Theme toggle | Header | Switches light/dark mode. |
| Import template | Template import | Parses pasted text and rebuilds the match list. |
| Clear | Template import | Empties the import box. |
| Add match | Match list header | Appends an empty match card. |
| VOD checkbox | Controls | Shows the VOD rule, Match VOD field and game VOD fields. |
| VOD rule radios | Match lists heading | Chooses default, Tencent Video, Huya or Douyu URL building. |
| Panel fold arrows | Template import / Output headings | Folds or unfolds that panel's body. |
| Add / Remove games | Match card | Changes the game count. |
| Split / Merge VOD | Card actions | Switches VOD between match-level and per-game, moving the existing value. |
| Auto-fill checkbox | Card actions | Switches automatic time filling and its interval field. |
| Halftime break checkbox | Card actions | Switches the extra gap between game 2 and game 3 of each four-game group. |
| Add / Remove players | Match card | Changes the player count by six. |
| Remove match | Match header | Deletes that match. |
| Fold arrows | Match header / Player rankings | Folds one match or the ranking table. |
| × | Game / player row | Removes one game or one player. |
| M1…Mn | Quick nav | Jumps to a match and expands it. |
| Expand all / Collapse all | Quick nav | Folds or unfolds everything at once. |
| Top | Floating button | Scrolls back to the top after a one-screen scroll. |
| Notes | Left column (narrow screens) | Expands or folds the pinned notes block. |
| Copy | Output | Copies the generated text. |
| Download .txt | Output | Saves the generated text as a file. |
| Player output | Output | Single line or one round per line. |
