; Total Commander JAWS scripts: file panels: rows, marking and counts, path and status lines, columns, views, quick search
; Copyright (c) 2026 author. MIT License.
; Included by TOTALCMD64.jss; not compiled on its own.


handle function TcQuickSearchBox ()
; The quick search box (Ctrl+Alt+letters) if it is open. JAWS does not move its focus
; there, so the box is found as a visible top-level window (measured 2026-11-18).
var handle h
let h = FindTopLevelWindow (wcTcQuickSearch, cscNull)
if h && IsWindowVisible (h) then
	return h
endIf
return 0
EndFunction

void function TcSayHistoryName (handle hwnd)
; Alt+F8 opens the command line's drop-down list with its history; JAWS said only
; "List box". Its name is said once, before JAWS's own announcement, from whichever
; event comes first for the list (2026-11-21).
if GetTickCount () - giTcHistoryKeyTick < tcHistoryKeyTicks
&& (GetWindowClass (hwnd) == wcComboList || GetWindowClass (GetFocus ()) == wcComboList) then
	let giTcHistoryKeyTick = 0
	Say (TcMsg ("msgTcCommandHistory", msgTcCommandHistory), OT_CONTROL_NAME)
endIf
EndFunction

int function TcSayHistoryTitle (handle hwnd)
; List of tabs (Ctrl+Shift+A) and folder history (Alt+Down): the window is titled with TC's
; internal "PathSelForm" and is itself the focused control; what the list is, is told by the
; key that opened it (2026-12-08), once per window. Returns true for the history window.
if GetWindowClass (hwnd) != wcTcHistoryForm then
	return false
endIf
if hwnd != ghTcHistoryForm then
	let ghTcHistoryForm = hwnd
	let gsTcHistoryItem = cscNull
	let giTcHistoryRow = 0
	; before any item is chosen the MSAA name is the title "PathSelForm"
	let gsTcHistoryTitle = GetObjectName ()
	let gbTcHistoryTabs = GetTickCount () - giTcTabListKeyTick < tcHistoryKeyTicks
	if gbTcHistoryTabs then
		; the open tabs come first; their part is named only on coming back to it
		let giTcHistoryPart = 1
		Say (TcMsg ("msgTcTabList", msgTcTabList), OT_DIALOG_NAME)
	else
		let giTcHistoryPart = 0
		Say (TcMsg ("msgTcFolderHistory", msgTcFolderHistory), OT_DIALOG_NAME)
	endIf
	let giTcTabListKeyTick = 0
	return true
endIf
; the same window again: TC moved to another item
TcQueueHistoryItem (false)
return true
EndFunction

void function TcQueueHistoryItem (int bKey)
; The item is said shortly after a moving key or a change from TC, once the list has been
; repainted, since its position is read from the screen. A key also makes an unchanged
; item be said again (the next item has the same name, e.g. two tabs "c:").
if bKey then
	let gbTcHistoryKey = true
endIf
if giTcHistoryTimer then
	UnScheduleFunction (giTcHistoryTimer)
endIf
let giTcHistoryRetries = 0
let giTcHistoryTimer = ScheduleFunction ("TcSayHistoryItem", tcHistoryItemDelay)
EndFunction

string function TcHistoryCompareText (string sText)
; An item or painted row reduced for comparing the two: without the visit count after a run
; of spaces, the closing "\" and ":" ("c:\" is painted "c:", a tab "c:" is named "c"), at most
; tcHistoryCompareChars characters (TC shortens long paths in the middle), lower case.
var int nPos
let sText = StringTrimTrailingBlanks (sText)
let nPos = StringContains (sText, "  ")
if nPos then
	let sText = StringLeft (sText, nPos - 1)
endIf
if StringRight (sText, 1) == "\\" then
	let sText = StringChopRight (sText, 1)
endIf
if StringRight (sText, 1) == ":" then
	let sText = StringChopRight (sText, 1)
endIf
return StringLower (StringLeft (sText, tcHistoryCompareChars))
EndFunction

handle function TcHistoryList (handle hForm)
; The painted list inside the history window: the visible plain "Window" without text (the
; other two are the "^" and "v" scroll marks; measured 2026-12-08).
var handle h
let h = GetFirstChild (hForm)
while h
	if GetWindowClass (h) == wcTcPlainWindow
	&& !GetWindowName (h)
	&& IsWindowVisible (h) then
		return h
	endIf
	let h = GetNextWindow (h)
endWhile
return 0
EndFunction

void function TcSayHistoryItem ()
; Says the current item of the list of tabs or folder history, with what the screen shows
; around it (author, 2026-12-08):
; - the part it belongs to, when it changes: in the list of tabs TC's own caption above the
;   closed tabs ("Recently closed tabs") or "Tabs" for the open ones; in folder history the
;   most visited folders (they have the visit count on the right) or the recent ones;
; - in the list of tabs its position within its part; in folder history the visit count
;   (the history is longer than the window, so its position cannot be counted).
; The highlighted row is the one painted with another background colour; parts are
; separated by a wider gap between rows.
var
	handle hForm,
	handle hList,
	string sItem,
	string sYs,
	string sBgs,
	string sTexts,
	string sLine,
	string sCount,
	int nLines,
	int nRow,
	int nStep,
	int nGap,
	int nHigh,
	int nStart,
	int nEnd,
	int nPart,
	int nBg,
	int nSame,
	int bKey,
	int i
let giTcHistoryTimer = 0
let bKey = gbTcHistoryKey
let gbTcHistoryKey = false
let hForm = GetFocus ()
if GetWindowClass (hForm) != wcTcHistoryForm then
	return
endIf
let sItem = GetObjectName ()
if !sItem
|| sItem == gsTcHistoryTitle then
	return
endIf
; read the painted rows: screen row, background colour, text
let hList = TcHistoryList (hForm)
if hList then
	SaveCursor ()
	InvisibleCursor ()
	if MoveToWindow (hList) then
		let i = 1
		while i <= tcHistoryMaxRows
			let nRow = GetCursorRow ()
			let sYs = sYs + IntToString (nRow) + tcLineDelim
			let sBgs = sBgs + IntToString (GetColorBackground ()) + tcLineDelim
			let sTexts = sTexts + StringTrimTrailingBlanks (GetLine ()) + tcLineDelim
			let nLines = i
			NextLine ()
			if GetCursorRow () == nRow
			|| !TcIsWindowInside (GetCurrentWindow (), hForm) then
				let i = tcHistoryMaxRows
			endIf
			let i = i + 1
		endWhile
	endIf
	RestoreCursor ()
endIf
; the highlighted row: the only one with another background
if nLines > 1 then
	let nBg = StringToInt (StringSegment (sBgs, tcLineDelim, 1))
	let i = 1
	while i <= nLines
		if StringToInt (StringSegment (sBgs, tcLineDelim, i)) == nBg then
			let nSame = nSame + 1
		elIf !nHigh then
			let nHigh = i
		endIf
		let i = i + 1
	endWhile
	if nSame == 1 then
		let nHigh = 1
	endIf
endIf
; The list is not repainted yet when the highlighted row is not the item: tried again a
; little later (a stale row was said first, then the right one; 2026-12-08).
if nHigh
&& TcHistoryCompareText (StringSegment (sTexts, tcLineDelim, nHigh)) != TcHistoryCompareText (sItem)
&& giTcHistoryRetries < tcHistoryRetries then
	let giTcHistoryRetries = giTcHistoryRetries + 1
	let gbTcHistoryKey = bKey
	let giTcHistoryTimer = ScheduleFunction ("TcSayHistoryItem", tcHistoryItemDelay)
	return
