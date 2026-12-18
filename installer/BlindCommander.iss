; Inno Setup script for Blind Commander by Nemoviz: JAWS scripts and NVDA add-on for
; Total Commander. Derived from Skladiste\installer\predlozak.iss.
;
;   powershell -NoProfile -ExecutionPolicy Bypass -File tools\build.ps1     (refreshes ulaz\)
;   "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" installer\BlindCommander.iss
;
; The steps and the reasons are in Skladiste\protokoli\instalacija.md and in CLAUDE.md.
; Nothing here needs administrator rights: the scripts go to the user's JAWS settings and
; the NVDA add-on is handed to NVDA.

#define AppName      "Blind Commander"
#define AppVersion   "1.0.0"
#define AppVersionNo "1.0.0.0"
; The channel: "" for the official build, " Beta" for betas. Never a number here.
#define AppChannel   ""
#define AppInstall   AppName + AppChannel
#define AppPublisher "Nemoguća vizija"
#define AppUrl       "https://nemoviz.org"
; A NEW GUID FOR EVERY PROGRAM, without braces (created 2026-12-18, never change).
#define AppGuid      "73F2CE3E-94F9-4781-A350-EAB5A8248BB9"
#define SourceDir    "..\ulaz"
#define OutputName   "BlindCommander-Setup"
#define LicensePath  "..\ulaz\licence.txt"

#if Pos("PROMIJENI", AppName + AppUrl + AppGuid + SourceDir + OutputName + LicensePath) > 0
  #error Fill in every PROMIJENI value at the top of the script.
#endif

