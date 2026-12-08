'use strict';

// Run with: node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./harness');

// Values built inside the script's vm context carry that realm's prototypes,
// which strict deep equality rejects. A JSON round-trip compares the shape.
function same(actual, expected, message) {
  assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected, message);
}

function withConfig(config, extra) {
  return load(Object.assign({ storage: { streamlinerConfig: JSON.stringify(config) } }, extra || {}));
}

test('RustDesk IDs prefer metadata and fall back to RD: in the description', () => {
  const { rustDeskId } = load().internals;
  const fields = [
    { id: 7, name: 'RustDesk ID', datatype: 'STRING' },
    { id: 3, name: 'RustDesk ID', datatype: 'STRING' }
  ];
  assert.equal(rustDeskId({ values: { 7: '123456789' }, description: 'RD: 987654321' }, fields), '123456789');
  assert.equal(rustDeskId({ values: { 3: '555555555' }, description: 'RD: 987654321' }, fields), '555555555');
  assert.equal(rustDeskId({ values: { 7: 'bad/path', 3: '555555555' } }, fields), '555555555');
  assert.equal(rustDeskId({ values: {}, description: 'Office screen; RD: 987654321' }, fields), '987654321');
  assert.equal(rustDeskId({ values: { 7: 'bad/path' }, description: 'RD: 987654321' }, fields), '987654321');
  assert.equal(rustDeskId({ values: { 7: 'bad/path' }, description: '' }, fields), null);
  assert.equal(rustDeskId({ values: { 7: 123456789 }, description: '' }, fields), null);
  assert.equal(rustDeskId({ values: { 7: '123456789' }, description: 'RD: 987654321' },
    [{ id: 7, name: 'RustDesk ID', datatype: 'STRING', valueType: 'PICKLIST' }]), '987654321');
  assert.equal(rustDeskId({ values: { 7: '123456789' }, description: '' },
    [{ id: 7, name: 'RustDesk ID', datatype: 'INTEGER' }]), null);
  assert.equal(rustDeskId({ values: { 7: '123456789' }, description: '' },
    [{ id: 7, name: 'RD', datatype: 'STRING' }]), null);
  assert.equal(rustDeskId({ values: { 7: '123456789' }, description: '' },
    [{ id: 7, name: 'rustdesk id', datatype: 'STRING' }]), null);
  assert.equal(rustDeskId({ values: {}, description: 'RD: 123456789/path' }, fields), null);
  assert.equal(rustDeskId({ values: {}, description: 'RD: 123456789@other' }, fields), null);
  assert.equal(rustDeskId({ values: {}, description: 'RD: abc-' }, fields), 'abc-');
  assert.equal(rustDeskId({ values: {}, description: 'No remote ID' }, fields), null);
});

test('player sort reads the native name without the RustDesk link label', () => {
  const { playerSortValue } = load().internals;
  const nameCell = {
    textContent: 'ARustDesk',
    querySelector(selector) {
      if (selector === '[data-streamliner-rustdesk]') return {};
      if (selector === 'a[href*="#player/"]') return { textContent: 'A' };
      return null;
    }
  };
  assert.equal(playerSortValue({ children: [nameCell] }, 0), 'A');
  const otherCell = { textContent: '12', querySelector() { return null; } };
  assert.equal(playerSortValue({ children: [otherCell] }, 0), '12');
});

test('loads against the bare window without throwing, and sweeps cleanly', () => {
  const app = load();
  assert.equal(typeof app.streamliner.version, 'string');
  same(app.warnings, []);
});

test('config: a saved value of the wrong type is ignored', () => {
  const app = withConfig({
    speedFactor: '20',        // string where a number belongs
    searchHotkey: 7,          // number where a string belongs
    labelOverrides: 'x',      // string where an object belongs
    darkMode: 1,              // number where a boolean belongs
    listFilterHeight: '300px' // right type, kept
  });
  const c = app.streamliner.config;
  assert.equal(c.speedFactor, 10);
  assert.equal(c.searchHotkey, '/');
  assert.equal(typeof c.labelOverrides, 'object');
  assert.equal(c.darkMode, false);
  assert.equal(c.listFilterHeight, '300px');
});

test('config: an unknown key is ignored', () => {
  const app = withConfig({ noSuchSetting: true });
  assert.equal('noSuchSetting' in app.streamliner.config, false);
});

test('config: sameShape distinguishes objects, arrays, null and NaN', () => {
  const { sameShape } = load().internals;
  assert.equal(sameShape({}, {}), true);
  assert.equal(sameShape([], {}), false);
  assert.equal(sameShape({}, []), false);
  assert.equal(sameShape(null, {}), false);
  assert.equal(sameShape(NaN, 1), false);
  assert.equal(sameShape(2.5, 1), true);
  assert.equal(sameShape('a', 'b'), true);
  assert.equal(sameShape(true, false), true);
  assert.equal(sameShape(1, true), false);
});

test('cssValue: without CSS.supports the value passes through', () => {
  const app = withConfig({ pinnedMenuWidth: '140px' });
  assert.equal(app.internals.cssValue('pinnedMenuWidth', 'min-width'), '140px');
});

test('cssValue: a value CSS.supports rejects falls back to the default', () => {
  const app = withConfig({ pinnedMenuWidth: 'red; } body { display:none' });
  app.window.CSS = { supports: (prop, value) => /^\d+px$/.test(value) };
  assert.equal(app.internals.cssValue('pinnedMenuWidth', 'min-width'), '118px');
  app.streamliner.config.pinnedMenuWidth = '90px';
  assert.equal(app.internals.cssValue('pinnedMenuWidth', 'min-width'), '90px');
});

