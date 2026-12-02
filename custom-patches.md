# Custom patches (branch `custom`)

**English** | [Русский](custom-patches.ru.md)

Branch `custom` = upstream `main` + our own changes. Every change in the code is marked with tags:

```
// <custom:patch-name> Description
our code
// </custom:patch-name>

// <custom-remove:patch-name>
// commented-out base code
// </custom-remove:patch-name>
```

In `.properties` files the same tags are used with `#`, in JSX - `{/* ... */}`. New files are wrapped entirely in one `custom`
block after the license. Tag check: `pwsh -File build\check-custom-tags.ps1`.
Update from upstream: merge `upstream/main` into `custom`. The branch is kept in the fork
(`origin`, push is allowed only there); upstream UMS is the remote `upstream`, fetch only.
UI strings of the patches are needed in all UMS languages: English (`messages.properties`) and Russian are written by hand,
the other 38 are translated and placed at the end of each `messages_<language>.properties` in blocks under the tags of their patch. A new patch string goes into English and Russian first, then translation into the other languages.
Update this file and the short `README-Custom.md` with every change.
Tests (JUnit 5, `src/test/java`, under the tags of their patch): `FullyPlayedLabelTest` (`playback-labels`),
`MacAddressesTest`, `MediaTableFilesStatusClearPlaybackTest` (`common`), `FolderManagerApiServletTest` (`folders-root`),
`PlaybackPositionTrackerTest` (`position-tracker`), `ControlFolderSettingsTest` (`reload-media`), `FolderResetActionTest`
(`folder-reset`), `IncompleteFilesTest` (`incomplete-files`). Run: `mvn test -P testing-windows`
(with `setup\build-tools.ps1`). A new patch gets new tests.

Summary:

| Patch | What it does | Files |
|---|---|---|
| `folders-root` | "Folders" folder (own name) in the root instead of the shared folders; "Folder management" web UI page | `UmsConfiguration`, `MediaStore`, `FoldersContainer`, `FolderManagerApiServlet` (new), `FileWatcher`, `WebGuiServerJetty`, `FullyPlayed`, `FolderManager/*.tsx`, `folder-service.tsx` (new), `ManageNavbar.tsx`, `UmsAppShell.tsx`, `messages*.properties` |
| `playback-labels` | Name = file name without suffixes, `[*]` / `[h:mm:ss]` label at the end, own thresholds | `UmsConfiguration`, `FullyPlayed`, `DidlHelper`, `StoreResourceHelper`, `StoreItem`, `messages*.properties` |
| `position-tracker` | Position from the player goes into the standard watched logic, label reset when playing from the start | `PlaybackPositionTracker` (new), `UmsConfiguration`, `Renderer`, `StoreItem`, `MediaMonitor`, `messages*.properties` |
| `folder-reset` | "Reset watched" item at the end of a folder: resets the labels of all files in the folder | `FolderResetAction` (new), `VirtualFolder`, `StoreContainer`, `UmsConfiguration`, `messages*.properties` |
| `reload-media` | "Control" folder in the root: reload the media library, restart the server, hibernate and shut down the PC | `ControlFolder`, `MediaRescanAction`, `ServerRestartAction`, `PowerAction` (new), `MediaStore`, `UmsConfiguration`, `CustomSettings.tsx`, `messages*.properties` |
| `common` | General improvements not tied to plugins: draggable left panel edge; device cards: rename, MAC, play icon, 3 per row; red server restart button in the header | `NavbarSplitter.tsx`, `RestartServerButton.tsx`, `RendererRenameModal.tsx`, `RendererNames`, `MacAddresses` (new), `UmsAppShell.tsx`, `Renderers.tsx`, `home-service.ts`, `Renderer`, `RendererItem`, `RenderersApiServlet`, `UmsConfiguration`, `messages*.properties` |
| `custom-settings` | "Custom Settings" tab in Server Settings for the settings of our patches | `CustomSettings.tsx` (new), `ServerSettings.tsx`, `messages*.properties` |
| `virtual-folders` | Virtual folders (one name, several folders) inside "Folders" and in media library scanning | `MediaStore`, `MediaScanner`, `ScanSharedFoldersButton.tsx` |
| `settings-reload` | Changing a setting rebuilds the shared folders too, not only the root | `MediaStore`, `Renderer` |
| `deep-browse` | A direct request for a folder by id (client bookmark) works right after a restart, without opening the root first | `MediaStore` |
| `server-uuid` | "New server UUID" button in Custom Settings: new server UUID and restart (for a copy of UMS on another PC) | `MediaServer`, `ActionsApiServlet`, `CustomSettings.tsx` (section in the `custom-settings` tag), `messages*.properties` |
| `incomplete-files` | Files still being downloaded (torrents) are not read by MediaInfo / FFmpeg: shown with an hourglass and without media data, checked again in the background, read once when complete | `IncompleteFiles` (new), `MediaScanner`, `MediaInfoStore`, `RealFile`, `DidlHelper`, `StoreResourceHelper`, `StoreItem`, `UmsConfiguration`, `CustomSettings.tsx` (section in the `custom-settings` tag), `FolderManagerApiServlet`, `FolderFiles.tsx`, `folder-service.tsx` (lines in the `folders-root` tag), `messages*.properties` |
| `network-interfaces` | Always visible "Network interfaces" section in General Settings: the adapter in use, the forced adapter, the skip list (suggestions of all adapters), the forced IP; the skip list applies on a media server restart | `NetworkConfiguration`, `PMS`, `UmsConfiguration`, `SettingsApiServlet`, `GeneralSettings.tsx`, `ServerSettings.tsx`, `settings-service.tsx`, `messages*.properties` |
| `logo` | Own logo instead of the UMS logo: at the start of the web UI header, web UI icon and browser tab, server icon on TV (DLNA), desktop window and tray, `UMS.exe` and installer, `README.md` | `UmsAppShell.tsx`; images `react-client/public/*`, `images/icon-*`, `icon-square-*`, `logo.*`, `external-resources/icon.ico`; `README.md` |
| `release` | GitHub releases of the fork: number `<upstream version>-custom.<N>` (for example `15.9.0-custom.1`), Windows x64 installer and portable zip; the number is shown in the web UI as the version | `project.properties`, `AboutApiServlet`; `build/release.ps1` (new), `build/build.ps1 -CustomVersion`, `release-custom.bat` in the root of the working folder |
| `readme-custom` | `README-Custom.md` - what the fork changes, for users (grouped by kind of change, English and Russian), link in `README.md` ("Custom fork"); the "Custom edition" tab on the "About" page shows this file (Markdown -> HTML via showdown, section chosen by the UI language: Russian or English) | `README-Custom.md` (new), `README.md`, `About.tsx`, `CustomEdition.tsx` (new), `messages*.properties`; dependency `showdown` and `@types/showdown` in `react-client/package.json` and `yarn.lock` (JSON has no tags) |
| `build-scripts` | Build scripts in `build/`, output files in `.gitignore`; the branch commit as `git.commit.id` (with uncommitted changes - `<commit>-dirty-<time>`, otherwise the browser keeps old translations); only the x86_64 installer (x86 is disabled in `pom.xml`, saves ~4 min) | `build/*`, `.gitignore`, `pom.xml` |

