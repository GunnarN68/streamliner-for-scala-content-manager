# Streamliner for Scala Content Manager

Streamliner provides various conveniences and fixes for Scala Content Manager, packaged as a Chrome extension (for Chrome, Edge, Chromium, and related browsers) and as a userscript (for Safari, Firefox, etc.). Both run the same
`streamliner.user.js`.

This repository is a personal fork of [Peter Cherna's Streamliner for Scala Content Manager](https://github.com/pcherna/streamliner-for-scala-content-manager), maintained by [@GunnarN68](https://github.com/GunnarN68). Peter's repository is the authoritative source for the original project and its releases. Changes made in this fork are personal contributions and are separate from Peter's releases unless accepted upstream.

Streamliner does not modify the Content Manager server or any of its data. Except as noted here, Streamliner's features change only what the browser renders, and never contact the server at all. The following features do read from Content Manager using the same API the page itself uses, and they send GET requests only:

* Template Usage
* Bypass Usage Dialog
* Maintenance Files Fixes
* Search Suggestions
* Player Metadata Columns
* Advanced Player Search

To configure Streamliner, click your username in the upper-right, and select the **Streamliner Settings** entry that is added to that drop-down. In languages other than English, the entry is called **Streamliner**. The first time you sign in to each Content Manager server, Streamliner's settings open automatically.

## Languages

Text that Streamliner adds to Content Manager's pages uses Content Manager's own wording in that language, for example the usage counts and the usage dialog.

The built-in short labels for the compact menus are English, so they apply only in English. The Advanced settings for this feature lets you add customizations for other languages (or for English) if you desire.

The Streamliner settings panel itself is only in English.

## Use of AI Coding Tools

This package was developed using Claude Code and Claude Opus 5 and 5.5.

## Features

### Dark Mode

Applies a dark mode theme to Content Manager.

### UI Transition Speed

Reduces or eliminates the delays introduced by Content Manager's UX transition animations.

### Text Only Compact Menus

(Content Manager 12.70 and up) Shows the Main Menu and the System Menu as compact text columns on either side of the page, with section headers, which are easier to identify than the original icons-only. On 12.70 the menus otherwise fly in behind the hamburger and the cog. On 13.x they are already compact side menus, and this keeps them open with text labels.

### Section Links

(Content Manager 13.x) The side-menu entry for the section you are in, such as Playlists, stays a link while you are deeper in that section. It takes you back to the section's list.

### List Filters

The various list filters only show the first several entries, with the rest hidden behind Show More. Now all choices are shown initially, in a box that scrolls. (This was already addressed by Scala in its newest versions.)

### Search Suggestions

Fixes a range of misbehaviors in the suggestions that a list's search box offers as you type. For example, a search could end up using a full media name that you never picked. Enter now searches for what you typed. Down opens the suggestions, and the arrow keys or a click pick one and search for it. Tab leaves the box without picking. On 13.50, picking a suggestion also runs the search, where Content Manager only fills in the box.

### Template Usage

Adds a Used: count to items in the template list, that links to those messages.

### Bypass Usage Dialog

Breaks a Used: count into its parts in the list, such as "2 Channels, 1 Message". Each part links straight to what it counts, instead of via the Usage Dialog.

Each part also names the first ten items it counts, in name order, and each name links to that item: "12 Playlists (A, B, … J, and 2 more)". The number of names is an advanced setting, and 0 turns the names off. The names cost one request per part. (Idea and prototype from [@GunnarN68](https://github.com/GunnarN68))

### Timeslot Playlist Link

The Timeslot Properties dialog links to its playlist again. Content Manager shows the name as plain text to a user who belongs to no workgroup, even when that user can open the playlist.

### Non-Scheduled Content

A channel's Non-Scheduled Content tab links to its playlist, and reads Non-Scheduled Content (1) while a playlist is set, the way the tabs beside it show their counts.

### Frame List

The schedule page lists a channel's frames by name under the frame map, each one a click away, in place of the Select a Different Frame dialog. A frame hidden behind another on the map is easy to reach.

### Player Generate Plan

Player Properties shows a Generate Plan button when there are no unsaved changes, so you need not go back to the player list to generate the plan.

### Player Metadata Columns

Enable **Player Metadata Columns** in Streamliner Settings. On the Players page, open **View Settings** to choose individual player metadata fields. The choices are saved for this Content Manager server and take effect immediately. Selected fields appear as columns to the right of the existing columns in the player list. When the columns exceed the available width, a synchronized horizontal scrollbar appears above the list.

Turning the feature off hides the added columns and controls without clearing your chosen fields. Use Scala's search field to filter players. Click any data column heading to sort by that field; click it again to reverse the order. The selection checkbox does not sort. Sorting applies only to players loaded on the current page, as indicated above the list.

Click **Update metadata** above the player list to fetch values for the current page. The update makes one GET request for all loaded players and times out after 30 seconds. Searches and page changes display cached values when available and do not fetch metadata automatically. Use **Update metadata** again when values may have changed. Empty fields display a dash; failed requests are reported beside the button.

### RustDesk Links

Streamliner adds a **RustDesk** link beside each player on the Players page when it finds a RustDesk ID. Configure one player metadata field with this exact format:

- **Field name:** `RustDesk ID` (case-sensitive; `RD` is not a metadata field alias).
- **Field type:** `STRING`, as a free-text value, not a PICKLIST.
- **Player value:** one raw RustDesk ID, for example `123456789`. It must start with a letter or digit, contain at least three characters, and use only letters, digits, `.`, `_`, or `-`. Do not include `RD:`, `rustdesk://`, whitespace, or a password.

As a fallback, include `RD: 123456789` in the player's description. A valid metadata value takes priority over the description. The link uses `rustdesk://123456789`. It opens the app only when the local RustDesk installation has registered that URL scheme and the browser allows the handoff. A custom branded client may use a different scheme. The feature can be turned off in Streamliner Settings.

Streamliner reads the IDs for the visible player page in one GET request. Failed requests are retried after 30 seconds. Reload the page to pick up a changed ID.

### Advanced Player Search

On the Players page, enter different player-name search criteria separated by semicolons, for example `BE0406*;CH502*`. Streamliner searches all players for each criterion, combines the matches into the normal Players list, and removes duplicate players. You can then select the resulting group and use the filled or empty star beside Fav. to add it to or remove it from Favorites. The normal player filters and pagination remain in effect. In a player-name pattern, `*` matches any number of characters and `?` matches one character. For example, `Oslo*` matches names beginning with “Oslo”, `*Oslo*` matches names containing “Oslo”, and `AB?12` matches one character in the third position. Wildcard matching is case-insensitive. Wildcard alternatives are matched locally against player names across all result pages; ordinary alternatives continue to use Scala's search. Wildcards apply only to player names, not metadata.

### Network Activity Shortcut and Filters

Adds **Network Activity** directly below **Player Problems** in Streamliner's compact left menu. The shortcut opens the same dialog as the button on the Player Problems page. The dialog also gains player-name and message-type filters. Enter one or more player-name fragments, separated by commas or semicolons, to show matching rows. Matching events load as you scroll, and **Export CSV** exports every event matching the current filter, including those not yet scrolled into view.

The **Store** choice is available in the dialog and in Streamliner Settings, and is remembered per server. **Store all data** (the default) keeps every event seen while the dialog is open, so you can change filters later. On busy servers, a long session can use substantial browser memory. **Store only filtered data** keeps events matching the active player and message-type filters. With no filter, it saves no events; changing or clearing a filter discards saved events that no longer match. Closing the dialog or reloading the page clears the saved events. The shortcut and filters share one on/off switch in Streamliner Settings; the shortcut appears when the compact left menu is enabled.

### Extended UserActivity

Adds an **Item** or **Items** detail below each User Activity reference when Scala returns an identifiable item or item list. Count-only references say that item names were not returned. If Scala shortens a list, the detail shows the names it did return and how many more were not included in the response. The feature does not make extra requests.

### Wide Channel Pickers

Player Properties shows wider channel pickers, so a long channel name fits in full. Content Manager makes each one 200px wide. The default here is 400px.

### Open Workgroup Root

Workgroup trees open with Root expanded, so the first level of workgroups shows without a click. This applies wherever you pick workgroups, and on System > Workgroups.

### Text Selection Fix

Once you click in a channel's schedule, Content Manager stops you selecting text anywhere, and Command-A or Ctrl-A fails even in a search box, until you reload. The schedule blocks selection so a drag in its grid highlights nothing, but it never lifts the block. This lifts it as soon as you let go of the mouse.

### Maintenance Files Fixes

Improves the file selection for a maintenance job's Install File task. It lists every file on one page, sorted without regard to case, and drops the warning icon on files in use, since they are already annotated. Upload opens the file chooser straight away, and a new upload is pre-selected as soon as it appears. A task's Type list shows every choice without scrolling. After an upload, the task dialog no longer pulls focus out of the field you are typing in, such as Install path.

### Focus Search

Adds a keyboard shortcut to focus each page's search box. Defaults to `/`, but can be changed to for example `Ctrl+k` or `Cmd+k`. In a dialog, the shortcut reaches the dialog's own search box.

### Page Keys

The `<` and `>` keys go to the previous and next page of any paged list, or of the open dialog. The pager's `<` and `>` buttons say so in their tooltips. Like the search shortcut, the keys do nothing while you are typing in a field.

### Host Identification

Shows the URL of this Content Manager on the login page and on the tab title. Useful if you're working with multiple instances.

### Login Button Fix

Fixes a problem where autofill, for example from a password manager, can't log in because Content Manager doesn't re-enable the disabled **Login** button in all cases. On 13.50 it also makes Enter sign in, so a password manager that submits with Enter works.

## Installing Streamliner

### Install as a Chrome extension (Chrome, Edge, and other Chromium-based browsers)

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click "Load unpacked" and pick this folder.
4. Reload any open Content Manager tab.

Chrome 111 or later is required, because the script must run in the page's own
JavaScript context to reach jQuery.

Chrome's prompt says the extension can read and change your data on all sites.
That is because the match pattern `*://*/ContentManager/*` puts the wildcard in
the host position, so that it can find any of your Content Managers. The script
still only runs on `/ContentManager` paths. Even there it does nothing unless the
page loads Content Manager's own files, so other software at that path is left alone.

Chrome adds a Streamliner button to its extensions menu. Click it to see the
version number and a reminder of where the settings are. The button has no
controls of its own. Settings stay on the Content Manager page, under your
username.

Pin the extension's button to the toolbar if you want this button in view.

### Install as a userscript

On Chrome, prefer the extension above, because Chrome now makes you turn
userscripts on by hand. On Firefox and Safari userscripts are the only route.

1. Install a userscript manager. [Violentmonkey](https://violentmonkey.github.io/)
   is open source and works on Chrome, Firefox and Safari.
   [Tampermonkey](https://www.tampermonkey.net/) is the other common choice.
2. Open the [install link for this fork](https://raw.githubusercontent.com/GunnarN68/streamliner-for-scala-content-manager/main/streamliner.user.js). The manager offers to install it.
3. Reload any open Content Manager tab.

The manager checks that same URL for updates, and finds one whenever the
`@version` line goes up. Some managers install an update on their own, and
others only report it and wait for you.

On Chrome, a userscript manager also needs its own permission before it can run
anything. Open the manager's entry in `chrome://extensions` and turn on **Allow
user scripts**. The extension approach above needs no such step.

## Development

The pure parts of the script have tests that run in Node with nothing
installed. They also check that the version agrees between `manifest.json`, the
`@version` header and the settings panel.

```bash
node --test
```

Anything that needs real layout or the app's own stylesheets is still tested
live, against the servers listed below.

## Tested Versions

Streamliner is tested against the following versions of Scala Content Manager.

* 11.01.xx
* 11.07.xx
* 12.00.xx
* 12.70.xx
* 13.50.xx
* 13.60.xx
* 13.70.01 (startup verified in this fork)

(Thanks to [@GunnarN68](https://github.com/GunnarN68) for assistance with 13.60.xx)

## Contact

Please report bugs and request features for this fork on [GitHub Issues](https://github.com/GunnarN68/streamliner-for-scala-content-manager/issues).

[Peter Cherna](https://github.com/pcherna) is available for contract work on Scala digital signage systems, including Content Manager, Player, and Designer. His work includes setup, scripting, data integration, troubleshooting, and custom tooling. Email him at [consulting@nightblade.net](mailto:consulting@nightblade.net).

## Scala

Scala Enterprise Content Manager is a product of [Scala](https://www.scala.com),
and the Scala name and logo are their trademarks. Streamliner is an independent
project, and this fork is not affiliated with, endorsed by, or supported by Scala.
[@GunnarN68](https://github.com/GunnarN68) works at Scala but maintains this fork
in a personal capacity, not on Scala's behalf. Scala is not responsible for the
changes in this fork.

The Streamliner icon is Peter Cherna's original artwork. It is not the Scala
logo, and it is not derived from any Scala file. Peter previously worked at Scala.

## License

Copyright (C) 2026 Peter Cherna

Streamliner is free software: you can redistribute it and/or modify it under the
terms of the GNU General Public License as published by the Free Software
Foundation, either version 3 of the License, or (at your option) any later
version.

Streamliner is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the GNU General Public License for more details.

The full text is in [LICENSE](LICENSE), and at
<https://www.gnu.org/licenses/gpl-3.0.html>.
