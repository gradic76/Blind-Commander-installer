; Total Commander JAWS scripts: spoken messages (English)
; Copyright (c) 2026 author. MIT License.

Messages
; Insert+Q: application name
@msgTcAppName
Total Commander
@@

; Insert+Q: script set version, %1 = version
@msgTcVersion
Blind Commander by Nemoviz, version %1
@@

; Overwrite dialog opened.
; %1 = dialog's own caption for the target file (e.g. "Overwrite"), %2 = file name,
; %3 = size and date of the existing file, %4 = size and date of the new file.
@msgTcOverwriteSummary
%1 %2. Existing: %3. New: %4.
@@

; Insert+B in the overwrite dialog, one group per message.
; %1 = group caption, %2 = full path as shown, %3 = size and date
@msgTcOverwriteGroup
%1 %2, %3.
@@
; Insert+Page Down in the progress window, parts joined by ", "
; %1 = total percent as shown, e.g. "6 %"
@msgTcProgressTotal
Total %1
@@

; %1 = current file percent as shown
@msgTcProgressFile
file %1
@@

; %1 = remaining time as shown, e.g. "43 m"
@msgTcProgressLeft
%1 left
@@

; Name spoken for the "-" button in the background transfer manager
@msgTcMinus
minus
@@

; Pack files dialog: name for the compression ratio button, %1 = current ratio
@msgTcCompressionRatio
Compression ratio %1
@@