endIf
let giTcHistoryRetries = 0
; the same row as last said and no key: an echo of the same move, nothing new (the caption
; row "Recently closed tabs" was said twice: TC does not rename the window for it)
if !bKey
&& ((nHigh && nHigh == giTcHistoryRow)
|| (!nHigh && sItem == gsTcHistoryItem)) then
	return
endIf
let gsTcHistoryItem = sItem
let giTcHistoryRow = nHigh
if !nHigh then
	Say (sItem, OT_LINE)
	return
endIf
let sLine = StringSegment (sTexts, tcLineDelim, nHigh)
if !gbTcHistoryTabs then
	; most visited folders end with the visit count after a run of spaces
	let sCount = StringSegment (sLine, " ", -1)
	if sCount
	&& IntToString (StringToInt (sCount)) == sCount
	&& StringContains (sLine, "  " + sCount) then
		let nPart = 1
	else
		let nPart = 2
		let sCount = cscNull
	endIf
	if nPart != giTcHistoryPart then
		let giTcHistoryPart = nPart
		if nPart == 1 then
			Say (TcMsg ("msgTcMostVisited", msgTcMostVisited), OT_CONTROL_GROUP_NAME)
		else
			Say (TcMsg ("msgTcRecentFolders", msgTcRecentFolders), OT_CONTROL_GROUP_NAME)
		endIf
	endIf
	Say (sItem, OT_LINE)
	if sCount then
		Say (sCount, OT_POSITION)
	endIf
	return
endIf
; list of tabs: the parts of the highlighted row, by the gaps between rows
let nStep = 0
let i = 2
while i <= nLines
	let nGap = StringToInt (StringSegment (sYs, tcLineDelim, i)) - StringToInt (StringSegment (sYs, tcLineDelim, i - 1))
	if nGap > 0
	&& (!nStep || nGap < nStep) then
		let nStep = nGap
	endIf
	let i = i + 1
endWhile
let nPart = 1
let nStart = 1
let nEnd = nLines
let i = 2
while i <= nLines
	let nGap = StringToInt (StringSegment (sYs, tcLineDelim, i)) - StringToInt (StringSegment (sYs, tcLineDelim, i - 1))
	if nGap > nStep + nStep / 3 then
		if i <= nHigh then
			let nPart = nPart + 1
			let nStart = i
		elIf nEnd == nLines then
			let nEnd = i - 1
		endIf
	endIf
	let i = i + 1
endWhile
; the caption row itself highlighted: said once, as the part
if nPart > 1
&& nHigh == nStart then
	let giTcHistoryPart = nPart
	Say (StringSegment (sTexts, tcLineDelim, nStart), OT_LINE)
	return
endIf
if nPart != giTcHistoryPart then
	let giTcHistoryPart = nPart
	if nPart == 1 then
		Say (TcMsg ("msgTcTabList", msgTcTabList), OT_CONTROL_GROUP_NAME)
	else
		; TC's own caption, the first row of the part
		Say (StringSegment (sTexts, tcLineDelim, nStart), OT_CONTROL_GROUP_NAME)
	endIf
endIf
Say (sItem, OT_LINE)
if nPart > 1 then
	; the caption row is not an item
	let nStart = nStart + 1
endIf
if nHigh >= nStart then
	Say (FormatString (cmsgPosInGroup1, IntToString (nHigh - nStart + 1), IntToString (nEnd - nStart + 1)), OT_POSITION)
endIf
EndFunction

void function TcSayButtonBarKind (handle hwnd)
; Button bars (Alt+Shift+F11, Alt+Shift+F12): the focus is on a plain "Window" directly
; under the main window; JAWS gives it the current button's hint as name, not the bar
; file name (measured 2026-11-18). The kind is said, told apart by shape.
var
	int nLeft,
	int nRight,
	int nTop,
	int nBottom
if GetWindowClass (hwnd) != wcTcPlainWindow
|| GetWindowClass (GetParent (hwnd)) != wcTcMain then
	return
endIf
GetWindowRect (hwnd, nLeft, nRight, nTop, nBottom)
if nBottom - nTop > nRight - nLeft then
	Say (TcMsg ("msgTcVerticalButtonBar", msgTcVerticalButtonBar), OT_CONTROL_TYPE)
else
	Say (TcMsg ("msgTcButtonBar", msgTcButtonBar), OT_CONTROL_TYPE)
endIf
EndFunction

; ---------------------------------------------------------------------------
; File panels (LCLListBox)
; JAWS speaks the item through ActiveItemChangedEvent; the item name is the whole row.
; Arrows speak only the file name; Insert+Up Arrow speaks the whole row and position.
; ---------------------------------------------------------------------------

int function TcIsFileListFocused ()
return IsPCCursor ()
	&& GetWindowClass (GetFocus ()) == wcTcFileList
EndFunction

string function TcListRowName (string sRow)
; The name is the first tab separated column. Rows without columns
; (e.g. Brief view) are returned whole.
return StringSegment (sRow, tcColumnDelim, 1)
EndFunction

string function TcListRowForSpeech (string sRow)
; Whole row with columns separated by commas, for Insert+Up Arrow.
return StringReplaceSubstrings (sRow, tcColumnDelim, ", ")
EndFunction

string function TcDriveMenuName (string sKey)
; Name of a drive menu item, asked from the Windows shell (as Explorer shows it):
; a drive letter gives e.g. "Glazba" or "BD-ROM pogon" (the " (E:)" suffix is removed);
; TC's special items "+", "*" and "\" give This PC, Documents and Network.
; The menu's own labels are painted in a way JAWS cannot read (measured 2026-11-17).
var
	object oShell,
	object oFolder,
	object oItem,
	string sName,
	string sSuffix
let oShell = CreateObject ("Shell.Application")
if !oShell then
	return cscNull
endIf
if sKey == tcDriveKeyComputer then
	return oShell.NameSpace (ssfDrives).Title
elIf sKey == tcDriveKeyDocuments then
	return oShell.NameSpace (ssfPersonal).Title
elIf sKey == tcDriveKeyNetwork then
	return oShell.NameSpace (ssfNetwork).Title
endIf
if StringLength (sKey) != 1
|| !StringContains (tcDriveLetters, StringLower (sKey)) then
	return cscNull
endIf
let oFolder = oShell.NameSpace (ssfDrives)
if !oFolder then
	return cscNull
endIf
let oItem = oFolder.ParseName (sKey + ":\\")
if !oItem then
	return cscNull
endIf
let sName = oItem.Name
let sSuffix = " (" + StringUpper (sKey) + ":)"
if StringRight (sName, StringLength (sSuffix)) == sSuffix then
	let sName = StringChopRight (sName, StringLength (sSuffix))
endIf
return sKey + " " + sName
EndFunction

; ---------------------------------------------------------------------------
; Panel text lines (measured 2026-11-17)
; Each panel is a child window of the main window that horizontally contains its
; file list. Its lines are recognized by signs, not words:
; - path line: the last path segment is the file filter, e.g. "e:\Music\*.*"
;   (this excludes the command line prompt "e:\Music>", whose container spans both panels);
; - status line: contains " / " and no backslash,
;   e.g. "0 b / 79 k in 0 / 7 file(s), 0 / 7 dir(s)".
; With folder tabs shown the lines sit one level deeper (inside SysTabControl32).
; ---------------------------------------------------------------------------

