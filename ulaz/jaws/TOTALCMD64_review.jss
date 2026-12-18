; Total Commander JAWS scripts: virtual review (Alt+Shift+V) of TC's working windows in JAWS's
; Results Viewer, as an HTML page with a table, so that every character can be checked with
; JAWS's own reading and table keys (author's idea, 2026-11-28; key decided 2026-12-08, the
; same in the NVDA add-on). First: Multi-Rename.
; Copyright (c) 2026 author. MIT License.

string function TcHtmlText (string sText)
; Text made safe for HTML: &, < and > as entities.
let sText = StringReplaceSubstrings (sText, "&", "&amp;")
let sText = StringReplaceSubstrings (sText, "<", "&lt;")
return StringReplaceSubstrings (sText, ">", "&gt;")
EndFunction

handle function TcReviewList (handle hDlg)
; The first file list (LCLListBox) of a TC window, by class.
var handle h
let h = GetFirstChild (hDlg)
while h
	if GetWindowClass (h) == wcTcFileList then
		return h
	endIf
	let h = GetNextWindow (h)
endWhile
return 0
EndFunction

void function TcShowReview (string sTitle, string sBody)
; Shows an HTML body in JAWS's Results Viewer under the window's title; Escape closes it.
UserBufferClearResultsViewer ()
UpdateResultsViewerTitle (sTitle)
UserBufferAddTextResultsViewer (FormatString (tcHtmlPage, TcHtmlText (sTitle), sBody))
UserBufferAddTextResultsViewer (cMsgResultsViewerExit)
EndFunction

int function TcMrtReview (handle hDlg)
; Multi-Rename (Ctrl+M): a table of the old and the new name of every file, in full (the
; screen shortens them), with how many names change. The rows of TC's preview list are its
; MSAA names: old name, new name, size, date, folder, separated by tabs (measured
; 2026-12-08). Returns false when the list is not found.
var
	handle hList,
	object oList,
	int nChild,
	int nCount,
	int nChanged,
	int i,
	string sRow,
	string sOld,
	string sNew,
	string sRows,
	string sBody
let hList = TcReviewList (hDlg)
if !hList then
	return false
endIf
let oList = GetObjectFromEvent (hList, tcObjIdClient, 0, nChild)
if !oList then
	return false
endIf
let nCount = oList.accChildCount
let i = 1
while i <= nCount
	let sRow = oList.accName (i)
	let sOld = StringSegment (sRow, tcColumnDelim, 1)
	let sNew = StringSegment (sRow, tcColumnDelim, 2)
	if sOld != sNew then
		let nChanged = nChanged + 1
	endIf
	let sRows = sRows + FormatString (tcHtmlRow2, TcHtmlText (sOld), TcHtmlText (sNew))
	let i = i + 1
endWhile
let sBody = FormatString (tcHtmlHeading, TcHtmlText (GetWindowName (hDlg)))
	+ FormatString (tcHtmlParagraph, TcHtmlText (FormatString (TcMsg ("msgTcMrtChanged", msgTcMrtChanged), IntToString (nChanged), IntToString (nCount))))
	+ FormatString (tcHtmlTable2,
		TcHtmlText (TcMsg ("msgTcOldName", msgTcOldName)),
		TcHtmlText (TcMsg ("msgTcNewName", msgTcNewName)),
		sRows)
TcShowReview (GetWindowName (hDlg), sBody)
return true
EndFunction


string function TcHtmlLine (string sText)
return FormatString (tcHtmlParagraph, TcHtmlText (sText))
EndFunction
