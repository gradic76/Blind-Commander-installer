; Total Commander JAWS scripts: virtual review (Alt+Shift+V) of Compare by content
; (TFileCompForm), as in the NVDA add-on (author, 2026-11-29). TC decides what differs, with
; its options (case, spaces); the scripts only read what TC marks. Measured 2026-12-09: in
; JAWS's screen model the line number of a differing row is painted in TC's difference colour
; (red by default) on another background, the other rows in the ordinary colour. The model holds
; only the visible rows, so the left pane is scrolled page by page (the right one follows) and
; put back. Differences from the NVDA add-on: the row text is the pane's (a long line is cut at
; the pane's width; JAWS scripts cannot read the file), and the change within a row is the part
; between the words both lines share at the start and the end.
; Copyright (c) 2026 author. MIT License.

string function TcCmpRowNumber (string sRow)
; "12:text" -> "12"; empty when the row has no line number (an empty side, "0:" edited rows
; keep their 0).
var
	string sNum,
	int nPos
let sRow = StringTrimLeadingBlanks (sRow)
let nPos = StringContains (sRow, ":")
if nPos < 2 then
	return cscNull
endIf
let sNum = StringLeft (sRow, nPos - 1)
if IntToString (StringToInt (sNum)) != sNum then
	return cscNull
endIf
return sNum
EndFunction

int function TcCmpIsHexRow (string sRow)
; A row of TC's binary view: "040: 00 09 70 48 |..pHYs.." (hex bytes, then "|").
var string s
let s = TcCmpLineContent (sRow)
return StringContains (s, "|")
	&& SubString (s, 3, 1) == " "
	&& StringContains (tcHexDigits, StringUpper (SubString (s, 1, 1)))
	&& StringContains (tcHexDigits, StringUpper (SubString (s, 2, 1)))
EndFunction

string function TcCmpFirstRow (handle hPane)
; The first painted row of a pane (its number tells whether scrolling moved it).
var
	int nLeft,
	int nRight,
	int nTop,
	int nBottom
GetWindowRect (hPane, nLeft, nRight, nTop, nBottom)
return TcCmpRowNumber (TcCmpRowText (hPane, nTop + tcCmpRowHalf + 2))
EndFunction

int function TcCmpCollectPage (handle hLeft, handle hRight, string ByRef sRows, string ByRef sKeys,
	int ByRef nHex, int ByRef nAll)
