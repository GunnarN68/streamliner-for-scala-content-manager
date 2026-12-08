// ==UserScript==
// @name         Streamliner for Scala Content Manager
// @namespace    https://github.com/pcherna/streamliner-for-scala-content-manager
// @version      1.55.2.2
// @description  Conveniences and fixes for Scala Content Manager: dark mode, speedup, text-only menus, search hotkey, host badge, login fix.
// @match        *://*/ContentManager/*
// @match        *://*/ContentManager
// @run-at       document-start
// @noframes
// @grant        none
// @license      GPL-3.0-or-later
// @homepageURL  https://github.com/GunnarN68/streamliner-for-scala-content-manager
// @supportURL   https://github.com/GunnarN68/streamliner-for-scala-content-manager/issues
// @downloadURL  https://raw.githubusercontent.com/GunnarN68/streamliner-for-scala-content-manager/main/streamliner.user.js
// @updateURL    https://raw.githubusercontent.com/GunnarN68/streamliner-for-scala-content-manager/main/streamliner.user.js
// ==/UserScript==

// Streamliner. This one file is both a Tampermonkey userscript and the content script loaded
// by manifest.json. Chrome ignores the header comment above. See README.md.
//
// Copyright (C) 2026 Peter Cherna
//
// This program is free software: you can redistribute it and/or modify it under
// the terms of the GNU General Public License as published by the Free Software
// Foundation, either version 3 of the License, or (at your option) any later
// version. It is distributed WITHOUT ANY WARRANTY; without even the implied
// warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU
// General Public License at <https://www.gnu.org/licenses/> for more details.

(function () {
  'use strict';

  var CONFIG = {
    // ---- animation speed -------------------------------------------------
    // Animations run this many times faster. 1 disables all scaling.
    speedFactor: 10,
    scaleJquery: true,
    scaleCss: true,
    scaleWebAnimations: true,
    // Opt-in. Scales setTimeout delays at or below timeoutCeilingMs.
    // Off by default because the app also schedules real work on short timers.
    scaleTimeouts: false,
    timeoutCeilingMs: 1000,

    // ---- login -----------------------------------------------------------
    // Makes the Sign In button react to a password manager filling the fields.
    // The app only enables Sign In from a keyup, which a fill does not produce.
    // On 13.50 it also makes Enter sign in, which the app's own check misses.
    // The fields themselves are never touched: a server that renders them
    // readonly to block autofill (disableLoginAutocomplete) keeps that choice.
    fixSignIn: true,
    // Shows which server you are signing in to, on the login page.
    showHostBadge: true,
    // Puts the host in front of the page title, so the tab names the server.
    hostInTitle: true,
    // Only used on 13.x, where nothing nearby is heading-sized.
    hostBadgeSize: '19px',

    // ---- shortcuts -------------------------------------------------------
    focusSearch: true,
    // A single key, or one with modifiers: "/", "cmd+k", "ctrl+k", "alt+s".
    // A bare key is ignored while you are typing; a modifier combination is not.
    searchHotkey: '/',
    // < and > turn the page on any paged list, in a dialog if one is open.
    // Ignored while you are typing, like the search key.
    pageKeys: true,

    // ---- appearance ------------------------------------------------------
    // Pinned side menus stay open, with labels and section headers, not icons.
    textOnlyPinnedMenu: true,
    pinnedMenuWidth: '118px',
    // Hover and keyboard-focus highlight for the compact menu rows.
    pinnedHoverColor: 'rgba(128,128,128,.30)',
    // Shorter labels for the compact menus only. The fly-in menu is untouched.
    // A key is the item's data-test id, which is the same in every language,
    // or its full label text. The full text stays as the hover tooltip. These
    // defaults are English, so they apply only while the app is in English.
    labelOverrides: {
      'report-settings': 'Report Settings',
      'maintenance-job': 'Maintenance',
      'scala-apps-configuration': 'Apps Config',
      'api-documentation': 'API Docs',
      'playerupdater': 'Player Updaters',
      'release-notes': 'Scala Updates blog'
    },
    // Shows a long filter list in full, in a box that scrolls.
    scrollListFilters: true,
    listFilterHeight: '220px',

    // Keeps a late autocomplete reply from opening the search box's menu, and
    // Enter from taking a suggestion only the mouse pointer rests on.
    fixSearchSuggestions: true,

    // Adds the "Used:" line the template list is missing. Costs one request
    // per list page, plus one per template that actually has messages.
    templateUsage: true,
    templateUsageConcurrency: 5,

    // Spells the Used: breakdown out in the row and links each part, instead of
    // going through Content Manager's dialog to reach the same links.
    bypassUsageDialog: true,
    // Names the first few things behind each part, by name, each linking to
    // that one item. 0 names none. Costs one request per part.
    usageNameCount: 10,

    // On 13.x the side-menu entry for the section you are in stops being a
    // link. This keeps it one while you are deeper in that section.
    sectionLinks: true,

    // The Timeslot Properties dialog names its playlist as plain text for a
    // user in no workgroup, though the playlist opens fine. This links it.
    timeslotPlaylistLink: true,

    // A channel's Non-Scheduled Content tab names its playlist as plain text,
    // and the tab gives no sign that one is set. This links the name and
    // labels the tab "(1)" the way its neighbours show their counts.
    nonScheduledContent: true,

    // The schedule page picks a frame from a small map, where frames can
    // overlap, or by name through a dialog. This lists the frames by name
    // under the map, each one a click away, in place of the dialog's link.
    frameList: true,

    // Player Properties offers Generate Plan while there is nothing to save,
    // so the plan can be made without going back to the player list.
    playerGeneratePlan: true,
    // Adds a compact-menu shortcut and local row filters to Network Activity.
    networkActivityFilters: true,
    // Keep every event so filters can be changed later, or only events matching
    // the active filter to reduce memory use on busy servers.
    networkActivityStorageMode: 'all',
    // Pulls item names out of the User Activity reference and calls out when
    // Scala returned only a count or a shortened list.
    extendedUserActivity: true,

    // Enables the added columns and local sorting on the Players page.
    playerMetadataColumnsEnabled: true,
    // Shows a RustDesk link beside players with a RustDesk ID metadata value
    // or an RD: token in their description.
    rustDeskLinks: true,

    // Player Properties gives each display's channel picker 200px, which cuts
    // off all but a short channel name. This widens it.
    wideChannelPicker: true,
    channelPickerWidth: '400px',

    // A press in a channel's schedule grid blocks text selection on every page
    // until a reload, Command-A in a text field included. This lifts the block
    // when the mouse button comes up.
    fixTextSelection: true,

    // Every workgroup tree opens with Root collapsed. This opens Root once as
    // the tree renders, so its first level shows. Collapsing it again sticks.
    expandWorkgroupRoot: true,

    // The Install File task's file picker: every file on one page, sorted
    // without regard to case, no warning icons, the file chooser opened by
    // Upload, and a fresh upload selected as soon as it appears.
    maintenanceFilesFixes: true,

    // Dark mode is off until you turn it on. The choice is remembered per server.
    darkMode: false,
    // Lightens logos other than Scala's own, so black ink does not vanish on a
    // dark page. The trade is that a saturated mark comes back lighter than it
    // started. Scala's logos are never inverted: dark mode shows the white
    // versions the app ships for dark backgrounds, whatever this says.
    darkModeInvertLogos: true,

    debug: false
  };

  // A frozen copy of the shipped defaults, so the settings panel can reset.
  var DEFAULTS = JSON.parse(JSON.stringify(CONFIG));
  var CONFIG_KEY = 'streamlinerConfig';
  // Set once the settings have been shown unasked, so that happens only once.
  var WELCOME_KEY = 'streamlinerWelcomed';

  // Settings live in localStorage on the Content Manager origin. That works the
  // same in the extension and the userscript: the content script runs in the
  // MAIN world where chrome.storage does not exist, and the userscript uses
  // @grant none. The cost is that settings are per server, which is wanted here
  // because 11.x and 13.x need different ones.
  // A saved value has to be the same kind of thing as the default. A string
  // where a number belongs would otherwise stick: the panel renders a text box
  // for whatever type it finds, so every save after that keeps the string.
  function sameShape(value, model) {
    if (value === null || model === null) return value === model;
    if (Array.isArray(model)) return Array.isArray(value);
    if (typeof model === 'object') return typeof value === 'object' && !Array.isArray(value);
    if (typeof model === 'number') return typeof value === 'number' && isFinite(value);
    return typeof value === typeof model;
  }

  function loadConfig() {
    try {
      var raw = window.localStorage.getItem(CONFIG_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      for (var k in saved) {
        if (!Object.prototype.hasOwnProperty.call(DEFAULTS, k)) continue;
        if (!sameShape(saved[k], DEFAULTS[k])) continue;
        CONFIG[k] = saved[k];
      }
    } catch (e) { /* private mode, or corrupt json */ }
  }

  // A CSS-valued setting is typed by hand and lands in a stylesheet. The
  // browser drops a value it cannot parse, but a stray brace ends the rule
  // early and takes the rest of the sheet with it. So a value the browser will
  // not accept for that property falls back to the shipped default.
  function cssValue(key, prop) {
    var value = String(CONFIG[key]);
    var ok = true;
    try {
      if (window.CSS && typeof window.CSS.supports === 'function') ok = window.CSS.supports(prop, value);
    } catch (e) {
      ok = false;
    }
    if (ok) return value;
    log('invalid ' + key + ' "' + value + '", using the default');
    return String(DEFAULTS[key]);
  }

  // The defaults must never be handed out by reference. An in-place edit of a
  // copy that is really DEFAULTS.labelOverrides would change the defaults too,
  // and the save below would then see no difference and write nothing.
  function cloneValue(v) {
    return v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v;
  }

  function saveConfig() {
    var out = {};
    for (var k in DEFAULTS) {
      if (JSON.stringify(CONFIG[k]) !== JSON.stringify(DEFAULTS[k])) out[k] = CONFIG[k];
    }
    try {
      window.localStorage.setItem(CONFIG_KEY, JSON.stringify(out));
    } catch (e) { /* private mode */ }
  }

  var VERSION = '1.55.2.2';
  var TAG = '[streamliner]';
  var POLL_MS = 250;
  var STYLE_ID = 'cm-helper-speed';
  var DARK_ID = 'cm-helper-dark';
  var SIGNIN_BUTTON = 'button.signIn';
  var ANCESTOR_DEPTH = 5;
  var SEARCH_SELECTOR = 'input.search, input#search, input[type="search"]';
  // ------------------------------------------------------- app language

  // Content Manager comes in 18 languages. It picks one per user, keeps the
  // code in the session, and loads messages.properties with that language's
  // file over it, so a key the translation lacks falls back to English.
  // Anything the helper writes into the app's own pages takes the app's
  // wording from there, and keeps its own English only where the app has
  // no key for it. The settings panel is the helper's own, and stays English.
  function appLanguage() {
    try {
      var code = window.App && window.App.getSession && window.App.getSession().languageCode;
      if (code) return String(code);
    } catch (e) { /* no session yet */ }
    return String(navigator.language || 'en');
  }

  function appIsEnglish() {
    return /^en\b/i.test(appLanguage());
  }

  // The app's text for key, with arg filled in for its {0}. Word order is the
  // translation's: German reads "{0} Nachrichten", Polish "Liczba komunikatów:
  // {0}", so the count is never glued on here. A missing key comes back from
  // the app as "[key]", and then the English fallback is used instead.
  function appText(key, fallback, arg) {
    var jq = window.jQuery;
    try {
      if (jq && jq.i18n && typeof jq.i18n.prop === 'function') {
        var text = arg === undefined ? jq.i18n.prop(key) : jq.i18n.prop(key, arg);
        if (text && text !== '[' + key + ']' && text !== key) return String(text);
      }
    } catch (e) { /* bundle not loaded */ }
    return arg === undefined ? fallback : fallback.split('{0}').join(String(arg));
  }

  // The app words counts as a singular and a plural key, chosen the way it
  // chooses them: one is singular, anything else plural.
  function appCount(n, one, many, oneFallback, manyFallback) {
    return n === 1 ? appText(one, oneFallback, n) : appText(many, manyFallback, n);
  }

  // The entry in the top-right dropdown is not optional: it is the only way
  // to reach the settings, so there is no setting to turn it off. The app has
  // no words for it, and "Settings" goes before or after the name depending
  // on the language, so outside English it is the name alone.
  function settingsLabel() {
    return appIsEnglish() ? 'Streamliner Settings' : 'Streamliner';
  }

  // Captured before any patching, so the helper's own timers stay unscaled.
  var nativeSetTimeout = window.setTimeout.bind(window);
  var nativeSetInterval = window.setInterval.bind(window);
  var nativeClearInterval = window.clearInterval.bind(window);

  function log() {
    if (!CONFIG.debug) return;
    var args = Array.prototype.slice.call(arguments);
    args.unshift(TAG);
    console.log.apply(console, args);
  }

  function factor() {
    return CONFIG.speedFactor > 0 ? CONFIG.speedFactor : 1;
  }

  function scale(ms) {
    return Math.round((ms / factor()) * 1e5) / 1e5;
  }

  function makeStyle(id) {
    var el = document.createElement('style');
    el.id = id;
    el.setAttribute('data-cm-helper', 'true');
    (document.head || document.documentElement).appendChild(el);
    return el;
  }

  // ---------------------------------------------------------------- jQuery

  // Every jQuery animation resolves its duration through jQuery.speed, which
  // turns "fast", "slow" and the default into a number. Wrapping it covers
  // animate, fadeIn, fadeOut, slideUp, slideDown, show, hide and toggle.
  // jQuery.fn.delay bypasses speed and needs its own wrapper.
  function patchJquery($) {
    if (!$ || !$.fn || typeof $.speed !== 'function' || $.__cmHelperPatched) return;
    $.__cmHelperPatched = true;

    var origSpeed = $.speed;
    $.speed = function () {
      var opt = origSpeed.apply(this, arguments);
      // Checked on every call, not once at install time. A patch cannot be
      // taken back out, so switching the feature off has to stop here.
      if (CONFIG.scaleJquery && opt && typeof opt.duration === 'number') {
        opt.duration = scale(opt.duration);
      }
      return opt;
    };

    var origDelay = $.fn.delay;
    if (typeof origDelay === 'function') {
      $.fn.delay = function (time, type) {
        var named = $.fx && $.fx.speeds ? $.fx.speeds[time] : undefined;
        var ms = typeof named === 'number' ? named : time;
        var wanted = CONFIG.scaleJquery && typeof ms === 'number' ? scale(ms) : ms;
        return origDelay.call(this, wanted, type);
      };
    }

    log('patched jQuery', $.fn.jquery || '(unknown version)');
  }

  // 11.07 loads jQuery 3.3.1 as a plain script and main.js bundles 3.0.0.
  // 13.50 loads 3.7.0. All of them assign window.jQuery and window.$.
  function trapGlobal(name, onValue) {
    var value;
    try {
      value = window[name];
    } catch (e) {
      value = undefined;
    }
    onValue(value);
    try {
      Object.defineProperty(window, name, {
        configurable: true,
        enumerable: true,
        get: function () {
          return value;
        },
        set: function (v) {
          value = v;
          onValue(v);
        }
      });
    } catch (e) {
      log('could not trap window.' + name, e);
    }
  }

  // One install point, so the traps can also go in later: that is what lets the
  // speed switches take effect without a reload.
  var jqueryTrapped = false;

  function installJqueryPatch() {
    if (jqueryTrapped) return;
    jqueryTrapped = true;
    trapGlobal('jQuery', patchJquery);
    trapGlobal('$', patchJquery);
  }

  // ------------------------------------------------------- stylesheet walk

  // Shared by the animation scaler and dark mode. Skips the helper's own
  // sheets and any cross-origin sheet that refuses to be read.
  function walkRules(rules, fn, prefix, suffix) {
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];

      // scala.css and light.css both arrive through @import.
      if (rule.type === CSSRule.IMPORT_RULE) {
        var imported = null;
        try {
          imported = rule.styleSheet ? rule.styleSheet.cssRules : null;
        } catch (e) {
          imported = null;
        }
        if (imported) walkRules(imported, fn, prefix, suffix);
        continue;
      }

      if (rule.type === CSSRule.MEDIA_RULE) {
        walkRules(rule.cssRules, fn, prefix + '@media ' + rule.media.mediaText + '{', '}' + suffix);
        continue;
      }

      if (rule.type === CSSRule.SUPPORTS_RULE) {
        walkRules(rule.cssRules, fn, prefix + '@supports ' + rule.conditionText + '{', '}' + suffix);
        continue;
      }

      if (rule.type !== CSSRule.STYLE_RULE || !rule.style || !rule.selectorText) continue;
      fn(rule, prefix, suffix);
    }
  }

  function eachStyleRule(fn) {
    var sheets = document.styleSheets;
    if (!sheets) return 0;
    for (var i = 0; i < sheets.length; i++) {
      var sheet = sheets[i];
      var node = sheet.ownerNode;
      if (node && node.getAttribute && node.getAttribute('data-cm-helper')) continue;
      var rules = null;
      try {
        rules = sheet.cssRules;
      } catch (e) {
        continue; // cross-origin sheet
      }
      if (rules) walkRules(rules, fn, '', '');
    }
    return sheets.length;
  }

  // 12.00 loads light.css twice, once through the inline @import and again as
  // a <link>, so every rule the walk generates came out twice. Dropping all
  // but the last copy of an identical rule changes nothing in the cascade: the
  // last copy already won wherever the copies competed. Keeping the first
  // copy would not be safe, since Jcrop's sheet sits between the two.
  function keepLastCopies(rules) {
    var seen = {};
    var out = [];
    for (var i = rules.length - 1; i >= 0; i--) {
      if (seen[rules[i]]) continue;
      seen[rules[i]] = true;
      out.push(rules[i]);
    }
    return out.reverse();
  }

  // Both walkers cost real time: light.css on 13.x is half a megabyte, and
  // walking it takes about 10ms. The sweep runs on every batch of DOM changes,
  // so the walk has to be skipped when nothing it reads has changed.
  //
  // A count of stylesheets is not enough on its own. Content Manager pulls its
  // stylesheet in with @import from an inline <style>, so document.styleSheets
  // holds one sheet from the first moment and still holds one sheet after the
  // real rules arrive. The fingerprint therefore counts rules, and looks inside
  // an @import to see whether it has resolved yet.
  function sheetSignature() {
    var sheets = document.styleSheets;
    if (!sheets) return '0';
    var bits = [];
    for (var i = 0; i < sheets.length; i++) {
      // The helper's own sheets are not input to anything, and counting them
      // made every sheet the helper added cost one more rebuild.
      var node = sheets[i].ownerNode;
      if (node && node.getAttribute && node.getAttribute('data-cm-helper')) continue;
      var rules = null;
      try {
        rules = sheets[i].cssRules;
      } catch (e) {
        rules = null; // cross-origin
      }
      if (!rules) {
        bits.push('x');
        continue;
      }
      var imported = 0;
      for (var k = 0; k < rules.length; k++) {
        if (rules[k].type !== CSSRule.IMPORT_RULE) continue;
        var sub = null;
        try {
          sub = rules[k].styleSheet ? rules[k].styleSheet.cssRules : null;
        } catch (e) {
          sub = null;
        }
        imported += sub ? sub.length : 0;
      }
      bits.push(imported ? rules.length + '+' + imported : rules.length);
    }
    return bits.length + ':' + bits.join(',');
  }

  // ------------------------------------------------- CSS animation scaling

  var TIME_PROPS = [
    'transition-duration',
    'transition-delay',
    'animation-duration',
    'animation-delay'
  ];

  // "0.2s, 150ms" -> "0.02s, 15ms". Returns null when nothing was scalable.
  function scaleTimeList(value) {
    var changed = false;
    var parts = String(value).split(',');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      var m = part.match(/^(-?[0-9]*\.?[0-9]+)(ms|s)$/);
      if (!m) {
        out.push(part);
        continue;
      }
      var n = parseFloat(m[1]);
      if (!isFinite(n) || n === 0) {
        out.push(part);
        continue;
      }
      changed = true;
      out.push(scale(n) + m[2]);
    }
    return changed ? out.join(', ') : null;
  }

  var styleEl = null;
  var cssBuiltAt = null;

  function applyCssScaling() {
    if (!CONFIG.scaleCss) return;
    var signature = sheetSignature();
    if (signature === cssBuiltAt) return;
    cssBuiltAt = signature;

    var out = [];
    eachStyleRule(function (rule, prefix, suffix) {
      var decls = [];
      for (var p = 0; p < TIME_PROPS.length; p++) {
        // scala.css declares the shake animation only in its -webkit- form.
        var names = [TIME_PROPS[p], '-webkit-' + TIME_PROPS[p]];
        for (var k = 0; k < names.length; k++) {
          var raw = rule.style.getPropertyValue(names[k]);
          if (!raw) continue;
          var scaled = scaleTimeList(raw);
          if (scaled) decls.push(names[k] + ':' + scaled + ' !important');
        }
      }
      if (decls.length) out.push(prefix + rule.selectorText + '{' + decls.join(';') + '}' + suffix);
    });
    if (!out.length) return;

    var css = keepLastCopies(out).join('\n');
    if (styleEl && styleEl.textContent === css) return;
    if (!styleEl) styleEl = makeStyle(STYLE_ID);
    styleEl.textContent = css;
    log('scaled ' + out.length + ' css rules');
  }

  // -------------------------------------------------------- Web Animations

  function patchWebAnimations() {
    if (!window.Element || !Element.prototype.animate) return;
    if (Element.prototype.animate.__cmHelperPatched) return;

    var orig = Element.prototype.animate;
    var patched = function (keyframes, options) {
      if (!CONFIG.scaleWebAnimations) {
        return orig.call(this, keyframes, options);
      }
      if (typeof options === 'number') {
        options = scale(options);
      } else if (options && typeof options === 'object') {
        var copy = {};
        for (var key in options) {
          if (Object.prototype.hasOwnProperty.call(options, key)) copy[key] = options[key];
        }
        if (typeof copy.duration === 'number') copy.duration = scale(copy.duration);
        if (typeof copy.delay === 'number') copy.delay = scale(copy.delay);
        if (typeof copy.endDelay === 'number') copy.endDelay = scale(copy.endDelay);
        options = copy;
      }
      return orig.call(this, keyframes, options);
    };
    patched.__cmHelperPatched = true;
    Element.prototype.animate = patched;
    log('patched Element.prototype.animate');
  }

  // ------------------------------------------------------------- setTimeout

  function patchTimeouts() {
    if (window.setTimeout.__cmHelperPatched) return;
    var orig = window.setTimeout;
    var patched = function (fn, delay) {
      var rest = Array.prototype.slice.call(arguments, 2);
      // Coerced the way the native call does it: "500" is 500ms, and anything
      // that is not a number is 0. Treating a string as 0 made it fire at once.
      var d = Number(delay);
      if (!isFinite(d)) d = 0;
      if (CONFIG.scaleTimeouts && d > 0 && d <= CONFIG.timeoutCeilingMs) d = scale(d);
      return orig.apply(window, [fn, d].concat(rest));
    };
    patched.__cmHelperPatched = true;
    window.setTimeout = patched;
    log('patched setTimeout up to ' + CONFIG.timeoutCeilingMs + 'ms');
  }

  // --------------------------------------------------------------- Sign In

  // The login view binds "click .signIn:not(.disabled)" and "keyup input".
  // Only the keyup handler clears the disabled class, and a password manager
  // fills the fields without one. Dispatching the keyup lets the app's own
  // validation run, which keeps its double-submit guard intact.

  var lastValues = new WeakMap();

  function isTextEntry(el) {
    if (!el || el.tagName !== 'INPUT') return false;
    var type = (el.type || 'text').toLowerCase();
    return type !== 'checkbox' && type !== 'radio' && type !== 'hidden' &&
           type !== 'submit' && type !== 'button' && type !== 'file' && type !== 'range';
  }

  function isSignInInput(el) {
    if (!isTextEntry(el)) return false;
    var node = el.parentElement;
    for (var i = 0; i < ANCESTOR_DEPTH && node; i++, node = node.parentElement) {
      if (node.querySelector(SIGNIN_BUTTON)) return true;
    }
    return false;
  }

  // Every text input that shares a container with a sign-in button. Covers the
  // login, reset-password, new-password and create-network views.
  function signInInputs() {
    var buttons = document.querySelectorAll(SIGNIN_BUTTON);
    var found = [];
    for (var i = 0; i < buttons.length; i++) {
      var node = buttons[i].parentElement;
      for (var d = 0; d < ANCESTOR_DEPTH && node; d++, node = node.parentElement) {
        var inputs = node.querySelectorAll('input');
        if (!inputs.length) continue;
        var kept = 0;
        for (var k = 0; k < inputs.length; k++) {
          if (!isTextEntry(inputs[k])) continue;
          kept++;
          if (found.indexOf(inputs[k]) === -1) found.push(inputs[k]);
        }
        if (!kept) continue;
        break;
      }
    }
    return found;
  }

  function notify(el, why) {
    var value = el.value;
    if (lastValues.get(el) === value) return;
    lastValues.set(el, value);

    // updateFormStatus only reads keyCode to short-circuit on Enter, so a
    // synthetic event with no keyCode takes the safe branch.
    el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, cancelable: true, key: 'a' }));
    log('dispatched keyup on', el.className || el.name || el.type, 'via', why);
  }

  function onValueEvent(e) {
    if (!CONFIG.fixSignIn) return;
    if (!isSignInInput(e.target)) return;
    notify(e.target, e.type);
  }

  // Enter does not sign in on 13.50, whether a person or a password manager
  // presses it. 11.07 and 12.00 submit on any Enter keyup, but 13.50 added
  //   if (13 === key && document.activeElement === document.getElementById("signIn"))
  // and its Login button has class signIn and no id, so the test never passes.
  // There is no <form> either, so nothing else submits. The button gets the id
  // it is looked up by, and takes focus before the app's document handler
  // runs, which then signs in through its own submit and its own guard. This
  // never submits anything itself, so the older versions, which submit on
  // Enter already, still submit once.
  function signInButtonFor(el) {
    var node = el.parentElement;
    for (var i = 0; i < ANCESTOR_DEPTH && node; i++, node = node.parentElement) {
      var button = node.querySelector(SIGNIN_BUTTON);
      if (button) return button;
    }
    return null;
  }

  function onSignInEnter(e) {
    if (!CONFIG.fixSignIn) return;
    if (e.key !== 'Enter' && e.keyCode !== 13) return;
    if (!isSignInInput(e.target)) return;
    var button = signInButtonFor(e.target);
    if (!button || button.classList.contains('disabled')) return;
    var holder = document.getElementById('signIn');
    if (holder && holder !== button) return;
    if (!holder) button.id = 'signIn';
    button.focus();
    log('Enter in a sign-in field: focused the Login button');
  }

  var pollTimer = null;

  function pollTick() {
    var inputs = signInInputs();
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      if (!lastValues.has(el)) lastValues.set(el, '');
      if (lastValues.get(el) !== el.value) notify(el, 'poll');
    }
  }

  function updateSignInWatch(present) {
    if (present && !pollTimer) {
      pollTimer = nativeSetInterval(pollTick, POLL_MS);
      log('sign-in form present, polling started');
      pollTick();
    } else if (!present && pollTimer) {
      nativeClearInterval(pollTimer);
      pollTimer = null;
      log('sign-in form gone, polling stopped');
    }
  }

  // ------------------------------------------------------------ host badge

  // Which server am I signing in to. The two versions lay the login page out
  // differently, so the badge follows the page rather than floating over it.
  // 11.x centres an <h1> title under the logo, and the badge goes under that in
  // the same style. 13.x has no title: the left panel carries the logo and the
  // copyright line, so the badge goes under the copyright, sized to match the
  // 11.x title so it reads as a heading either way.
  var badge = null;

  function hostBadgeText() {
    return window.location.host + window.location.pathname.replace(/\/+$/, '');
  }

  // Puts the host in front of the page title so the tab names the server. The
  // app rewrites the title on every navigation, so this watches the <title>
  // element and puts the prefix back. Host first, because tabs truncate.
  var titleWatched = false;

  function applyHostTitle() {
    if (!CONFIG.hostInTitle) return;
    var host = window.location.host;
    var current = document.title || '';
    if (current.indexOf(host) === 0) return;
    // An empty title gets the host alone, not the host and a dangling dot.
    document.title = current ? host + ' \u00b7 ' + current : host;
  }

  function removeHostTitle() {
    var host = window.location.host;
    var lead = host + ' \u00b7 ';
    var current = document.title || '';
    if (current.indexOf(lead) === 0) document.title = current.slice(lead.length);
    else if (current === host) document.title = '';
  }

  // Both directions, so turning the feature off does not leave the prefix
  // sitting there until the app happens to rewrite the title.
  function syncHostTitle() {
    if (CONFIG.hostInTitle) applyHostTitle();
    else removeHostTitle();
  }

  function watchTitle() {
    if (titleWatched) return;
    var node = document.querySelector('title');
    if (!node) return;
    titleWatched = true;
    new MutationObserver(function () {
      syncHostTitle();
    }).observe(node, { childList: true, characterData: true, subtree: true });
    syncHostTitle();
  }

  function removeHostBadge() {
    if (!badge) return;
    // On 11.x the badge is the app's own heading, so put its text back rather
    // than deleting the element.
    var original = badge.getAttribute ? badge.getAttribute('data-cm-title') : null;
    if (original !== null) {
      badge.textContent = original;
      badge.removeAttribute('data-cm-title');
      badge.removeAttribute('id');
      badge.removeAttribute('data-cm-helper');
    } else if (badge.parentNode) {
      badge.parentNode.removeChild(badge);
    }
    badge = null;
  }

  function updateHostBadge(present) {
    // A sign-in button alone is not enough. The reset-password and new-password
    // views have one too, and on 12.00 they carry an <h1> of their own, which
    // the 11.x branch below would happily overwrite with the host. Only the
    // sign-in form has a username field.
    var isLoginForm = present && !!document.querySelector('input.username');
    if (!CONFIG.showHostBadge || !isLoginForm || !document.body) {
      removeHostBadge();
      return;
    }
    if (badge && badge.parentNode && document.body.contains(badge)) return;
    removeHostBadge();

    // 11.x: the <h1> holds "Scala Enterprise Content Manager". Replacing its
    // text beats adding a line under it, and it means the badge is styled by
    // the app's own .login h1 rule with nothing declared here.
    var title = document.querySelector('.login h1, .landing h1');
    if (title) {
      if (title.getAttribute('data-cm-title') === null) {
        title.setAttribute('data-cm-title', title.textContent);
      }
      title.setAttribute('data-cm-helper', 'true');
      title.id = 'cm-helper-host';
      var wanted = hostBadgeText();
      if (title.textContent.trim() !== wanted) title.textContent = wanted;
      badge = title;
      log('host badge replaced the page title');
      return;
    }

    // 13.x has no title to replace. Its left panel carries the logo and a
    // copyright line, so the badge goes under the copyright. Nothing around it
    // is heading-sized, so the size is stated outright.
    var anchor = document.querySelector('#contentLeft p.version, .landing p.version, p.version');
    if (!anchor || !anchor.parentNode) return;

    badge = document.createElement('p');
    badge.id = 'cm-helper-host';
    badge.setAttribute('data-cm-helper', 'true');
    badge.textContent = hostBadgeText();
    badge.style.cssText = 'text-align:center;margin:14px 0 0;font-size:' + cssValue('hostBadgeSize', 'font-size') + ';';

    anchor.parentNode.insertBefore(badge, anchor.nextSibling);
    log('host badge placed under the copyright line');
  }

  // ------------------------------------------------------ pinned side menu

  // Two shapes of menu get the compact treatment, and one marker class,
  // cm-helper-menu, names whichever is on the page:
  //
  //   13.x: the pinned menus (.leftPinnedMenu / .rightPinnedMenu, min-width
  //   75px with overflow-x hidden) are the shrunken layout, and the marker goes
  //   on those wrappers. The fly-in menus behind the hamburger and the cog are
  //   left alone.
  //
  //   12.70: there are no pinned menus, only the fly-ins, which are the same
  //   .navbar-sidebar-menu markup 13.x puts inside its pinned columns. The
  //   marker goes on nav.primary-nav and nav.secondary-nav, and html gets
  //   cm-helper-docked, which pins both fly-ins on screen as fixed columns and
  //   pushes the page in between them.
  //
  // This swaps the icon for the label. The shrunken menu does not always
  // render a label element, so the icon is only hidden once an anchor is known
  // to carry text: the marker class cm-helper-has-label gates every hiding
  // rule. A menu can never end up blank.
  var MENU_MARK = 'cm-helper-menu';
  var PINNED_ROOTS = '.leftPinnedMenu, .rightPinnedMenu';
  var DOCK_ROOTS = 'header.navbar-sidebar .primary-nav, header.navbar-sidebar .secondary-nav';
  var DOCK_MENU = 'header.navbar-sidebar .navbar-sidebar-menu';
  // The one entry that is not an li: 12.70's System menu ends its settings
  // block with a Software Updates link in a div of its own, at 14px white
  // with a rule above it. It is labelled and sized like the rest.
  var PINNED_ITEM = '.' + MENU_MARK + ' li a, .' + MENU_MARK + ' .software-downloads a';

  var PINNED_TEXT_CSS = [
    '.leftPinnedMenu, .rightPinnedMenu { min-width: %W% !important; }',
    // The inner menu is position:fixed, so it sizes to its content rather than
    // to the cell above. Left alone it grows past the width the layout reserves
    // and overhangs the page: on 13.50 "Scala Software Updates blog" made the
    // right menu 171px against a 118px cell. Pinning the width makes it wrap.
    '.cm-helper-menu .navbar-sidebar-menu {',
    '  width: %W% !important; box-sizing: border-box !important; }',
    'a.cm-helper-has-label > svg, a.cm-helper-has-label > img { display: none !important; }',
    'a.cm-helper-has-label > span, a.cm-helper-has-label > .nav-label,',
    'a.cm-helper-has-label > .cm-helper-label {',
    '  display: inline-block !important; visibility: visible !important;',
    '  opacity: 1 !important; white-space: normal !important; overflow-wrap: anywhere;',
    // max-width:none would let a long label spill past the menu edge.
    '  width: auto !important; height: auto !important; max-width: 100% !important;',
    '  font-size: 11px !important; line-height: 1.35 !important;',
    '  text-indent: 0 !important; margin: 0 !important; text-align: left; color: inherit;',
    // light.css underlines these spans, which reads as noise in a nav list.
    '  text-decoration: none !important; }',
    // light.css gives the ul 12px side margins. In a 118px menu that is width
    // the labels need, so take it back and spend it on the hover target. This
    // gains room overall: the labels wrap less than they did with icons.
    '.cm-helper-menu section ul {',
    '  margin-left: 4px !important; margin-right: 4px !important; }',
    // Some list items carry a nudge to line their icons up: the Schedules item
    // sits at margin-left -3px. With the icons gone that just skews the text.
    '.cm-helper-menu li { margin-left: 0 !important; }',
    // inline-block, not block: a full-width row makes the hover target far
    // wider than the label it belongs to, and it reached under the arrow.
    '.cm-helper-menu li a, .cm-helper-menu .software-downloads a {',
    '  display: inline-block !important; margin-left: 0 !important; padding: 2px 6px !important;',
    '  max-width: 100% !important; box-sizing: border-box !important;',
    '  border-radius: 3px; transition: background-color 90ms ease-out; }',
    // The Software Updates link keeps the app's rule above it, spaced like
    // the rows, at the same 4px inset as the lists.
    '.cm-helper-menu .settings > .software-downloads { margin: 0 4px !important; }',
    '.cm-helper-menu .software-downloads a {',
    '  display: block !important; margin: 8px 0 0 !important; padding: 8px 6px 2px !important; }',
    // Hiding the icons removed the only hover feedback, because light.css
    // changes the svg fill on hover and little else. A mid grey overlay reads
    // on the light module sections and on the dark settings blocks alike, and
    // it survives dark mode because helper sheets are never colour-inverted.
    '.cm-helper-menu li a:hover, .cm-helper-menu li a:focus-visible,',
    '.cm-helper-menu .software-downloads a:hover, .cm-helper-menu .software-downloads a:focus-visible {',
    '  background-color: %H% !important; }',
    '.cm-helper-menu a[data-streamliner-network-activity-link] {',
    '  pointer-events: auto !important; cursor: pointer !important; }',
    // The compact menus stay open while the feature is on, so the pin and
    // unpin arrows go.
    '.showLeftPinnedMenu, .hideLeftPinnedMenu,',
    '.showRightPinnedMenu, .hideRightPinnedMenu { display: none !important; }',
    // Open is the app's pinned state, done without the click. That click saves
    // gui.pinned.menu.show.* to the user's account, and this must not outlive
    // the feature. The app shows a pinned menu by dropping .hidden, and hides
    // the fly-in toggle it replaces: the hamburger on the left, the cog on the
    // right. The html class is withheld on the login page, which hides both
    // menus itself.
    'html.cm-helper-pinned-open .leftPinnedMenu.hidden,',
    'html.cm-helper-pinned-open .rightPinnedMenu.hidden { display: table-cell !important; }',
    'html.cm-helper-pinned-open header .primary-navbar-toggle,',
    'html.cm-helper-pinned-open header .system-menu .system-cog { display: none !important; }',
    // Section headers: on 13.x copied from the fly-in menus, on 12.70 the
    // menu's own. They are real h4s, so light.css's own section-heading
    // colours apply, the white one on the dark Scala Apps block included, and
    // dark mode recolours them like any other app rule. Only the size and
    // spacing are ours. The side margin lines the text up with the labels:
    // 4px of ul margin plus 6px of anchor padding.
    '.cm-helper-menu section > h4 {',
    '  display: block !important; margin: 10px 10px 3px !important; padding: 0 !important;',
    '  font-size: 10px !important; font-weight: 600 !important; line-height: 1.3 !important;',
    '  text-transform: uppercase; letter-spacing: .06em; opacity: .75;',
    '  white-space: normal; overflow-wrap: anywhere; }',
    // Scala Apps is a padded block of its own, so a top margin only adds a gap.
    '.cm-helper-menu section.scalaApps > h4 { margin-top: 0 !important; }',
    // Translated labels run long, and some are one word: "Netzwerkeinstellungen"
    // is 21 letters in a 118px menu, which overflow-wrap splits at any letter.
    // Hyphenation splits it where German would. It needs the menu's language,
    // which applyMenuLanguage sets, and only outside English, so the English
    // labels keep the breaks they have always had.
    '.cm-helper-menu[data-cm-lang] a.cm-helper-has-label > *,',
    '.cm-helper-menu[data-cm-lang] section > h4 { -webkit-hyphens: auto; hyphens: auto; }',
    // Docking, 12.70. The fly-ins are position:fixed panels slid off screen by
    // a transform, and light.css slides one in with a class on the header.
    // Docked, both stay on screen with no transform, under the header and
    // the breadcrumbs the way 13.x's columns sit (top 80px), at the compact
    // width, and the page is pushed in between them by the width plus the
    // 10px gutter its boxes already keep. The z-index stays under the app's
    // own 100, so a fly-in that does open still wins, and under the header.
    // The secondary menu is position:absolute inside the header and wraps its
    // sections in a scroll wrapper of its own; both give way to the column.
    'html.cm-helper-docked header.navbar-sidebar .navbar-sidebar-menu {',
    '  position: fixed !important; top: 80px !important; bottom: 0 !important;',
    '  height: auto !important; width: %W% !important; min-width: 0 !important;',
    '  transform: none !important; transition: none !important; box-shadow: none !important;',
    '  overflow-y: auto !important; overflow-x: hidden !important; z-index: 90 !important; }',
    'html.cm-helper-docked header.navbar-sidebar .primary-nav .navbar-sidebar-menu {',
    '  left: 0 !important; right: auto !important; }',
    'html.cm-helper-docked header.navbar-sidebar .secondary-nav .navbar-sidebar-menu {',
    '  left: auto !important; right: 0 !important; }',
    'html.cm-helper-docked header .secondary-nav .navbar-scroll-wrapper {',
    '  height: auto !important; overflow: visible !important; }',
    // The hamburger, the cog, the close icons and the backdrops open and shut
    // the fly-ins, which the columns replace.
    'html.cm-helper-docked header .primary-navbar-toggle,',
    'html.cm-helper-docked header .secondary-navbar-toggle,',
    'html.cm-helper-docked header .system-menu .system-cog,',
    'html.cm-helper-docked header .navbar-sidebar-backdrop { display: none !important; }',
    // .main keeps a 1024px minimum on 12.70 that 13.x dropped, and the body
    // clips horizontal overflow on both. Dropping the minimum is what lets a
    // narrow window behave as 13.x does: the content shrinks between the
    // columns instead of losing its right edge.
    'html.cm-helper-docked .main, html.cm-helper-docked .uploaderStatus {',
    '  margin-left: calc(%W% + 10px) !important; margin-right: calc(%W% + 10px) !important;',
    '  min-width: 0 !important; }'
  ].join('\n');

  var PINNED_SECTION = '.' + MENU_MARK + ' section';
  var PINNED_HEAD = 'cm-helper-section-head';

  var pinnedEl = null;

  function normalizeLabel(text) {
    return String(text).replace(/\s+/g, ' ').trim().toLowerCase();
  }

  // Rebuilt on every pass so edits to CONFIG.labelOverrides take effect live.
  // A default left as it came is English, and outside English it would put an
  // English word among translated ones, so it is skipped there. An override
  // the user wrote is in their own words and applies in any language.
  function buildOverrideIndex() {
    var index = {};
    var src = CONFIG.labelOverrides || {};
    var defaults = DEFAULTS.labelOverrides;
    var english = appIsEnglish();
    for (var key in src) {
      if (!Object.prototype.hasOwnProperty.call(src, key)) continue;
      if (!english && Object.prototype.hasOwnProperty.call(defaults, key) &&
          defaults[key] === src[key]) continue;
      index[normalizeLabel(key)] = src[key];
    }
    return index;
  }

  // The element that carries an item's label: the app's own .nav-label, ours
  // from an earlier pass, or a span with text in it. A span with no text is an
  // icon wrapper. Writing the label into one of those put the text where the
  // icon rules apply, and left it there on teardown.
  function labelElementFor(a) {
    var known = a.querySelector('.nav-label, .cm-helper-label');
    if (known) return known;
    var spans = a.querySelectorAll('span');
    for (var i = 0; i < spans.length; i++) {
      if (spans[i].textContent.trim()) return spans[i];
    }
    return null;
  }

  function labelTextFor(a, index) {
    var existing = labelElementFor(a);
    var full = existing ? existing.textContent.trim() : '';
    // 13.50 renders no label element at all: the text is in title, and on a few
    // items only in aria-label. data-test is the last resort.
    if (!full) full = (a.getAttribute('title') || a.getAttribute('aria-label') || '').trim();
    if (!full) {
      // Turn data-test="playerHealth" into "Player Health".
      var slug = (a.getAttribute('data-test') || '').trim();
      if (slug) {
        full = slug.replace(/[-_]+/g, ' ')
                   .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
                   .replace(/^./, function (c) { return c.toUpperCase(); });
      }
    }
    if (!full) return null;

    // Remember the unshortened text, so repeat passes stay idempotent and the
    // tooltip still says what the item really is.
    full = a.getAttribute('data-cm-full') || full;
    a.setAttribute('data-cm-full', full);
    if (!a.getAttribute('title')) a.setAttribute('title', full);

    // The data-test id first, because it names the item in every language.
    var id = normalizeLabel(a.getAttribute('data-test') || '');
    var key = normalizeLabel(full);
    var has = Object.prototype.hasOwnProperty;
    var text = id && has.call(index, id) ? index[id] : has.call(index, key) ? index[key] : full;

    if (existing) {
      if (existing.textContent.trim() !== text) existing.textContent = text;
      return existing;
    }
    var span = document.createElement('span');
    span.className = 'cm-helper-label';
    span.setAttribute('data-cm-helper', 'true');
    span.textContent = text;
    a.appendChild(span);
    return span;
  }

  function applyPinnedMenu() {
    if (!CONFIG.textOnlyPinnedMenu) return;
    if ((!pinnedEl || !pinnedEl.isConnected) && (document.head || document.documentElement)) {
      pinnedEl = makeStyle('cm-helper-pinned');
      pinnedEl.textContent = PINNED_TEXT_CSS
        .split('%W%').join(cssValue('pinnedMenuWidth', 'min-width'))
        .split('%H%').join(cssValue('pinnedHoverColor', 'background-color'));
    }
    // Which menus get the treatment. The 13.x pinned wrappers whenever they
    // exist. Without them, the fly-ins, but only off the login page: docking
    // is also what hides the toggles, so it must not happen where there is
    // nothing to dock.
    var hasPinned = !!document.querySelector(PINNED_ROOTS);
    var docked = !hasPinned && !onLoginPage() && !!document.querySelector(DOCK_MENU);
    markMenus(hasPinned ? PINNED_ROOTS : docked ? DOCK_ROOTS : '');
    document.documentElement.classList[docked ? 'add' : 'remove']('cm-helper-docked');
    if (docked) undockToggles();

    var index = buildOverrideIndex();
    var items = document.querySelectorAll(PINNED_ITEM);
    var labelled = 0;
    for (var i = 0; i < items.length; i++) {
      var a = items[i];
      var label = labelTextFor(a, index);
      // Only hide the icon once this anchor actually has text to show instead.
      if (label) labelled++;
      a.classList[label ? 'add' : 'remove']('cm-helper-has-label');
    }
    if (items.length) log('pinned menu: ' + labelled + '/' + items.length + ' items labelled');
    applyPinnedHeads();
    applyMenuLanguage();
    // The open class hides the hamburger and the cog, on the premise that the
    // pinned menus show the same entries. 12.70 has the toggles and no pinned
    // menus at all (they arrived in 13.x), so there the class took away every
    // way into the navigation. Open only what is there to open; 12.70 docks
    // the fly-ins instead, above.
    var open = hasPinned && !onLoginPage();
    document.documentElement.classList[open ? 'add' : 'remove']('cm-helper-pinned-open');
  }

  // Puts the marker on the roots that match `selector` and takes it off any
  // other element that has it, so a switch between shapes, or off, leaves no
  // marker behind.
  function markMenus(selector) {
    var wanted = selector ? document.querySelectorAll(selector) : [];
    var marked = document.querySelectorAll('.' + MENU_MARK);
    for (var i = 0; i < marked.length; i++) {
      if (Array.prototype.indexOf.call(wanted, marked[i]) < 0) marked[i].classList.remove(MENU_MARK);
    }
    for (var k = 0; k < wanted.length; k++) wanted[k].classList.add(MENU_MARK);
  }

  // 12.70's toggler flips a fly-in open on a click on its toggle, its backdrop
  // or any link inside it, with a class on the header and overflow-y hidden
  // written to body.style. Docked, the toggles and backdrops are hidden, but
  // a click on a menu link still fires it, and the page would stop scrolling
  // behind a menu that never moved. Rather than stop the click before the
  // app sees it, which would keep it from every other handler too, the open
  // state is undone right after: in the same task from a document listener,
  // so nothing is painted in between, and again on every sweep in case the
  // menu was open when the feature was switched on.
  var DOCK_OPEN_CLASSES = ['navbar-sidebar-show-primary', 'navbar-sidebar-show-secondary'];

  function undockToggles() {
    var header = document.querySelector('header.navbar-sidebar');
    if (!header) return;
    var wasOpen = false;
    for (var i = 0; i < DOCK_OPEN_CLASSES.length; i++) {
      if (!header.classList.contains(DOCK_OPEN_CLASSES[i])) continue;
      header.classList.remove(DOCK_OPEN_CLASSES[i]);
      wasOpen = true;
    }
    if (wasOpen && document.body) document.body.style.overflowY = '';
  }

  function onDockedMenuClick(e) {
    if (!document.documentElement.classList.contains('cm-helper-docked')) return;
    var t = e.target;
    if (!t || !t.closest || !t.closest(DOCK_MENU)) return;
    undockToggles();
  }

  // The browser hyphenates by the element's language, and 13.50 writes
  // <html lang="en"> whatever language the user has, so German labels would be
  // split by English rules. The menus get the user's language instead. The
  // marker attribute records that the lang is ours, for teardown.
  function applyMenuLanguage() {
    var lang = appIsEnglish() ? '' : appLanguage();
    var menus = document.querySelectorAll('.' + MENU_MARK);
    for (var i = 0; i < menus.length; i++) {
      var menu = menus[i];
      if (lang) {
        if (menu.getAttribute('lang') !== lang) menu.setAttribute('lang', lang);
        if (menu.getAttribute('data-cm-lang') !== lang) menu.setAttribute('data-cm-lang', lang);
      } else if (menu.hasAttribute('data-cm-lang')) {
        menu.removeAttribute('lang');
        menu.removeAttribute('data-cm-lang');
      }
    }
  }

  // 13.x's compact menus render the fly-in menus' sections without their h4
  // headers, so Content, Planning and the rest run together. Each pinned
  // section shares its class with a fly-in section (content, planning,
  // management...), which has the header in the app's own language. A section
  // with no header in the fly-in, such as settings, gets none here either.
  // A docked 12.70 menu is the fly-in, headers and all, so a section that
  // has its own is left alone: the sheet sizes the app's h4 like ours.
  function applyPinnedHeads() {
    var sections = document.querySelectorAll(PINNED_SECTION);
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      if (section.querySelector(':scope > h4:not(.' + PINNED_HEAD + ')')) continue;
      var text = '';
      for (var j = 0; j < section.classList.length && !text; j++) {
        var name = section.classList[j];
        if (name === 'modules-header') continue;
        var sources = document.querySelectorAll('.navbar-sidebar-menu section.' + CSS.escape(name) + ' > h4');
        for (var k = 0; k < sources.length && !text; k++) {
          if (sources[k].classList.contains(PINNED_HEAD)) continue;
          text = sources[k].textContent.trim();
        }
      }
      var head = section.querySelector(':scope > h4.' + PINNED_HEAD);
      if (!text) {
        if (head) section.removeChild(head);
        continue;
      }
      if (!head) {
        head = document.createElement('h4');
        head.className = PINNED_HEAD;
        head.setAttribute('data-cm-helper', 'true');
        section.insertBefore(head, section.firstChild);
      }
      if (head.textContent !== text) head.textContent = text;
    }
  }

  // Turning the feature off has to undo what it did. Dropping the sheet alone
  // left the injected label in the DOM with no rule to hide it, so a compact
  // menu showed the icon and a bare label at the same time. A shortened label
  // also has to get its full text back.
  function removePinnedMenu() {
    if (pinnedEl && pinnedEl.parentNode) pinnedEl.parentNode.removeChild(pinnedEl);
    pinnedEl = null;
    var wasOpen = document.documentElement.classList.contains('cm-helper-pinned-open');
    document.documentElement.classList.remove('cm-helper-pinned-open');
    // 13.50's updateView hides the cog inline on every view change while the
    // right menu is visible, and only its own unpin shows it again. So when the
    // app still has that menu unpinned, show the cog the way the unpin does.
    var cog = document.getElementById('system-open-icon');
    var right = document.querySelector('.rightPinnedMenu');
    if (wasOpen && cog && right && right.classList.contains('hidden')) cog.style.display = '';
    var langs = document.querySelectorAll('[data-cm-lang]');
    for (var g = 0; g < langs.length; g++) {
      langs[g].removeAttribute('lang');
      langs[g].removeAttribute('data-cm-lang');
    }
    var heads = document.querySelectorAll('h4.' + PINNED_HEAD);
    for (var h = 0; h < heads.length; h++) heads[h].parentNode.removeChild(heads[h]);
    // The items are found through the marker, so they are restored before
    // the marker goes.
    var items = document.querySelectorAll(PINNED_ITEM);
    document.documentElement.classList.remove('cm-helper-docked');
    for (var i = 0; i < items.length; i++) {
      var a = items[i];
      a.classList.remove('cm-helper-has-label');
      var mine = a.querySelector('.cm-helper-label');
      if (mine && mine.parentNode) mine.parentNode.removeChild(mine);
      var full = a.getAttribute('data-cm-full');
      if (!full) continue;
      var existing = labelElementFor(a);
      if (existing && existing.textContent.trim() !== full) existing.textContent = full;
      a.removeAttribute('data-cm-full');
    }
    markMenus('');
  }

  // --------------------------------------------------------- section links

  // 13.50 disables the menu entry for the section you are in. Its loadView
  // takes location.hash.split("/")[0], and every menu link with that href
  // gets class disabled and tabindex -1, which light.css turns into
  //   .svg-group.disabled { pointer-events: none }
  // That is right on #playlists itself, where a click would go nowhere, and
  // wrong on #playlists/123, where the entry is the way back to the list.
  // So the entry is let through whenever the address is deeper than its href.
  // The links navigate by their href alone, with no click handler of the
  // app's to get past.
  var SECTION_LINK_CLASS = 'cm-helper-section-link';
  var SECTION_LINK_SELECTOR = 'a.svg-group.disabled, a.svg-active-group.disabled, ' +
    'a.svg-templates-group.disabled';
  var SECTION_LINK_CSS = 'a.' + SECTION_LINK_CLASS +
    ' { pointer-events: auto !important; cursor: pointer !important; }';
  var sectionLinkEl = null;

  function markSectionLink(a) {
    if (a.classList.contains(SECTION_LINK_CLASS)) return;
    a.classList.add(SECTION_LINK_CLASS);
    a.setAttribute('data-cm-tabindex', a.getAttribute('tabindex') || '');
    a.setAttribute('tabindex', '0');
  }

  function unmarkSectionLink(a) {
    a.classList.remove(SECTION_LINK_CLASS);
    var saved = a.getAttribute('data-cm-tabindex');
    if (saved === null) return;
    if (saved) a.setAttribute('tabindex', saved);
    else a.removeAttribute('tabindex');
    a.removeAttribute('data-cm-tabindex');
  }

  function applySectionLinks() {
    var hash = location.hash || '';
    var root = hash.split('/')[0];
    var deeper = !!root && hash !== root;

    var marked = document.querySelectorAll('a.' + SECTION_LINK_CLASS);
    for (var i = 0; i < marked.length; i++) {
      var m = marked[i];
      if (!CONFIG.sectionLinks || !deeper || m.getAttribute('href') !== root ||
          !m.classList.contains('disabled')) unmarkSectionLink(m);
    }

    if (!CONFIG.sectionLinks) {
      if (sectionLinkEl && sectionLinkEl.parentNode) sectionLinkEl.parentNode.removeChild(sectionLinkEl);
      sectionLinkEl = null;
      return;
    }
    if (!deeper) return;
    var links = document.querySelectorAll(SECTION_LINK_SELECTOR);
    var found = 0;
    for (var k = 0; k < links.length; k++) {
      if (links[k].getAttribute('href') !== root) continue;
      markSectionLink(links[k]);
      found++;
    }
    if (found && (!sectionLinkEl || !sectionLinkEl.isConnected) && (document.head || document.documentElement)) {
      sectionLinkEl = makeStyle('cm-helper-section-links');
      sectionLinkEl.textContent = SECTION_LINK_CSS;
    }
  }

  // ---------------------------------------------------------- list filters

  // 12.00 and earlier cap a filter list at ten choices. The view adds
  //   .choices.has-overflow .options { max-height: 165px; overflow-y: hidden }
  // and hangs the rest behind a Show More link that sets max-height to none.
  // That is a choice between a truncated list and a filter panel taller than
  // the screen. A fixed box that scrolls beats both, so the cap becomes a
  // scroll and the link goes.
  //
  // Only CSS is needed: every choice is already in the DOM, and the link only
  // ever toggled a class. 13.50 dropped the whole mechanism, so these selectors
  // match nothing there.
  // The app's own rule is !important at the same specificity, so whichever
  // sheet comes later in the document wins. That is not something to rely on:
  // this sheet is written when the first sweep runs, and a stylesheet the app
  // adds after that would beat it, leaving the list capped and unscrollable
  // exactly as before. The leading `html body` buys two extra ids' worth of
  // specificity, so the override wins wherever the sheet ends up sitting.
  var FILTER_CSS = [
    'html body .filters .inlineEdit .choices.has-overflow .options,',
    'html body .filters .inlineEdit .choices.show-overflow .options {',
    '  max-height: %H% !important; overflow-y: auto !important; }',
    'html body .filters .inlineEdit a.toggle-filter-list { display: none !important; }'
  ].join('\n');

  var filtersEl = null;

  function applyListFilters() {
    if (!CONFIG.scrollListFilters) return;
    // isConnected, not merely "we made one": a sheet that has been taken out of
    // the document still answers to the variable, and the feature would then be
    // silently off for the rest of the session.
    if (filtersEl && filtersEl.isConnected) return;
    if (!(document.head || document.documentElement)) return;
    filtersEl = makeStyle('cm-helper-filters');
    var height = cssValue('listFilterHeight', 'max-height');
    filtersEl.textContent = FILTER_CSS.split('%H%').join(height);
    log('list filters set to scroll at ' + height);
  }

  function removeListFilters() {
    if (filtersEl && filtersEl.parentNode) filtersEl.parentNode.removeChild(filtersEl);
    filtersEl = null;
  }

  // -------------------------------------------------------- channel picker

  // Player Properties has one channel picker per display, up to four, in the
  // view whose className is playerDisplaySelector. Every version from 11.01 to
  // 13.60 builds it as a Select2 with width "200px", which Select2 writes
  // inline on .select2-container. Select2 sizes its dropdown from the
  // container when it opens, so the list widens with it.
  //
  // On 12.00 and later a player licensed for campaigns shows a box of the
  // app's own in place of the Select2, until it is clicked. light.css fixes
  // that box at 200px, its inner .comboChannelSelector at 180px and the name
  // in it at 135px. Each keeps the same distance from the new width.
  //
  // `html body` for the same reason as the list filters: the rules must win
  // wherever this sheet ends up in the document.
  var CHANNEL_PICKER_CSS = [
    'html body .playerDisplaySelector .select2-container { width: %W% !important; }',
    'html body .playerDisplaySelector .campaignChannelSelector { width: %W% !important; }',
    'html body .playerDisplaySelector .comboChannelSelector { width: calc(%W% - 20px) !important; }',
    'html body .playerDisplaySelector .comboChannelSelector .name { width: calc(%W% - 65px) !important; }'
  ].join('\n');

  var channelPickerEl = null;

  function applyChannelPicker() {
    if (!CONFIG.wideChannelPicker) return;
    if (channelPickerEl && channelPickerEl.isConnected) return;
    if (!(document.head || document.documentElement)) return;
    channelPickerEl = makeStyle('cm-helper-channel-picker');
    var width = cssValue('channelPickerWidth', 'width');
    channelPickerEl.textContent = CHANNEL_PICKER_CSS.split('%W%').join(width);
    log('channel pickers set to ' + width);
  }

  function removeChannelPicker() {
    if (channelPickerEl && channelPickerEl.parentNode) channelPickerEl.parentNode.removeChild(channelPickerEl);
    channelPickerEl = null;
  }

  // -------------------------------------------------------- text selection

  // The schedule grid (module/schedule/calendar) stops text being highlighted
  // while you drag in it. Its mousedown on the empty grid and its mousedown on
  // a timeslot each run
  //   $(document).on("selectstart", function(){return!1})
  // and nothing ever takes the handler off, in any version from 11.01 to
  // 13.60. The app never reloads, so from the first press in any schedule,
  // every page refuses a drag selection. Chrome's Select All fires selectstart
  // too, and gives up when it is cancelled, so Command-A fails even in a text
  // field. Each press adds another copy.
  //
  // The block is lifted when the button comes up, which is when the app's drag
  // ends, so a drag in the grid still highlights nothing. Only a handler of
  // exactly that shape goes. A delegated one, or one that does anything else,
  // belongs to something else.
  var SELECT_BLOCK = /^function\s*\(\s*\)\s*\{\s*return\s*(?:!1|false)\s*;?\s*\}$/;

  function isSelectBlock(handleObj) {
    return !!handleObj && !handleObj.selector && !handleObj.namespace &&
      typeof handleObj.handler === 'function' &&
      SELECT_BLOCK.test(Function.prototype.toString.call(handleObj.handler));
  }

  function onSelectionMouseUp() {
    if (!CONFIG.fixTextSelection) return;
    // The calendar binds through whichever copy the app loaded it with, which
    // on 11.07 and 13.60 is not the only one on the page.
    var list = pageJqueries();
    var removed = 0;
    for (var i = 0; i < list.length; i++) {
      var jq = list[i];
      if (typeof jq._data !== 'function' || typeof jq.fn.off !== 'function') continue;
      var events = jq._data(document, 'events');
      var handlers = events && events.selectstart;
      if (!handlers || !handlers.length) continue;
      // off() edits the array this reads from, so collect first.
      var doomed = [];
      for (var k = 0; k < handlers.length; k++) {
        if (isSelectBlock(handlers[k])) doomed.push(handlers[k].handler);
      }
      for (var d = 0; d < doomed.length; d++) jq(document).off('selectstart', doomed[d]);
      removed += doomed.length;
    }
    if (removed) log('lifted ' + removed + ' text selection block' + (removed === 1 ? '' : 's'));
  }

  // --------------------------------------------------------- workgroup root

  // Every workgroup tree is a hierarchical list whose rows carry a
  // span.expand the app binds a click to. Its one top-level row is the root,
  // which the API names "All". 11.07 and later show it as "Root" in most
  // trees, while 11.01 and the Reports tree keep "All". The server refuses
  // both names for a real workgroup, so a lone top-level row with either
  // name is the root. Clicking the span runs the app's own expand.
  //
  // Every root is marked before any is clicked, so a Root the user collapses
  // again stays collapsed. That includes the shared tree's Root, which the
  // app opens by itself when the owner tree's Root opens. So a root is
  // clicked only if it is still closed by then. A re-render makes a new row,
  // which opens again.
  function applyWorkgroupRoot() {
    if (!CONFIG.expandWorkgroupRoot) return;
    var rows = document.querySelectorAll('ul.hierarchical > li.item:not([data-cm-wg-root])');
    var roots = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row.querySelector(':scope > span.expand')) continue;
      if (row.parentNode.querySelectorAll(':scope > li.item').length !== 1) continue;
      var nameEl = row.querySelector(':scope > .name');
      var name = nameEl ? nameEl.textContent.trim() : '';
      if (name !== 'Root' && name !== 'All') continue;
      row.setAttribute('data-cm-wg-root', 'true');
      roots.push(row);
    }
    for (var k = 0; k < roots.length; k++) {
      var expand = roots[k].querySelector(':scope > span.expand');
      if (expand) expand.click();
    }
  }

  // ----------------------------------------------------- search suggestions

  // The list search box is a Bootstrap 2 typeahead. Its autocomplete request
  // waits out a 300ms debounce, and the reply opens the menu whether or not it
  // is still wanted: after Enter has searched, under a box emptied since, or
  // once the box has lost focus. The app's select takes the menu's .active
  // item whenever the menu is visible, and only a hover sets .active, which
  // Chrome also fires when the menu opens under a still pointer. Enter then
  // puts that item's full name in the box instead of what was typed.
  //
  // A late reply is dropped. Enter keeps a suggestion only when the arrow keys
  // chose it, and a click still picks one. Tab never picks: with the menu
  // open the plugin cancels its keydown, which keeps focus in the box and
  // lets the keyup select, so the menu is closed before the plugin sees it.
  // Down opens a closed menu with its first item chosen. Escape, like Enter,
  // means no reply still on its way may open the menu.
  //
  // 13.50 searches on the Enter keypress and no longer listens for
  // typeahead:selected. With the menu open the plugin cancels Enter's
  // keydown, so there is no keypress, and a pick by Enter or by a click
  // filled the box without searching. Every pick there now gets the keypress
  // the view searches on, unless Enter with the menu closed already had one.
  //
  // lookup, process, next and prev are called through the prototype, so the
  // hooks reach a box that already exists. The key handlers are bound once
  // per box at construction, which is why keys are caught by listeners.
  //
  // 13.60 has two jQuery copies. window.jQuery carries a typeahead plugin
  // that no box uses, and the boxes' typeahead lives on the app's window.$,
  // which has no fn.typeahead at all. So the class is also reached from a
  // box itself, through whichever copy holds the box's data.
  var suggestJq = null;

  function suggestionsStale(ta, active) {
    if (ta.__cmSettled) return true;
    var el = ta.$element && ta.$element[0];
    if (!el || el !== active) return true;
    var value = String(el.value || '');
    var min = (ta.options && ta.options.minLength) || 1;
    return value.length < min || value !== ta.query;
  }

  // Every jQuery on the page, the app's own module first.
  function pageJqueries() {
    var list = [appRequire('jquery'), window.$, window.jQuery];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var jq = list[i];
      if (jq && jq.fn && typeof jq.fn.data === 'function' && out.indexOf(jq) === -1) out.push(jq);
    }
    return out;
  }

  // A box's typeahead, and the jQuery that holds it.
  function findTypeahead(input) {
    if (!input || input.tagName !== 'INPUT') return null;
    var list = pageJqueries();
    for (var i = 0; i < list.length; i++) {
      var ta = list[i](input).data('typeahead');
      if (ta && typeof ta === 'object') return { jq: list[i], ta: ta };
    }
    return null;
  }

  // Looked up on every sweep. 11.07 also loads bootstrap.js as a plain script,
  // whose typeahead main.js later replaces with its own. Every plugin's class
  // is patched, and so is the class of the boxes on the page.
  function applySearchSuggestions() {
    var list = pageJqueries();
    for (var i = 0; i < list.length; i++) {
      var plugin = list[i].fn.typeahead;
      if (plugin && plugin.Constructor) patchTypeahead(plugin.Constructor.prototype);
    }
    var boxes = document.querySelectorAll('input.search');
    for (var k = 0; k < boxes.length; k++) {
      var found = findTypeahead(boxes[k]);
      if (found) patchTypeahead(Object.getPrototypeOf(found.ta));
    }
  }

  function patchTypeahead(proto) {
    if (!proto || proto === Object.prototype || proto.__cmHelperPatched) return;
    if (typeof proto.lookup !== 'function' || typeof proto.process !== 'function') return;
    proto.__cmHelperPatched = true;

    // Only a keystroke that changes the text runs lookup, and Down.
    wrapBefore(proto, 'lookup', function () {
      this.__cmSettled = false;
      this.__cmOpenOnReply = false;
    });
    // No results makes the plugin hide the menu, or leave it hidden.
    wrapBefore(proto, 'process', function () {
      this.__cmKeyedItem = null;
      if (!CONFIG.fixSearchSuggestions || !suggestionsStale(this, document.activeElement)) return;
      log('search suggestions: dropped a late reply');
      return [[]];
    });
    // The menu keeps its items once hidden, so Down can show them again
    // while the text is the same.
    wrapAfter(proto, 'process', function () {
      if (!this.shown) return;
      this.__cmMenuQuery = this.query;
      if (this.__cmOpenOnReply) highlightFirst(this);
      this.__cmOpenOnReply = false;
    });
    function rememberKeyed() {
      this.__cmKeyedItem = (this.$menu && this.$menu.find('.active')[0]) || null;
    }
    wrapAfter(proto, 'next', rememberKeyed);
    wrapAfter(proto, 'prev', rememberKeyed);
    log('search suggestions: patched');
  }

  function bindSuggestionPicks(jq) {
    if (jq.__cmPicksBound) return;
    jq.__cmPicksBound = true;
    jq(document).on('typeahead:selected', function (e) {
      if (!CONFIG.fixSearchSuggestions) return;
      pickSelected(jq, e.target);
    });
  }

  function highlightFirst(ta) {
    var items = ta.$menu.find('li');
    ta.$menu.find('.active').removeClass('active');
    var first = items.eq(0);
    first.addClass('active');
    ta.__cmKeyedItem = first[0] || null;
  }

  // Whether the app searches on typeahead:selected itself. 11.07 and 12.00
  // delegate it from the search view. 13.50 does not bind it at all.
  function appHandlesSelected(jq, input) {
    for (var node = input.parentNode; node && node.nodeType === 1; node = node.parentNode) {
      var events = jq._data(node, 'events');
      if (events && events['typeahead:selected']) return true;
    }
    return false;
  }

  // 13.50 only. A category cannot become a filter there, so the typed text
  // comes back. The keypress waits until select has hidden the menu: with
  // the menu open, the plugin's own keypress stops propagation.
  function pickSelected(jq, input) {
    var ta = jq(input).data('typeahead');
    if (!ta || appHandlesSelected(jq, input)) return;
    var searched = ta.__cmEnterSearched;
    ta.__cmEnterSearched = false;
    if (ta.queryCat && ta.queryCat.isCat) {
      input.value = ta.query || '';
      log('search suggestions: kept the typed text for a category');
      return;
    }
    if (searched) return;
    nativeSetTimeout(function () {
      jq(input).trigger(jq.Event('keypress', { which: 13, keyCode: 13 }));
      log('search suggestions: searched the pick');
    }, 0);
  }

  // Returns true when the key is used up here, and the page must not see it.
  function suggestionKeyDown(ta, key) {
    if (!CONFIG.fixSearchSuggestions || !ta || !ta.$menu) return false;
    var input = ta.$element && ta.$element[0];
    if (!input) return false;
    if (key === 'ArrowDown' && !ta.shown) {
      var value = String(input.value || '');
      var min = (ta.options && ta.options.minLength) || 1;
      if (value.length < min) return true;
      if (ta.__cmMenuQuery === value && ta.$menu.find('li').length) {
        ta.show();
        highlightFirst(ta);
      } else {
        ta.lookup();
        ta.__cmOpenOnReply = true;
      }
      return true;
    }
    if (key === 'Tab' && ta.shown) {
      ta.hide();
      ta.__cmSettled = true;
      return false;
    }
    // The plugin cancels Enter's keydown only while the menu is open, and a
    // cancelled keydown has no keypress to search on.
    if (key === 'Enter') ta.__cmEnterSearched = !ta.shown;
    if (key === 'Escape') ta.__cmSettled = true;
    return false;
  }

  function suggestionTypeahead(target) {
    var found = findTypeahead(target);
    if (!found) return null;
    suggestJq = found.jq;
    patchTypeahead(Object.getPrototypeOf(found.ta));
    return found.ta;
  }

  // Runs before the plugin's keydown on the box.
  function onSuggestionKeyDown(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'Tab' && e.key !== 'Enter' && e.key !== 'Escape') return;
    var ta = suggestionTypeahead(e.target);
    if (!ta) return;
    bindSuggestionPicks(suggestJq);
    if (!suggestionKeyDown(ta, e.key)) return;
    e.preventDefault();
    e.stopPropagation();
  }

  function settleOnSelectKey(ta) {
    if (!CONFIG.fixSearchSuggestions || !ta || !ta.$menu) return;
    ta.__cmSettled = true;
    var active = ta.$menu.find('.active');
    if (!active.length || active[0] === ta.__cmKeyedItem) return;
    active.removeClass('active');
    log('search suggestions: kept the typed text');
  }

  // Runs before the app's own keyup on the box, which calls select.
  function onSuggestionKey(e) {
    var enter = e.key === 'Enter' || e.keyCode === 13;
    var tab = e.key === 'Tab' || e.keyCode === 9;
    if (!enter && !tab) return;
    var ta = suggestionTypeahead(e.target);
    if (!ta) return;
    settleOnSelectKey(ta);
  }

  // --------------------------------------------------------- template usage

  // Content Manager puts "Used: n times" on media list rows and nothing on the
  // template list, although the relationship exists and the filtered view the
  // link would point at already works.
  //
  // Two calls cover a page. templates/inuse returns every template that has
  // messages created from it, so one request settles used-or-not for every row
  // at once. Only the used rows then need a number, which is the resultCount of
  // a media search filtered to that template.
  //
  // The counts the API already carries look like the answer and are not.
  // usingMessagesCount is accepted by both templates/search and templates/inuse
  // and comes back 0 for every template on 11.07, 12.x and 13.50 alike,
  // including templates with dozens of messages. It is wrong, not empty.

  var USAGE_MARK = 'data-streamliner-usage';
  var USAGE_ROWS = 'ul.basic > li.columns.item';
  // Scoped to a row on purpose. A li.usage also sits in the filter sidebar on
  // every version, and a bare li.usage selector finds that one first.
  var USAGE_LIST = 'div.column.col3 > ul';
  var USAGE_TTL_MS = 60000;
  var USAGE_TIMEOUT_MS = 30000;
  // How many times a count request may fail before the row is given up on.
  var USAGE_RETRIES = 2;

  var usageCounts = {};       // template id -> number, or null while in flight
  var usageFailures = {};     // template id -> failed count requests so far
  var usageInuse = null;      // template id -> true
  var usageInuseAt = 0;
  var usageInuseWaiters = null;
  var usageQueue = [];
  var usageActive = 0;
  // Bumped on teardown, so a reply from a request started before the feature
  // was switched off cannot write into the caches it just cleared.
  var usageGeneration = 0;
  var usageDialog = null;

  // The match pattern puts the wildcard in the host position, so the path is
  // all that identifies the app. Read it rather than assuming /ContentManager/
  // sits at the root.
  function usageApiBase() {
    var m = location.pathname.match(/^(.*\/ContentManager)(?:\/|$)/);
    return m ? m[1] + '/api/rest/' : null;
  }

  // The jQuery the app sends its requests with: the one whose document carries
  // the app's ajaxSend handler. 13.60 bundles its own copy as window.$, beside
  // a separate window.jQuery, and only the bundled copy has the handler.
  function appJqueryWithHook() {
    var list = [appRequire('jquery'), window.$, window.jQuery];
    for (var i = 0; i < list.length; i++) {
      var jq = list[i];
      if (!jq || typeof jq.ajax !== 'function' || typeof jq._data !== 'function') continue;
      var events = jq._data(document, 'events');
      if (events && events.ajaxSend && events.ajaxSend.length) return jq;
    }
    return null;
  }

  function appJquery() {
    return appJqueryWithHook() || window.jQuery || null;
  }

  // A request the way the app's own models send it. It goes through the app's
  // jQuery, because the app adds its apiToken header, or signs the request, in
  // a document-wide ajaxSend handler. body, when given, is sent as JSON, as
  // Backbone's save does. done gets the parsed answer, or null and the xhr on
  // failure.
  function appRest(type, path, body, done) {
    var jq = appJquery();
    var base = usageApiBase();
    if (!jq || typeof jq.ajax !== 'function' || !base) { done(null, null); return; }
    jq.ajax({
      type: type,
      url: base + path,
      dataType: 'json',
      contentType: 'application/json',
      data: body === undefined ? undefined : JSON.stringify(body),
      processData: false,
      success: function (data) { done(data || {}, null); },
      error: function (xhr) { done(null, xhr); }
    });
  }

  // Scala treats the whole search input as one phrase. On the Players page,
  // a semicolon means that any of the entered alternatives may match. Terms
  // containing * or ? are matched locally against all player names; ordinary
  // terms still use Scala's search. Merge by id and return one regular response
  // so Scala's own list and paging render the results.
  var advancedPlayerSearchPatchedJqueries = [];
  var ADVANCED_PLAYER_SEARCH_BATCH = 250;

  function parsePlayerSearchTerms(raw) {
    var seen = {};
    return String(raw || '').split(';').map(function (term) {
      return term.trim();
    }).filter(function (term) {
      if (!term || seen['$' + term]) return false;
      seen['$' + term] = true;
      return true;
    });
  }

  function playerNameGlobRegex(pattern) {
    var escaped = String(pattern || '').split('').map(function (character) {
      if (character === '*') return '.*';
      if (character === '?') return '.';
      return character.replace(/[\\^$+?.()|{}\[\]]/g, '\\$&');
    }).join('');
    return new RegExp('^' + escaped + '$', 'i');
  }

  function playerNameMatchesAnyGlob(player, patterns) {
    var name = String(player && player.name || '');
    return patterns.some(function (pattern) {
      return pattern.test(name);
    });
  }

  function applyAdvancedPlayerSearch() {
    var jq = appJquery();
    if (!jq || typeof jq.ajaxTransport !== 'function' ||
        advancedPlayerSearchPatchedJqueries.indexOf(jq) !== -1) return;
    jq.ajaxTransport('+json', function (options) {
      var parsed;
      try { parsed = new URL(options.url, location.href); }
      catch (e) { return; }
      if (!playerListVisible() || openDialog() ||
          !/\/api\/rest\/players\/search\/?$/.test(parsed.pathname)) return;
      var raw = new URLSearchParams(parsed.search).get('search') || '';
      if (raw.indexOf(';') === -1 && !/[*?]/.test(raw)) return;
      var terms = parsePlayerSearchTerms(raw);
      if (!terms.length) terms = [''];
      return advancedPlayerSearchTransport(jq, parsed, terms);
    });
    advancedPlayerSearchPatchedJqueries.push(jq);
    log('advanced player search: patched');
  }

  function advancedPlayerSearchTransport(jq, requestUrl, terms) {
    var requests = [];
    var stopped = false;
    var completed = false;
    var query = new URLSearchParams(requestUrl.search);
    var resultOffset = Math.max(0, Number(query.get('offset')) || 0);
    var resultLimit = Math.max(1, Number(query.get('limit')) || ADVANCED_PLAYER_SEARCH_BATCH);
    var allPlayers = [];
    var seen = {};
    var firstResponse = null;
    var completedTerms = 0;
    var finish;
    var globTerms = terms.filter(function (term) { return /[*?]/.test(term); });
    var globPatterns = globTerms.map(playerNameGlobRegex);
    var scalaTerms = terms.filter(function (term) { return !/[*?]/.test(term); });
    var taskCount = scalaTerms.length + (globTerms.length ? 1 : 0);

    function addPage(data) {
      if (!data || !Array.isArray(data.list)) return false;
      if (!firstResponse) firstResponse = data;
      var added = false;
      data.list.forEach(function (player) {
        if (!player || player.id === undefined || player.id === null) return;
        var key = '$' + String(player.id);
        if (seen[key]) return;
        seen[key] = true;
        allPlayers.push(player);
        added = true;
      });
      return added;
    }

    function fail() {
      if (stopped || completed) return;
      completed = true;
      requests.forEach(function (xhr) { if (xhr && xhr.abort) xhr.abort(); });
      finish(502, 'error', { text: '{"error":"Advanced player search failed"}' },
        'Content-Type: application/json\r\n');
    }

    function fetchTerm(term) {
      var offset = 0;
      var termSeen = {};
      function fetchPage() {
        if (stopped || completed) return;
        var params = new URLSearchParams(query.toString());
        params.set('offset', String(offset));
        params.set('limit', String(ADVANCED_PLAYER_SEARCH_BATCH));
        params.set('search', term);
        var url = new URL(requestUrl.href);
        url.search = params.toString();
        var xhr = jq.ajax({
          type: 'GET', url: url.href, dataType: 'json',
          timeout: 30000,
          success: function (data) {
            if (stopped || completed) return;
            if (!data || !Array.isArray(data.list)) { fail(); return; }
            var termAdded = false;
            data.list.forEach(function (player) {
              if (!player || player.id === undefined || player.id === null) return;
              var key = '$' + String(player.id);
              if (termSeen[key]) return;
              termSeen[key] = true;
              termAdded = true;
            });
            addPage(data);
            if (data.list.length && !termAdded) { fail(); return; }
            var total = Number(data.count);
            var hasMore = data.list.length === ADVANCED_PLAYER_SEARCH_BATCH &&
              (!isFinite(total) || offset + data.list.length < total);
            if (hasMore) {
              offset += data.list.length;
              fetchPage();
              return;
            }
            completedTerms++;
            if (completedTerms === taskCount) finishResults();
          },
          error: function (_xhr, status) {
            if (status !== 'abort') fail();
          }
        });
        requests.push(xhr);
      }
      fetchPage();
    }

    function fetchAllPlayersForGlobs() {
      var offset = 0;
      var allSeen = {};
      function fetchPage() {
        if (stopped || completed) return;
        var params = new URLSearchParams(query.toString());
        params.set('offset', String(offset));
        params.set('limit', String(ADVANCED_PLAYER_SEARCH_BATCH));
        params.set('search', '');
        var url = new URL(requestUrl.href);
        url.search = params.toString();
        var xhr = jq.ajax({
          type: 'GET', url: url.href, dataType: 'json', timeout: 30000,
          success: function (data) {
            if (stopped || completed) return;
            if (!data || !Array.isArray(data.list)) { fail(); return; }
            if (!firstResponse) firstResponse = data;
            var added = 0;
            data.list.forEach(function (player) {
              if (!player || player.id === undefined || player.id === null) return;
              var key = '$' + String(player.id);
              if (allSeen[key]) return;
              allSeen[key] = true;
              added++;
              if (playerNameMatchesAnyGlob(player, globPatterns)) {
                addPage({ list: [player] });
              }
            });
            if (data.list.length && !added) { fail(); return; }
            var total = Number(data.count);
            var hasMore = data.list.length === ADVANCED_PLAYER_SEARCH_BATCH &&
              (!isFinite(total) || offset + data.list.length < total);
            if (hasMore) {
              offset += data.list.length;
              fetchPage();
              return;
            }
            completedTerms++;
            if (completedTerms === taskCount) finishResults();
          },
          error: function (_xhr, status) {
            if (status !== 'abort') fail();
          }
        });
        requests.push(xhr);
      }
      fetchPage();
    }

    function finishResults() {
      if (stopped || completed) return;
      // Each server request returns its own name-sorted pages. Sorting the
      // combined set keeps Scala's ordinary player list consistently ordered.
      allPlayers.sort(function (a, b) {
        return String(a.name || '').localeCompare(String(b.name || ''), undefined,
          { numeric: true, sensitivity: 'base' }) ||
          String(a.id).localeCompare(String(b.id), undefined, { numeric: true });
      });
      var response = {};
      if (firstResponse) {
        Object.keys(firstResponse).forEach(function (key) { response[key] = firstResponse[key]; });
      }
      // Scala's player list reads resultCount (not count) for its tally and
      // pagination. Keep count as an alias for responses that use that field.
      response.resultCount = allPlayers.length;
      response.count = allPlayers.length;
      response.offset = resultOffset;
      response.list = allPlayers.slice(resultOffset, resultOffset + resultLimit);
      completed = true;
      finish(200, 'success', { text: JSON.stringify(response) },
        'Content-Type: application/json\r\n');
    }

    return {
      send: function (_headers, completeCallback) {
        finish = completeCallback;
        scalaTerms.forEach(fetchTerm);
        if (globTerms.length) fetchAllPlayersForGlobs();
      },
      abort: function () {
        stopped = true;
        requests.forEach(function (xhr) { if (xhr && xhr.abort) xhr.abort(); });
      }
    };
  }

  // ---------------------------------------------------- player metadata columns

  // Metadata definitions are network-wide, but values belong to a player.
  // The columns deliberately fetch values only on the user's request: a large
  // player page can otherwise turn every search and page change into many GETs.
  var PLAYER_METADATA_KEY = 'streamlinerPlayerMetadataColumns';
  var playerMetadataColumns = [];
  var playerMetadataDefinitions = null;
  var playerMetadataLoading = false;
  var playerMetadataFailed = false;
  var playerMetadataCache = {};
  var rustDeskPlayers = {};
  var rustDeskLoading = {};
  var rustDeskRetryAt = {};
  var rustDeskDefinitionsRetryAt = 0;
  var RUSTDESK_RETRY_MS = 30000;
  var playerMetadataErrors = {};
  var playerMetadataRefreshing = false;
  var playerMetadataProgress = '';
  var playerMetadataRevision = 0;
  var playerMetadataFetchGeneration = 0;
  var playerMetadataPageKey = '';
  var playerMetadataResizeListening = false;
  var playerListSort = { key: '', direction: 1 };
  var playerAll = {
    mode: false, queryKey: '', loading: false, complete: false, rows: [],
    sortKey: 'name', direction: 1, page: 0, generation: 0, xhr: null,
    error: '', revision: 0, filters: {}
  };
  var PLAYER_ALL_BATCH = 250;
  var PLAYER_ALL_PAGE = 50;
  var PLAYER_ALL_EMPTY = '__streamliner_empty__';

  function playerAllQuery() {
    var match = (location.hash || '').match(/^#player\/\?\*?(.*)$/);
    var params = new URLSearchParams(match ? match[1] : '');
    var search = params.get('search') || '';
    var filters = params.get('filters') || '{}';
    return { search: search, filters: filters, key: JSON.stringify([search, filters]) };
  }

  function stopPlayerAllMode() {
    playerAll.generation++;
    if (playerAll.xhr) playerAll.xhr.abort();
    playerAll.xhr = null;
    playerAll.mode = false;
    playerAll.loading = false;
    playerAll.revision++;
    var panel = document.querySelector('[data-streamliner-all-players]');
    if (panel) panel.remove();
    var host = document.querySelector('.streamliner-all-player-mode');
    if (host) host.classList.remove('streamliner-all-player-mode');
  }

  function startPlayerAllMode() {
    if (!selectedPlayerMetadata().length) return;
    var jq = appJquery();
    var base = usageApiBase();
    if (!jq || typeof jq.ajax !== 'function' || !base) return;
    var query = playerAllQuery();
    var list = document.querySelector('ul.basic');
    var header = list && list.querySelector('li.header.columns');
    var sortedCell = header && header.children[Number(playerListSort.key)];
    var metadataId = sortedCell && sortedCell.getAttribute('data-streamliner-metadata-column');
    playerAll.sortKey = metadataId || 'name';
    playerAll.direction = metadataId || (sortedCell && /Name/i.test(sortedCell.textContent || ''))
      ? playerListSort.direction : 1;
    if (!playerAll.mode) playerAll.filters = {};
    playerAll.generation++;
    if (playerAll.xhr) playerAll.xhr.abort();
    playerAll.mode = true;
    playerAll.queryKey = query.key;
    playerAll.loading = true;
    playerAll.complete = false;
    playerAll.rows = [];
    playerAll.page = 0;
    playerAll.error = '';
    playerAll.revision++;
    renderPlayerMetadataList();
    var generation = playerAll.generation;
    var seen = {};
    function fetchBatch(offset) {
      if (generation !== playerAll.generation) return;
      var path = 'players/search?offset=' + offset + '&limit=' + PLAYER_ALL_BATCH +
        '&sort=name&listOnly=true&fields=' + encodeURIComponent('id,name,description,metadataValue') +
        '&search=' + encodeURIComponent(query.search) +
        '&filters=' + encodeURIComponent(query.filters);
      playerAll.xhr = jq.ajax({
        type: 'GET', url: base + path, dataType: 'json', timeout: 30000,
        success: function (data) {
          if (generation !== playerAll.generation) return;
          if (!data || !Array.isArray(data.list)) {
            playerAll.error = 'Could not load all matching players. Try Refresh.';
            playerAll.loading = false;
            playerAll.revision++;
            renderPlayerMetadataList();
            return;
          }
          var added = 0;
          data.list.forEach(function (player) {
            if (!player || player.id === undefined || seen[player.id]) return;
            seen[player.id] = true;
            added++;
            var values = playerMetadataValues(player);
            playerAll.rows.push({ id: player.id, name: String(player.name || ''),
              description: player.description, values: values });
            playerMetadataCache[String(player.id)] = { values: values, at: Date.now() };
          });
          // A repeated page means this server ignored offset; never claim that
          // the partial result is a complete global sort.
          if (data.list.length && !added) {
            playerAll.error = 'The server repeated a page. Global sorting is unavailable.';
            playerAll.loading = false;
          } else if (data.list.length < PLAYER_ALL_BATCH) {
            playerAll.loading = false;
            playerAll.complete = true;
          }
          playerAll.revision++;
          renderPlayerMetadataList();
          if (playerAll.loading) fetchBatch(offset + data.list.length);
        },
        error: function (_xhr, status) {
          if (generation !== playerAll.generation || status === 'abort') return;
          playerAll.loading = false;
          playerAll.error = 'Could not load all matching players. Try Refresh.';
          playerAll.revision++;
          renderPlayerMetadataList();
        }
      });
    }
    fetchBatch(0);
  }

  function loadPlayerMetadataColumns() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(PLAYER_METADATA_KEY) || '[]');
      if (Array.isArray(saved)) playerMetadataColumns = saved.filter(function (id) {
        return typeof id === 'number' && isFinite(id);
      });
    } catch (e) { /* unavailable storage or an old invalid value */ }
  }

  function savePlayerMetadataColumns() {
    try {
      window.localStorage.setItem(PLAYER_METADATA_KEY, JSON.stringify(playerMetadataColumns));
    } catch (e) { /* private mode */ }
  }

  function playerListVisible() {
    return /^#player(?:\/\?|\/?$)/.test(location.hash || '');
  }

  function playerMetadataGet(path, done) {
    var jq = appJquery();
    var base = usageApiBase();
    if (!jq || typeof jq.ajax !== 'function' || !base) { done(null); return; }
    jq.ajax({
      type: 'GET',
      url: base + path,
      dataType: 'json',
      timeout: 30000,
      success: function (data) { done(data || null); },
      error: function () { done(null); }
    });
  }

  function loadPlayerMetadataDefinitions(force) {
    if (playerMetadataDefinitions || playerMetadataLoading || (playerMetadataFailed && !force)) return;
    if (!appJquery() || !usageApiBase()) return;
    playerMetadataLoading = true;
    playerMetadataFailed = false;
    playerMetadataRevision++;
    renderPlayerMetadataSettings();
    playerMetadataGet('playerMetadata?offset=0&limit=1000', function (data) {
      playerMetadataLoading = false;
      if (data && Array.isArray(data.list)) {
        playerMetadataDefinitions = data.list.filter(function (item) {
          return item && typeof item.id === 'number' && typeof item.name === 'string';
        }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      } else {
        playerMetadataFailed = true;
        if (CONFIG.rustDeskLinks) {
          rustDeskDefinitionsRetryAt = Date.now() + RUSTDESK_RETRY_MS;
          scheduleRustDeskRetry();
        }
      }
      playerMetadataRevision++;
      applyPlayerMetadata();
    });
  }

  function selectedPlayerMetadata() {
    if (!playerMetadataDefinitions) return [];
    return playerMetadataDefinitions.filter(function (item) {
      return playerMetadataColumns.indexOf(item.id) !== -1;
    });
  }

  function playerMetadataRows() {
    return Array.prototype.slice.call(document.querySelectorAll('ul.basic > li.columns.item'))
      .filter(function (row) { return /^\d+$/.test(row.getAttribute('data-id') || ''); });
  }

  function playerMetadataValues(data) {
    var values = {};
    var list = data && Array.isArray(data.metadataValue) ? data.metadataValue : [];
    list.forEach(function (entry) {
      var definition = entry && entry.playerMetadata;
      if (!definition || typeof definition.id !== 'number') return;
      values[definition.id] = entry.value;
    });
    return values;
  }

  function rustDeskId(player, definitions) {
    var valid = /^[A-Za-z0-9][A-Za-z0-9._-]{2,}$/;
    // Prefer the explicit field, but check every supported field before using
    // the description. A server can have both RustDesk ID and RD definitions.
    var fields = (definitions || []).filter(function (item) {
      return item && item.datatype === 'STRING' && item.valueType !== 'PICKLIST' &&
        typeof item.name === 'string' &&
        /^(?:rust\s*desk\s*(?:id)?|rd)$/i.test(item.name.trim());
    }).sort(function (a, b) {
      return (/^rd$/i.test(a.name.trim()) ? 1 : 0) -
        (/^rd$/i.test(b.name.trim()) ? 1 : 0);
    });
    for (var i = 0; i < fields.length; i++) {
      var value = player.values && player.values[fields[i].id];
      if (typeof value !== 'string') continue;
      var id = value.trim();
      if (valid.test(id)) return id;
    }
    if (!player.description) return null;
    // Capture the whole token, including characters we reject, so an invalid
    // ID cannot be shortened into a different valid ID.
    var match = String(player.description).match(/(?:^|[\s,;])RD:\s*([^\s,;]+)/i);
    return match && valid.test(match[1]) ? match[1] : null;
  }

  function renderRustDeskLinks(rows) {
    rows.forEach(function (row) {
      var player = rustDeskPlayers[row.getAttribute('data-id')];
      var id = player && rustDeskId(player, playerMetadataDefinitions);
      var link = row.querySelector('[data-streamliner-rustdesk]');
      if (!id) { if (link) link.remove(); return; }
      var name = row.querySelector('a[href*="#player/"]');
      if (!name || !name.parentNode) return;
      if (!link) {
        link = document.createElement('a');
        link.setAttribute('data-cm-helper', 'true');
        link.setAttribute('data-streamliner-rustdesk', 'true');
        link.textContent = 'RustDesk';
        link.style.cssText = 'margin-left:8px;white-space:nowrap;';
        link.addEventListener('click', function (event) { event.stopPropagation(); });
        name.parentNode.insertBefore(link, name.nextSibling);
      }
      link.href = 'rustdesk://' + encodeURIComponent(id);
      link.title = 'Connect to ' + id + ' in RustDesk';
    });
  }

  function scheduleRustDeskRetry() {
    nativeSetTimeout(function () {
      if (CONFIG.rustDeskLinks && playerListVisible()) applyPlayerMetadata();
    }, RUSTDESK_RETRY_MS + 100);
  }

  function applyRustDeskLinks() {
    var rows = playerMetadataRows();
    if (!CONFIG.rustDeskLinks || !playerListVisible()) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-streamliner-rustdesk]'),
        function (link) { link.remove(); });
      return;
    }
    if (!appJquery() || !usageApiBase()) return;
    // Metadata has priority. Wait for its definitions before showing even a
    // description-based link, so it cannot briefly point to the wrong ID.
    if (!playerMetadataDefinitions) {
      if (!playerMetadataLoading &&
          (!playerMetadataFailed || Date.now() >= rustDeskDefinitionsRetryAt)) {
        loadPlayerMetadataDefinitions(playerMetadataFailed);
      }
      return;
    }
    renderRustDeskLinks(rows);
    var ids = rows.map(function (row) { return row.getAttribute('data-id'); })
      .filter(function (id) {
        return !rustDeskPlayers[id] && !rustDeskLoading[id] &&
          (!rustDeskRetryAt[id] || Date.now() >= rustDeskRetryAt[id]);
      });
    if (!ids.length) return;
    ids.forEach(function (id) { rustDeskLoading[id] = true; });
    var filters = JSON.stringify({ id: { values: ids.map(function (id) { return Number(id); }) } });
    var path = 'players/search?offset=0&limit=' + ids.length + '&sort=name&listOnly=true' +
      '&fields=' + encodeURIComponent('id,description,metadataValue') +
      '&filters=' + encodeURIComponent(filters);
    playerMetadataGet(path, function (data) {
      var found = {};
      if (data && Array.isArray(data.list)) data.list.forEach(function (player) {
        if (!player || player.id === undefined) return;
        found[String(player.id)] = {
          description: player.description,
          values: playerMetadataValues(player)
        };
      });
      ids.forEach(function (id) {
        delete rustDeskLoading[id];
        if (found[id]) {
          if (!rustDeskPlayers[id]) rustDeskPlayers[id] = found[id];
          delete rustDeskRetryAt[id];
        } else if (!rustDeskPlayers[id]) {
          // Do not cache a missing player or a failed request as an empty ID.
          rustDeskRetryAt[id] = Date.now() + RUSTDESK_RETRY_MS;
        }
      });
      if (ids.some(function (id) { return !!rustDeskRetryAt[id]; })) scheduleRustDeskRetry();
      if (playerListVisible() && CONFIG.rustDeskLinks) renderRustDeskLinks(playerMetadataRows());
    });
  }

  function playerMetadataText(value, definition) {
    if (value === null || value === undefined || value === '') return '—';
    if (definition.datatype === 'BOOLEAN') {
      if (value === true || String(value).toLowerCase() === 'true') return 'On';
      if (value === false || String(value).toLowerCase() === 'false') return 'Off';
    }
    if (definition.valueType === 'PICKLIST' && Array.isArray(definition.predefinedValues)) {
      for (var i = 0; i < definition.predefinedValues.length; i++) {
        var choice = definition.predefinedValues[i];
        if (String(choice.id) === String(value)) return String(choice.value);
      }
    }
    return String(value);
  }

  function refreshPlayerMetadata() {
    if (playerMetadataRefreshing) return;
    var rows = playerMetadataRows();
    var ids = rows.map(function (row) { return row.getAttribute('data-id'); });
    if (!ids.length) return;
    playerMetadataRefreshing = true;
    playerMetadataPageKey = ids.join(',');
    var generation = ++playerMetadataFetchGeneration;
    playerMetadataRevision++;
    playerMetadataProgress = 'Updating metadata for ' + ids.length + ' players…';
    applyPlayerMetadata();
    var filters = JSON.stringify({ id: { values: ids.map(function (id) { return Number(id); }) } });
    var path = 'players/search?offset=0&limit=' + ids.length + '&sort=name&listOnly=true' +
      '&fields=' + encodeURIComponent('id,description,metadataValue') +
      '&filters=' + encodeURIComponent(filters);
    playerMetadataGet(path, function (data) {
      if (generation !== playerMetadataFetchGeneration) return;
      var found = {};
      if (data && Array.isArray(data.list)) {
        data.list.forEach(function (player) {
          if (!player || player.id === undefined) return;
          found[String(player.id)] = player;
        });
      }
      var failures = 0;
      ids.forEach(function (id) {
        var player = found[id];
        // Content Manager may omit metadataValue when a player has no values.
        if (player) {
          playerMetadataCache[id] = { values: playerMetadataValues(player), at: Date.now() };
          rustDeskPlayers[id] = {
            description: player.description,
            values: playerMetadataCache[id].values
          };
          delete playerMetadataErrors[id];
        } else {
          playerMetadataErrors[id] = true;
          failures++;
        }
      });
      playerMetadataRefreshing = false;
      playerMetadataProgress = 'Updated ' + (ids.length - failures) + ' of ' +
        ids.length + ' players' + (failures ? '; ' + failures + ' failed' : '') + '.';
      applyPlayerMetadata();
    });
  }

  function playerMetadataWidth(header, index) {
    var name = (header.textContent || '').replace(/[▲▼]/g, '').trim();
    if (index === 0) return 50;
    if (name === 'Fav.') return 42;
    if (name === 'Name') return 180;
    if (name === 'Type') return 75;
    if (name === 'Site') return 95;
    if (name === 'Channels') return 165;
    if (name === 'Status') return 160;
    if (name === 'Plan') return 60;
    if (name === 'Download') return 95;
    if (name === 'Owner Workgroup') return 145;
    return 120;
  }

  function renderPlayerMetadataLayout(list, header) {
    var nativeHeaders = Array.prototype.filter.call(header.children, function (cell) {
      return !cell.hasAttribute('data-streamliner-metadata-column');
    });
    var css = 'ul.basic.streamliner-metadata-columns{overflow-x:auto!important;}' +
      'ul.basic.streamliner-metadata-columns>li.columns{' +
      'display:flex!important;width:max-content!important;min-width:100%!important;' +
      'overflow:visible!important;}' +
      'ul.basic.streamliner-metadata-columns>li.columns>.column{' +
      'float:none!important;box-sizing:border-box!important;margin:0!important;' +
      'flex-shrink:0!important;}' +
      'ul.basic.streamliner-metadata-columns>li.columns>.streamliner-metadata-cell{' +
      'width:180px!important;flex:0 0 180px!important;padding-left:8px!important;padding-right:8px!important;' +
      'overflow-wrap:anywhere;border-left:1px solid #ddd;}' +
      'ul.basic.streamliner-metadata-columns>li.header>.streamliner-metadata-cell{' +
      'font-weight:bold;}';
    nativeHeaders.forEach(function (cell, index) {
      var width = playerMetadataWidth(cell, index);
      css += 'ul.basic.streamliner-metadata-columns>li.columns>.column:nth-child(' +
        (index + 1) + '){width:' + width + 'px!important;flex:0 0 ' + width + 'px!important;}';
    });
    var sheet = document.querySelector('style[data-streamliner-metadata-layout]');
    if (!sheet) {
      sheet = document.createElement('style');
      sheet.setAttribute('data-cm-helper', 'true');
      sheet.setAttribute('data-streamliner-metadata-layout', 'true');
      document.head.appendChild(sheet);
    }
    if (sheet.textContent !== css) sheet.textContent = css;
  }

  function renderPlayerMetadataCells(parent, columns, values, error, isHeader) {
    var current = Array.prototype.filter.call(parent.children, function (cell) {
      return cell.hasAttribute('data-streamliner-metadata-column');
    });
    if (current.length !== columns.length || current.some(function (cell, index) {
      return cell.getAttribute('data-streamliner-metadata-column') !== String(columns[index].id);
    })) {
      current.forEach(function (cell) { cell.parentNode.removeChild(cell); });
      current = columns.map(function (definition) {
        var cell = document.createElement('div');
        cell.className = 'column streamliner-metadata-cell';
        cell.setAttribute('data-cm-helper', 'true');
        cell.setAttribute('data-streamliner-metadata-column', String(definition.id));
        if (definition.description) cell.title = definition.description;
        parent.appendChild(cell);
        return cell;
      });
    }
    current.forEach(function (cell, index) {
      var value = isHeader ? columns[index].name :
        (values ? playerMetadataText(values[columns[index].id], columns[index]) :
          (error ? 'Error' : '—'));
      if (cell.textContent !== value) cell.textContent = value;
    });
  }

  // Sort the player rows currently loaded by Scala, including optional metadata.
  function playerSortValue(row, index) {
    var cell = row.children[index];
    if (!cell) return '';
    var name = cell.querySelector('[data-streamliner-rustdesk]') &&
      cell.querySelector('a[href*="#player/"]');
    return String(name ? name.textContent : cell.textContent || '').trim();
  }

  function applyPlayerListFilterSort(list) {
    var header = list.querySelector('li.header.columns');
    if (!header) return;
    var headers = Array.prototype.filter.call(header.children, function (cell) {
      return !cell.hasAttribute('data-cm-helper') || cell.hasAttribute('data-streamliner-metadata-column');
    });
    var rows = playerMetadataRows();
    if (playerListSort.key === '') return;
    var index = Number(playerListSort.key);
    if (!isFinite(index)) return;
    rows.sort(function (a, b) {
      var av = playerSortValue(a, index);
      var bv = playerSortValue(b, index);
      var an = Number(av.replace(/,/g, ''));
      var bn = Number(bv.replace(/,/g, ''));
      var comparison = av !== '' && bv !== '' && isFinite(an) && isFinite(bn)
        ? an - bn : av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' });
      return comparison * playerListSort.direction;
    });
    // Moving rows that are already in the requested order creates DOM
    // mutations, which schedule another sweep and can make player controls
    // feel unresponsive. Reorder only when the sequence actually changed.
    var currentRows = playerMetadataRows();
    var needsReorder = rows.some(function (row, i) { return currentRows[i] !== row; });
    if (needsReorder) rows.forEach(function (row) { list.appendChild(row); });
    headers.forEach(function (cell, i) {
      if (i === 0 || cell.querySelector('input[type="checkbox"]')) return;
      var active = String(i) === playerListSort.key;
      cell.setAttribute('aria-sort', active
        ? (playerListSort.direction > 0 ? 'ascending' : 'descending') : 'none');
      var arrow = cell.querySelector('[data-streamliner-sort-arrow]');
      if (arrow) arrow.textContent = active ? (playerListSort.direction > 0 ? ' ▲' : ' ▼') : '';
    });
  }

  function playerSelectedIds() {
    var match = (location.hash || '').match(/^#player\/\?\*?(.*)$/);
    var query = new URLSearchParams(match ? match[1] : '');
    try {
      var ids = JSON.parse(query.get('selectedIds') || '[]');
      return Array.isArray(ids) ? ids.map(String) : [];
    } catch (_e) { return []; }
  }

  function selectedVisiblePlayerRows(list) {
    var selected = {};
    playerSelectedIds().forEach(function (id) { selected['$' + id] = true; });
    return Array.prototype.filter.call(list.querySelectorAll('li.item'), function (row) {
      return selected['$' + String(row.getAttribute('data-id') || row.id)];
    });
  }

  function playerIsFavorite(icon) {
    return !!icon && /favorite_on\.svg(?:[?#]|$)/i.test(icon.getAttribute('src') || '');
  }

  function refreshPlayerFavoriteActions(list) {
    var rows = selectedVisiblePlayerRows(list);
    Array.prototype.forEach.call(list.querySelectorAll('[data-streamliner-favorite-action]'),
      function (button) {
        var shouldFavorite = button.getAttribute('data-streamliner-favorite-action') === 'add';
        var hasWork = rows.some(function (row) {
          var icon = row.querySelector('.favoriteColumn img');
          return icon && playerIsFavorite(icon) !== shouldFavorite;
        });
        button.disabled = !hasWork;
        button.style.opacity = button.disabled ? '.45' : '1';
      });
  }

  function setSelectedPlayersFavorite(list, button, shouldFavorite) {
    var rows = selectedVisiblePlayerRows(list);
    var pending = rows.map(function (row) {
      var icon = row.querySelector('.favoriteColumn img');
      return icon && playerIsFavorite(icon) !== shouldFavorite ? icon : null;
    }).filter(Boolean);
    if (!pending.length) return;
    Array.prototype.forEach.call(list.querySelectorAll('[data-streamliner-favorite-action]'),
      function (action) { action.disabled = true; });
    var next = 0;
    function updateNext() {
      if (next >= pending.length) {
        refreshPlayerFavoriteActions(list);
        return;
      }
      var icon = pending[next++];
      if (icon.isConnected && playerIsFavorite(icon) !== shouldFavorite) icon.click();
      window.setTimeout(updateNext, 100);
    }
    updateNext();
  }

  function bindPlayerListSort(list) {
    var header = list.querySelector('li.header.columns');
    if (!header) return;
    Array.prototype.forEach.call(header.children, function (cell, index) {
      if (cell.hasAttribute('data-cm-helper') && !cell.hasAttribute('data-streamliner-metadata-column')) return;
      // The first column selects rows. Never attach sorting to it.
      if (index === 0 || cell.querySelector('input[type="checkbox"]')) return;
      var headerText = (cell.textContent || '').replace(/[▲▼]/g, '').trim();
      if (/^Fav\.?(?:[★☆]{0,2})$/i.test(headerText)) {
        cell.style.cursor = '';
        cell.removeAttribute('title');
        cell.removeAttribute('aria-sort');
        var oldArrow = cell.querySelector('[data-streamliner-sort-arrow]');
        if (oldArrow) oldArrow.remove();
        var favoriteActions = [
          { key: 'add', icon: '★', title: 'Add selected to favorites', favorite: true },
          { key: 'remove', icon: '☆', title: 'Remove selected from favorites', favorite: false }
        ];
        favoriteActions.forEach(function (action) {
          var favoriteButton = cell.querySelector(
            '[data-streamliner-favorite-action="' + action.key + '"]');
          if (!favoriteButton) {
            favoriteButton = document.createElement('button');
            favoriteButton.type = 'button';
            favoriteButton.textContent = action.icon;
            favoriteButton.title = action.title;
            favoriteButton.setAttribute('aria-label', action.title);
            favoriteButton.setAttribute('data-cm-helper', 'true');
            favoriteButton.setAttribute('data-streamliner-favorite-action', action.key);
            favoriteButton.style.cssText = 'border:0;background:transparent;padding:0 2px;' +
              'font-size:14px;line-height:1;cursor:pointer;color:#666;vertical-align:baseline;';
            favoriteButton.addEventListener('click', function (event) {
              event.preventDefault();
              event.stopPropagation();
              setSelectedPlayersFavorite(list, favoriteButton, action.favorite);
            });
            cell.appendChild(favoriteButton);
          }
        });
        refreshPlayerFavoriteActions(list);
        return;
      }
      if (!CONFIG.playerMetadataColumnsEnabled) return;
      cell.style.cursor = 'pointer';
      cell.title = 'Click to sort; click again to reverse';
      // Scala already draws and updates its own sort triangle for Name. Keep
      // that native marker instead of adding a duplicate on the other side.
      var isNativeName = !cell.hasAttribute('data-streamliner-metadata-column') &&
        /^Name$/i.test(headerText);
      if (!isNativeName && !cell.querySelector('[data-streamliner-sort-arrow]')) {
        var arrow = document.createElement('span');
        arrow.setAttribute('data-cm-helper', 'true');
        arrow.setAttribute('data-streamliner-sort-arrow', 'true');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.style.cssText = 'font-size:.8em;white-space:pre;';
        cell.appendChild(arrow);
      }
      if (!cell.hasAttribute('data-streamliner-sort-bound')) {
        cell.setAttribute('data-streamliner-sort-bound', 'true');
        cell.setAttribute('aria-sort', 'none');
        cell.addEventListener('click', function (event) {
          if (!CONFIG.playerMetadataColumnsEnabled) return;
          // Let interactive controls in other headers keep their native action.
          var target = event.target;
          if (target && target.closest && target.closest('input,button,a,select,label')) return;
          event.stopPropagation();
          if (playerListSort.key === String(index)) playerListSort.direction *= -1;
          else { playerListSort.key = String(index); playerListSort.direction = 1; }
          applyPlayerListFilterSort(list);
        }, true);
      }
    });
  }
  function renderPlayerMetadataScroller(list) {
    var scroller = list.parentNode.querySelector('[data-streamliner-metadata-scroller]');
    if (!scroller) {
      scroller = document.createElement('div');
      scroller.setAttribute('data-cm-helper', 'true');
      scroller.setAttribute('data-streamliner-metadata-scroller', 'true');
      scroller.style.cssText = 'margin:4px 10px 0;overflow-x:auto;overflow-y:hidden;';
      scroller.setAttribute('role', 'region');
      scroller.setAttribute('aria-label', 'Scroll player columns horizontally');
      var spacer = document.createElement('div');
      spacer.setAttribute('data-streamliner-scroll-spacer', 'true');
      spacer.style.cssText = 'height:1px;';
      scroller.appendChild(spacer);
      scroller.addEventListener('scroll', function () {
        var currentList = scroller.parentNode && scroller.parentNode.querySelector('ul.basic');
        if (currentList && Math.round(currentList.scrollLeft) !== Math.round(scroller.scrollLeft)) {
          currentList.scrollLeft = scroller.scrollLeft;
        }
      });
      list.parentNode.insertBefore(scroller, list);
    }
    if (!list.hasAttribute('data-streamliner-metadata-scroll-watch')) {
      list.setAttribute('data-streamliner-metadata-scroll-watch', 'true');
      list.addEventListener('scroll', function () {
        var current = list.parentNode &&
          list.parentNode.querySelector('[data-streamliner-metadata-scroller]');
        if (current && Math.round(current.scrollLeft) !== Math.round(list.scrollLeft)) {
          current.scrollLeft = list.scrollLeft;
        }
      });
    }
    if (!playerMetadataResizeListening) {
      window.addEventListener('resize', queueSweep);
      playerMetadataResizeListening = true;
    }
    var spacer = scroller.querySelector('[data-streamliner-scroll-spacer]');
    var max = Math.max(0, list.scrollWidth - list.clientWidth);
    scroller.style.display = max ? '' : 'none';
    spacer.style.width = Math.max(list.scrollWidth, list.clientWidth) + 'px';
    if (Math.round(scroller.scrollLeft) !== Math.round(list.scrollLeft)) {
      scroller.scrollLeft = list.scrollLeft;
    }
  }

  function playerAllFilteredRows(columns) {
    return playerAll.rows.filter(function (player) {
      return [{ id: 'name', name: 'Name' }].concat(columns).every(function (column) {
        var key = String(column.id);
        var filter = playerAll.filters[key];
        if (!filter) return true;
        var value = key === 'name' ? player.name : player.values[column.id];
        var missing = value === null || value === undefined || value === '';
        if (filter === PLAYER_ALL_EMPTY) return missing;
        if (missing) return false;
        if (column.datatype === 'BOOLEAN') {
          var on = value === true || String(value).toLowerCase() === 'true';
          return filter === (on ? 'true' : 'false');
        }
        if (column.valueType === 'PICKLIST') return String(value) === filter;
        var text = key === 'name' ? String(value) : playerMetadataText(value, column);
        return text.toLocaleLowerCase().indexOf(filter.toLocaleLowerCase()) !== -1;
      });
    });
  }

  function playerAllSortedRows(filtered) {
    var rows = filtered.slice();
    var definition = selectedPlayerMetadata().filter(function (item) {
      return String(item.id) === playerAll.sortKey;
    })[0];
    rows.sort(function (a, b) {
      var av = definition ? a.values[definition.id] : a.name;
      var bv = definition ? b.values[definition.id] : b.name;
      var aMissing = av === null || av === undefined || av === '';
      var bMissing = bv === null || bv === undefined || bv === '';
      if (aMissing !== bMissing) return aMissing ? 1 : -1;
      var at = definition ? playerMetadataText(av, definition) : String(av || '');
      var bt = definition ? playerMetadataText(bv, definition) : String(bv || '');
      var an = Number(at.replace(/,/g, ''));
      var bn = Number(bt.replace(/,/g, ''));
      var comparison = !aMissing && !bMissing && isFinite(an) && isFinite(bn)
        ? an - bn : at.localeCompare(bt, undefined, { numeric: true, sensitivity: 'base' });
      return comparison ? comparison * playerAll.direction :
        a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }) || a.id - b.id;
    });
    return rows;
  }

  function renderPlayerAllView(list) {
    var host = list.parentNode;
    var panel = host.querySelector('[data-streamliner-all-players]');
    var sheet = document.querySelector('style[data-streamliner-all-player-layout]');
    if (!sheet) {
      sheet = document.createElement('style');
      sheet.setAttribute('data-cm-helper', 'true');
      sheet.setAttribute('data-streamliner-all-player-layout', 'true');
      sheet.textContent = '.streamliner-all-player-mode > ul.basic,' +
        '.streamliner-all-player-mode > .listFooter,' +
        '.streamliner-all-player-mode > [data-streamliner-metadata-toolbar],' +
        '.streamliner-all-player-mode > [data-streamliner-metadata-scroller],' +
        '.streamliner-all-player-mode > .listHeader .limitSelector,' +
        '.streamliner-all-player-mode > .listHeader .tally' +
        '{display:none!important;}';
      document.head.appendChild(sheet);
    }
    host.classList.toggle('streamliner-all-player-mode', playerAll.mode);
    if (!playerAll.mode) {
      if (panel) panel.remove();
      return;
    }
    if (!panel) {
      panel = document.createElement('div');
      panel.setAttribute('data-cm-helper', 'true');
      panel.setAttribute('data-streamliner-all-players', 'true');
      panel.style.cssText = 'margin:8px 10px 16px;padding:12px;border:1px solid #bbb;' +
        'border-radius:4px;';
      host.insertBefore(panel, list);
    }
    var signature = [playerAll.revision, playerAll.page, playerAll.sortKey,
      playerAll.direction, playerMetadataColumns.join(','), CONFIG.rustDeskLinks].join('|');
    if (panel.getAttribute('data-render-key') === signature) return;
    panel.setAttribute('data-render-key', signature);
    panel.textContent = '';
    var top = document.createElement('div');
    top.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;';
    var title = document.createElement('strong');
    title.textContent = 'All matching players';
    top.appendChild(title);
    var status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.style.cssText = 'font-size:12px;';
    status.textContent = playerAll.loading ? 'Loading ' + playerAll.rows.length + ' players…' :
      (playerAll.error || 'Loaded ' + playerAll.rows.length + ' players. Sort covers all matching players.');
    top.appendChild(status);
    var action = document.createElement('button');
    action.type = 'button';
    action.textContent = playerAll.loading ? 'Cancel' : 'Refresh';
    action.addEventListener('click', function () {
      if (playerAll.loading) stopPlayerAllMode();
      else startPlayerAllMode();
      renderPlayerMetadataList();
    });
    top.appendChild(action);
    if (Object.keys(playerAll.filters).some(function (key) { return !!playerAll.filters[key]; })) {
      var clear = document.createElement('button');
      clear.type = 'button';
      clear.textContent = 'Clear filters';
      clear.addEventListener('click', function () {
        playerAll.filters = {};
        playerAll.page = 0;
        playerAll.revision++;
        renderPlayerAllView(list);
      });
      top.appendChild(clear);
    }
    panel.appendChild(top);
    if (!playerAll.complete) return;
    var columns = selectedPlayerMetadata();
    var filtered = playerAllFilteredRows(columns);
    var sorted = playerAllSortedRows(filtered);
    status.textContent = 'Showing ' + filtered.length + ' of ' + playerAll.rows.length +
      ' matching players. Sort covers all loaded matches.';
    var pageCount = Math.max(1, Math.ceil(sorted.length / PLAYER_ALL_PAGE));
    playerAll.page = Math.min(playerAll.page, pageCount - 1);
    var start = playerAll.page * PLAYER_ALL_PAGE;
    var tableWrap = document.createElement('div');
    tableWrap.style.cssText = 'overflow-x:auto;';
    var table = document.createElement('table');
    table.style.cssText = 'width:100%;border-collapse:collapse;';
    var thead = document.createElement('thead');
    var header = document.createElement('tr');
    [{ id: 'name', name: 'Name' }].concat(columns).forEach(function (column) {
      var th = document.createElement('th');
      th.style.cssText = 'text-align:left;padding:7px 9px;border-bottom:1px solid #aaa;' +
        'min-width:140px;white-space:nowrap;';
      var sort = document.createElement('button');
      sort.type = 'button';
      sort.style.cssText = 'border:0;background:none;font-weight:bold;cursor:pointer;' +
        'padding:0;color:inherit;';
      var key = String(column.id);
      sort.textContent = column.name + (playerAll.sortKey === key ?
        (playerAll.direction > 0 ? ' ▲' : ' ▼') : '');
      sort.setAttribute('aria-label', 'Sort all matching players by ' + column.name);
      sort.addEventListener('click', function () {
        if (playerAll.sortKey === key) playerAll.direction *= -1;
        else { playerAll.sortKey = key; playerAll.direction = 1; }
        playerAll.page = 0;
        playerAll.revision++;
        renderPlayerAllView(list);
      });
      th.appendChild(sort);
      header.appendChild(th);
    });
    thead.appendChild(header);
    var filterRow = document.createElement('tr');
    [{ id: 'name', name: 'Name' }].concat(columns).forEach(function (column) {
      var td = document.createElement('th');
      td.style.cssText = 'text-align:left;padding:4px 9px 8px;border-bottom:1px solid #aaa;';
      var key = String(column.id);
      var control;
      if (column.datatype === 'BOOLEAN' || column.valueType === 'PICKLIST') {
        control = document.createElement('select');
        var options = [{ value: '', label: 'All values' }];
        if (column.datatype === 'BOOLEAN') {
          options.push({ value: 'true', label: 'On' }, { value: 'false', label: 'Off' });
        } else {
          (column.predefinedValues || []).forEach(function (choice) {
            options.push({ value: String(choice.id), label: String(choice.value) });
          });
        }
        options.push({ value: PLAYER_ALL_EMPTY, label: '(Empty)' });
        options.forEach(function (item) {
          var option = document.createElement('option');
          option.value = item.value;
          option.textContent = item.label;
          control.appendChild(option);
        });
        control.value = playerAll.filters[key] || '';
        control.addEventListener('change', function () {
          if (control.value) playerAll.filters[key] = control.value;
          else delete playerAll.filters[key];
          playerAll.page = 0;
          playerAll.revision++;
          renderPlayerAllView(list);
        });
      } else {
        control = document.createElement('input');
        control.type = 'search';
        control.placeholder = 'Filter text…';
        control.value = playerAll.filters[key] || '';
        control.addEventListener('input', function () {
          var caret = control.selectionStart;
          if (control.value) playerAll.filters[key] = control.value;
          else delete playerAll.filters[key];
          playerAll.page = 0;
          playerAll.revision++;
          renderPlayerAllView(list);
          var replacement = panel.querySelector('[data-streamliner-filter-key="' + key + '"]');
          if (replacement) {
            replacement.focus();
            if (caret !== null) replacement.setSelectionRange(caret, caret);
          }
        });
      }
      control.setAttribute('data-streamliner-filter-key', key);
      control.setAttribute('aria-label', 'Filter ' + column.name);
      control.style.cssText = 'width:100%;max-width:220px;box-sizing:border-box;';
      td.appendChild(control);
      filterRow.appendChild(td);
    });
    thead.appendChild(filterRow);
    table.appendChild(thead);
    var body = document.createElement('tbody');
    sorted.slice(start, start + PLAYER_ALL_PAGE).forEach(function (player) {
      var tr = document.createElement('tr');
      var nameCell = document.createElement('td');
      nameCell.style.cssText = 'padding:7px 9px;border-bottom:1px solid #ddd;';
      var link = document.createElement('a');
      link.href = '#player/' + encodeURIComponent(player.id);
      link.textContent = player.name || String(player.id);
      nameCell.appendChild(link);
      var remoteId = CONFIG.rustDeskLinks && rustDeskId(player, playerMetadataDefinitions);
      if (remoteId) {
        var remote = document.createElement('a');
        remote.href = 'rustdesk://' + encodeURIComponent(remoteId);
        remote.textContent = 'RustDesk';
        remote.title = 'Connect to ' + remoteId + ' in RustDesk';
        remote.style.cssText = 'margin-left:8px;white-space:nowrap;';
        nameCell.appendChild(remote);
      }
      tr.appendChild(nameCell);
      columns.forEach(function (column) {
        var td = document.createElement('td');
        td.style.cssText = 'padding:7px 9px;border-bottom:1px solid #ddd;';
        td.textContent = playerMetadataText(player.values[column.id], column);
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    if (!sorted.length) {
      var emptyRow = document.createElement('tr');
      var emptyCell = document.createElement('td');
      emptyCell.colSpan = columns.length + 1;
      emptyCell.style.cssText = 'padding:14px 9px;';
      emptyCell.textContent = 'No players match these filters.';
      emptyRow.appendChild(emptyCell);
      body.appendChild(emptyRow);
    }
    table.appendChild(body);
    tableWrap.appendChild(table);
    panel.appendChild(tableWrap);
    var footer = document.createElement('div');
    footer.style.cssText = 'display:flex;align-items:center;gap:10px;margin-top:10px;';
    function pageButton(label, next, disabled) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.disabled = disabled;
      button.addEventListener('click', function () {
        playerAll.page = next;
        playerAll.revision++;
        renderPlayerAllView(list);
        panel.scrollIntoView({ block: 'start' });
      });
      footer.appendChild(button);
    }
    pageButton('Previous', playerAll.page - 1, playerAll.page === 0);
    var tally = document.createElement('span');
    tally.textContent = sorted.length ? (start + 1) + '–' +
      Math.min(start + PLAYER_ALL_PAGE, sorted.length) + ' of ' + sorted.length : '0 players';
    footer.appendChild(tally);
    pageButton('Next', playerAll.page + 1, playerAll.page >= pageCount - 1);
    panel.appendChild(footer);
  }

  function renderPlayerMetadataList() {
    var list = document.querySelector('ul.basic');
    if (!list || !list.parentNode) return;
    bindPlayerListSort(list);
    var old = list.parentNode.querySelector('[data-streamliner-player-metadata]');
    if (old) old.parentNode.removeChild(old);
    var columns = CONFIG.playerMetadataColumnsEnabled ? selectedPlayerMetadata() : [];
    var toolbar = list.parentNode.querySelector('[data-streamliner-metadata-toolbar]');
    var scroller = list.parentNode.querySelector('[data-streamliner-metadata-scroller]');
    if (!columns.length) {
      if (playerAll.mode) stopPlayerAllMode();
      list.classList.remove('streamliner-metadata-columns');
      Array.prototype.forEach.call(list.querySelectorAll('[data-streamliner-metadata-column]'),
        function (cell) { cell.parentNode.removeChild(cell); });
      if (toolbar) toolbar.parentNode.removeChild(toolbar);
      if (scroller) scroller.parentNode.removeChild(scroller);
      if (!CONFIG.playerMetadataColumnsEnabled) {
        var controls = list.parentNode.querySelector('[data-streamliner-player-list-controls]');
        if (controls) controls.remove();
        Array.prototype.forEach.call(list.querySelectorAll('li.header.columns > .column'),
          function (cell) {
            if (!cell.hasAttribute('data-streamliner-sort-bound')) return;
            var arrow = cell.querySelector('[data-streamliner-sort-arrow]');
            if (arrow) arrow.remove();
            cell.removeAttribute('aria-sort');
            if (cell.title === 'Click to sort; click again to reverse') cell.removeAttribute('title');
            cell.style.cursor = '';
          });
        var settings = document.querySelector('[data-streamliner-metadata-settings]');
        if (settings) settings.remove();
        playerListSort.key = '';
        return;
      }
      renderPlayerListControls(list);
      renderPlayerAllView(list);
      return;
    }
    var header = list.querySelector('li.header.columns');
    if (!header) return;
    var rows = playerMetadataRows();
    list.classList.add('streamliner-metadata-columns');
    renderPlayerMetadataLayout(list, header);
    renderPlayerMetadataCells(header, columns, null, false, true);
    rows.forEach(function (row) {
      var id = row.getAttribute('data-id');
      var cached = playerMetadataCache[id];
      renderPlayerMetadataCells(row, columns, cached && cached.values, playerMetadataErrors[id]);
    });
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.setAttribute('data-cm-helper', 'true');
      toolbar.setAttribute('data-streamliner-metadata-toolbar', 'true');
      toolbar.style.cssText = 'display:flex;align-items:center;gap:10px;' +
        'flex-wrap:wrap;padding:7px 10px;';
      var update = document.createElement('button');
      update.type = 'button';
      update.addEventListener('click', refreshPlayerMetadata);
      toolbar.appendChild(update);
      var status = document.createElement('span');
      status.style.cssText = 'font-size:12px;opacity:.7';
      toolbar.appendChild(status);
      list.parentNode.insertBefore(toolbar, list);
    }
    var button = toolbar.querySelector('button');
    var buttonText = playerMetadataRefreshing ? 'Updating…' : 'Update metadata';
    if (button.textContent !== buttonText) button.textContent = buttonText;
    button.disabled = playerMetadataRefreshing || !rows.length;
    var status = toolbar.querySelector('span');
    var statusText = playerMetadataProgress || 'Values update only when requested.';
    if (status.textContent !== statusText) status.textContent = statusText;
    renderPlayerMetadataScroller(list);
    renderPlayerListControls(list);
    renderPlayerAllView(list);
  }

  function renderPlayerListControls(list) {
    var header = list.querySelector('li.header.columns');
    if (!header) return;
    bindPlayerListSort(list);
    var toolbar = list.parentNode.querySelector('[data-streamliner-player-list-controls]');
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.setAttribute('data-cm-helper', 'true');
      toolbar.setAttribute('data-streamliner-player-list-controls', 'true');
      toolbar.style.cssText = 'padding:6px 10px;display:flex;align-items:center;' +
        'gap:10px;flex-wrap:wrap;';
      var current = document.createElement('button');
      current.type = 'button';
      current.textContent = 'Current page';
      current.setAttribute('data-streamliner-current-page', 'true');
      current.addEventListener('click', function () {
        stopPlayerAllMode();
        renderPlayerMetadataList();
      });
      toolbar.appendChild(current);
      var all = document.createElement('button');
      all.type = 'button';
      all.textContent = 'All matching players';
      all.setAttribute('data-streamliner-all-matching', 'true');
      all.addEventListener('click', startPlayerAllMode);
      toolbar.appendChild(all);
      var hint = document.createElement('div');
      hint.textContent = 'Use Scala’s search field to filter players. Sorting applies only to players loaded on the current page.';
      hint.style.cssText = 'font-size:12px;color:#8a5a00;';
      toolbar.appendChild(hint);
      list.parentNode.insertBefore(toolbar, list);
    }
    var currentButton = toolbar.querySelector('[data-streamliner-current-page]');
    var allButton = toolbar.querySelector('[data-streamliner-all-matching]');
    currentButton.disabled = !playerAll.mode;
    allButton.disabled = playerAll.mode || !selectedPlayerMetadata().length;
    allButton.title = selectedPlayerMetadata().length ?
      'Load and sort all players matching Scala’s current search and filters' :
      'Choose metadata columns in View Settings first';
    var hint = toolbar.querySelector('div');
    var hintText = playerAll.mode ?
      'Scala search and filters define which players are loaded. Use the table below to sort the complete result.' :
      'Use Scala’s search field to filter players. Sorting in this view covers only the current page.';
    if (hint.textContent !== hintText) hint.textContent = hintText;
    applyPlayerListFilterSort(list);
  }

  function renderPlayerMetadataSettings() {
    var dialogs = document.querySelectorAll('.modal');
    for (var i = 0; i < dialogs.length; i++) {
      var modal = dialogs[i];
      var title = modal.querySelector('.header h4');
      if (!title || title.textContent.trim() !== 'View Settings') continue;
      var content = modal.querySelector('section.content');
      if (!content) return;
      var old = content.querySelector('[data-streamliner-metadata-settings]');
      var signature = (playerMetadataDefinitions ? playerMetadataDefinitions.length : 'loading') +
        '|' + playerMetadataColumns.join(',') + '|' + playerMetadataRevision;
      if (old && old.getAttribute('data-render-key') === signature) return;
      var box = document.createElement('div');
      box.setAttribute('data-cm-helper', 'true');
      box.setAttribute('data-streamliner-metadata-settings', 'true');
      box.setAttribute('data-render-key', signature);
      box.style.cssText = 'margin:18px 12px;padding:12px;border:1px solid #bbb;border-radius:5px;';
      var head = document.createElement('strong');
      head.textContent = 'Player Metadata';
      box.appendChild(head);
      var note = document.createElement('div');
      note.textContent = 'Choose metadata columns here. The selection applies immediately. ' +
        'Use Update metadata above the player list to fetch values for the current page.';
      note.style.cssText = 'font-size:12px;margin:4px 0 8px;';
      box.appendChild(note);
      if (!playerMetadataDefinitions) {
        var state = document.createElement('span');
        state.textContent = playerMetadataLoading ? 'Loading metadata fields…' :
          'Could not load metadata fields.';
        box.appendChild(state);
        if (!playerMetadataLoading) {
          var retry = document.createElement('button');
          retry.type = 'button';
          retry.textContent = 'Retry';
          retry.addEventListener('click', function () { loadPlayerMetadataDefinitions(true); });
          box.appendChild(retry);
        }
      } else {
        var choices = document.createElement('div');
        choices.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));' +
          'gap:4px 12px;max-height:210px;overflow:auto;';
        playerMetadataDefinitions.forEach(function (definition) {
          var label = document.createElement('label');
          label.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;';
          var input = document.createElement('input');
          input.type = 'checkbox';
          // Content Manager's modal gives every checkbox a 210px width and
          // auto margins; keep this selector's boxes beside their labels.
          input.style.cssText = 'width:14px!important;min-width:14px!important;' +
            'max-width:14px!important;height:14px!important;flex:0 0 14px!important;' +
            'margin:0!important;padding:0!important;position:static!important;';
          input.checked = playerMetadataColumns.indexOf(definition.id) !== -1;
          input.addEventListener('change', function () {
            if (input.checked && playerMetadataColumns.indexOf(definition.id) === -1) {
              playerMetadataColumns.push(definition.id);
            } else if (!input.checked) {
              playerMetadataColumns = playerMetadataColumns.filter(function (id) {
                return id !== definition.id;
              });
            }
            savePlayerMetadataColumns();
            var save = modal.querySelector('footer button.save');
            if (save) save.classList.remove('disabled');
            playerMetadataRevision++;
            renderPlayerMetadataList();
          });
          var name = document.createElement('span');
          name.textContent = definition.name;
          name.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
          if (definition.description) label.title = definition.description;
          label.appendChild(input);
          label.appendChild(name);
          choices.appendChild(label);
        });
        box.appendChild(choices);
      }
      box.addEventListener('click', function (event) { event.stopPropagation(); });
      box.addEventListener('change', function (event) { event.stopPropagation(); });
      if (old) old.parentNode.replaceChild(box, old);
      else content.appendChild(box);
      return;
    }
  }

  // The compact left menu offers the same Network Activity action as the
  // Player Problems toolbar. Navigation finishes before the button is clicked.
  var pendingNetworkActivityOpen = false;

  function networkActivityListVisible() {
    return /^#playerhealth(?:$|\/\?)/.test(location.hash || '');
  }

  function openPendingNetworkActivity() {
    if (!pendingNetworkActivityOpen) return;
    if (!networkActivityListVisible()) {
      pendingNetworkActivityOpen = false;
      return;
    }
    var modals = document.querySelectorAll('.modal');
    for (var i = 0; i < modals.length; i++) {
      var title = modals[i].querySelector('.header h4');
      if (title && title.textContent.trim() === 'Network Activity') {
        pendingNetworkActivityOpen = false;
        return;
      }
    }
    var button = document.querySelector('.actionPanel button.activity');
    if (!button) return;
    pendingNetworkActivityOpen = false;
    button.click();
  }

  function requestNetworkActivity() {
    pendingNetworkActivityOpen = true;
    if (!networkActivityListVisible()) {
      location.hash = '#playerhealth';
      queueSweep();
      return;
    }
    openPendingNetworkActivity();
  }

  function installNetworkActivityMenu() {
    var enabled = CONFIG.networkActivityFilters && CONFIG.textOnlyPinnedMenu;
    var entries = document.querySelectorAll('[data-streamliner-network-activity-menu]');
    if (!enabled) {
      pendingNetworkActivityOpen = false;
      Array.prototype.forEach.call(entries, function (entry) { entry.remove(); });
      return;
    }
    var roots = document.querySelectorAll('.leftPinnedMenu.cm-helper-menu, ' +
      'header.navbar-sidebar .primary-nav.cm-helper-menu');
    Array.prototype.forEach.call(roots, function (root) {
      var source = root.querySelector('section.network a[href="#playerhealth"]') ||
        root.querySelector('a[href="#playerhealth"]');
      var sourceItem = source && source.closest('li');
      var entry = root.querySelector('[data-streamliner-network-activity-menu]');
      if (!sourceItem || !sourceItem.parentNode) {
        if (entry) entry.remove();
        return;
      }
      if (!entry) {
        entry = sourceItem.cloneNode(false);
        entry.setAttribute('data-cm-helper', 'true');
        entry.setAttribute('data-streamliner-network-activity-menu', 'true');
        var link = source.cloneNode(false);
        link.setAttribute('href', '#playerhealth');
        link.setAttribute('data-streamliner-network-activity-link', 'true');
        link.setAttribute('title', 'Network Activity');
        link.setAttribute('aria-label', 'Network Activity');
        link.setAttribute('data-cm-full', 'Network Activity');
        link.setAttribute('tabindex', '0');
        link.removeAttribute('data-test');
        link.classList.remove('disabled', 'active');
        link.classList.add('cm-helper-has-label');
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 30 21');
        svg.setAttribute('width', '30');
        svg.setAttribute('height', '21');
        svg.setAttribute('aria-hidden', 'true');
        var wave = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        wave.setAttribute('d', 'M1 11h5l3-7 5 14 3-9 2 2h10');
        wave.setAttribute('fill', 'none');
        wave.setAttribute('stroke', 'currentColor');
        wave.setAttribute('stroke-width', '2');
        wave.setAttribute('stroke-linecap', 'round');
        wave.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(wave);
        link.appendChild(svg);
        var label = document.createElement('span');
        label.className = 'cm-helper-label';
        label.setAttribute('data-cm-helper', 'true');
        label.textContent = 'Network Activity';
        link.appendChild(label);
        link.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          requestNetworkActivity();
        }, true);
        entry.appendChild(link);
      }
      var anchor = entry.querySelector('a');
      if (anchor) {
        anchor.classList.remove('disabled');
        anchor.setAttribute('tabindex', '0');
      }
      if (sourceItem.nextSibling !== entry) {
        sourceItem.parentNode.insertBefore(entry, sourceItem.nextSibling);
      }
    });
    openPendingNetworkActivity();
  }

  // Scala keeps only a small window of Network Activity rows. Retain each row
  // seen while the dialog is open so filtering can include older events.
  var networkActivityWatchedModal = null;
  var networkActivityObserver = null;
  var networkActivityArchive = null;

  function watchNetworkActivity(modal) {
    if (networkActivityWatchedModal === modal) return;
    if (networkActivityObserver) networkActivityObserver.disconnect();
    networkActivityWatchedModal = modal;
    networkActivityObserver = null;
    networkActivityArchive = modal ? {
      entries: [], byId: Object.create(null), sequence: 0, visibleCount: 100, rendered: ''
    } : null;
    if (!modal) return;
    // Scala replaces the list as activity arrives. The general page sweep
    // waits 100 ms, long enough to show every row briefly. MutationObserver
    // runs before the next paint, so keep this dialog's filter in sync there.
    networkActivityObserver = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var record = records[i];
        if (record.target.nodeType === 1 &&
            record.target.closest('[data-streamliner-network-activity-filters], ' +
              '[data-streamliner-network-activity-archive]')) continue;
        var changed = Array.prototype.some.call(record.addedNodes, function (node) {
          return node.nodeType !== 1 || !node.hasAttribute('data-cm-helper');
        }) || Array.prototype.some.call(record.removedNodes, function (node) {
          return node.nodeType !== 1 || !node.hasAttribute('data-cm-helper');
        });
        if (changed) {
          runFeature('networkActivityFilters', applyNetworkActivityFilters);
          return;
        }
      }
    });
    networkActivityObserver.observe(modal, { childList: true, subtree: true });
  }

  function applyNetworkActivityFilters() {
    var modals = document.querySelectorAll('.modal');
    var activityModal = null;
    for (var mi = 0; mi < modals.length; mi++) {
      var modal = modals[mi];
      var title = modal.querySelector('.header h4');
      if (!title || title.closest('.modal') !== modal ||
          title.textContent.trim() !== 'Network Activity') continue;
      activityModal = modal;
      var content = modal.querySelector('section.content');
      var list = content && content.querySelector(
        '.networkActivity ul.basic.items:not([data-streamliner-network-activity-results])');
      var existingControls = modal.querySelector('[data-streamliner-network-activity-filters]');
      if (!CONFIG.networkActivityFilters) {
        modal.removeAttribute('data-streamliner-network-activity-filtering');
        if (existingControls) existingControls.remove();
        var existingArchive = modal.querySelector('[data-streamliner-network-activity-archive]');
        if (existingArchive) existingArchive.remove();
        if (list) list.style.display = '';
        continue;
      }
      if (!list) continue;
      var header = list.querySelector('li.header.columns');
      if (!header) continue;
      var playerIndex = -1;
      var typeIndex = -1;
      var timeIndex = -1;
      var messageIndex = -1;
      Array.prototype.forEach.call(header.children, function (cell, index) {
        var label = cell.textContent.trim().toLowerCase();
        if (label === 'player') playerIndex = index;
        if (label === 'message type') typeIndex = index;
        if (label === 'time') timeIndex = index;
        if (label === 'message') messageIndex = index;
      });
      if (playerIndex < 0 || typeIndex < 0) continue;
      var rows = networkActivityRows(list);
      // The initial capture includes Scala's current window. Subsequent
      // captures run before paint when Scala replaces that window.
      watchNetworkActivity(modal);
      var controls = modal.querySelector('[data-streamliner-network-activity-filters]');
      if (!controls) {
        controls = document.createElement('div');
        controls.setAttribute('data-cm-helper', 'true');
        controls.setAttribute('data-streamliner-network-activity-filters', 'true');
        controls.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' +
          'padding:8px 10px;border-bottom:1px solid #bbb;';
        var playerLabel = document.createElement('label');
        playerLabel.textContent = 'Player';
        playerLabel.style.cssText = 'display:flex;align-items:center;gap:5px;';
        var search = document.createElement('input');
        search.type = 'search';
        search.placeholder = 'Search players';
        search.setAttribute('aria-label', 'Filter Network Activity by player');
        search.style.cssText = 'width:220px;max-width:40vw;';
        playerLabel.appendChild(search);
        controls.appendChild(playerLabel);
        var typeLabel = document.createElement('label');
        typeLabel.textContent = 'Message type';
        typeLabel.style.cssText = 'display:flex;align-items:center;gap:5px;';
        var select = document.createElement('select');
        select.setAttribute('aria-label', 'Filter Network Activity by message type');
        select.setAttribute('data-streamliner-network-activity-type', 'true');
        typeLabel.appendChild(select);
        controls.appendChild(typeLabel);
        var storageLabel = document.createElement('label');
        storageLabel.textContent = 'Store';
        storageLabel.style.cssText = 'display:flex;align-items:center;gap:5px;';
        var storageSelect = document.createElement('select');
        storageSelect.setAttribute('data-streamliner-network-activity-storage', 'true');
        [['all', 'Store all data'], ['filtered', 'Store only filtered data']].forEach(function (choice) {
          var option = document.createElement('option');
          option.value = choice[0];
          option.textContent = choice[1];
          storageSelect.appendChild(option);
        });
        storageLabel.appendChild(storageSelect);
        controls.appendChild(storageLabel);
        var storageNote = document.createElement('span');
        storageNote.setAttribute('data-streamliner-network-activity-storage-note', 'true');
        storageNote.style.cssText = 'font-size:12px;max-width:360px;';
        controls.appendChild(storageNote);
        var count = document.createElement('span');
        count.setAttribute('data-streamliner-network-activity-count', 'true');
        count.style.cssText = 'font-size:12px;opacity:.7;';
        controls.appendChild(count);
        var exportButton = document.createElement('button');
        exportButton.type = 'button';
        exportButton.textContent = 'Export CSV';
        exportButton.setAttribute('data-streamliner-network-activity-export', 'true');
        exportButton.setAttribute('aria-label', 'Export filtered Network Activity as CSV');
        exportButton.addEventListener('click', function () {
          exportNetworkActivity(controls);
        });
        controls.appendChild(exportButton);
        search.addEventListener('input', function () {
          networkActivityArchive.visibleCount = 100;
          content.scrollTop = 0;
          applyNetworkActivityFilters();
        });
        select.addEventListener('change', function () {
          networkActivityArchive.visibleCount = 100;
          content.scrollTop = 0;
          applyNetworkActivityFilters();
        });
        storageSelect.addEventListener('change', function () {
          CONFIG.networkActivityStorageMode = storageSelect.value;
          saveConfig();
          networkActivityArchive.visibleCount = 100;
          content.scrollTop = 0;
          applyNetworkActivityFilters();
        });
        content.addEventListener('scroll', function () {
          if (!networkActivityArchive || !networkActivityArchive.filtering || !controls.isConnected ||
              content.scrollTop + content.clientHeight < content.scrollHeight - 240 ||
              networkActivityArchive.visibleCount >= networkActivityArchive.matchCount) return;
          networkActivityArchive.visibleCount += 100;
          applyNetworkActivityFilters();
        }, { passive: true });
        content.insertBefore(controls, content.firstChild);
      }
      var modeSelect = controls.querySelector('[data-streamliner-network-activity-storage]');
      var storageMode = CONFIG.networkActivityStorageMode === 'filtered' ? 'filtered' : 'all';
      modeSelect.value = storageMode;
      var storageNote = controls.querySelector('[data-streamliner-network-activity-storage-note]');
      storageNote.textContent = storageMode === 'all' ?
        '⚠ All events are kept; busy servers can use substantial browser memory.' :
        'Only matching events are kept; changing filters discards unmatched history.';
      storageNote.style.color = storageMode === 'all' ? '#a35400' : '';
      var criteria = networkActivityFilterCriteria(controls);
      if (storageMode === 'filtered') pruneNetworkActivityArchive(criteria);
      captureNetworkActivityRows(rows, playerIndex, typeIndex, timeIndex, messageIndex,
        storageMode, criteria);
      var selectBox = controls.querySelector('[data-streamliner-network-activity-type]');
      var currentType = selectBox.value;
      var types = {};
      networkActivityArchive.entries.forEach(function (entry) {
        if (entry.type) types[entry.type] = true;
      });
      rows.forEach(function (row) {
        var cell = row.children[typeIndex];
        if (cell) types[cell.textContent.trim()] = true;
      });
      if (currentType) types[currentType] = true;
      var values = Object.keys(types).sort();
      var signature = values.join('\u0000');
      if (selectBox.getAttribute('data-options') !== signature) {
        selectBox.textContent = '';
        var all = document.createElement('option');
        all.value = '';
        all.textContent = 'All';
        selectBox.appendChild(all);
        values.forEach(function (value) {
          var option = document.createElement('option');
          option.value = value;
          option.textContent = value;
          selectBox.appendChild(option);
        });
        selectBox.value = values.indexOf(currentType) !== -1 ? currentType : '';
        selectBox.setAttribute('data-options', signature);
      }
      filterNetworkActivity(controls, list, header, rows);
    }
    watchNetworkActivity(CONFIG.networkActivityFilters ? activityModal : null);
  }

  function networkActivityRows(list) {
    return Array.prototype.filter.call(list.children, function (item) {
      return item.matches('li.columns:not(.header)');
    });
  }

  function networkActivityEventTime(label) {
    if (/^just now$/i.test(label)) return Date.now();
    if (!/\bago\b/i.test(label)) return null;
    var units = { second: 1000, minute: 60000, hour: 3600000, day: 86400000 };
    var age = 0;
    label.replace(/(\d+|one|a|an)\s+(seconds?|minutes?|hours?|days?)/gi, function (_, amount, unit) {
      age += (isNaN(Number(amount)) ? 1 : Number(amount)) * units[unit.toLowerCase().replace(/s$/, '')];
    });
    return age ? Date.now() - age : null;
  }

  function captureNetworkActivityRows(rows, playerIndex, typeIndex, timeIndex, messageIndex,
                                      storageMode, criteria) {
    for (var i = rows.length - 1; i >= 0; i--) {
      var row = rows[i];
      var playerText = row.children[playerIndex] ? row.children[playerIndex].textContent.trim() : '';
      var type = row.children[typeIndex] ? row.children[typeIndex].textContent.trim() : '';
      if (storageMode === 'filtered' &&
          (!criteria.filtering || !networkActivityMatches(playerText.toLowerCase(), type, criteria))) {
        continue;
      }
      var id = row.getAttribute('data-id') || row.id || row.textContent.trim();
      var entry = networkActivityArchive.byId[id];
      if (!entry) {
        entry = { id: id };
        networkActivityArchive.byId[id] = entry;
        networkActivityArchive.entries.unshift(entry);
        entry.order = ++networkActivityArchive.sequence;
        entry.capturedAt = Date.now();
        entry.timeIndex = timeIndex;
        entry.eventTime = timeIndex < 0 || !row.children[timeIndex] ? null :
          networkActivityEventTime(row.children[timeIndex].textContent.trim());
        entry.html = row.outerHTML;
        entry.playerText = playerText;
        entry.player = entry.playerText.toLowerCase();
        entry.type = type;
        entry.timeText = timeIndex < 0 || !row.children[timeIndex] ? '' :
          row.children[timeIndex].textContent.trim();
        entry.message = messageIndex < 0 || !row.children[messageIndex] ? '' :
          row.children[messageIndex].textContent.trim();
      }
    }
  }

  function ensureNetworkActivityVisibilityStyle() {
    if (document.querySelector('style[data-streamliner-network-activity-visibility]')) return;
    var style = document.createElement('style');
    style.setAttribute('data-cm-helper', 'true');
    style.setAttribute('data-streamliner-network-activity-visibility', 'true');
    // The search control itself keeps Scala's list hidden even if Scala
    // replaces its subtree before our MutationObserver can render again.
    style.textContent = '.modal[data-streamliner-network-activity-filtering] .networkActivity,' +
      '.modal:has([data-streamliner-network-activity-filters] input:not(:placeholder-shown)) ' +
      '.networkActivity,' +
      '.modal:has([data-streamliner-network-activity-type] option:checked:not([value=""])) ' +
      '.networkActivity' +
      '{display:none!important;}';
    document.head.appendChild(style);
  }

  function networkActivityFilterCriteria(controls) {
    var terms = controls.querySelector('input').value.toLowerCase().split(/[;,\n]+/).map(function (term) {
      return term.trim();
    }).filter(Boolean);
    var selectedType = controls.querySelector('[data-streamliner-network-activity-type]').value;
    return {
      filtering: terms.length > 0 || !!selectedType,
      terms: terms,
      selectedType: selectedType
    };
  }

  function networkActivityMatches(player, type, criteria) {
    return (!criteria.terms.length || criteria.terms.some(function (term) {
      return player.indexOf(term) !== -1;
    })) && (!criteria.selectedType || type === criteria.selectedType);
  }

  function pruneNetworkActivityArchive(criteria) {
    var archive = networkActivityArchive;
    var kept = archive.entries.filter(function (entry) {
      return criteria.filtering && networkActivityMatches(entry.player, entry.type, criteria);
    });
    if (kept.length === archive.entries.length) return;
    archive.entries = kept;
    archive.byId = Object.create(null);
    kept.forEach(function (entry) { archive.byId[entry.id] = entry; });
  }

  function matchingNetworkActivityEntries(controls) {
    var criteria = networkActivityFilterCriteria(controls);
    return {
      filtering: criteria.filtering,
      entries: networkActivityArchive.entries.filter(function (entry) {
        return networkActivityMatches(entry.player, entry.type, criteria);
      }).sort(function (a, b) {
        var aTime = a.eventTime == null ? a.capturedAt : a.eventTime;
        var bTime = b.eventTime == null ? b.capturedAt : b.eventTime;
        return bTime - aTime || b.order - a.order;
      })
    };
  }

  function exportNetworkActivity(controls) {
    if (!networkActivityArchive) return;
    var entries = matchingNetworkActivityEntries(controls).entries;
    if (!entries.length) return;
    function csvCell(value) {
      var cell = String(value == null ? '' : value);
      // Player names and messages come from Scala and may contain spreadsheet formulas.
      if (/^\s*[=+\-@]/.test(cell)) cell = "'" + cell;
      return '"' + cell.replace(/"/g, '""') + '"';
    }
    var lines = [['Message Type', 'Player', 'Time', 'Message'].map(csvCell).join(',')];
    entries.forEach(function (entry) {
      var time = entry.eventTime ? new Date(entry.eventTime).toLocaleString() : entry.timeText;
      lines.push([entry.type, entry.playerText, time, entry.message].map(csvCell).join(','));
    });
    var csv = '\ufeff' + lines.join('\r\n') + '\r\n';
    var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    var link = document.createElement('a');
    link.href = url;
    link.download = 'streamliner-network-activity-' +
      new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '') + '.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    nativeSetTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function filterNetworkActivity(controls, list, header, rows) {
    var selection = matchingNetworkActivityEntries(controls);
    var matches = selection.entries;
    var filtering = selection.filtering;
    networkActivityArchive.matchCount = matches.length;
    networkActivityArchive.filtering = filtering;
    controls.querySelector('[data-streamliner-network-activity-export]').disabled = !matches.length;
    var modal = controls.closest('.modal');
    var content = controls.parentNode;
    var archiveView = content.querySelector('[data-streamliner-network-activity-archive]');
    // Keep our result list outside Scala's networkActivity subtree; Scala
    // rebuilds that subtree whenever new activity arrives.
    if (archiveView && archiveView.parentNode !== content) {
      content.insertBefore(archiveView, controls.nextSibling);
    }
    if (!filtering) {
      modal.removeAttribute('data-streamliner-network-activity-filtering');
      list.style.display = '';
      if (archiveView) archiveView.style.display = 'none';
      controls.querySelector('[data-streamliner-network-activity-count]').textContent =
        rows.length + ' current · ' +
        networkActivityArchive.entries.length +
        (CONFIG.networkActivityStorageMode === 'filtered' ? ' saved for active filter' : ' saved since opening');
      return;
    }
    ensureNetworkActivityVisibilityStyle();
    modal.setAttribute('data-streamliner-network-activity-filtering', 'true');
    if (!archiveView) {
      archiveView = document.createElement('div');
      archiveView.setAttribute('data-cm-helper', 'true');
      archiveView.setAttribute('data-streamliner-network-activity-archive', 'true');
      content.insertBefore(archiveView, controls.nextSibling);
    }
    var visibleEntries = matches.slice(0, networkActivityArchive.visibleCount);
    var signature = visibleEntries.map(function (entry) { return entry.id; }).join('\u0000');
    if (networkActivityArchive.rendered !== signature || !archiveView.firstChild) {
      var previousScrollTop = content.scrollTop;
      var resultList = list.cloneNode(false);
      resultList.removeAttribute('style');
      resultList.setAttribute('data-streamliner-network-activity-results', 'true');
      resultList.appendChild(header.cloneNode(true));
      visibleEntries.forEach(function (entry) {
        var holder = document.createElement('div');
        holder.innerHTML = entry.html;
        var copy = holder.firstElementChild;
        if (copy) {
          copy.style.display = '';
          if (entry.eventTime && copy.children[entry.timeIndex]) {
            copy.children[entry.timeIndex].textContent = new Date(entry.eventTime).toLocaleString();
          }
          resultList.appendChild(copy);
        }
      });
      archiveView.replaceChildren(resultList);
      content.scrollTop = previousScrollTop;
      networkActivityArchive.rendered = signature;
    }
    list.style.display = 'none';
    archiveView.style.display = '';
    controls.querySelector('[data-streamliner-network-activity-count]').textContent =
      'Showing ' + visibleEntries.length +
      ' of ' + matches.length + ' matching · ' +
      networkActivityArchive.entries.length +
      (CONFIG.networkActivityStorageMode === 'filtered' ? ' saved for active filter' : ' saved since opening');
  }

  // User Activity's objectReference is the only item detail in the list
  // response. Make the names it does return easier to scan, and say plainly
  // when Scala returned a count or omitted part of a list.
  function applyExtendedUserActivity() {
    var rows = document.querySelectorAll('li.columns.item[data-id]');
    Array.prototype.forEach.call(rows, function (row) {
      var details = row.querySelector('.userActivityDetails ul');
      if (!details) return;
      var existing = details.querySelector('[data-streamliner-extended-useractivity-item]');
      if (!CONFIG.extendedUserActivity) {
        if (existing) existing.remove();
        return;
      }
      var activityRow = null;
      Array.prototype.some.call(details.children, function (item) {
        var label = item.querySelector('label');
        if (label && label.textContent.trim().replace(/\s*:\s*$/, '').toLowerCase() === 'activity') {
          activityRow = item;
          return true;
        }
        return false;
      });
      if (!activityRow) {
        if (existing) existing.remove();
        return;
      }
      var activityLabel = activityRow.querySelector('label');
      var reference = activityRow.textContent.replace(activityLabel.textContent, '').trim();
      var itemText = '';
      var named = reference.match(/^([a-z][a-z0-9 _-]*)\s+'([^']+)'$/i);
      var list = reference.match(/^(\d+)\s+items?:\s*([\s\S]*)$/i);
      var countOnly = reference.match(/^(\d+)\s+([a-z][a-z -]*)$/i);
      if (named) {
        itemText = named[1] + ': ' + named[2];
      } else if (list) {
        var total = list[1];
        var names = list[2].trim();
        var omittedMatch = names.match(/\.\.\.\s*\(\+\s*(\d+)\s+more\)$/i);
        var omitted = omittedMatch ? omittedMatch[1] : '';
        var shortened = !!omittedMatch || /[.…]{2,}\s*$/.test(names);
        if (omittedMatch) names = names.slice(0, omittedMatch.index).trim();
        names = names.replace(/[.…]+\s*$/, '').trim();
        itemText = total + (total === '1' ? ' item' : ' items');
        if (names) itemText += ': ' + names;
        if (omitted) itemText += ' (' + omitted + ' more not in response)';
        else if (shortened) itemText += ' (list shortened in response)';
      } else if (countOnly) {
        itemText = countOnly[1] + ' ' + countOnly[2] + '; item names were not returned';
      }
      if (!itemText) {
        if (existing) existing.remove();
        return;
      }
      var itemLabel = (list && list[1] !== '1') || (countOnly && countOnly[1] !== '1') ? 'Items' : 'Item';
      if (!existing) {
        existing = document.createElement('li');
        existing.setAttribute('data-cm-helper', 'true');
        existing.setAttribute('data-streamliner-extended-useractivity-item', 'true');
        details.appendChild(existing);
      }
      var labelNode = existing.querySelector('label');
      if (!labelNode) {
        labelNode = document.createElement('label');
        existing.appendChild(labelNode);
      }
      labelNode.textContent = itemLabel + ' :';
      var valueNode = existing.querySelector('[data-streamliner-extended-useractivity-value]');
      if (!valueNode) {
        valueNode = document.createElement('span');
        valueNode.setAttribute('data-cm-helper', 'true');
        valueNode.setAttribute('data-streamliner-extended-useractivity-value', 'true');
        existing.appendChild(valueNode);
      }
      var valueText = ' ' + itemText;
      if (valueNode.textContent !== valueText) valueNode.textContent = valueText;
    });
  }

  function applyPlayerMetadata() {
    if (!playerListVisible()) {
      if (playerAll.mode) stopPlayerAllMode();
      applyRustDeskLinks();
      return;
    }
    if (playerAll.mode && playerAll.queryKey !== playerAllQuery().key) stopPlayerAllMode();
    applyRustDeskLinks();
    if (!CONFIG.playerMetadataColumnsEnabled) {
      renderPlayerMetadataList();
      return;
    }
    var pageKey = playerMetadataRows().map(function (row) {
      return row.getAttribute('data-id');
    }).join(',');
    if (pageKey !== playerMetadataPageKey) {
      playerMetadataPageKey = pageKey;
      if (playerMetadataRefreshing) {
        playerMetadataFetchGeneration++;
        playerMetadataRefreshing = false;
      }
      playerMetadataProgress = '';
      playerMetadataRevision++;
    }
    if (playerMetadataColumns.length && !playerMetadataDefinitions) loadPlayerMetadataDefinitions();
    renderPlayerMetadataList();
    var titles = document.querySelectorAll('.modal .header h4');
    var viewSettingsOpen = Array.prototype.some.call(titles, function (title) {
      return title.textContent.trim() === 'View Settings';
    });
    if (viewSettingsOpen) {
      loadPlayerMetadataDefinitions();
      renderPlayerMetadataSettings();
    }
  }

  // XMLHttpRequest rather than fetch, to stay with the rest of the file.
  // Nothing else here uses a Promise.
  function usageGet(path, done) {
    var base = usageApiBase();
    if (!base) { done(null); return; }
    var xhr = new XMLHttpRequest();
    // Called at most once, whichever of the handlers below gets there first.
    var finished = false;
    function finish(data) {
      if (finished) return;
      finished = true;
      done(data);
    }
    try { xhr.open('GET', base + path, true); } catch (e) { finish(null); return; }
    // A request that never answers must not hold a concurrency slot, or the
    // bypass's one in-flight flag, for the rest of the session.
    xhr.timeout = USAGE_TIMEOUT_MS;
    xhr.ontimeout = function () { finish(null); };
    xhr.onerror = function () { finish(null); };
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (xhr.status < 200 || xhr.status >= 300) { finish(null); return; }
      var data = null;
      try { data = JSON.parse(xhr.responseText); } catch (e) { /* not json */ }
      finish(data);
    };
    try { xhr.send(); } catch (e) { finish(null); }
  }

  // The default page size is 10, so the limit is not optional.
  function usageInusePath() {
    return 'templates/inuse?offset=0&limit=5000&fields=id';
  }

  // limit=1, never 0: limit=0 means unlimited here and returns every row.
  // Only resultCount is wanted, so ask for the smallest page and one field.
  function usageCountPath(id) {
    var filters = JSON.stringify({ templates: { values: [String(id)] }, workgroups: null });
    return 'media/search?offset=0&limit=1&search=&sort=&count=0'
      + '&filters=' + encodeURIComponent(filters)
      + '&facets=&listOnly=true&fields=id';
  }

  // Modelled on Content Manager's own media Used link, which is
  //   #playlists/?*filters={"media":{"values":["1780674"]}}
  // One parameter, with the leading * the route parser wants. Dropping the *
  // and passing filters= alone is ignored: you get the whole unfiltered list,
  // with no error anywhere, which looks like a working page.
  function usageMediaHash(id) {
    var filters = JSON.stringify({ templates: { values: [String(id)] } });
    return '#media/?*filters=' + encodeURIComponent(filters);
  }

  // No router to ask, and the hash can carry list state after the route name.
  function onTemplateList() {
    return /^#\/?templates?(?:[\/?]|$)/.test(location.hash);
  }

  function usageConcurrency() {
    var n = parseInt(CONFIG.templateUsageConcurrency, 10);
    return n > 0 ? n : 5;
  }

  function usagePump() {
    while (usageActive < usageConcurrency() && usageQueue.length) {
      (function (id, gen) {
        usageActive++;
        usageGet(usageCountPath(id), function (data) {
          // Generation first. Teardown has already zeroed the counter, so
          // decrementing here would drive it negative and let the next run
          // exceed the concurrency cap.
          if (gen !== usageGeneration) return;
          usageActive--;
          if (data && typeof data.resultCount === 'number') {
            usageCounts[id] = data.resultCount;
            usagePaint(id);
          } else {
            // Not recorded as 0: the inuse call said this template has
            // messages, so drawing nothing would be wrong. Forgotten instead,
            // so the next sweep asks again, up to a cap so a server that is
            // down is not asked forever.
            usageFailures[id] = (usageFailures[id] || 0) + 1;
            if (usageFailures[id] > USAGE_RETRIES) usageCounts[id] = 0;
            else delete usageCounts[id];
          }
          usagePump();
        });
      }(usageQueue.shift(), usageGeneration));
    }
  }

  function withUsageInuse(done) {
    if (usageInuse && Date.now() - usageInuseAt < USAGE_TTL_MS) { done(usageInuse); return; }
    if (usageInuseWaiters) { usageInuseWaiters.push(done); return; }
    usageInuseWaiters = [done];
    var gen = usageGeneration;
    usageGet(usageInusePath(), function (data) {
      var waiters = usageInuseWaiters;
      usageInuseWaiters = null;
      if (gen !== usageGeneration) return;
      var map = null;
      if (data && data.list) {
        map = {};
        for (var i = 0; i < data.list.length; i++) map[String(data.list[i].id)] = true;
        usageInuse = map;
        usageInuseAt = Date.now();
      }
      // A null map means the call failed. Every row then falls through to its
      // own count request, which is slower but still right.
      for (var k = 0; k < waiters.length; k++) waiters[k](map);
    });
  }

  // Content Manager's markup, class for class, so the app's own stylesheet
  // draws it and the line matches the media list on every version.
  function usageLine(id, count) {
    var li = document.createElement('li');
    li.className = 'usage';
    // Without data-cm-helper the global observer reads this as an app change
    // and sweeps forever.
    li.setAttribute('data-cm-helper', 'true');
    li.setAttribute(USAGE_MARK, String(id));

    // With the bypass on there is no dialog to open, so the line says what the
    // dialog would have said and links where it would have linked.
    var clauses = CONFIG.bypassUsageDialog
      ? usageClauses(TEMPLATE_KIND, { messagesCount: count }, id) : null;

    var label = document.createElement('label');
    label.textContent = clauses ? bypassLabel() : usedLabel();
    li.appendChild(label);

    if (clauses) {
      for (var c = 0; c < clauses.length; c++) {
        if (c) li.appendChild(document.createTextNode(', '));
        appendClause(li, clauses[c]);
      }
      return li;
    }

    var a = document.createElement('a');
    a.className = 'usageCountValue';
    // The app uses a bare href="usage" and handles the click itself. Kept for
    // the styling that hangs off it; the click is ours.
    a.setAttribute('href', 'usage');
    // The media list's own pair, so the line reads as the app's does.
    a.textContent = appCount(count, 'media.list.usageCount.place', 'media.list.usageCount.places',
      '{0} time', '{0} times').replace(/ /g, '\u00a0');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      // The row behind the link has its own click handler. Without this the
      // count both opens the dialog and selects the template, which puts a
      // selectedIds in the URL and arms the Delete button.
      e.stopPropagation();
      openUsageDialog(id, count);
    });
    li.appendChild(a);
    return li;
  }

  function usagePaint(id) {
    var count = usageCounts[id];
    if (count === null || count === undefined) return;
    // Zero draws nothing at all, the same as a media row with no usage.
    if (!count) return;
    var rows = document.querySelectorAll(USAGE_ROWS);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].getAttribute('data-id') !== String(id)) continue;
      if (rows[i].querySelector('[' + USAGE_MARK + ']')) continue;
      var list = rows[i].querySelector(USAGE_LIST);
      if (list) list.appendChild(usageLine(id, count));
    }
  }

  function applyTemplateUsage() {
    if (!CONFIG.templateUsage) return;
    if (!onTemplateList()) return;
    var rows = document.querySelectorAll(USAGE_ROWS);
    if (!rows.length) return;

    var pending = [];
    for (var i = 0; i < rows.length; i++) {
      var id = rows[i].getAttribute('data-id');
      if (!id) continue;
      if (rows[i].querySelector('[' + USAGE_MARK + ']')) continue;
      // Known already. Re-render after a sort or a page turn costs no request.
      if (Object.prototype.hasOwnProperty.call(usageCounts, id)) { usagePaint(id); continue; }
      pending.push(id);
    }
    if (!pending.length) return;

    withUsageInuse(function (inuse) {
      for (var k = 0; k < pending.length; k++) {
        var id = pending[k];
        if (Object.prototype.hasOwnProperty.call(usageCounts, id)) continue;
        if (inuse && !inuse[id]) {
          // Not in use, so there is nothing to ask and nothing to draw.
          // Recorded so the row is not queued again on the next sweep.
          usageCounts[id] = 0;
          continue;
        }
        usageCounts[id] = null;
        usageQueue.push(id);
      }
      usagePump();
    });
  }

  function closeUsageDialog() {
    if (usageDialog && usageDialog.parentNode) usageDialog.parentNode.removeChild(usageDialog);
    usageDialog = null;
    if (document.body) document.body.classList.remove('scrollKiller');
    document.removeEventListener('keydown', onUsageDialogKey, true);
  }

  function onUsageDialogKey(e) {
    if (e.key === 'Escape' || e.keyCode === 27) closeUsageDialog();
  }

  function usageEl(tag, cls) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    return el;
  }

  // Rebuilt rather than borrowed. There is no templates/usage endpoint to call
  // and no app entry point to reach, so this copies the media dialog exactly:
  // same tags, same classes, and the same inline styles the app writes.
  //
  // The inline styles are not decoration. The stylesheet leaves .modal and
  // .screen at display:none, and the app reveals and positions them by hand, so
  // a dialog built without them lands in the DOM and never appears. That is how
  // the first version of this failed.
  function openUsageDialog(id, count) {
    closeUsageDialog();

    var root = usageEl('div', 'usage');
    root.setAttribute('data-cm-helper', 'true');
    var container = usageEl('div', 'modalContainer');
    root.appendChild(container);

    // The backdrop covers the whole document, not just the viewport.
    var screen = usageEl('div', 'screen');
    var doc = document.documentElement;
    screen.style.width = doc.scrollWidth + 'px';
    screen.style.height = doc.scrollHeight + 'px';
    screen.style.display = 'block';
    screen.addEventListener('click', closeUsageDialog);
    container.appendChild(screen);

    var modal = usageEl('div', 'modal');
    // The app sizes this as the viewport less a margin. On a 1280 wide window
    // it writes 1200px, which is where the 80 comes from.
    var width = Math.max(320, window.innerWidth - 80);
    modal.style.width = width + 'px';
    modal.style.display = 'block';
    container.appendChild(modal);

    var header = usageEl('div', 'header');
    var h4 = document.createElement('h4');
    h4.textContent = appText('usage.title', 'Usage');
    header.appendChild(h4);
    var close = usageEl('a', 'close');
    close.setAttribute('href', '#');
    close.textContent = appText('modal.close', '[ x ]');
    close.addEventListener('click', function (e) { e.preventDefault(); closeUsageDialog(); });
    header.appendChild(close);
    modal.appendChild(header);

    // Empty placeholders the app's own dialog carries. 13.50 adds warning and
    // the older two do not, and an empty div costs nothing on either.
    modal.appendChild(usageEl('div', 'error'));
    modal.appendChild(usageEl('div', 'info'));
    modal.appendChild(usageEl('div', 'warning'));

    var content = usageEl('section', 'content');
    content.style.overflow = 'auto';
    var inner = usageEl('div', null);
    var p = document.createElement('p');
    p.textContent = appText('deleteTitleSingular', 'This item is in use in the following:');
    inner.appendChild(p);
    var ul = document.createElement('ul');
    var li = document.createElement('li');
    var link = document.createElement('a');
    link.setAttribute('href', usageMediaHash(id));
    link.textContent = appCount(count, 'usage.message', 'usage.messages', '{0} Message', '{0} Messages');
    link.addEventListener('click', closeUsageDialog);
    li.appendChild(link);
    ul.appendChild(li);
    inner.appendChild(ul);
    content.appendChild(inner);
    modal.appendChild(content);

    var footer = document.createElement('footer');
    var actions = usageEl('div', 'actions');
    // The app also carries an a.cancel here and hides it. Leaving it out is the
    // same thing on screen, without depending on whatever does the hiding.
    var ok = usageEl('button', 'button-primary save');
    ok.textContent = appText('ok', 'OK');
    ok.addEventListener('click', function (e) { e.preventDefault(); closeUsageDialog(); });
    actions.appendChild(ok);
    footer.appendChild(actions);
    modal.appendChild(footer);

    document.body.appendChild(root);
    // Both measured, never assumed, and only once it is in the document and
    // displayed. The width set above is a request the stylesheet can overrule:
    // 13.50 caps it, so centring on the number we asked for rather than the
    // number we got left the dialog sitting against the left edge.
    modal.style.left = (window.pageXOffset +
      Math.max(0, (window.innerWidth - modal.offsetWidth) / 2)) + 'px';
    modal.style.top = (window.pageYOffset +
      Math.max(0, (window.innerHeight - modal.offsetHeight) / 2)) + 'px';
    document.body.classList.add('scrollKiller');
    document.addEventListener('keydown', onUsageDialogKey, true);
    usageDialog = root;
  }

  // Just the injected lines. The counts behind them survive, so a redraw after
  // a settings change costs nothing.
  function dropUsageLines() {
    var marks = document.querySelectorAll('[' + USAGE_MARK + ']');
    for (var i = 0; i < marks.length; i++) {
      if (marks[i].parentNode) marks[i].parentNode.removeChild(marks[i]);
    }
  }

  function removeTemplateUsage() {
    closeUsageDialog();
    dropUsageLines();
    // Replies already on the wire must not land in the cleared caches.
    usageGeneration++;
    usageCounts = {};
    usageFailures = {};
    usageInuse = null;
    usageInuseAt = 0;
    usageInuseWaiters = null;
    usageQueue.length = 0;
    usageActive = 0;
  }

  // --------------------------------------------- bypass the usage dialog

  // Content Manager's "Used: 4 times" opens a dialog that does nothing but name
  // the object types the item appears in, each one a link onward. It is a step
  // with nothing in it, because those counts are already in the list payload
  // before anyone clicks. This spells them out in the row instead:
  //
  //   Used: 3 messages
  //   Used: 2 playlists, 3 channels, 1 message
  //
  // Each clause links where the dialog's own entry pointed, so the dialog is
  // never needed. The counts cost no extra round trip per row: one batched call
  // covers a whole page, the same call Content Manager already makes for itself.
  // The names after each clause do cost one request per clause, which is why
  // usageNameCount can turn them off:
  //
  //   Used By: 12 Playlists (A, B, ... J, and 2 more), 1 Message (Welcome)

  // The label changes with the feature, because the line stops meaning the same
  // thing. "Used: 3 times" is a tally. "Used By: 3 Messages" names what is using
  // it. Every list gets the same label, including the channel list, whose own
  // "Used in:" reads correctly but would be the odd one out. The app has no
  // words for "Used By:", so outside English it keeps the app's own "Used:".
  function bypassLabel() {
    return appIsEnglish() ? 'Used By:' : usedLabel();
  }

  function usedLabel() {
    return appText('media.list.label.usage', 'Used:');
  }

  var BYPASS_MARK = 'data-streamliner-bypass';
  var BYPASS_HID = 'data-streamliner-hid';

  function usageHash(route, filters) {
    // One parameter, with the leading * the route parser wants. Passing filters=
    // without it is ignored, and the page renders the whole unfiltered list with
    // no error anywhere, which looks like it worked.
    return route + '?*filters=' + encodeURIComponent(JSON.stringify(filters));
  }

  // Every route and key below was read off Content Manager's own dialog, one
  // relationship at a time, because there is no pattern to infer them from. The
  // naming disagrees with itself three ways: sub-playlist is "playlist" singular
  // while channel is "playlists" plural, the channel route is "#channel/" though
  // the list is "#channels", and media-to-messages carries a type discriminator
  // that nothing else needs.
  //
  // Order here is the order the clauses read in: channel, then playlist, then
  // message. Content Manager's own dialog lists them message, playlist, channel,
  // so this is deliberately not a copy of it.
  //
  // Type names are title-cased because that is how the app writes them, both in
  // the dialog and in the channel list's own "Used in: 1 Player".
  //
  // A category's list is the route and filters its clause links to. The names
  // come from the same filters on the list's own search endpoint, and each one
  // links to that item's own page at item + id.
  var PLAYLIST_LIST = { route: '#playlists/', endpoint: 'playlists/search', item: '#playlists/' };
  var MESSAGE_LIST = { route: '#media/', endpoint: 'media/search', item: '#message/' };
  // 12.00 added channels/search. 11.x lists channels at channels, which takes
  // the same parameters and calls its total count rather than resultCount.
  var CHANNEL_LIST = {
    route: '#channel/', endpoint: 'channels/search', endpoint11: 'channels', item: '#channel/'
  };
  var PLAYER_LIST = { route: '#player/', endpoint: 'players/search', item: '#player/' };

  function usageList(list, filters) {
    return {
      route: list.route, endpoint: list.endpoint, endpoint11: list.endpoint11,
      item: list.item, filters: filters
    };
  }

  var USAGE_KINDS = [
    {
      name: 'template',
      match: /^#\/?templates?(?:[\/?]|$)/,
      // No list call: the template usage feature has already fetched these.
      cats: [
        { count: 'messagesCount', noun: 'message',
          list: usageList(MESSAGE_LIST, function (id) {
            return { templates: { values: [String(id)] } };
          }) }
      ]
    },
    {
      name: 'media',
      match: /^#\/?media(?:[\/?]|$)/,
      endpoint: 'media/search',
      // Request names differ from response names here: usingMessagesCount comes
      // back as messagesCount. On the playlist search below they agree.
      fields: 'id,usingMessagesCount,usingPlaylistsCount',
      cats: [
        { count: 'playlistsCount', noun: 'playlist',
          list: usageList(PLAYLIST_LIST, function (id) {
            return { media: { values: [String(id)] } };
          }) },
        { count: 'messagesCount', noun: 'message',
          list: usageList(MESSAGE_LIST, function (id) {
            return { type: { values: ['MESSAGE'] }, media: { values: [String(id)] } };
          }) }
      ]
      // usingTemplatesCount exists on this search and is always 0. Content
      // Manager has no media-used-by-template relationship, so there is no
      // category for it here.
    },
    {
      name: 'playlist',
      match: /^#\/?playlists(?:[\/?]|$)/,
      endpoint: 'playlists/search',
      fields: 'id,channelsCount,asSubPlaylistsCount,messagesCount',
      cats: [
        { count: 'channelsCount', noun: 'channel',
          list: usageList(CHANNEL_LIST, function (id) {
            return { playlists: { values: [String(id)] } };
          }) },
        { count: 'asSubPlaylistsCount', noun: 'playlist',
          list: usageList(PLAYLIST_LIST, function (id) {
            return { playlist: { values: [String(id)] } };
          }) },
        // Read off the dialog like the rest, once a playlist existed with a
        // message using it. Note what is absent: media-to-messages needs a
        // type discriminator and this does not, presumably because only a
        // message can hold a playlist, so there is nothing else to exclude.
        { count: 'messagesCount', noun: 'message',
          list: usageList(MESSAGE_LIST, function (id) {
            return { playlists: { values: [String(id)] } };
          }) }
      ]
    }
  ];

  // The channel list is the odd one. It writes the count and the type straight
  // into the line as "Used in: 1 Player" rather than "3 times", so there is
  // nothing to fetch and nothing to reword: the text is copied as the app wrote
  // it and only the destination changes.
  //
  // Worth knowing that this is an improvement rather than a shortcut. The app's
  // own dialog links to a bare "#player" with no filter at all, so it names one
  // player and then hands you all of them. This links to that player.
  USAGE_KINDS.push({
    name: 'channel',
    match: /^#\/?channels?(?:[\/?]|$)/,
    copyText: true,
    list: usageList(PLAYER_LIST, function (id) {
      return { channels: { values: [String(id)] } };
    })
  });

  var TEMPLATE_KIND = USAGE_KINDS[0];

  // Hover cannot be copied the way the resting look is: getComputedStyle only
  // reports the state an element is actually in, and Content Manager's own
  // sheets cannot be read from script because they arrive by @import from
  // another origin, so cssRules throws. So the rule is written out here.
  //
  // !important because the resting text-decoration is copied inline off the
  // app's anchor, and an inline value beats a plain rule.
  var BYPASS_CSS = '.streamliner-usage-link:hover { text-decoration: underline !important; }';

  var bypassEl = null;

  function applyBypassCss() {
    // isConnected, not merely "we made one": a sheet taken out of the document
    // still answers to the variable, and hover would be dead for the session.
    if (bypassEl && bypassEl.isConnected) return;
    if (!(document.head || document.documentElement)) return;
    bypassEl = makeStyle('cm-helper-bypass');
    bypassEl.textContent = BYPASS_CSS;
  }

  // Keyed by the row element, not by id. The app fetches fresh counts every
  // time it renders a list, and a count cached by id for the whole session was
  // stale as soon as the user changed anything: a media item put into a
  // playlist an hour into the session kept the app's own "1 time" while its
  // neighbours had clauses. A re-rendered row is a new element and is counted
  // again. A row the app keeps also keeps its counts. Ids are not known to be
  // distinct across object types, and a late reply is filed under the very
  // rows it was requested for, so a media row can never answer for a playlist
  // row whatever list is showing by then.
  var bypassCounts = new WeakMap();
  var bypassPending = false;
  var bypassGeneration = 0;

  function usageKind() {
    if (!CONFIG.bypassUsageDialog) return null;
    for (var i = 0; i < USAGE_KINDS.length; i++) {
      if (USAGE_KINDS[i].match.test(location.hash)) return USAGE_KINDS[i];
    }
    return null;
  }

  // The clauses for one row, or null when any non-zero category has no link.
  // A clause that reads as a link and goes nowhere is worse than the dialog this
  // replaces, so an unmappable row is left alone and keeps its dialog.
  function usageClauses(kind, counts, id) {
    var out = [];
    for (var i = 0; i < kind.cats.length; i++) {
      var cat = kind.cats[i];
      var n = counts[cat.count];
      if (!n) continue;
      if (!cat.list) return null;
      // Worded by the app's usage.message and usage.messages keys and their
      // siblings, which is what the app's own usage dialog says.
      var noun = cat.noun.charAt(0).toUpperCase() + cat.noun.slice(1);
      var text = appCount(n, 'usage.' + cat.noun, 'usage.' + cat.noun + 's',
        '{0} ' + noun, '{0} ' + noun + 's');
      out.push({
        // Non-breaking space, so a clause never wraps between the number and
        // the thing it counts. "2 playlists, 3 channels, 1 message" is three
        // pairs, and a line break inside one of them reads as a different list.
        // Only the space touching the number: the rest may be several words.
        text: text.replace(new RegExp('(^|\\s)' + n + '(\\s|$)'), function (m, before, after) {
          return (before ? '\u00a0' : '') + n + (after ? '\u00a0' : '');
        }),
        href: usageListHash(cat.list, id),
        names: usageNamesPath(cat.list, id, n),
        item: cat.list.item
      });
    }
    return out.length ? out : null;
  }

  // `model` is Content Manager's own anchor from the same row, when there is
  // one. Its class is deliberately not reused on a row the app owns: the list
  // view rewrites a.usageCountValue by selector whenever it re-renders a row,
  // and a row whose duration is still being calculated is re-rendered on a poll.
  // Our clause text was being replaced with the app's own "20 times" a second
  // or two after it was drawn. So the look is copied off its anchor instead of
  // borrowing the class that carries it.
  //
  // The template list has no app-owned line to collide with, and passes no
  // model, so it keeps the class and gets the styling for free.
  function clauseLink(clause, model) {
    var a = document.createElement('a');
    a.setAttribute('href', clause.href);
    a.textContent = clause.text;
    if (model) {
      a.className = 'streamliner-usage-link';
      var cs = window.getComputedStyle(model);
      a.style.color = cs.color;
      a.style.textDecoration = cs.textDecoration;
      a.style.cursor = cs.cursor === 'auto' ? 'pointer' : cs.cursor;
      a.style.fontWeight = cs.fontWeight;
    } else {
      a.className = 'usageCountValue';
    }
    // The row behind the link has its own click handler. Following a clause
    // should not also select the row and arm the toolbar buttons.
    a.addEventListener('click', function (e) { e.stopPropagation(); });
    return a;
  }

  function usageListHash(list, id) {
    return usageHash(list.route, list.filters(id));
  }

  function usageNameCount() {
    var n = parseInt(CONFIG.usageNameCount, 10);
    return n > 0 ? n : 0;
  }

  // The first names behind a clause, in name order, from the same filtered
  // search its link opens. resultCount comes back whatever the limit, so the
  // one call also says how many were left out. Asks for no more than the count
  // when there is one: limit=0 would mean unlimited. Null when names are off.
  function usageNamesPath(list, id, count) {
    var limit = usageNameCount();
    if (!limit) return null;
    if (count > 0 && count < limit) limit = count;
    var endpoint = list.endpoint11 && appBefore12() ? list.endpoint11 : list.endpoint;
    return endpoint + '?offset=0&limit=' + limit + '&search=&sort=name&count=0' +
      '&filters=' + encodeURIComponent(JSON.stringify(list.filters(id))) +
      '&facets=&listOnly=true&fields=id,name';
  }

  // Keyed by request path, which carries the item, the category and the limit.
  // Each entry is a finished reply with its time, or the slots still waiting
  // for one. Saving any setting redraws every line, and the cache keeps that
  // from asking again. It ages out like the template counts, so names an hour
  // stale are not shown.
  var namesCache = {};
  var namesQueue = [];
  var namesActive = 0;
  var namesPumpQueued = false;

  function requestNames(path, slot, done) {
    var hit = namesCache[path];
    if (hit && hit.waiting) { hit.waiting.push({ slot: slot, done: done }); return; }
    if (hit && Date.now() - hit.at < USAGE_TTL_MS) { done(hit.data); return; }
    namesCache[path] = { waiting: [{ slot: slot, done: done }] };
    namesQueue.push(path);
    // Deferred, because the slot is not in the page yet: the line it sits in
    // is appended after its clauses are built.
    if (!namesPumpQueued) {
      namesPumpQueued = true;
      nativeSetTimeout(namesPump, 0);
    }
  }

  function namesWanted(entry) {
    for (var i = 0; i < entry.waiting.length; i++) {
      if (entry.waiting[i].slot.isConnected) return true;
    }
    return false;
  }

  // Shares the template counts' concurrency setting. A request whose slots
  // have all left the page is dropped unasked, so leaving a list, or switching
  // the feature off, stops its queue rather than draining it.
  function namesPump() {
    namesPumpQueued = false;
    while (namesActive < usageConcurrency() && namesQueue.length) {
      var path = namesQueue.shift();
      var entry = namesCache[path];
      if (!entry || !entry.waiting) continue;
      if (!namesWanted(entry)) { delete namesCache[path]; continue; }
      namesActive++;
      (function (path, waiting) {
        usageGet(path, function (data) {
          namesActive--;
          var ok = data && data.list ? data : null;
          // A failure is not cached, so the next drawing of the line asks again.
          if (ok) namesCache[path] = { at: Date.now(), data: ok };
          else delete namesCache[path];
          for (var i = 0; i < waiting.length; i++) waiting[i].done(ok);
          namesPump();
        });
      }(path, entry.waiting));
    }
  }

  // " (A, B, and 2 more)" after the clause. The app has no words for the
  // remainder, so outside English it reads "+2".
  function fillNames(slot, clause, model, data) {
    if (!data || !data.list || !data.list.length) return;
    slot.appendChild(document.createTextNode(' ('));
    for (var i = 0; i < data.list.length; i++) {
      var item = data.list[i];
      if (i) slot.appendChild(document.createTextNode(', '));
      slot.appendChild(clauseLink({
        text: String(item.name != null ? item.name : item.id),
        href: clause.item + encodeURIComponent(String(item.id))
      }, model));
    }
    var total = typeof data.resultCount === 'number' ? data.resultCount : data.count;
    var more = (typeof total === 'number' ? total : 0) - data.list.length;
    if (more > 0) {
      slot.appendChild(document.createTextNode(
        appIsEnglish() ? ', and ' + more + ' more' : ', +' + more));
    }
    slot.appendChild(document.createTextNode(')'));
  }

  // A clause, and a slot after it that its names fill in when they arrive.
  // The line is drawn at once and grows, rather than waiting on a request per
  // clause before it shows anything.
  function appendClause(parent, clause, model) {
    parent.appendChild(clauseLink(clause, model));
    if (!clause.names) return;
    var slot = document.createElement('span');
    slot.setAttribute('data-cm-helper', 'true');
    parent.appendChild(slot);
    requestNames(clause.names, slot, function (data) {
      fillNames(slot, clause, model, data);
    });
  }

  function bypassPath(kind, ids) {
    // limit is the row count, never 0: 0 means unlimited on these endpoints.
    return kind.endpoint + '?offset=0&limit=' + ids.length +
      '&search=&sort=&count=0&filters=' +
      encodeURIComponent(JSON.stringify({ id: { values: ids, comparator: 'eq' } })) +
      '&facets=&listOnly=true&fields=' + kind.fields;
  }

  // Scoped to the row, and deliberately not to a column. The media and template
  // lists put this in div.column.col3; the playlist list has no col3 at all and
  // puts it in a col2. The row scope is what keeps the filter sidebar's own
  // li.usage out of reach.
  function rowUsageLi(row) {
    return row.querySelector('li.usage');
  }

  // Every anchor in the line, not a.usageCountValue: the channel list's anchor
  // carries no class at all. The line holds a label and the anchor and nothing
  // else, and this runs before our own holder is added, so a bare `a` is safe.
  function ownAnchors(li) {
    return li.querySelectorAll('a');
  }

  function paintClauses(li, clauses, own, labelText) {
    // Read the look off the app's anchor before hiding it, then hide rather
    // than remove, so switching the feature off puts its dialog back without a
    // reload.
    var model = own.length ? own[0] : null;
    var holder = document.createElement('span');
    holder.setAttribute('data-cm-helper', 'true');
    holder.setAttribute(BYPASS_MARK, 'clauses');

    // Our own label rather than an edit of the app's, for the same reason the
    // clauses do not reuse its class: the list view rewrites what it owns when
    // it re-renders a row, and our text would go with it. The app's is hidden
    // by the same mechanism as its anchor, so teardown restores both.
    if (labelText) {
      var labels = li.querySelectorAll('label');
      for (var n = 0; n < labels.length; n++) {
        labels[n].setAttribute(BYPASS_HID, labels[n].style.display || '');
        labels[n].style.display = 'none';
      }
      var lab = document.createElement('label');
      lab.textContent = labelText;
      holder.appendChild(lab);
      holder.appendChild(document.createTextNode(' '));
    }

    for (var k = 0; k < clauses.length; k++) {
      if (k) holder.appendChild(document.createTextNode(', '));
      appendClause(holder, clauses[k], model);
    }
    for (var i = 0; i < own.length; i++) {
      own[i].setAttribute(BYPASS_HID, own[i].style.display || '');
      own[i].style.display = 'none';
    }
    li.appendChild(holder);
    li.setAttribute(BYPASS_MARK, 'done');
  }

  function paintRowClauses(kind, row) {
    var id = row.getAttribute('data-id');
    var counts = bypassCounts.get(row);
    if (!counts) return;
    var li = rowUsageLi(row);
    if (!li || li.getAttribute(BYPASS_MARK)) return;
    var clauses = usageClauses(kind, counts, id);
    if (!clauses) return;
    paintClauses(li, clauses, ownAnchors(li), bypassLabel());
  }

  // The copy-text kinds already count and name correctly, so the app's own
  // wording for the clause is reused verbatim. Only the link and the label
  // change.
  function paintCopiedClause(kind, row) {
    var id = row.getAttribute('data-id');
    if (!id) return;
    var li = rowUsageLi(row);
    if (!li || li.getAttribute(BYPASS_MARK)) return;
    var own = ownAnchors(li);
    if (!own.length) return;
    var text = own[0].textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    // The count is only in the app's text, so the names ask for the full limit.
    paintClauses(li, [{
      text: text,
      href: usageListHash(kind.list, id),
      names: usageNamesPath(kind.list, id, 0),
      item: kind.list.item
    }], own, bypassLabel());
  }

  function applyBypassUsage() {
    var kind = usageKind();
    // The template list is handled where its line is built, not here. Its
    // clauses keep the app's own class, so they get its hover for free.
    if (!kind || (!kind.endpoint && !kind.copyText)) return;
    applyBypassCss();

    // Nothing to fetch: the count and the type are already in the line.
    if (kind.copyText) {
      var owned = document.querySelectorAll(USAGE_ROWS);
      for (var c = 0; c < owned.length; c++) paintCopiedClause(kind, owned[c]);
      return;
    }
    var rows = document.querySelectorAll(USAGE_ROWS);
    if (!rows.length) return;

    var pending = [];
    for (var i = 0; i < rows.length; i++) {
      var id = rows[i].getAttribute('data-id');
      if (!id) continue;
      // No line at all means the item is unused, and there is nothing to say.
      var li = rowUsageLi(rows[i]);
      if (!li || li.getAttribute(BYPASS_MARK)) continue;
      if (bypassCounts.has(rows[i])) {
        paintRowClauses(kind, rows[i]);
        continue;
      }
      pending.push(rows[i]);
    }
    if (!pending.length || bypassPending) return;

    bypassPending = true;
    var gen = bypassGeneration;
    var ids = pending.map(function (row) { return row.getAttribute('data-id'); });
    usageGet(bypassPath(kind, ids), function (data) {
      if (gen !== bypassGeneration) return;
      bypassPending = false;
      var list = (data && data.list) || [];
      var byId = {};
      for (var k = 0; k < list.length; k++) byId[String(list[k].id)] = list[k];
      // Filed under the rows the request was for. A row the call did not
      // answer for is recorded empty, so the next sweep does not queue it
      // again and again.
      for (var m = 0; m < pending.length; m++) {
        bypassCounts.set(pending[m], byId[ids[m]] || {});
      }
      applyBypassUsage();
    });
  }

  function removeBypassUsage() {
    var holders = document.querySelectorAll('[' + BYPASS_MARK + '="clauses"]');
    for (var i = 0; i < holders.length; i++) {
      if (holders[i].parentNode) holders[i].parentNode.removeChild(holders[i]);
    }
    var hidden = document.querySelectorAll('[' + BYPASS_HID + ']');
    for (var k = 0; k < hidden.length; k++) {
      hidden[k].style.display = hidden[k].getAttribute(BYPASS_HID);
      hidden[k].removeAttribute(BYPASS_HID);
    }
    var marked = document.querySelectorAll('[' + BYPASS_MARK + '="done"]');
    for (var m = 0; m < marked.length; m++) marked[m].removeAttribute(BYPASS_MARK);
    if (bypassEl && bypassEl.parentNode) bypassEl.parentNode.removeChild(bypassEl);
    bypassEl = null;
    bypassGeneration++;
    bypassCounts = new WeakMap();
    bypassPending = false;
  }

  // ------------------------------------------------ maintenance file picker

  // The Install File task's picker is module/maintenancejob/fileSelector, the
  // same code on 11.07 and 12.00. It asks the server for ten files at a time
  // sorted by name, and the server sorts case-sensitively, so "agent10.exe"
  // lands after "Touchless.exe". There is no case-insensitive sort to ask for.
  // So the whole list is fetched in one go and sorted here. With one page the
  // app's pager draws nothing, and only the limit selector needs hiding.
  //
  // The hooks are prototype wrappers, reached through the app's own require,
  // or on 13.60 by signature. They go in lazily from the sweep, because the
  // modules only exist once main.js has run, and they read the config on every
  // call so Save applies at once. A module that is missing is left alone.
  var PICKER_MODULE = 'module/maintenancejob/fileSelector';
  var PICKER_SIGNS = ['attachListeners', 'li.header .rowSelector'];
  var UPLOADER_MODULE = 'components/uploader/maintenanceJobUploader';
  var UPLOADER_SIGNS = ['renderModal', 'isValidFileExtension', 'windowsupdates'];
  var SELECT_MODULE = 'components/inlineEdit/select';
  var SELECT_SIGNS = ['buildPopup'];
  var MODAL_MODULE = 'components/modal/modal';
  var MODAL_SIGNS = ['showModal:function', 'positionModal:function', 'scrollKiller'];
  var MAINTENANCE_PAGE = /^#maintenanceJob/i;
  var TALL_CLASS = 'streamliner-tall';
  var PICKER_ALL = 999999;          // what the app itself asks for to mean "all"
  var PICKER_POLL_MS = 1000;
  var PICKER_POLL_CAP_MS = 30000;

  // The warning icon marks every file in use, which is most of them, and the
  // Used: line under the name already says so.
  //
  // The task's Type list is capped at 156px, like every dropdown in the app,
  // and scrolls to show its eleven entries. The cap is lifted for that one list.
  // The list hangs off <body>, so the dialog's own height never mattered.
  var PICKER_CSS = [
    '.fileSelector li.usedCount img[src*="icon_warning"] { display: none !important; }',
    '.fileSelector .limitSelector { display: none !important; }',
    'html body ul.selectPopup.' + TALL_CLASS + ' { max-height: none !important; overflow-y: auto !important; }'
  ].join('\n');

  var pickerEl = null;
  var pickerPatched = false;
  var uploaderPatched = false;
  var selectPatched = false;
  var modalPatched = false;
  var livePicker = null;            // the fileSelector view currently open
  var pickerBatch = [];             // names seen in the upload in progress
  var pickerTarget = null;          // name to select, until the user picks
  var pickerPoll = null;
  var pickerPollUntil = 0;
  var pickerEventsBound = false;

  function pickerOn() {
    return !!CONFIG.maintenanceFilesFixes;
  }

  function appRequire(name) {
    var req = window.require;
    if (typeof req !== 'function' || typeof req.defined !== 'function') return null;
    if (!req.defined(name)) return null;
    try {
      return req(name);
    } catch (e) {
      return null;
    }
  }

  // 13.60 is built with webpack, and require.js knows none of its modules.
  // Pushing onto webpack's chunk array hands back webpack's own require, whose
  // m holds every module's factory. Ids change with each build, so a module is
  // found by text that only its factory contains, and a signature that matches
  // more than one module finds nothing. The factories' text is read once, and
  // each answer is kept.
  var webpackReq = null;
  var webpackSources = null;
  var webpackFound = {};

  function webpackRequire() {
    if (webpackReq) return webpackReq;
    var keys = Object.keys(window);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf('webpackChunk') !== 0) continue;
      var chunks = window[keys[i]];
      if (!chunks || typeof chunks.push !== 'function') continue;
      var got = null;
      try {
        chunks.push([[Symbol('streamliner')], {}, function (r) { got = r; }]);
      } catch (e) { /* not webpack's after all */ }
      if (got && got.m) {
        webpackReq = got;
        return got;
      }
    }
    return null;
  }

  function webpackModule(signs) {
    var key = signs.join('\n');
    if (webpackFound[key]) return webpackFound[key];
    var req = webpackRequire();
    if (!req) return null;
    if (!webpackSources) {
      webpackSources = [];
      for (var id in req.m) {
        if (Object.prototype.hasOwnProperty.call(req.m, id)) webpackSources.push([id, String(req.m[id])]);
      }
    }
    var hit = null;
    for (var i = 0; i < webpackSources.length; i++) {
      var src = webpackSources[i][1];
      var all = true;
      for (var k = 0; k < signs.length && all; k++) all = src.indexOf(signs[k]) !== -1;
      if (!all) continue;
      if (hit !== null) {
        log('several modules match ' + signs.join(', '));
        return null;
      }
      hit = webpackSources[i][0];
    }
    if (hit === null) return null;
    var mod = null;
    try {
      mod = req(hit);
    } catch (e) {
      log('module ' + hit + ' failed to load', e);
      return null;
    }
    if (mod && mod.__esModule && mod['default']) mod = mod['default'];
    if (mod) webpackFound[key] = mod;
    return mod || null;
  }

  // A module by its require.js name, or on 13.60 by its signature. Loading a
  // webpack module runs its factory if the app has not yet, so the lookup
  // waits for the page that uses the module.
  function appModule(name, signs, page) {
    var mod = appRequire(name);
    if (mod) return mod;
    if (!window.App || !page.test(location.hash || '')) return null;
    return webpackModule(signs);
  }

  function byName(a, b) {
    return String(a && a.name).localeCompare(String(b && b.name), undefined,
      { sensitivity: 'base', numeric: true });
  }

  // Every hook goes through these two, so an app version that differs in a
  // way this code cannot see loses the fix and keeps the feature. A missing
  // method is left alone. The original always runs, and the app gets its
  // result. Anything Streamliner's own code throws is caught and logged.
  //
  // wrapBefore's extra may return a replacement argument list. wrapAfter's
  // extra may return a replacement result. Returning nothing changes nothing.
  function wrapBefore(proto, name, extra) {
    var orig = proto && proto[name];
    if (typeof orig !== 'function') return false;
    proto[name] = function () {
      var args = arguments;
      try {
        var changed = extra.apply(this, args);
        if (changed) args = changed;
      } catch (e) {
        log(name + ' hook failed', e);
      }
      return orig.apply(this, args);
    };
    return true;
  }

  function wrapAfter(proto, name, extra) {
    var orig = proto && proto[name];
    if (typeof orig !== 'function') return false;
    proto[name] = function () {
      var out = orig.apply(this, arguments);
      try {
        var changed = extra.call(this, out);
        if (changed !== undefined) out = changed;
      } catch (e) {
        log(name + ' hook failed', e);
      }
      return out;
    };
    return true;
  }

  // The picker's list view, if it has everything the auto-selection uses.
  function pickerList(view) {
    var list = view && view.files && view.files.list;
    if (!list || !list.el || !list.$el || !list.collection) return null;
    if (typeof list.on !== 'function' || typeof list.update !== 'function') return null;
    if (typeof list.collection.find !== 'function') return null;
    return list;
  }

  // Only the picker lists maintenance files, so this touches nothing else. It
  // works on the request, not on the app's MaintenanceFiles collection, so it
  // needs none of the app's modules. The collection hands its own this.data to
  // jQuery as the request's data, so setting the limit there keeps the
  // collection's tally in step. jQuery has already turned that data into the
  // query string, which is rebuilt. The sort happens on the reply's text,
  // before the collection parses it.
  var MAINTENANCE_FILES_URL = /\/api\/rest\/maintenancefiles\/?(\?|$)/;

  function installMaintenanceFilesFilter() {
    var jq = appJqueryWithHook();
    if (!jq || typeof jq.ajaxPrefilter !== 'function' || jq.__streamlinerFilesFilter) return;
    jq.__streamlinerFilesFilter = true;
    jq.ajaxPrefilter(function (options, original) {
      if (!pickerOn() || String(options.type).toUpperCase() !== 'GET') return;
      if (!MAINTENANCE_FILES_URL.test(String(options.url))) return;
      var data = original && original.data;
      if (!data || typeof data !== 'object') return;
      data.limit = PICKER_ALL;
      data.offset = 0;
      options.data = jq.param(data, options.traditional);
      var before = options.dataFilter;
      options.dataFilter = function (text, type) {
        if (before) text = before.call(this, text, type);
        try {
          var body = JSON.parse(text);
          if (body && body.list && typeof body.list.sort === 'function') {
            body.list.sort(byName);
            return JSON.stringify(body);
          }
        } catch (e) { /* not JSON, left as it came */ }
        return text;
      };
    });
  }

  function patchFilePicker() {
    if (pickerPatched) return;
    var Picker = appModule(PICKER_MODULE, PICKER_SIGNS, MAINTENANCE_PAGE);
    if (!Picker || !Picker.prototype) return;
    pickerPatched = true;

    wrapAfter(Picker.prototype, 'attachListeners', function () {
      var view = this;
      var list = pickerList(view);
      if (!list) return;
      livePicker = view;
      pickerTarget = null;
      pickerBatch = [];
      // Every render, not just the first: the app's own refreshes redraw the
      // list and drop the selection with it. The first render that holds the
      // file also ends the fast polling.
      list.on('listRenderComplete', function () {
        if (view === livePicker && selectPickerTarget()) stopPickerPoll();
      });
      // A click by a person ends the auto-selection. Ours are not trusted.
      // Capture phase, because the row's own handler stops propagation.
      list.el.addEventListener('click', function (e) {
        if (e.isTrusted) pickerTarget = null;
      }, true);
    });
    log('file picker patched');
  }

  // Upload opens a "File Upload" dialog whose only job is its Add button,
  // which opens the file chooser. Doing that straight away saves the click.
  // It runs inside the Upload click, so the browser still counts it as the
  // user's gesture. A drop arrives with its files already, and Add More after
  // a first pick stays a manual click.
  function patchUploader() {
    if (uploaderPatched) return;
    var Uploader = appModule(UPLOADER_MODULE, UPLOADER_SIGNS, MAINTENANCE_PAGE);
    if (!Uploader || !Uploader.prototype) return;
    uploaderPatched = true;

    wrapAfter(Uploader.prototype, 'renderModal', function () {
      var files = this.options && this.options.files;
      if (!pickerOn() || (files && files.length)) return;
      var content = this.modal && this.modal.contentView;
      var input = content && content.$el && content.$el.find('.browse')[0];
      if (input) input.click();
    });
  }

  // The popup carries no sign of which dropdown opened it, so it is marked as
  // it is built, when the dropdown is the task's command selector.
  // A dialog's showModal moves focus a moment later: to Save on 11.x and
  // 12.x, to a text field or the close button on 13.60. It runs again on every
  // positionModal, and after an upload the picker refreshes its hidden list
  // every five seconds for half a minute. Each refresh repositions the task
  // dialog, so focus jumps out of the Install path field as you type. Page
  // scrolls and window resizes do the same. While a field in the dialog has
  // focus, its other controls ignore focus() for that moment. Opening a
  // dialog is unaffected, since nothing in it has focus yet.
  var MODAL_FOCUS_GUARD_MS = 400;

  function patchModal() {
    if (modalPatched) return;
    var Modal = appModule(MODAL_MODULE, MODAL_SIGNS, MAINTENANCE_PAGE);
    if (!Modal || !Modal.prototype) return;
    modalPatched = true;

    wrapBefore(Modal.prototype, 'showModal', function () {
      if (!pickerOn() || !MAINTENANCE_PAGE.test(location.hash || '')) return;
      var active = document.activeElement;
      if (!this.el || !isTypingTarget(active) || !this.el.contains(active)) return;
      var others = this.el.querySelectorAll('a, button, input, select, textarea, dt, [tabindex]');
      var held = [];
      for (var i = 0; i < others.length; i++) {
        if (others[i] === active || Object.prototype.hasOwnProperty.call(others[i], 'focus')) continue;
        others[i].focus = function () {};
        held.push(others[i]);
      }
      nativeSetTimeout(function () {
        for (var k = 0; k < held.length; k++) delete held[k].focus;
      }, MODAL_FOCUS_GUARD_MS);
    });
  }

  function patchTaskTypeSelect() {
    if (selectPatched) return;
    var Select = appModule(SELECT_MODULE, SELECT_SIGNS, MAINTENANCE_PAGE);
    if (!Select || !Select.prototype) return;
    selectPatched = true;

    wrapAfter(Select.prototype, 'buildPopup', function () {
      if (!pickerOn() || !this.popup || !this.$el) return;
      if (this.$el.closest('.commandSelector').length) this.popup.addClass(TALL_CLASS);
    });
  }

  function pickerOpen() {
    return !!(livePicker && livePicker.el && livePicker.el.isConnected && isVisible(livePicker.el));
  }

  function matchesUpload(model, name) {
    var have = String((model && typeof model.get === 'function' && model.get('name')) || '');
    return have === name || have.slice(-(name.length + 1)) === '/' + name;
  }

  // Leaves exactly one row active, the one just uploaded. Rows are clicked
  // rather than styled, because the app keeps its selection on the item views
  // and only its own click handler updates them and enables Select.
  function selectPickerTarget() {
    if (!pickerOn() || !pickerTarget || !pickerOpen()) return false;
    var list = pickerList(livePicker);
    var $ = window.jQuery;
    if (!list || !$) return false;
    try {
      var model = list.collection.find(function (m) { return matchesUpload(m, pickerTarget); });
      if (!model) return false;
      var row = list.$el.find('li[data-id="' + model.id + '"]')[0];
      if (!row) return false;
      list.$el.find('li.active:not(.header)').each(function () {
        if (this !== row) this.click();
      });
      if (!$(row).hasClass('active')) row.click();
      if (row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
      return true;
    } catch (e) {
      log('auto-select failed', e);
      return false;
    }
  }

  function stopPickerPoll() {
    if (pickerPoll) nativeClearInterval(pickerPoll);
    pickerPoll = null;
  }

  // The app waits five seconds before its first look and then looks every five.
  // This looks every second and stops at the first sight of the file.
  function startPickerPoll() {
    stopPickerPoll();
    pickerPollUntil = Date.now() + PICKER_POLL_CAP_MS;
    pickerPoll = nativeSetInterval(function () {
      var list = pickerList(livePicker);
      if (!list || !pickerOn() || !pickerTarget || !pickerOpen() || Date.now() > pickerPollUntil) {
        stopPickerPoll();
        return;
      }
      try {
        list.update();
      } catch (e) {
        log('picker refresh failed', e);
        stopPickerPoll();
      }
    }, PICKER_POLL_MS);
  }

  // The upload events are jQuery events on the app's root view, which a native
  // listener would never see.
  function bindPickerEvents() {
    if (pickerEventsBound) return;
    var app = window.App;
    if (!app || !app.view || !app.view.$el) return;
    pickerEventsBound = true;
    app.view.$el.on('fileUploadStarted', function (e, data) {
      if (data && data.filename && pickerOpen()) pickerBatch.push(String(data.filename));
    });
    app.view.$el.on('filesUploaded', function () {
      if (!pickerBatch.length) return;
      pickerTarget = pickerBatch[pickerBatch.length - 1];
      pickerBatch = [];
      if (!pickerOn() || !pickerOpen() || !pickerList(livePicker)) return;
      startPickerPoll();
      try {
        pickerList(livePicker).update();
      } catch (e) {
        log('picker refresh failed', e);
      }
    });
  }

  function applyFilePicker() {
    installMaintenanceFilesFilter();
    patchFilePicker();
    patchUploader();
    patchTaskTypeSelect();
    patchModal();
    bindPickerEvents();
    if (!pickerOn()) return;
    if (pickerEl && pickerEl.isConnected) return;
    if (!(document.head || document.documentElement)) return;
    pickerEl = makeStyle('cm-helper-picker');
    pickerEl.textContent = PICKER_CSS;
  }

  function removeFilePicker() {
    if (pickerEl && pickerEl.parentNode) pickerEl.parentNode.removeChild(pickerEl);
    pickerEl = null;
    stopPickerPoll();
    pickerTarget = null;
  }

  // ------------------------------------------------ timeslot playlist link

  // The Timeslot Properties dialog names its playlist with a link to it, or
  // with plain text when components/schedule/playlist decides the user cannot
  // view it. Outside super administrators it decides by workgroup: when the
  // playlist has workgroups, the user needs one of them. A user whose role
  // reaches the whole network may belong to no workgroup at all, and then
  // always gets plain text, though the playlist opens fine from its list.
  // 13.50 also makes that text ignore the pointer. On yk the session's
  // userWorkgroups is empty for exactly such a user.
  //
  // The dialog has already asked the server for the playlist, and a
  // successful answer is proof enough that the user can read it. So when
  // updateFields receives the model's own attributes, which only the success
  // path passes, and the user holds the playlist view permission, the link
  // comes back. The error path passes the dialog's options and is left alone.
  var playlistLinkPatched = false;
  var PLAYLIST_COMPONENT_SIGNS = ['updateFields', 'accessViewPlaylist'];
  var SCHEDULE_PAGE = /^#schedule\b/;

  // support/Resource's PLAYLIST_VIEW. It is the server's own permission id, the
  // same from 11.01 to 13.60, so it needs no lookup in the app's modules.
  var PERM_PLAYLIST_VIEW = 'playlistsView';

  // The timeslot dialog's own test for its link, without the workgroup half
  // that Timeslot Playlist Link works around.
  function canViewPlaylists() {
    var app = window.App;
    return !!(app && typeof app.hasPermissionWithoutImplicit === 'function' &&
      app.hasPermissionWithoutImplicit(PERM_PLAYLIST_VIEW));
  }

  // The schedule page loads the timeslot editor, which declares the component
  // as a dependency, so the patch is in before the first dialog opens.
  function applyPlaylistLink() {
    if (playlistLinkPatched) return;
    var Playlist = appModule('components/schedule/playlist', PLAYLIST_COMPONENT_SIGNS, SCHEDULE_PAGE);
    if (!Playlist || !Playlist.prototype) return;
    playlistLinkPatched = true;
    wrapBefore(Playlist.prototype, 'updateFields', function (attrs) {
      if (!CONFIG.timeslotPlaylistLink || this.accessViewPlaylist) return;
      if (!this.playlist || !attrs || attrs !== this.playlist.attributes) return;
      if (canViewPlaylists()) this.accessViewPlaylist = true;
    });
    log('timeslot playlist link: patched');
  }

  // ------------------------------------------- non-scheduled content tab

  // The schedule page's Non-Scheduled Content tab holds at most one playlist.
  // Its view writes the name as plain text, and the tab label never changes,
  // while Time Triggers beside it reads "Time Triggers (1)". This links the
  // name where the timeslot dialog's own link goes, and gives the tab "(1)"
  // while a playlist is set, including an unsaved Change or Remove.
  //
  // The view is created in a fetch callback and renders at once, so a
  // prototype patch could land after the first render. Instead each pass
  // reads the live view off the page, where the schedule page keeps it as
  // nonScheduledContendSelector (the app's spelling), and the playlist it
  // holds. The app rewrites the name with jQuery's text(), which drops the
  // link, and the next pass puts it back.
  var NSC_LINK_CLASS = 'cm-helper-nsc-link';
  var NSC_LABEL_ATTR = 'data-cm-label';

  function nonScheduledView() {
    var layout = window.App && window.App.view;
    var page = layout && layout.currentView;
    var view = page && page.nonScheduledContendSelector;
    if (!view || !view.el || !document.body.contains(view.el)) return null;
    return { page: page, view: view };
  }

  function nonScheduledTab(page) {
    return page.el && page.el.querySelector('dt[data-tabgroup="nonScheduledContent"]');
  }

  function applyNonScheduledContent() {
    var found = nonScheduledView();
    if (!found) return;
    var playlist = found.view.playlist;
    var set = !!(playlist && playlist.id);
    var on = CONFIG.nonScheduledContent;

    var name = found.view.el.querySelector('.playlist .name');
    var link = name && name.querySelector('a.' + NSC_LINK_CLASS);
    if (name && on && set && canViewPlaylists()) {
      // The same destination as the timeslot dialog's navigateToPlaylist.
      var href = '#' + (playlist.enableSmartPlaylist ? 'smartplaylists/' : 'playlists/') +
        playlist.id + '/?*tab=items';
      if (!link || link.getAttribute('href') !== href || link.textContent !== playlist.name) {
        link = document.createElement('a');
        link.className = NSC_LINK_CLASS;
        link.setAttribute('data-cm-helper', 'true');
        link.setAttribute('href', href);
        link.textContent = playlist.name;
        name.textContent = '';
        name.appendChild(link);
      }
    } else if (link) {
      name.textContent = set ? playlist.name : '';
    }

    // The label is the app's own, remembered before the first change, and the
    // count is written the way the app writes "Time Triggers (1)".
    var tab = nonScheduledTab(found.page);
    if (!tab) return;
    var base = tab.getAttribute(NSC_LABEL_ATTR);
    if (base === null) {
      base = tab.textContent.trim();
      tab.setAttribute(NSC_LABEL_ATTR, base);
    }
    var wanted = on && set ? base + ' (1)' : base;
    if (tab.textContent !== wanted) tab.textContent = wanted;
  }

  // ------------------------------------------------------ schedule frames

  // The schedule page's left column shows the current frame and a small map
  // of the frameset. A frame hidden behind another on the map can only be
  // reached through "Select a different frame", a dialog that lists them by
  // name. This lists them by name under the map instead, and hides the
  // dialog's link.
  //
  // Each map rectangle carries its frame's id, and a click on it runs the
  // page's triggerFrameChange: the unsaved-changes warning, the remembered
  // frame, the address, the redraw. A name here clicks its rectangle, so a
  // change by name is the app's own change by map. The list is built from the
  // rectangles, in the frameset's order, so it names exactly what the map
  // draws.
  //
  // The names are links, so the app's link style applies, dark mode
  // included. The page opens the dialog on any click or keypress on a link
  // in this column, so both stop at the name.
  var FRAME_LIST_CLASS = 'cm-helper-frame-list';
  var FRAME_LIST_CSS =
    '.frameSelector > a.cm-helper-dialog-link { display: none !important; }\n' +
    '.' + FRAME_LIST_CLASS + ' { margin: 6px 0 8px; }\n' +
    '.' + FRAME_LIST_CLASS + ' li { display: flex; align-items: center; gap: 6px; ' +
      'margin: 3px 0; line-height: 1.3; }\n' +
    '.' + FRAME_LIST_CLASS + ' .cm-helper-frame-swatch { flex: none; width: 10px; ' +
      'height: 10px; }\n' +
    '.' + FRAME_LIST_CLASS + ' .cm-helper-frame-current { font-weight: 600; }';
  var frameListEl = null;

  function scheduleFrames() {
    var layout = window.App && window.App.view;
    var page = layout && layout.currentView;
    var channel = page && page.channel;
    var frameset = channel && typeof channel.get === 'function' ? channel.get('frameset') : null;
    return frameset && frameset.frames ? { page: page, frames: frameset.frames } : null;
  }

  function removeFrameList() {
    var lists = document.querySelectorAll('.' + FRAME_LIST_CLASS);
    for (var i = 0; i < lists.length; i++) lists[i].parentNode.removeChild(lists[i]);
    var links = document.querySelectorAll('a.cm-helper-dialog-link');
    for (var k = 0; k < links.length; k++) links[k].classList.remove('cm-helper-dialog-link');
    if (frameListEl && frameListEl.parentNode) frameListEl.parentNode.removeChild(frameListEl);
    frameListEl = null;
  }

  function frameEntry(frame, current, rect) {
    var li = document.createElement('li');
    var swatch = document.createElement('span');
    swatch.className = 'cm-helper-frame-swatch';
    swatch.style.backgroundColor = frame.color || 'transparent';
    li.appendChild(swatch);
    if (current) {
      var name = document.createElement('span');
      name.className = 'cm-helper-frame-current';
      name.textContent = frame.name;
      li.appendChild(name);
      return li;
    }
    var a = document.createElement('a');
    a.setAttribute('href', '#');
    a.textContent = frame.name;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      // The rectangle is looked up again at click time: the map is redrawn
      // on every frame change, and a stale node would be out of the page.
      var target = document.getElementById(rect);
      if (target && target.closest('.framesetThumbnail')) target.click();
    });
    // 13.50 also opens the dialog on a keypress. Enter still clicks the link.
    a.addEventListener('keypress', function (e) { e.stopPropagation(); });
    li.appendChild(a);
    return li;
  }

  function applyFrameList() {
    if (!CONFIG.frameList) {
      removeFrameList();
      return;
    }
    var box = document.querySelector('.scheduleLanding .frameSelector');
    var found = box && scheduleFrames();
    if (!found) return;
    var rects = box.querySelectorAll('.framesetThumbnail > div[id]');
    if (!rects.length) return;

    var drawn = {};
    var current = null;
    for (var r = 0; r < rects.length; r++) {
      drawn[rects[r].id] = true;
      if (rects[r].classList.contains('thumbnailFrameSelected')) current = rects[r].id;
    }
    var frames = [];
    for (var f = 0; f < found.frames.length; f++) {
      if (drawn[String(found.frames[f].id)]) frames.push(found.frames[f]);
    }
    if (!frames.length) return;

    // Rebuilt only when what it shows has changed, so a sweep is a no-op.
    var key = current + '|' + frames.map(function (x) { return x.id + ':' + x.name; }).join(',');
    var list = box.querySelector('.' + FRAME_LIST_CLASS);
    if (!list || list.getAttribute('data-cm-key') !== key) {
      if (!frameListEl || !frameListEl.isConnected) {
        frameListEl = makeStyle('cm-helper-frame-list');
        frameListEl.textContent = FRAME_LIST_CSS;
      }
      var fresh = document.createElement('ul');
      fresh.className = FRAME_LIST_CLASS;
      fresh.setAttribute('data-cm-helper', 'true');
      fresh.setAttribute('data-cm-key', key);
      for (var k = 0; k < frames.length; k++) {
        var id = String(frames[k].id);
        fresh.appendChild(frameEntry(frames[k], id === current, id));
      }
      var thumb = box.querySelector('.thumbnail');
      if (list) list.parentNode.replaceChild(fresh, list);
      else if (thumb) thumb.parentNode.insertBefore(fresh, thumb.nextSibling);
      else box.appendChild(fresh);
    }
    var dialogLink = box.querySelector(':scope > a:not(.cm-helper-dialog-link)');
    if (dialogLink) dialogLink.classList.add('cm-helper-dialog-link');
  }

  // ------------------------------------------------- player generate plan

  // Player Properties shows Reset, Save Changes and Save & Close only while
  // there are unsaved changes. Otherwise that corner is empty, and generating
  // the plan means going back to the player list. This fills the empty corner
  // with the list's own Generate Plan button.
  //
  // All three versions hide the header's .actions in their stylesheet and
  // toggle it with jQuery's show() and hide(). show() leaves an inline
  // display: block, so CSS alone can tell the two states apart, and no
  // observer has to watch the style attribute. The button sits in a second
  // .actions after the app's, which gives it the app's own float and button
  // styling, dark mode included. The app shows and hides that one as well,
  // since it finds every .actions in the view, so the helper rule is
  // !important to beat the inline style.
  //
  // The requests are the list's own, made directly rather than through the
  // app's models: a POST to storage turns the player id into a key, and a POST
  // to generatePlan starts the plan for that key. The list offers
  // the button to holders of the player sync permission, and hides it for a
  // disabled player, for one in maintenance, and on 12.00 and later while the
  // player licenses are exceeded. All of those apply here. The button stays
  // hidden until both the license and the player have been checked.
  var GENPLAN_CLASS = 'cm-helper-genplan';
  var GENPLAN_CSS = [
    '.detail > .header > .actions.' + GENPLAN_CLASS + ' { display: block !important; }',
    '.detail > .header > .actions:not(.' + GENPLAN_CLASS + ')[style*="block"] ~ .' + GENPLAN_CLASS + ',',
    '.detail > .header > .actions.' + GENPLAN_CLASS + ':not([data-license="ok"][data-player="ok"])',
    '  { display: none !important; }'
  ].join('\n');
  var genPlanStyleEl = null;
  var playerDetailPatched = false;

  // support/Resource's PLAYER_SYNC, the same from 11.01 to 13.60.
  var PERM_PLAYER_SYNC = 'synchronizePlayers';

  function playerDetailId() {
    var m = /^#player\/([^\/?]+)/.exec(location.hash || '');
    return m && m[1] !== 'multi' ? decodeURIComponent(m[1]) : null;
  }

  function removeGeneratePlan() {
    var old = document.querySelectorAll('.' + GENPLAN_CLASS);
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
  }

  function generatePlan(id, button) {
    var jq = window.jQuery;
    var app = window.App;
    if (!jq || !app) return;
    var t = function (key) { return jq.i18n.prop(key); };
    var busy = jq('#busyWorking');
    function done(type, key) {
      busy.hide();
      button.disabled = false;
      app.showNotification({ type: type, content: t(key) });
    }
    button.disabled = true;
    busy.show();
    appRest('POST', 'storage', { ids: [id] }, function (stored) {
      if (!stored || stored.value === undefined || stored.value === null) {
        done('error', 'player.generateplan.error.singleItem');
        return;
      }
      var path = 'players/' + encodeURIComponent(stored.value) + '/generatePlan?force=false';
      appRest('POST', path, {}, function (ok, xhr) {
        if (ok) {
          done('success', 'player.generateplan.info.singleItem');
          return;
        }
        var body = null;
        try { body = JSON.parse(xhr && xhr.responseText); } catch (e) { /* not JSON */ }
        done('error', body && body.code === 'UnableToStartPlanGeneration'
          ? 'player.generateplan.error.serverBusy'
          : 'player.generateplan.error.singleItem');
      });
    });
  }

  function applyGeneratePlan() {
    var id = playerDetailId();
    if (!CONFIG.playerGeneratePlan || !id) {
      removeGeneratePlan();
      return;
    }
    var app = window.App;
    if (!app || typeof app.hasPermission !== 'function' ||
        !app.hasPermission(PERM_PLAYER_SYNC)) return;
    var jq = window.jQuery;
    if (!jq || !jq.i18n || typeof jq.i18n.prop !== 'function') return;

    var headers = document.querySelectorAll('.detail > .header');
    for (var i = 0; i < headers.length; i++) {
      var header = headers[i];
      if (!header.parentNode.querySelector('dl.playerProperties')) continue;
      var actions = header.querySelector(':scope > .actions:not(.' + GENPLAN_CLASS + ')');
      if (!actions || !actions.querySelector('.saveAndClose')) continue;
      var mine = header.querySelector(':scope > .' + GENPLAN_CLASS);
      if (mine && mine.getAttribute('data-player-id') === id) continue;
      if (mine) header.removeChild(mine);

      var holder = document.createElement('div');
      holder.className = 'actions ' + GENPLAN_CLASS;
      holder.setAttribute('data-cm-helper', 'true');
      holder.setAttribute('data-player-id', id);
      var button = document.createElement('button');
      button.className = 'button-primary';
      button.type = 'button';
      button.textContent = jq.i18n.prop('actionPanel.button.synchronize');
      button.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        generatePlan(id, e.currentTarget);
      });
      holder.appendChild(button);
      actions.parentNode.insertBefore(holder, actions.nextSibling);
      checkLicense(holder);
      checkPlayer(holder, id);
    }
    patchPlayerDetail();
    if (document.querySelector('.' + GENPLAN_CLASS) &&
        (!genPlanStyleEl || !genPlanStyleEl.isConnected)) {
      genPlanStyleEl = makeStyle('cm-helper-genplan-css');
      genPlanStyleEl.textContent = GENPLAN_CSS;
    }
  }

  // The list's own rule, from the row it draws for a player. Disabled is
  // enabled false. In maintenance is enabled, but with its site disabled, or
  // with no site and an Omnicast distribution server.
  function playerCanGeneratePlan(p) {
    if (!p || !p.enabled) return false;
    if (p.site !== undefined && p.site !== null) return !!p.site.enabled;
    return !(p.distributionServer && p.distributionServer.driver === 'OMNICAST');
  }

  // 11.x has no license check, and there the license always passes.
  function checkLicense(holder) {
    if (appBefore12()) {
      holder.setAttribute('data-license', 'ok');
      return;
    }
    appRest('GET', 'players/hasExceedLicense', undefined, function (m) {
      if (m) holder.setAttribute('data-license', String(m.value) === 'true' ? 'no' : 'ok');
    });
  }

  function checkPlayer(holder, id) {
    appRest('GET', 'players/' + encodeURIComponent(id), undefined, function (p) {
      if (p) holder.setAttribute('data-player', playerCanGeneratePlan(p) ? 'ok' : 'no');
    });
  }

  // A save can disable the player, or bring it back. The view calls
  // updatePageHeader with its reloaded model after a save, so the check is
  // repeated there, from the model the view already has. The view is the
  // page's current view, and its class is reached from it, which needs none
  // of the app's modules. The app calls the method through the prototype, so
  // the hook reaches the view already showing. generateNewKey tells the player
  // detail apart from the other detail views.
  function patchPlayerDetail() {
    if (playerDetailPatched) return;
    var layout = window.App && window.App.view;
    var view = layout && layout.currentView;
    var proto = view && Object.getPrototypeOf(view);
    if (!proto || !Object.prototype.hasOwnProperty.call(proto, 'updatePageHeader') ||
        typeof proto.generateNewKey !== 'function') return;
    playerDetailPatched = true;
    wrapAfter(proto, 'updatePageHeader', function () {
      var holder = this.el && this.el.querySelector(':scope > .header > .' + GENPLAN_CLASS);
      if (holder && this.model) {
        holder.setAttribute('data-player', playerCanGeneratePlan(this.model.attributes) ? 'ok' : 'no');
      }
    });
  }

  // ------------------------------------------------------------- dark mode

  // A real dark theme, not a filter. Applying `filter: invert()` to <html>
  // makes it the containing block for fixed-position descendants, which breaks
  // this app's fixed sidebars and modals. Instead every colour declared in the
  // stylesheets gets its HSL lightness flipped, hue and saturation kept, and is
  // re-emitted in a sheet placed after the app's. Images are never touched.
  // Each colour property is mapped by the role it plays, not by inverting it.
  // A plain inversion turns an already-dark panel light, which is what made the
  // 13.x login form come out pale grey: #2b2e37 has lightness .19, and 1 - .19
  // is .81. Roles instead push every surface into a dark band and every piece
  // of text into a light one, whichever theme the page started from.
  var DARK_ROLES = {
    'background-color': 'surface',
    'border-top-color': 'edge',
    'border-right-color': 'edge',
    'border-bottom-color': 'edge',
    'border-left-color': 'edge',
    'outline-color': 'edge',
    'column-rule-color': 'edge',
    'color': 'text',
    'fill': 'text',
    'stroke': 'text',
    'caret-color': 'text',
    'text-decoration-color': 'text'
  };

  // Output lightness bands, [darkest, lightest].
  var DARK_BANDS = {
    surface: [0.06, 0.26],
    edge: [0.20, 0.36],
    text: [0.62, 0.96]
  };

  var DARK_PROPS = Object.keys(DARK_ROLES);

  // Photographs must not be inverted: the Media library is full of them, and a
  // negative thumbnail is worse than a dark one. Logos are the exception, since
  // their ink is often black and vanishes once the page behind them is dark.
  // "logo" in the URL is a narrow enough test to be safe here: Content Manager
  // serves its brand art from images/profiles/?logo=... and images/svg/, while
  // media thumbnails carry an asset id instead.
  //
  // Scala's own art is never inverted, because only some of it has dark ink:
  //   svg/logo.svg         12.00 header, 13.50 sidebar: already white ink
  //   ?logo=splash.png     splash and .hiddenlogo: already white ink
  //   svg/scala_logo.svg   12.00 and 13.50 login: dark ink, and the "!" is a
  //                        hole, so it shows the dark page under any filter
  //   ?logo=true           11.07 login: dark ink around an opaque white "!",
  //                        which inversion turns black
  // The first two are left alone. The last two are swapped for the white one
  // the app ships for the same place, below. Both profile images can be
  // rebranded by a customer, and splash is the brand's art for black, so the
  // swap holds on a rebranded server too. Nothing inside the splash is
  // inverted: it is black by design, and its spinner is an opaque black square
  // that inversion turned white.
  //
  // invert() alone would turn a red mark cyan. Following it with a 180 degree
  // hue rotation puts the hue back, so black ink goes white and red stays red.
  var DARK_LOGO_SELECTOR = 'img[src*="logo"]' +
    ':not([src*="svg/logo.svg"]):not([src*="svg/scala_logo.svg"])' +
    ':not([src*="logo=true"]):not([src*="logo=splash"]):not(.splash img)';

  var DARK_LOGO_SWAPS = [
    // light.css gives #scalaImg no size, so it shows at its own 662px, and
    // logo.svg's own size is a quarter of that. The two share an aspect
    // ratio, so fixing the width keeps the height.
    ['img[src*="svg/scala_logo.svg"]', 'images/svg/logo.svg', 'width: 662px !important; height: auto !important;'],
    // The 11.07 login sets width and height on the element, which hold.
    ['img[src*="logo=true"]', 'images/profiles?logo=splash.png', '']
  ];

  // The app's src values are relative to /ContentManager/, and so are these.
  // Our sheet is inline, so a relative url() would resolve the same way, but an
  // absolute one does not depend on that.
  function darkLogoSwaps() {
    return DARK_LOGO_SWAPS.map(function (swap) {
      return swap[0] + ' { content: url("' + absoluteUrl(swap[1], document.baseURI) +
        '") !important; object-fit: contain !important; filter: none !important; ' +
        swap[2] + ' }';
    });
  }

  // Split in two on purpose. Everything here is !important, and so is every
  // colour the walk copies, so when both target the same selector the later
  // one wins. Anything that has to beat a copy must come after it: the app
  // styles its own scrollbars, and Material's ripple selectors are walked like
  // any other rule.
  function darkBaseTop() {
    return [
      'html { color-scheme: dark !important; }',
      'html, body { background-color: #17181a !important; }'
    ].join('\n');
  }

  function darkBaseBottom() {
    var lines = [
      // color-scheme alone does not win when the app styles the scrollbar
      // itself, and Content Manager does.
      'html { scrollbar-color: #45484d #1b1c1e !important; }',
      '::-webkit-scrollbar, ::-webkit-scrollbar-track, ::-webkit-scrollbar-corner {',
      '  background-color: #1b1c1e !important; }',
      '::-webkit-scrollbar-thumb { background-color: #45484d !important; }',
      '::-webkit-scrollbar-thumb:hover { background-color: #55585e !important; }',
      // Material's ripples are overlays: a circle behind a control, tinted with
      // the theme colour and held at a low opacity. The surface mapping never
      // lightens, so #6200ee became a dark purple, and a dark tint over a dark
      // field reads as a smudge. An overlay on a dark theme has to lighten, so
      // these are forced white and left to their own opacity.
      // The text field is left out, even through its mdc-ripple-upgraded
      // class. 13.50 hides its ripple on purpose with transparent !important,
      // and the walk passes that through. Forcing it white, or the recoloured
      // tint before that, overrode the app's own hiding and drew an ellipse
      // around the yk login's Username box.
      '.mdc-ripple-surface::before, .mdc-ripple-surface::after,',
      '.mdc-ripple-upgraded:not(.mdc-text-field)::before,',
      '.mdc-ripple-upgraded:not(.mdc-text-field)::after,',
      '.mdc-tab__ripple::before, .mdc-tab__ripple::after,',
      '.mdc-button::before, .mdc-button::after,',
      '.mdc-icon-button::before, .mdc-icon-button::after,',
      '.mdc-radio::before, .mdc-radio::after,',
      '.mdc-checkbox::before, .mdc-checkbox::after {',
      '  background-color: #ffffff !important; }',
      // 11.x marks the chosen detail tab with a white face and black text on
      // a grey strip. Mapped, the face lands within a few percent of the page
      // and #999 text stays near #000, so no tab stands out. An inset line
      // in Scala red marks it instead, without the layout shift of a border.
      '.detail dt.active, .newPlayerDetail dt.active, .newUploadDetail dt.active,',
      '.onlineLicenses .content dt.active {',
      '  box-shadow: inset 0 3px 0 #ef4035 !important; }'
    ].concat(darkLogoSwaps());
    // The schedule calendar draws its hour lines with a white tile,
    // scheduleGrid.png: 2x42 pixels of white, with #ddd in one pixel of row 20
    // and both pixels of row 41. Tiled, that is a dotted half-hour line and a
    // solid hour line. The rule sets it with the background shorthand and no
    // repeat keyword, so the tiled-image test misses it, and every empty hour
    // stayed white. Widening that test would also strip the colour picker's
    // sprites, which are written the same way. So the grid alone gets the
    // same tile, transparent where the original is white, in the dark
    // theme's own edge colour.
    var gridLine = parseRgb(recolour([221, 221, 221, 1], 'edge'));
    var gridHex = '%23' + gridLine.slice(0, 3).map(function (v) {
      return ('0' + Math.round(v).toString(16)).slice(-2);
    }).join('');
    lines.push('.scheduleContainer .contents .schedule .grid {',
      '  background-image: url("data:image/svg+xml,' +
      '%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'2\' height=\'42\' shape-rendering=\'crispEdges\'%3E' +
      '%3Crect x=\'0\' y=\'20\' width=\'1\' height=\'1\' fill=\'' + gridHex + '\'/%3E' +
      '%3Crect x=\'0\' y=\'41\' width=\'2\' height=\'1\' fill=\'' + gridHex + '\'/%3E' +
      '%3C/svg%3E") !important; }');
    // The search suggestions mark the chosen item #eee, which the surface
    // mapping turns into the menu's own near-black.
    lines.push('html body .freeTextSearch .dropdown-menu li.active > a,',
      'html body .freeTextSearch .dropdown-menu li:hover > a {',
      '  background: ' + cssValue('pinnedHoverColor', 'background-color') + ' !important; }');
    if (CONFIG.darkModeInvertLogos) {
      lines.push(DARK_LOGO_SELECTOR + ' { filter: invert(1) hue-rotate(180deg) !important; }');
    }
    return lines.join('\n');
  }

  function parseRgb(value) {
    var m = /^rgba?\(\s*([0-9.]+)[\s,]+([0-9.]+)[\s,]+([0-9.]+)(?:\s*[,\/]\s*([0-9.]+%?))?\s*\)$/
      .exec(String(value).trim());
    if (!m) return null;
    var a = 1;
    if (m[4] !== undefined) {
      a = m[4].charAt(m[4].length - 1) === '%' ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    }
    return [+m[1], +m[2], +m[3], a];
  }

  // Canvas normalises anything CSS accepts as a colour: hex, named, rgb, hsl.
  // Two different sentinels catch a value the parser rejected, which otherwise
  // leaves fillStyle at whatever it held before.
  var colourProbe = null;

  function normaliseColour(value) {
    if (!colourProbe) {
      try {
        colourProbe = document.createElement('canvas').getContext('2d');
      } catch (e) {
        colourProbe = false;
      }
    }
    if (!colourProbe) return null;
    colourProbe.fillStyle = '#000000';
    colourProbe.fillStyle = value;
    var first = colourProbe.fillStyle;
    colourProbe.fillStyle = '#ffffff';
    colourProbe.fillStyle = value;
    if (first !== colourProbe.fillStyle) return null;
    return first;
  }

  function hexToRgb(value) {
    var hex = String(value).trim();
    if (hex.charAt(0) !== '#') return null;
    hex = hex.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex.split('').map(function (ch) { return ch + ch; }).join('');
    }
    if (hex.length !== 6 && hex.length !== 8) return null;
    var out = [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
      hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
    ];
    return isFinite(out[0]) && isFinite(out[1]) && isFinite(out[2]) ? out : null;
  }

  // currentcolor is not a colour, it is a reference to the element's own color,
  // which is already being recoloured. Resolving it produced black, the edge
  // band lightened that to grey, and because it appears on the universal
  // selector the result was an !important grey border on everything. 12.00's
  // dashboard uses 30px transparent borders as spacing between tiles, so that
  // painted a grey lattice across the whole dashboard. The other keywords are
  // context-dependent in the same way.
  var COLOUR_KEYWORDS = /^(currentcolor|inherit|initial|unset|revert|revert-layer|none|auto)$/i;

  // Stylesheet values are usually already rgb(), but a var() reference keeps
  // its raw text. Content Manager never declares the custom properties that
  // Material's rules ask for, so those rules fall through to the literal
  // fallback: var(--mdc-theme-primary, #6200ee) really does paint #6200ee.
  function colourFromValue(value) {
    var raw = String(value).trim();
    if (!raw || COLOUR_KEYWORDS.test(raw)) return null;
    var direct = parseRgb(raw);
    if (direct) return direct;

    var m = /^var\(\s*--[^,()]+,([\s\S]+)\)$/.exec(raw);
    if (m) raw = m[1].trim();
    if (!raw || /var\(/.test(raw) || COLOUR_KEYWORDS.test(raw)) return null;
    // The fallback is often rgb() already, and that needs no canvas.
    var fallback = parseRgb(raw);
    if (fallback) return fallback;

    var normalised = normaliseColour(raw);
    if (!normalised) return null;
    return parseRgb(normalised) || hexToRgb(normalised);
  }

  function hslToRgb(h, s, l) {
    function hue(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      r = hue(p, q, h + 1 / 3);
      g = hue(p, q, h);
      b = hue(p, q, h - 1 / 3);
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  function recolour(c, role) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var l = (max + min) / 2;
    var h = 0, s = 0;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    // Hue and saturation are kept. Only lightness moves, into the band for
    // this role, inverted within the band so the original contrast direction
    // survives.
    var band = DARK_BANDS[role] || DARK_BANDS.surface;
    var nl = band[0] + (1 - l) * (band[1] - band[0]);

    // Two invariants matter more than the band itself. A surface must never
    // come out lighter than it started, or a page that was already dark gets
    // washed out. And text must never come out darker than it started.
    if (role === 'text') nl = Math.max(l, nl);
    else if (role !== 'edge') nl = Math.min(l, nl);

    var out = hslToRgb(h, s, nl);
    return 'rgba(' + out[0] + ',' + out[1] + ',' + out[2] + ',' + c[3] + ')';
  }

  // Gradients hide colours where a plain property walk never looks. Content
  // Manager paints its panels with
  //   linear-gradient(rgb(255,255,255) 0%, rgb(246,246,246) 7% ...)
  // so the filters box and the list stayed white while their text went light,
  // which is worse than leaving them alone. Every colour stop is recoloured as
  // a surface. A background-image that is only a url() is left untouched.
  function recolourGradient(value) {
    if (!/gradient\(/i.test(value)) return null;
    var changed = false;
    var out = String(value).replace(/rgba?\([^()]*\)/gi, function (token) {
      var c = parseRgb(token);
      if (!c || c[3] === 0) return token;
      changed = true;
      return recolour(c, 'surface');
    });
    out = out.replace(/#[0-9a-fA-F]{3,8}\b/g, function (token) {
      var c = hexToRgb(token);
      if (!c) return token;
      changed = true;
      return recolour(c, 'surface');
    });
    return changed ? out : null;
  }

  // Recolours every colour token in a value, leaving the rest of it alone.
  // Used for box-shadow, where the colour sits among lengths and keywords.
  function recolourColourList(value) {
    var raw = String(value).trim();
    if (!raw || raw === 'none') return null;
    var changed = false;
    var out = raw.replace(/rgba?\([^()]*\)/gi, function (token) {
      var c = parseRgb(token);
      if (!c || c[3] === 0) return token;
      changed = true;
      return recolour(c, 'surface');
    });
    out = out.replace(/#[0-9a-fA-F]{3,8}\b/g, function (token) {
      var c = hexToRgb(token);
      if (!c) return token;
      changed = true;
      return recolour(c, 'surface');
    });
    return changed ? out : null;
  }

  function absoluteUrl(path, base) {
    try {
      return new URL(path, base).href;
    } catch (e) {
      return path;
    }
  }

  // A stylesheet's url() is relative to the sheet, and ours is an inline
  // <style>, so url("../images/userSettings.png") copied out of scala.css would
  // resolve against the page and miss. Fragments, data: and anything with a
  // scheme are left alone.
  function absoluteUrls(value, base) {
    var raw = String(value);
    if (!base || raw.indexOf('url(') === -1) return raw;
    return raw.replace(/url\(\s*(['"]?)([^'"()]*)\1\s*\)/gi, function (whole, quote, path) {
      path = path.trim();
      if (!path || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) return whole;
      return 'url("' + absoluteUrl(path, base) + '")';
    });
  }

  // The dark sheet copies every rule that sets a property it handles, with the
  // same selector, recoloured where there is a colour to recolour and
  // unchanged otherwise. The copies keep source order and sit after the app's
  // sheets, so among themselves they fall out as the originals did.
  //
  // It used to copy only the declarations it recoloured, which flattened the
  // app's cascade. scala.css has
  //   header nav > ul > li.hover > a         { background: <gradient> }
  //   header nav > ul > li.userSettings > a  { background-image: url(...) }
  // at equal specificity, so the icon wins by coming later. Only the gradient
  // was copied, so on hover it won instead, and painted a square into the
  // icon's 30px box.
  //
  // Priority differs by kind. Colours are all written !important, because
  // they have to reach inline styles: the app's inline colours assume a light
  // page, and nothing recolours them. 13.50's Login button carries an inline
  // color: black, and only an !important copy turns it light. The app's own
  // !important colours go in a second list that is written last, which keeps
  // them on top, as the 13.50 text field ripple needs. Images are never
  // recoloured, so their copies keep the priority they had and an inline image
  // still wins: the app sets the header logo and the user's picture inline,
  // over defaults in scala.css.
  function darkDeclarations(style, base) {
    var out = { normal: [], important: [] };
    function add(prop, value, ownPriority) {
      var important = style.getPropertyPriority(prop) === 'important';
      (important ? out.important : out.normal).push(prop + ':' + absoluteUrls(value, base) +
        (important || !ownPriority ? ' !important' : ''));
    }

    for (var i = 0; i < DARK_PROPS.length; i++) {
      var prop = DARK_PROPS[i];
      var raw = style.getPropertyValue(prop);
      if (!raw) continue;
      var c = colourFromValue(raw);
      add(prop, c && c[3] !== 0 ? recolour(c, DARK_ROLES[prop]) : raw);
    }

    var bgImage = style.getPropertyValue('background-image') || '';
    if (bgImage) {
      var gradient = recolourGradient(bgImage);
      // A tiled image is a surface texture, and it paints straight over the
      // background-colour we just darkened. 11.x does exactly this:
      //   body { background: #e6e6e6 url(backgrounds/background.png) repeat }
      // so the whole page kept a pale texture on every screen. Dropping it
      // lets the recoloured colour through. Only images that tile on both
      // axes qualify: an icon is no-repeat and a grip repeats on one axis,
      // and both of those carry meaning worth keeping.
      var repeat = (style.getPropertyValue('background-repeat') || '').trim().toLowerCase();
      var tiled = !gradient && bgImage.indexOf('url(') !== -1 &&
        (repeat === 'repeat' || repeat === 'repeat repeat');
      add('background-image', gradient || (tiled ? 'none' : bgImage), true);
    }

    // A box-shadow is another way to paint a surface. A large inset one fills
    // the element's whole box, and a light one then reads as a white panel.
    // The surface mapping never lightens, so an ordinary dark drop shadow
    // such as rgba(0,0,0,.1) passes through untouched.
    var shadow = style.getPropertyValue('box-shadow') || '';
    if (shadow) add('box-shadow', recolourColourList(shadow) || shadow);

    return out;
  }

  // 12.00 and 13.50 draw the sign-in panel dark already: #2b2e37 behind light
  // text, with every Material text field reset to #e6e6e6 !important for it.
  // The recolouring assumes a light page, so it turned those light underlines
  // and focus lines dark on a dark panel, where they all but vanished. The
  // panels are left exactly as the app draws them.
  //
  // @scope (:root) to (...) would say this without touching selectors, but a
  // selector inside @scope gets an implied :scope ancestor, so html body .x
  // and anything set on <html> itself stop matching. :where() adds no
  // specificity, so the copies still fall out among themselves as before.
  //
  // The panels are #contentRight, and on 13.50 #contentforgotPassword and
  // #contentResetPassword too: every .cell after #contentLeft in .loginRow.
  // Saying it by structure is less than half the length of naming all three,
  // which matters when it goes on every selector in the sheet. 11.07 has no
  // such panel, so there it goes on none.
  var OUTSIDE_NATIVE_DARK = ':where(:not(.loginRow>.cell~.cell *))';
  var NATIVE_DARK_PANEL = /#contentRight(?![\w-])/;

  // Splits a selector list on its top-level commas, leaving the commas inside
  // :not(a, b) or [title="a, b"] alone.
  function splitSelectors(text) {
    var out = [];
    var depth = 0;
    var quote = '';
    var start = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) {
        if (ch === '\\') i++;
        else if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '(' || ch === '[') {
        depth++;
      } else if (ch === ')' || ch === ']') {
        depth--;
      } else if (ch === ',' && depth === 0) {
        out.push(text.slice(start, i).trim());
        start = i + 1;
      }
    }
    out.push(text.slice(start).trim());
    return out;
  }

  // Where a pseudo-element starts, or the end. A pseudo-element can only come
  // last, and a condition on the element has to go in front of it.
  function pseudoElementAt(selector) {
    var depth = 0;
    var quote = '';
    for (var i = 0; i < selector.length; i++) {
      var ch = selector.charAt(i);
      if (quote) {
        if (ch === '\\') i++;
        else if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '(' || ch === '[') {
        depth++;
      } else if (ch === ')' || ch === ']') {
        depth--;
      } else if (ch === ':' && depth === 0) {
        if (selector.charAt(i + 1) === ':' ||
            /^:(before|after|first-line|first-letter)(?![\w-])/i.test(selector.slice(i))) return i;
      }
    }
    return selector.length;
  }

  function outsideNativeDark(selectorText) {
    return splitSelectors(selectorText).map(function (selector) {
      var at = pseudoElementAt(selector);
      return selector.slice(0, at) + OUTSIDE_NATIVE_DARK + selector.slice(at);
    }).join(', ');
  }

  function buildDarkCss() {
    var copies = [];
    var hasPanel = false;
    eachStyleRule(function (rule, prefix, suffix) {
      if (!hasPanel && NATIVE_DARK_PANEL.test(rule.selectorText)) hasPanel = true;
      var sheet = rule.parentStyleSheet;
      var d = darkDeclarations(rule.style, (sheet && sheet.href) || document.baseURI);
      if (d.normal.length || d.important.length) {
        copies.push({ prefix: prefix, selector: rule.selectorText, suffix: suffix, decls: d });
      }
    });

    // Whether the app has a panel to leave alone is only known once the walk
    // is done, so the selectors are written after it.
    var normal = [];
    var important = [];
    copies.forEach(function (copy) {
      var open = copy.prefix + (hasPanel ? outsideNativeDark(copy.selector) : copy.selector) + '{';
      var close = '}' + copy.suffix;
      if (copy.decls.normal.length) normal.push(open + copy.decls.normal.join(';') + close);
      if (copy.decls.important.length) important.push(open + copy.decls.important.join(';') + close);
    });
    var out = keepLastCopies(normal.concat(important));
    log('dark mode: wrote ' + out.length + ' rules');
    return darkBaseTop() + '\n' + out.join('\n') + '\n' + darkBaseBottom();
  }

  var darkEl = null;
  var darkOn = false;
  var darkBuiltAt = null;

  function refreshDark() {
    if (!darkOn || !darkEl) return;
    var signature = sheetSignature();
    if (signature === darkBuiltAt) return;
    darkBuiltAt = signature;
    darkEl.textContent = buildDarkCss();
  }

  function setDark(on, remember) {
    darkOn = !!on;
    if (darkOn) {
      if (!darkEl) darkEl = makeStyle(DARK_ID);
      darkBuiltAt = null;
      refreshDark();
    }
    if (darkEl) darkEl.disabled = !darkOn;
    if (document.documentElement) {
      document.documentElement.classList[darkOn ? 'add' : 'remove']('cm-helper-dark');
    }
    if (remember !== false) {
      CONFIG.darkMode = darkOn;
      saveConfig();
    }
    log('dark mode', darkOn ? 'on' : 'off');
  }

  // ------------------------------------------------- settings menu item

  // On 13.x the dropdown entries are absolutely positioned against the same
  // right edge, so two of them land on top of each other. Ours takes the first
  // row and Logout moves down one, which also puts Settings before Logout.
  //
  // Measures what the entry wants on one line. The sweep runs while the dropdown
  // is shut, where the entries have no box at all and a measurement comes back
  // zero, so the element is laid out with visibility hidden just long enough to
  // read it. Nothing is painted: the styles go back in the same synchronous
  // block. Any pinned width is cleared first, or the previous measurement would
  // be measured again.
  function measureBox(el) {
    var width = el.style.width;
    el.style.width = 'auto';
    el.style.whiteSpace = 'nowrap';

    var rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      var display = el.style.display;
      var visibility = el.style.visibility;
      el.style.visibility = 'hidden';
      el.style.display = 'block';
      rect = el.getBoundingClientRect();
      el.style.display = display;
      el.style.visibility = visibility;
    }
    var out = { width: rect.width, height: rect.height };
    el.style.width = width;
    return out;
  }

  function positionUserMenuItem(node, logout) {
    if (window.getComputedStyle(node).position !== 'absolute') return; // 11.x flow layout

    // This runs again whenever the dropdown opens, so it must work from where
    // Logout started, not where it was last put. Reading the live value on a
    // second pass stacked our entry onto the already-shifted Logout and put
    // both on the same row.
    var top;
    if (logout.getAttribute('data-streamliner-base-top') === null) {
      top = parseFloat(window.getComputedStyle(logout).top);
      if (!isFinite(top)) return;
      logout.setAttribute('data-streamliner-base-top', String(top));
    } else {
      top = parseFloat(logout.getAttribute('data-streamliner-base-top'));
      if (!isFinite(top)) return;
    }

    // Measure both before touching either, or the first width written changes
    // what the second one measures.
    var ours = measureBox(node);
    var theirs = measureBox(logout);
    var height = theirs.height || ours.height;
    if (!height) return;

    node.style.top = top + 'px';
    logout.style.top = (top + height) + 'px';

    // Neither entry may wrap. Without this the label breaks onto a second line
    // and the dropdown clips it.
    node.style.whiteSpace = 'nowrap';
    logout.style.whiteSpace = 'nowrap';

    // Both entries are anchored to the same right edge and sized to their own
    // text, so they came out ragged rather than reading as one dropdown panel.
    // Give both the width of the wider one.
    var width = Math.max(ours.width, theirs.width);
    if (!width) return;
    node.style.boxSizing = 'border-box';
    node.style.width = width + 'px';
    logout.style.boxSizing = 'border-box';
    logout.style.width = width + 'px';
  }

  // The width is pinned from a measurement, and at install time the page is
  // often still using a fallback font. Roboto then arrives wider than what was
  // measured, and the label overflows the width it was given. Measuring again
  // once the fonts have settled is the fix.
  var fontsWatched = false;

  function remeasureUserMenuItem() {
    var node = document.querySelector('[data-streamliner-usermenu]');
    if (!node) return;
    var logout = null;
    var candidates = document.querySelectorAll('a.logout, a[href="#logout"]');
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i].closest('[data-streamliner-usermenu]')) continue;
      logout = candidates[i];
      break;
    }
    if (logout) positionUserMenuItem(node, logout);
  }

  function watchFonts() {
    if (fontsWatched || !document.fonts || !document.fonts.ready) return;
    fontsWatched = true;
    document.fonts.ready.then(function () {
      remeasureUserMenuItem();
      // A late webfont changes the compact menu labels too.
      if (CONFIG.textOnlyPinnedMenu) applyPinnedMenu();
    })['catch'](function () { /* no font API guarantees */ });
  }

  // The top-right dropdown is the one place that exists on both versions, so it
  // is the reliable way in. 11.07 builds it as li.userSettings > ul > li holding
  // Personal Settings, Logout and more. 13.50 builds it as a flat .system-menu
  // holding only Logout. Cloning the logout entry rather than building one means
  // the new item inherits whichever of those two shapes the page actually uses.
  function installUserMenuItem() {
    if (document.querySelector('[data-streamliner-usermenu]')) return;

    // Our own clone keeps the logout classes, so skip anything inside it.
    var logout = null;
    var candidates = document.querySelectorAll('a.logout, a[href="#logout"]');
    for (var c = 0; c < candidates.length; c++) {
      if (candidates[c].closest('[data-streamliner-usermenu]')) continue;
      logout = candidates[c];
      break;
    }
    if (!logout || !logout.parentElement) return;

    var source = logout.parentElement.tagName === 'LI' ? logout.parentElement : logout;
    var node = source.cloneNode(true);
    node.setAttribute('data-streamliner-usermenu', 'true');
    node.setAttribute('data-cm-helper', 'true');

    var a = node.tagName === 'A' ? node : node.querySelector('a');
    if (!a) return;

    // The cloned logout icon would be misleading, but removing it pulls the
    // label left of where Logout's label sits. Hiding it keeps the box, so the
    // two labels line up the way menu entries should.
    var icons = a.querySelectorAll('svg, img');
    for (var i = 0; i < icons.length; i++) icons[i].style.visibility = 'hidden';

    a.setAttribute('href', '#');
    a.setAttribute('title', settingsLabel());
    a.setAttribute('aria-label', settingsLabel());
    a.removeAttribute('data-test');
    // Keep the logout classes. On 13.50 the dropdown is shown by toggling a
    // class on .system-menu, and the rules that hide the entry until it opens
    // are written against .logout. Stripping the class left the new item
    // permanently visible in the header bar instead of inside the dropdown.
    // Nothing is inherited behaviourally: cloneNode does not copy listeners,
    // the href is neutralised, and the capture-phase handler below stops the
    // event before any delegated logout handler can see it.

    var span = a.querySelector('span');
    if (span) span.textContent = settingsLabel();
    else a.textContent = settingsLabel();

    a.addEventListener('click', function (e) {
      e.preventDefault();
      // The clone keeps the logout classes, so the event must not reach the
      // app's own handlers. That also stops whatever would close the menu, so
      // close it here: 13.x holds the dropdown open with a class, and 11.x and
      // 12.00 open theirs on hover, where blurring is enough.
      // Both calls: stopPropagation keeps the event from delegated handlers up
      // the tree, which is how 11.07 and 12.00 bind logout. It does nothing to
      // a handler bound to this very element, and the immediate form does.
      e.stopPropagation();
      e.stopImmediatePropagation();
      for (var n = a; n && n !== document.body; n = n.parentElement) {
        if (n.classList && n.classList.contains('open')) n.classList.remove('open');
      }
      if (a.blur) a.blur();
      openSettings();
    }, true);

    source.parentNode.insertBefore(node, source);
    positionUserMenuItem(node, logout);

    // Opening the dropdown is the last moment before anyone sees it, so take
    // the measurement again there. This is what recovers the width if the
    // fonts, the zoom or the label changed after the entry was built.
    if (source.parentNode) {
      source.parentNode.addEventListener('click', function () {
        nativeSetTimeout(remeasureUserMenuItem, 0);
      }, true);
    }

    log('settings item added to the user menu');
  }

  // ------------------------------------------------------- settings panel

  var panel = null;

  // A setting shown without opening anything gets a proper name. The advanced
  // fields keep their config key, because that is what you would type in the
  // file or from the console.
  var FIELD_LABELS = {
    searchHotkey: 'Search Hotkey',
    networkActivityStorageMode: 'Event storage'
  };

  var FIELD_NOTES = {
    speedFactor: 'Higher is faster. 1 turns animation scaling off.',
    scaleTimeouts: 'Also speeds up dialogs and menus on 13.x. Affects app timers, so try it before leaving it on.',
    fixSignIn: '11.x needs it for the button, 13.50 for Enter.',
    pinnedMenuWidth: 'Wider menus take width from the page content.',
    listFilterHeight: 'How tall a filter list may get before it scrolls.',
    channelPickerWidth: 'Content Manager\'s own width is 200px.',
    templateUsageConcurrency: 'How many usage counts or names to fetch at once. Higher is faster and leans harder on the server.',
    usageNameCount: 'How many names to list after each count, such as 2 Playlists (A, B). 0 lists none.',
    searchHotkey: 'A key on its own, or with modifiers: "/", "cmd+k", "ctrl+k", "alt+s".',
    darkMode: 'Applies as soon as you save.',
    showHostBadge: 'Adds the host badge to the login page.',
    hostInTitle: 'Puts the host in the tab title, in front of the page name.',
    darkModeInvertLogos: 'Keeps logos other than Scala\'s legible on a dark page. A saturated mark comes back lighter.',
    networkActivityStorageMode: 'Store all data lets you change filters later, but can use a lot of browser memory on busy servers. Store only filtered data keeps events matching the active filter; changing or clearing it discards other saved events.'
  };

  // The panel is grouped by feature. Each group has a master switch on its
  // header row, a line saying what the feature does, and an Advanced expander
  // holding the detail. searchHotkey is the one setting worth seeing without
  // opening anything, because it is the one people actually change.
  //
  // Speedup has no boolean of its own, so its master is speedFactor: 1 means
  // off. Turning it back on restores the shipped factor.
  var SETTING_GROUPS = [
    {
      title: 'Dark Mode',
      master: 'darkMode',
      blurb: 'Renders Content Manager using a dark mode theme. (Some images and other ' +
             'areas still need to be refined.)',
      advanced: ['darkModeInvertLogos']
    },
    {
      title: 'UI Transition Speed',
      master: 'speedFactor',
      masterKind: 'factor',
      blurb: 'Reduces or eliminates the delays introduced by Content Manager\'s UX ' +
             'transition animations.',
      advanced: ['speedFactor', 'scaleJquery', 'scaleCss', 'scaleWebAnimations',
                 'scaleTimeouts', 'timeoutCeilingMs']
    },
    {
      title: 'Text Only Compact Menus',
      master: 'textOnlyPinnedMenu',
      blurb: '(Content Manager 12.70 and up) Docks Content Manager\'s side menus as ' +
             'compact text columns. On 13.x, keeps its compact side menus open, with ' +
             'text labels and section headers, which are easier to identify than the ' +
             'original icons-only.',
      advanced: ['pinnedMenuWidth', 'pinnedHoverColor', 'labelOverrides']
    },
    {
      title: 'Section Links',
      master: 'sectionLinks',
      blurb: '(Content Manager 13.x) The side-menu entry for the section you are in, ' +
             'such as Playlists, stays a link while you are deeper in that section. It ' +
             'takes you back to the section\'s list.',
      advanced: []
    },
    {
      title: 'List Filters',
      master: 'scrollListFilters',
      blurb: 'The various list filters only show the first several entries, with the rest ' +
             'hidden behind Show More. Now all choices are shown initially, in a box that ' +
             'scrolls.',
      advanced: ['listFilterHeight']
    },
    {
      title: 'Search Suggestions',
      master: 'fixSearchSuggestions',
      blurb: 'Fixes a range of misbehaviors in the search box\'s suggestions, such as a ' +
             'search using a media name or category you never picked. Enter searches for ' +
             'what you typed. Down opens the suggestions, arrow keys or a click pick one, ' +
             'and Tab leaves the box without picking.',
      advanced: []
    },
    {
      title: 'Template Usage',
      master: 'templateUsage',
      blurb: 'Adds a Used: count to items in the template list, that links to those ' +
             'messages.',
      advanced: ['templateUsageConcurrency']
    },
    {
      title: 'Bypass Usage Dialog',
      master: 'bypassUsageDialog',
      blurb: 'Breaks a Used: count into its parts in the list, such as 2 Channels and ' +
             '1 Message. Each part links straight to what it counts, instead of via the ' +
             'Usage Dialog, and names the first few of them, each a link to that item.',
      advanced: ['usageNameCount']
    },
    {
      title: 'Timeslot Playlist Link',
      master: 'timeslotPlaylistLink',
      blurb: 'The Timeslot Properties dialog links to its playlist again. Content ' +
             'Manager shows the name as plain text to a user who belongs to no ' +
             'workgroup, even when that user can open the playlist.',
      advanced: []
    },
    {
      title: 'Non-Scheduled Content',
      master: 'nonScheduledContent',
      blurb: 'A channel\'s Non-Scheduled Content tab links to its playlist, and reads ' +
             'Non-Scheduled Content (1) while a playlist is set, the way the tabs ' +
             'beside it show their counts.',
      advanced: []
    },
    {
      title: 'Frame List',
      master: 'frameList',
      blurb: 'The schedule page lists a channel\'s frames by name under the frame map, ' +
             'each one a click away, in place of the Select a Different Frame dialog. ' +
             'A frame hidden behind another on the map is easy to reach.',
      advanced: []
    },
    {
      title: 'Player Generate Plan',
      master: 'playerGeneratePlan',
      blurb: 'Player Properties shows a Generate Plan button when there are no unsaved ' +
             'changes, so you need not go back to the player list to generate the plan.',
      advanced: []
    },
    {
      title: 'Player Metadata Columns',
      master: 'playerMetadataColumnsEnabled',
      blurb: 'Adds selectable metadata columns and sorting to the Players page. ' +
             'Choose individual fields in Players > View Settings.',
      advanced: []
    },
    {
      title: 'RustDesk Links',
      master: 'rustDeskLinks',
      blurb: 'Adds a RustDesk link beside each player with a RustDesk ID (or RD) metadata ' +
             'value or an RD: token in its description. Metadata takes priority.',
      advanced: []
    },
    {
      title: 'Network Activity Shortcut and Filters',
      master: 'networkActivityFilters',
      blurb: 'Adds Network Activity directly below Player Problems in the compact left menu, ' +
             'and player-name and message-type filters to the dialog. Events are kept ' +
             'while the dialog is open, and matching events can be exported as CSV.',
      always: ['networkActivityStorageMode'],
      advanced: []
    },
    {
      title: 'Extended UserActivity',
      master: 'extendedUserActivity',
      blurb: 'Shows the item names Scala includes in each User Activity reference, and ' +
             'marks names that Scala omitted or shortened in its response.',
      advanced: []
    },
    {
      title: 'Wide Channel Pickers',
      master: 'wideChannelPicker',
      blurb: 'Player Properties shows wider channel pickers, so a long channel name ' +
             'fits in full.',
      advanced: ['channelPickerWidth']
    },
    {
      title: 'Text Selection Fix',
      master: 'fixTextSelection',
      blurb: 'Once you click in a channel\'s schedule, Content Manager stops you selecting ' +
             'text anywhere, and Command-A or Ctrl-A fails even in a search box, until you ' +
             'reload. This undoes that as soon as you let go of the mouse.',
      advanced: []
    },
    {
      title: 'Open Workgroup Root',
      master: 'expandWorkgroupRoot',
      blurb: 'Workgroup trees open with Root expanded, so the first level of ' +
             'workgroups shows without a click. This applies wherever you pick ' +
             'workgroups, and on System > Workgroups.',
      advanced: []
    },
    {
      title: 'Maintenance Files Fixes',
      master: 'maintenanceFilesFixes',
      blurb: 'Improves the file selection for a maintenance job\'s Install File task. It ' +
             'lists every file on one page, sorted without regard to case, and drops the ' +
             'warning icon on files in use. Upload opens the file chooser straight away, ' +
             'and a new upload is selected as soon as it appears. A task\'s Type list ' +
             'shows every choice without scrolling.',
      advanced: []
    },
    {
      title: 'Focus Search',
      master: 'focusSearch',
      blurb: 'Adds a keyboard shortcut to focus each page\'s search box.',
      always: ['searchHotkey'],
      advanced: []
    },
    {
      title: 'Page Keys',
      master: 'pageKeys',
      blurb: 'The < and > keys go to the previous and next page of any paged list, ' +
             'or of the open dialog. The pager\'s < and > buttons say so in their tooltips.',
      advanced: []
    },
    {
      title: 'Host Identification',
      // No single boolean owns this one, so the master is both sub-options at
      // once: off turns both off, on restores both.
      masterKind: 'any',
      masterKeys: ['showHostBadge', 'hostInTitle'],
      blurb: 'Shows the URL of this Content Manager on the login page and on the tab ' +
             'title. Useful if you\'re working with multiple instances.',
      advanced: ['showHostBadge', 'hostInTitle', 'hostBadgeSize']
    },
    {
      title: 'Login Button Fix',
      master: 'fixSignIn',
      blurb: 'Fixes a problem where autofill, for example from a password manager, can\'t ' +
             'log in because Content Manager doesn\'t re-enable the disabled Login button ' +
             'in all cases. On 13.50 it also makes Enter sign in, so a password manager ' +
             'that submits with Enter works.',
      advanced: []
    },
    {
      title: 'Debug',
      master: 'debug',
      blurb: 'Logs what the extension patched to the console, prefixed with [streamliner].',
      advanced: []
    }
  ];

  function overridesToText(obj) {
    var lines = [];
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) lines.push(k + ' = ' + obj[k]);
    }
    return lines.join('\n');
  }

  function textToOverrides(text) {
    var out = {};
    String(text).split('\n').forEach(function (line) {
      var i = line.indexOf('=');
      if (i < 1) return;
      var k = line.slice(0, i).trim();
      var v = line.slice(i + 1).trim();
      if (k && v) out[k] = v;
    });
    return out;
  }

  function closeSettings() {
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    panel = null;
  }

  // The extension icon, inlined. A userscript has no extension URL to point at,
  // and the content script runs in the MAIN world where chrome.runtime does not
  // exist either, so the artwork has to travel inside this file.
  //
  // It goes in as a real <svg> element, not an <img> with a data: URI. 13.50
  // serves default-src 'self' with no data: in img-src, so a data: image is
  // refused and draws as a broken icon. 11.07 sends no such policy, which is why
  // this looked fine there. An inline <svg> is not an img-src fetch at all.
  //
  // This is icons/icon.svg with its formatting newlines collapsed to spaces,
  // which renders identically. The gradient ids are namespaced in the build
  // script because they land in Content Manager's own document here. Keep the
  // two in step: regenerate with icons/build-icons.py if the artwork changes.
  var ICON_SVG = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">',
    ' <defs>',
    '<linearGradient id="streamliner-icon-g0" x1="0" y1="0" x2="1" y2="0">',
    '<stop offset="0" stop-color="#fff" stop-opacity="0"/>',
    '<stop offset="0.85" stop-color="#fff" stop-opacity="0.5"/>',
    '</linearGradient>',
    '<linearGradient id="streamliner-icon-g1" x1="0" y1="0" x2="1" y2="0">',
    '<stop offset="0" stop-color="#fff" stop-opacity="0"/>',
    '<stop offset="0.85" stop-color="#fff" stop-opacity="0.7"/>',
    '</linearGradient>',
    '<linearGradient id="streamliner-icon-g2" x1="0" y1="0" x2="1" y2="0">',
    '<stop offset="0" stop-color="#fff" stop-opacity="0"/>',
    '<stop offset="0.85" stop-color="#fff" stop-opacity="0.92"/>',
    '</linearGradient></defs> ',
    '<rect x="2" y="2" width="124" height="124" rx="28" fill="#3F454D"/> ',
    '<rect x="13" y="46.3" width="76.9" height="8" rx="4.0" fill="url(#streamliner-icon-g0)"/>',
    '<rect x="13" y="65.3" width="57.9" height="8" rx="4.0" fill="url(#streamliner-icon-g1)"/>',
    '<rect x="13" y="84.3" width="44.3" height="8" rx="4.0" fill="url(#streamliner-icon-g2)"/>',
    ' ',
    '<g transform="translate(76.35,69.65) rotate(45) scale(1.1)" fill="#fff" stroke="#3F454D" stroke-width="9" paint-order="stroke">',
    ' ',
    '<path d="M -11,-35 A 11,11 0 0 1 11,-35 L 6.5,1 A 6.5,6.5 0 0 1 -6.5,1 Z"/>',
    '<circle cx="0" cy="24" r="8.5"/> </g> </svg>'
  ].join('');

  // opts.welcome marks the one time the panel opens unasked, after the first
  // sign-in on a server. It then says how to get back to it.
  // opts.values is what the form starts from. Reset passes the defaults, so
  // the form shows them without anything being saved until Save.
  function openSettings(opts) {
    if (panel) return;
    if (!document.body) return;
    var welcome = !!(opts && opts.welcome === true);
    var values = (opts && opts.values) || CONFIG;

    panel = document.createElement('div');
    panel.setAttribute('data-cm-helper', 'true');
    // The panel is built from inline styles, and the dark sheet's !important
    // rules still reach any element here that one of the app's selectors
    // happens to match. So it picks a palette of its own for each mode rather
    // than relying on the sheet leaving it alone.
    var skin = darkOn
      ? { card: '#1f2124', text: '#e8e8e8', muted: '#9a9a9a', line: '#34373b',
          field: '#141517', fieldLine: '#4a4d52', button: '#2a2d31', buttonLine: '#4a4d52' }
      : { card: '#ffffff', text: '#1a1a1a', muted: '#666666', line: '#e3e3e3',
          field: '#ffffff', fieldLine: '#cccccc', button: '#f5f5f5', buttonLine: '#cccccc' };

    panel.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.55);' +
      'display:flex;align-items:center;justify-content:center;color:' + skin.text + ';' +
      'font:13px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;';

    var card = document.createElement('div');
    card.setAttribute('data-cm-helper', 'true');
    card.style.cssText = 'background:' + skin.card + ';color:' + skin.text + ';border-radius:8px;' +
      'width:min(560px,92vw);max-height:86vh;overflow:auto;' +
      'box-shadow:0 12px 48px rgba(0,0,0,.5);padding:0;';

    var head = document.createElement('div');
    // The right padding is the icon's room. Without it a long host name in the
    // scope line runs under the mark.
    head.style.cssText = 'padding:16px 72px 16px 20px;border-bottom:1px solid ' + skin.line + ';' +
      'position:sticky;top:0;background:' + skin.card + ';';
    var title = document.createElement('div');
    title.style.cssText = 'font-size:15px;font-weight:650';
    title.textContent = 'Streamliner for Scala Content Manager Settings';
    head.appendChild(title);

    var version = document.createElement('div');
    version.style.cssText = 'color:' + skin.muted + ';font-size:12px;margin-top:2px';
    version.textContent = 'Version ' + VERSION;
    head.appendChild(version);

    // textContent, not innerHTML: the host comes from the address bar.
    var scope = document.createElement('div');
    scope.style.cssText = 'color:' + skin.muted + ';font-size:12px';
    scope.textContent = '(Settings apply to ' + window.location.host + ' only)';
    head.appendChild(scope);

    if (welcome) {
      var hint = document.createElement('div');
      hint.style.cssText = 'font-size:12px;margin-top:8px';
      hint.textContent = 'To return to this settings dialog, click your username in Content ' +
        'Manager\'s upper-right, and select the ' + settingsLabel() + ' entry that is added ' +
        'to that drop-down.';
      head.appendChild(hint);
    }

    // Sticky counts as positioned, so this anchors to the header without the
    // header needing to be restructured. Decorative: the title already names it.
    var mark = document.createElement('span');
    mark.setAttribute('data-cm-helper', 'true');
    mark.setAttribute('aria-hidden', 'true');
    mark.style.cssText = 'position:absolute;top:14px;right:20px;width:40px;height:40px;';
    mark.innerHTML = ICON_SVG;
    // The file carries width and height of 128 for the PNG build. Inline, the
    // box is 40, so let the viewBox do the scaling.
    var markSvg = mark.firstChild;
    if (markSvg && markSvg.setAttribute) {
      markSvg.setAttribute('width', '40');
      markSvg.setAttribute('height', '40');
    }
    head.appendChild(mark);
    card.appendChild(head);

    var body = document.createElement('div');
    body.style.cssText = 'padding:8px 20px 4px';
    card.appendChild(body);

    var inputs = {};

    var overridesField = null;
    var masters = [];

    function row(label, control, note, container) {
      var wrap = document.createElement('label');
      wrap.style.cssText = 'display:flex;gap:12px;align-items:flex-start;padding:8px 0;' +
        'border-bottom:1px solid ' + skin.line + ';';
      var left = document.createElement('div');
      left.style.cssText = 'flex:1;min-width:0';
      left.innerHTML = '<div style="font-weight:550">' + label + '</div>' +
        (note ? '<div style="color:' + skin.muted + ';font-size:12px;margin-top:1px">' + note + '</div>' : '');
      wrap.appendChild(left);
      var right = document.createElement('div');
      right.style.cssText = 'flex:0 0 auto;padding-top:1px';
      right.appendChild(control);
      wrap.appendChild(right);
      container.appendChild(wrap);
    }

    function field(key, container) {
      if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) return;
      var note = FIELD_NOTES[key] || '';

      if (key === 'labelOverrides') {
        var label = document.createElement('div');
        label.style.cssText = 'padding:8px 0 0;font-weight:550';
        label.innerHTML = 'labelOverrides<div style="font-weight:400;color:' + skin.muted +
          ';font-size:12px;margin-top:1px">One per line, ' +
          '<code>Item id or full label = Short label</code></div>';
        container.appendChild(label);

        overridesField = document.createElement('textarea');
        overridesField.value = overridesToText(values.labelOverrides || {});
        overridesField.rows = 6;
        overridesField.style.cssText = 'width:100%;box-sizing:border-box;margin:6px 0 4px;padding:8px;' +
          'border:1px solid ' + skin.fieldLine + ';border-radius:4px;background:' + skin.field +
          ';color:' + skin.text + ';font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace';
        container.appendChild(overridesField);
        return;
      }

      var val = values[key];
      if (key === 'networkActivityStorageMode') {
        var storageSelect = document.createElement('select');
        [['all', 'Store all data'], ['filtered', 'Store only filtered data']].forEach(function (choice) {
          var option = document.createElement('option');
          option.value = choice[0];
          option.textContent = choice[1];
          storageSelect.appendChild(option);
        });
        storageSelect.value = val === 'filtered' ? 'filtered' : 'all';
        storageSelect.style.cssText = 'max-width:210px;padding:4px 6px;border:1px solid ' +
          skin.fieldLine + ';border-radius:4px;background:' + skin.field + ';color:' + skin.text;
        inputs[key] = storageSelect;
        row(FIELD_LABELS[key] || key, storageSelect, note, container);
        return;
      }
      var el = document.createElement('input');
      if (typeof val === 'boolean') {
        el.type = 'checkbox';
        el.checked = val;
        el.style.cssText = 'width:16px;height:16px';
      } else if (typeof val === 'number') {
        el.type = 'number';
        el.value = val;
        el.step = 'any';
        el.style.cssText = 'width:88px;padding:3px 6px;border:1px solid ' + skin.fieldLine +
          ';border-radius:4px;font:inherit;background:' + skin.field + ';color:' + skin.text;
      } else {
        el.type = 'text';
        el.value = val;
        el.style.cssText = 'width:150px;padding:3px 6px;border:1px solid ' + skin.fieldLine +
          ';border-radius:4px;font:inherit;background:' + skin.field + ';color:' + skin.text;
      }
      inputs[key] = el;
      row(FIELD_LABELS[key] || key, el, note, container);
    }

    var placed = {};

    SETTING_GROUPS.forEach(function (group) {
      // header row: the feature's name, and the switch that turns it off
      var header = document.createElement('div');
      header.style.cssText = 'display:flex;align-items:center;gap:12px;margin:20px 0 0;' +
        'padding-bottom:6px;border-bottom:1px solid ' + skin.line + ';';

      var heading = document.createElement('div');
      heading.textContent = group.title;
      heading.style.cssText = 'flex:1;font-size:12px;font-weight:700;letter-spacing:.05em;' +
        'text-transform:uppercase;color:' + skin.muted + ';';
      header.appendChild(heading);

      var master = document.createElement('input');
      master.type = 'checkbox';
      master.style.cssText = 'width:16px;height:16px;margin:0;flex:0 0 auto';
      if (group.masterKind === 'factor') {
        master.checked = Number(values[group.master]) > 1;
      } else if (group.masterKind === 'any') {
        master.checked = group.masterKeys.some(function (key) { return !!values[key]; });
      } else {
        master.checked = !!values[group.master];
      }
      header.appendChild(master);
      masters.push({ group: group, input: master });
      if (group.master) placed[group.master] = true;
      body.appendChild(header);

      var blurb = document.createElement('div');
      blurb.textContent = group.blurb;
      blurb.style.cssText = 'color:' + skin.muted + ';font-size:12px;line-height:1.45;margin:7px 0 2px';
      body.appendChild(blurb);

      (group.always || []).forEach(function (key) {
        placed[key] = true;
        field(key, body);
      });

      var advanced = (group.advanced || []).filter(function (key) {
        return Object.prototype.hasOwnProperty.call(DEFAULTS, key);
      });
      if (!advanced.length) return;

      var details = document.createElement('details');
      details.style.cssText = 'margin:2px 0 0';
      var summary = document.createElement('summary');
      // The native marker does not show here, so the triangle is drawn. Borders
      // rather than a glyph: no font can fail to have it, and it takes the
      // summary's own colour. display:flex also guarantees no second marker,
      // because only a list-item has one.
      summary.style.cssText = 'cursor:pointer;font-size:12px;color:#1a6cff;padding:6px 0;' +
        'display:flex;align-items:center;gap:7px;list-style:none;' +
        '-webkit-user-select:none;user-select:none';
      var arrow = document.createElement('span');
      arrow.style.cssText = 'flex:0 0 auto;width:0;height:0;border-left:5px solid currentColor;' +
        'border-top:4px solid transparent;border-bottom:4px solid transparent;' +
        'transition:transform 120ms ease-out';
      summary.appendChild(arrow);
      var caption = document.createElement('span');
      caption.textContent = 'Advanced';
      summary.appendChild(caption);
      details.appendChild(summary);
      details.addEventListener('toggle', function () {
        arrow.style.transform = details.open ? 'rotate(90deg)' : '';
      });
      var inner = document.createElement('div');
      // Inset, so the detail reads as belonging to the expander above it rather
      // than to the section.
      inner.style.cssText = 'padding-left:17px';
      details.appendChild(inner);
      body.appendChild(details);

      advanced.forEach(function (key) {
        placed[key] = true;
        field(key, inner);
      });
    });

    // Anything not placed still renders, so a new setting cannot go missing.
    var leftovers = Object.keys(DEFAULTS).filter(function (key) { return !placed[key]; });
    if (leftovers.length) {
      var otherHead = document.createElement('div');
      otherHead.textContent = 'Other';
      otherHead.style.cssText = 'margin:20px 0 0;padding-bottom:6px;border-bottom:1px solid ' +
        skin.line + ';font-size:12px;font-weight:700;letter-spacing:.05em;' +
        'text-transform:uppercase;color:' + skin.muted + ';';
      body.appendChild(otherHead);
      leftovers.forEach(function (key) { field(key, body); });
    }

    var foot = document.createElement('div');
    foot.style.cssText = 'padding:14px 20px;border-top:1px solid ' + skin.line + ';display:flex;' +
      'gap:8px;justify-content:flex-end;position:sticky;bottom:0;background:' + skin.card + ';';

    function button(text, primary) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.style.cssText = 'padding:7px 14px;border-radius:5px;font:inherit;cursor:pointer;' +
        (primary ? 'background:#1a6cff;color:#fff;border:1px solid #1a6cff;'
                 : 'background:' + skin.button + ';color:' + skin.text +
                   ';border:1px solid ' + skin.buttonLine + ';');
      return b;
    }

    var reset = button('Reset to defaults');
    var allOff = button('Turn all off');
    var cancel = button('Cancel');
    var save = button('Save', true);

    reset.addEventListener('click', function () {
      // Only the form goes back to the defaults. Nothing is saved until Save,
      // so Cancel after a Reset still leaves the settings as they were. Every
      // setting is on the form, so Save then writes every default.
      closeSettings();
      openSettings({ welcome: welcome, values: cloneValue(DEFAULTS) });
    });
    // Like Reset, only the form changes until Save. Only the master switches go
    // off, and Save turns each feature off its own way. The advanced values
    // stay, so switching a feature back on later finds them as they were.
    allOff.addEventListener('click', function () {
      masters.forEach(function (entry) { entry.input.checked = false; });
    });
    cancel.addEventListener('click', closeSettings);
    save.addEventListener('click', function () {
      Object.keys(inputs).forEach(function (key) {
        var el = inputs[key];
        if (el.type === 'checkbox') CONFIG[key] = el.checked;
        else if (el.type === 'number') {
          var n = parseFloat(el.value);
          if (isFinite(n)) CONFIG[key] = n;
        } else CONFIG[key] = el.value;
      });
      // Masters win over the advanced field they govern, so switching a feature
      // off cannot be undone by a stale number left in the expander.
      masters.forEach(function (entry) {
        if (entry.group.masterKind === 'factor') {
          if (!entry.input.checked) CONFIG[entry.group.master] = 1;
          else if (Number(CONFIG[entry.group.master]) <= 1) {
            CONFIG[entry.group.master] = DEFAULTS[entry.group.master];
          }
        } else if (entry.group.masterKind === 'any') {
          var on = entry.input.checked;
          var anySet = entry.group.masterKeys.some(function (key) { return !!CONFIG[key]; });
          entry.group.masterKeys.forEach(function (key) {
            if (!on) CONFIG[key] = false;
            else if (!anySet) CONFIG[key] = DEFAULTS[key];
          });
        } else {
          CONFIG[entry.group.master] = entry.input.checked;
        }
      });
      if (overridesField) CONFIG.labelOverrides = textToOverrides(overridesField.value);
      if (CONFIG.darkMode !== darkOn) setDark(CONFIG.darkMode);
      saveConfig();
      closeSettings();
      applyAll();
    });

    foot.appendChild(reset);
    foot.appendChild(allOff);
    foot.appendChild(cancel);
    foot.appendChild(save);
    card.appendChild(foot);
    panel.appendChild(card);

    panel.addEventListener('click', function (e) { if (e.target === panel) closeSettings(); });
    document.body.appendChild(panel);
  }

  // Re-applies everything that can change without a reload.
  function applyAll() {
    if (styleEl) styleEl.textContent = '';
    applyCssScaling();
    // A patch can be installed late, which is how a speed switch takes effect
    // without a reload. Taking one out is what cannot be done, so the wrappers
    // read the config on every call instead.
    if (CONFIG.scaleJquery) installJqueryPatch();
    if (CONFIG.scaleWebAnimations) patchWebAnimations();
    if (CONFIG.scaleTimeouts) patchTimeouts();
    // Always torn down: the sweep rebuilds it when the feature is still on, and
    // labels are then recomputed from scratch.
    removePinnedMenu();
    // Only a stylesheet, so taking it out is the whole teardown.
    removeListFilters();
    removeChannelPicker();
    // Torn down only when it is off, unlike the two above. Those rebuild from
    // a stylesheet and cost nothing. This one would re-fetch every count, so
    // saving any setting at all would fire a request per used template. No
    // setting here changes a count, so the cache survives and the sweep
    // repaints from it.
    if (!CONFIG.templateUsage) removeTemplateUsage();
    // Dropped either way, because the bypass changes how the line reads. The
    // counts stay cached, so the sweep redraws both without a single request.
    else dropUsageLines();
    removeBypassUsage();
    // The prototype hooks stay and check the switch. Only the sheet goes.
    removeFilePicker();
    // Let the placeholder hint pick up a changed hotkey. Every box that carries
    // one, not just the first: a second box gets decorated as soon as it is the
    // visible one, and both can be in the DOM at once.
    var boxes = document.querySelectorAll('[data-cm-placeholder]');
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].setAttribute('placeholder', boxes[i].getAttribute('data-cm-placeholder'));
      boxes[i].removeAttribute('data-cm-placeholder');
    }
    cssBuiltAt = null;
    darkBuiltAt = null;
    sweep();
    remeasureUserMenuItem();
  }

  // -------------------------------------------------------------- hotkeys

  function isTypingTarget(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  function isVisible(el) {
    return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length));
  }

  // "/" on its own, or a combination such as "cmd+k", "ctrl+k", "alt+s".
  function parseHotkey(spec) {
    var parts = String(spec || '').split('+');
    var out = { ctrl: false, alt: false, shift: false, meta: false, key: '' };
    for (var i = 0; i < parts.length; i++) {
      var token = parts[i].trim().toLowerCase();
      if (!token) continue;
      if (token === 'ctrl' || token === 'control') out.ctrl = true;
      else if (token === 'alt' || token === 'option' || token === 'opt') out.alt = true;
      else if (token === 'shift') out.shift = true;
      else if (token === 'cmd' || token === 'command' || token === 'meta' || token === 'win') out.meta = true;
      else out.key = token;
    }
    return out.key ? out : null;
  }

  function hasModifier(hotkey) {
    return !!(hotkey && (hotkey.ctrl || hotkey.alt || hotkey.meta));
  }

  function matchesHotkey(e, hotkey) {
    if (!hotkey) return false;
    if (!!e.ctrlKey !== hotkey.ctrl) return false;
    if (!!e.altKey !== hotkey.alt) return false;
    if (!!e.metaKey !== hotkey.meta) return false;
    // Shift is only enforced when asked for. Plenty of keys, "/" and "?" among
    // them, need shift on some layouts and not on others.
    if (hotkey.shift && !e.shiftKey) return false;
    if ((e.key || '').toLowerCase() === hotkey.key) return true;
    // A Mac Option combination reports the character the layout produces, not
    // the letter that was pressed: Alt+S arrives as an es-zed. The physical key
    // still names itself, so fall back to that.
    if (hotkey.key.length !== 1 || !/^[a-z0-9]$/.test(hotkey.key)) return false;
    return e.code === (/[0-9]/.test(hotkey.key) ? 'Digit' : 'Key') + hotkey.key.toUpperCase();
  }

  function isMac() {
    return /Mac|iPhone|iPad|iPod/.test((navigator.platform || '') + ' ' + (navigator.userAgent || ''));
  }

  // "/" stays "/". "cmd+k" reads as the Mac glyphs, "ctrl+k" as Ctrl+K.
  function hotkeyLabel(spec) {
    var hotkey = parseHotkey(spec);
    if (!hotkey) return '';
    var mac = isMac();
    var parts = [];
    if (hotkey.ctrl) parts.push(mac ? '\u2303' : 'Ctrl');
    if (hotkey.alt) parts.push(mac ? '\u2325' : 'Alt');
    if (hotkey.shift) parts.push(mac ? '\u21e7' : 'Shift');
    if (hotkey.meta) parts.push(mac ? '\u2318' : 'Win');
    parts.push(hotkey.key.length === 1 ? hotkey.key.toUpperCase() : hotkey.key);
    return mac ? parts.join('') : parts.join('+');
  }

  // An open dialog, if there is one. The last in the document is the one on top.
  var DIALOG_SELECTOR = '.modalContainer .modal, .mdc-dialog--open';

  function openDialog() {
    var list = document.querySelectorAll(DIALOG_SELECTOR);
    for (var i = list.length - 1; i >= 0; i--) {
      if (isVisible(list[i])) return list[i];
    }
    return null;
  }

  // The box the hotkey would reach: the first visible, usable one. A dialog's
  // own box wins. The page behind it can have a visible box of its own, which
  // comes first in the document: the Players tab does, under Add Players.
  function searchTarget() {
    var dialog = openDialog();
    var list = dialog && dialog.querySelector(SEARCH_SELECTOR)
      ? dialog.querySelectorAll(SEARCH_SELECTOR)
      : document.querySelectorAll(SEARCH_SELECTOR);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!isVisible(el) || el.disabled || el.readOnly) continue;
      return el;
    }
    return null;
  }

  function focusSearch() {
    var el = searchTarget();
    if (!el) return false;
    el.focus();
    try {
      el.select();
    } catch (e) { /* not selectable */ }
    log('focused search box');
    return true;
  }

  // ------------------------------------------------------------ page keys

  // Every paged list, and every dialog that pages, uses one component,
  // components/list/paging: a div.paging of a.page links reading << < 1 2 3
  // > >>, above the list and again below it. A click on < or > asks the list
  // for that page, and a disabled one swallows its click. So the keys click
  // those links, and a page turned by key is the app's own page turn.
  //
  // The keys match the character typed, with Shift allowed: US keyboards
  // type < as Shift+comma, and German ones have a key of its own. Any other
  // modifier means a different shortcut. An open dialog is modal, so it
  // takes the keys, and when it has no pager they do nothing.
  var PAGE_KEYS = { '<': 'previous', '>': 'next' };

  function pagerLink(label) {
    var dialog = openDialog();
    var pagers = (dialog || document).querySelectorAll('div.paging');
    for (var i = 0; i < pagers.length; i++) {
      if (!isVisible(pagers[i])) continue;
      if (!dialog && pagers[i].closest(DIALOG_SELECTOR)) continue;
      var links = pagers[i].querySelectorAll('a.page');
      for (var k = 0; k < links.length; k++) {
        if (links[k].textContent.trim() === label) return links[k];
      }
    }
    return null;
  }

  function onPageKey(e) {
    if (!CONFIG.pageKeys || !PAGE_KEYS.hasOwnProperty(e.key)) return false;
    if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return false;
    var link = pagerLink(e.key);
    if (!link) return false;
    e.preventDefault();
    if (!link.classList.contains('disabled')) link.click();
    return true;
  }

  // The keys are named in the tooltips of the links they press, in the app's
  // own words for previous and next. A title the app set itself is left be.
  function applyPageKeyTitles() {
    var links = document.querySelectorAll('div.paging a.page');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var label = a.textContent.trim();
      var mine = a.hasAttribute('data-cm-title');
      if (!CONFIG.pageKeys || !PAGE_KEYS.hasOwnProperty(label)) {
        if (mine) {
          a.removeAttribute('title');
          a.removeAttribute('data-cm-title');
        }
        continue;
      }
      if (!mine && a.hasAttribute('title')) continue;
      var key = PAGE_KEYS[label];
      var wanted = appText(key, key === 'next' ? 'Next' : 'Previous') + ' (' + label + ')';
      if (a.getAttribute('title') !== wanted) a.setAttribute('title', wanted);
      if (!mine) a.setAttribute('data-cm-title', 'true');
    }
  }

  // Advertise the shortcut in the box itself, so it can be discovered.
  function decorateSearchBox() {
    if (!CONFIG.focusSearch) return;
    var label = hotkeyLabel(CONFIG.searchHotkey);
    if (!label) return;
    var el = searchTarget();
    if (!el) return;
    var base = el.getAttribute('data-cm-placeholder');
    if (base === null) {
      base = el.getAttribute('placeholder') || appText('search', 'Search');
      el.setAttribute('data-cm-placeholder', base);
    }
    // The app has no words for the hint, so outside English it is the key
    // alone, which reads the same in any language.
    var wanted = appIsEnglish() ? base + ' (' + label + ' to focus)' : base + ' [' + label + ']';
    if (el.getAttribute('placeholder') !== wanted) el.setAttribute('placeholder', wanted);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && panel) {
      // Consumed here, or the app also sees it and closes whatever it has open
      // underneath the panel.
      e.preventDefault();
      e.stopPropagation();
      closeSettings();
      return;
    }
    if (e.defaultPrevented || panel) return;
    if (onPageKey(e)) return;
    if (!CONFIG.focusSearch || !CONFIG.searchHotkey) return;

    var hotkey = parseHotkey(CONFIG.searchHotkey);
    if (!matchesHotkey(e, hotkey)) return;
    // A bare key must not steal what you are typing. A combination may.
    if (!hasModifier(hotkey) && isTypingTarget(e.target)) return;
    if (focusSearch()) e.preventDefault();
  }

  // ------------------------------------------------------------------ wire

  // Opens the settings once per server, right after the first sign-in. Anyone
  // who has saved settings already knows where they are, so that counts as
  // welcomed. Without working storage the flag could never stick, and the
  // panel would open on every load, so then it never opens at all.
  //
  // The user menu alone does not mean signed in. 12.00 renders it, Logout and
  // all, hidden inside the login page, so the settings entry is there too. The
  // sign-in button is what marks the login page on every version.
  var welcomeChecked = false;

  function onLoginPage() {
    return !!document.querySelector(SIGNIN_BUTTON) || /^#login\b/.test(location.hash);
  }

  function signedIn() {
    if (onLoginPage()) return false;
    return !!document.querySelector('[data-streamliner-usermenu]');
  }

  function welcomeOnce() {
    if (welcomeChecked || panel || !signedIn()) return;
    welcomeChecked = true;
    try {
      var store = window.localStorage;
      if (store.getItem(WELCOME_KEY)) return;
      var known = store.getItem(CONFIG_KEY) !== null;
      store.setItem(WELCOME_KEY, '1');
      if (store.getItem(WELCOME_KEY) !== '1' || known) return;
    } catch (e) {
      return;
    }
    log('first visit: opening the settings');
    openSettings({ welcome: true });
  }

  // Every helper sheet is !important, and so are some of the app's own rules.
  // At equal specificity the later sheet wins, so a sheet the app adds after
  // ours would beat it, and the feature would look switched off for no reason.
  // Whenever the set of app sheets changes, ours move to the end of <head>.
  // A move re-parses the sheet, so nothing moves when they are already last.
  var sheetsSeenAt = null;

  function keepHelperSheetsLast() {
    var signature = sheetSignature();
    if (signature === sheetsSeenAt) return;
    sheetsSeenAt = signature;
    var head = document.head;
    if (!head) return;
    var mine = document.querySelectorAll('style[data-cm-helper]');
    if (!mine.length) return;
    // "Last" means after every app stylesheet in head, and in head at all: a
    // sheet made at document-start can be sitting on <html>. Scripts and the
    // title after ours are neither here nor there, and the app appends those
    // all the time, so they must not count as a reason to move.
    var kids = head.children;
    var inPlace = true;
    var seenMine = false;
    for (var i = 0; inPlace && i < kids.length; i++) {
      var kid = kids[i];
      if (kid.getAttribute('data-cm-helper')) { seenMine = true; continue; }
      var isSheet = kid.tagName === 'STYLE' ||
        (kid.tagName === 'LINK' && /stylesheet/i.test(kid.getAttribute('rel') || ''));
      if (seenMine && isSheet) inPlace = false;
    }
    for (var m = 0; inPlace && m < mine.length; m++) {
      if (mine[m].parentNode !== head) inPlace = false;
    }
    if (inPlace) return;
    for (var k = 0; k < mine.length; k++) head.appendChild(mine[k]);
    log('moved ' + mine.length + ' helper sheets to the end of head');
  }

  // Each feature runs on its own, so one that throws on a version this code
  // has never seen cannot take the rest of the sweep down with it. Before this
  // one throw early in the sweep silently switched off everything after it,
  // on every sweep. A feature that keeps throwing is given up on for this page
  // load, and the console says so without needing debug on.
  var FEATURE_FAILURE_CAP = 3;
  var featureFailures = {};

  function runFeature(name, fn) {
    var failed = featureFailures[name] || 0;
    if (failed >= FEATURE_FAILURE_CAP) return;
    try {
      fn();
      featureFailures[name] = 0;
    } catch (e) {
      failed++;
      featureFailures[name] = failed;
      console.warn(TAG, name + ' failed' +
        (failed >= FEATURE_FAILURE_CAP ? ', giving up on it for this page load' : ''), e);
    }
  }

  var sweepQueued = false;

  function sweep() {
    sweepQueued = false;
    // First, before any sheet is rebuilt: a move re-parses a sheet, and so
    // does a rebuild, so moving first means the dark sheet is parsed once. A
    // sheet made later in this sweep is appended at the end regardless.
    runFeature('sheetOrder', keepHelperSheetsLast);
    if (CONFIG.scaleCss) runFeature('scaleCss', applyCssScaling);
    runFeature('pinnedMenu', applyPinnedMenu);
    runFeature('networkActivityMenu', installNetworkActivityMenu);
    runFeature('sectionLinks', applySectionLinks);
    runFeature('listFilters', applyListFilters);
    runFeature('searchSuggestions', applySearchSuggestions);
    runFeature('templateUsage', applyTemplateUsage);
    runFeature('bypassUsage', applyBypassUsage);
    runFeature('filePicker', applyFilePicker);
    runFeature('playlistLink', applyPlaylistLink);
    runFeature('nonScheduledContent', applyNonScheduledContent);
    runFeature('frameList', applyFrameList);
    runFeature('generatePlan', applyGeneratePlan);
    runFeature('advancedPlayerSearch', applyAdvancedPlayerSearch);
    runFeature('playerMetadata', applyPlayerMetadata);
    runFeature('networkActivityFilters', applyNetworkActivityFilters);
    runFeature('extendedUserActivity', applyExtendedUserActivity);
    runFeature('channelPicker', applyChannelPicker);
    runFeature('workgroupRoot', applyWorkgroupRoot);
    runFeature('userMenu', installUserMenuItem);
    runFeature('welcome', welcomeOnce);
    runFeature('fonts', watchFonts);
    runFeature('searchBox', decorateSearchBox);
    runFeature('pageKeys', applyPageKeyTitles);
    runFeature('darkMode', refreshDark);
    runFeature('signIn', function () {
      // Off means off: the poll has to be stopped, not just left unstarted.
      updateSignInWatch(CONFIG.fixSignIn && !!document.querySelector(SIGNIN_BUTTON));
    });
    runFeature('hostTitle', function () {
      watchTitle();
      syncHostTitle();
    });
    runFeature('hostBadge', function () {
      updateHostBadge(!!document.querySelector(SIGNIN_BUTTON));
    });
  }

  function queueSweep() {
    if (sweepQueued) return;
    sweepQueued = true;
    nativeSetTimeout(sweep, 100);
  }

  function observe() {
    var root = document.documentElement;
    if (!root) {
      nativeSetTimeout(observe, 0);
      return;
    }
    // Ignore the helper's own nodes, coming or going, so the sweep cannot
    // re-trigger itself. Teardown and the sheet re-ordering both remove them.
    function isHelperNode(n) {
      return n.nodeType === 1 && !!n.getAttribute && !!n.getAttribute('data-cm-helper');
    }
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var added = records[i].addedNodes;
        for (var k = 0; k < added.length; k++) {
          if (isHelperNode(added[k])) continue;
          queueSweep();
          return;
        }
        var removed = records[i].removedNodes;
        for (var r = 0; r < removed.length; r++) {
          if (isHelperNode(removed[r])) continue;
          queueSweep();
          return;
        }
      }
    }).observe(root, { childList: true, subtree: true });
  }

  // The match pattern names only the path, and other software can live at
  // /ContentManager too. So nothing happens until the page shows two of the
  // app's own files: a profile stylesheet or versioned CM favicon, and the
  // main loader. These are independent checks; the URL alone is not enough.
  // 11.07 and later add a version cache-buster to data-main, and 11.01 has
  // none. 11.01 also has no js/app/version.js, so that can't be a marker.
  // 13.60 moved the bundle to js/dist/main.js. 13.70 no longer includes the
  // profile stylesheet; its versioned favicon is the alternative marker.
  // The link comes before jquery.js and the loader is the last script. A
  // jQuery that is already there is patched on the spot, and <head> is still
  // being parsed, so the early dark sheet still beats the first paint. The
  // loader fetches main.js later, so the app has not started yet. A page
  // without both gets nothing at all: no listeners, no styles, no console line.
  var PROFILES_CSS = /(^|\/)images\/profiles\/\?css=true$/;
  var CM_FAVICON = /^webapp\/favicon\.ico\?_=\d+\.\d+\.\d+$/;
  var MAIN_JS = /^js\/(dist\/)?main(\.js(\?_=\d+\.\d+\.\d+)?)?$/;

  // The matching value, or null.
  function findMarker(selector, attr, pattern) {
    var found = document.querySelectorAll(selector);
    for (var i = 0; i < found.length; i++) {
      var value = found[i].getAttribute(attr) || '';
      if (pattern.test(value)) return value;
    }
    return null;
  }

  // Kept from boot, because 13.60 takes the loader script out of the page once
  // it has run, and the version is only written there.
  var appMain = null;

  function isContentManager() {
    if (!findMarker('link[href*="images/profiles/"]', 'href', PROFILES_CSS) &&
        !findMarker('link[rel~="icon"][href]', 'href', CM_FAVICON)) return false;
    appMain = findMarker('script[data-main]', 'data-main', MAIN_JS);
    return appMain !== null;
  }

  // 11.01 writes no version at all, and 11.07 writes 11.07.02.
  function appBefore12() {
    return /^js\/main(\.js\?_=11\.\d+\.\d+)?$/.test(appMain || '');
  }

  function boot() {
    loadConfig();
    loadPlayerMetadataColumns();

    if (CONFIG.scaleJquery) installJqueryPatch();
    if (CONFIG.scaleWebAnimations) patchWebAnimations();
    if (CONFIG.scaleTimeouts) patchTimeouts();

    // Always listening, and gated inside. Installing these from the config would
    // mean the switch only took effect after a reload.
    document.addEventListener('input', onValueEvent, true);
    document.addEventListener('change', onValueEvent, true);
    document.addEventListener('keydown', onKeyDown, true);
    // Bubble phase, after the app's own menu toggler has run.
    document.addEventListener('click', onDockedMenuClick, false);
    // On window, so a drag let go outside the page is caught too where the
    // browser reports it.
    window.addEventListener('mouseup', onSelectionMouseUp, true);
    // On window, in capture, so it runs before the app's handler on document.
    window.addEventListener('keyup', onSignInEnter, true);
    window.addEventListener('keydown', onSuggestionKeyDown, true);
    window.addEventListener('keyup', onSuggestionKey, true);

    darkOn = !!CONFIG.darkMode;

    // The full dark sheet needs the app's stylesheets, which have not been
    // parsed at document-start. The base rules alone are enough to keep the
    // first paint dark instead of flashing white until DOMContentLoaded.
    if (darkOn && (document.head || document.documentElement)) {
      darkEl = makeStyle(DARK_ID);
      darkEl.textContent = darkBaseTop();
    }

    function start() {
      if (darkOn) setDark(true, false);
      sweep();
    }

    observe();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    } else {
      // The script is meant to run at document-start, but a userscript manager can
      // be late and the extension can be installed into a page that is already
      // open. Waiting for an event that has been and gone left dark mode off.
      start();
    }
    window.addEventListener('load', sweep);
    // The @import'ed sheet is not always parsed by DOMContentLoaded.
    [300, 1000, 3000].forEach(function (ms) {
      nativeSetTimeout(sweep, ms);
    });

    // Diagnostics. In the page console: copy(streamliner.dumpMenus())
    window.streamliner = window.cmHelper = {
      version: VERSION,
      config: CONFIG,
      openSettings: openSettings,
      save: saveConfig,
      // Re-applies everything that does not need a reload. The settings panel
      // calls this on save; it is exposed for changing config from the console.
      refresh: applyAll,
      setDark: setDark,
      isDark: function () { return darkOn; },
      // The pure helpers, reachable from test/ without a browser. Not an API:
      // anything here can change between versions.
      _internals: {
        scale: scale,
        scaleTimeList: scaleTimeList,
        sameShape: sameShape,
        rustDeskId: rustDeskId,
        playerSortValue: playerSortValue,
        cssValue: cssValue,
        parseHotkey: parseHotkey,
        matchesHotkey: matchesHotkey,
        hotkeyLabel: hotkeyLabel,
        normalizeLabel: normalizeLabel,
        appText: appText,
        appCount: appCount,
        buildOverrideIndex: buildOverrideIndex,
        textToOverrides: textToOverrides,
        overridesToText: overridesToText,
        parseRgb: parseRgb,
        hexToRgb: hexToRgb,
        hslToRgb: hslToRgb,
        recolour: recolour,
        recolourGradient: recolourGradient,
        recolourColourList: recolourColourList,
        applySectionLinks: applySectionLinks,
        onSignInEnter: onSignInEnter,
        suggestionsStale: suggestionsStale,
        isSelectBlock: isSelectBlock,
        settleOnSelectKey: settleOnSelectKey,
        suggestionKeyDown: suggestionKeyDown,
        highlightFirst: highlightFirst,
        applyPlaylistLink: applyPlaylistLink,
        patchModal: patchModal,
        absoluteUrls: absoluteUrls,
        darkDeclarations: darkDeclarations,
        keepLastCopies: keepLastCopies,
        outsideNativeDark: outsideNativeDark,
        DARK_LOGO_SELECTOR: DARK_LOGO_SELECTOR,
        colourFromValue: colourFromValue,
        byName: byName,
        usageClauses: usageClauses,
        usageCountPath: usageCountPath,
        bypassPath: bypassPath,
        usageNamesPath: usageNamesPath,
        fillNames: fillNames,
        PINNED_TEXT_CSS: PINNED_TEXT_CSS,
        markMenus: markMenus,
        undockToggles: undockToggles,
        onDockedMenuClick: onDockedMenuClick,
        USAGE_KINDS: USAGE_KINDS,
        onTemplateList: onTemplateList,
        usageKind: usageKind,
        syncHostTitle: syncHostTitle,
        runFeature: runFeature,
        sweep: sweep
      },
      // In the page console on a screen that still looks wrong:
      //   copy(streamliner.auditDark())
      auditDark: function () {
        var out = ['streamliner ' + VERSION + ' dark audit on ' + location.host + location.hash];
        out.push('dark on: ' + darkOn + ', override sheet: ' +
                 (darkEl ? darkEl.textContent.length + ' chars, disabled=' + darkEl.disabled : 'none'));
        out.push('stylesheets: ' + document.styleSheets.length + ', built at ' + darkBuiltAt);

        function toRgb(v) {
          var m = /rgba?\(([^)]+)\)/.exec(v || '');
          if (!m) return null;
          var p = m[1].split(/[\s,\/]+/).map(parseFloat);
          return [p[0], p[1], p[2], p[3] === undefined ? 1 : p[3]];
        }
        function lum(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
        function describe(el) {
          var bits = el.tagName.toLowerCase();
          if (el.id) bits += '#' + el.id;
          if (el.className && typeof el.className === 'string') {
            bits += '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.');
          }
          return bits;
        }

        var surfaces = [], texts = [], images = [];
        var all = document.querySelectorAll('body *');
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (el.closest('[data-cm-helper]')) continue;
          var cs = window.getComputedStyle(el);
          var box = el.getBoundingClientRect();

          var bg = toRgb(cs.backgroundColor);
          if (box.width * box.height > 1500 && bg && bg[3] > 0.5 && lum(bg) > 0.45) {
            surfaces.push({
              area: Math.round(box.width * box.height),
              what: describe(el),
              bg: cs.backgroundColor,
              inline: /background/.test(el.getAttribute('style') || '') ? ' INLINE' : '',
              image: cs.backgroundImage && cs.backgroundImage !== 'none' ? ' +bg-image' : ''
            });
          }
          if (!el.children.length && el.textContent && el.textContent.trim() && box.width > 12) {
            var fc = toRgb(cs.color);
            if (fc && lum(fc) < 0.42) {
              texts.push({ what: describe(el), col: cs.color,
                inline: /(^|;)\s*color\s*:/.test(el.getAttribute('style') || '') ? ' INLINE' : '' });
            }
          }
          if (cs.backgroundImage && cs.backgroundImage.indexOf('url(') !== -1 &&
              box.width * box.height > 200 && images.length < 12) {
            images.push(describe(el) + '  ' +
              (cs.backgroundImage.match(/url\(["\']?([^"\')]+)/) || [, ''])[1].split('/').pop().slice(0, 40));
          }
        }
        surfaces.sort(function (a, b) { return b.area - a.area; });

        out.push('--- surfaces still light: ' + surfaces.length + ' ---');
        surfaces.slice(0, 15).forEach(function (o) {
          out.push('  ' + o.what + '  area=' + o.area + '  bg=' + o.bg + o.inline + o.image);
        });
        out.push('--- dark text remaining: ' + texts.length + ' ---');
        texts.slice(0, 15).forEach(function (o) { out.push('  ' + o.what + '  color=' + o.col + o.inline); });
        out.push('--- background images on screen: ' + images.length + ' ---');
        images.forEach(function (x) { out.push('  ' + x); });

        // A threshold only says pass or fail. Printing the real palette shows
        // what the page is actually painted with, which is the useful thing when
        // the two disagree.
        var biggest = [];
        for (var b = 0; b < all.length; b++) {
          var e2 = all[b];
          if (e2.closest('[data-cm-helper]')) continue;
          var r2 = e2.getBoundingClientRect();
          if (r2.width * r2.height < 4000) continue;
          var c2 = window.getComputedStyle(e2);
          var bg2 = toRgb(c2.backgroundColor);
          biggest.push({
            area: Math.round(r2.width * r2.height),
            what: describe(e2),
            bg: bg2 && bg2[3] > 0.02 ? c2.backgroundColor + ' L=' + lum(bg2).toFixed(2) : 'transparent',
            fg: c2.color
          });
        }
        biggest.sort(function (a, b2) { return b2.area - a.area; });
        out.push('--- largest elements and what they are painted ---');
        biggest.slice(0, 14).forEach(function (o) {
          out.push('  ' + o.what + '  area=' + o.area + '  bg=' + o.bg + '  fg=' + o.fg);
        });

        // Pseudo-elements and shadows are painted without an element of their
        // own, so the scan above cannot see them.
        var pseudo = 0, shadows = 0;
        for (var q = 0; q < all.length && q < 4000; q++) {
          var e3 = all[q];
          if (e3.closest('[data-cm-helper]')) continue;
          ['::before', '::after'].forEach(function (which) {
            var pc = window.getComputedStyle(e3, which);
            if (!pc || pc.content === 'none') return;
            var pbg = toRgb(pc.backgroundColor);
            if (pbg && pbg[3] > 0.5 && lum(pbg) > 0.45) {
              pseudo++;
              if (pseudo <= 6) out.push('  LIGHT ' + which + ' on ' + describe(e3) + ' bg=' + pc.backgroundColor);
            }
          });
          var sh = window.getComputedStyle(e3).boxShadow;
          if (sh && sh !== 'none') {
            var scol = toRgb(sh);
            if (scol && lum(scol) > 0.5) shadows++;
          }
        }
        out.push('--- light pseudo-element backgrounds: ' + pseudo + ' ---');
        out.push('--- light box-shadows: ' + shadows + ' ---');

        // A gradient reports background-color 'transparent', so the scan above
        // calls it dark. This is what hid the white panels twice.
        var lightGradients = [];
        for (var g = 0; g < all.length; g++) {
          var eg = all[g];
          if (eg.closest('[data-cm-helper]')) continue;
          var rg2 = eg.getBoundingClientRect();
          if (rg2.width * rg2.height < 1500) continue;
          var bi = window.getComputedStyle(eg).backgroundImage;
          if (!bi || !/gradient/i.test(bi)) continue;
          var stops = (bi.match(/rgba?\([^)]*\)/g) || []).map(function (t) {
            var c = toRgb(t);
            return c ? lum(c) : 0;
          });
          if (stops.length && Math.max.apply(null, stops) > 0.45) {
            lightGradients.push(describe(eg) + '  area=' + Math.round(rg2.width * rg2.height) +
              '  ' + bi.slice(0, 70));
          }
        }
        out.push('--- gradients still holding a light stop: ' + lightGradients.length + ' ---');
        lightGradients.slice(0, 10).forEach(function (x) { out.push('  ' + x); });

        // Content images are deliberately never recoloured. On a media list full
        // of white artwork that alone can read as "lots of white", so say how
        // much of the screen they cover rather than leaving it a mystery.
        var lightImages = 0, lightImageArea = 0, sampled = 0;
        var canvas = null, ctx = null;
        try {
          canvas = document.createElement('canvas');
          canvas.width = canvas.height = 1;
          ctx = canvas.getContext('2d');
        } catch (e) { ctx = null; }
        var pics = document.querySelectorAll('img');
        for (var q2 = 0; q2 < pics.length && ctx; q2++) {
          var pic = pics[q2];
          if (pic.closest('[data-cm-helper]')) continue;
          var pr = pic.getBoundingClientRect();
          if (pr.width * pr.height < 400 || !pic.complete || !pic.naturalWidth) continue;
          try {
            ctx.clearRect(0, 0, 1, 1);
            ctx.drawImage(pic, 0, 0, 1, 1);
            var px = ctx.getImageData(0, 0, 1, 1).data;
            sampled++;
            if ((0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]) / 255 > 0.6) {
              lightImages++;
              lightImageArea += pr.width * pr.height;
            }
          } catch (e) { /* cross-origin, cannot sample */ }
        }
        out.push('--- content images: ' + sampled + ' sampled, ' + lightImages +
                 ' are light, covering ' + Math.round(lightImageArea) + 'px2 ---');
        return out.join('\n');
      },

      // Arms a one-shot click. Click the part that looks wrong and it reports
      // exactly what paints there, all the way up the tree. Use this when the
      // audit says everything is fine but the screen disagrees.
      //   streamliner.probe()
      probe: function () {
        function tidy(v) {
          return String(v || '').replace(/url\([^)]*\)/g, 'url(IMG)').slice(0, 70);
        }
        function name(el) {
          if (el === document.documentElement) return 'html';
          if (el === document.body) return 'body';
          var bits = el.tagName.toLowerCase();
          if (el.id) bits += '#' + el.id;
          if (el.className && typeof el.className === 'string') {
            bits += '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.');
          }
          return bits;
        }
        function onClick(e) {
          e.preventDefault();
          e.stopPropagation();
          document.removeEventListener('click', onClick, true);

          var lines = ['streamliner ' + VERSION + ' probe at ' +
                       Math.round(e.clientX) + ',' + Math.round(e.clientY) +
                       ' on ' + window.location.host + window.location.hash];
          var el = document.elementFromPoint(e.clientX, e.clientY);
          for (var i = 0; i < 9 && el; i++, el = el.parentElement) {
            var cs = window.getComputedStyle(el);
            var bits = name(el) + '  bg=' + cs.backgroundColor;
            if (cs.backgroundImage && cs.backgroundImage !== 'none') {
              bits += '  img=' + tidy(cs.backgroundImage);
            }
            if (cs.boxShadow && cs.boxShadow !== 'none') bits += '  shadow=' + tidy(cs.boxShadow);
            if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) {
              bits += '  outline=' + cs.outlineWidth + ' ' + cs.outlineColor;
            }
            if (parseFloat(cs.borderTopWidth) > 0) bits += '  bTop=' + cs.borderTopColor;
            if (parseFloat(cs.borderLeftWidth) > 0) bits += '  bLeft=' + cs.borderLeftColor;
            if (cs.opacity !== '1') bits += '  opacity=' + cs.opacity;
            if (cs.filter && cs.filter !== 'none') bits += '  filter=' + tidy(cs.filter);
            lines.push('  ' + bits);
          }
          var text = lines.join('\n');
          console.log(text);
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
          } catch (err) { /* clipboard needs focus */ }
        }
        document.addEventListener('click', onClick, true);
        return 'Click the part that looks wrong. That click is swallowed, and the ' +
               'report goes to the console and, if the page has focus, the clipboard.';
      },

      dumpMenus: function () {
        var out = [];
        var roots = document.querySelectorAll(
          '.leftPinnedMenu, .rightPinnedMenu, .navbar-sidebar-menu, [class*="PinnedMenu"]');
        out.push('streamliner ' + VERSION + ' on ' + location.host + location.pathname);
        out.push('html classes: ' + JSON.stringify(document.documentElement.className));
        out.push('menu roots found: ' + roots.length);
        for (var i = 0; i < roots.length && i < 4; i++) {
          var r = roots[i];
          out.push('--- root ' + i + ': ' + r.className + ' (' +
                   Math.round(r.getBoundingClientRect().width) + 'px wide) ---');
          out.push(r.outerHTML.slice(0, 4000));
        }
        var items = document.querySelectorAll(PINNED_ITEM);
        out.push('--- ' + items.length + ' menu items matched by "' + PINNED_ITEM + '" ---');
        for (var k = 0; k < items.length && k < 12; k++) {
          var a = items[k];
          var lbl = a.querySelector('.nav-label, .cm-helper-label, span');
          out.push(k + ': href=' + a.getAttribute('href') +
                   ' title=' + JSON.stringify(a.getAttribute('title')) +
                   ' aria=' + JSON.stringify(a.getAttribute('aria-label')) +
                   ' labelled=' + a.classList.contains('cm-helper-has-label') +
                   ' text=' + JSON.stringify(lbl ? lbl.textContent.trim() : null));
        }
        return out.join('\n');
      }
    };

    log('loaded, speedFactor ' + CONFIG.speedFactor);
  }

  // Checked at once, for a page that was already open, then on every batch
  // of parsed nodes. The markers are static HTML, so if DOMContentLoaded
  // comes without them, they are not coming.
  function gate() {
    var booted = false;
    var watcher = null;
    function tryBoot() {
      if (booted || !isContentManager()) return false;
      booted = true;
      stopWatching();
      boot();
      return true;
    }
    function stopWatching() {
      if (watcher) watcher.disconnect();
      document.removeEventListener('DOMContentLoaded', lastChance);
    }
    function lastChance() {
      if (!tryBoot()) stopWatching();
    }
    if (tryBoot() || document.readyState !== 'loading') return;
    watcher = new MutationObserver(tryBoot);
    watcher.observe(document, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', lastChance);
  }

  gate();
})();