All settings of our patches: Server Settings -> **Custom Settings** -> Root folders:

```
[x] Show the "Folders" folder                    show_folders_container
    Name of the "Folders" folder (empty = default)   folders_container_name
[ ] Allow disk operations on the "Folder management" page   allow_disk_operations
[x] Use the Windows Recycle Bin when deleting                use_recycle_bin
    Label position   [At the start: [*] name.ext v]  playback_label_position
[x] Show the progress label [h:mm:ss]            show_progress_label
    Started from (seconds from the beginning)   60   progress_label_min_seconds
[x] Show the played label [*]                    show_played_label
    Played from (seconds before the end)       120   played_label_seconds_to_end
    Clear the label after playing from the start for (seconds)  2   label_reset_seconds
[x] Show the "Reset watched" item at the end of folders              show_folder_reset_item
```

The "Control" folder section:

```
[x] Show the "Control" folder in the root        show_control_folder
[x] Show "Reload media library"                  show_reload_media_item
[x] Show "Restart server"                        show_restart_server_item
[x] Show "Hibernate computer"                    show_hibernate_item
[x] Show "Shut down computer"                    show_shutdown_item
```

Server UUID section (patch `server-uuid`):

```
<current UUID>  [New server UUID]           -> uuid (new random) + restart of the media server
```

Files being downloaded section (patch `incomplete-files`):

```
    Seconds without changes before a file is read (0 = off)   60   incomplete_files_check_seconds
[x] Also treat files with empty (zero) blocks as not downloaded    incomplete_files_zero_check
```

---

## folders-root

### What it does

- Root of the server when `show_folders_container = true`:
  ```
  Media Library      (if show_media_library_folder = true)
  <Folders>          -> shared folders from Shared Content (F:\Video\...)
  ```
- "Folders" (`FoldersContainer`) collects all shared folders (`FolderContent`) instead of the root, including with
  `flatten_folders`; virtual folders and iTunes/iPhoto stay in the root. When the root is rebuilt, the found folders
  are moved without being recreated, and their ids are kept.
- Name: `folders_container_name` or, if empty, "Folders" (localized by the UI language). The internal (system) name is always
  `Folders`, so renaming does not change file ids and client addresses.
- The keys are in `NEED_RENDERERS_MEDIA_STORE_RELOAD_FLAGS`: changing them rebuilds the root for the devices.
- Turning "Folders" on once gives files new object ids (key "parent + name"): clients that store marks by address lose them once.

### Folder management (web UI)

The "Folder management" menu item (address `/folders`) after "Shared Content", for the right to view
settings; changes require the right to change settings. Three panels:

```
+----------------------+----------------------------------------------------------+---------------------------+
| [=][+][-]   [e][m][d]| Balthazar                                                | Mark played               |
| Series     [m]12 [e]5| [ ] Name                         Dur.    Codec    Size   | Mark all played           |
|  Detective [m]9  [e]3| [x] [*] Balthazar.S01E06.mkv     59:32   H264     1.2 GB | Mark unplayed             |
|   Balthazar [m]9 [e]3| [ ] [30:43] Balthazar.S01E05...  58:10   H264     1.1 GB | Mark all unplayed         |
| TV         [m]40 [e]0|                                                          | ------------------------- |
|                      | [filter] Selected 1 (1.2 GB)  Played ...  Total ...      | Delete played from disk   |
|                      |                                                          | Delete selected from disk |
+----------------------+----------------------------------------------------------+---------------------------+
```

- The page title "Folder management" is small (`md`) and is not shown on a phone (< 48em); the tree and file panels
  fill the height of the window below it.
- On the left - a tree of subfolders of the active Shared Content folders (hidden, `.` folders and `ignored_folder_names` are not
  shown). To the right of the folder name - columns (all with subfolders, `nodeProps` of the tree): played (in the color
  of the selected folder; 0 - empty), number of audio/video files, their size. The top row of the tree panel (icon buttons with a rounded border):
  first a burger (tooltip "Options") that opens a popup with the checkboxes "Show played", "Show counts", "Show size" and
  "Merge virtual folders", then "+" / "-" (expand all / collapse all branches, tooltips "Expand all" / "Collapse all"); on the
  right of the same row - the header of the columns, icons only (eye, film, disk) with tooltips (on a tablet the header
  is a separate line that scrolls sideways with the tree). The tree takes all the rest of the panel height. After actions
  the tree is refreshed.