test('setTimeout patch coerces the delay the way the native call does', () => {
  const app = withConfig({ scaleTimeouts: true });
  const w = app.window;
  assert.equal(w.setTimeout.__cmHelperPatched, true);
  const fn = () => {};
  w.setTimeout(fn, '500');
  assert.equal(app.timers.at(-1).ms, 50, 'a numeric string is a number, then scaled');
  w.setTimeout(fn);
  assert.equal(app.timers.at(-1).ms, 0, 'no delay is 0');
  w.setTimeout(fn, 'soon');
  assert.equal(app.timers.at(-1).ms, 0, 'a non-number is 0');
  w.setTimeout(fn, 5000);
  assert.equal(app.timers.at(-1).ms, 5000, 'above the ceiling is left alone');
  w.setTimeout(fn, 400, 'a', 'b');
  same(app.timers.at(-1).args, ['a', 'b'], 'extra arguments pass through');
});

test('scaleTimeList scales each duration and leaves the rest', () => {
  const { scaleTimeList } = load().internals;
  assert.equal(scaleTimeList('0.2s, 150ms'), '0.02s, 15ms');
  assert.equal(scaleTimeList('0s'), null);
  assert.equal(scaleTimeList('inherit'), null);
  assert.equal(scaleTimeList('1s, inherit'), '0.1s, inherit');
});

test('hotkeys: parse, match and label', () => {
  const app = load();
  const { parseHotkey, matchesHotkey, hotkeyLabel } = app.internals;
  same(parseHotkey('cmd+k'), { ctrl: false, alt: false, shift: false, meta: true, key: 'k' });
  assert.equal(parseHotkey(''), null);
  assert.equal(parseHotkey('ctrl+'), null);

  const slash = parseHotkey('/');
  assert.equal(matchesHotkey({ key: '/' }, slash), true);
  assert.equal(matchesHotkey({ key: '/', metaKey: true }, slash), false, 'an extra modifier is a different key');
  assert.equal(matchesHotkey({ key: '?', shiftKey: true }, slash), false);

  const alt = parseHotkey('alt+s');
  assert.equal(matchesHotkey({ key: 'ß', altKey: true, code: 'KeyS' }, alt), true, 'Mac Option reports the layout character');
  assert.equal(matchesHotkey({ key: 's', altKey: true, code: 'KeyS' }, alt), true);

  assert.equal(hotkeyLabel('cmd+k'), '⌘K');
  assert.equal(load({ platform: 'Win32' }).internals.hotkeyLabel('ctrl+k'), 'Ctrl+K');
});

test('label overrides round-trip through the textarea format', () => {
  const { textToOverrides, overridesToText } = load().internals;
  const src = { 'Maintenance Jobs': 'Maintenance', 'View API Documentation': 'API Docs' };
  same(textToOverrides(overridesToText(src)), src);
  same(textToOverrides('no equals\n = missing key\nkey = \n a = b '), { a: 'b' });
});

test('colours: parse and recolour by role', () => {
  const { parseRgb, hexToRgb, recolour, recolourGradient, colourFromValue } = load().internals;
  same(parseRgb('rgb(255, 0, 0)'), [255, 0, 0, 1]);
  same(parseRgb('rgba(0,0,0,.5)'), [0, 0, 0, 0.5]);
  same(parseRgb('rgb(0 0 0 / 50%)'), [0, 0, 0, 0.5]);
  assert.equal(parseRgb('red'), null);
  same(hexToRgb('#fff'), [255, 255, 255, 1]);
  same(hexToRgb('#00000080'), [0, 0, 0, 128 / 255]);
  assert.equal(hexToRgb('#12345'), null);

  assert.equal(recolour([255, 255, 255, 1], 'surface'), 'rgba(15,15,15,1)', 'white becomes the darkest surface');
  assert.equal(recolour([0, 0, 0, 1], 'surface'), 'rgba(0,0,0,1)', 'a surface never lightens');
  assert.equal(recolour([0, 0, 0, 1], 'text'), 'rgba(245,245,245,1)', 'black text becomes the lightest text');
  assert.equal(recolour([255, 255, 255, 1], 'text'), 'rgba(255,255,255,1)', 'text never darkens');

  assert.equal(colourFromValue('currentcolor'), null);
  assert.equal(colourFromValue('inherit'), null);
  same(colourFromValue('rgb(1, 2, 3)'), [1, 2, 3, 1]);
  same(colourFromValue('var(--x, rgb(1, 2, 3))'), [1, 2, 3, 1]);

  assert.equal(recolourGradient('url(a.png)'), null);
  assert.match(recolourGradient('linear-gradient(rgb(255,255,255) 0%, #f6f6f6 7%)'), /^linear-gradient\(rgba\(15,15,15,1\) 0%, rgba\(\d+,\d+,\d+,1\) 7%\)$/);
});

test('byName sorts without regard to case and with numbers in order', () => {
  const { byName } = load().internals;
  const names = ['Touchless.exe', 'agent10.exe', 'agent9.exe', 'Agent1.exe'].map((name) => ({ name }));
  same(names.sort(byName).map((f) => f.name), ['Agent1.exe', 'agent9.exe', 'agent10.exe', 'Touchless.exe']);
});

test('usage clauses: each non-zero count becomes a linked clause, in kind order', () => {
  const { usageClauses, USAGE_KINDS } = load().internals;
  const playlist = USAGE_KINDS.find((k) => k.name === 'playlist');
  const out = usageClauses(playlist, { channelsCount: 2, asSubPlaylistsCount: 0, messagesCount: 1 }, 42);
  same(out.map((c) => c.text), ['2 Channels', '1 Message']);
  assert.equal(out[0].href, '#channel/?*filters=' + encodeURIComponent('{"playlists":{"values":["42"]}}'));
  assert.equal(usageClauses(playlist, { channelsCount: 0 }, 42), null, 'nothing in use, nothing to say');
  assert.equal(usageClauses({ cats: [{ count: 'n', one: 'X', many: 'Xs' }] }, { n: 3 }, 1), null, 'a category with no link keeps the dialog');
});