string function TcPathSepOf (string sLine)
; "\" for local paths, "/" for FTP paths such as "0:/pub/*.*" (measured 2026-11-24); a URL
; ("ftp://demo@host", the FTP drive line) is not a path.
if StringContains (sLine, "\\") then
	return "\\"
endIf
if StringContains (sLine, "/")
&& !StringContains (sLine, "://") then
	return "/"
endIf
return cscNull
EndFunction

int function TcIsPanelLine (string sText, int nKind)
if nKind == tcPanelLinePath then
	if TcPathSepOf (sText) then
		return StringContains (StringSegment (sText, TcPathSepOf (sText), -1), "*")
	endIf
	; A panel that is not a folder (search results fed to the panel) shows its name
	; ending with a colon instead, e.g. "Search result:" (measured 2026-11-19).
	; The drive line starts with "[" and the status line contains " / ".
	return StringRight (sText, 1) == ":"
		&& StringLeft (sText, 1) != "["
		&& !StringContains (sText, " / ")
endIf
if nKind == tcPanelLineStatus then
	return StringContains (sText, " / ")
		&& !StringContains (sText, "\\")
endIf
if nKind == tcPanelLineDrive then
	return StringLeft (sText, 1) == "["
		&& StringContains (sText, "]")
		&& !StringContains (sText, "\\")
endIf
return false
EndFunction

string function TcPanelLineAmong (handle hParent, int nKind)
; The visible direct child of hParent whose text is a panel line of the given kind.
var
	handle hChild,
	string sText
let hChild = GetFirstChild (hParent)
while hChild
	if IsWindowVisible (hChild) then
		let sText = GetWindowName (hChild)
		; TC sometimes only paints a panel line and leaves the window text empty (the left
		; status line, 2026-11-25); the text painted in its place on the screen is used then
		if !sText
		&& !GetFirstChild (hChild) then
			let sText = TcTextInWindowRect (hChild)
		endIf
		if TcIsPanelLine (sText, nKind) then
			return sText
		endIf
	endIf
	let hChild = GetNextWindow (hChild)
endWhile
return cscNull
EndFunction

string function TcFindPanelLine (handle hPanel, int nKind)
; Searches the panel's children and grandchildren. JAWS script functions cannot call
; themselves (recursion compiled but did not work), so the two levels are searched in loops.
var
	handle hChild,
	string sText
let sText = TcPanelLineAmong (hPanel, nKind)
if sText then
	return sText
endIf
let hChild = GetFirstChild (hPanel)
while hChild
	if IsWindowVisible (hChild) then
		let sText = TcPanelLineAmong (hChild, nKind)
		if sText then
			return sText
		endIf
	endIf
	let hChild = GetNextWindow (hChild)
endWhile
return cscNull
EndFunction

string function TcPanelLine (handle hList, int nKind)
; A text line of the panel that holds the file list hList.
var
	handle hPanel,
	string sText,
	int nListLeft,
	int nListRight,
	int nLeft,
	int nRight,
	int nTop,
	int nBottom
GetWindowRect (hList, nListLeft, nListRight, nTop, nBottom)
let hPanel = GetFirstChild (GetParent (hList))
while hPanel
	if hPanel != hList
	&& IsWindowVisible (hPanel) then
		GetWindowRect (hPanel, nLeft, nRight, nTop, nBottom)
		if nLeft <= nListLeft && nRight >= nListRight then
			let sText = TcFindPanelLine (hPanel, nKind)
			if sText then
				return sText
			endIf
		endIf
	endIf
	let hPanel = GetNextWindow (hPanel)
endWhile
return cscNull
EndFunction

handle function TcTabsAmong (handle hParent)
; A visible folder tab bar (SysTabControl32) among the direct children of hParent.
var handle hChild
let hChild = GetFirstChild (hParent)
while hChild
	if GetWindowClass (hChild) == wcTcTabs
	&& IsWindowVisible (hChild) then
		return hChild
	endIf
	let hChild = GetNextWindow (hChild)
endWhile
return 0
EndFunction

handle function TcPanelTabs (handle hList)
; The folder tab bar of the panel that holds the file list hList, or 0 when the panel has
; one tab (TC shows the bar only from two tabs on). The bar is a standard SysTabControl32
; in the panel window, parent of the panel's path and status lines (measured 2026-12-07).
var
	handle hPanel,
	handle hChild,
	handle hTabs,
	int nListLeft,
	int nListRight,
	int nLeft,
	int nRight,
	int nTop,
	int nBottom
GetWindowRect (hList, nListLeft, nListRight, nTop, nBottom)
let hPanel = GetFirstChild (GetParent (hList))
while hPanel
	if hPanel != hList
	&& IsWindowVisible (hPanel) then
		GetWindowRect (hPanel, nLeft, nRight, nTop, nBottom)
		if nLeft <= nListLeft && nRight >= nListRight then
			let hTabs = TcTabsAmong (hPanel)
			if hTabs then
				return hTabs
			endIf
			let hChild = GetFirstChild (hPanel)
			while hChild
				let hTabs = TcTabsAmong (hChild)
				if hTabs then
					return hTabs
				endIf
				let hChild = GetNextWindow (hChild)
			endWhile
		endIf
	endIf
	let hPanel = GetNextWindow (hPanel)
endWhile
return 0
EndFunction

string function TcPanelPath (handle hList)
return TcPanelLine (hList, tcPanelLinePath)
EndFunction

string function TcPanelStatus (handle hList)
return TcPanelLine (hList, tcPanelLineStatus)
EndFunction

handle function TcOtherFileList (handle hList)
; The file list of the other panel: both lists are children of the main window
; (measured 2026-11-20).
var handle hChild
let hChild = GetFirstChild (GetParent (hList))
while hChild
	if hChild != hList
	&& IsWindowVisible (hChild)
	&& GetWindowClass (hChild) == wcTcFileList then
		return hChild
	endIf
	let hChild = GetNextWindow (hChild)
endWhile
return 0
EndFunction

string function TcParentFolderName (handle hList)
; Name of the folder ".." leads to, for any path TC shows (measured 2026-11-17):
; "e:\Music\Rock\*.*" -> "Music"; "e:\Music\*.*" -> "e:";
; a top folder ("e:\*.*", "\\Dokumenti\*.*") -> This PC, where TC goes from there
; ("\\Ovaj PC\*.*"); This PC itself -> nothing.
var
	string sPath,
	string sPart,
	string sLast,
	string sPrev,
	string sThisPc,
	string sSep,
	int nCount,
	int i
let sPath = TcPanelPath (hList)
; FTP paths ("0:/pub/*.*") use "/"; their top has no This PC above it (2026-11-24)
let sSep = TcPathSepOf (sPath)
if !sSep then
	return cscNull
endIf
let nCount = StringSegmentCount (sPath, sSep)
; the last segment is the file filter; empty segments come from the leading "\\"
let i = 1
while i < nCount
	let sPart = StringSegment (sPath, sSep, i)
	if sPart then
		let sPrev = sLast
		let sLast = sPart
	endIf
	let i = i + 1
endWhile
if sPrev then
	return sPrev
endIf
if !sLast
|| sSep == "/" then
	return cscNull
endIf
let sThisPc = TcDriveMenuName (tcDriveKeyComputer)
if sLast == sThisPc then
	return cscNull
endIf
return sThisPc
EndFunction

int function TcInsertMarkPending ()
; True shortly after Insert marked an item and moved on (TcMarkAndMove).
return giTcInsertTick
	&& GetTickCount () - giTcInsertTick < tcInsertQuietTicks
EndFunction

void function TcSayMarkedState ()
; "selected" for a marked file. JAWS's own TC setting IndicateSelected=1 made JAWS say it
; by itself, but also in menus ("selected Files"); TOTALCMD64.jcf sets 0, so the file
; list says it here (decision 2026-11-17).
; Only in the file panels, which sit directly in the main window: in lists inside dialogs,
; such as the Find Files results, the item in focus is always selected (measured 2026-11-19).
if GetWindowClass (GetParent (GetFocus ())) != wcTcMain then
	return
endIf
if GetControlAttributes () & CTRL_SELECTED then
	IndicateControlState (WT_LISTBOXITEM, CTRL_SELECTED)
endIf
EndFunction

void function TcSayListItemName ()
; Folders are not marked, as in Explorer (decision 2026-11-17): folders are listed
; first, and Insert+Up Arrow speaks the whole row including TC's <DIR> marker.
; ".." gets the name of the folder it leads to, which some voices need anyway
; since they do not speak "..".
var string sName
let gsTcLastRow = GetObjectName ()
; Multi-Rename Tool (Ctrl+M): its preview list is the same list class; the row holds the old
; and the new name in full, which the screen shortens. Both names are said (2026-11-22).
if GetWindowClass (GetParent (GetFocus ())) == wcTcSync then
	Say (TcSyncRowSpeech (gsTcLastRow), OT_LINE)
	return
endIf
if GetWindowClass (GetParent (GetFocus ())) == wcTcMultiRename then
	Say (StringSegment (gsTcLastRow, tcColumnDelim, 1), OT_LINE)
	Say (StringSegment (gsTcLastRow, tcColumnDelim, 2), OT_LINE)
	return
endIf
if TcIsTreeRow (gsTcLastRow) then
	Say (TcTreeItemSpeech (gsTcLastRow), OT_LINE)
	return
endIf
let sName = TcListRowName (gsTcLastRow)
if sName == tcUpDir then
	let sName = sName + " " + TcParentFolderName (GetFocus ())
endIf
TcSayMarkedState ()
Say (sName, OT_LINE)
; Comments view (Ctrl+Shift+F2): the row has two columns, name and comment
; (Full view has four, Brief one; measured 2026-11-19). The comment follows the name.
if StringSegmentCount (gsTcLastRow, tcColumnDelim) == tcCommentsViewColumns then
	let sName = StringTrimTrailingBlanks (StringTrimLeadingBlanks (StringSegment (gsTcLastRow, tcColumnDelim, 2)))
	if sName then
		Say (sName, OT_LINE)
	endIf
endIf
EndFunction



handle function TcPanelHeader (handle hList)
; The column header of a file list: a plain window without text in the list's panel whose
; bottom edge touches the top of the list (the header is painted only; measured 2026-11-20).
var
	handle hPanel,
	handle hChild,
	handle hGrand,
	int nListLeft,
	int nListRight,
	int nListTop,
	int nListBottom,
	int nLeft,
	int nRight,
	int nTop,
	int nBottom
GetWindowRect (hList, nListLeft, nListRight, nListTop, nListBottom)
let hPanel = GetFirstChild (GetParent (hList))
while hPanel
	GetWindowRect (hPanel, nLeft, nRight, nTop, nBottom)
	if hPanel != hList
	&& IsWindowVisible (hPanel)
	&& nLeft <= nListLeft && nRight >= nListRight then
		let hChild = GetFirstChild (hPanel)
		while hChild
			if TcIsHeaderOf (hChild, nListTop) then
				return hChild
			endIf
			let hGrand = GetFirstChild (hChild)
			while hGrand
				if TcIsHeaderOf (hGrand, nListTop) then
					return hGrand
				endIf
				let hGrand = GetNextWindow (hGrand)
			endWhile
			let hChild = GetNextWindow (hChild)
		endWhile
	endIf
	let hPanel = GetNextWindow (hPanel)
endWhile
return 0
EndFunction

int function TcIsHeaderOf (handle hwnd, int nListTop)
var
	int nLeft,
	int nRight,
	int nTop,
	int nBottom
if !IsWindowVisible (hwnd)
|| GetWindowClass (hwnd) != wcTcPlainWindow then
	return false
endIf
GetWindowRect (hwnd, nLeft, nRight, nTop, nBottom)
return nBottom <= nListTop + tcHeaderGap
	&& nBottom >= nListTop - tcHeaderGap
EndFunction

string function TcHeaderChunks (handle hHeader)
; The painted column captions, read chunk by chunk with the Invisible cursor and joined
; by tcLineDelim.
var
	string sChunks,
	int nCol,
	int i
if !hHeader then
	return cscNull
endIf
SaveCursor ()
InvisibleCursor ()
if !MoveToWindow (hHeader) then
	RestoreCursor ()
	return cscNull
endIf
let sChunks = GetChunk ()
let i = 1
while i < tcMaxColumns
	let nCol = GetCursorCol ()
	NextChunk ()
	if GetCursorCol () <= nCol
	|| GetCurrentWindow () != hHeader then
		let i = tcMaxColumns
	else
		let sChunks = sChunks + tcLineDelim + GetChunk ()
		let i = i + 1
	endIf
endWhile
RestoreCursor ()
return sChunks
EndFunction

string function TcColumnCaption (string sHeaders, int nRowColumns, int nColumn)
; Caption of row column nColumn from the header captions (joined by tcLineDelim).
; Captions are matched from the right: the row joins name and extension in its first
; column, while the header shows them as "Name" and "Ext" (measured 2026-11-20).
; In Comments view TC keeps the Full view header above name and comment (seen on screen
; 2026-11-20), so captions are used only when header and row match (allowing "Ext").
var int nOffset
let nOffset = StringSegmentCount (sHeaders, tcLineDelim) - nRowColumns
if !sHeaders
|| nOffset < 0
|| nOffset > tcHeaderExtraColumns then
	return cscNull
endIf
if nColumn == 1 then
	return StringTrimTrailingBlanks (StringSegment (sHeaders, tcLineDelim, 1))
endIf
return StringTrimTrailingBlanks (StringSegment (sHeaders, tcLineDelim, nColumn + nOffset))
EndFunction

string function TcCaptioned (string sCaption, string sValue)
if sCaption then
	return sCaption + ": " + sValue
endIf
return sValue
EndFunction

void function TcShowRowDetails (string sRow, string sHeaders, int nColumn)
; Pressed twice: all columns of the item in the JAWS virtual viewer, one per line with its
; caption, the cursor on the line of the requested column (decision 2026-11-20).
; The viewer allows arrowing, selecting and copying; Escape returns to the panel.
var
	int nCount,
	int i
let nCount = StringSegmentCount (sRow, tcColumnDelim)
if UserBufferIsActive () then
	UserBufferDeactivate ()
endIf
UserBufferClear ()
let i = 1
while i <= nCount
	UserBufferAddText (TcCaptioned (TcColumnCaption (sHeaders, nCount, i),
		StringTrimTrailingBlanks (StringSegment (sRow, tcColumnDelim, i))))
	let i = i + 1
endWhile
; UserBufferAddText ends each call with a new line itself (2026-11-20); one blank line before the hint.
UserBufferAddText (cScBufferNewLine)
UserBufferAddText (cMsgBuffExit)
UserBufferActivate ()
let gbTcHelpShown = true
JAWSTopOfFile ()
let i = 1
while i < nColumn
	NextLine ()
	let i = i + 1
endWhile
SayLine ()
EndFunction

void function TcSayListColumn (int nColumn)
; Speaks one tab separated column of the focused file list row with its caption from the
; column header ("Size: 96.082.613"), or passes the key on outside the file list.
; The header is painted only and read from the off-screen model (decision 2026-11-20).
; Pressed twice, shows all columns in the virtual viewer (TcShowRowDetails).
var
	string sRow,
	string sValue,
	string sHeaders,
	handle hHeader
if !TcIsFileListFocused () then
	TypeCurrentScriptKey ()
	return
endIf
; JAWS is told to reload the row first (MSAARefresh): after a view change (Ctrl+Shift+F2) JAWS
; kept the old row until the focus moved (2026-11-19).
MSAARefresh (true)
let sRow = GetObjectName ()
let hHeader = TcPanelHeader (GetFocus ())
if hHeader then
	RefreshWindow (hHeader)
	let sHeaders = TcHeaderChunks (hHeader)
endIf
let sValue = StringTrimTrailingBlanks (StringSegment (sRow, tcColumnDelim, nColumn))
; A column beyond the last one of the view is not available on either press (2026-11-20).
if nColumn > StringSegmentCount (sRow, tcColumnDelim) then
	SayMessage (OT_ERROR, TcMsg ("msgTcNotAvailable", msgTcNotAvailable))
	return
endIf
if IsSameScript () then
	TcShowRowDetails (sRow, sHeaders, nColumn)
	return
endIf
if !sValue then
	; An existing but empty column says JAWS's own "blank" (author, 2026-11-20).
	SayMessage (OT_USER_REQUESTED_INFORMATION, cmsgBlank1)
	return
endIf
SayMessage (OT_USER_REQUESTED_INFORMATION,
	TcCaptioned (TcColumnCaption (sHeaders, StringSegmentCount (sRow, tcColumnDelim), nColumn), sValue))
EndFunction

; Alt+1 to Alt+9: column 2 to 10 of the item in focus (column 1, the name, is said on the
; arrows; decision 2026-11-19), in the order TC shows them, so they
; follow any view and any custom columns (decision 2026-11-19; replaces Alt+Shift+S/D).
; In Full view: Alt+1 size, Alt+2 date and time, Alt+3 attributes.
Script TcSayColumn1 ()
TcSayListColumn (2)
EndScript

Script TcSayColumn2 ()
TcSayListColumn (3)
EndScript

Script TcSayColumn3 ()
TcSayListColumn (4)
EndScript

Script TcSayColumn4 ()
TcSayListColumn (5)
EndScript

Script TcSayColumn5 ()
TcSayListColumn (6)
EndScript

Script TcSayColumn6 ()
TcSayListColumn (7)
EndScript

Script TcSayColumn7 ()
TcSayListColumn (8)
EndScript

Script TcSayColumn8 ()
TcSayListColumn (9)
EndScript

Script TcSayColumn9 ()
TcSayListColumn (10)
EndScript

string function TcStatusWord (int nPart)
; The word TC puts after the file count (nPart 1, "file(s)") or the folder count (nPart 2,
; "dir(s)") in a panel status line "0 k / 13.441 k in 0 / 21 file(s), 0 / 12 dir(s)";
; taken from TC so that it follows TC's language (2026-11-20).
; A panel without folders leaves out the folder part, so a status line with both parts is used.
var
	handle hChild,
	string sStatus
let hChild = GetFirstChild (GetAppMainWindow (GetFocus ()))
while hChild
	if GetWindowClass (hChild) == wcTcFileList
	&& IsWindowVisible (hChild) then
		let sStatus = TcPanelStatus (hChild)
		if StringSegmentCount (sStatus, ",") >= 2 then
			return StringSegment (StringTrimTrailingBlanks (StringSegment (sStatus, ",", nPart)), " ", -1)
		endIf
	endIf
	let hChild = GetNextWindow (hChild)
endWhile
return cscNull
EndFunction

string function TcPathFilter (string sLine)
; The file filter at the end of a path line: "e:\Music\*.mp3" -> "*.mp3" (FTP: "/").
return StringSegment (sLine, TcPathSepOf (sLine), -1)
EndFunction

string function TcPathWithoutFilter (string sLine)
; "e:\Music\Rock\*.*" -> "e:\Music\Rock"; a drive root keeps its backslash ("e:\").
var string sPath
let sPath = StringChopRight (sLine, StringLength (TcPathFilter (sLine)) + 1)
if !StringContains (sPath, TcPathSepOf (sLine)) then
	let sPath = sPath + TcPathSepOf (sLine)
endIf
return sPath
EndFunction

int function TcIsLeftPanel (handle hList)
; Whether the file list hList is the left panel: it lies left of the other visible file list
; of the main window (by position, not by TC's panel names; 2026-12-06). With one panel
; visible, it counts as left.
var
	handle hChild,
	int nLeft,
	int nRight,
	int nTop,
	int nBottom,
	int nMyLeft
GetWindowRect (hList, nMyLeft, nRight, nTop, nBottom)
let hChild = GetFirstChild (GetAppMainWindow (hList))
while hChild
	if hChild != hList
	&& GetWindowClass (hChild) == wcTcFileList
	&& IsWindowVisible (hChild) then
		GetWindowRect (hChild, nLeft, nRight, nTop, nBottom)
		return nMyLeft < nLeft
	endIf
	let hChild = GetNextWindow (hChild)
endWhile
return true
EndFunction

Script TcSayPath ()
; Alt+Shift+P: the active panel (left or right) and its path; pressed twice, copies the path.
var
	string sLine,
	string sPath
if !TcIsFileListFocused () then
	TypeCurrentScriptKey ()
	return
endIf
let sLine = TcPanelPath (GetFocus ())
if !sLine then
	SayMessage (OT_ERROR, TcMsg ("msgTcNotAvailable", msgTcNotAvailable))
	return
endIf
if TcPathSepOf (sLine) then
	let sPath = TcPathWithoutFilter (sLine)
else
	; not a folder, e.g. "Search result:": said as TC shows it
	let sPath = sLine
endIf
if IsSameScript () then
	CopyToClipboard (sPath)
	SayMessage (OT_JAWS_MESSAGE, cmsg52_S)
	return
endIf
; a filter other than "*.*" is worth hearing ("e:\Music *.mp3")
if TcPathSepOf (sLine)
&& TcPathFilter (sLine) != tcAllFilesFilter then
	let sPath = sPath + " " + TcPathFilter (sLine)
endIf
; with the side of the active panel (Alt+Shift+A merged in; author, 2026-12-06)
if TcIsLeftPanel (GetFocus ()) then
	SayMessage (OT_USER_REQUESTED_INFORMATION, FormatString (TcMsg ("msgTcLeftPanelPath", msgTcLeftPanelPath), sPath))
else
	SayMessage (OT_USER_REQUESTED_INFORMATION, FormatString (TcMsg ("msgTcRightPanelPath", msgTcRightPanelPath), sPath))
endIf
EndScript

; ---------------------------------------------------------------------------
; Folder tabs (author, 2026-12-06, the same for JAWS and NVDA): Control+1 to Control+9
; switch the active panel to that tab, Alt+Shift+T opens TC's tab menu, which TC otherwise
; opens only with a right click. TC's own commands through WM_USER+51 (cm_SrcActivateTab1
; is 5001, cm_DirTabsShowMenu 3009); TC uses neither key itself and its settings are not
; touched.
; ---------------------------------------------------------------------------

void function TcSayActivePath ()
; The path of the active panel, as after Alt+Shift+P but without the side.
var string sLine
if !TcIsFileListFocused () then
	return
endIf
let sLine = TcPanelPath (GetFocus ())
if TcPathSepOf (sLine) then
	let sLine = TcPathWithoutFilter (sLine)
endIf
if sLine then
	SayMessage (OT_USER_REQUESTED_INFORMATION, sLine)
endIf
EndFunction

int function TcTabCount (handle hList)
; Number of folder tabs of the panel holding hList; 1 when the panel shows no tab bar.
var
	handle hTabs = TcPanelTabs (hList),
	int nCount
if hTabs then
	let nCount = SendMessage (hTabs, tcTcmGetItemCount, 0, 0)
	; right after the last but one tab is closed, the bar is still shown but empty
	; ("Tab 1 of 0", 2026-12-07)
	if nCount > 1 then
		return nCount
	endIf
endIf
return 1
EndFunction

int function TcTabCurrent (handle hList)
; Number (from 1) of the open folder tab of the panel holding hList.
var handle hTabs = TcPanelTabs (hList)
if hTabs then
	return SendMessage (hTabs, tcTcmGetCurSel, 0, 0) + 1
endIf
return 1
EndFunction

string function TcTabRawName (handle hList)
; The caption of the open folder tab of the panel holding hList, as TC shows it, through MSAA
; from the tab bar (child = tab number); empty without a tab bar.
var
	handle hTabs,
	object oTabs,
	int nChild
let hTabs = TcPanelTabs (hList)
if !hTabs then
	return cscNull
endIf
let oTabs = GetObjectFromEvent (hTabs, tcObjIdClient, 0, nChild)
if !oTabs then
	return cscNull
endIf
return StringTrimTrailingBlanks (StringTrimLeadingBlanks (oTabs.accName (TcTabCurrent (hList))))
EndFunction

int function TcTabLocked (handle hList)
; Whether the open folder tab is locked: TC puts "*" before the name of a locked tab
; (Configuration, Folder tabs, on by default). Recognised by the character, not by words.
return StringLeft (TcTabRawName (hList), 1) == tcLockedTabMark
EndFunction


void function TcSayTabLocked (handle hList)
if TcTabLocked (hList) then
	Say (TcMsg ("msgTcTabLocked", msgTcTabLocked), OT_STATUS)
endIf
EndFunction

void function TcRememberTabsIfUnknown ()
; Before a tab key: the counts from the last check are kept, since TC may already have
; closed the tab when the key is seen (Control+W was silent, 2026-12-07); only unknown
; counts are taken now.
var int nSide
if !TcIsFileListFocused () then
	return
endIf
if TcIsLeftPanel (GetFocus ()) then
	let nSide = giTcTabsLeft
else
	let nSide = giTcTabsRight
endIf
if !nSide then
	TcRememberTabs ()
endIf
EndFunction

void function TcRememberTabs ()
; Tab counts of both panels, kept by side, for TcCheckTabs.
var handle hOther
if !TcIsFileListFocused () then
	return
endIf
let hOther = TcOtherFileList (GetFocus ())
if TcIsLeftPanel (GetFocus ()) then
	let giTcTabsLeft = TcTabCount (GetFocus ())
	let giTcTabCurLeft = TcTabCurrent (GetFocus ())
	if hOther then
		let giTcTabsRight = TcTabCount (hOther)
		let giTcTabCurRight = TcTabCurrent (hOther)
	endIf
else
	let giTcTabsRight = TcTabCount (GetFocus ())
	let giTcTabCurRight = TcTabCurrent (GetFocus ())
	if hOther then
		let giTcTabsLeft = TcTabCount (hOther)
		let giTcTabCurLeft = TcTabCurrent (hOther)
	endIf
endIf
EndFunction

void function TcCheckTabs (int bWithItem)
; Folder tabs opened or closed in either panel since the counts were last kept (author,
; 2026-12-07): active panel "Tab opened, 3 of 3" and the item, or "Tab 3 closed" and the
; caption of the tab reached; the other panel only "Tab opened (closed) in the other panel". Called after
; the tab keys (with the item kept quiet) and when the focus comes back to a panel, e.g.
; after the tab menu (there after the item, which JAWS says itself: bWithItem false).
var
	handle hList,
	handle hOther,
	int nMine,
	int nOther,
	int nMineBefore,
	int nMineCurBefore,
	int nOtherBefore
if !TcIsFileListFocused () then
	return
endIf
let hList = GetFocus ()
let hOther = TcOtherFileList (hList)
let nMine = TcTabCount (hList)
let nOther = 0
if hOther then
	let nOther = TcTabCount (hOther)
endIf
if TcIsLeftPanel (hList) then
	let nMineBefore = giTcTabsLeft
	let nMineCurBefore = giTcTabCurLeft
	let nOtherBefore = giTcTabsRight
else
	let nMineBefore = giTcTabsRight
	let nMineCurBefore = giTcTabCurRight
	let nOtherBefore = giTcTabsLeft
endIf
if nMineBefore && nMine > nMineBefore then
	Say (FormatString (TcMsg ("msgTcTabOpened", msgTcTabOpened), IntToString (TcTabCurrent (hList)), IntToString (nMine)), OT_STATUS)
	; no item: a tab stands for a path, not for the item in focus (author, 2026-12-07)
	TcSayTabLocked (hList)
elIf nMineBefore && nMine < nMineBefore then
	; "Tab 3 closed" (the tab open at the last check), then the tab reached by number and
	; its full path ("Tab 2 of 2, c:\Windows"): tab captions were often alike (author,
	; 2026-12-07)
	Say (FormatString (TcMsg ("msgTcTabClosed", msgTcTabClosed), IntToString (nMineCurBefore)), OT_STATUS)
	Say (FormatString (TcMsg ("msgTcTabPosition", msgTcTabPosition), IntToString (TcTabCurrent (hList)), IntToString (nMine)), OT_STATUS)
	TcSayTabLocked (hList)
	TcSayActivePath ()
endIf
if hOther && nOtherBefore && nOther > nOtherBefore then
	Say (TcMsg ("msgTcTabOpenedOther", msgTcTabOpenedOther), OT_STATUS)
elIf hOther && nOtherBefore && nOther < nOtherBefore then
	Say (TcMsg ("msgTcTabClosedOther", msgTcTabClosedOther), OT_STATUS)
endIf
TcRememberTabs ()
EndFunction

void function TcSayTabPosition ()
; After Control+1 to Control+9, Control+Tab, Control+Shift+Tab: only "Tab 2" (and "locked").
; A tab stands for a path, not for the item in focus, which JAWS said inconsistently (the
; item in focus or the first one); the item stays quiet (author, 2026-12-07).
let giTcTabTimer = 0
if !TcIsFileListFocused () then
	return
endIf
Say (FormatString (TcMsg ("msgTcTabNumber", msgTcTabNumber), IntToString (TcTabCurrent (GetFocus ()))), OT_STATUS)
TcSayTabLocked (GetFocus ())
TcRememberTabs ()
EndFunction

Script TcActivateTab ()
var
	int nTab,
	int nCount
if !TcIsFileListFocused () then
	TypeCurrentScriptKey ()
	return
endIf
; pressed twice quickly: the full path (author, 2026-12-07). The number was heard twice when
; the first press had already said it (NVDA review, 2026-12-09), so it is said here only when
; the first press's "Tab 2" was still waiting.
if IsSameScript () then
	if giTcTabTimer
	&& UnScheduleFunction (giTcTabTimer) then
		Say (FormatString (TcMsg ("msgTcTabNumber", msgTcTabNumber), IntToString (TcTabCurrent (GetFocus ()))), OT_STATUS)
	endIf
	let giTcTabTimer = 0
	TcSayActivePath ()
	return
endIf
; the digit of the key (Control+1 ... Control+9)
let nTab = StringToInt (StringRight (GetCurrentScriptKeyName (), 1))
let nCount = TcTabCount (GetFocus ())
if nTab < 1 || nTab > nCount then
	SayMessage (OT_ERROR, TcMsg ("msgTcNotAvailable", msgTcNotAvailable))
	return
endIf
if nTab == TcTabCurrent (GetFocus ()) then
	TcSayTabPosition ()
	return
endIf
PostMessage (GetAppMainWindow (GetFocus ()), tcTcCommandMsg, tcCmActivateTabBase + nTab, 0)
; the item reached is kept quiet as after a view change; "Tab 2" follows (2026-12-07)
let giTcViewKeyTick = GetTickCount ()
let giTcTabTimer = ScheduleFunction ("TcSayTabPosition", tcTabPathDelay)
EndScript
Script TcTabsMenu ()
; Alt+Shift+T: the open tab ("Tab 2 of 3", "locked", the full path); pressed twice quickly,
; TC's tab menu (author, 2026-12-07: there was no way to learn the open tab).
if !TcIsFileListFocused () then
	TypeCurrentScriptKey ()
	return
endIf
if IsSameScript () then
	; with one tab TC shows no tab bar and opens no menu (author, 2026-12-07)
	if !TcPanelTabs (GetFocus ()) then
		SayMessage (OT_ERROR, TcMsg ("msgTcNotAvailable", msgTcNotAvailable))
		return
	endIf
	PostMessage (GetAppMainWindow (GetFocus ()), tcTcCommandMsg, tcCmDirTabsShowMenu, 0)
	return
endIf
Say (FormatString (TcMsg ("msgTcTabPosition", msgTcTabPosition), IntToString (TcTabCurrent (GetFocus ())), IntToString (TcTabCount (GetFocus ()))), OT_STATUS)
TcSayTabLocked (GetFocus ())
TcSayActivePath ()
EndScript

; ---------------------------------------------------------------------------
; List edges: a short sound when Up Arrow is pressed on the first item or
; Down Arrow on the last one (the list does not move and was silent before).
; The position comes from "1 of 18" (first and last number, no words).
; ---------------------------------------------------------------------------

int function TcListIndex ()
return StringToInt (StringSegment (PositionInGroup (), " ", 1))
EndFunction

int function TcListCount ()
return StringToInt (StringSegment (PositionInGroup (), " ", -1))
EndFunction

; ---------------------------------------------------------------------------
; Insert marking (decision 2026-11-18): TC marks the item and moves to the next one.
; Instead of "selected <previous item>" the scripts say how many items are now marked,
; taken from the status line, and the item landed on.
; Status line: "<size> / <total> in <files> / <all> file(s), <dirs> / <all> dir(s)";
; the part from the selected file count on is spoken, without the size and without words
; of our own: "2 / 9 file(s), 0 / 7 dir(s)".
; ---------------------------------------------------------------------------

string function TcStatusCounts (string sStatus)
var
	string sBefore,
	string sFiles
if StringSegmentCount (sStatus, "/") < 3 then
	return sStatus
endIf
let sBefore = StringTrimTrailingBlanks (StringSegment (sStatus, "/", 2))
let sFiles = StringSegment (sBefore, " ", -1)
; drop "<size> / <total> in " and keep "<files> / ..."
return sFiles + " " + StringChopLeft (sStatus, StringContains (sStatus, "/") + StringLength (StringSegment (sStatus, "/", 2)))
EndFunction

int function TcFocusListHasMarks ()
; Whether the focused panel's status line shows marked items: "1.237 k / 483.772 k in 1 / 8
; file(s), 0 / 22 dir(s)"; the marked counts are the numbers before " / " in each part.
var
	string sCounts,
	int nCount,
	int i
let sCounts = TcStatusCounts (TcPanelStatus (GetFocus ()))
let nCount = StringSegmentCount (sCounts, ",")
let i = 1
while i <= nCount
	if StringToInt (StringSegment (StringTrimLeadingBlanks (StringSegment (sCounts, ",", i)), " ", 1)) > 0 then
		return true
	endIf
	let i = i + 1
endWhile
return false
EndFunction

void function TcSayMarksOnReturn ()
; Back in a panel from a dialog: "selected 2 / 13 file(s), 0 / 22 dir(s)", only if anything
; is marked; JAWS's own word "selected" gives the numbers their meaning (author, 2026-11-22).
if TcFocusListHasMarks () then
	Say (cmsg215_L + " " + TcStatusCounts (TcPanelStatus (GetFocus ())), OT_ITEM_STATE)
endIf
EndFunction

string function TcFirstItemName (handle hList)
; The name of the first item of a list, through MSAA (child 1 of the list's client object);
; it works also when the panel's status line is off the screen (2026-11-25).
var
	object oList,
	int nChild
let oList = GetObjectFromEvent (hList, tcObjIdClient, 0, nChild)
if !oList then
	return cscNull
endIf
return oList.accName (1)
EndFunction

string function TcPanelPosition ()
; "5 of 20" for a panel item. TC counts ".." as an item, so JAWS said 21 of 21 for 20 items
; (author, 2026-11-25). When the first item is "..", its own position is not said, and the
; others count without it. JAWS's own wording ("%1 of %2") is used. (The status line was
; tried first, but it can lie off the screen and then has no text.)
var
	int nIndex,
	int nCount
let nIndex = TcListIndex ()
let nCount = TcListCount ()
if nCount > 0
&& TcListRowName (TcFirstItemName (GetFocus ())) == tcUpDir then
	if nIndex <= 1 then
		return cscNull
	endIf
	return FormatString (cmsgPosInGroup1, IntToString (nIndex - 1), IntToString (nCount - 1))
endIf
return PositionInGroup ()
EndFunction

void function TcSayMarkCounts ()
; The marked count of the active panel, e.g. "12 / 12 file(s), 3 / 3 dir(s)".
var string sStatus
if !TcIsFileListFocused () then
	return
endIf
let sStatus = TcPanelStatus (GetFocus ())
if sStatus then
	Say (TcStatusCounts (sStatus), OT_ITEM_STATE)
endIf
EndFunction

void function TcMarkAndMove ()
; Insert marks the item and moves down, like Down Arrow. Said is the item just marked or
; unmarked, its new state after its name, then the item reached ("Datoteka 1 selected,
; Datoteka 2"): "selected" before the next name sounded as if the next item were marked,
; and the counts slowed long runs of Insert (author, 2026-12-01); they stay on
; Insert+Page Down.
var
	string sName,
	int bWasMarked
if !TcIsFileListFocused () then
	TypeCurrentScriptKey ()
	return
endIf
let sName = TcListRowName (GetObjectName ())
let bWasMarked = GetControlAttributes () & CTRL_SELECTED
TypeCurrentScriptKey ()
let giTcInsertTick = GetTickCount ()
; ".." cannot be marked: TC only moves on, so the item reached is said
if sName == tcUpDir then
	ScheduleFunction ("TcSayListItemName", tcMarkResultDelay)
	return
endIf
; the name first, its new state after it, so the state belongs to that name; then the
; item reached, which the next Insert would mark (author, 2026-12-01: without it the user
; did not know what comes next)
Say (sName, OT_LINE)
if bWasMarked then
	Say (cscNotSelected, OT_ITEM_STATE)
else
	IndicateControlState (WT_LISTBOXITEM, CTRL_SELECTED)
endIf
ScheduleFunction ("TcSayListItemName", tcMarkResultDelay)
EndFunction

Script TcJawsKeyTwice ()
; The JAWS key pressed alone (both Insert keys are JAWS keys in TC; decision of the author,
; 2026-12-06, the same for JAWS and NVDA, replacing the Insert settings). Pressed twice
; quickly in a file panel it marks the item and moves down (TcMarkAndMove); elsewhere it
; passes the key on, as JAWS's own JAWSKey script does. Space is the usual way to mark.
; The double press is timed here, within tcJawsKeyTwiceTicks (author, 2026-12-07: 300 ms,
; shorter than JAWS's own interval for IsSameScript).
if !giTcJawsKeyTick
|| GetTickCount () - giTcJawsKeyTick > tcJawsKeyTwiceTicks then
	let giTcJawsKeyTick = GetTickCount ()
	return
endIf
; a third quick press starts a new pair
let giTcJawsKeyTick = 0
if TcIsFileListFocused () then
	TcMarkAndMove ()
	return
endIf
TypeCurrentScriptKey ()
EndScript

string function TcViewKeyMessage (string sKey)
; Message for TC's view and sort keys (KEYBOARD.TXT), or empty for other keys.
; JAWS names Ctrl+Shift combinations "Shift+Control+..." (measured 2026-11-19).
if sKey == "control+f1" then
	return TcMsg ("msgTcViewBrief", msgTcViewBrief)
elIf sKey == "control+f2" then
	return TcMsg ("msgTcViewFull", msgTcViewFull)
elIf sKey == "shift+control+f1" then
	return TcMsg ("msgTcViewThumbnails", msgTcViewThumbnails)
elIf sKey == "shift+control+f2" then
	return TcMsg ("msgTcViewComments", msgTcViewComments)
elIf sKey == "control+f8" then
	return TcMsg ("msgTcViewTree", msgTcViewTree)
elIf sKey == "shift+control+f8" then
	return TcMsg ("msgTcViewSeparateTree", msgTcViewSeparateTree)
elIf sKey == "control+f3" then
	return TcMsg ("msgTcSortName", msgTcSortName)
elIf sKey == "control+f4" then
	return TcMsg ("msgTcSortExtension", msgTcSortExtension)
elIf sKey == "control+f5" then
	return TcMsg ("msgTcSortDate", msgTcSortDate)
elIf sKey == "control+f6" then
	return TcMsg ("msgTcSortSize", msgTcSortSize)
elIf sKey == "control+f7" then
	return TcMsg ("msgTcUnsorted", msgTcUnsorted)
elIf sKey == "control+q" then
	return TcMsg ("msgTcViewQuickView", msgTcViewQuickView)
elIf sKey == "control+f10" then
	return TcMsg ("msgTcViewAllFiles", msgTcViewAllFiles)
elIf sKey == "control+f11" then
	return TcMsg ("msgTcViewPrograms", msgTcViewPrograms)
endIf
return cscNull
EndFunction

void function TcSayViewMessage ()
if gsTcViewMessage then
	Say (gsTcViewMessage, OT_STATUS)
	let gsTcViewMessage = cscNull
endIf
EndFunction


void function TcAfterQuickSearchClosed ()
; JAWS never moved its focus away from the list, so closing the box was silent;
; the usual panel entry is spoken instead.
if TcIsFileListFocused ()
&& !TcQuickSearchBox () then
	HandleCustomWindows (GetFocus ())
endIf
EndFunction



string function TcQuickSearchValue ()
; Text in the quick search box: the MSAA value of its edit field.
var
	handle hEdit,
	object oEdit,
	int nChild
let hEdit = FindWindow (TcQuickSearchBox (), wcEdit)
if !hEdit then
	return cscNull
endIf
let oEdit = GetObjectFromEvent (hEdit, tcObjIdClient, 0, nChild)
if !oEdit then
	return cscNull
endIf
return oEdit.accValue (nChild)
EndFunction

void function TcQuickSearchOpened ()
; The quick search box has opened: its text and caret are taken as the starting point,
; and "Quick search" is said once per box.
if !TcQuickSearchBox () then
	return
endIf
let gsTcQuickSearchText = TcQuickSearchValue ()
let giTcQuickSearchCaret = StringLength (gsTcQuickSearchText)
if !gbTcQuickSearchSaid then
	let gbTcQuickSearchSaid = true
	Say (TcMsg ("msgTcQuickSearch", msgTcQuickSearch), OT_DIALOG_NAME)
endIf
EndFunction

void function TcSayQuickSearchChar (int nPos)
; The character to the right of the caret (1-based position), as in an edit field.
if nPos >= 1
&& nPos <= StringLength (gsTcQuickSearchText) then
	Say (SubString (gsTcQuickSearchText, nPos, 1), OT_CHAR)
endIf
EndFunction

void function TcQuickSearchAfterKey ()
; Runs after a key in the quick search box, once TC has updated the box.
var
	string sOld,
	string sNew,
	int nLen,
	int i
if !TcQuickSearchBox () then
	return
endIf
let sOld = gsTcQuickSearchText
let sNew = TcQuickSearchValue ()
let gsTcQuickSearchText = sNew
let nLen = StringLength (sNew)
if gsTcQuickSearchKey == tcBackspaceKey then
	; say the removed character: the first position where old and new differ
	let i = 1
	while i <= StringLength (sNew)
	&& SubString (sOld, i, 1) == SubString (sNew, i, 1)
		let i = i + 1
	endWhile
	if StringLength (sOld) > nLen then
		Say (SubString (sOld, i, 1), OT_CHAR)
		let giTcQuickSearchCaret = i - 1
	endIf
	if !nLen then
		Say (TcMsg ("msgTcQuickSearch", msgTcQuickSearch), OT_DIALOG_NAME)
	endIf
	return
endIf
if gsTcQuickSearchKey == tcLeftKey then
	if giTcQuickSearchCaret > 0 then
		let giTcQuickSearchCaret = giTcQuickSearchCaret - 1
	endIf
	TcSayQuickSearchChar (giTcQuickSearchCaret + 1)
	return
endIf
if gsTcQuickSearchKey == tcRightKey then
	if giTcQuickSearchCaret < nLen then
		let giTcQuickSearchCaret = giTcQuickSearchCaret + 1
	endIf
	TcSayQuickSearchChar (giTcQuickSearchCaret + 1)
	return
endIf
if gsTcQuickSearchKey == tcHomeKey then
	let giTcQuickSearchCaret = 0
	TcSayQuickSearchChar (1)
	return
endIf
if gsTcQuickSearchKey == tcEndKey then
	let giTcQuickSearchCaret = nLen
	return
endIf
; typed characters: the caret moves by the number of characters added
if nLen > StringLength (sOld) then
	let giTcQuickSearchCaret = giTcQuickSearchCaret + nLen - StringLength (sOld)
endIf
if giTcQuickSearchCaret > nLen then
	let giTcQuickSearchCaret = nLen
endIf
EndFunction

void function TcCheckTabsAfterKey ()
; after Control+T, Control+Up Arrow or Control+W (KeyPressedEvent), the item kept quiet
TcCheckTabs (true)
EndFunction
