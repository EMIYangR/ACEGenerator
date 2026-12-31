window.I18n = (function () {
    var URL = "assets/json/lang.json";
    var LANG_COOKIE = "ace_lang";
    var dictionary = {};
    function getCookie(name) {
        var prefix = name + "=";
        var found = document.cookie.split(";").map(function (item) { return item.trim(); }).find(function (item) { return item.indexOf(prefix) === 0; });
        return found ? decodeURIComponent(found.substring(prefix.length)) : "";
    }
    function setCookie(name, value) {
        document.cookie = name + "=" + encodeURIComponent(value) + ";path=/;max-age=31536000;SameSite=Lax";
    }
    var current = getCookie(LANG_COOKIE) === "zh" ? "zh" : "en";

    function t(key, fallback) {
        var group = dictionary[current] || {};
        var value = group[key];
        return typeof value === "string" && value.length > 0 ? value : (fallback || "");
    }

    function apply() {
        $("html").attr("lang", current === "zh" ? "zh-CN" : "en");
        $(document).attr("title", t("pageTitle", "ACE Event Ranking & Points Generator"));
        $("body").toggleClass("lang-zh", current === "zh");
        $("[data-i18n]").each(function () {
            var el = $(this);
            el.text(t(el.attr("data-i18n"), el.text()));
        });
        $("[data-i18n-html]").each(function () {
            var el = $(this);
            el.html(t(el.attr("data-i18n-html"), el.html()));
        });
        $("[data-i18n-ph]").each(function () {
            $(this).attr("placeholder", t($(this).attr("data-i18n-ph")));
        });
        $("#langToggle").html('<i class="bi bi-translate"></i>' + (current === "zh" ? "EN" : "中文"));
    }

    function load(language) {
        current = language === "en" ? "en" : "zh";
        setCookie(LANG_COOKIE, current);
        apply();
        $(document).trigger("i18n:applied", [current]);
        return current;
    }

    function reset() {
        current = "en";
        apply();
        $(document).trigger("i18n:applied", [current]);
        return current;
    }

    // Never block the UI on the dictionary: a slow or failed request must still
    // render the page with its static markup instead of leaving a permanent blank.
    var loaded = Promise.resolve().then(function () {
        return fetch(URL);
    }).then(function (response) {
        return response.json();
    }).then(function (bundle) {
        dictionary = bundle;
        apply();
        $(document).trigger("i18n:applied", [current]);
        return true;
    }).catch(function () {
        return false;
    });

    var timer;
    var timeout = new Promise(function (resolve) {
        timer = setTimeout(function () { resolve(false); }, 4000);
    });

    var ready = Promise.race([loaded, timeout]).then(function (done) {
        clearTimeout(timer);
        if (!done) apply();
    });

    return { ready: ready, t: t, apply: apply, load: load, reset: reset, language: function () { return current; } };
})();
