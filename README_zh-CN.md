# ACE 赛事生成器

ACE 赛事生成器是一个本地浏览器工具，用于生成比赛结果 wikitext。直接打开 `index.html` 即可使用；界面样式在 `assets/css/index.css`，依赖 Bootstrap 5.3 与 Bootstrap Icons。无需后端、构建步骤或联网。

#### 输出效果

##### 完整示例 1 — BO4、4 局、6 人、单行选手输出

设置：**BO4**，录像开启，录像规则 = 默认，录像按场保存，选手输出 = 单行。把下面整段粘贴到「模板导入」，在「游戏数据」填好每局 1–6 名，再从「生成结果」复制。

输入：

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

G1 到 G4 依次填入 `1,2,3,4,5,6`、`2,1,4,3,6,5`、`1,2,3,4,5,6`、`3,2,1,6,5,4` 后的输出：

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

##### 完整示例 2 — BO4、8 局、6 人、每轮换行输出

设置：**BO4**，录像开启，录像规则 = 默认，录像按场保存，选手输出 = 每轮换行。八局内容会把两个四局轮次分行显示。

输入：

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

G1–G8 按轮换名次填完后的输出：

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

##### 完整示例 3 — BO1 单局

设置：**BO1**，录像开启，录像规则 = 默认，录像按场保存，局数 = 1。导入后把「局数」设为 1。

输入：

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

输出：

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

#### 使用指南

##### 控制项

控制项区域有七个复选框。只勾选需要填写和输出的部分；未勾选的部分既不显示也不导出。「积分」复选框不可选，因为积分始终按所选预设表计算。

| 控制项 | 生成内容 |
| --- | --- |
| 标题 | `Mxheader` 行；标题位于比赛头部 |
| 比赛 | 比赛状态、`\|pX=` 与直播流占位行 |
| 积分 | 由 BO1 / BO4 V1 / BO4 V2 规则决定的预设积分 |
| 晋级情况 | `\|bg=` 排名分段与状态 |
| 游戏局数 | 局数、时间与状态 |
| 录像 | 默认按场输出 `\|vod=`；拆分后按小局输出 |
| 选手 | 姓名、地区与每局名次 |

##### 积分规则

| 规则 | 名次 1–6 积分 |
| --- | --- |
| BO1 | 每局 10 / 7 / 5 / 3 / 2 / 1 |
| BO4 V1 M1 | 10 / 7 / 5 / 3 / 2 / 1 |
| BO4 V1 M2、M3 | 20 / 14 / 10 / 6 / 4 / 2 |
| BO4 V1 M4 | 30 / 21 / 15 / 9 / 6 / 3 |
| BO4 V2 M1、M2 | 10 / 7 / 5 / 3 / 2 / 1 |
| BO4 V2 M3、M4 | 20 / 14 / 10 / 6 / 4 / 2 |

两种 BO4 积分表都每四局循环。名次变化后会立即重算积分。左侧「预设积分规则」始终显示当前所选规则的积分表。

##### 录像规则

勾选「录像」后，积分规则下方才会显示录像规则。

| 规则 | 示例输入 | 输出 |
| --- | --- | --- |
| 默认 | `https://youtu.be/aabbccddeef?t=30` | `\|vod=https://youtu.be/aabbccddeef?t=30` |
| 腾讯视频 | `aabbccddeef` | `\|vod=https://v.qq.com/x/page/aabbccddeef.html` |
| 虎牙 | `1122334455` | `\|vod=https://www.huya.com/video/play/1122334455.html` |
| 斗鱼 | `aA1bB2cC3dD4eE5` | `\|vod=https://v.douyu.com/show/aA1bB2cC3dD4eE5` |

本文档示例默认使用 YouTube 短链接。**默认**规则会原样保留完整 URL，包括 `t=` 参数。

录像默认按场保存一次，游戏表不显示录像列。**拆分为小局**会把该值复制到每局录像输入、显示录像列，并按小局输出 `\|vod=`；**合并到比赛**会把首个非空的小局值写回比赛、隐藏录像列并清空小局输入。

##### 比赛与游戏局规则