; Adds the differing rows on the screen to sRows (records "left number<tab>left text<tab>right
; number<tab>right text", joined by line breaks), each pair once (sKeys). The rows are visited
; by their height on the screen (a row empty on one side, an inserted line, stopped a walk with
; the cursor; 2026-12-09); a row differs when the line number of either side is painted in
; another colour than the ordinary one, which is the most common colour of the left numbers.
; Returns the number of rows read.
var
	string sYs,
	string sLCol,
	string sRCol,
	string sOrdinary,
	string sL,
	string sR,
	string sKey,
	int nFirst,
	int nHeight,
	int nY,
	int nCount,
	int nBest,
	int nSame,
	int nL,
	int nR,
	int nT,
	int nB,
	int nRL,
	int nRR,
	int nRT,
	int nRB,
	int i,
	int j
GetWindowRect (hLeft, nL, nR, nT, nB)
GetWindowRect (hRight, nRL, nRR, nRT, nRB)
SaveCursor ()
InvisibleCursor ()
if !MoveToWindow (hLeft) then
	RestoreCursor ()
	return 0
endIf
let nFirst = GetCursorRow ()
NextLine ()
let nHeight = GetCursorRow () - nFirst
if nHeight <= 0 || nHeight > tcCmpRowHalf * 4 then
	let nHeight = tcCmpRowHalf * 2 + 4
endIf
let nY = nFirst
while nY < nB
&& nCount < tcCmpPageRows
	let nCount = nCount + 1
	let sYs = sYs + IntToString (nY) + tcLineDelim
	MoveTo (nL + tcCmpNumberX, nY)
	let sLCol = sLCol + IntToString (GetColorText ()) + tcLineDelim
	MoveTo (nRL + tcCmpNumberX, nY)
	let sRCol = sRCol + IntToString (GetColorText ()) + tcLineDelim
	let nY = nY + nHeight
endWhile
RestoreCursor ()
; the ordinary colour: the one most left numbers have
let i = 1
while i <= nCount
	let nSame = 0
	let j = 1
	while j <= nCount
		if StringSegment (sLCol, tcLineDelim, j) == StringSegment (sLCol, tcLineDelim, i) then
			let nSame = nSame + 1
		endIf
		let j = j + 1
	endWhile
	if nSame > nBest then
		let nBest = nSame
		let sOrdinary = StringSegment (sLCol, tcLineDelim, i)
	endIf
	let i = i + 1
endWhile
let i = 1
while i <= nCount
	let nY = StringToInt (StringSegment (sYs, tcLineDelim, i))
	let sL = StringTrimTrailingBlanks (TcCmpRowText (hLeft, nY))
	let sR = StringTrimTrailingBlanks (TcCmpRowText (hRight, nY))
	if sL || sR then
		let nAll = nAll + 1
		if TcCmpIsHexRow (sL) then
			let nHex = nHex + 1
		endIf
		if (TcCmpRowNumber (sL) && StringSegment (sLCol, tcLineDelim, i) != sOrdinary)
		|| (TcCmpRowNumber (sR) && StringSegment (sRCol, tcLineDelim, i) != sOrdinary) then
			let sKey = tcLineDelim + TcCmpRowNumber (sL) + "," + TcCmpRowNumber (sR) + tcLineDelim
			if !StringContains (sKeys, sKey) then
				let sKeys = sKeys + sKey
				let sRows = sRows + TcCmpRowNumber (sL) + tcColumnDelim + TcCmpLineContent (sL) + tcColumnDelim
					+ TcCmpRowNumber (sR) + tcColumnDelim + TcCmpLineContent (sR) + tcLineBreak
			endIf
		endIf
	endIf
	let i = i + 1
endWhile
return nCount
EndFunction

string function TcCmpWords (string sText, int nFirst, int nLast)
; Words nFirst to nLast of a text (single spaces), joined by spaces.
var
	string sOut,
	int i
let i = nFirst
while i <= nLast
	if sOut then
		let sOut = sOut + " "
	endIf
	let sOut = sOut + StringSegment (sText, " ", i)
	let i = i + 1
endWhile
return sOut
EndFunction

string function TcCmpChange (string sLeft, string sRight)
; What differs within a row TC marked (always said; author, 2026-11-29): the words between the
; words both lines share at the start and at the end.
var
	int nL,
	int nR,
	int nPre,
	int nSuf,
	string sOld,
	string sNew
let sLeft = TcSingleSpaces (sLeft)
let sRight = TcSingleSpaces (sRight)
if StringCompare (sLeft, sRight, true) == 0 then
	return FormatString (TcMsg ("msgTcCmpChanged", msgTcCmpChanged), TcMsg ("msgTcCmpSpacesOnly", msgTcCmpSpacesOnly))
endIf
let nL = StringSegmentCount (sLeft, " ")
let nR = StringSegmentCount (sRight, " ")
while nPre < nL && nPre < nR
&& StringCompare (StringSegment (sLeft, " ", nPre + 1), StringSegment (sRight, " ", nPre + 1), true) == 0
	let nPre = nPre + 1
endWhile
while nSuf < nL - nPre && nSuf < nR - nPre
&& StringCompare (StringSegment (sLeft, " ", nL - nSuf), StringSegment (sRight, " ", nR - nSuf), true) == 0
	let nSuf = nSuf + 1
endWhile
let sOld = TcCmpWords (sLeft, nPre + 1, nL - nSuf)
let sNew = TcCmpWords (sRight, nPre + 1, nR - nSuf)
if !sOld then
	return FormatString (TcMsg ("msgTcCmpChanged", msgTcCmpChanged), FormatString (TcMsg ("msgTcCmpOnlyRight", msgTcCmpOnlyRight), sNew))
elIf !sNew then
	return FormatString (TcMsg ("msgTcCmpChanged", msgTcCmpChanged), FormatString (TcMsg ("msgTcCmpOnlyLeft", msgTcCmpOnlyLeft), sOld))
endIf
return FormatString (TcMsg ("msgTcCmpChanged", msgTcCmpChanged), FormatString (TcMsg ("msgTcCmpChangeTo", msgTcCmpChangeTo), sOld, sNew))
EndFunction

string function TcCmpSide (string sLabel, string sNum, string sText)
; "Left 12: text"; an empty side "Left: blank"; a row changed in Editing mode (number 0, not
; saved yet) "Left, changed: text".
if !sNum
&& !StringTrimTrailingBlanks (sText) then
	return TcHtmlLine (sLabel + ": " + TcMsg ("msgTcBlank", msgTcBlank))
endIf
if sNum == "0" then
	return TcHtmlLine (FormatString (TcMsg ("msgTcCmpSideChanged", msgTcCmpSideChanged), sLabel) + ": " + sText)
endIf
if !StringTrimTrailingBlanks (sText) then
	let sText = TcMsg ("msgTcBlank", msgTcBlank)
endIf
return TcHtmlLine (sLabel + " " + sNum + ": " + sText)
EndFunction

string function TcCmpGroupHeading (int nGroup, string sFirst, string sLast)
; "Difference 2, line 45" or "lines 45 to 47"; nothing before the first group.
var string sWhere
if !nGroup then
	return cscNull
endIf
if sFirst == sLast then
	let sWhere = FormatString (TcMsg ("msgTcCmpLine", msgTcCmpLine), sFirst)
else
	let sWhere = FormatString (TcMsg ("msgTcCmpLines", msgTcCmpLines), sFirst, sLast)
endIf
return FormatString (tcHtmlSubheading, TcHtmlText (FormatString (TcMsg ("msgTcCmpDifference", msgTcCmpDifference), IntToString (nGroup), sWhere)))
EndFunction

int function TcCmpReview (handle hForm)
var
	handle hLeft,
	handle hRight,
	string sRows,
	string sKeys,
	string sRec,
	string sFirst,
	string sPrevFirst,
	string sStart,
	string sBody,
	string sLN,
	string sLT,
	string sRN,
	string sRT,
	string sPrevLN,
	string sPrevRN,
	string sGroup,
	string sFirstNum,
	string sLastNum,
	string sLeftLabel,
	string sRightLabel,
	int nHex,
	int nAll,
	int nPages,
	int bComplete,
	int nRecs,
	int nGroup,
	int i
let hLeft = TcCmpPane (hForm, false)
let hRight = TcCmpPane (hForm, true)
if !hLeft || !hRight then
	return false
endIf
; from the top, page by page, until the first row stays the same
let sStart = TcCmpFirstRow (hLeft)
SendMessage (hLeft, tcWmVScroll, tcSbTop, 0)
Delay (tcCmpScrollDelay, true)
RefreshWindow (hForm)
let bComplete = false
let nPages = 0
while nPages < tcCmpMaxPages
	TcCmpCollectPage (hLeft, hRight, sRows, sKeys, nHex, nAll)
	let nPages = nPages + 1
	if nHex * 2 > nAll then
		; binary files: TC shows bytes in hex, which tell a listener nothing
		let nPages = tcCmpMaxPages
		let bComplete = true
	else
		let sPrevFirst = TcCmpFirstRow (hLeft)
		SendMessage (hLeft, tcWmVScroll, tcSbPageDown, 0)
		Delay (tcCmpScrollDelay, true)
		RefreshWindow (hForm)
		let sFirst = TcCmpFirstRow (hLeft)
		if sFirst == sPrevFirst then
			let bComplete = true
			let nPages = tcCmpMaxPages
		endIf
	endIf
endWhile
; back where the panes were (by lines from the top; inserted rows may shift it slightly)
SendMessage (hLeft, tcWmVScroll, tcSbTop, 0)
let i = 1
while i < StringToInt (sStart)
	SendMessage (hLeft, tcWmVScroll, tcSbLineDown, 0)
	let i = i + 1
endWhile
SendMessage (hLeft, tcWmVScroll, tcSbEndScroll, 0)
RefreshWindow (hForm)
; the page
let sBody = FormatString (tcHtmlHeading, TcHtmlText (GetWindowName (hForm)))
	+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncLeftPath", msgTcSyncLeftPath), TcEditValue (TcCmpPathEdit (hForm, false))))
	+ TcHtmlLine (FormatString (TcMsg ("msgTcSyncRightPath", msgTcSyncRightPath), TcEditValue (TcCmpPathEdit (hForm, true))))
if TcCmpStatus (hForm) then
	let sBody = sBody + TcHtmlLine (TcCmpStatus (hForm))
endIf
let sBody = sBody + TcHtmlLine (TcMsg ("msgTcCmpTcMarks", msgTcCmpTcMarks))
if nHex * 2 > nAll then
	let sBody = sBody + TcHtmlLine (TcMsg ("msgTcCmpBinary", msgTcCmpBinary))
	TcShowReview (GetWindowName (hForm), sBody)
	return true
endIf
let sBody = sBody + TcHtmlLine (TcMsg ("msgTcCmpPaneText", msgTcCmpPaneText))
if !bComplete then
	let sBody = sBody + TcHtmlLine (TcMsg ("msgTcCmpBeginningOnly", msgTcCmpBeginningOnly))
endIf
let sLeftLabel = TcMsg ("msgTcCmpLeftSide", msgTcCmpLeftSide)
let sRightLabel = TcMsg ("msgTcCmpRightSide", msgTcCmpRightSide)
; consecutive rows (by the left or the right number) are one difference, as TC counts them
let nRecs = StringSegmentCount (sRows, tcLineBreak)
let i = 1
while i <= nRecs
	let sRec = StringSegment (sRows, tcLineBreak, i)
	if sRec then
		let sLN = StringSegment (sRec, tcColumnDelim, 1)
		let sLT = StringSegment (sRec, tcColumnDelim, 2)
		let sRN = StringSegment (sRec, tcColumnDelim, 3)
		let sRT = StringSegment (sRec, tcColumnDelim, 4)
		; the empty row TC shows after the last line is no difference
		if StringTrimTrailingBlanks (sLT) || StringTrimTrailingBlanks (sRT) then
			if !sGroup
			|| !((sLN && sPrevLN && StringToInt (sLN) == StringToInt (sPrevLN) + 1)
			|| (sRN && sPrevRN && StringToInt (sRN) == StringToInt (sPrevRN) + 1)) then
				let sBody = sBody + TcCmpGroupHeading (nGroup, sFirstNum, sLastNum) + sGroup
				let sGroup = cscNull
				let nGroup = nGroup + 1
				let sFirstNum = sLN
				if !sFirstNum then
					let sFirstNum = sRN
				endIf
			endIf
			let sLastNum = sLN
			if !sLastNum then
				let sLastNum = sRN
			endIf
			let sGroup = sGroup + TcCmpSide (sLeftLabel, sLN, sLT) + TcCmpSide (sRightLabel, sRN, sRT)
			if StringTrimTrailingBlanks (sLT)
			&& StringTrimTrailingBlanks (sRT)
			&& StringCompare (sLT, sRT, true) != 0 then
				let sGroup = sGroup + TcHtmlLine (TcCmpChange (sLT, sRT))
			endIf
			let sPrevLN = sLN
			let sPrevRN = sRN
		endIf
	endIf
	let i = i + 1
endWhile
let sBody = sBody + TcCmpGroupHeading (nGroup, sFirstNum, sLastNum) + sGroup
TcShowReview (GetWindowName (hForm), sBody)
return true
EndFunction

