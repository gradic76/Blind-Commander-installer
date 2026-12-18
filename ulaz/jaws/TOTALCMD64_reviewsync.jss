; Total Commander JAWS scripts: virtual review (Alt+Shift+V) of Synchronize dirs (TCmpForm),
; and the review key itself. The result sorted by what will happen (author's layout,
; 2026-11-29, the same as the NVDA add-on). The file times are TC's own (the NVDA add-on reads
; them from disk; JAWS scripts cannot), in words when TC's date is day.month.year.
; Copyright (c) 2026 author. MIT License.

void function TcSyncControls (handle hParent, handle ByRef hLeftEdit, handle ByRef hRightEdit,
	handle ByRef hAsym, handle ByRef hContent, int ByRef nContentGap)
; Finds, by structure (measured 2026-12-08, as in the NVDA add-on): the two folder fields
; (edit fields not inside a combo box, leftmost and rightmost), the Asymmetric check box (the
; topmost check box) and the "by content" check box (a ">>" button on its row, to its right,
; the nearest such pair).
var
	handle h,
	handle h2,
	int nLeft,
	int nRight,
	int nTop,
	int nBottom,
	int nL2,
	int nR2,
	int nT2,
	int nB2,
	int nGap
let h = GetFirstChild (hParent)
while h
	if IsWindowVisible (h) then
		if GetFirstChild (h)
		&& GetWindowClass (h) != wcTcComboBox then
			TcSyncControls (h, hLeftEdit, hRightEdit, hAsym, hContent, nContentGap)
		endIf
		GetWindowRect (h, nLeft, nRight, nTop, nBottom)
		if GetWindowClass (h) == wcEdit
		&& GetWindowClass (GetParent (h)) != wcTcComboBox then
			if !hLeftEdit then
				let hLeftEdit = h
				let hRightEdit = h
			else
				GetWindowRect (hLeftEdit, nL2, nR2, nT2, nB2)
				if nLeft < nL2 then
					let hLeftEdit = h
				endIf
				GetWindowRect (hRightEdit, nL2, nR2, nT2, nB2)
				if nLeft > nL2 then
					let hRightEdit = h
				endIf
			endIf
		elIf GetWindowClass (h) == wcButton
		&& (GetWindowStyleBits (h) & tcBsTypeMask) == tcBsAutoCheckBox then
			if !hAsym then
				let hAsym = h
			else
				GetWindowRect (hAsym, nL2, nR2, nT2, nB2)
				if nTop < nT2 then
					let hAsym = h
				endIf
			endIf
			let h2 = GetFirstChild (GetParent (h))
			while h2
				if GetWindowClass (h2) == wcButton
				&& IsWindowVisible (h2)
				&& StringTrimTrailingBlanks (GetWindowName (h2)) == tcMoreButton then
					GetWindowRect (h2, nL2, nR2, nT2, nB2)
					let nGap = nL2 - nLeft
					if nGap >= 0
					&& abs (nT2 - nTop) < (nBottom - nTop) / 2
					&& (!hContent || nGap < nContentGap) then
						let hContent = h
						let nContentGap = nGap
					endIf
				endIf
				let h2 = GetNextWindow (h2)
			endWhile
		endIf
	endIf
	let h = GetNextWindow (h)
endWhile
EndFunction