test('compact menu rules address the marker class, and dock the 12.70 fly-ins', () => {
  const { PINNED_TEXT_CSS } = load().internals;
  // Every item rule goes through the marker, so the same sheet serves the
  // 13.x pinned wrappers and the 12.70 nav elements.
  assert.equal(PINNED_TEXT_CSS.includes('.leftPinnedMenu li'), false);
  assert.equal(PINNED_TEXT_CSS.includes('.rightPinnedMenu li'), false);
  assert.ok(PINNED_TEXT_CSS.includes('.cm-helper-menu li a'));
  // The docking block: fixed under the header, toggles hidden, page pushed.
  assert.ok(PINNED_TEXT_CSS.includes('html.cm-helper-docked header.navbar-sidebar .navbar-sidebar-menu'));
  assert.ok(/cm-helper-docked[^}]*top: 80px/.test(PINNED_TEXT_CSS));
  assert.ok(PINNED_TEXT_CSS.includes('html.cm-helper-docked header .primary-navbar-toggle'));
  assert.ok(/html\.cm-helper-docked \.main[^}]*margin-left: calc\(%W% \+ 10px\)/.test(PINNED_TEXT_CSS));
  // 13.x-only rules keep their own selectors.
  assert.ok(PINNED_TEXT_CSS.includes('html.cm-helper-pinned-open .leftPinnedMenu.hidden'));
});

test('a click outside a docked menu, or with nothing docked, changes nothing', () => {
  const { onDockedMenuClick, undockToggles, markMenus } = load().internals;
  // The stand-in page has no header and no marker, so every path is the
  // early return. What matters is that none of them throws.
  assert.doesNotThrow(() => onDockedMenuClick({ target: null }));
  assert.doesNotThrow(() => onDockedMenuClick({ target: { closest: () => null } }));
  assert.doesNotThrow(() => undockToggles());
  assert.doesNotThrow(() => markMenus(''));
});

test('routes: which list is showing', () => {
  const at = (hash) => load({ hash }).internals;
  assert.equal(at('#templates').onTemplateList(), true);
  assert.equal(at('#templates/?*filters=x').onTemplateList(), true);
  assert.equal(at('#media').onTemplateList(), false);
  assert.equal(at('#media/?*filters=x').usageKind().name, 'media');
  assert.equal(at('#playlists').usageKind().name, 'playlist');
  assert.equal(at('#channels').usageKind().name, 'channel');
  assert.equal(at('#dashboard').usageKind(), null);
  const off = withConfig({ bypassUsageDialog: false }, { hash: '#media' });
  assert.equal(off.internals.usageKind(), null);
});

test('request paths ask for the smallest page and only the fields needed', () => {
  const { usageCountPath, bypassPath, USAGE_KINDS } = load().internals;
  assert.match(usageCountPath(5), /^media\/search\?offset=0&limit=1&/);
  assert.match(usageCountPath(5), /&fields=id$/);
  const media = USAGE_KINDS.find((k) => k.name === 'media');
  assert.match(bypassPath(media, ['1', '2', '3']), /^media\/search\?offset=0&limit=3&/);
});

test('usage names: each clause asks its own list for the first names, by name', () => {
  const { usageClauses, usageNamesPath, USAGE_KINDS } = load().internals;
  const media = USAGE_KINDS.find((k) => k.name === 'media');
  const [playlists, messages] = usageClauses(media, { playlistsCount: 12, messagesCount: 2 }, 7);
  assert.equal(playlists.names, 'playlists/search?offset=0&limit=10&search=&sort=name&count=0&filters=' +
    encodeURIComponent('{"media":{"values":["7"]}}') + '&facets=&listOnly=true&fields=id,name');
  assert.equal(playlists.item, '#playlists/');
  assert.match(messages.names, /^media\/search\?offset=0&limit=2&/, 'never more than the count');
  assert.equal(messages.item, '#message/');
  const channel = USAGE_KINDS.find((k) => k.name === 'channel');
  assert.match(usageNamesPath(channel.list, 3, 0), /^players\/search\?offset=0&limit=10&/,
    'no count to go by, so the full limit');
  const playlist = USAGE_KINDS.find((k) => k.name === 'playlist');
  const channelsAt = (main) => {
    const kinds = load({ markers: { main } }).internals;
    const kind = kinds.USAGE_KINDS.find((k) => k.name === 'playlist');
    return kinds.usageNamesPath(kind.cats[0].list, 1, 1).split('?')[0];
  };
  assert.equal(usageNamesPath(playlist.cats[0].list, 1, 1).split('?')[0], 'channels/search');
  assert.equal(channelsAt('js/main'), 'channels', '11.01 has no channels/search');
  assert.equal(channelsAt('js/main.js?_=11.07.02'), 'channels');
  assert.equal(channelsAt('js/main.js?_=12.00.00'), 'channels/search');
  assert.equal(channelsAt('js/dist/main.js?_=13.60.01'), 'channels/search');
  const off = withConfig({ usageNameCount: 0 }).internals;
  const offMedia = off.USAGE_KINDS.find((k) => k.name === 'media');
  assert.equal(off.usageClauses(offMedia, { playlistsCount: 2 }, 7)[0].names, null, '0 names none');
});