- 比赛状态仅在「已结束」时输出 `finished=true`。从「已结束」改回「未进行」或「进行中」会弹出确认提示：回退比赛状态可能导致已经结束的比赛的状态显示错误。
- 卡片操作栏包含增减局数、增减选手、拆分/合并录像按钮、按场时的比赛 VOD 输入框，以及两个复选框：自动填充与中场休息。
- 「游戏数据」行右侧有折叠箭头，与选手排名行一致；行内包含时区、局数，以及由上述两个复选框控制的间隔输入。
- 自动填充会把首局时间向后复制；中场休息默认在每个四局组的第 2、3 局之间增加 10 分钟。
- 游戏数据表头是「游戏局数 / 比赛时间 / 比赛状态 / 比赛录像」。每局有 datetime-local 时间输入、状态下拉和 `×` 删除按钮。
- 取消录像复选框会隐藏录像规则、比赛 VOD 和每局录像输入，并从输出中移除 `\|vod=`。

##### 选手与名次规则

- 增减选手按钮按 6 人变化；选手数量输入框也支持手动填写。
- 选手行包含序号、姓名、地区代码、每局名次和总积分；`×` 删除单个选手。
- 总积分按预设表汇总该选手各局得分，随名次输入实时更新；它只用于界面显示，不改变生成的 wikitext。
- 某局已填名次数量每达到 6 的倍数就检查一次，不按相邻 6 行分组；6 人比赛天然是一组。
- 提示会列出重复和缺少的排名，显示在选手区块下方；未达到 6 的倍数时不提示。
- 选手输出支持单行或每轮换行，列宽保持对齐。

##### 比赛列表与时间联动

- 多个 `{{Matchlist}}` 会成为独立比赛列表，名称取三级标题，`M` 编号按列表重置。
- 生成器不处理的行（如注释、`|comment=` 等额外参数）会保留在 Matchlist / Match 内的原始位置；这些区块之外的内容不会被改动。
- 添加比赛会在导入 Matchlist 的外层 `}}` 前追加卡片，比赛模板之间不插入空行。
- 列表有 2 个及以上 Match 时，列表头部显示批量填入时间开关；它默认不选中，复制首场 G1–Gn 序列到后续 Match。自动填充和中场休息变化会重新生成该序列。
- 只有 1 个 Match 时，该开关不显示也不生效。

##### 导航与导出

快速导航栏保持置顶；左列是提示卡片和纯文本项目信息；右下角的悬浮按钮在向下滚动一整屏高度后出现，点击回到顶部。

生成结果随输入实时更新，输出框最高 600px，超出后显示滚动条。「复制」写入剪贴板，「下载 .txt」保存为 `ACE-template.txt`。「清空 Cookie」只删除本项目的 `ace_` Cookie。页眉可切换语言与 light/dark 主题。

#### 按钮说明

| 按钮 / 控制项 | 位置 | 作用 |
| --- | --- | --- |
| 清空 Cookie | 页眉 | 删除本项目 `ace_` Cookie。 |
| 中文 / EN | 页眉 | 切换界面语言。 |
| 主题切换 | 页眉 | 切换 light/dark 模式。 |
| 导入模板 | 模板导入 | 解析粘贴内容并重建比赛列表。 |
| 清空 | 模板导入 | 清空导入框。 |
| 添加比赛 | 比赛列表头部 | 追加空白比赛卡片。 |
| 录像复选框 | 控制项 | 显示录像规则、比赛 VOD 与每局录像输入。 |
| 录像规则单选项 | 比赛列表标题 | 选择默认、腾讯视频、虎牙或斗鱼链接拼接。 |
| 面板折叠箭头 | 模板导入 / 生成结果标题 | 折叠或展开对应面板。 |
| 增减局数 | 比赛卡片 | 改变局数。 |
| 拆分 / 合并录像 | 卡片操作栏 | 在按场与按小局之间切换，并搬运已有 VOD 值。 |
| 自动填充复选框 | 卡片操作栏 | 切换自动填时与间隔输入。 |
| 中场休息复选框 | 卡片操作栏 | 切换每个四局组第 2、3 局之间的额外间隔。 |
| 增减选手 | 比赛卡片 | 按 6 人改变选手数。 |
| 移除比赛 | 比赛头部 | 删除该比赛。 |
| 折叠箭头 | 比赛头部 / 选手排名 | 折叠单场比赛或排名表。 |
| × | 游戏 / 选手行 | 删除单个游戏或选手。 |
| M1…Mn | 快速导航 | 跳到对应比赛并展开。 |
| 全部展开 / 全部收起 | 快速导航 | 一次性折叠或展开全部内容。 |
| 顶部 | 悬浮按钮 | 滚动一整屏后显示，点击回到顶部。 |
| 提示 | 左列（窄屏） | 展开或收起固定的提示块。 |
| 复制 | 生成结果 | 复制生成文本。 |
| 下载 .txt | 生成结果 | 保存生成文本。 |
| 选手输出格式 | 生成结果 | 单行或每轮换行。 |