[Setup]
AppId={{{#AppGuid}}
AppName={#AppInstall}
AppVersion={#AppVersion}
AppVerName={#AppInstall}
AppPublisher={#AppPublisher}
AppPublisherURL={#AppUrl}
AppSupportURL={#AppUrl}
AppUpdatesURL={#AppUrl}
VersionInfoVersion={#AppVersionNo}
VersionInfoProductName={#AppInstall}
; Per-user: the install folder holds only the packages, the uninstaller and the list of
; folders the scripts went to. The user does not choose it.
PrivilegesRequired=lowest
DefaultDirName={autopf}\{#AppInstall}
DisableDirPage=yes
DisableProgramGroupPage=yes
LicenseFile={#LicensePath}
OutputDir=izlaz
OutputBaseFilename={#OutputName}
UninstallDisplayName={#AppInstall}
Compression=lzma2/max
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
WizardStyle=modern
CloseApplications=no
RestartApplications=no
ShowLanguageDialog=auto

[Languages]
; Croatian and both Serbian scripts are the author's reviewed copies, kept in jezici.
; The other languages are added when the texts are translated (lokalizacija.md). Keep
; [CustomMessages] in step: a message missing for a language stops the compile.
Name: "english";    MessagesFile: "compiler:Default.isl"
Name: "croatian";   MessagesFile: "jezici\Croatian.isl"
Name: "serbian";    MessagesFile: "jezici\SerbianLatin.isl"
Name: "serbiancyr"; MessagesFile: "jezici\SerbianCyrillic.isl"
Name: "czech";      MessagesFile: "compiler:Languages\Czech.isl"
Name: "danish";     MessagesFile: "compiler:Languages\Danish.isl"
Name: "german";     MessagesFile: "compiler:Languages\German.isl"
Name: "spanish";    MessagesFile: "compiler:Languages\Spanish.isl"
Name: "french";     MessagesFile: "compiler:Languages\French.isl"
Name: "italian";    MessagesFile: "compiler:Languages\Italian.isl"
Name: "hungarian";  MessagesFile: "compiler:Languages\Hungarian.isl"
Name: "dutch";      MessagesFile: "compiler:Languages\Dutch.isl"
Name: "norwegian";  MessagesFile: "compiler:Languages\Norwegian.isl"
Name: "polish";     MessagesFile: "compiler:Languages\Polish.isl"
Name: "slovak";     MessagesFile: "compiler:Languages\Slovak.isl"
Name: "slovenian";  MessagesFile: "compiler:Languages\Slovenian.isl"
Name: "swedish";    MessagesFile: "compiler:Languages\Swedish.isl"
Name: "russian";    MessagesFile: "compiler:Languages\Russian.isl"
Name: "ukrainian";  MessagesFile: "compiler:Languages\Ukrainian.isl"
Name: "korean";     MessagesFile: "compiler:Languages\Korean.isl"

[CustomMessages]
english.GroupTasks=What to install
croatian.GroupTasks=Što instalirati
serbian.GroupTasks=Šta instalirati
serbiancyr.GroupTasks=Шта инсталирати

english.TaskJaws=JAWS scripts for Total Commander
croatian.TaskJaws=JAWS skripte za Total Commander
serbian.TaskJaws=JAWS skripte za Total Commander
serbiancyr.TaskJaws=JAWS скрипте за Total Commander

english.TaskNvda=NVDA add-on for Total Commander
croatian.TaskNvda=NVDA dodatak za Total Commander
serbian.TaskNvda=NVDA dodatak za Total Commander
serbiancyr.TaskNvda=NVDA додатак за Total Commander

english.NoJaws= (JAWS 2025 or newer not found)
croatian.NoJaws= (JAWS 2025 ili noviji nije pronađen)
serbian.NoJaws= (JAWS 2025 ili noviji nije pronađen)
serbiancyr.NoJaws= (JAWS 2025 или новији није пронађен)

english.NoNvda= (installed NVDA not found)
croatian.NoNvda= (instalirani NVDA nije pronađen)
serbian.NoNvda= (instalirani NVDA nije pronađen)
serbiancyr.NoNvda= (инсталирани NVDA није пронађен)

english.LangTitle=Language of the script messages
croatian.LangTitle=Jezik poruka skripti
serbian.LangTitle=Jezik poruka skripti
serbiancyr.LangTitle=Језик порука скрипти

english.LangSub=Choose the language in which the JAWS scripts speak their own messages. You can change it later in Quick Settings (JAWS key+V).
croatian.LangSub=Odaberite jezik na kojem će JAWS skripte izgovarati vlastite poruke. Poslije ga možete promijeniti u Quick Settings (JAWS tipka+V).
serbian.LangSub=Izaberite jezik na kojem će JAWS skripte izgovarati sopstvene poruke. Kasnije ga možete promeniti u Quick Settings (JAWS taster+V).
serbiancyr.LangSub=Изаберите језик на којем ће JAWS скрипте изговарати сопствене поруке. Касније га можете променити у Quick Settings (JAWS тастер+V).

english.LangPrompt=Message language:
croatian.LangPrompt=Jezik poruka:
serbian.LangPrompt=Jezik poruka:
serbiancyr.LangPrompt=Језик порука:

english.InfoTitle=JAWS: what will change
croatian.InfoTitle=JAWS: što će se promijeniti
serbian.InfoTitle=JAWS: šta će se promeniti
serbiancyr.InfoTitle=JAWS: шта ће се променити

english.InfoSub=Please read this before continuing.
croatian.InfoSub=Pročitajte ovo prije nastavka.
serbian.InfoSub=Pročitajte ovo pre nastavka.
serbiancyr.InfoSub=Прочитајте ово пре наставка.

english.InfoLabel=The scripts will be copied to these JAWS settings folders and compiled:
croatian.InfoLabel=Skripte će se kopirati u ove mape JAWS-ovih postavki i prevesti:
serbian.InfoLabel=Skripte će se kopirati u ove fascikle JAWS podešavanja i prevesti:
serbiancyr.InfoLabel=Скрипте ће се копирати у ове фасцикле JAWS подешавања и превести:

english.InfoItem=JAWS %1, language folder %2
croatian.InfoItem=JAWS %1, mapa jezika %2
serbian.InfoItem=JAWS %1, fascikla jezika %2
serbiancyr.InfoItem=JAWS %1, фасцикла језика %2

english.InfoBackup=Before anything is copied, every existing TOTALCMD64.* file in these folders is saved beside the original as NAME.extension.date.bak, for example TOTALCMD64.jss.20261218.bak. Your own settings in TOTALCMD64.jcf are kept: only our lines are set there. Afterwards JAWS must be restarted, because of the key map (.jkm).
croatian.InfoBackup=Prije kopiranja svaka postojeća datoteka TOTALCMD64.* u tim mapama sprema se uz izvornik kao IME.nastavak.datum.bak, na primjer TOTALCMD64.jss.20261218.bak. Vaše postavke u TOTALCMD64.jcf ostaju: tamo se upisuju samo naši retci. Poslije treba ponovno pokrenuti JAWS zbog mape tipki (.jkm).
serbian.InfoBackup=Pre kopiranja svaka postojeća datoteka TOTALCMD64.* u tim fasciklama čuva se uz original kao IME.nastavak.datum.bak, na primer TOTALCMD64.jss.20261218.bak. Vaša podešavanja u TOTALCMD64.jcf ostaju: tamo se upisuju samo naši redovi. Posle treba ponovo pokrenuti JAWS zbog mape tastera (.jkm).
serbiancyr.InfoBackup=Пре копирања свака постојећа датотека TOTALCMD64.* у тим фасциклама чува се уз оригинал као ИМЕ.наставак.датум.bak, на пример TOTALCMD64.jss.20261218.bak. Ваша подешавања у TOTALCMD64.jcf остају: тамо се уписују само наши редови. После треба поново покренути JAWS због мапе тастера (.jkm).

english.CompileFail=The scripts were copied to the JAWS %1 folder %2, but compiling them failed. JAWS will compile them itself when Total Commander is first used, or you can run the installer again.
croatian.CompileFail=Skripte su kopirane u mapu %2 za JAWS %1, ali prevođenje nije uspjelo. JAWS će ih sam prevesti pri prvom korištenju Total Commandera, ili ponovno pokrenite installer.
serbian.CompileFail=Skripte su kopirane u fasciklu %2 za JAWS %1, ali prevođenje nije uspelo. JAWS će ih sam prevesti pri prvom korišćenju Total Commandera, ili ponovo pokrenite instalaciju.
serbiancyr.CompileFail=Скрипте су копиране у фасциклу %2 за JAWS %1, али превођење није успело. JAWS ће их сам превести при првом коришћењу Total Commandera, или поново покрените инсталацију.

english.FinishJaws=Restart JAWS so that the new key map takes effect.
croatian.FinishJaws=Ponovno pokrenite JAWS da bi se učitala nova mapa tipki.
serbian.FinishJaws=Ponovo pokrenite JAWS da bi se učitala nova mapa tastera.
serbiancyr.FinishJaws=Поново покрените JAWS да би се учитала нова мапа тастера.

english.FinishNvda=NVDA will ask you to confirm the installation of the add-on and to restart NVDA.
croatian.FinishNvda=NVDA će tražiti potvrdu instalacije dodatka i ponovno pokretanje NVDA.
serbian.FinishNvda=NVDA će tražiti potvrdu instalacije dodatka i ponovno pokretanje NVDA.
serbiancyr.FinishNvda=NVDA ће тражити потврду инсталације додатка и поновно покретање NVDA.

english.UninstallDone=The scripts were removed from the JAWS folders. The backups (.bak) and your settings were kept. The NVDA add-on is removed in NVDA, in the add-on manager.
croatian.UninstallDone=Skripte su uklonjene iz JAWS-ovih mapa. Sigurnosne kopije (.bak) i vaše postavke ostale su. NVDA dodatak uklanja se u NVDA-u, u upravitelju dodataka.
serbian.UninstallDone=Skripte su uklonjene iz JAWS fascikli. Rezervne kopije (.bak) i vaša podešavanja su ostala. NVDA dodatak se uklanja u NVDA, u upravniku dodataka.
serbiancyr.UninstallDone=Скрипте су уклоњене из JAWS фасцикли. Резервне копије (.bak) и ваша подешавања су остала. NVDA додатак се уклања у NVDA, у управнику додатака.

#include "poruke.iss"
#include "poruke-tc.iss"

[Tasks]
; No '&' in the descriptions: JAWS reads it.
Name: "jaws"; Description: "{cm:TaskJaws}"; GroupDescription: "{cm:GroupTasks}"
Name: "nvda"; Description: "{cm:TaskNvda}"; GroupDescription: "{cm:GroupTasks}"
; Off by default: it changes the user's Total Commander settings, so the user asks for it.
Name: "tcsettings"; Description: "{cm:TaskTc}"; GroupDescription: "{cm:GroupTasks}"; Flags: unchecked

[InstallDelete]
; The packages are replaced as a whole, so nothing of an older version stays behind.
Type: filesandordirs; Name: "{app}\jaws"
Type: filesandordirs; Name: "{app}\nvda"

[Files]
; TOTALCMD64.jcf is the user's: it is never copied, only our lines are written into it (see [Code]).
Source: "{#SourceDir}\jaws\*"; DestDir: "{app}\jaws"; Excludes: "TOTALCMD64.jcf"; \
    Tasks: jaws; Flags: ignoreversion
Source: "{#SourceDir}\nvda\*"; DestDir: "{app}\nvda"; Tasks: nvda; Flags: ignoreversion
; The updater is always installed: it keeps the whole package current.
Source: "{#SourceDir}\updater\*"; DestDir: "{app}\updater"; Flags: ignoreversion

[UninstallDelete]
Type: files; Name: "{app}\instalirano.txt"

; Nothing of the user's is deleted on uninstall; the scripts are removed in [Code].

[Code]
const
  // Same order as tcLanguages in TOTALCMD64.jsh and the list in TOTALCMD64.qs
  LangCount = 21;
  FirstJawsYear = 2025;

var
  // Entries "version|language folder", for example "2025|enu"
  JawsTargets: TStringList;
  NvdaFound: Boolean;
  LangPage: TWizardPage;
  LangCombo: TNewComboBox;
  InfoPage: TOutputMsgMemoWizardPage;
  // Recommended Total Commander settings
  TcPage: TInputFileWizardPage;
  TcChangesPage: TOutputMsgMemoWizardPage;
  TcIni: String;
  TcRows: TStringList;
  PostPage: TOutputMsgMemoWizardPage;

function ExpandEnvironmentStrings(Src: String; Dst: String; Size: DWORD): DWORD;
  external 'ExpandEnvironmentStringsW@kernel32.dll stdcall';

function UserJawsBase: String;
begin
  Result := ExpandConstant('{userappdata}') + '\Freedom Scientific\JAWS';
end;

function ProgramJawsBase: String;
begin
  Result := ExpandConstant('{commonpf64}') + '\Freedom Scientific\JAWS';
end;

function SettingsDir(const Version, Lang: String): String;
begin
  Result := UserJawsBase + '\' + Version + '\Settings\' + Lang;
end;

function TargetVersion(const Entry: String): String;
begin
  Result := Copy(Entry, 1, Pos('|', Entry) - 1);
end;

function TargetLang(const Entry: String): String;
begin
  Result := Copy(Entry, Pos('|', Entry) + 1, Length(Entry));
end;

procedure ListDirs(const Base: String; List: TStringList);
var
  FR: TFindRec;
begin
  if FindFirst(Base + '\*', FR) then
  try
    repeat
      if ((FR.Attributes and FILE_ATTRIBUTE_DIRECTORY) <> 0) and (FR.Name <> '.') and (FR.Name <> '..') then
        List.Add(FR.Name);
    until not FindNext(FR);
  finally
    FindClose(FR);
  end;
end;

// JAWS 2025 or newer that has its script compiler. For each version, every language
// folder JAWS has and the user already uses, plus enu (JAWS without a localization,
// such as Croatian, reads its scripts from enu).
procedure ScanJaws;
var
  Versions, Langs: TStringList;
  I, J: Integer;
  Ver: String;
begin
  JawsTargets := TStringList.Create;
  Versions := TStringList.Create;
  Langs := TStringList.Create;
  try
    ListDirs(UserJawsBase, Versions);
    for I := 0 to Versions.Count - 1 do
    begin
      Ver := Versions[I];
      if (StrToIntDef(Ver, 0) >= FirstJawsYear) and FileExists(ProgramJawsBase + '\' + Ver + '\scompile.exe') then
      begin
        Langs.Clear;
        ListDirs(ExpandConstant('{commonappdata}') + '\Freedom Scientific\JAWS\' + Ver + '\Scripts', Langs);
        for J := 0 to Langs.Count - 1 do
          if (CompareText(Langs[J], 'enu') = 0) or DirExists(SettingsDir(Ver, Langs[J])) then
            JawsTargets.Add(Ver + '|' + Langs[J]);
      end;
    end;
  finally
    Langs.Free;
    Versions.Free;
  end;
end;

function DetectNvda: Boolean;
begin
  Result := FileExists(ExpandConstant('{commonpf64}') + '\NVDA\nvda.exe')
    or FileExists(ExpandConstant('{commonpf32}') + '\NVDA\nvda.exe')
    or RegKeyExists(HKLM, 'SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\NVDA');
end;

// Position in the language list for the Windows display language.
function WindowsLangIndex: Integer;
var
  Id: Integer;
begin
  Id := GetUILanguage;
  if Id = $041A then
    Result := 6   // hr
  else
    case Id and $3FF of
      $09: Result := 0;   // en
      $05: Result := 1;   // cs
      $06: Result := 2;   // da
      $07: Result := 3;   // de
      $0A: Result := 4;   // es
      $0C: Result := 5;   // fr
      $10: Result := 7;   // it
      $0E: Result := 8;   // hu
      $13: Result := 9;   // nl
      $14: Result := 10;  // nb
      $15: Result := 11;  // pl
      $18: Result := 12;  // ro
      $1B: Result := 13;  // sk
      $24: Result := 14;  // sl
      $1A: Result := 15;  // sr (the other Serbian and Bosnian variants)
      $1D: Result := 16;  // sv
      $19: Result := 17;  // ru
      $22: Result := 18;  // uk
      $12: Result := 19;  // ko
      $04: Result := 20;  // zh
    else
      Result := 0;
    end;
end;

// What the user already has in TOTALCMD64.jcf wins; otherwise the Windows language.
function DefaultLangIndex: Integer;
var
  I: Integer;
  Jcf: String;
begin
  Result := WindowsLangIndex;
  for I := 0 to JawsTargets.Count - 1 do
  begin
    Jcf := SettingsDir(TargetVersion(JawsTargets[I]), TargetLang(JawsTargets[I])) + '\TOTALCMD64.jcf';
    if FileExists(Jcf) then
    begin
      Result := GetIniInt('NonJCFOptions', 'TcLanguage', Result, 0, LangCount - 1, Jcf);
      Exit;
    end;
  end;
end;

function MarkerFile: String;
begin
  Result := ExpandConstant('{app}\instalirano.txt');
end;

function JawsSelected: Boolean;
begin
  Result := WizardIsTaskSelected('jaws') and (JawsTargets.Count > 0);
end;

// ---- Recommended Total Commander settings ---------------------------------------------

function ExpandEnv(const S: String): String;
var
  Buf: String;
  N: DWORD;
begin
  SetLength(Buf, 1024);
  N := ExpandEnvironmentStrings(S, Buf, 1024);
  if (N > 0) and (N <= 1024) then
  begin
    SetLength(Buf, N - 1);
    Result := Buf;
  end
  else
    Result := S;
end;

// The settings file the installed Total Commander uses (wincmd.ini), from the registry.
function LocateTcIni: String;
var
  P: String;
begin
  Result := '';
  P := '';
  if not RegQueryStringValue(HKCU, 'Software\Ghisler\Total Commander', 'IniFileName', P) then
    RegQueryStringValue(HKLM, 'Software\Ghisler\Total Commander', 'IniFileName', P);
  if P <> '' then
  begin
    P := ExpandEnv(P);
    if FileExists(P) then
      Result := P;
  end;
end;

// Row format: section|key|value|message id of the description
procedure FillTcRows;
begin
  TcRows := TStringList.Create;
  TcRows.Add('Layout|ButtonBar|0|DescButtonBar');
  TcRows.Add('Layout|ButtonBarVertical|0|DescButtonBarVertical');
  TcRows.Add('Layout|DriveBar1|0|DescDriveBar1');
  TcRows.Add('Layout|DriveBar2|0|DescDriveBar2');
  TcRows.Add('Layout|CmdLine|0|DescCmdLine');
  TcRows.Add('Layout|KeyButtons|0|DescKeyButtons');
  TcRows.Add('Layout|HistoryHotlistButtons|0|DescHistoryHotlistButtons');
  TcRows.Add('Layout|BreadCrumbBar|0|DescBreadCrumbBar');
  TcRows.Add('Configuration|DarkMode|2|DescDarkMode');
  TcRows.Add('Configuration|AutoUpdateCheck|0|DescAutoUpdateCheck');
  TcRows.Add('Configuration|Showicons|0|DescShowicons');
  TcRows.Add('Configuration|DirBrackets|0|DescDirBrackets');
  TcRows.Add('Configuration|RenameSelOnlyName|1|DescRenameSelOnlyName');
  TcRows.Add('Configuration|AltSearch|3|DescAltSearch');
  TcRows.Add('Configuration|ShowHiddenSystem|0|DescShowHiddenSystem');
end;

function RowPart(const Row: String; Index: Integer): String;
var
  I, Start, N: Integer;
  AtEnd: Boolean;
begin
  Result := '';
  Start := 1;
  N := 0;
  for I := 1 to Length(Row) + 1 do
  begin
    AtEnd := I > Length(Row);
    if not AtEnd then
      AtEnd := Row[I] = '|';
    if AtEnd then
    begin
      if N = Index then
      begin
        Result := Copy(Row, Start, I - Start);
        Exit;
      end;
      N := N + 1;
      Start := I + 1;
    end;
  end;
end;

// Total Commander writes its settings file when it exits, so it must be closed first.
function TcRunning: Boolean;
begin
  Result := FindWindowByClassName('TTOTAL_CMD') <> 0;
end;

function TcBackupName: String;
begin
  Result := TcIni + '.' + GetDateTimeString('yyyymmdd', #0, #0) + '.bak';
end;

function TcRowChanges(const Row: String): Boolean;
begin
  Result := Trim(GetIniString(RowPart(Row, 0), RowPart(Row, 1), '', TcIni)) <> RowPart(Row, 2);
end;

procedure FillTcChanges;
var
  I, Count: Integer;
  Text, Old: String;
begin
  Text := FmtMessage(CustomMessage('TcChgHead'), [TcIni, ExtractFileName(TcBackupName)]) + #13#10#13#10;
  Count := 0;
  for I := 0 to TcRows.Count - 1 do
    if TcRowChanges(TcRows[I]) then
    begin
      Old := Trim(GetIniString(RowPart(TcRows[I], 0), RowPart(TcRows[I], 1), '', TcIni));
      if Old = '' then
        Old := CustomMessage('TcNotSet');
      Text := Text + FmtMessage(CustomMessage('TcChgLine'), [CustomMessage(RowPart(TcRows[I], 3)),
        RowPart(TcRows[I], 0), RowPart(TcRows[I], 1), Old, RowPart(TcRows[I], 2)]) + #13#10;
      Count := Count + 1;
    end;
  if Count = 0 then
    Text := CustomMessage('TcChgNone');
  TcChangesPage.RichEditViewer.Lines.Text := Text;
end;

// A copy of the file first, then only the keys that differ; the rest of the file is untouched.
procedure ApplyTcSettings;
var
  I: Integer;
begin
  CopyFile(TcIni, TcBackupName, True);
  for I := 0 to TcRows.Count - 1 do
    if TcRowChanges(TcRows[I]) then
      SetIniString(RowPart(TcRows[I], 0), RowPart(TcRows[I], 1), RowPart(TcRows[I], 2), TcIni);
end;

function TcSelected: Boolean;
begin
  Result := WizardIsTaskSelected('tcsettings') and not WizardSilent;
end;

procedure InitializeWizard;
var
  Prompt: TNewStaticText;
begin
  FillTcRows;
  TcIni := LocateTcIni;
  ScanJaws;
  NvdaFound := DetectNvda;

  LangPage := CreateCustomPage(wpSelectTasks, CustomMessage('LangTitle'), CustomMessage('LangSub'));
  Prompt := TNewStaticText.Create(LangPage);
  Prompt.Parent := LangPage.Surface;
  Prompt.Caption := CustomMessage('LangPrompt');
  Prompt.Left := 0;
  Prompt.Top := 0;
  LangCombo := TNewComboBox.Create(LangPage);
  LangCombo.Parent := LangPage.Surface;
  LangCombo.Style := csDropDownList;
  LangCombo.Left := 0;
  LangCombo.Top := Prompt.Top + Prompt.Height + ScaleY(6);
  LangCombo.Width := LangPage.SurfaceWidth div 2;
  // Names as the languages call themselves, in the order of the scripts' language list
  LangCombo.Items.Add('English');
  LangCombo.Items.Add('Čeština');
  LangCombo.Items.Add('Dansk');
  LangCombo.Items.Add('Deutsch');
  LangCombo.Items.Add('Español');
  LangCombo.Items.Add('Français');
  LangCombo.Items.Add('Hrvatski');
  LangCombo.Items.Add('Italiano');
  LangCombo.Items.Add('Magyar');
  LangCombo.Items.Add('Nederlands');
  LangCombo.Items.Add('Norsk bokmål');
  LangCombo.Items.Add('Polski');
  LangCombo.Items.Add('Română');
  LangCombo.Items.Add('Slovenčina');
  LangCombo.Items.Add('Slovenščina');
  LangCombo.Items.Add('Srpski');
  LangCombo.Items.Add('Svenska');
  LangCombo.Items.Add('Русский');
  LangCombo.Items.Add('Українська');
  LangCombo.Items.Add('한국어');
  LangCombo.Items.Add('中文');
  LangCombo.ItemIndex := DefaultLangIndex;
  Prompt.FocusControl := LangCombo;

  InfoPage := CreateOutputMsgMemoPage(LangPage.ID, CustomMessage('InfoTitle'), CustomMessage('InfoSub'),
    CustomMessage('InfoLabel'), '');

  // Where the settings file is, when the registry does not say (a portable Total Commander)
  TcPage := CreateInputFilePage(InfoPage.ID, CustomMessage('TcLocTitle'), CustomMessage('TcLocTitle'),
    CustomMessage('TcLocSub'));
  TcPage.Add(CustomMessage('TcLocPrompt'), CustomMessage('TcLocFilter'), '.ini');
  TcPage.Values[0] := TcIni;
  TcChangesPage := CreateOutputMsgMemoPage(TcPage.ID, CustomMessage('TaskTc'), CustomMessage('TcChgSub'), '', '');

  // After the install, before the Finished page
  PostPage := CreateOutputMsgMemoPage(wpInstalling, CustomMessage('PostTitle'), CustomMessage('PostSub'), '', '');
end;

// What the user still has to do after the install: a page of its own after the install,
// because the text on the Finished page can be cut off and is not read as a page.
function PostText: String;
begin
  Result := '';
  if JawsSelected then
    Result := CustomMessage('FinishJaws');
  if WizardIsTaskSelected('nvda') and NvdaFound then
  begin
    if Result <> '' then
      Result := Result + #13#10#13#10;
    Result := Result + CustomMessage('FinishNvda');
  end;
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := False;
  if (PageID = LangPage.ID) or (PageID = InfoPage.ID) then
    Result := not JawsSelected;
  // The location page only when the registry did not give a file
  if PageID = TcPage.ID then
    Result := not TcSelected or (LocateTcIni <> '');
  if PageID = TcChangesPage.ID then
    Result := not TcSelected;
  if PageID = PostPage.ID then
    Result := PostText = '';
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = TcPage.ID then
  begin
    if not FileExists(TcPage.Values[0]) then
    begin
      MsgBox(CustomMessage('TcLocMissing'), mbError, MB_OK);
      Result := False;
    end
    else
      TcIni := TcPage.Values[0];
  end;
  if (CurPageID = TcChangesPage.ID) or (CurPageID = wpReady) then
    if TcSelected and TcRunning then
    begin
      MsgBox(CustomMessage('TcClose'), mbInformation, MB_OK);
      Result := False;
    end;
end;

procedure SetTaskState(const CaptionKey, MissingKey: String; Found: Boolean);
var
  I: Integer;
begin
  for I := 0 to WizardForm.TasksList.Items.Count - 1 do
    if WizardForm.TasksList.ItemCaption[I] = CustomMessage(CaptionKey) then
    begin
      if not Found then
      begin
        WizardForm.TasksList.Checked[I] := False;
        WizardForm.TasksList.ItemEnabled[I] := False;
        WizardForm.TasksList.ItemCaption[I] := CustomMessage(CaptionKey) + CustomMessage(MissingKey);
      end;
      Exit;
    end;
end;

procedure FillInfoPage;
var
  I: Integer;
  Text: String;
begin
  Text := '';
  for I := 0 to JawsTargets.Count - 1 do
    Text := Text + FmtMessage(CustomMessage('InfoItem'), [TargetVersion(JawsTargets[I]), TargetLang(JawsTargets[I])]) + #13#10;
  Text := Text + #13#10 + CustomMessage('InfoBackup');
  InfoPage.RichEditViewer.Lines.Text := Text;
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  if CurPageID = wpSelectTasks then
  begin
    SetTaskState('TaskJaws', 'NoJaws', JawsTargets.Count > 0);
    SetTaskState('TaskNvda', 'NoNvda', NvdaFound);
  end;
  if CurPageID = InfoPage.ID then
    FillInfoPage;
  if CurPageID = TcChangesPage.ID then
    FillTcChanges;
  if CurPageID = PostPage.ID then
    PostPage.RichEditViewer.Lines.Text := PostText;
end;

// ---- Installing the JAWS scripts ----------------------------------------------------

// Saves every existing TOTALCMD64.* file as NAME.date.bak; a backup already made today is kept.
procedure BackupPattern(const Dir, Pattern, Stamp: String);
var
  FR: TFindRec;
begin
  if FindFirst(Dir + '\' + Pattern, FR) then
  try
    repeat
      if ((FR.Attributes and FILE_ATTRIBUTE_DIRECTORY) = 0) and (CompareText(ExtractFileExt(FR.Name), '.bak') <> 0) then
        CopyFile(Dir + '\' + FR.Name, Dir + '\' + FR.Name + '.' + Stamp + '.bak', True);
    until not FindNext(FR);
  finally
    FindClose(FR);
  end;
end;

procedure CopyFiles(const Source, Dest: String);
var
  FR: TFindRec;
begin
  if FindFirst(Source + '\*', FR) then
  try
    repeat
      if (FR.Attributes and FILE_ATTRIBUTE_DIRECTORY) = 0 then
        CopyFile(Source + '\' + FR.Name, Dest + '\' + FR.Name, False);
    until not FindNext(FR);
  finally
    FindClose(FR);
  end;
end;

procedure InstallJaws;
var
  I, Code: Integer;
  Entry, Ver, Lang, Dest, Jcf, Stamp: String;
  Previous, Done: TStringList;
begin
  Stamp := GetDateTimeString('yyyymmdd', #0, #0);
  Previous := TStringList.Create;
  Done := TStringList.Create;
  try
    if FileExists(MarkerFile) then
      Previous.LoadFromFile(MarkerFile);
    for I := 0 to JawsTargets.Count - 1 do
    begin
      Entry := JawsTargets[I];
      Ver := TargetVersion(Entry);
      Lang := TargetLang(Entry);
      Dest := SettingsDir(Ver, Lang);
      ForceDirectories(Dest);
      // Our own files from an earlier run need no backup; the first run kept the user's.
      if Previous.IndexOf(Entry) < 0 then
      begin
        BackupPattern(Dest, 'TOTALCMD64.*', Stamp);
        BackupPattern(Dest, 'TOTALCMD64_*', Stamp);
      end;
      CopyFiles(ExpandConstant('{app}\jaws'), Dest);

      // Only our lines in the user's .jcf
      Jcf := Dest + '\TOTALCMD64.jcf';
      SetIniString('Options', 'IndicateSelected', '0', Jcf);
      SetIniString('Options', 'JAWSInsertKey', '3', Jcf);
      SetIniString('NonJCFOptions', 'TcLanguage', IntToStr(LangCombo.ItemIndex), Jcf);

      if not Exec(ProgramJawsBase + '\' + Ver + '\scompile.exe', '"' + Dest + '\TOTALCMD64.jss"', Dest,
        SW_HIDE, ewWaitUntilTerminated, Code) or (Code <> 0) then
        if not WizardSilent then
          MsgBox(FmtMessage(CustomMessage('CompileFail'), [Ver, Dest]), mbError, MB_OK);
      Done.Add(Entry);
    end;
    Done.SaveToFile(MarkerFile);
  finally
    Done.Free;
    Previous.Free;
  end;
end;

// ---- Handing the add-on to NVDA -----------------------------------------------------

procedure HandOverToNvda;
var
  FR: TFindRec;
  Code: Integer;
begin
  if FindFirst(ExpandConstant('{app}\nvda\*.nvda-addon'), FR) then
  try
    ShellExec('open', ExpandConstant('{app}\nvda\') + FR.Name, '', '', SW_SHOWNORMAL, ewNoWait, Code);
  finally
    FindClose(FR);
  end;
end;

// ---- Updater: an hourly scheduled task and a run at logon, both as the user ----------

function UpdaterExe: String;
begin
  Result := ExpandConstant('{app}\updater\BlindCommanderUpdater.exe');
end;

procedure RegisterUpdater;
var
  Code: Integer;
begin
  Exec(ExpandConstant('{sys}\schtasks.exe'),
    '/Create /F /SC HOURLY /MO 1 /TN "Blind Commander update" /TR "\"' + UpdaterExe + '\""',
    '', SW_HIDE, ewWaitUntilTerminated, Code);
  RegWriteStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', 'BlindCommanderUpdater', '"' + UpdaterExe + '"');
end;

procedure UnregisterUpdater;
var
  Code: Integer;
begin
  Exec(ExpandConstant('{sys}\schtasks.exe'), '/Delete /F /TN "Blind Commander update"', '', SW_HIDE, ewWaitUntilTerminated, Code);
  RegDeleteValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', 'BlindCommanderUpdater');
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    RegisterUpdater;
    // Recommended settings only on a hand-made install, never on a silent update:
    // the user may have changed them since.
    if TcSelected and (TcIni <> '') and not TcRunning then
      ApplyTcSettings;
    if JawsSelected then
      InstallJaws;
    if WizardIsTaskSelected('nvda') and NvdaFound and not WizardSilent then
      HandOverToNvda;
  end;
end;

// ---- Uninstall: remove our scripts, keep backups and the user's settings -------------

procedure RemoveScripts(const Dest: String);
var
  FR: TFindRec;
begin
  if FindFirst(ExpandConstant('{app}\jaws\*'), FR) then
  try
    repeat
      if (FR.Attributes and FILE_ATTRIBUTE_DIRECTORY) = 0 then
        DeleteFile(Dest + '\' + FR.Name);
    until not FindNext(FR);
  finally
    FindClose(FR);
  end;
  DeleteFile(Dest + '\TOTALCMD64.jsb');
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  Entries: TStringList;
  I: Integer;
  Removed: Boolean;
begin
  if CurUninstallStep = usUninstall then
  begin
    UnregisterUpdater;
    Removed := False;
    Entries := TStringList.Create;
    try
      if FileExists(ExpandConstant('{app}\instalirano.txt')) then
      begin
        Entries.LoadFromFile(ExpandConstant('{app}\instalirano.txt'));
        for I := 0 to Entries.Count - 1 do
        begin
          RemoveScripts(ExpandConstant('{userappdata}') + '\Freedom Scientific\JAWS\' + TargetVersion(Entries[I])
            + '\Settings\' + TargetLang(Entries[I]));
          Removed := True;
        end;
      end;
    finally
      Entries.Free;
    end;
    if Removed and not UninstallSilent then
      MsgBox(CustomMessage('UninstallDone'), mbInformation, MB_OK);
  end;
end;