string function TcFolderName (string sPath)
; The last part of a folder path ("Laptop" from "d:\Data\Laptop\").
let sPath = StringReplaceSubstrings (sPath, "/", "\\")
while StringRight (sPath, 1) == "\\"
	let sPath = StringChopRight (sPath, 1)
endWhile
return StringSegment (sPath, "\\", -1)
EndFunction

int function TcSyncYear (string sDay)
; The year of TC's "01.11.26", with the century added to two digits.
var int nYear
let nYear = StringToInt (StringSegment (sDay, ".", 3))
if nYear > 0 && nYear < 100 then
	let nYear = nYear + 2000
endIf
return nYear
EndFunction

string function TcSyncTimeKey (string sDate)
; TC's "01.11.26 10:00:00" as "20261101100000" for comparing; empty when the date is not
; day.month.year.
var string sDay
let sDay = StringSegment (sDate, " ", 1)
if StringSegmentCount (sDay, ".") < 3
|| !TcSyncYear (sDay)
|| !StringToInt (StringSegment (sDay, ".", 2)) then
	return cscNull
endIf
return IntToString (TcSyncYear (sDay))
	+ StringRight ("0" + StringSegment (sDay, ".", 2), 2)
	+ StringRight ("0" + StringSegment (sDay, ".", 1), 2)
	+ StringReplaceSubstrings (StringSegment (sDate, " ", 2), ":", cscNull)
EndFunction

string function TcSyncTimeWords (string sDate)
; TC's "01.11.26 10:00:00" in words, e.g. "1. studenoga 2026. u 10:00" (author, 2026-11-29);
; Windows writes the month. Other date forms stay as TC writes them.
var string sDay
if !TcSyncTimeKey (sDate) then
	return sDate
endIf
let sDay = StringSegment (sDate, " ", 1)
return FormatString (TcMsg ("msgTcDateAt", msgTcDateAt),
	SysGetDate (TcMsg ("msgTcDatePicture", msgTcDatePicture), StringToInt (StringSegment (sDay, ".", 2)),
		StringToInt (StringSegment (sDay, ".", 1)), TcSyncYear (sDay)),
	StringLeft (StringSegment (sDate, " ", 2), 5))
EndFunction

int function TcSyncParseRow (string sRow, string ByRef sSide, string ByRef sCode, string ByRef sName,
	string ByRef sLSize, string ByRef sLDate, string ByRef sRSize, string ByRef sRDate)
; A result row (measured 2026-12-08): "<side> <code> <name> <size> <date> <time> | <date>
; <time> <size> <name>"; side L, R or 2, code EQ, UNEQ, UNKNOWN, DEL, OFF, "L to R", "R to L".
; False for a folder row ("podmapa\"), which has no "|".
var
	string sLeft,
	string sRight,
	string sRest,
	int n
if !StringContains (sRow, "|") then
	return false
endIf
let sRow = StringReplaceSubstrings (sRow, tcColumnDelim, " ")
let sLeft = TcSingleSpaces (StringSegment (sRow, "|", 1))
let sRight = TcSingleSpaces (StringChopLeft (sRow, StringLength (StringSegment (sRow, "|", 1)) + 1))
let sSide = StringSegment (sLeft, " ", 1)
let sRest = TcDropTokens (sLeft, 1, false)
if StringLeft (sRest + " ", 7) == "L to R "
|| StringLeft (sRest + " ", 7) == "R to L " then
	let sCode = StringLeft (sRest, 6)
	let sRest = TcDropTokens (sRest, 3, false)
else
	let sCode = StringSegment (sRest, " ", 1)
	let sRest = TcDropTokens (sRest, 1, false)
endIf
let sName = cscNull
let sLSize = cscNull
let sLDate = cscNull
let sRSize = cscNull
let sRDate = cscNull
let n = StringSegmentCount (sRest, " ")
if sRest && n >= 3 then
	let sLSize = StringSegment (sRest, " ", n - 2)
	let sLDate = StringSegment (sRest, " ", n - 1) + " " + StringSegment (sRest, " ", n)
	let sName = TcDropTokens (sRest, 3, true)
endIf
if sRight
&& StringSegmentCount (sRight, " ") >= 3 then
	let sRDate = StringSegment (sRight, " ", 1) + " " + StringSegment (sRight, " ", 2)
	let sRSize = StringSegment (sRight, " ", 3)
	if !sName then
		let sName = TcDropTokens (sRight, 3, false)
	endIf
endIf
return true
EndFunction

string function TcSyncCells (string sLSize, string sLDate, string sRSize, string sRDate,
	string sLeftName, string sRightName)
; The side cells and the newer side of a row, with only what tells the files apart (author,
; 2026-11-29): different times, the times; the same time, the sizes; on one side only, its
; time. Three cells joined by tcLineDelim.
var
	string sLKey,
	string sRKey,
	string sNewer
if !sLDate || !sRDate then
	if sLDate then
		return TcSyncTimeWords (sLDate) + tcLineDelim + TcMsg ("msgTcSyncNoFile", msgTcSyncNoFile)
			+ tcLineDelim + FormatString (TcMsg ("msgTcSyncOnlyIn", msgTcSyncOnlyIn), sLeftName)
	endIf
	return TcMsg ("msgTcSyncNoFile", msgTcSyncNoFile) + tcLineDelim + TcSyncTimeWords (sRDate)
		+ tcLineDelim + FormatString (TcMsg ("msgTcSyncOnlyIn", msgTcSyncOnlyIn), sRightName)
endIf
if sLDate != sRDate then
	let sLKey = TcSyncTimeKey (sLDate)
	let sRKey = TcSyncTimeKey (sRDate)
	if sLKey && sRKey then
		if sLKey > sRKey then
			let sNewer = sLeftName
		else
			let sNewer = sRightName
		endIf
	else
		let sNewer = TcMsg ("msgTcNotAvailable", msgTcNotAvailable)
	endIf
	return TcSyncTimeWords (sLDate) + tcLineDelim + TcSyncTimeWords (sRDate) + tcLineDelim + sNewer
endIf
if sLSize != sRSize then
	return FormatString (TcMsg ("msgTcSyncBytes", msgTcSyncBytes), sLSize) + tcLineDelim
		+ FormatString (TcMsg ("msgTcSyncBytes", msgTcSyncBytes), sRSize) + tcLineDelim
		+ TcMsg ("msgTcSyncSameDate", msgTcSyncSameDate)
endIf
return TcSyncTimeWords (sLDate) + tcLineDelim + TcSyncTimeWords (sRDate) + tcLineDelim
	+ TcMsg ("msgTcSyncSameDate", msgTcSyncSameDate)
EndFunction

string function TcNumbersIn (string sText)
; The numbers of a text in their order, each as "n" or "n/m" (thousands dots dropped), joined
; by tcLineDelim: TC's status line by its numbers, whatever its language.
var
	string sOut,
	string sNum,
	string c,
	int i,
	int nLen
let nLen = StringLength (sText)
let i = 1
while i <= nLen + 1
	let c = cscNull
	if i <= nLen then
		let c = SubString (sText, i, 1)
	endIf
	if c && StringContains (tcDigits, c) then
		let sNum = sNum + c
	elIf c == "." && sNum then
		let sNum = sNum
	elIf c == "/" && sNum then
		let sNum = sNum + "/"
	elIf sNum then
		if StringRight (sNum, 1) == "/" then
			let sNum = StringChopRight (sNum, 1)
		endIf
		if sOut then
			let sOut = sOut + tcLineDelim
		endIf
		let sOut = sOut + sNum
		let sNum = cscNull
	endIf
	let i = i + 1
endWhile
return sOut
EndFunction

int function TcNumberPart (string sNums, int nIndex, int nPart)
; Part 1 or 2 of the nIndex-th "n/m" from TcNumbersIn; part 2 is part 1 when there is no "/".
var string s
let s = StringSegment (sNums, tcLineDelim, nIndex)
if nPart == 2
&& StringContains (s, "/") then
	return StringToInt (StringSegment (s, "/", 2))
endIf
return StringToInt (StringSegment (s, "/", 1))
EndFunction

string function TcSyncHtmlRow (string sPlace, string sCells)
return FormatString (tcHtmlRow4, TcHtmlText (sPlace),
	TcHtmlText (StringSegment (sCells, tcLineDelim, 1)),
	TcHtmlText (StringSegment (sCells, tcLineDelim, 2)),
	TcHtmlText (StringSegment (sCells, tcLineDelim, 3)))
EndFunction

string function TcSyncSection (string sHeading, string sRows, int nRows, string sHeaders)
; A heading with the count and the table of one kind of action; nothing for an empty kind.
if !nRows then
	return cscNull
endIf
return FormatString (tcHtmlSubheading, TcHtmlText (sHeading + " (" + IntToString (nRows) + ")"))
	+ FormatString (tcHtmlTable4, sHeaders, sRows)
EndFunction

string function TcSyncCountLine (string sHeading, int nRows)
if !nRows then
	return cscNull
endIf
return TcHtmlLine (sHeading + ": " + IntToString (nRows))
EndFunction

int function TcSyncReview (handle hForm)
var
	handle hList,
	handle hLeftEdit,
	handle hRightEdit,
	handle hAsym,
	handle hContent,
	int nContentGap,
	object oList,
	int nChild,
	int nCount,
	int i,
	string sLeftPath,
	string sRightPath,
	string sLeft,
	string sRight,
	string sRow,
	string sFolder,
	string sPlace,
	string sSide,
	string sCode,
	string sName,
	string sLSize,
	string sLDate,
	string sRSize,
	string sRDate,
	string sLtoR,
	string sRtoL,
	string sDelR,
	string sDelL,
	string sOff,
	string sUneq,
	string sEq,
	int nLtoR,
	int nRtoL,
	int nDelR,
	int nDelL,
	int nOff,
	int nUneq,
	int nEq,
	string sNums,
	string sHeadLtoR,
	string sHeadRtoL,
	string sHeadDelR,
	string sHeadDelL,
	string sHeaders,
	string sBody,
	int nEqualAll,
	int nDifferent,
	int nOnlyLeft,
	int nOnlyRight
let hList = TcReviewList (hForm)
if !hList then
	return false
endIf
let oList = GetObjectFromEvent (hList, tcObjIdClient, 0, nChild)
if !oList then
	return false
endIf
; the two sides by their folder names; the drive is added when the names are alike, and
; "left"/"right" when even that does not tell them apart (author, 2026-11-29)
TcSyncControls (hForm, hLeftEdit, hRightEdit, hAsym, hContent, nContentGap)
if hLeftEdit
&& hRightEdit != hLeftEdit then
	let sLeftPath = TcEditValue (hLeftEdit)
	let sRightPath = TcEditValue (hRightEdit)
	let sLeft = TcFolderName (sLeftPath)
	let sRight = TcFolderName (sRightPath)
	if StringLower (sLeft) == StringLower (sRight) then
		if SubString (sLeftPath, 2, 1) == ":"
		&& SubString (sRightPath, 2, 1) == ":"
		&& StringLower (StringLeft (sLeftPath, 2)) != StringLower (StringLeft (sRightPath, 2)) then
			let sLeft = sLeft + " (" + StringUpper (StringLeft (sLeftPath, 2)) + ")"
			let sRight = sRight + " (" + StringUpper (StringLeft (sRightPath, 2)) + ")"
		else
			let sLeft = cscNull
		endIf
	endIf
endIf
if !sLeft || !sRight then
	let sLeft = TcMsg ("msgTcSyncLeft", msgTcSyncLeft)
	let sRight = TcMsg ("msgTcSyncRight", msgTcSyncRight)
endIf
; rows by what TC will do with them (the code in the row, changed by the space bar)
let nCount = oList.accChildCount
let i = 1
while i <= nCount
	let sRow = oList.accName (i)
	if TcSyncParseRow (sRow, sSide, sCode, sName, sLSize, sLDate, sRSize, sRDate) then
		if sFolder then
			let sPlace = sFolder + "\\" + sName
		else
			let sPlace = sName
		endIf
		let sRow = TcSyncHtmlRow (sPlace, TcSyncCells (sLSize, sLDate, sRSize, sRDate, sLeft, sRight))
		if sCode == "L to R" then
			let sLtoR = sLtoR + sRow
			let nLtoR = nLtoR + 1
		elIf sCode == "R to L" then
			let sRtoL = sRtoL + sRow
			let nRtoL = nRtoL + 1
		elIf sCode == "DEL"
		&& sSide == "L" then
			let sDelL = sDelL + sRow
			let nDelL = nDelL + 1
		elIf sCode == "DEL" then
			let sDelR = sDelR + sRow
			let nDelR = nDelR + 1
		elIf sCode == "OFF" then
			let sOff = sOff + sRow
			let nOff = nOff + 1
		elIf sCode == "EQ" then
			let sEq = sEq + sRow
			let nEq = nEq + 1
		else
			let sUneq = sUneq + sRow
			let nUneq = nUneq + 1
		endIf
	else
		let sFolder = StringTrimTrailingBlanks (StringTrimLeadingBlanks (sRow))
		while StringRight (sFolder, 1) == "\\"
			let sFolder = StringChopRight (sFolder, 1)
		endWhile
	endIf
	let i = i + 1
endWhile
let sBody = FormatString (tcHtmlHeading, TcHtmlText (TcMsg ("msgTcSyncResult", msgTcSyncResult)))
if sLeftPath then
	let sBody = sBody
		+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncLeftPath", msgTcSyncLeftPath), sLeftPath))
		+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncRightPath", msgTcSyncRightPath), sRightPath))
endIf
; TC's status line by its numbers, in their fixed order: found (shown/all), equal
; (shown/all), different, only left, only right
let sNums = TcNumbersIn (TcSyncStatus (hForm))
if StringSegmentCount (sNums, tcLineDelim) >= 5 then
	let nEqualAll = TcNumberPart (sNums, 2, 2)
	let nDifferent = TcNumberPart (sNums, 3, 1)
	let nOnlyLeft = TcNumberPart (sNums, 4, 1)
	let nOnlyRight = TcNumberPart (sNums, 5, 1)
	let sBody = sBody
		+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncFilesIn", msgTcSyncFilesIn), sLeft, IntToString (nEqualAll + nDifferent + nOnlyLeft)))
		+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncFilesIn", msgTcSyncFilesIn), sRight, IntToString (nEqualAll + nDifferent + nOnlyRight)))
		+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncDifferences", msgTcSyncDifferences), IntToString (nDifferent + nOnlyLeft + nOnlyRight)))
		+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncOnlyInCount", msgTcSyncOnlyInCount), sLeft, IntToString (nOnlyLeft)))
		+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncOnlyInCount", msgTcSyncOnlyInCount), sRight, IntToString (nOnlyRight)))
	if TcNumberPart (sNums, 2, 1) < nEqualAll then
		let sBody = sBody + TcHtmlLine (FormatString (TcMsg ("msgTcSyncEqualHidden", msgTcSyncEqualHidden), IntToString (nEqualAll - TcNumberPart (sNums, 2, 1))))
	endIf
endIf
let sBody = sBody + TcHtmlLine (TcMsg ("msgTcSyncWhatHappens", msgTcSyncWhatHappens))
if hAsym then
	if SendMessage (hAsym, tcBmGetCheck, 0, 0) then
		let sBody = sBody + TcHtmlLine (FormatString (TcMsg ("msgTcSyncAsymmetric", msgTcSyncAsymmetric), sLeft, sRight))
	else
		let sBody = sBody + TcHtmlLine (TcMsg ("msgTcSyncSymmetric", msgTcSyncSymmetric))
	endIf
endIf
if hContent
&& SendMessage (hContent, tcBmGetCheck, 0, 0) then
	let sBody = sBody + TcHtmlLine (TcMsg ("msgTcSyncByContent", msgTcSyncByContent))
endIf
let sBody = sBody + TcHtmlLine (TcMsg ("msgTcSyncSpaceBar", msgTcSyncSpaceBar))
let sHeadLtoR = FormatString (TcMsg ("msgTcSyncCopiedLtoR", msgTcSyncCopiedLtoR), sLeft, sRight)
let sHeadRtoL = FormatString (TcMsg ("msgTcSyncCopiedRtoL", msgTcSyncCopiedRtoL), sRight, sLeft)
let sHeadDelR = FormatString (TcMsg ("msgTcSyncDeletedRight", msgTcSyncDeletedRight), sRight)
let sHeadDelL = FormatString (TcMsg ("msgTcSyncDeletedLeft", msgTcSyncDeletedLeft), sLeft)
let sBody = sBody
	+ TcSyncCountLine (sHeadLtoR, nLtoR)
	+ TcSyncCountLine (sHeadRtoL, nRtoL)
	+ TcSyncCountLine (sHeadDelR, nDelR)
	+ TcSyncCountLine (sHeadDelL, nDelL)
	+ TcSyncCountLine (TcMsg ("msgTcSyncSkipped", msgTcSyncSkipped), nOff)
	+ TcSyncCountLine (TcMsg ("msgTcSyncNoAction", msgTcSyncNoAction), nUneq)
	+ TcSyncCountLine (TcMsg ("msgTcSyncEqualFiles", msgTcSyncEqualFiles), nEq)
let sHeaders = FormatString (tcHtmlHeaders4,
	TcHtmlText (TcMsg ("msgTcSyncLocation", msgTcSyncLocation)),
	TcHtmlText (sLeft),
	TcHtmlText (sRight),
	TcHtmlText (TcMsg ("msgTcSyncNewerIn", msgTcSyncNewerIn)))
let sBody = sBody
	+ TcSyncSection (sHeadLtoR, sLtoR, nLtoR, sHeaders)
	+ TcSyncSection (sHeadRtoL, sRtoL, nRtoL, sHeaders)
	+ TcSyncSection (sHeadDelR, sDelR, nDelR, sHeaders)
	+ TcSyncSection (sHeadDelL, sDelL, nDelL, sHeaders)
	+ TcSyncSection (TcMsg ("msgTcSyncSkipped", msgTcSyncSkipped), sOff, nOff, sHeaders)
	+ TcSyncSection (TcMsg ("msgTcSyncNoAction", msgTcSyncNoAction), sUneq, nUneq, sHeaders)
	+ TcSyncSection (TcMsg ("msgTcSyncEqualFiles", msgTcSyncEqualFiles), sEq, nEq, sHeaders)
TcShowReview (GetWindowName (hForm), sBody)
return true
EndFunction

Script TcVirtualReview ()
; Alt+Shift+V: the review of the TC window in focus; elsewhere the key goes to TC.
var handle hDlg
let hDlg = GetRealWindow (GetFocus ())
if GetWindowClass (hDlg) == wcTcMultiRename then
	if !TcMrtReview (hDlg) then
		SayMessage (OT_ERROR, TcMsg ("msgTcNotAvailable", msgTcNotAvailable))
	endIf
	return
endIf
let hDlg = GetTopLevelWindow (GetFocus ())
if GetWindowClass (hDlg) == wcTcCompare then
	if !TcCmpReview (hDlg) then
		SayMessage (OT_ERROR, TcMsg ("msgTcNotAvailable", msgTcNotAvailable))
	endIf
	return
endIf
if GetWindowClass (hDlg) == wcTcSync then
	if !TcSyncReview (hDlg) then
		SayMessage (OT_ERROR, TcMsg ("msgTcNotAvailable", msgTcNotAvailable))
	endIf
	return
endIf
TypeCurrentScriptKey ()
EndScript
