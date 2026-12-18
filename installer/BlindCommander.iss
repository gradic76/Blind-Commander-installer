; Inno Setup template for Nemoviz programs. Derived from Nemoviz CC, Nemoviz HiFi Rack
; and Nemoviz Book Reader. Copy this file and the jezici folder into the project's
; installer folder, then replace every PROMIJENI value below.
;
;   "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" installer\<script>.iss
;
; The steps and the reasons are in Skladiste\protokoli\instalacija.md.

#define AppName      "PROMIJENI"
#define AppVersion   "0.1.0"
#define AppVersionNo "0.1.0.0"
; The channel: "" for the official build, " Beta" for betas. Never a number here:
; a number in an installed name is a number in a folder, and beta 2 would then
; install beside beta 1 instead of over it.
#define AppChannel   ""
#define AppInstall   AppName + AppChannel
#define AppPublisher "Nemoguća vizija"
#define AppUrl       "PROMIJENI"
#define AppExe       "PROMIJENI.exe"
; A NEW GUID FOR EVERY PROGRAM, without braces. Two programs sharing one uninstall each other.
#define AppGuid      "PROMIJENI"
#define SourceDir    "..\PROMIJENI"
#define OutputName   "PROMIJENI-Setup"
#define LicensePath  "..\PROMIJENI"
#define IconPath     "..\PROMIJENI.ico"

#if Pos("PROMIJENI", AppName + AppUrl + AppExe + AppGuid + SourceDir + OutputName + LicensePath + IconPath) > 0
  #error Fill in every PROMIJENI value at the top of the script.
#endif

[Setup]
AppId={{{#AppGuid}}
AppName={#AppInstall}
AppVersion={#AppVersion}
AppVerName={#AppInstall}
AppPublisher={#AppPublisher}
AppPublisherURL={#AppUrl}
AppSupportURL={#AppUrl}/issues
AppUpdatesURL={#AppUrl}/releases
VersionInfoVersion={#AppVersionNo}
VersionInfoProductName={#AppInstall}
; Program Files, where a Windows program belongs. The program must therefore write
; nothing beside its exe. The user may still choose a per-user install; Inno asks for
; elevation only when the folder needs it. If the installer runs something that needs
; administrator rights, replace this line with PrivilegesRequired=admin.
DefaultDirName={autopf}\{#AppInstall}
DefaultGroupName={#AppInstall}
DisableProgramGroupPage=yes
PrivilegesRequiredOverridesAllowed=dialog
LicenseFile={#LicensePath}
SetupIconFile={#IconPath}
OutputDir=izlaz
OutputBaseFilename={#OutputName}
UninstallDisplayIcon={app}\{#AppExe}
UninstallDisplayName={#AppInstall}
Compression=lzma2/max
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
ShowLanguageDialog=auto

[Languages]
; Croatian and both Serbian scripts are the author's reviewed copies, kept in jezici so
; the script compiles on any machine with Inno on it. Add or remove lines per project,
; and keep [CustomMessages] in step: a message for a missing language stops the compile.
Name: "english";    MessagesFile: "compiler:Default.isl"
Name: "croatian";   MessagesFile: "jezici\Croatian.isl"
Name: "serbian";    MessagesFile: "jezici\SerbianLatin.isl"
Name: "serbiancyr"; MessagesFile: "jezici\SerbianCyrillic.isl"
Name: "slovenian";  MessagesFile: "compiler:Languages\Slovenian.isl"
Name: "german";     MessagesFile: "compiler:Languages\German.isl"
Name: "italian";    MessagesFile: "compiler:Languages\Italian.isl"
Name: "spanish";    MessagesFile: "compiler:Languages\Spanish.isl"
Name: "french";     MessagesFile: "compiler:Languages\French.isl"
Name: "portuguese"; MessagesFile: "compiler:Languages\Portuguese.isl"
Name: "swedish";    MessagesFile: "compiler:Languages\Swedish.isl"
Name: "norwegian";  MessagesFile: "compiler:Languages\Norwegian.isl"
Name: "finnish";    MessagesFile: "compiler:Languages\Finnish.isl"
Name: "danish";     MessagesFile: "compiler:Languages\Danish.isl"
; Used by Book Reader; uncomment together with the matching messages below.
;Name: "esperanto";  MessagesFile: "jezici\Esperanto.isl"
;Name: "russian";    MessagesFile: "compiler:Languages\Russian.isl"

[CustomMessages]
; An accessibility fix, not a translation: Inno's CreateDesktopIcon carries an accelerator
; '&' that the task list draws as an underline but hands to the screen reader as a
; character, and the accelerator is never offered. The box is still reached with Tab.
english.CreateDesktopIcon=Create a desktop shortcut
croatian.CreateDesktopIcon=Stvori prečac na radnoj površini
serbian.CreateDesktopIcon=Stvori prečac na radnoj površini
serbiancyr.CreateDesktopIcon=Створи пречац на радној површини
slovenian.CreateDesktopIcon=Ustvari ikono na namizju
german.CreateDesktopIcon=Desktop-Symbol erstellen
italian.CreateDesktopIcon=Crea un'icona sul desktop
spanish.CreateDesktopIcon=Crear un acceso directo en el escritorio
french.CreateDesktopIcon=Créer une icône sur le Bureau
portuguese.CreateDesktopIcon=Criar atalho no Ambiente de Trabalho
swedish.CreateDesktopIcon=Skapa en genväg på skrivbordet
norwegian.CreateDesktopIcon=Lag ikon på skrivebordet
finnish.CreateDesktopIcon=Luo kuvake työpöydälle
danish.CreateDesktopIcon=Opret ikon på skrivebordet
;esperanto.CreateDesktopIcon=Krei Labortablan ikonon
;russian.CreateDesktopIcon=Создать значок на Рабочем столе

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
; Packaging by exclusion, with a tripwire. Each name below belongs to the user: it is
; checked against the build folder and also goes into Excludes, so one list does both.
; If such a file is in the build folder the compile stops rather than shipping it.
; Replace the examples with what this program really writes.
#define Guard(str N) \
    (FileExists(SourceDir + "\" + N) || DirExists(SourceDir + "\" + N)) \
      ? Error("This belongs to the user, not to the program, and it is in the build folder: " + N) \
      : N
#define UserOwned Guard("settings.ini") + "," + Guard("state.json")
Source: "{#SourceDir}\*"; DestDir: "{app}"; Excludes: "*.pdb,*.tmp,{#UserOwned}"; \
    Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#AppInstall}"; Filename: "{app}\{#AppExe}"; WorkingDir: "{app}"
Name: "{group}\{cm:UninstallProgram,{#AppInstall}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#AppInstall}"; Filename: "{app}\{#AppExe}"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
; The program starts as the user who ran setup, never elevated.
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppInstall}}"; \
    Flags: nowait postinstall skipifsilent runasoriginaluser

; Nothing of the user's is deleted on uninstall.
