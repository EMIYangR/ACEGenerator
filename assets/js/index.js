(function () {
    const COOKIE_PREFIX = "ace_";
    const UI_COOKIE = COOKIE_PREFIX + "ui";
    function getCookie(name) {
        const prefix = name + "=";
        const found = document.cookie.split(";").map(function (item) { return item.trim(); }).find(function (item) { return item.indexOf(prefix) === 0; });
        return found ? decodeURIComponent(found.substring(prefix.length)) : "";
    }
    function setCookie(name, value) {
        document.cookie = name + "=" + encodeURIComponent(value) + ";path=/;max-age=31536000;SameSite=Lax";
    }
    function deleteCookie(name) {
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    }
    function readUI() {
        try { return JSON.parse(getCookie(UI_COOKIE)) || {}; } catch (e) { return {}; }
    }

    let MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    let SINGLE_POINTS = [10, 7, 5, 3, 2, 1];
    let CYCLE_POINTS = [[10, 7, 5, 3, 2, 1], [20, 14, 10, 6, 4, 2], [20, 14, 10, 6, 4, 2], [30, 21, 15, 9, 6, 3]];
    let CYCLE_V2_POINTS = [SINGLE_POINTS, SINGLE_POINTS, CYCLE_POINTS[1], CYCLE_POINTS[1]];
    let STATUS_CODES = [0, 1, 2];
    let TRUE_VALUES = ["1", "true", "yes", "y", "on", "t"];
    let QUALIFICATION_VALUES = ["byeup", "seedup", "up", "stayup", "stay", "staydown", "down"];
    let CONTROL_KEYS = [
        ["header", "ctrlHeader"],
        ["status", "ctrlStatus"],
        ["points", "ctrlPoints"],
        ["qualification", "ctrlQualification"],
        ["maps", "ctrlMaps"],
        ["vod", "ctrlVod"],
        ["opponents", "ctrlOpponents"]
    ];
    let STRUCTURAL_FIELDS = ["mapCount", "playerCount", "qualSegments"];
    let OPPONENT_FORMAT_SELECT = "opponentFormat";
    let VOD_RULE_SELECT = "globalVodRule";
    let VOD_TEMPLATES = {
        tencent: { prefix: "https://v.qq.com/x/page/", suffix: ".html" },
        huya: { prefix: "https://www.huya.com/video/play/", suffix: ".html" },
        douyu: { prefix: "https://v.douyu.com/show/", suffix: "" }
    };

    let matchList = document.getElementById("matchList");
    let outputEl = document.getElementById("output");
    let importTextEl = document.getElementById("importText");
    let importMessageEl = document.getElementById("importMessage");
    let outputMessageEl = document.getElementById("outputMessage");
    let controlNav = document.getElementById("controlNav");
    let quickNav = document.getElementById("quickNav");

    let savedUI = readUI();
    let firstMatch = createMatch();
    let state = {
        controls: Object.assign({ header: true, status: true, points: false, qualification: false, maps: true, vod: true, opponents: true }, savedUI.controls || {}),
        system: savedUI.system === "single" || savedUI.system === "v2" ? savedUI.system : "4n",
        autoTime: typeof savedUI.autoTime === "boolean" ? savedUI.autoTime : true,
        interval: Number.isFinite(savedUI.interval) ? savedUI.interval : 40,
        groupBreak: typeof savedUI.groupBreak === "boolean" ? savedUI.groupBreak : true,
        groupBreakMinutes: Number.isFinite(savedUI.groupBreakMinutes) ? savedUI.groupBreakMinutes : 10,
        opponentFormat: savedUI.opponentFormat === "perRound" ? "perRound" : "oneLine",
        vodRule: Object.prototype.hasOwnProperty.call(VOD_TEMPLATES, savedUI.vodRule) ? savedUI.vodRule : "default",
        theme: savedUI.theme === "dark" ? "dark" : "light",
        lists: [{ title: "", rawBefore: [], wrapperTail: [], timeLink: false, matches: [firstMatch] }],
        matches: [firstMatch],
        activeListIndex: 0,
        activeNavList: -1,
        collapsedMatches: savedUI.collapsedMatches || {},
        collapsedGames: savedUI.collapsedGames || {},
        collapsedPlayers: savedUI.collapsedPlayers || {}
    };
    let outputText = "";

    function syncMatches() {
        state.matches = [];
        state.lists.forEach(function (list, listIndex) {
            list.matches.forEach(function (match, matchIndex) {
                match.listIndex = listIndex;
                match.localIndex = matchIndex;
                state.matches.push(match);
            });
        });
    }
    function activeList() {
        return state.lists[state.activeListIndex] || state.lists[0];
    }

    function saveUI() {
        setCookie(UI_COOKIE, JSON.stringify({
            controls: state.controls,
            system: state.system,
            autoTime: state.autoTime,
            interval: state.interval,
            groupBreak: state.groupBreak,
            groupBreakMinutes: state.groupBreakMinutes,
            opponentFormat: state.opponentFormat,
            vodRule: state.vodRule,
            theme: state.theme,
            collapsedMatches: state.collapsedMatches,
            collapsedGames: state.collapsedGames,
            collapsedPlayers: state.collapsedPlayers
        }));
    }

    function t(key, fallback) {
        return window.I18n.t(key, fallback);
    }

    function foldIcon(expanded) {
        return '<i class="bi bi-chevron-' + (expanded ? "down" : "right") + '"></i>';
    }

    function applyTheme(theme) {
        state.theme = theme === "dark" ? "dark" : "light";
        let dark = state.theme === "dark";
        document.documentElement.setAttribute("data-bs-theme", state.theme);
        let button = document.getElementById("themeToggle");
        if (!button) return;
        let icon = button.querySelector("i");
        if (icon) icon.className = dark ? "bi bi-sun-fill" : "bi bi-moon-stars-fill";
        button.setAttribute("aria-pressed", String(dark));
        button.setAttribute("aria-label", t("switchTheme"));
        button.setAttribute("title", dark ? t("themeLight") : t("themeDark"));
    }

    function syncVodRuleVisibility() {
        let rule = document.getElementById("vodRule");
        if (rule) rule.classList.toggle("is-hidden", !state.controls.vod);
    }

    function syncSideRules() {
        let target = document.querySelector('[data-i18n-html="sideRulesHtml"]');
        if (!target) return;
        let key = state.system === "single" ? "sideRulesSingleHtml" : (state.system === "v2" ? "sideRulesV2Html" : "sideRulesV1Html");
        target.innerHTML = t(key, t("sideRulesHtml"));
    }

    function createMatch() {
        return {
            header: "",
            status: 0,
            vod: "",
            vodMode: "match",
            points: [0, 0, 0, 0, 0, 0],
            qualSegments: "",
            qualStatuses: {},
            inlineKeys: [],
            rawInner: [],
            rawOuter: [],
            rawStream: false,
            timezone: "CST",
            mapCount: 4,
            playerCount: 6,
            maps: Array.from({ length: 4 }, function () { return { time: "", status: 0, vod: "" }; }),
            opponents: Array.from({ length: 6 }, function () {
                return { name: "", flag: "cn", results: Array.from({ length: 4 }, function () { return { rank: "", points: "" }; }) };
            })
        };
    }

    function clamp(value, min, max) {
        if (!Number.isFinite(value)) return min;
        return Math.max(min, Math.min(max, value));
    }

    function normalizeMapCount(value) {
        let count = clamp(Number(value), 1, 24);
        if (state.system !== "single") count = clamp(Math.round(count / 4) * 4, 4, 24);
        return count;
    }

    function normalizePlayerCount(value) {
        let count = clamp(Number(value), 1, 120);
        return clamp(Math.round(count / 6) * 6, 6, 120);
    }

    function esc(value) {
        return String(value === undefined || value === null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    function isTruthy(value) {
        return TRUE_VALUES.includes(String(value === undefined || value === null ? "" : value).trim().toLowerCase());
    }

    function pointsForRank(rank, mapIndex) {
        let value = String(rank).trim();
        if (value === "") return "";
        let number = Number(value);
        if (!Number.isInteger(number) || number < 1 || number > 6) return "";
        let table = state.system === "single"
            ? SINGLE_POINTS
            : (state.system === "v2" ? CYCLE_V2_POINTS : CYCLE_POINTS)[mapIndex % 4];
        return table[number - 1];
    }

    function opponentTotal(opponent) {
        return opponent.results.reduce(function (sum, result) {
            return sum + (Number(result.points) || 0);
        }, 0);
    }

    function formatVod(value) {
        let raw = String(value === undefined || value === null ? "" : value).trim();
        if (!raw || state.vodRule === "default") return raw;
        let template = VOD_TEMPLATES[state.vodRule];
        if (!template) return raw;
        if (raw.indexOf(template.prefix) === 0 && (!template.suffix || raw.slice(-template.suffix.length) === template.suffix)) return raw;
        return template.prefix + raw + template.suffix;
    }

    function updateTotalPoint(matchIndex, opponentIndex) {
        let match = state.matches[matchIndex];
        let cell = matchList.querySelector('[data-total-points][data-match="' + matchIndex + '"][data-op="' + opponentIndex + '"]');
        if (match && cell) cell.textContent = opponentTotal(match.opponents[opponentIndex]);
    }

    function splitQualSegments(value) {
        return String(value || "").split(",").map(function (part) { return part.trim(); }).filter(Boolean);
    }

    function applyQualification(match, value) {
        let statuses = {};
        splitQualSegments(value).forEach(function (part) {
            let pair = part.split("=");
            let key = pair[0].trim();
            let code = (pair[1] || "").trim();
            if (key) statuses[key] = QUALIFICATION_VALUES.includes(code) ? code : "";
        });
        match.qualSegments = Object.keys(statuses).join(",");
        match.qualStatuses = statuses;
    }

    function qualificationValue(match) {
        return splitQualSegments(match.qualSegments).map(function (segment) {
            let code = match.qualStatuses[segment];
            return code ? segment + "=" + code : "";
        }).filter(Boolean).join(",");
    }

    function inlineTail(match, bgValue, inlineKeys) {
        return inlineKeys.map(function (key) {
            if (key === "bg") return "|bg=" + bgValue;
            if (key === "twitch") return "|twitch=";
            if (key === "youtube") return "|youtube=";
            if (key === "vod") return "|vod=" + formatVod(match.vod);
            if (/^p\d+$/.test(key)) {
                let value = String(match.points[Number(key.slice(1)) - 1] || "").trim();
                let numeric = Number(value);
                return "|" + key + "=" + (value === "" ? "" : (Number.isNaN(numeric) ? value : numeric));
            }
            return "";
        }).join("");
    }

    function inlineComplete(match, bgValue, inlineKeys) {
        return inlineKeys.length > 0 && inlineKeys.every(function (key) {
            if (key === "twitch" || key === "youtube") return true;
            if (key === "vod") return !!String(match.vod).trim();
            if (key === "bg") return !!bgValue;
            if (/^p\d+$/.test(key)) return String(match.points[Number(key.slice(1)) - 1] || "").trim() !== "";
            return false;
        });
    }

    function resizeMaps(match) {
        let count = normalizeMapCount(match.mapCount);
        match.mapCount = count;
        while (match.maps.length < count) match.maps.push({ time: "", status: 0, vod: "" });
        match.maps.length = count;
        match.opponents.forEach(function (opponent) {
            while (opponent.results.length < count) opponent.results.push({ rank: "", points: "" });
            opponent.results.length = count;
        });
    }

    function resizePlayers(match) {
        let count = clamp(Number(match.playerCount), 1, 120);
        match.playerCount = count;
        while (match.opponents.length < count) {
            match.opponents.push({
                name: "",
                flag: "cn",
                results: Array.from({ length: match.mapCount }, function () { return { rank: "", points: "" }; })
            });
        }
        match.opponents.length = count;
    }

    function recalcPoints(match) {
        match.opponents.forEach(function (opponent) {
            opponent.results.forEach(function (result, mapIndex) {
                result.points = pointsForRank(result.rank, mapIndex);
            });
        });
    }

    function toLocalInput(dateText) {
        let parts = String(dateText).match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})\s*-\s*(\d{1,2}):(\d{2})$/);
        if (!parts) return "";
        let month = MONTHS.indexOf(parts[1]);
        if (month < 0) return "";
        return parts[3] + "-" + String(month + 1).padStart(2, "0") + "-" + String(Number(parts[2])).padStart(2, "0") + "T" + String(Number(parts[4])).padStart(2, "0") + ":" + parts[5];
    }

    function formatMapDate(match, map) {
        if (!map.time) return "";
        let parts = String(map.time).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
        if (!parts) return "";
        let month = MONTHS[Number(parts[2]) - 1];
        if (!month) return "";
        let abbr = String(match.timezone || "").trim();
        let suffix = abbr ? " {{Abbr/" + abbr + "}}" : "";
        return month + " " + Number(parts[3]) + ", " + parts[1] + " - " + parts[4] + ":" + parts[5] + suffix;
    }

    function addMinutes(timeString, minutes) {
        let parts = String(timeString).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
        if (!parts) return "";
        let date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]), Number(parts[4]), Number(parts[5]));
        date.setMinutes(date.getMinutes() + minutes);
        return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0") + "T" + String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0");
    }

    function timeGapTo(index) {
        return state.interval + (state.groupBreak && index % 4 === 2 ? state.groupBreakMinutes : 0);
    }

    function propagateTimes(match, fromIndex) {
        for (let i = fromIndex + 1; i < match.maps.length; i++) {
            let previous = match.maps[i - 1].time;
            if (!previous) break;
            match.maps[i].time = addMinutes(previous, timeGapTo(i));
        }
    }

    function recalculateTimesFromFirst() {
        state.matches.forEach(function (match, matchIndex) {
            let first = match.maps.findIndex(function (map) { return !!map.time; });
            if (first >= 0) {
                propagateTimes(match, first);
                syncMapTimeInputs(matchIndex, first);
            }
        });
    }

    function syncMapTimeInputs(matchIndex, fromIndex) {
        let maps = state.matches[matchIndex].maps;
        for (let i = fromIndex + 1; i < maps.length; i++) {
            let input = matchList.querySelector('[data-field="mapTime"][data-match="' + matchIndex + '"][data-index="' + i + '"]');
            if (input) input.value = maps[i].time;
        }
    }

    function propagateFirstMatchTimes(list) {
        if (!list || !list.matches.length || !state.autoTime) return;
        let first = list.matches[0];
        let firstFilled = first.maps.findIndex(function (map) { return !!map.time; });
        if (firstFilled >= 0) propagateTimes(first, firstFilled);
    }
    function copyFirstMatchTimes(list) {
        if (!list || !list.matches.length) return;
        let template = list.matches[0].maps.map(function (map) { return map.time; });
        list.matches.forEach(function (match, matchIndex) {
            if (matchIndex === 0) return;
            match.maps.forEach(function (map, mapIndex) { map.time = template[mapIndex] || ""; });
        });
    }
    function applyRoundTimes(list) {
        propagateFirstMatchTimes(list);
        copyFirstMatchTimes(list);
    }
    function reapplyLinkedRounds() {
        state.lists.forEach(function (list) { if (list.timeLink && list.matches.length > 1) applyRoundTimes(list); });
    }

    function statusSelect(value, field, matchIndex, itemIndex) {
        let indexAttr = itemIndex === undefined ? "" : ' data-index="' + itemIndex + '"';
        let options = STATUS_CODES.map(function (code) {
            return '<option value="' + code + '" ' + (Number(value) === code ? "selected" : "") + ">" + t("status" + code) + "</option>";
        }).join("");
        return '<select data-field="' + field + '" data-match="' + matchIndex + '"' + indexAttr + ">" + options + "</select>";
    }

    function renderControlNav() {
        $(controlNav).html(CONTROL_KEYS.map(function (item) {
            let disabled = item[0] === "points";
            let active = state.controls[item[0]] ? " on" : "";
            return '<label class="control-chip' + active + (disabled ? " disabled" : "") + '"><input type="checkbox" data-control="' + item[0] + '" ' + (disabled ? "disabled " : "") + (state.controls[item[0]] ? "checked" : "") + "><span>" + t(item[1]) + "</span></label>";
        }).join(""));
    }

    function rankWarnings(match) {
        let warnings = [];
        match.maps.forEach(function (map, mapIndex) {
            let counts = [0, 0, 0, 0, 0, 0, 0];
            let filled = 0;
            match.opponents.forEach(function (opponent) {
                let result = opponent.results[mapIndex];
                let raw = String((result && result.rank) || "").trim();
                if (!raw) return;
                filled += 1;
                let rank = Number(raw);
                if (rank >= 1 && rank <= 6) counts[rank] += 1;
            });
            if (!filled || filled % 6 !== 0) return;
            let expectedGroups = filled / 6;
            let duplicated = [];
            let missing = [];
            for (let rank = 1; rank <= 6; rank += 1) {
                if (counts[rank] > expectedGroups) duplicated.push(rank);
                if (counts[rank] < expectedGroups) missing.push(rank);
            }
            if (!duplicated.length && !missing.length) return;
            let parts = [];
            if (duplicated.length) parts.push(t("rankDuplicate").replace("{ranks}", duplicated.join("、")));
            if (missing.length) parts.push(t("rankMissing").replace("{ranks}", missing.join("、")));
            warnings.push(t("rankWarning").replace("{game}", mapIndex + 1).replace("{detail}", parts.join("；")));
        });
        return warnings;
    }

    function warningHtml(match) {
        return rankWarnings(match).map(function (message) { return '<div class="rank-warning">' + esc(message) + "</div>"; }).join("");
    }
    function updateRankWarnings(matchIndex) {
        let match = state.matches[matchIndex];
        let area = matchList.querySelector('[data-warnings="' + matchIndex + '"]');
        if (match && area) area.innerHTML = warningHtml(match);
    }

    function renderMatch(match, matchIndex) {
        let sections = [];
        let matchCollapsed = !!state.collapsedMatches[matchIndex];
        let gamesCollapsed = !!state.collapsedGames[matchIndex];
        let playersCollapsed = !!state.collapsedPlayers[matchIndex];
        let head = '<div class="match-head"><h3>' + t("match") + " M" + (matchIndex + 1) + "</h3>" +
            (state.controls.header ? '<input class="head-title" type="text" value="' + esc(match.header) + '" placeholder="' + t("headerLabel") + '" data-field="header" data-match="' + matchIndex + '">' : "") +
            (state.controls.status ? statusSelect(match.status, "status", matchIndex) : "") +
            '<span class="spacer"></span><button type="button" class="btn small btn-danger" data-action="removeMatch" data-match="' + matchIndex + '">' + t("removeMatch") + "</button>" +
            '<button type="button" class="icon-btn fold-btn" data-action="toggleMatch" data-match="' + matchIndex + '" aria-expanded="' + !matchCollapsed + '">' + foldIcon(!matchCollapsed) + "</button></div>";

        let actions = [];
        let mapStep = state.system !== "single" ? 4 : 1;
        if (state.controls.maps) {
            actions.push('<button type="button" class="btn small" data-action="addMap" data-match="' + matchIndex + '">' + t("addMap").replace("{n}", mapStep) + "</button>");
            actions.push('<button type="button" class="btn small" data-action="removeMap" data-match="' + matchIndex + '">' + t("removeMap").replace("{n}", mapStep) + "</button>");
        }
        if (state.controls.opponents) {
            actions.push('<button type="button" class="btn small" data-action="addPlayers" data-match="' + matchIndex + '">' + t("addPlayers").replace("{n}", 6) + "</button>");
            actions.push('<button type="button" class="btn small" data-action="removePlayers" data-match="' + matchIndex + '">' + t("removePlayers").replace("{n}", 6) + "</button>");
        }
        if (state.controls.vod) {
            actions.push('<button type="button" class="btn small" data-action="toggleVodMode" data-match="' + matchIndex + '">' + (match.vodMode === "match" ? t("splitVod") : t("mergeVod")) + "</button>");
            if (match.vodMode === "match") {
                actions.push('<label class="toggle-control"><span>' + t("matchVod") + '</span><input class="match-vod-input" type="text" value="' + esc(match.vod) + '" data-field="matchVod" data-match="' + matchIndex + '"></label>');
            }
        }
        if (state.controls.maps) {
            actions.push('<span class="action-divider"></span>');
            actions.push('<label class="toggle-control"><input type="checkbox" data-field="autoTime" ' + (state.autoTime ? "checked" : "") + '><span>' + t("autoTime") + '</span></label>');
            actions.push('<label class="toggle-control"><input type="checkbox" data-field="groupBreak" ' + (state.groupBreak ? "checked" : "") + '><span>' + t("groupBreak") + '</span></label>');
        }
        let cardActions = actions.length ? '<div class="card-actions">' + actions.join("") + "</div>" : "";

        if (state.controls.points) {
            let points = match.points.map(function (value, pointIndex) {
                let disabled = pointIndex > 0 && String(match.points[pointIndex - 1]).trim() === "0";
                return '<label class="point-cell"><span>p' + (pointIndex + 1) + '</span><input type="number" min="0" step="1" value="' + esc(value) + '" data-field="points" data-match="' + matchIndex + '" data-index="' + pointIndex + '" ' + (disabled ? "disabled" : "") + "></label>";
            }).join("");
            sections.push('<div class="section"><div class="points-grid">' + points + "</div></div>");
        }

        if (state.controls.qualification) {
            let qualSegments = splitQualSegments(match.qualSegments);
            let qualCells = qualSegments.map(function (segment, segmentIndex) {
                let selected = match.qualStatuses[segment] || "";
                let qualOptions = '<option value="" ' + (selected ? "" : "selected") + ">--</option>" + QUALIFICATION_VALUES.map(function (code) {
                    return '<option value="' + code + '" ' + (selected === code ? "selected" : "") + ">" + code + "</option>";
                }).join("");
                return '<label class="qual-cell"><span>' + esc(segment) + '</span><select data-field="qualStatus" data-match="' + matchIndex + '" data-index="' + segmentIndex + '" data-segment="' + esc(segment) + '">' + qualOptions + "</select></label>";
            }).join("");
            sections.push('<div class="section"><div class="section-title"><span>' + t("qualTitle") + '</span><label><span>' + t("qualSegments") + '</span><input class="qual-input" type="text" value="' + esc(match.qualSegments) + '" placeholder="1,2-3,4-6" data-field="qualSegments" data-match="' + matchIndex + '"></label></div>' +
                (qualCells ? '<div class="qual-grid">' + qualCells + "</div>" : '<div class="qual-empty">' + t("qualHint") + "</div>") + "</div>");
        }

        if (state.controls.maps) {
            let vodVisible = state.controls.vod && match.vodMode === "game";
            let vodClass = vodVisible ? "" : " vod-off";
            let mapHead = '<div class="map-row map-head-row' + vodClass + '"><span>' + t("mapsTitle") + '</span><span>' + t("matchTime") + '</span><span>' + t("matchStatus") + '</span>' + (vodVisible ? '<span>' + t("vodColTitle") + '</span>' : "") + '</div>';
            let rows = match.maps.map(function (map, mapIndex) {
                return '<div class="map-row' + vodClass + '"><span class="row-label">G' + (mapIndex + 1) + '</span>' +
                    '<input type="datetime-local" value="' + esc(map.time) + '" data-field="mapTime" data-match="' + matchIndex + '" data-index="' + mapIndex + '">' +
                    statusSelect(map.status, "mapStatus", matchIndex, mapIndex) +
                    (vodVisible ? '<input class="vod" type="text" value="' + esc(map.vod) + '" placeholder="' + t("vod") + '" data-field="mapVod" data-match="' + matchIndex + '" data-index="' + mapIndex + '">' : "") +
                    '<button type="button" class="icon-btn" data-action="removeMap" data-match="' + matchIndex + '" data-index="' + mapIndex + '">×</button></div>';
            }).join("");
            sections.push('<div class="section games-section' + (gamesCollapsed ? " games-collapsed" : "") + '"><div class="section-title"><span>' + t("gameDataTitle") + '</span><label><span>' + t("timezone") + '</span><input class="tz-input" type="text" value="' + esc(match.timezone) + '" placeholder="CST" data-field="timezone" data-match="' + matchIndex + '"></label><label><span>' + t("mapCount") + '</span><input type="number" min="1" max="24" step="1" value="' + esc(match.mapCount) + '" data-field="mapCount" data-match="' + matchIndex + '"></label>' + (state.autoTime ? '<label><span>' + t("interval") + '</span><input class="interval-input" type="number" min="1" max="240" step="1" value="' + esc(state.interval) + '" data-field="interval"></label>' : "") + (state.groupBreak ? '<label><span>' + t("groupBreakInterval") + '</span><input class="group-break-input" type="number" min="1" max="240" step="1" value="' + esc(state.groupBreakMinutes) + '" data-field="groupBreakMinutes"></label>' : "") + '<button type="button" class="fold-inline" data-action="toggleGames" data-match="' + matchIndex + '" aria-expanded="' + !gamesCollapsed + '">' + foldIcon(!gamesCollapsed) + '</button></div><div class="map-table">' + mapHead + rows + "</div>" + "</div>");
        }

        if (state.controls.opponents) {
            let headers = match.maps.map(function (_, mapIndex) { return "<span>G" + (mapIndex + 1) + "</span>"; }).join("");
            let rowsOpponent = match.opponents.map(function (opponent, opponentIndex) {
                let cells = opponent.results.map(function (result, mapIndex) {
                    return '<div class="result-cell"><input type="number" min="1" max="6" step="1" value="' + esc(result.rank) + '" placeholder="' + t("rank") + '" data-field="rank" data-match="' + matchIndex + '" data-op="' + opponentIndex + '" data-index="' + mapIndex + '"></div>';
                }).join("");
                return '<div class="rank-row"><span class="player-index">' + (opponentIndex + 1) + "</span>" + '<div class="opponent-meta">' +
                    '<input type="text" value="' + esc(opponent.name) + '" placeholder="' + t("player") + '" data-field="opName" data-match="' + matchIndex + '" data-index="' + opponentIndex + '">' +
                    '<input type="text" value="' + esc(opponent.flag) + '" placeholder="' + t("region") + '" data-field="opFlag" data-match="' + matchIndex + '" data-index="' + opponentIndex + '">' +
                    '<button type="button" class="icon-btn" data-action="removePlayer" data-match="' + matchIndex + '" data-index="' + opponentIndex + '">×</button></div>' +
                    '<div class="result-cells">' + cells + "</div>" +
                    '<div class="total-cell" data-total-points data-match="' + matchIndex + '" data-op="' + opponentIndex + '">' + opponentTotal(opponent) + "</div></div>";
            }).join("");
            sections.push('<div class="section players-section' + (playersCollapsed ? " players-collapsed" : "") + '"><div class="section-title"><span>' + t("opponentsTitle") + '</span><label><span>' + t("playerCount") + '</span><input type="number" min="1" max="120" step="1" value="' + esc(match.playerCount) + '" data-field="playerCount" data-match="' + matchIndex + '"></label><button type="button" class="fold-inline" data-action="togglePlayers" data-match="' + matchIndex + '" aria-expanded="' + !playersCollapsed + '">' + foldIcon(!playersCollapsed) + '</button></div>' +
                '<div class="players-body"><div class="rank-table" style="--maps:' + match.mapCount + '"><div class="rank-row rank-head-row"><span class="player-index">#</span><div class="opponent-meta head-meta"><span>' + t("player") + '</span><span>' + t("region") + '</span><span></span></div><div class="result-cells">' + headers + '</div><div class="total-cell head-total">' + t("totalPoints") + "</div></div>" + rowsOpponent + "</div></div></div>");
        }
        sections.push('<div class="rank-warning-area" data-warnings="' + matchIndex + '">' + warningHtml(match) + "</div>");

        return '<article class="match-card' + (matchCollapsed ? " collapsed" : "") + '" id="match-' + matchIndex + '">' + head + '<div class="match-body">' + cardActions + sections.join("") + "</div></article>";
    }

    function listLabel(list, index, total) {
        let name = list.title || t("matchListFallback");
        return total > 1 ? "R" + (index + 1) + " · " + name : name;
    }
    function renderQuickNav() {
        let buttons = "";
        let offset = 0;
        let total = state.lists.length;
        state.lists.forEach(function (list, listIndex) {
            if (total > 1) {
                buttons += '<button type="button" class="btn small list-jump' + (state.activeNavList === listIndex ? " on" : "") + '" data-goto-list="' + listIndex + '">' + esc(listLabel(list, listIndex, total)) + "</button>";
                if (state.activeNavList === listIndex) {
                    list.matches.forEach(function (_, matchIndex) {
                        buttons += '<button type="button" class="btn small nav-match" data-goto="' + (offset + matchIndex) + '">R' + (listIndex + 1) + "M" + (matchIndex + 1) + "</button>";
                    });
                }
            } else {
                list.matches.forEach(function (_, matchIndex) {
                    buttons += '<button type="button" class="btn small" data-goto="' + (offset + matchIndex) + '">M' + (matchIndex + 1) + "</button>";
                });
            }
            offset += list.matches.length;
        });
        $(quickNav).html('<span class="quick-label">' + t("jumpTo") + '</span>' + buttons +
            '<button type="button" class="btn small" data-nav-action="expandAll">' + t("expandAll") + "</button>" +
            '<button type="button" class="btn small" data-nav-action="collapseAll">' + t("collapseAll") + "</button>");
    }

    function renderMatches() {
        let offset = 0;
        let groups = state.lists.map(function (list, listIndex) {
            let cards = list.matches.map(function (match) { return renderMatch(match, offset++); }).join("");
            let showTimeLink = list.matches.length > 1;
            if (!showTimeLink) list.timeLink = false;
            return '<section class="match-group" id="list-' + listIndex + '" data-list="' + listIndex + '">' +
                '<div class="list-head"><h3>' + esc(listLabel(list, listIndex, state.lists.length)) + '</h3>' +
                (showTimeLink ? '<label class="toggle-control"><input type="checkbox" data-field="timeLink" data-list="' + listIndex + '"' + (list.timeLink ? " checked" : "") + '><span>' + t("roundTimeLink") + '</span></label>' : "") +
                '<button type="button" class="btn small" data-add-list="' + listIndex + '">' + t("addMatch") + "</button></div>" +
                '<div class="match-list">' + cards + "</div></section>";
        }).join("");
        $(matchList).html(groups);
        renderQuickNav();
        state.matches.forEach(function (_, index) { updatePointStates(index); });
    }

    function updatePointStates(matchIndex) {
        let match = state.matches[matchIndex];
        let cells = matchList.querySelectorAll('[data-field="points"][data-match="' + matchIndex + '"]');
        let stopped = false;
        cells.forEach(function (input, index) {
            input.disabled = stopped;
            if (stopped) {
                input.value = "0";
                match.points[index] = "0";
            }
            let value = String(input.value).trim();
            if (!stopped && (value === "" || Number(value) === 0)) stopped = true;
        });
    }

    function handleField(element) {
        let field = element.dataset.field;
        if (field === "timeLink") {
            let list = state.lists[Number(element.dataset.list)];
            if (!list) return;
            if (list.matches.length < 2) {
                list.timeLink = false;
                renderMatches();
                refreshOutput();
                return;
            }
            list.timeLink = element.checked;
            if (list.timeLink) applyRoundTimes(list);
            renderMatches();
            refreshOutput();
            return;
        }
        if (field === "autoTime") {
            state.autoTime = element.checked;
            if (state.autoTime) recalculateTimesFromFirst();
            reapplyLinkedRounds();
            renderMatches();
            refreshOutput();
            return;
        }
        if (field === "groupBreak") {
            state.groupBreak = element.checked;
            if (state.autoTime) recalculateTimesFromFirst();
            reapplyLinkedRounds();
            renderMatches();
            refreshOutput();
            return;
        }
        if (field === "interval") {
            state.interval = clamp(Number(element.value), 1, 240);
            if (state.autoTime) recalculateTimesFromFirst();
            reapplyLinkedRounds();
            refreshOutput();
            renderMatches();
            return;
        }
        if (field === "groupBreakMinutes") {
            state.groupBreakMinutes = clamp(Number(element.value), 1, 240);
            if (state.autoTime) recalculateTimesFromFirst();
            reapplyLinkedRounds();
            refreshOutput();
            renderMatches();
            return;
        }
        let matchIndex = Number(element.dataset.match);
        let match = state.matches[matchIndex];
        if (!match) return;
        let itemIndex = Number(element.dataset.index);
        let opponentIndex = Number(element.dataset.op);

        if (field === "mapCount") {
            match.mapCount = normalizeMapCount(element.value);
            resizeMaps(match);
            recalcPoints(match);
            reapplyLinkedRounds();
            renderMatches();
            return;
        }
        if (field === "playerCount") {
            match.playerCount = clamp(Number(element.value), 1, 120);
            resizePlayers(match);
            renderMatches();
            return;
        }
        if (field === "header") {
            match.header = element.value;
            return;
        }
        if (field === "status") {
            let next = Number(element.value);
            let previous = match.status;
            if (previous === 2 && next !== 2 && !window.confirm(t("msgStatusRisk"))) {
                element.value = String(previous);
                return;
            }
            match.status = next;
            match.maps.forEach(function (map) { map.status = next; });
            matchList.querySelectorAll('[data-field="mapStatus"][data-match="' + matchIndex + '"]').forEach(function (select) {
                select.value = String(next);
            });
            return;
        }
        if (field === "points") {
            match.points[itemIndex] = element.value;
            updatePointStates(matchIndex);
            return;
        }
        if (field === "qualSegments") {
            match.qualSegments = element.value;
            renderMatches();
            return;
        }
        if (field === "qualStatus") {
            match.qualStatuses[element.dataset.segment] = element.value;
            return;
        }
        if (field === "timezone") {
            match.timezone = element.value;
            return;
        }
        if (field === "matchVod") {
            match.vod = element.value;
            return;
        }
        if (field === "mapTime") {
            match.maps[itemIndex].time = element.value;
            if (state.autoTime) {
                propagateTimes(match, itemIndex);
                syncMapTimeInputs(matchIndex, itemIndex);
            }
            let list = state.lists[match.listIndex];
            if (list && list.timeLink && list.matches.length > 1) {
                copyFirstMatchTimes(list);
                renderMatches();
            }
            return;
        }
        if (field === "mapStatus") {
            match.maps[itemIndex].status = Number(element.value);
            return;
        }
        if (field === "mapVod") {
            match.maps[itemIndex].vod = element.value;
            return;
        }
        if (field === "opName") {
            match.opponents[itemIndex].name = element.value;
            return;
        }
        if (field === "opFlag") {
            match.opponents[itemIndex].flag = element.value;
            return;
        }
        if (field === "rank") {
            let result = match.opponents[opponentIndex].results[itemIndex];
            result.rank = element.value;
            result.points = pointsForRank(element.value, itemIndex);
            updateTotalPoint(matchIndex, opponentIndex);
            updateRankWarnings(matchIndex);
        }
    }

    function generateOutput() {
        let lines = [];
        state.lists.forEach(function (list) {
            (list.rawBefore || []).forEach(function (raw) { lines.push(raw); });
            list.matches.forEach(function (match, matchIndex) {
                let number = matchIndex + 1;
                let bgValue = qualificationValue(match);
                let inlineKeys = match.inlineKeys || [];
                let inline = state.controls.status && inlineComplete(match, bgValue, inlineKeys);
                let rawInner = match.rawInner || [];
                let emittedRaw = new Set();
                let rawText = function (entry) { return typeof entry === "string" ? entry : entry.raw; };
                let emitRaw = function (name) {
                    rawInner.forEach(function (entry, index) {
                        if (emittedRaw.has(index)) return;
                        let entryAnchor = typeof entry === "string" ? "end" : (entry.anchor || "end");
                        if (entryAnchor === name) {
                            lines.push(rawText(entry));
                            emittedRaw.add(index);
                        }
                    });
                };
                if (state.controls.header) {
                    lines.push("|M" + number + "header=" + match.header);
                    emitRaw("header");
                }
                if (state.controls.status) {
                    lines.push("|M" + number + "={{Match|finished=" + (match.status === 2 ? "true" : "") + (inline ? inlineTail(match, bgValue, inlineKeys) : ""));
                    emitRaw("start");
                }
                if (state.controls.qualification && bgValue && !(inline && inlineKeys.indexOf("bg") >= 0)) {
                    lines.push("    |bg=" + bgValue);
                    emitRaw("bg");
                }
                if (state.controls.status) {
                    let stopped = false;
                    match.points.forEach(function (value, pointIndex) {
                        if (stopped) return;
                        let clean = String(value).trim();
                        let numeric = Number(clean);
                        let key = "p" + (pointIndex + 1);
                        if (!inline || inlineKeys.indexOf(key) < 0) {
                            lines.push("    |" + key + "=" + (Number.isNaN(numeric) ? clean : numeric));
                        }
                        if (clean === "" || numeric === 0 || Number.isNaN(numeric)) stopped = true;
                    });
                    emitRaw("points");
                    if ((!inline || inlineKeys.indexOf("twitch") < 0) && !match.rawStream) {
                        lines.push("    |twitch=|youtube=");
                        emitRaw("stream");
                    }
                    if ((!inline || inlineKeys.indexOf("vod") < 0) && state.controls.vod && match.vodMode === "match") {
                        lines.push("    |vod=" + formatVod(match.vod));
                        emitRaw("vod");
                    }
                }
                if (state.controls.maps) {
                    match.maps.forEach(function (map, mapIndex) {
                        let date = formatMapDate(match, map);
                        let vodPart = state.controls.vod && match.vodMode === "game" ? "|vod=" + formatVod(map.vod) : "";
                        lines.push("    |map" + (mapIndex + 1) + "={{Map|date=" + (date ? date + " " : "") + "|finished=" + (map.status === 2 ? "true" : "") + vodPart + "}}");
                        emitRaw("map" + (mapIndex + 1));
                    });
                }
                if (state.controls.opponents) {
                    let fragments = match.opponents.map(function (opponent) {
                        return opponent.results.map(function (result, mapIndex) {
                            return "|m" + (mapIndex + 1) + "={{MS|" + result.rank + "|p=" + result.points + "}}";
                        });
                    });
                    let widths = [];
                    fragments.forEach(function (row) {
                        row.forEach(function (cell, columnIndex) {
                            widths[columnIndex] = Math.max(widths[columnIndex] || 0, cell.length);
                        });
                    });
                    fragments = fragments.map(function (row) {
                        return row.map(function (cell, columnIndex) {
                            let lastInLine = state.opponentFormat === "perRound"
                                ? (columnIndex % 4 === 3 || columnIndex === row.length - 1)
                                : (columnIndex === row.length - 1);
                            if (lastInLine) return cell;
                            return cell + " ".repeat(widths[columnIndex] - cell.length);
                        });
                    });
                    match.opponents.forEach(function (opponent, opponentIndex) {
                        lines.push("    |opponent" + (opponentIndex + 1) + "={{SoloOpponent|" + opponent.name + "|flag=" + opponent.flag);
                        let row = fragments[opponentIndex];
                        if (state.opponentFormat === "perRound") {
                            for (let i = 0; i < row.length; i += 4) {
                                lines.push("        " + row.slice(i, i + 4).join(""));
                            }
                        } else {
                            lines.push("        " + row.join(""));
                        }
                        lines.push("    }}");
                        emitRaw("opponent" + (opponentIndex + 1));
                    });
                }
                emitRaw("end");
                rawInner.forEach(function (entry, index) {
                    if (!emittedRaw.has(index)) lines.push(rawText(entry));
                });
                if (state.controls.status) lines.push("}}");
                if (match.rawOuter && match.rawOuter.length) {
                    match.rawOuter.forEach(function (raw) { lines.push(raw); });
                }
            });
            (list.wrapperTail || []).forEach(function (raw) { lines.push(raw); });
        });
        return lines.join("\n");
    }

    function refreshOutput() {
        outputText = generateOutput();
        outputEl.textContent = outputText;
        saveUI();
    }

    function isKnownLine(line) {
        return /^\|M\d+header=/.test(line)
            || /^\|M\d+=\{\{Match\|finished=/.test(line)
            || /^\|p\d+=/.test(line)
            || /^\|bg=/.test(line)
            || /^\|twitch=\|youtube=$/.test(line)
            || /^\|twitch=$/.test(line)
            || /^\|youtube=$/.test(line)
            || /^\|vod=/.test(line)
            || /^\|map\d+=\{\{Map\|/.test(line)
            || /^\|opponent\d+=\{\{SoloOpponent\|/.test(line)
            || /^\|m\d+=\{\{MS\|/.test(line);
    }

    function parseTemplate(text) {
        let lists = [];
        let currentList = null;
        let current = null;
        let opponent = null;
        let seenFirst = false;
        let inMatch = false;
        let depth = 0;
        let anchor = "start";
        let pendingTitle = "";

        function ensureList() {
            if (!currentList) {
                currentList = { title: pendingTitle, rawBefore: [], wrapperTail: [], matches: [] };
                lists.push(currentList);
                pendingTitle = "";
            }
            return currentList;
        }
        function ensureMatch(index) {
            let list = ensureList();
            while (list.matches.length <= index) list.matches.push(createMatch());
            return list.matches[index];
        }

        text.split(/\r?\n/).forEach(function (raw) {
            let line = raw.trim();
            let comment = line.startsWith("//");
            let opens = comment ? 0 : (line.match(/\{\{/g) || []).length;
            let closes = comment ? 0 : (line.match(/\}\}/g) || []).length;

            let heading = line.match(/^===([^=].*?)===$/);
            if (heading && !inMatch) {
                let title = heading[1].trim();
                if (currentList && currentList.wrapperTail.length) {
                    currentList = null;
                    current = null;
                    seenFirst = false;
                }
                if (!currentList) {
                    currentList = { title: title, rawBefore: [], wrapperTail: [], matches: [] };
                    lists.push(currentList);
                } else if (!currentList.matches.length) {
                    currentList.title = title;
                }
                currentList.rawBefore.push(raw);
                return;
            }

            if (/^\{\{Matchlist\|/.test(line) && !inMatch) {
                if (currentList && currentList.matches.length) {
                    currentList = null;
                    current = null;
                    opponent = null;
                    seenFirst = false;
                    inMatch = false;
                    depth = 0;
                }
                ensureList().rawBefore.push(raw);
                return;
            }

            let header = line.match(/^\|M(\d+)header=(.*)$/);
            if (header) {
                current = ensureMatch(Number(header[1]) - 1);
                current.header = header[2].trim();
                opponent = null;
                anchor = "header";
                seenFirst = true;
                return;
            }

            let start = line.match(/^\|M(\d+)=\{\{Match\|finished=(.*)$/);
            if (start) {
                current = ensureMatch(Number(start[1]) - 1);
                current.status = isTruthy(start[2].split("|")[0]) ? 2 : 0;
                opponent = null;
                current.inlineKeys = parseInlineTail(start[2], current);
                anchor = "start";
                inMatch = true;
                depth = Math.max(opens - closes, 1);
                seenFirst = true;
                return;
            }

            let inMatchBefore = inMatch;
            if (inMatch) depth += opens - closes;
            let known = line === "}}" ? inMatchBefore : isKnownLine(line);
            if (!known && current && /^\|(twitch|youtube)=/.test(line)) current.rawStream = true;

            if (known) {
                seenFirst = true;
            } else if (!seenFirst || !current) {
                ensureList().rawBefore.push(raw);
            } else if (currentList.wrapperTail.length || (line === "}}" && !inMatchBefore)) {
                currentList.wrapperTail.push(raw);
            } else if (inMatchBefore) {
                current.rawInner.push({ anchor: anchor, raw: raw });
            } else {
                current.rawOuter.push(raw);
            }

            if (inMatch && depth <= 0) inMatch = false;

            if (comment || !line || !current || !known) return;

            if (/^\|(twitch|youtube)=/.test(line)) {
                anchor = "stream";
                return;
            }

            let point = line.match(/^\|p(\d+)=(.*)$/);
            if (point) {
                let pointIndex = Number(point[1]) - 1;
                if (pointIndex >= 0 && pointIndex < 6) current.points[pointIndex] = point[2].trim();
                anchor = "points";
                return;
            }

            let bgLine = line.match(/^\|bg=(.*)$/);
            if (bgLine) {
                applyQualification(current, bgLine[1].trim());
                anchor = "bg";
                return;
            }

            let vodLine = line.match(/^\|vod=(.*)$/);
            if (vodLine) {
                current.vod = vodLine[1].trim();
                current.vodMode = "match";
                anchor = "vod";
                return;
            }

            let map = line.match(/^\|map(\d+)=\{\{Map\|date=(.*?)\s*\|finished=(.*?)(?:\s*\|vod=(.*?))?\}\}$/);
            if (map) {
                let mapIndex = Number(map[1]) - 1;
                while (current.maps.length <= mapIndex) current.maps.push({ time: "", status: 0, vod: "" });
                let dateText = map[2].trim();
                let abbrMatch = dateText.match(/\{\{Abbr\/([^}]+)\}\}/);
                if (abbrMatch) current.timezone = abbrMatch[1];
                let plain = dateText.replace(/\s*\{\{Abbr\/[^}]+\}\}/g, "").trim();
                if (map[4] !== undefined) current.vodMode = "game";
                current.maps[mapIndex] = { time: toLocalInput(plain), status: isTruthy(map[3]) ? 2 : 0, vod: (map[4] || "").trim() };
                anchor = "map" + (mapIndex + 1);
                return;
            }

            let opponentStart = line.match(/^\|opponent(\d+)=\{\{SoloOpponent\|(.*?)\|flag=(.*)$/);
            if (opponentStart) {
                let opponentIndex = Number(opponentStart[1]) - 1;
                while (current.opponents.length <= opponentIndex) current.opponents.push({ name: "", flag: "cn", results: [] });
                opponent = current.opponents[opponentIndex];
                opponent.name = opponentStart[2].trim();
                opponent.flag = opponentStart[3].replace(/\}\}\s*$/, "").trim() || "cn";
                anchor = "opponent" + (opponentIndex + 1);
                return;
            }

            let resultPattern = /\|m(\d+)=\{\{MS\|([^|]*)\|p=([^}]*)\}\}/g;
            let found = false;
            let result;
            while ((result = resultPattern.exec(line)) !== null) {
                found = true;
                if (!opponent) continue;
                let resultIndex = Number(result[1]) - 1;
                while (opponent.results.length <= resultIndex) opponent.results.push({ rank: "", points: "" });
                opponent.results[resultIndex] = { rank: result[2].trim(), points: result[3].trim() };
            }
            if (found) {
                anchor = "opponent" + (current.opponents.indexOf(opponent) + 1);
                return;
            }
        });

        lists.forEach(function (list) {
            list.matches.forEach(function (match, matchIndex) {
                if (matchIndex < list.matches.length - 1) {
                    match.rawOuter = (match.rawOuter || []).filter(function (raw) { return raw.trim() !== ""; });
                }
                match.mapCount = match.maps.length || 4;
                while (match.maps.length < match.mapCount) match.maps.push({ time: "", status: 0, vod: "" });
                match.playerCount = match.opponents.length || 6;
                match.opponents.forEach(function (entry) {
                    while (entry.results.length < match.mapCount) entry.results.push({ rank: "", points: "" });
                });
                recalcPoints(match);
            });
        });
        if (!lists.length) lists.push({ title: "", rawBefore: [], wrapperTail: [], matches: [] });
        return { lists: lists };
    }

    function parseInlineTail(tail, match) {
        let keys = [];
        let keyPattern = /\|(p\d+|bg|twitch|youtube|vod)=/g;
        let found;
        while ((found = keyPattern.exec(tail)) !== null) keys.push(found[1]);
        if (!keys.length) return keys;
        let bg = tail.match(/\|bg=([^|]*)/);
        if (bg) applyQualification(match, bg[1].trim());
        let vod = tail.match(/\|vod=([^|]*)/);
        if (vod) {
            match.vod = vod[1].trim();
            match.vodMode = "match";
        }
        let pointPattern = /\|p(\d+)=([^|]*)/g;
        let point;
        while ((point = pointPattern.exec(tail)) !== null) {
            let index = Number(point[1]) - 1;
            if (index >= 0 && index < 6) match.points[index] = point[2].trim();
        }
        return keys;
    }

    function setMessage(element, text, kind) {
        element.textContent = text;
        element.className = "status " + (kind || "");
    }

    function clearSiteCookies() {
        document.cookie.split(";").forEach(function (item) {
            let equal = item.indexOf("=");
            let name = (equal > -1 ? item.substring(0, equal) : item).trim();
            if (name.indexOf(COOKIE_PREFIX) === 0) deleteCookie(name);
        });
    }

    function initialize() {
        applyTheme(state.theme);
        syncMatches();
        $('input[name="globalSystem"][value="' + state.system + '"]').prop("checked", true);
        $('input[name="' + VOD_RULE_SELECT + '"][value="' + state.vodRule + '"]').prop("checked", true);
        $("#opponentFormat").val(state.opponentFormat);
        syncVodRuleVisibility();
        syncSideRules();
        renderControlNav();
        renderMatches();
        refreshOutput();

        $(document).on("i18n:applied", function () {
            applyTheme(state.theme);
            syncSideRules();
            renderControlNav();
            renderMatches();
            refreshOutput();
        });

        $("#themeToggle").on("click", function () {
            applyTheme(state.theme === "dark" ? "light" : "dark");
            saveUI();
        });

        $("#langToggle").on("click", function () {
            window.I18n.load(window.I18n.language() === "zh" ? "en" : "zh");
        });

        quickNav.addEventListener("click", function (event) {
            let gotoList = event.target.dataset.gotoList;
            if (gotoList !== undefined) {
                state.activeListIndex = Number(gotoList);
                state.activeNavList = Number(gotoList);
                renderQuickNav();
                let group = document.getElementById("list-" + gotoList);
                if (group && group.scrollIntoView) group.scrollIntoView({ behavior: "smooth", block: "start" });
                return;
            }
            let goto = event.target.dataset.goto;
            if (goto !== undefined) {
                let index = Number(goto);
                state.collapsedMatches[index] = false;
                saveUI();
                renderMatches();
                let card = document.getElementById("match-" + index);
                if (card && card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: "start" });
                return;
            }
            let navAction = event.target.dataset.navAction;
            if (!navAction) return;
            if (navAction === "expandAll") {
                state.collapsedMatches = {};
                state.collapsedGames = {};
                state.collapsedPlayers = {};
            }
            if (navAction === "collapseAll") {
                state.matches.forEach(function (_, index) {
                    state.collapsedMatches[index] = true;
                    state.collapsedGames[index] = true;
                    state.collapsedPlayers[index] = true;
                });
            }
            saveUI();
            renderMatches();
        });

        document.getElementById("clearCookiesBtn").addEventListener("click", function () {
            clearSiteCookies();
            window.location.reload();
        });

        controlNav.addEventListener("change", function (event) {
            let key = event.target.dataset.control;
            if (!key || event.target.disabled) return;
            state.controls[key] = event.target.checked;
            event.target.parentElement.classList.toggle("on", event.target.checked);
            syncVodRuleVisibility();
            renderMatches();
            refreshOutput();
        });

        document.getElementById("pointRule").addEventListener("change", function (event) {
            if (event.target.name !== "globalSystem") return;
            state.system = event.target.value;
            state.matches.forEach(function (match) {
                match.mapCount = normalizeMapCount(match.mapCount);
                resizeMaps(match);
                recalcPoints(match);
            });
            syncSideRules();
            renderMatches();
            refreshOutput();
        });

        let vodRule = document.getElementById("vodRule");
        if (vodRule) {
            vodRule.addEventListener("change", function (event) {
                if (event.target.name !== VOD_RULE_SELECT) return;
                state.vodRule = Object.prototype.hasOwnProperty.call(VOD_TEMPLATES, event.target.value) ? event.target.value : "default";
                refreshOutput();
                saveUI();
            });
        }

        matchList.addEventListener("input", function (event) {
            if (STRUCTURAL_FIELDS.includes(event.target.dataset.field)) return;
            handleField(event.target);
            refreshOutput();
        });

        matchList.addEventListener("change", function (event) {
            handleField(event.target);
            refreshOutput();
        });

        matchList.addEventListener("click", function (event) {
            let addListBtn = event.target.closest("button[data-add-list]");
            if (addListBtn) {
                state.activeListIndex = Number(addListBtn.dataset.addList);
                activeList().matches.push(createMatch());
                syncMatches();
                reapplyLinkedRounds();
                renderMatches();
                refreshOutput();
                return;
            }
            let listHead = event.target.closest(".list-head");
            if (listHead && !event.target.closest("button")) {
                state.activeListIndex = Number(listHead.closest(".match-group").dataset.list);
                return;
            }
            let button = event.target.closest("button[data-action]");
            if (!button) return;
            let action = button.dataset.action;
            let matchIndex = Number(button.dataset.match);
            let match = state.matches[matchIndex];
            if (!match) return;

            if (action === "toggleMatch") {
                let collapsed = !state.collapsedMatches[matchIndex];
                state.collapsedMatches[matchIndex] = collapsed;
                let card = button.closest(".match-card");
                card.classList.toggle("collapsed", collapsed);
                button.innerHTML = foldIcon(!collapsed);
                button.setAttribute("aria-expanded", String(!collapsed));
                saveUI();
                return;
            }
            if (action === "toggleGames") {
                let collapsed = !state.collapsedGames[matchIndex];
                state.collapsedGames[matchIndex] = collapsed;
                let gamesSection = button.closest(".games-section");
                gamesSection.classList.toggle("games-collapsed", collapsed);
                button.innerHTML = foldIcon(!collapsed);
                button.setAttribute("aria-expanded", String(!collapsed));
                saveUI();
                return;
            }
            if (action === "togglePlayers") {
                let playersCollapsed = !state.collapsedPlayers[matchIndex];
                state.collapsedPlayers[matchIndex] = playersCollapsed;
                let playerSection = button.closest(".players-section");
                playerSection.classList.toggle("players-collapsed", playersCollapsed);
                button.innerHTML = foldIcon(!playersCollapsed);
                button.setAttribute("aria-expanded", String(!playersCollapsed));
                saveUI();
                return;
            }
            if (action === "toggleVodMode") {
                if (match.vodMode === "match") {
                    match.vodMode = "game";
                    match.maps.forEach(function (map) { map.vod = match.vod; });
                } else {
                    let collected = "";
                    match.maps.forEach(function (map) {
                        if (!collected && String(map.vod).trim()) collected = map.vod;
                        map.vod = "";
                    });
                    match.vod = collected;
                    match.vodMode = "match";
                }
                renderMatches();
                refreshOutput();
                return;
            }

            let step = state.system !== "single" ? 4 : 1;

            if (action === "addMap") {
                match.mapCount = normalizeMapCount(match.mapCount + step);
                resizeMaps(match);
                recalcPoints(match);
            }
            if (action === "removeMap") {
                match.mapCount = normalizeMapCount(match.mapCount - step);
                resizeMaps(match);
                recalcPoints(match);
            }
            if (action === "addPlayers") {
                match.playerCount = normalizePlayerCount(match.playerCount + 6);
                resizePlayers(match);
            }
            if (action === "removePlayers") {
                match.playerCount = normalizePlayerCount(match.playerCount - 6);
                resizePlayers(match);
            }
            if (action === "removeMatch") {
                let list = state.lists[match.listIndex] || state.lists[0];
                list.matches.splice(match.localIndex, 1);
                if (!list.matches.length) list.matches.push(createMatch());
                if (list.matches.length < 2) list.timeLink = false;
                syncMatches();
            }
            reapplyLinkedRounds();
            renderMatches();
            refreshOutput();
        });

        document.getElementById("clearImportBtn").addEventListener("click", function () {
            importTextEl.value = "";
            setMessage(importMessageEl, "", "");
        });

        document.getElementById("importBtn").addEventListener("click", function () {
            let result = parseTemplate(importTextEl.value);
            let total = result.lists.reduce(function (sum, list) { return sum + list.matches.length; }, 0);
            if (!total) {
                setMessage(importMessageEl, t("msgNoTemplate"), "err");
                return;
            }
            state.lists = result.lists.map(function (list) {
                list.timeLink = false;
                return list;
            });
            state.activeListIndex = 0;
            state.activeNavList = -1;
            syncMatches();
            renderMatches();
            refreshOutput();
            setMessage(importMessageEl, t("msgImported").replace("{n}", total), "ok");
        });

        let formatSelect = document.getElementById(OPPONENT_FORMAT_SELECT);
        if (formatSelect) {
            formatSelect.value = state.opponentFormat;
            formatSelect.addEventListener("change", function (event) {
                state.opponentFormat = event.target.value;
                refreshOutput();
            });
        }

        let generateBtn = document.getElementById("generateBtn");
        if (generateBtn) {
            generateBtn.addEventListener("click", function () {
                refreshOutput();
                if (outputEl.scrollIntoView) outputEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
            });
        }

        let backToTop = document.getElementById("backToTop");
        if (backToTop) {
            let syncBackToTop = function () {
                let scrolled = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
                let screenHeight = window.innerHeight || document.documentElement.clientHeight || 1;
                backToTop.classList.toggle("is-visible", scrolled >= screenHeight);
            };
            window.addEventListener("scroll", syncBackToTop, { passive: true });
            window.addEventListener("resize", syncBackToTop);
            syncBackToTop();
            backToTop.addEventListener("click", function () {
                if (window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        let notesSidebar = document.getElementById("notesSidebar");
        let notesToggle = document.getElementById("notesToggle");
        if (notesSidebar && notesToggle) {
            if (window.innerWidth <= 860) notesSidebar.classList.add("is-collapsed");
            notesToggle.setAttribute("aria-expanded", String(!notesSidebar.classList.contains("is-collapsed")));
            notesToggle.addEventListener("click", function () {
                let collapsed = notesSidebar.classList.toggle("is-collapsed");
                notesToggle.setAttribute("aria-expanded", String(!collapsed));
            });
        }

        document.getElementById("content").addEventListener("click", function (event) {
            let fold = event.target.closest("[data-panel-fold]");
            if (!fold) return;
            let body = document.querySelector('[data-panel-body="' + fold.dataset.panelFold + '"]');
            if (!body) return;
            let collapsed = body.classList.toggle("is-collapsed");
            fold.innerHTML = foldIcon(!collapsed);
            fold.setAttribute("aria-expanded", String(!collapsed));
        });

        document.getElementById("copyBtn").addEventListener("click", async function () {
            try {
                await navigator.clipboard.writeText(outputText);
                setMessage(outputMessageEl, t("msgCopied"), "ok");
            } catch (error) {
                let area = document.createElement("textarea");
                area.value = outputText;
                area.style.position = "fixed";
                area.style.opacity = "0";
                document.body.appendChild(area);
                area.select();
                document.execCommand("copy");
                area.remove();
                setMessage(outputMessageEl, t("msgCopied"), "ok");
            }
        });

        document.getElementById("downloadBtn").addEventListener("click", function () {
            let blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
            let url = URL.createObjectURL(blob);
            let link = document.createElement("a");
            link.href = url;
            link.download = "ACE-template.txt";
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        });
    }

    function start() {
        window.I18n.ready.then(function () {
            initialize();
            document.documentElement.classList.add("is-ready");
        });
    }

    $(start);
})();
