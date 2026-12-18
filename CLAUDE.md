# Blind Commander installer

Zajednički installer (Inno Setup) za Blind Commander by Nemoviz: JAWS skripte i NVDA dodatak za Total Commander. Zaseban projekt (Gordan, 2026-12-18); ne pripada nijednom od dva projekta, a oba mu daju svoj paket.

## Osnovno

- Projekt: D:\Claude\Blind Commander installer (nova mapa, vlastiti git; GitHub repozitorij još ne postoji, stvara se tek uz Gordanov dogovor).
- Jezik rada i oslovljavanje: hrvatski, na ti; kod, komentari i commit poruke na engleskom. Zajednička pravila: D:\Claude\CLAUDE.md i osobne upute.
- Autorstvo: "Dizajn i projekt: Nemoguća vizija; Kodiranje: Claude (Anthropic)".
- Alat: Inno Setup 6 (ISCC.exe u Program Files x86). Predložak i postupak: Skladiste\installer\predlozak.iss, protokoli\instalacija.md. installer\BlindCommander.iss je ZA SAD NEPRILAGOĐENA KOPIJA predloška (ima #error dok se ne popuni); installer\jezici su kopije iz skladišta (bajt po bajt).
- Provjera: Windows Sandbox (alati\sandbox\proba.ps1), Gordanovo računalo se ne dira bez pitanja; govor i prolaz pod čitačem provjerava Gordan.
- Verzija 1.0.0, prvo izdanje bez oznake beta (Gordan, 2026-12-18; to ukida raniji dogovor o betai): AppChannel "", u imenu nikad broj. Provjera ažuriranja ulazi već u prvo izdanje: provjera svakih sat vremena, tiho preuzimanje i ažuriranje uz jednu potvrdu (Gordan, 2026-12-18; isto je zapisano u protokolu instalacija.md za sve projekte). AppGuid: 73F2CE3E-94F9-4781-A350-EAB5A8248BB9 (stvoren 2026-12-18, ne mijenjati).

## Što instalira (dogovori iz JAWS i NVDA projekta, Gordan)

Tri potvrdna okvira: JAWS, NVDA, preporučene postavke Total Commandera (instalira jedno, drugo, treće ili sve).

1. NVDA (2026-12-18): installer predaje paket .nvda-addon NVDA-u, koji ga instalira na uobičajen način; samo za instalirani NVDA. Paket: D:\Claude\Total Commander NVDA dodatak\dist\blindCommander-1.0.0.nvda-addon (tools\build.ps1 tamo; interno ime dodatka je blindCommander, Gordan 2026-12-18, prije prvog izdanja). Isprobano: dvostruki klik i upravitelj dodataka rade.
2. JAWS (2026-11-24, dopunjeno): pronalazi instalirane JAWS 2025 i novije; u svaku stavlja skripte (izvor: D:\Claude\Total Commander Jaws skripta\src: TOTALCMD64.jss, jsh, jsm, jsd, TOTALCMD64_*.jss, TOTALCMD64.*.ini jezici, TOTALCMD64.*.html priručnici, qs, qsm, jkm, jcf) u %APPDATA%\Freedom Scientific\JAWS\<verzija>\Settings\<jezik> i sam ih prevodi (scompile.exe iz Program Files\Freedom Scientific\JAWS\<verzija>); restart JAWS-a treba samo zbog .jkm. Prije instalacije se sve zatečene TOTALCMD64.* spremaju kao TOTALCMD64.<nastavak>.<datum>.bak i installer to kaže unaprijed; u .jcf se upisuju samo naši retci (kao tools\deploy.ps1 u JAWS projektu: IndicateSelected=0). Jezik poruka: JAWS bez lokalizacije (npr. hrvatski) koristi mapu enu, pa ondje može biti samo jedan .jsm; combo s podržanim jezicima unaprijed postavljen na jezik JAWS-ove mape ili Windowsa; izbor se pamti. Ažuriranje: poruka o novijem izdanju na GitHubu, potvrda korisnika, tihi installer sa zapamćenim izborima.
3. Preporučene TC postavke (2026-12-10, tvornički NEOZNAČENO): lokacija iz registra (HKCU\Software\Ghisler\Total Commander, IniFileName, uz proširenje %APPDATA%); ako je nema ili datoteka ne postoji, stranica s poljem i gumbom za odabir datoteke (prijenosni TC, TotalCommander.ini drugdje). Mijenjaju se samo ključevi iz preporuke (ne cijela datoteka: osobne putanje, [left], [right]); prije toga kopija datoteke. Stranica s popisom promjena (samo za čitanje, ključ i nova vrijednost riječima) uz potvrdni okvir. TC mora biti zatvoren (provjera procesa), jer pri izlasku piše svoju datoteku. Ključevi koje je Gordan mijenjao (popis NIJE konačan): [Layout] ButtonBar=0, ButtonBarVertical=0, DriveBar1=0, DriveBar2=0, CmdLine=0, KeyButtons=0, HistoryHotlistButtons=0, BreadCrumbBar=0; [Configuration] GetDirSize=0, DarkMode=2, AutoUpdateCheck=0, TitleExtraText=-Total Commander; [Confirmation] deleteDirs=0. Vrpce default.br2 i vertical.br2 uz datoteku.

## Konačan popis preporučenih TC postavki (Gordan, 2026-12-18)

Datoteka je wincmd.ini (registar HKCU\Software\Ghisler\Total Commander, IniFileName), prijenosni TC ima TotalCommander.ini. Provjereno u TC pomoći (TOTALCMD.CHM) i u Gordanovoj datoteci. Ključevi (15): [Layout] ButtonBar=0, ButtonBarVertical=0, DriveBar1=0, DriveBar2=0, CmdLine=0, KeyButtons=0, HistoryHotlistButtons=0, BreadCrumbBar=0; [Configuration] DarkMode=2 (uvijek tamno), AutoUpdateCheck=0, Showicons=0, DirBrackets=0 (TC zadano 1), RenameSelOnlyName=1 (zadano 0), AltSearch=3 (slovo otvara okvir pretrage; zadano 0), ShowHiddenSystem=0 (TC pomoć kaže da je 0 zadano, Gordan se sjeća da je pri instalaciji bilo prikazano; popis promjena pokazuje stvarnu staru vrijednost).
Izvedba 2026-12-18: treći potvrdni okvir "tcsettings" (zadano neoznačen), stranice u installerBlindCommander.iss, tekstovi u installerporuke-tc.iss (en, hr, sr, sr ćirilica; ostali jezici padaju na engleski dok se ne prevedu). Samo ručna instalacija, nikad tihi update. Isprobano samo upis ključeva na kopiji Gordanove datoteke (kontrola: dva ključa okrenuta pa vraćena, datoteka bajt po bajt ista); NEISPROBANO: sama stranica u prozoru, provjera da TC radi, čitanje pod JAWS-om i NVDA-om.
Ne ulaze, uz razlog: GetDirSize (0 je TC-ovo zadano, ručno računanje na razmaknicu), deleteDirs=0, OverwriteReadonly=0, OverwriteHidSys=0 (bez upozorenja nepovratno brisanje, ne preporučuje se drugima), MouseActions i MouseDelete (nebitno bez miša), IconOverlays, TrayIcon, UseRightButton, SingleClickStart, ShowEXEandLNKicons, QuickSearchMatchBeginning (zadano ili nije Gordanovo), TitleExtraText (nema ga u datoteci, čeka Gordanovu potvrdu). Vrpce default.br2 i vertical.br2 (binarne, Gordan ih je mijenjao 10.12.) se ne isporučuju dok Gordan ne kaže što je u njima: trake su skrivene.

## Ažuriranje i potpis (Gordan, 2026-12-18)

- JAWS skripte ne mogu same provjeravati ažuriranja (JAWS-ov skriptni jezik nema mrežnih poziva), pa treba mali pomoćni program (C#, zakazani zadatak pri prijavi i svakih sat vremena) koji čita izdanja JAWS projekta na GitHubu, traži jednu potvrdu i tiho pokreće novi installer. NVDA dodatak se ažurira sam (iz svojeg repozitorija ili kroz dućan dodataka), installer ga samo prvi put predaje NVDA-u. Izgrađeno 2026-12-18: updater\Updater.cs (tools\build-updater.ps1 daje ulaz\updater, sam ga zove tools\build.ps1), 13 KB, tekstovi u updater.<jezik>.ini (en, hr, sr; ostali uz lokalizaciju). Čita izdanje s repozitorija iz updater.ini (predloženo gradic76/Blind-Commander-installer, još ne postoji; uz izdanje treba BlindCommander-Setup.exe i BlindCommander-Setup.exe.sha256), pita jednom (odbijena inačica se ne nudi ponovno), provjerava SHA-256 i tiho pokreće installer iz privremene kopije sebe. Installer ga postavlja kao zakazani zadatak svakog sata i pokretanje pri prijavi (bez administratora). Mehanički isprobano: tests\updater-test.ps1 (lažni poslužitelj: ažurno, novije s ispravnim i pogrešnim zbrojem, probni način, pokretanje iz kopije). NEISPROBANO: stvarno zakazani zadatak i Run zapis, deinstalacija, tihi installer koji pamti izbore, stvarni GitHub. Neprovjereno je i da JAWS doista nema mrežnih funkcija.
- Programi se grade bez potpisa. Zaštita: skidanje samo s našeg GitHub repozitorija preko HTTPS-a i provjera SHA-256 iz izdanja prije pokretanja. Kad repozitorij postane javan, pogledati besplatni potpis za projekte otvorenog koda (SignPath Foundation; uvjeti nisu provjereni).
- Izdanje priprema toolselease.ps1 (provjera da su izvori commitani, gradnja, ISCC, Sandbox, SHA-256, bilješke, ispis naredbe gh); objavu radi samo Gordan.
- Licenca installera i pomoćnog programa je MIT (LICENSE, ista kao JAWS skripte; 2026-12-18). Repozitorij: https://github.com/gradic76/Blind-Commander-installer (javan, stvoren 2026-12-18). Prvo izdanje čeka prijevode (Gordan). Prijevodi 2026-12-18 (strojni, čekaju pregled): poruke installera u installer\poruke.iss za 20 jezika (hr, sr latinica i ćirilica su Gordanovi pregledani, ostalo moje; rumunjski i kineski nemaju Innov jezik pa instalacijski prozor ostaje engleski), poruke pomoćnog programa u updater\updater.texts.ini za svih 21 jezika skripti. Nije isprobano da se tekstovi učitavaju u pravom prozoru.
- Pomoćni program ulazi u prvo izdanje (Gordan, 2026-12-18: automatizirati od početka sve što je moguće).
- Izdanje priprema tools\release.ps1 (provjera da su izvori commitani, gradnja, ISCC, Sandbox, SHA-256, bilješke, ispis naredbe gh); objavu radi samo Gordan.

## Pravila ovog projekta

- Korisnički podaci i postavke se ne brišu pri deinstalaciji. Što je naše (skripte, dodatak), uklanja se uz jasnu poruku; vraćanje .bak kopija treba odlučiti.
- Instalacija bez administratorskih prava gdje god je moguće (skripte idu u korisnikov profil, NVDA predaje paket).
- Tekstovi installera na hrvatskom izvorno, prijevodi poslije (lokalizacija.md); u opisima prečaca nema znaka &.
- Pristupačnost installera: sve tipkovnicom, bez novih dijaloga bez imena; mehanička provjera u Sandboxu, prolaz pod JAWS-om i NVDA-om Gordan.

## Otvoreno za Gordana

1. Odakle installer uzima pakete: kopije u mapi ulaz\ koje skripta gradnje svaki put osvježi iz dva projekta (preporuka), ili čitanje izravno iz njihovih mapa. Po pravilu projekt mora moći izgraditi sam, pa ulaz\ s potvrđenim verzijama.
2. Deinstalacija: ukloniti skripte i dodatak ili ih ostaviti? Vraćaju li se .bak kopije JAWS datoteka?
3. Licenca na prvoj stranici: JAWS skripte su MIT, NVDA dodatak GPL-2.0; pokazati obje.
4. Konačan popis preporučenih TC postavki (sad samo Gordanov popis iz 2026-12-10).
5. Gdje se objavljuje izdanje i odakle ažuriranje provjerava novije (GitHub repozitorij installera još ne postoji).