test('usage names: linked names in brackets, and what was left out', () => {
  const app = load();
  const { fillNames } = app.internals;
  const text = (slot) => slot.children.map((c) => c.textContent).join('');
  const clause = { item: '#playlists/' };
  const slot = app.document.createElement('span');
  fillNames(slot, clause, null, { list: [{ id: 1, name: 'A' }, { id: 2, name: 'B' }], resultCount: 12 });
  assert.equal(text(slot), ' (A, B, and 10 more)');
  same(slot.children.filter((c) => c.tagName === 'A').map((a) => a.getAttribute('href')),
    ['#playlists/1', '#playlists/2']);
  const all = app.document.createElement('span');
  fillNames(all, clause, null, { list: [{ id: 1, name: 'A' }], resultCount: 1 });
  assert.equal(text(all), ' (A)');
  const old = app.document.createElement('span');
  fillNames(old, clause, null, { list: [{ id: 1, name: 'A' }], count: 3 });
  assert.equal(text(old), ' (A, and 2 more)', '11.x channels calls its total count');
  const none = app.document.createElement('span');
  fillNames(none, clause, null, null);
  fillNames(none, clause, null, { list: [], resultCount: 0 });
  same(none.children, [], 'a failed or empty reply adds nothing');
});

test('host in title: prefix, no dangling separator, and removal', () => {
  const app = load();
  const { syncHostTitle } = app.internals;
  assert.equal(app.document.title, 'cm.example', 'an empty title gets the host alone');
  app.document.title = 'Media';
  syncHostTitle();
  assert.equal(app.document.title, 'cm.example · Media');
  syncHostTitle();
  assert.equal(app.document.title, 'cm.example · Media', 'idempotent');
  app.streamliner.config.hostInTitle = false;
  syncHostTitle();
  assert.equal(app.document.title, 'Media');
  app.document.title = 'cm.example';
  syncHostTitle();
  assert.equal(app.document.title, '', 'the bare host goes too');
});

test('dark mode: the base sheet is in place before the first sweep', () => {
  const app = withConfig({ darkMode: true });
  const sheets = app.document.head.children.filter((el) => el.id === 'cm-helper-dark');
  assert.equal(sheets.length, 1);
  assert.match(sheets[0].textContent, /color-scheme: dark/);
  assert.equal(app.streamliner.isDark(), true);
});

// A CSSStyleDeclaration as far as darkDeclarations reads one.
function fakeStyle(decls) {
  return {
    getPropertyValue(p) { return decls[p] ? decls[p][0] : ''; },
    getPropertyPriority(p) { return decls[p] ? decls[p][1] || '' : ''; }
  };
}

test('dark mode: url() values are made absolute against their sheet', () => {
  const { absoluteUrls } = load().internals;
  const base = 'https://cm.example/ContentManager/css/scala.css';
  assert.equal(absoluteUrls('url("../images/a.png")', base), 'url("https://cm.example/ContentManager/images/a.png")');
  assert.equal(absoluteUrls("url('b.png') no-repeat", base), 'url("https://cm.example/ContentManager/css/b.png") no-repeat');
  assert.equal(absoluteUrls('url(c.png), linear-gradient(red, blue)', base),
    'url("https://cm.example/ContentManager/css/c.png"), linear-gradient(red, blue)');
  assert.equal(absoluteUrls('url("data:image/png;base64,AAA")', base), 'url("data:image/png;base64,AAA")');
  assert.equal(absoluteUrls('url(#clip)', base), 'url(#clip)');
  assert.equal(absoluteUrls('url("https://x.example/d.png")', base), 'url("https://x.example/d.png")');
  assert.equal(absoluteUrls('none', base), 'none');
});

test('dark mode: every handled property is copied, colours forced and images at their own priority', () => {
  const { darkDeclarations } = load().internals;
  const base = 'https://cm.example/ContentManager/css/scala.css';

  // The user-menu icon: an image the walk used to leave out. An image copy
  // keeps its priority, so an inline image still beats it.
  same(darkDeclarations(fakeStyle({ 'background-image': ['url("../images/userSettings.png")'] }), base), {
    normal: ['background-image:url("https://cm.example/ContentManager/images/userSettings.png")'],
    important: []
  });

  // 13.50 hides the text field ripple with transparent !important.
  same(darkDeclarations(fakeStyle({ 'background-color': ['transparent', 'important'] }), base), {
    normal: [],
    important: ['background-color:transparent !important']
  });

  const mixed = darkDeclarations(fakeStyle({
    'color': ['rgb(0, 0, 0)'],
    'border-top-color': ['currentcolor'],
    'box-shadow': ['none', 'important']
  }), base);
  same(mixed.normal, ['border-top-color:currentcolor !important', 'color:rgba(245,245,245,1) !important'], 'colours always reach inline styles');
  same(mixed.important, ['box-shadow:none !important']);

  // A tiled texture is still dropped.
  same(darkDeclarations(fakeStyle({
    'background-image': ['url("../images/bg.png")'],
    'background-repeat': ['repeat']
  }), base).normal, ['background-image:none']);

  same(darkDeclarations(fakeStyle({}), base), { normal: [], important: [] });
});

test('dark mode: copies skip the sign-in panels the app already draws dark', () => {
  const { outsideNativeDark } = load().internals;
  const W = ':where(:not(.loginRow>.cell~.cell *))';
  assert.equal(outsideNativeDark('.a'), '.a' + W);
  assert.equal(outsideNativeDark('.a, .b > .c'), '.a' + W + ', .b > .c' + W, 'each selector in a list');
  assert.equal(outsideNativeDark('.x:not(.y, .z)'), '.x:not(.y, .z)' + W, 'a comma inside :not() is not a split');
  assert.equal(outsideNativeDark('[title="a, b::c"] .d'), '[title="a, b::c"] .d' + W, 'nor one inside quotes');
  assert.equal(outsideNativeDark('.m::before'), '.m' + W + '::before', 'goes in front of a pseudo-element');
  assert.equal(outsideNativeDark('.m:after'), '.m' + W + ':after', 'the legacy form too');
  assert.equal(outsideNativeDark('::-webkit-scrollbar-thumb:hover'), W + '::-webkit-scrollbar-thumb:hover');
  assert.equal(outsideNativeDark('a:hover'), 'a:hover' + W, 'a pseudo-class is not a pseudo-element');
});