- Between the tree and the list there is a splitter (`PanelSplitter`): tree width 200..700 px; a second splitter - between
  the list and the button panel, panel width 120..400 px. Button labels wrap by words, longer than 4 lines
  are cut with "..."; the full text is in a tooltip. On a tablet
  (from `sm` 48em to below `md` 62em) the tree (140..500 px, own stored width) and the file list stay side by side;
  the tree is as wide as its longest name and the list is at least 560 px wide, both scroll sideways (the column icons
  of the tree scroll with it and stay at the top). The button panel is hidden: a burger button at the right of the folder
  title above the list opens the same buttons in a popup menu (tooltip "Actions", `FolderActionsMenu`). On a narrower
  screen (< 48em) the panels go one under another.
- Remembered in the browser (`localStorage`): checkboxes, tree and button panel widths, the last opened folder. When the page opens
  this folder is selected and the branches leading to it are expanded; if it no longer exists - the nearest existing folder above.
- Filter by file name (all words, case-insensitive): hidden by default to save height. The first button of the status line
  under the list (filter icon, tooltip "Filter by name (all words)") shows the filter field above the totals and focuses it; pressing it
  again (or Esc in the field) hides the field and clears the filter, the cross in the field only clears it. The button is
  there also while no folder is open (the filter narrows the tree too). The filter is kept when moving to another folder and is not remembered in the browser. The list, the status line
  and the actions see only the matching files: "Mark all played", "Delete played from disk" and the selection do not touch
  files hidden by the filter. If all are hidden - "No files match the filter".
  The tree is filtered too (300 ms after typing, `GET tree?filter=...`, the same rule on the server): only folders
  with matching files (in the folder itself or below) remain, their counters (files, played, size)
  count only the matching files; all branches are expanded. After the filter is cleared the previous expansion comes back.
  While the filter is active, there is no "Delete folder from disk" button: the tree counters show only the matching files,
  but the whole folder is deleted.
- In the center - the audio and video files of the selected folder (without subfolders): name with a label, duration, codec (video; for audio files - audio), video size (`1920x1080`), file size; duration, codec and video size come from the database,
  for files not yet scanned they are empty. The "Name" header is text, the column takes the rest of the width; the headers of the
  other columns are icons (clock, film, frame, disk) with tooltips, as above the tree; the width of these columns depends on
  the content. Sorting - click on a column header, a repeated click changes the direction (names are sorted "naturally": 2 before 10; video size - by the number of pixels). Under the list there is a status line
  (`FolderStatusBar`): the filter button, then selected, played, total - the number of files and their total size, with icons. On the right -
  actions, a panel 250 px wide.
- Names - with a label by the same settings as for devices (`FullyPlayed.addPlaybackLabel`: position, thresholds,
  label switches); played files (`[*]`) are dimmed, with an eye icon before the name. A file still being downloaded
  (patch `incomplete-files`, field `incomplete`) has a dark yellow hourglass icon before the name. The checkbox in the header selects all / clears the selection.
- "Read media info" (first in the actions panel): reads duration, codecs and video size of the open folder's files into
  the media library in the background, the same parsing as when a client browses them (`POST /v1/api/folders/read
  {path}`, progress `GET .../read` -> `{running, done, total}`; one job at a time). The button shows "Reading media
  info: n of N", then the list and the tree reload.
- "Mark unplayed" clears both "played" and the stop point (the `[h:mm:ss]` label goes too), without
  increasing the play counter (`MediaStatusStore.clearPlayback`, see `common`). Files in shared folders without
  "monitored" are not marked (UMS does not store status there) - a warning with their number is shown.
- Deletion - a warning window with the list of files; files are deleted from the disk permanently (`Files.delete`), not to the
  Recycle Bin, and are removed from the media library at once in the same way as the standard folder watching
  (`MediaInfoStore.removeMediaEntry`: the file and its status in the database and caches; `fileRemoved` for the already created device
  media libraries; SystemUpdateID). A file that is no longer on the disk is only removed from the media library. Message: how many
  files were deleted and how much space was freed.