; Alt+F8: name of the drop-down list with the command line history (TC has no word for it)
@msgTcCommandHistory
Command line history
@@
; the list of tabs (Ctrl+Shift+A) opening; TC's own title is the internal "PathSelForm"
@msgTcTabList
Tabs
@@
; folder history (Alt+Down) opening
@msgTcFolderHistory
Folder history
@@
; folder history: the upper part, most visited folders with the visit count
@msgTcMostVisited
Most visited
@@
; folder history: the lower part, folders in the order they were visited
@msgTcRecentFolders
Recent
@@
; virtual review (Alt+Shift+V) of Multi-Rename: the table's column headers and the summary
; above it; %1 = names that change, %2 = all names
@msgTcOldName
Old name
@@
@msgTcNewName
New name
@@
@msgTcMrtChanged
%1 of %2 names change
@@
; Insert+H: %1 = the key of the virtual review
@msgTcReviewHelp
%1: virtual review; in Multi-Rename, a table of the old and new names in full; in Synchronize dirs, the result sorted by what will happen; in Compare by content, the differing lines and what changed in them.
@@
; virtual review of Synchronize dirs (the same texts as the NVDA add-on, 2026-11-29)
; the sides, when their folder names do not tell them apart
@msgTcSyncLeft
left
@@
@msgTcSyncRight
right
@@
; table cells: no file on that side; %1 = folder name of a side; %1 = size as TC writes it
@msgTcSyncNoFile
no file
@@
@msgTcSyncOnlyIn
only in %1
@@
@msgTcSyncSameDate
same date
@@
@msgTcSyncBytes
%1 bytes
@@
; a date for Windows (d day, MMMM month name, yyyy year), e.g. "2 March 2026"
@msgTcDatePicture
d MMMM yyyy
@@
; %1 = date, %2 = time of day, e.g. "2 March 2026 at 21:15"
@msgTcDateAt
%1 at %2
@@
@msgTcSyncResult
Comparison result
@@
; %1 = full path of a side
@msgTcSyncLeftPath
Left: %1
@@
@msgTcSyncRightPath
Right: %1
@@
; %1 = folder name of a side, %2 = count
@msgTcSyncFilesIn
Files in %1: %2
@@
@msgTcSyncDifferences
Differences found: %1
@@
@msgTcSyncOnlyInCount
Only in %1: %2
@@
@msgTcSyncEqualHidden
Equal files not shown: %1
@@
@msgTcSyncWhatHappens
What happens on Synchronize:
@@
; %1 = left folder name, %2 = right folder name
@msgTcSyncAsymmetric
Asymmetric: %2 becomes a copy of folder %1. What is not in folder %1 is deleted in folder %2. By default, folder %1 does not change.
@@
@msgTcSyncSymmetric
Symmetric: copying goes both ways. What is on one side only is copied to the other, the newer version replaces the older one. Nothing is deleted.
@@
@msgTcSyncByContent
The content of the files is compared too.
@@
@msgTcSyncSpaceBar
The action for each file is changed with the space bar in the list; this review shows the current choice.
@@
; section headings; %1 = source folder name, %2 = target folder name
@msgTcSyncCopiedLtoR
Copied from left to right, %1 to %2
@@
@msgTcSyncCopiedRtoL
Copied from right to left, %1 to %2
@@
; %1 = folder name of the side
@msgTcSyncDeletedRight
Deleted on the right, in folder %1
@@
@msgTcSyncDeletedLeft
Deleted on the left, in folder %1
@@
@msgTcSyncSkipped
Skipped
@@
@msgTcSyncNoAction
No action (same date, different content)
@@
@msgTcSyncEqualFiles
Equal
@@
; column headers (the sides are headed by their folder names)
@msgTcSyncLocation
Location
@@
@msgTcSyncNewerIn
Newer in
@@
; virtual review of Compare by content (the same texts as the NVDA add-on, 2026-11-29)
@msgTcCmpTcMarks
The differences are the ones Total Commander marks, with its options.
@@
@msgTcCmpBinary
Binary files: Total Commander compares them byte by byte; the differences are not shown here.
@@
; the JAWS review takes the rows from the panes, which cut long lines
@msgTcCmpPaneText
Long lines are shown only as far as the window is wide.
@@
@msgTcCmpBeginningOnly
Only the beginning of the files was read.
@@
; the sides; %1 = side, for a row changed in Editing mode and not saved yet
@msgTcCmpLeftSide
Left
@@
@msgTcCmpRightSide
Right
@@
@msgTcCmpSideChanged
%1, changed
@@
; headings: %1 = number of the difference, %2 = "line 45" or "lines 45 to 47"
@msgTcCmpDifference
Difference %1, %2
@@
@msgTcCmpLine
line %1
@@
@msgTcCmpLines
lines %1 to %2
@@
; the difference within a row (author, 2026-12-09: "difference", not "changed"): %1 = the parts; old and new words; words on one side only
@msgTcCmpChanged
Difference: %1
@@
@msgTcCmpChangeTo
%1, to: %2
@@
@msgTcCmpOnlyRight
only on the right: %1
@@
@msgTcCmpOnlyLeft
only on the left: %1
@@
@msgTcCmpSpacesOnly
spaces only
@@
; a side of the compare review without text (JAWS's own "blank" is English only)
@msgTcBlank
blank
@@
; Insert+F1 in the list of tabs or folder history (2026-12-08)
@msgTcHistoryHelp
List of tabs (Control+Shift+A) and folder history (Alt+Down Arrow)
Arrow keys: the item; in the list of tabs also its position, in folder history the visit count of the most visited folders.
On entering another part of the list, its name is said first.
Enter: opens the item. Escape: closes the list.
@@

; Multi-Rename (Ctrl+M): the picture button next to upper/lowercase opens a menu: load names
; from a file, edit names, configure the editor; TC gives it no text
@msgTcMrtNamesButton
Load or edit names
@@

; Insert+F1 in the synchronize dirs window; %1 = key for the whole row, %2 to %7 = the names of
; the Show buttons (msgTcSyncShowLeft ... msgTcSyncShowSingles, TC's own texts)
@msgTcSyncHelp
Synchronize directories
Arrow keys in the results: the file name and its relation: equal, different, left to right, right to left, left only, right only, not compared yet, or skip.
%1: the whole row with sizes and dates.
Space: changes the copy direction of the row or switches it off (skip). JAWS reads Total Commander's own announcement of the changed row as it is.
Control+Shift+L: %2.
Control+Shift+E: %3.
Control+Shift+N: %4.
Control+Shift+R: %5.
Control+Shift+D: %6.
Control+Shift+S: %7.
After each of these keys: Total Commander's status line with the shown and hidden counts.
Synchronize button: a dialog with the copy directions and their target folders.
@@

; Insert+F1 in the compare by content window; %1 = key for the files and the status
@msgTcCompareHelp
Compare by content
Opening the window, Compare: the left file, the right file and Total Commander's status line.
Editing: press it first; the panes then get a text cursor.
Next difference, Previous difference: in Editing mode, the line from both files, left first; "blank" for a side without that line.
Arrow keys: read the lines.
Outside Editing mode: only the status line, since the current difference cannot be known there.
Long lines: read as far as the pane shows them.
%1: which file is left and which right, and the status line.
@@

; Synchronize dirs (Commands menu): the relation of a result row, from TC's codes EQ, UNEQ,
; UNKNOWN, "L to R", "R to L" and the side mark L, R or 2 (both)
@msgTcSyncEqual
equal
@@

@msgTcSyncUnequal
different
@@

@msgTcSyncUnknown
not compared yet
@@

@msgTcSyncLeftNewer
left to right
@@

@msgTcSyncRightNewer
right to left
@@

@msgTcSyncLeftOnly
left only
@@

@msgTcSyncRightOnly
right only
@@

@msgTcSyncSkip
skip
@@

; Synchronize dirs: the Show buttons, switched with Ctrl+Shift+L, E, N, R, D, S (TC help)
@msgTcSyncShowLeft
show left to right
@@

@msgTcSyncShowEqual
show equal
@@

@msgTcSyncShowUnequal
show different
@@

@msgTcSyncShowRight
show right to left
@@

@msgTcSyncShowDuplicates
show duplicates
@@

@msgTcSyncShowSingles
show singles
@@

; Synchronize dirs: the picture button left of the left folder (menu: add the current folders
; and settings to the list) and the "1x" button (opens the file filter)
@msgTcSyncSaved
Saved comparisons
@@

@msgTcSyncFilter
File filter
@@

; Synchronize dirs, start dialog: the target folder field under each copy direction
@msgTcSyncTarget
Target folder
@@

; Synchronize dirs: the three fields at the top (TC gives them no label)
@msgTcSyncLeftFolder
Left folder
@@

@msgTcSyncMask
File mask
@@

@msgTcSyncRightFolder
Right folder
@@

; Compare by content: the path fields of the two files (TC gives them no label)
@msgTcCmpLeftFile
Left file
@@

@msgTcCmpRightFile
Right file
@@

; Compare by content: the two picture buttons open TC's search
; the picture button beside a Command field (Start menu, button bar): TC's dialog title
@msgTcChooseCommand
Choose command
@@
; Change button bar: an empty button, the gap between groups of buttons
@msgTcButtonSpace
space
@@
@msgTcCmpSearch
Search
@@

; Shift+F6: name of the field TC puts into the file list to rename an item in place
@msgTcRename
Rename
@@

; Lister (F3) keys 1 to 8: said after the key, worded as in Lister's Options menu (TC 11.56);
; the menu is owner-drawn, so its text cannot be read from the screen
@msgTcListerText
Text only
@@

@msgTcListerBinary
Binary (fixed line length)
@@

@msgTcListerHex
Hex
@@

@msgTcListerMultimedia
Image/Multimedia
@@

@msgTcListerHtml
HTML text (strip tags)
@@

@msgTcListerUnicode
Unicode
@@

@msgTcListerUtf8
UTF-8
@@

@msgTcListerExplorer
Explorer Preview
@@

; Insert+F1 in Lister; %1 = key for the key list, %2 = key for the position in percent
@msgTcListerHelp
Lister
Opening Lister: the file name.
N, Alt+Right Arrow: the next file, with its name.
P, Alt+Left Arrow: the previous file, with its name.
1 to 8: the display mode.
F7, Control+F: search; then the whole line with the match.
F3, F5, Shift+F7: the next match, with its line.
Shift+F3, Shift+F5: the previous match, with its line.
F2: reloads the file, with a sound.
F6: text cursor on or off. The arrow keys read the text only while it is on, and Total Commander remembers it.
F11: maximized window on or off.
Alt+Enter: full screen mode on or off.
Plus, Minus: larger or smaller font, with a sound and the new size.
Control+0: back to the stored font size.
%2: position in the file in percent.
Audio and video: the sliders are silent while playing and speak when you move them.
Tab: moves between the position and volume sliders.
Shift or Control with the arrow keys on a slider: go to Lister, not to JAWS.
%1: the list of script keys.
@@

; Lister F11 and Alt+Enter, worded as in Lister's help; followed by JAWS's own "On" or "Off"
@msgTcListerMaximized
Maximized window
@@

@msgTcListerFullScreen
Full screen mode
@@

; Lister F6, worded as in Lister's Options menu; followed by JAWS's own "On" or "Off"
@msgTcListerCaret
Show text cursor
@@

; View and sort keys (Ctrl+F1 to Ctrl+F8): said after the key, worded as in TC's Show menu
@msgTcViewBrief
Brief
@@

@msgTcViewFull
Full
@@

@msgTcViewThumbnails
Thumbnail view
@@

@msgTcViewComments
Comments
@@

@msgTcViewTree
Tree
@@

@msgTcViewSeparateTree
Separate Tree
@@

@msgTcSortName
Sorted by name
@@

@msgTcSortExtension
Sorted by extension
@@

@msgTcSortDate
Sorted by date
@@

@msgTcSortSize
Sorted by size
@@

@msgTcUnsorted
Unsorted
@@

; Ctrl+Q, Ctrl+T, Ctrl+F10, Ctrl+F11, worded as in TC's Show menu (2026-11-21)
@msgTcViewQuickView
Quick View Panel
@@


@msgTcViewAllFiles
All Files
@@

@msgTcViewPrograms
Programs
@@

; Find Files: name of the ">>" button, which opens the Windows folder browser
@msgTcBrowse
Browse
@@

; Shift+F7: said before the new folder field, since the dialog looks the same as for F7
@msgTcInOtherPanel
In the other panel
@@

; Name of the command line edit field (JAWS said only "Edit")
@msgTcCommandLine
Command line
@@

; Said when the quick search box opens (Ctrl+Alt+letters); not "Search", which is the big search dialog
@msgTcQuickSearch
Quick search
@@

; Said when focus enters a button bar (Alt+Shift+F11, Alt+Shift+F12), as TC names them in its options
@msgTcButtonBar
Button bar
@@

@msgTcVerticalButtonBar
Vertical button bar
@@

; Alt+Shift+P: the side of the active panel and %1 = its path (side found by position)
@msgTcLeftPanelPath
Left panel, %1
@@
@msgTcRightPanelPath
Right panel, %1
@@

; Alt+1 to Alt+9 when the row has no such column (e.g. Brief view), and other missing information
@msgTcNotAvailable
Not available
@@

; Insert+H: keys added by the scripts (shown in the virtual viewer).
; %1 to %9 are the actual keys, filled in by the scripts (the JAWS key named Insert).
@msgTcHotKeyHelp
Total Commander script keys
%1 to %2: the columns after the name of the item in focus, with the column caption from the header, in the order Total Commander shows them. They follow every view and your own custom columns. In Full view: 1 size, 2 date and time, 3 attributes. Pressed twice quickly, shows all columns of the item in the virtual viewer, one per line, with the cursor on the requested column.
%3: the active panel (left or right) and its path; pressed twice quickly, copies the path to the clipboard.
%4: whole row of the item, with its position.
%5: status line of the active panel; in the progress window, a progress summary; in Lister, the position in the file in percent.
%9: status line and free space of the other panel, e.g. to check the target before copying.
%6: in Total Commander's dialogs, reads the whole dialog; in the compare by content window, the two files and the status line.
%7: script version.
@@

; Insert+H: folder tabs (2026-12-07); %1 = the key for the open tab and the tabs menu
@msgTcTabsHelp
Control+1 to Control+9, Control+Tab, Control+Shift+Tab: switch the active panel's folder tab, then its number; Control+number pressed twice quickly, also its path. %1: the open tab, its number and path; pressed twice quickly, the folder tabs menu.
@@

; Folder tabs (TcCheckTabs, TcSayTabPosition; author, 2026-12-07):
; %1 = number of the open tab, %2 = number of tabs
@msgTcTabPosition
Tab %1 of %2
@@
; after Control+1 to Control+9 and Control+Tab: %1 = number of the open tab
@msgTcTabNumber
Tab %1
@@
@msgTcTabOpened
Tab opened, %1 of %2
@@
; %1 = number the closed tab had
@msgTcTabClosed
Tab %1 closed
@@
; said after the tab number when the tab is locked (TC shows "*" before its name)
@msgTcTabLocked
locked
@@
; a tab opened or closed in the other panel (e.g. a tab copied to the other side)
@msgTcTabOpenedOther
Tab opened in the other panel
@@
@msgTcTabClosedOther
Tab closed in the other panel
@@

; Insert+H, last line: marking with Insert (TcInsertHelp; author, 2026-12-06)
@msgTcInsertHelpSelect
Insert pressed twice quickly: marks or unmarks the item and moves to the next one. Space marks or unmarks it and stays on it.
@@

; Insert+F1 in the file list; %1 = key for the whole row, %2 = key for the key list
@msgTcListHelp
File list
Arrow keys: the item name, and "selected" for marked items.
"..": also the folder it leads to.
Space: marks or unmarks the item.
F2, Control+R: reread the panel, with a sound.
Control+F8: folder tree; the arrow keys say the folder, whether it is open or closed, and its level.
Right Arrow in the tree: opens the folder.
Left Arrow in the tree: closes the folder.
%1: the whole row.
%2: the list of script keys.
@@

; Insert+F1 pressed twice: general help; %1 = version, %2 = key for the key list
@msgTcAppHelp
Blind Commander by Nemoviz, version %1. The scripts shorten what is spoken in the file list and the folder tree, make Total Commander's dialogs, Lister, compare by content and synchronize directories usable, and add keys for columns, path and status lines. For the list of keys, press %2.
@@

; Shown when the progress window text could not be read
@msgTcProgressUnknown
Progress not available
@@

; Configuration, Columns: the combo box with the time format ("hh:mm") under the date
; format, which has no label of its own
@msgTcTimeFormat
Time format
@@
EndMessages