// A readable stylesheet holding plain style rules, as eachStyleRule walks it.
function fakeSheet(rules) {
  const sheet = { href: 'https://cm.example/ContentManager/css/light.css', ownerNode: null };
  sheet.cssRules = rules.map(([selectorText, decls]) =>
    ({ type: 1, selectorText, style: fakeStyle(decls), parentStyleSheet: sheet }));
  return sheet;
}

function darkSheetFor(rules) {
  const app = load();
  app.document.styleSheets = [fakeSheet(rules)];
  app.streamliner.setDark(true, false);
  return app.document.head.children.find((el) => el.id === 'cm-helper-dark').textContent;
}

test('dark mode: the panel exclusion is added only where the app has the panel', () => {
  const W = ':where(:not(.loginRow>.cell~.cell *))';
  const plain = darkSheetFor([['.box', { 'color': ['rgb(0, 0, 0)'] }]]);
  assert.match(plain, /^\.box\{color:/m, '11.07 has no #contentRight, so no exclusion');
  assert.ok(!plain.includes(W));

  const panel = darkSheetFor([
    ['#contentRight', { 'background-color': ['rgb(43, 46, 55)'] }],
    ['.box', { 'color': ['rgb(0, 0, 0)'] }]
  ]);
  assert.ok(panel.includes('.box' + W + '{color:'), '12.00 and 13.50 get it on every copy');
  assert.ok(panel.includes('#contentRight' + W + '{'));
  assert.ok(!darkSheetFor([['#contentRightish', { 'color': ['rgb(0, 0, 0)'] }]]).includes(W),
    'a longer id is not the panel');
});

test('dark mode: a repeated rule keeps only its last copy', () => {
  const { keepLastCopies } = load().internals;
  same(keepLastCopies(['a', 'b', 'a', 'c', 'b']), ['a', 'c', 'b']);
  same(keepLastCopies([]), []);
});

test('dark mode: Scala logos are swapped, not inverted', () => {
  const app = withConfig({ darkMode: true });
  app.streamliner.setDark(true, false);
  const css = app.document.head.children.find((el) => el.id === 'cm-helper-dark').textContent;
  assert.match(css, /img\[src\*="svg\/scala_logo\.svg"\] \{ content: url\("https:\/\/cm\.example\/ContentManager\/images\/svg\/logo\.svg"\)/);
  assert.match(css, /svg\/logo\.svg"\) !important;[^}]*width: 662px !important/, 'the swap keeps the original width');
  assert.match(css, /img\[src\*="logo=true"\] \{ content: url\("https:\/\/cm\.example\/ContentManager\/images\/profiles\?logo=splash\.png"\)/);
  assert.doesNotMatch(css, /\.mdc-text-field::before/, 'the text field ripple is not forced white');

  const sel = app.internals.DARK_LOGO_SELECTOR;
  for (const asset of ['svg/logo.svg', 'svg/scala_logo.svg', 'logo=true', 'logo=splash', '.splash img']) {
    assert.ok(sel.includes(':not(' + (asset.startsWith('.') ? asset : '[src*="' + asset + '"]') + ')'), asset + ' is excluded');
  }
});

test('a feature that throws is isolated, and given up on after three failures', () => {
  const app = load();
  const { runFeature } = app.internals;
  let calls = 0;
  const bad = () => { calls++; throw new Error('boom'); };
  for (let i = 0; i < 5; i++) runFeature('bad', bad);
  assert.equal(calls, 3, 'the cap stops it being called again');
  assert.equal(app.warnings.length, 3);
  assert.match(app.warnings[2][1], /giving up/);

  let good = 0;
  runFeature('good', () => { good++; });
  assert.equal(good, 1, 'other features are unaffected');
});

test('saveConfig writes only what differs from the defaults', () => {
  const app = load();
  app.streamliner.config.darkMode = true;
  app.streamliner.config.speedFactor = 10;
  app.streamliner.save();
  same(JSON.parse(app.store.streamlinerConfig), { darkMode: true });
});

// An element with a working classList and attributes, as the menu and
// sign-in code read them.
function fakeEl(tag, attrs, classes) {
  const cls = new Set(classes || []);
  const at = Object.assign({}, attrs || {});
  return {
    tagName: tag.toUpperCase(),
    id: '',
    classList: {
      add(c) { cls.add(c); },
      remove(c) { cls.delete(c); },
      contains(c) { return cls.has(c); }
    },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(at, k) ? at[k] : null; },
    setAttribute(k, v) { at[k] = String(v); },
    removeAttribute(k) { delete at[k]; }
  };
}

test('section links: the current section stays a link only below its root', () => {
  const app = load({ hash: '#playlists/123' });
  const playlists = fakeEl('a', { href: '#playlists', tabindex: '-1' }, ['svg-group', 'disabled']);
  const media = fakeEl('a', { href: '#media' }, ['svg-group']);
  const anchors = [playlists, media];
  app.document.querySelectorAll = (sel) => sel.startsWith('a.cm-helper-section-link')
    ? anchors.filter((a) => a.classList.contains('cm-helper-section-link'))
    : anchors.filter((a) => a.classList.contains('disabled'));
  const { applySectionLinks } = app.internals;

  applySectionLinks();
  assert.equal(playlists.classList.contains('cm-helper-section-link'), true);
  assert.equal(playlists.getAttribute('tabindex'), '0', 'reachable by keyboard too');
  assert.equal(media.classList.contains('cm-helper-section-link'), false);

  app.window.location.hash = '#playlists';
  applySectionLinks();
  assert.equal(playlists.classList.contains('cm-helper-section-link'), false, 'on the root a click goes nowhere');
  assert.equal(playlists.getAttribute('tabindex'), '-1', 'the app\'s tabindex is put back');

  app.window.location.hash = '#playlists/9';
  applySectionLinks();
  app.streamliner.config.sectionLinks = false;
  applySectionLinks();
  assert.equal(playlists.classList.contains('cm-helper-section-link'), false, 'off undoes it');
});

test('sign-in Enter: focuses the Login button under the id 13.50 looks for', () => {
  const app = load();
  const { onSignInEnter } = app.internals;
  let focused = 0;
  const button = fakeEl('button', {}, ['signIn']);
  button.focus = () => { focused++; };
  const box = { querySelector: (sel) => (sel === 'button.signIn' ? button : null), parentElement: null };
  const input = { tagName: 'INPUT', type: 'password', parentElement: box };
  let holder = null;
  app.document.getElementById = () => holder;

  onSignInEnter({ key: 'a', target: input });
  assert.equal(focused, 0, 'only Enter');

  onSignInEnter({ key: 'Enter', target: input });
  assert.equal(focused, 1);
  assert.equal(button.id, 'signIn');

  button.classList.add('disabled');
  onSignInEnter({ key: 'Enter', target: input });
  assert.equal(focused, 1, 'a disabled button is left alone');
  button.classList.remove('disabled');

  holder = { id: 'signIn' };
  onSignInEnter({ keyCode: 13, target: input });
  assert.equal(focused, 1, 'another element already owns the id');
  holder = null;

  app.streamliner.config.fixSignIn = false;
  onSignInEnter({ key: 'Enter', target: input });
  assert.equal(focused, 1, 'off means off');
});

test('timeslot playlist link: a playlist the server returned is linked', () => {
  const app = load();
  const seen = [];
  const Playlist = function () {};
  Playlist.prototype.updateFields = function () { seen.push(this.accessViewPlaylist); };
  const mods = { 'components/schedule/playlist': Playlist };
  const req = (name) => mods[name];
  req.defined = (name) => name in mods;
  app.window.require = req;
  let allowed = true;
  app.window.App = { hasPermissionWithoutImplicit: (r) => allowed && r === 'playlistsView' };
  const { applyPlaylistLink } = app.internals;

  applyPlaylistLink();

  const view = () => { const v = new Playlist(); v.playlist = { attributes: {} }; v.accessViewPlaylist = false; return v; };
  let v = view();
  v.updateFields(v.playlist.attributes);
  assert.equal(seen.pop(), true, 'the success path gets the link');

  v = view();
  v.updateFields({ name: 'from options' });
  assert.equal(seen.pop(), false, 'the error path is left alone');

  allowed = false;
  v = view();
  v.updateFields(v.playlist.attributes);
  assert.equal(seen.pop(), false, 'no playlist view permission, no link');
  allowed = true;

  app.streamliner.config.timeslotPlaylistLink = false;
  v = view();
  v.updateFields(v.playlist.attributes);
  assert.equal(seen.pop(), false, 'off means off');
});

test('maintenance dialog: a refresh does not pull focus out of a field', () => {
  const app = load({ hash: '#maintenanceJob/1/?*tab=tasks' });
  const field = { tagName: 'INPUT' };
  const save = { tagName: 'BUTTON' };
  const native = [];
  const proto = { focus() { native.push(this); } };
  Object.setPrototypeOf(save, proto);
  Object.setPrototypeOf(field, proto);
  const Modal = function () {
    this.el = { contains: (n) => n === field || n === save, querySelectorAll: () => [field, save] };
  };
  // The app's own, without the delay: whatever it focuses, it focuses.
  Modal.prototype.showModal = function () { save.focus(); };
  const mods = { 'components/modal/modal': Modal };
  const req = (name) => mods[name];
  req.defined = (name) => name in mods;
  app.window.require = req;
  app.internals.patchModal();
  const modal = new Modal();

  app.document.activeElement = null;
  modal.showModal();
  assert.equal(native.length, 1, 'opening the dialog focuses Save as before');

  app.document.activeElement = field;
  modal.showModal();
  assert.equal(native.length, 1, 'typing in the dialog keeps the focus');
  const restore = app.timers[app.timers.length - 1];
  restore.fn();
  save.focus();
  assert.equal(native.length, 2, 'Save can be focused again afterwards');
  assert.equal(Object.prototype.hasOwnProperty.call(field, 'focus'), false, 'the field itself is never touched');

  app.streamliner.config.maintenanceFilesFixes = false;
  modal.showModal();
  assert.equal(native.length, 3, 'off means off');
});

// A stand-in for a Bootstrap typeahead: the input, the last query, and a menu
// whose find('.active') answers with the one active item, if any.
function fakeTypeahead(value, query, activeItem) {
  const input = { value };
  const menu = {
    active: activeItem || null,
    find() {
      const hit = menu.active ? [menu.active] : [];
      hit.removeClass = () => { menu.active = null; return hit; };
      return hit;
    }
  };
  return { $element: [input], $menu: menu, query, options: { minLength: 3 }, input };
}

test('search suggestions: a reply is stale unless the box still wants it', () => {
  const { suggestionsStale } = load().streamliner._internals;
  const ta = fakeTypeahead('promo', 'promo');
  assert.equal(suggestionsStale(ta, ta.input), false, 'focused, unchanged, long enough');
  assert.equal(suggestionsStale(ta, {}), true, 'box lost focus');
  ta.__cmSettled = true;
  assert.equal(suggestionsStale(ta, ta.input), true, 'Enter since the lookup');
  const empty = fakeTypeahead('', '');
  assert.equal(suggestionsStale(empty, empty.input), true, 'box emptied');
  const short = fakeTypeahead('pr', 'pr');
  assert.equal(suggestionsStale(short, short.input), true, 'under minLength');
  const changed = fakeTypeahead('promos', 'promo');
  assert.equal(suggestionsStale(changed, changed.input), true, 'text changed since the lookup');
});

test('search suggestions: Enter or Tab drops a hover-only highlight and keeps a keyed one', () => {
  const { settleOnSelectKey } = load().streamliner._internals;
  const hovered = {};
  const ta = fakeTypeahead('promo', 'promo', hovered);
  settleOnSelectKey(ta);
  assert.equal(ta.$menu.active, null);
  assert.equal(ta.__cmSettled, true);

  const keyed = {};
  const tb = fakeTypeahead('promo', 'promo', keyed);
  tb.__cmKeyedItem = keyed;
  settleOnSelectKey(tb);
  assert.equal(tb.$menu.active, keyed);
});

test('search suggestions: switched off, Enter or Tab changes nothing', () => {
  const { settleOnSelectKey } = withConfig({ fixSearchSuggestions: false }).streamliner._internals;
  const hovered = {};
  const ta = fakeTypeahead('promo', 'promo', hovered);
  settleOnSelectKey(ta);
  assert.equal(ta.$menu.active, hovered);
  assert.equal(ta.__cmSettled, undefined);
});

// A menu with real items for the keyboard tests: each item carries its value
// and classes, and find() answers 'li' and '.active' the way jQuery would.
function fakeMenuTypeahead(value, values, opts) {
  opts = opts || {};
  const items = values.map((v) => ({
    value: v,
    className: '',
    getAttribute(k) { return k === 'data-value' ? this.value : null; }
  }));
  const wrap = (list) => Object.assign(list.slice(), {
    eq(n) { return wrap(list[n] ? [list[n]] : []); },
    addClass(c) { list.forEach((it) => { if (!it.className.split(' ').includes(c)) it.className = (it.className + ' ' + c).trim(); }); return this; },
    removeClass(c) { list.forEach((it) => { it.className = it.className.split(' ').filter((x) => x !== c).join(' '); }); return this; }
  });
  const menu = {
    find(sel) {
      if (sel === 'li') return wrap(items);
      return wrap(items.filter((it) => it.className.split(' ').includes('active')));
    }
  };
  const input = { value };
  const ta = {
    $element: [input], $menu: menu, query: value, options: { minLength: 3 },
    shown: !!opts.shown, lookups: 0,
    show() { this.shown = true; return this; },
    hide() { this.shown = false; return this; },
    lookup() { this.lookups++; return this; }
  };
  return { ta, input, items };
}

test('search suggestions: Down on a closed menu reopens cached items with the first chosen', () => {
  const { suggestionKeyDown } = load().streamliner._internals;
  const { ta, items } = fakeMenuTypeahead('yukon', ['a yukon', 'b yukon']);
  ta.__cmMenuQuery = 'yukon';
  assert.equal(suggestionKeyDown(ta, 'ArrowDown'), true);
  assert.equal(ta.shown, true);
  assert.equal(ta.lookups, 0);
  assert.equal(items[0].className, 'active');
  assert.equal(ta.__cmKeyedItem, items[0]);
});

test('search suggestions: Down asks for fresh items when the text changed', () => {
  const { suggestionKeyDown } = load().streamliner._internals;
  const { ta } = fakeMenuTypeahead('yukon', ['a yukon']);
  ta.__cmMenuQuery = 'yuk';
  assert.equal(suggestionKeyDown(ta, 'ArrowDown'), true);
  assert.equal(ta.shown, false);
  assert.equal(ta.lookups, 1);
  assert.equal(ta.__cmOpenOnReply, true);
});

test('search suggestions: Down under three characters is swallowed and opens nothing', () => {
  const { suggestionKeyDown } = load().streamliner._internals;
  const { ta } = fakeMenuTypeahead('yu', ['a yukon']);
  ta.__cmMenuQuery = 'yu';
  assert.equal(suggestionKeyDown(ta, 'ArrowDown'), true);
  assert.equal(ta.shown, false);
  assert.equal(ta.lookups, 0);
});

test('search suggestions: Tab closes an open menu and lets focus move', () => {
  const { suggestionKeyDown } = load().streamliner._internals;
  const { ta } = fakeMenuTypeahead('yukon', ['a yukon'], { shown: true });
  assert.equal(suggestionKeyDown(ta, 'Tab'), false);
  assert.equal(ta.shown, false);
  assert.equal(ta.__cmSettled, true);
});

test('search suggestions: Enter notes whether its keypress will search', () => {
  const { suggestionKeyDown } = load().streamliner._internals;
  const open = fakeMenuTypeahead('yukon', ['a yukon'], { shown: true });
  suggestionKeyDown(open.ta, 'Enter');
  assert.equal(open.ta.__cmEnterSearched, false, 'the plugin cancels the keydown');
  const closed = fakeMenuTypeahead('yukon', ['a yukon']);
  suggestionKeyDown(closed.ta, 'Enter');
  assert.equal(closed.ta.__cmEnterSearched, true);
});

test('search suggestions: switched off, the keys are left to the page', () => {
  const { suggestionKeyDown } = withConfig({ fixSearchSuggestions: false }).streamliner._internals;
  const { ta } = fakeMenuTypeahead('yukon', ['a yukon'], { shown: true });
  assert.equal(suggestionKeyDown(ta, 'Tab'), false);
  assert.equal(ta.shown, true);
  const closed = fakeMenuTypeahead('yukon', ['a yukon']);
  assert.equal(suggestionKeyDown(closed.ta, 'ArrowDown'), false);
  assert.equal(closed.ta.lookups, 0);
});

test('search suggestions: Escape keeps a reply still on its way from opening the menu', () => {
  const { suggestionKeyDown, suggestionsStale } = load().streamliner._internals;
  const { ta, input } = fakeMenuTypeahead('yukon', ['a yukon']);
  assert.equal(suggestionsStale(ta, input), false);
  assert.equal(suggestionKeyDown(ta, 'Escape'), false, 'the plugin still closes the menu');
  assert.equal(suggestionsStale(ta, input), true);
});

test('not Content Manager: without both files in head, the script does nothing', () => {
  const cases = [
    { cm: false },
    { markers: { profiles: null } },
    { markers: { profiles: null, icon: 'favicon.ico?_=13.70.01' } },
    { markers: { profiles: null, icon: 'webapp/favicon.ico?_=latest' } },
    { markers: { profiles: null, icon: 'webapp/favicon.ico?_=13.70.01', main: null } },
    { markers: { main: null } },
    { markers: { profiles: 'images/profiles/?css=false' } },
    { markers: { main: 'js/app/main' } },
    { markers: { main: 'js/main.js?_=latest' } },
    { markers: { main: 'other/js/main.js?_=13.50.02' } },
    { markers: { main: 'js/mainframe' } },
    { markers: { main: 'js/other/main.js?_=13.60.01' } }
  ];
  for (const opts of cases) {
    // Dark mode saved on, so a leak would show up as an early dark sheet.
    const app = load(Object.assign({ storage: { streamlinerConfig: '{"darkMode":true}' } }, opts));
    const label = JSON.stringify(opts);
    assert.equal(app.streamliner, undefined, label + ': no window.streamliner');
    assert.equal(app.window.cmHelper, undefined, label + ': no window.cmHelper');
    same(app.listeners, [], label + ': no listeners');
    same(app.timers, [], label + ': no timers');
    assert.equal(app.document.head.children.length, 0, label + ': no styles');
    same(app.warnings, [], label + ': no console output');
  }
});

test('Content Manager: the files as 11.01, 11.07, 12.00 and 13.60 write them are accepted', () => {
  for (const main of ['js/main', 'js/main.js?_=11.07.02', 'js/main.js?_=12.00.00', 'js/dist/main.js?_=13.60.01']) {
    const app = load({ markers: { main } });
    assert.equal(typeof app.streamliner.version, 'string', main);
  }
});

test('Content Manager 13.70 boots with its favicon and data-main loader', () => {
  const app = load({ markers: {
    profiles: null,
    icon: 'webapp/favicon.ico?_=13.70.01',
    main: 'js/dist/main.js?_=13.70.01'
  } });
  assert.equal(app.streamliner.version, require('../manifest.json').version);
});

// A stand-in for the app's language file: jquery.i18n.properties answers a
// missing key with "[key]" and fills {0} from its second argument.
function withLanguage(t, code, messages) {
  t.window.App = { getSession: () => ({ languageCode: code }) };
  t.window.jQuery = {
    i18n: {
      prop(key, arg) {
        if (!Object.prototype.hasOwnProperty.call(messages, key)) return '[' + key + ']';
        return arg === undefined ? messages[key] : messages[key].split('{0}').join(String(arg));
      }
    }
  };
  return t;
}

test('app text: the app wording, the English fallback, and the count in place', () => {
  const t = withLanguage(load(), 'pl', {
    'usage.message': 'Liczba komunikatów: {0}',
    'usage.messages': 'Liczba komunikatów: {0}',
    'ok': 'OK'
  });
  const { appText, appCount } = t.internals;
  assert.equal(appText('ok', 'fallback'), 'OK');
  assert.equal(appText('no.such.key', 'Used:'), 'Used:', 'a missing key falls back');
  assert.equal(appCount(3, 'usage.message', 'usage.messages', '{0} Message', '{0} Messages'),
    'Liczba komunikatów: 3', 'the translation decides where the count goes');
  assert.equal(appCount(1, 'usage.playlist', 'usage.playlists', '{0} Playlist', '{0} Playlists'),
    '1 Playlist', 'a missing plural key falls back with the count filled in');

  const bare = load().internals;
  assert.equal(bare.appText('ok', 'OK'), 'OK', 'no language file at all');
  assert.equal(bare.appCount(2, 'a', 'b', '{0} Message', '{0} Messages'), '2 Messages');
});

test('label overrides: English defaults stay in English, user overrides apply everywhere', () => {
  const custom = { 'maintenance-job': 'Maintenance', 'player-health': 'Probleme' };
  const storage = { streamlinerConfig: JSON.stringify({ labelOverrides: custom }) };

  const de = withLanguage(load({ storage }), 'de', {}).internals.buildOverrideIndex();
  same(de, { 'player-health': 'Probleme' }, 'an untouched default is skipped outside English');

  const en = withLanguage(load({ storage }), 'en', {}).internals.buildOverrideIndex();
  same(en, { 'maintenance-job': 'Maintenance', 'player-health': 'Probleme' });
});

test('text selection: only the schedule grid\'s bare "return false" counts as the leaked block', () => {
  const { isSelectBlock } = load().streamliner._internals;
  // As 11.x and 12.00 minify it, and as 13.x does.
  assert.equal(isSelectBlock({ handler: function(){return!1} }), true);
  assert.equal(isSelectBlock({ handler: function () { return false; } }), true);
  assert.equal(isSelectBlock({ handler: function(){return!1}, selector: '.panel' }), false, 'delegated');
  assert.equal(isSelectBlock({ handler: function(){return!1}, namespace: 'ui-disableSelection' }), false, 'namespaced');
  assert.equal(isSelectBlock({ handler: function(e){e.preventDefault()} }), false, 'does something else');
  assert.equal(isSelectBlock({ handler: function(){return true} }), false);
  assert.equal(isSelectBlock(null), false);
});