- Virtual folders of Shared Content (type "Virtual folders": one name, several folders) - a tree node with its own
  name and a "folder" icon (value `virtual:Name`, nested - `virtual:Name/Inner`). Checkbox in the burger menu of the tree
  "Merge virtual folders" (`localStorage`, enabled by default):
  ```
  enabled                                   disabled
  Series              <- F:\ and E:\ together   Series
    Balthazar  (F:)                           F:\Video\Series
    Detective  (E:)                             Balthazar
                                              E:\Video\Series
                                                Detective
  ```
  Enabled - as for devices (the standard `VirtualFolder`): files and subfolders of all its folders together, by name;
  same-named subfolders of different disks are two nodes. Disabled - each folder is a separate node inside, labeled with its full
  path. Selecting a virtual folder node shows the top-level files of all its folders; the list header shows the name.
  Folders of virtual folders count as shared for path checks (marks, deletion). The node of a shared folder that is a disk root is
  labeled with its path (`E:\`); before it was empty.
- At the bottom of the action panel, under file deletion, there is a red "Delete folder from disk" button
  : it deletes the open folder with all its content (subfolders, any files, not only audio/video) after confirmation
  (path, warning, number and size of the audio/video files from the tree). Available only for a real folder below a
  shared folder: not for a shared folder (the root of the tree, a folder directly in a virtual folder node) and not for a virtual folder;
  the server also refuses (with the reason in the response, `reason`) if another shared folder lies inside (comparison by real
  paths `toRealPath`; both disabled shared folders and the folders of virtual folders are taken into account), or if there is a link on the path
  from the shared folder to the target (each link is checked without following it; the same for file deletion). The nodes of the shared
  folders themselves are marked by the tree with `nodeProps.shared`. A symlink and a junction inside
  are deleted as links, the content of their target is not touched (the sign is attributes without following the link: `isSymbolicLink`
  or `isOther`; the canonical path of a junction is not resolved). Deleted audio/video files leave the media library as for file deletion, the folder
  node leaves the device trees (`MediaStore.fileRemoved`). Files that could not be deleted remain (with their
  folders), their names are in the error message. After deletion the parent folder is opened.
- API: `FolderManagerApiServlet`, `/v1/api/folders/` - `GET tree[?merge=false][&filter=words]`, `POST files {path}`,
  `POST mark {paths, played}` -> `{count, skipped}`, `POST delete {paths}` -> `{deleted, freed, failed}`, `POST delete-folder {path}` -> `{deleted, freed, failed, removed}`. Each
  path is checked by its canonical path (`..`, junction, symlink do not lead out of a shared folder; a shared folder can be
  a disk root): only inside an active shared folder, only audio/video. After that the original path is used - the status
  is stored by it, and the devices use it too. The tree does not loop through a junction to a folder above (a folder that is already above
  on this path - by its real path, the junction is resolved - is shown without content); one folder in two
  places (shared and inside a virtual folder) is shown in full in both. Status is for the user of the account (without authentication - 0, as for
  devices).

### Settings in the UI

Custom Settings -> Root folders:
- "Show the "Folders" folder" with a tooltip;
- right after it "Name of the "Folders" folder (empty = default)", active only when the checkbox is on;
- "Allow disk operations on the "Folder management" page", off by default: without it the page has no delete buttons (for files and folders), and the server answers
  403 to `delete` / `delete-folder`;
- "Use the Windows Recycle Bin when deleting", on by default, active only when disk operations are allowed: files and the folder go to the Recycle Bin (own `SHFileOperationW` call with the UTF-16 path: `FileUtils.moveToTrash` from jna-platform garbles non-ASCII paths;
  a folder is moved as a whole in one operation, links inside stay links); the confirmation and result texts mention the Recycle Bin.
  Before a folder is moved, UMS stops watching it and its subfolders (`FileWatcher.unwatch`): open watch handles prevent Windows from moving the folder (error `0x7C`); if the move fails, watching is restored
  (`FileWatcher.rewatch`) and nothing is deleted.
  Windows silently deletes permanently what it cannot put into the Recycle Bin, so before the move the server refuses:
  a non-local non-removable drive or UNC (`NotFixedDrive`), the Recycle Bin of the drive is turned off (`RecycleBinOff`, `NukeOnDelete`),
  the size is larger than the Recycle Bin size (`TooLargeForRecycleBin`, `MaxCapacity`; both from
  `HKCU\...\Explorer\BitBucket\Volume\{GUID}`, without the key - 5% of the disk). The request carries the mode the page warned about (`recycle`); if the setting has changed since then - response 409, the page reloads the settings.

### Settings in conf (`UMS.conf`)

| Key | Default | Value |
|---|---|---|
| `show_folders_container` | `false` | `true` - shared folders inside "Folders" |
| `folders_container_name` | `""` | own folder name; empty - "Folders" (localized by the UI language; in `VALID_EMPTY_KEYS`, can be cleared from the UI) |
| `allow_disk_operations` | `false` | `true` - disk delete buttons on the "Folder management" page |
| `use_recycle_bin` | `true` | `true` - delete to the Windows Recycle Bin, `false` - permanently |

---

## playback-labels

### What it does

- Name for clients (DLNA: `DidlHelper`, `StoreResourceHelper`; web player: `StoreItem.getLocalizedResumeName`)
  = display name without the suffix (`{Audio: ...}`, `{English subtitles}`); the extension - by the standard settings.
  The suffix is removed only from ordinary files (`FullyPlayed.getTitleSuffix`): in `#--TRANSCODE--#` and in virtual
  entries (DVD chapters) it stays, there it tells the variants apart.
- A label from the server database data (`FILES_STATUS`) is added at the start of the name (by default) or at the end (`playback_label_position`),
  `FullyPlayed.addPlaybackLabel`:
  ```
  <name.ext>              no stop point, or it is less than "Started from" seconds from the beginning
  [mm:ss] <name.ext>      stop point from "Started from" seconds on, more than "Played from" seconds before the end
  [h:mm:ss] <name.ext>    the same, the point is more than an hour
  [*] <name.ext>          marked in the database as played (standard or manually), or stopped less than
                          "Played from" seconds before the end
  ```
  At the end (`end`): `<name.ext> [*]`. At the start the label is visible also for long names that the client cuts.
  Each label can be switched off (`show_progress_label`, `show_played_label`). The thresholds are our own, not `resume_back`. A file shorter than both thresholds together (default 180 seconds) gets no label from its position, only `[*]` when it is marked played in the database.
- The stop point is always written to the database (standard, `MediaMonitor`); the thresholds affect only the display.
- Does not depend on `resume` ("Enable video resuming"): it controls only the virtual "Resume: ..." entries and the
  files of `data\resume\`. `resume = false` is recommended - no extra entries for one file.
- Status is stored only for files in shared folders with the "monitored" checkbox (the standard UMS rule).
- Folders have no label: UMS does not store the watch status for folders; the folder block in `StoreResourceHelper` is kept
  in case upstream adds it.
- The label is set regardless of whether the device shows thumbnails (standard `[Watched]` only without thumbnails).
  The standard `FullyPlayed.addFullyPlayedNamePrefix` is not touched (it is no longer called).
- The file address (`<res>`) does not change: it contains the file name, not the display title.
- Titles are built at each play, so the label keys do not rebuild the media libraries: changing them only
  increases SystemUpdateID (`NEED_RENDERERS_TITLES_REFRESH_FLAGS`, handled in `PMS`), and clients reread
  the folders and get the new titles.

### Settings in the UI

Custom Settings -> Root folders:
- "Label position": "At the start: [*] name.ext" / "At the end: name.ext [*]";
- "Show the progress label [h:mm:ss]" and "Started from (seconds from the beginning)";
- "Show the played label [*]" and "Played from (seconds before the end)".

### Settings in conf (`UMS.conf`)

| Key | Default | Value |
|---|---|---|
| `playback_label_position` | `start` | `start` - label before the name, `end` - after it |
| `show_progress_label` | `true` | the `[h:mm:ss]` label |
| `progress_label_min_seconds` | `60` | from how many seconds from the beginning the stop point is shown |
| `show_played_label` | `true` | the `[*]` label |
| `played_label_seconds_to_end` | `120` | the file counts as played for the label when stopped less than this many seconds before the end |
| `resume` | `false` recommended | without the virtual "Resume: ..." entries |

---

## position-tracker

### What it does

- `Renderer.alert()` passes each change of the player state (AVTransport events and polling of
  `GetPositionInfo` once a second during playback) to `PlaybackPositionTracker.update`.
- The tracker remembers the last position (`RelTime`) of a UMS file (address `/ums/media/<uuid>/<id>/...`) separately for
  each device. On `STOPPED` / change of file it passes it to the standard `MediaMonitor.stopped` (via
  `MediaStore.stopPlaying`), which uses it instead of an estimate from the time of the HTTP stream. Writing to the database, "played"
  (`minimum_watched_play_time`, `resume_back`), the "Fully played action" and the list refresh are standard.
- While the device plays the file (the client may have buffered the stream) and for 2 minutes after its `STOPPED`, the estimate
  from the HTTP stream is ignored for this device + file pair. Other devices are not affected.
- A device switching to a foreign stream (not `/ums/media/`) ends the previous file the same way as `STOPPED`. If a device has no events
  for 5 minutes (switched off, left without `STOPPED`), the record is dropped and the standard HTTP-stream estimate works again for this file.
  On pause the record does not expire: during a pause the device is not polled.
- Label reset: the file was started from the beginning (without seeking) and after `label_reset_seconds` seconds (2 by default) it still
  plays from the beginning on the same device - the stop point becomes 0, "played" is cleared (without increasing the play counter, `MediaStatusStore.clearPlayback`), and clients get the
  update. Trial requests and thumbnails do not clear the label. If you seek after starting from the beginning later than this
  time, the label is already removed (the new stop point is still written when stopping). `0` - never reset.
- Limitation: players that do not report the position (`GetPositionInfo` is not implemented, for example movian) and download
  the file into their own cache do not give the server the exact position - for them the standard estimate by stream time remains.

### Settings in the UI

Custom Settings -> Root folders: "Clear the label after playing from the start for (seconds)", with a tooltip. Related standard setting: Transcoding
Settings -> "Disable all transcoding" (the patches do not need transcoding).

### Settings in conf (`UMS.conf`)

| Key | Default | Value |
|---|---|---|
| `label_reset_seconds` | `2` | after how many seconds of playing from the start the label is cleared; `0` - never |

Standard: `resume_back` (when UMS marks "played" itself), `minimum_watched_play_time`,
`disable_transcoding = true` (recommended).

---

## folder-reset

### What it does

- Each shared folder that contains files ends with the "Reset watched" item (`FolderResetAction`). After sorting it goes back
  to the end (`StoreContainer.sortChildrenIfNeeded`). It is not added to folders in A-Z mode (`atz_limit`).
- Starting the item: for all files of this folder (without subfolders) that have a label, the stop point 0 is set in the database
  and "played" is cleared (`MediaStatusStore.clearPlayback`: the play counter does not grow; in folders without
  "monitored" the status is not stored and is not changed), and the folder is refreshed on the clients. The user is the device's account.
- The item is a standard action item (`VirtualVideoActionLocalized`), it works exactly like the built-in UMS items
  ("Restart server" in the server settings folder): an action when the item is requested, the standard
  video `videos/action_success-512.mpg`, the standard thumbnail `images/store/action-ok.png`. There are no own videos or processing.

### Settings in the UI

Custom Settings -> Root folders: "Show the "Reset watched" item at the end of folders", with a tooltip.

### Settings in conf (`UMS.conf`)

| Key | Default | Value |
|---|---|---|
| `show_folder_reset_item` | `true` | the "Reset watched" item at the end of folders with files (in `NEED_RENDERERS_MEDIA_STORE_RELOAD_FLAGS`) |

---

## reload-media

### What it does

- The root ends with the "Control" folder (`ControlFolder`) with action items, each one
  switched on by its own setting; the folder is hidden if none of them is on:
  ```
  Control
    Reload media library   MediaRescanAction
    Restart server         ServerRestartAction
    Hibernate computer     PowerAction HIBERNATE   (Windows only)
    Shut down computer     PowerAction SHUT_DOWN   (Windows only)
  ```
- The items are standard action items (`VirtualVideoActionLocalized`), they work exactly like the built-in UMS items
  ("Restart server", "Shut down computer" in the server settings folder): an action when the item is requested, the standard
  video `videos/action_success-512.mpg`, the standard thumbnails (`action-ok.png`, `action-restart.png`,
  `action-shutdown.png`). There are no own videos, delays or streams.
- "Reload media library" calls the standard `MediaScanner.startMediaScan()`: all files of all shared folders are read
  into the server database (the same as "Scan media library" in Shared Content), followed by the database analysis. If a scan is
  already running, a second one is not started. Progress and time are in `debug.log` ("Media scan started" / "completed").
- "Restart server" is the standard `PMS.get().resetMediaServer()`, like the built-in item and the "Restart server" button
  of the web UI: the media server stops, the devices are reset, the server starts again; UMS keeps running.
- "Hibernate computer" is `shutdown.exe /h`; "Shut down computer" is the standard `ProcessUtil.shutDownComputer()`
  (`shutdown.exe -s -t 0`, then UMS exits cleanly). Immediately when the item is started.
- In `debug.log`: "Media library reload / Server restart / Hibernation / Shutdown requested by <device>".

### Settings in the UI

Custom Settings -> "The "Control" folder" section: "Show the "Control" folder in the root",
then the checkboxes of the items (active when the folder is on), each with a tooltip.

### Settings in conf (`UMS.conf`)

All keys are in `NEED_RENDERERS_MEDIA_STORE_RELOAD_FLAGS` (the root is rebuilt at once).

| Key | Default | Value |
|---|---|---|
| `show_control_folder` | `true` | the "Control" folder in the root |
| `show_reload_media_item` | `true` | "Reload media library" in the folder |
| `show_restart_server_item` | `true` | "Restart server" in the folder |
| `show_hibernate_item` | `true` | "Hibernate computer" in the folder (Windows only) |
| `show_shutdown_item` | `true` | "Shut down computer" in the folder (Windows only) |

---

## common

General web UI improvements not tied to plugins.

### What it does

- Draggable edge of the left panel (settings and player navigation), `NavbarSplitter`: a thin strip on the inner
  edge of the panel, the cursor "resize". Width 100..500 px (as for the "Navbar width" sliders on the
  Customize page). Stored in the same standard browser keys `mantine-navbar-width-sm/md/lg` - separately for the small,
  medium and large screen (the width of the current one changes); the Customize sliders show the same value.
- On a narrow screen (less than `sm`, the panel slides out by a button) there is no edge. For right-to-left writing the edge is on the left.
- Tablet layout (`utils/tablet-layout.ts`, from `sm` 48em to below `md` 62em): the left panel of the settings pages
  shows only icons (60 px, `NavbarButton`, the label is a tooltip), without the draggable edge; the player navigation keeps
  its width. The header and the bottom status line blur the content scrolled under them (`backdrop-filter`), so it is not
  readable through their semi-transparent background.
- Red icon button for restarting the server at the right edge of the header, after the user menu
  (`RestartServerButton`, tooltip "Restart server"): the same `Server.Restart` action and the same confirmation window as the button on the
  "Tools" page (restart of the media services, not of the application). Visible with the "restart server" right, not in player mode.
- Copy icon buttons after the IP and MAC in the card (`CopyValueButton`, the standard `CopyButton`); after copying,
  a check mark is shown for a second. Copying to the clipboard requires a secure context: it works on `http://localhost`; when the UI is opened by IP on the network, the browser may not allow it.
- The menu item "Manage accounts" has a shorter Russian translation (`ManageAccounts` in
  `messages_ru.properties`; the English does not change).
- Renaming a device (Home -> card -> "..." menu -> "Rename"): the own name
  is shown instead of the name the device reports (UPnP `friendlyName`, for example two "movian" devices). `RendererNames` stores names by UUID in `UMS.conf` (`renderers_name`, like the standard `renderers_user`: JSON with `"`
  written as `|`, so `"` and `|` are removed from the name). `Renderer.getRendererName()` returns the own name first -
  it is visible everywhere (cards, logs, player). A renamed device shows `*` after the name in the card; the tooltip on hover shows the device name. An empty name or the "Device name" button returns the device name.
- MAC address in the card under the IP (`MacAddresses`): from the system ARP table (`arp -a <ip>`, on Linux/macOS with `-n`),
  cached by IP. The lookup does not delay the card update: `arp` runs in the background (one per IP, no longer than 5 s, a failed
  attempt is repeated at most once a minute), and the found MAC updates the card itself. Empty for this computer and
  for switched-off devices.
- The bottom status line is always visible: the earlier messages on the left, on the right "Universal Media Server <version> custom
  edition - <build date and time>". The build time is local, `build\build.ps1` passes `-Dbuild.time`, in
  `project.properties` it is `project.build.time`, the "About" API returns `buildTime` (empty for a build without build.ps1).
- Status helpers for our patches (`MediaStatusStore`): `isStatusStored(path)` - whether UMS stores the status of the file
  (a folder with "monitored"); `clearPlayback(path, user)` - clears "played" and resets the stop point without
  increasing the play counter, in one request (`MediaTableFilesStatus.clearPlayback`); `false` if there is nothing to clear
  (no label or a folder without "monitored").
- `Renderer.hasMediaStore()` - whether the device has a media library, without creating it.
- Device cards (Home): an icon before the name - a green "play" during playback, a grey "pause" on
  pause (`state.playback` 1 / 2); 3 cards per row on a wide screen (2 on a medium one, 1 on a narrow one); the device picture is 30% smaller (112 px) with margins at the top and bottom; IP and MAC in the same font size.

### Settings in the UI

None (the panel width - by dragging or with the Customize -> Navbar width sliders; the name - in the device card menu).

### Settings in conf (`UMS.conf`)

| Key | Default | Value |
|---|---|---|
| `renderers_name` | `{}` | own device names by UUID (set from the UI) |

---

## custom-settings

### What it does

The "Custom Settings" tab in Server Settings, always visible (it does not depend on "Show advanced
settings"). All settings of our patches that have a UI are here; the standard tabs are not changed. The component
`CustomSettings.tsx`; the tab and the panel are added to `ServerSettings.tsx`.

Sections: Root folders - the settings of `folders-root`, `playback-labels`, `position-tracker` and
`folder-reset`, `reload-media`.

### Settings in the UI

The tab itself is the UI; new settings of the patches are added here, the strings - in English and Russian.
A key can be saved from the UI only if it is in `UmsConfiguration.getWebSettingsWithDefaults()`.

### Settings in conf (`UMS.conf`)

No keys of its own.

---

## virtual-folders

### What it does

The standard virtual folders of Shared Content (type "Virtual folders": own name and a list of folders,
whose content is shown together) are built into our patches:

- With `show_folders_container = true` a virtual folder is created inside "Folders" (`MediaStore.setVirtualFolderContent`),
  like ordinary shared folders, not in the root. The "Path" field of a virtual folder is counted from "Folders".
- "Scan media library" (`MediaScanner.setSharedContent`) also goes through the active virtual
  folders (standard - only the ordinary shared folders); the "add to the media library" flag of a virtual folder is respected.
  The "Scan media library" button in Shared Content is visible also when there are only virtual folders
  (`ScanSharedFoldersButton`, standard - only when there is an ordinary folder).
- The "Folder management" page - see `folders-root` (the page code is entirely in the `folders-root` tags).

Do not keep the same folder both as a separate shared folder and inside a virtual folder: the devices will show it twice.

### Settings in the UI

Standard: Shared Content -> Add -> Type "Virtual folders", Name, "Shared folders" (several). The checkbox
"Merge virtual folders" is on the "Folder management" page.

### Settings in conf (`UMS.conf`)

No keys of its own (virtual folders are in `SHARED.conf`).

---

## deep-browse

### What it does

Fix for an upstream bug. The folder ids are permanent (the `STORE_IDS` table in the database), so clients (for example,
Movian bookmarks `upnp:<uuid>:<service>:<id>`) open a folder directly by its id. After a UMS restart the device's folder tree
in memory is empty, and `MediaStore.recreateResource()` restores a folder by the chain of parents from the database.
The chain starts below the root (id 0), and the root is built only when `0` is opened: until the client opened the root,
the first folder of the chain was not found, and the request returned "object not found".

The patch: `getWeakResource(String)` first builds the root of this device if it does not exist yet and the id is not found - before
the lock by id (building the root itself takes the locks by id, the reverse order could hang). A thread that is
building the root right now (`Thread.holdsLock(this)`: when building `DbIdLibrary` itself looks up folders by id, for example "Audio")
does not build the root again - otherwise infinite recursion (`StackOverflowError`); other threads wait for the end of the building on
the `MediaStore` monitor and then go on with the ready root.

### Settings in the UI

None.

### Settings in conf (`UMS.conf`)

None.

---

## server-uuid

### What it does

Devices tell servers apart by the UPnP UUID (`uuid` in `UMS.conf`). When UMS is copied to another computer together with
`portable\UMS.conf`, the `uuid` is copied too: two servers with one device UUID (Movian) are treated as one - they show the content of one under the name of the other, and bookmarks open on the wrong server.

The patch: Server Settings -> Custom Settings -> "Server UUID" section: the current UUID and a red "New server UUID"
button with confirmation. The `Server.NewUuid` action (`ActionsApiServlet`, the "restart server" and "change settings" rights): `MediaServer.renewUuid()` creates a random UUID, writes it to `UMS.conf` and to the `MediaServer.uuid` cache,
then the standard restart of the media server (`PMS.resetMediaServer()`) - the UPnP device is created
again already with the new UUID. The current UUID is returned by `GET /v1/api/actions` (`serverUuid`). Client bookmarks to this
server stop working after the change (they contain the old UUID).

### Settings in the UI

Custom Settings -> "Server UUID": the "New server UUID" button (not a setting, an action at once).

### Settings in conf (`UMS.conf`)

No keys of its own; the standard `uuid` is changed.

---

## incomplete-files

### What it does

Torrent clients (qBittorrent and others) create the file at its full size at once and do not lock it, so the standard
check before parsing ("the size does not change and the file is not locked") passes. MediaInfo then reads gigabytes of
zeros at 100% CPU per file (several cores at once while a series is downloading), FFmpeg fails after it and the file is
hidden as "could not be parsed". The same happens when a TV opens the folder.

The patch (`IncompleteFiles`): a file is **unfinished** when

- it was changed less than `incomplete_files_check_seconds` ago (a time in the future - wrong clock of a camera or a
  NAS - does not count), or
- it cannot be read now, or it is still open for writing by another process (a stalled copy), or
- (`incomplete_files_zero_check`) one of 16 sampled 64 KB blocks (start, end and evenly in between, ~1 MB read)
  consists of zeros only - a part that is not downloaded yet, for example a queued or paused torrent. The zero check
  is done for video containers (`mkv`, `mp4`, `avi`, `ts`, `m2ts`, `mpg`, ...) always, for other files (audio, disc
  images) only after UMS saw them being written since its start: a finished audio file or disc image can contain
  zeros too (silence in a WAV file, free space in an ISO). A small missing part between the samples is not seen; while a torrent is downloading the first rule
  catches it anyway.

An unfinished file is not given to MediaInfo / FFmpeg (`MediaScanner.parseFileEntry`, `MediaInfoStore.getMediaInfo`,
the FFmpeg fallback in `RealFile.isValid`): it is shown in its folder **without media data** and with an **hourglass**
(U+23F3) before the title (DLNA and the web player); on the "Folder management" page the file has a dark yellow
hourglass icon before its name (files known as unfinished, or without media data and changed less than the interval
ago; the listing reads no files). A new file found while it is being written appears in the open folders at once (with
the hourglass), not only after the download. It is remembered and checked again in the background once per
interval (thread "Incomplete files check", lowest priority); an unchanged file found by its zero blocks is not read
again until it changes. When a file is ready, the renderers resolve it again (`ConnectedRenderers.invalidateRendererCache`)
and it goes through the standard path of a new file (database, refresh of the folder on the TVs) - the hourglass
disappears and duration / codecs appear.

### Settings in the UI

Custom Settings -> "Files being downloaded": the seconds field (0 = the patch is off, standard behaviour) and the
zero blocks checkbox.

### Settings in conf (`UMS.conf`)

| Key | Default | Meaning |
|---|---|---|
| `incomplete_files_check_seconds` | `60` | A file must stay unchanged this long before it is read; also the interval of the background check. `0` = off |
| `incomplete_files_zero_check` | `true` | A file with an all-zero sampled block counts as not downloaded |

---

## logo

### What it does

Own logo (source - `E:\Soft\UniversalMediaServer\resource\Logo.png`, 427x395, transparent background) instead of the
UMS logo. All pictures are made from it (Pillow, LANCZOS resize, the logo centered in a square):

| Where it shows | Files |
|---|---|
| Web UI header | `UmsAppShell.tsx`: `/icon-256.png` 36x36 at the start of the left group (after the menu button on a narrow screen), tag `custom:logo` |
| "About" page (`/about`) | `About.tsx`: `/icon-256.png` 96x96 above the program name, tag `custom:logo` |
| Web UI, browser tab, iOS | `react-client/public/favicon.ico` (16, 32, 48), `icon-32.png`, `icon-256.png`, `apple-touch-icon.png` (180) |
| Server icon on TV (DLNA) | `src/main/resources/images/icon-square-{48,120,128,256}.png` and `-{48,120,128}.jpg` - on a dark blue background `#0E162C` (opaque) |
| Window and tray of the desktop UMS | `images/icon-{16..64,128}.png`, `icon.svg` (PNG inside SVG, size 32x32 - checked by the standard `SvgMultiResolutionImageTest`) |
| "About", `README.md` | `images/logo.png` (256), `logo.ico`, `logo.svg` (PNG inside SVG); the link in `README.md` - to `logo.png` of this branch (tags `<!-- <custom:logo> -->`) |
| `UMS.exe`, installer, uninstaller entries | `src/main/external-resources/icon.ico` (16..256) |

Not changed: `logo.icns` (macOS), `icon-bw*` / `icon-darkmode*` (monochrome tray icons of macOS / Linux),
`splash/splash.png` (the splash screen of the desktop GUI, with text).

The pictures are binary files, they have no tags. When merging upstream, a conflict in them is resolved in favor of ours
(`git checkout --ours`); if upstream added a new icon size - make it from `Logo.png` in the same way.

### Settings in the UI

None.

### Settings in conf (`UMS.conf`)

None.

---

## release

### What it does

Publishing of Windows x64 builds on the Releases page of the fork. Start - `release-custom.bat` in the root of the working folder
(a wrapper over `source-custom\build\release.ps1`):

1. Checks: branch `custom`, no local changes, the branch is pushed (`HEAD` = `origin/custom`), tags in order,
   `gh` is authorized.
2. Number: the version from `pom.xml` without `-SNAPSHOT` + the next number by the fork's tags: `v15.9.0-custom.1`, `.2`, ...;
   a new upstream version starts again from `.1`.
3. Build `build.ps1 -Target all -CustomVersion <number>`: the number goes to `project.custom.version`
   (`-Dcustom.version`), the "About" API returns it as the version - it is shown on the "About" page and in the status line; the installer is called `UMS-Windows-<number>-x86_64.exe`.
4. Files in `build\release\<number>\`: the installer and `UMS-Windows-<number>-x86_64-portable.zip` (the program folder +
   an empty `portable\`: the settings sit next to the program), `release-notes.md` (what edition it is + the commits since the last
   release).
5. A question (without `-Yes`), then an annotated tag, push of the tag to `origin`, `gh release create` with the two files.

Keys: `-DryRun` - only build and prepare the files, `-Yes` - without the question, `-Offline` - for `build.ps1`.

### Settings in the UI

None.

### Settings in conf (`UMS.conf`)

None.

---

## network-interfaces

### What it does

In stock UMS the network adapter of the media server is chosen in General Settings -> "Network settings (advanced)",
which is visible only with "Show advanced settings", and the list of adapters to skip (`skip_network_interfaces`)
exists only in `UMS.conf`. When a new adapter appears (a VPN client such as a Wintun tunnel, a virtual machine), UMS
can pick it and advertise an address the devices cannot reach: the server disappears from the TVs.

The patch:

- General Settings gets an always visible section "Network interfaces": the adapter and address the media server uses
  now (red "the media server is not started" if none), "Force networking on interface", "Network interfaces to skip"
  (tags; the suggestions are all adapters of the computer that are up and have an IPv4 address, also the skipped
  ones), "Force IP of the server", and a note that changes take effect after the media server restarts. The two
  forced fields are removed from the advanced section.
- `skip_network_interfaces` is in the web settings (`getWebSettingsWithDefaults`, default `tap, vmnet, vnic,
  virtualbox`) and in `NEED_MEDIA_SERVER_RELOAD_FLAGS`: saving it lights the standard restart button.
- `NetworkConfiguration.reloadSkipNetworkInterfaces()`, called by `PMS.resetMediaServer()` between stop and start:
  reads the list again, forgets the known adapters that are skipped now and scans again, so the restarted server
  picks its adapter from the new list. Before, the list was read once at program start.
- `ServerSettings.tsx`: the skip list is replaced when the defaults and the saved values are merged (`_.merge` merged
  arrays by position and appended defaults to a shorter list).

Matching (stock rule): an entry skips an adapter whose short name (`eth2`, `net1`) or description starts with it,
case-insensitive; e.g. `Rust Wintun` skips "Rust Wintun Tunnel Tunnel".

### Settings in the UI

Server Settings -> General Settings -> "Network interfaces".

### Settings in conf (`UMS.conf`)

| Key | Default | Meaning |
|---|---|---|
| `network_interface` | empty (auto detect) | Adapter of the media server, by description. If it is missing or down at start, the media server does not start (stock behaviour) |
| `skip_network_interfaces` | `tap,vmnet,vnic,virtualbox` | Adapters to skip: starts of the short name or of the description |
| `hostname` | empty | Forced IP of the server |

---

## settings-reload

### What it does

Fix for an upstream bug. The settings from `NEED_RENDERERS_MEDIA_STORE_RELOAD_FLAGS` (`disable_transcoding`,
`force_transcode_for_extensions`, `disable_transcode_for_extensions`, `chapter_support`, `hide_empty_folders`,
`show_folders_container`, ...) call `Renderer.resetMediaStore()`. The standard `MediaStore.reset()` rebuilds only the root, while the folders
already open and their files are reused as they were. So, for example, after turning transcoding off, the files in the folders opened earlier kept being transcoded (their
`transcodingSettings` are assigned once, when the folder is built) - until "Restart server".

The patch: `Renderer.resetMediaStore()` calls `MediaStore.resetAll()`: the content of the shared folders (folders, virtual
folders, "Folders") is cleared, the folders are marked as not built, the root is rebuilt. For real and virtual
folders - `VirtualFolder.forgetChildren()`: the internal `discoverable` is also reset, otherwise a reused
root folder (with "Folders" off) left `discoverChildren()` empty at once on the next opening. At the next opening of a folder
its files are created again with the current settings. The Media Library is not touched (its folders are built once). The file ids
do not change (they are taken from the database). A client with an open folder has to reopen it.

### Settings in the UI

None.

### Settings in conf (`UMS.conf`)

None.
