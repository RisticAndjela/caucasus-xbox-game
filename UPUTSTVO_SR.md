# The Caucasus Incident — vodič za prototip

Ovo je igrivi prototip horor avanture u izmišljenom delu Kavkaza. Teren, likovi, sablja, obližnja stabla, kiša, sneg i munja prikazani su kao 3D geometrija ili čestice u prostoru. Nebo je proceduralno; slike služe kao teksture površina, a interfejs je 2D. Likovi su jednostavni proceduralni modeli sa osnovnim pokretima zglobova, nisu fotorealistični ni napravljeni prema Filipovom licu. Zvuci su jednostavni sintetički efekti. Ovo još nije dovršena igra od sat vremena niti grafika filmskog ili GTA VI nivoa; potrebni su kvalitetniji 3D modeli, animacije, osvetljenje, priča i testiranje.

## Nova okolina

U ovom izdanju su uz staze postavljeni prilagođeni 3D skenovi stena, litice i oborenog drveta, kao i nove teksture tla i kamena. Njihovi izvori su besplatni CC0 modeli i teksture Poly Havena; vidi `IZVORI_ASETA.md`. Modeli su uključeni u repozitorijum, tako da pri igranju ne moraju da se preuzimaju. Vidljivi su blizu početka i na više mesta u svetu, a pri udaljavanju se ne iscrtavaju radi performansi.

Novi modeli stena, litice i oborenog debla imaju koliziju za igrača, približno izvedenu iz njihove 3D površine. Možeš hodanjem ili skokom na niže pristupačne delove. Za višu stenu priđi, okreni se prema njoj i pritisni E / RB kada se pojavi CLIMB ROCK: Filip se podiže i prelazi na površinu. To troši 12 stamine. Lica viša od približno 3,8 m i dalje zaustavljaju prolaz; traži drugu stranu ili označenu stazu. Na strmijim označenim planinskim stazama Filip se automatski uspinje sporije; hodaj napred, bez dodatnog dugmeta. Nema detaljne animacije hvatanja rukama. Starije označene tačke za penjanje i dalje rade pomoću E / RB. Novi modeli ne računaju se kao označeni zakloni od stvorenja.

Kolizija stena je aproksimacija preko visinske mape, ne savršena fizička mreža; viseće delove i udubljenja ne predstavlja potpuno tačno. Nekadašnje proceduralne stene sada koriste 3D sken kamena i koliziju izvedenu iz tog skena, a debla stabala imaju jednostavnu prepreku. Kuće, kule, putokazi, ljudi, životinje i stvorenja su čvrsti i kroz njih se ne prolazi. Stvorenja sama nalaze put oko stena, drveća i zgrada, a u bunkere ne ulaze. Teren, većina drveća i udaljene planine ostaju proceduralni i jednostavnog izgleda. Strmi i viši delovi terena koriste istu kamenu teksturu kao i stene, uz njihovu originalnu teksturu; na nižem ravnom tlu ostaje zemlja. Gušća mreža terena i više 3D skenova mogu uticati na performanse. Grafika nije fotorealistična; osvetljenje koristi postojeći WebGL renderer. Ako se neki model ne učita, njegova kolizija se ne uključuje, kako ne bi nastala nevidljiva prepreka.

## Kako da pokreneš bez Xboxa i džojstika

1. Preuzmi ceo repozitorijum: `git clone https://github.com/RisticAndjela/caucasus-xbox-game.git`, ili na [GitHub-u](https://github.com/RisticAndjela/caucasus-xbox-game) izaberi **Code → Download ZIP** i raspakuj ga u jedan folder. Nemoj pokretati `index.html` direktno dvoklikom — igra koristi JavaScript module kojima je potreban lokalni server.
2. Na Windowsu, ako imaš Python 3 sa uključenim `py` launcherom, dvoklik na `START_WINDOWS.bat`. Otvara se crni prozor servera i pregledač; server ostaje otvoren dok igraš. Ako se pregledač ne otvori, idi na `http://localhost:8000/`.
3. Na macOS-u ili Linuxu, otvori terminal u folderu igre i pokreni `./start.sh`, pa u pregledaču otvori `http://localhost:8000/`. Alternativa na bilo kom sistemu je `python3 tools/serve.py` iz tog foldera.
4. Klikni **Enter the mountains** ili pritisni Enter. Zatim klikni u prikaz igre da uključiš kontrolu mišem; pomeraj miš za pogled. Esc može da oslobodi miš i/ili otvori pauzu. Ako je potrebno, posle zatvaranja menija ponovo klikni u igru.
5. Za zatvaranje servera pritisni Ctrl+C u njegovom terminalu.

Ako dvoklik na Windowsu ne uspe, proveri da li su Python 3 i njegov `py` launcher instalirani. Ako je port 8000 zauzet, ručno pokreni `python tools/serve.py 8001` i otvori `http://localhost:8001/`. Igra zahteva pregledač koji podržava WebGL i nije namenjena telefonu kao glavnoj platformi.

## Uvod

Nova ekspedicija počinje noću, u malom avionu. Pogledaj oko sebe, idi do pilotske kabine, upali lampu, pročitaj spisak putnika i uhvati se kod otvorenih vrata: svaki korak isprobava jednu komandu. Filip ispada i budi se ujutru na stazi, gde se ostale komande pokazuju jedna po jedna i nestaju čim ih upotrebiš. Drži Enter, ili pritisni i drži desni stick (R3), da preskočiš uvod ili komande; isti izbor postoji i u pauzi. Uvod ne menja sačuvan napredak, a možeš da ga ponoviš iz glavnog menija: **Intro and controls**.

## Komande

| Radnja | Računar | Xbox kontroler, standardni raspored |
|---|---|---|
| Kretanje | W A S D ili strelice | levi stick |
| Pogled | miš nakon klika u igru | desni stick |
| Skok | Space | A |
| Trčanje | drži Shift + kretanje | pritisni levi stick (L3) + kretanje |
| Prikradanje / skrivanje | drži Ctrl | drži LT |
| Interakcija, trag, predmet, penjanje na stenu, kamp | E | RB |
| Baci kamen | Q | LB |
| Lampa → noćni režim → isključeno | R | RT |
| Brz zamah sabljom | kratko pritisni i pusti F | kratko pritisni i pusti X ili B |
| Jači zamah | drži F oko 0,55 s | drži X ili B oko 0,55 s |
| Oslobađanje iz hvata | brzo pritisni i pusti F tri puta | brzo pritisni i pusti X ili B tri puta |
| Prva pomoć | H | D-pad dole |
| Energetska pločica | Z | D-pad levo |
| Voda | V | D-pad desno |
| Promena pogleda | C | Y |
| Mapa | M ili Tab | D-pad gore ili View; B zatvara |
| Dnevnik tragova | J | otvori mapu pa Y, ili kroz pauzu; B zatvara. Strane se listaju strelicama, LB / RB ili D-padom |
| Pauza / povratak | Esc | pritisni desni stick (R3) ili Menu; B nastavlja. Strelice ili D-pad biraju, Enter ili A potvrđuje |

Na blagim padinama idi napred; strmije označene staze usporavaju uspon. Na manju stenu pokušaj da zakoračiš ili skočiš. Za veću se okreni ka njoj i, kada vidiš CLIMB ROCK, pritisni E / RB. Ako je zid previsok ili teren van staze prestrm, potraži pristupačniju stranu. Kod interakcije stani blizu predmeta i pročitaj tekst na ekranu. Sabljom ne ubijaš stvorenje: pogodak ga privremeno omamljuje. Dobro tempiran pogodak dok priprema napad prekida napad; prikriveni udarac sa leđa može ga duže omamiti. Jači zamah troši više stamine i sporiji je. Stisak zahteva *odvojene* pritiske, ne držanje dugmeta.

## Šta postoji u igri

- Istraži ranac nestalog planinara, pokvarenu kameru i zapis kod kule: tri traga. Na J ili preko mape otvori dnevnik da ponovo pročitaš pronađene tragove. Tu je i mala uspomena na Gran Paradiso; zasad je predstavljena jednostavnim objektom i tekstom, nije prava fotografija.
- Priđi označenom mestu u rvačkom kampu i pritisni E / RB da aktiviraš kontrolnu tačku. Posle gubitka zdravlja Filip se vraća tamo, a prikupljeni tragovi i predmeti ostaju sačuvani. Pre osvajanja kampa vraća se na početnu lokaciju.
- Zdravlje može biti HEALTHY, INJURED ili CRITICAL; kad je povređen, Filip se kreće i penje sporije. Prva pomoć traje 2,5 sekunde, tokom kojih ne može da se kreće; napad je prekida i pribor se tada ne troši.
- Filip uvek može da trči. Brzina zavisi od zdravlja: puna na punom zdravlju, upola manja kad je najniže. Kad zdravlje padne ispod oko 46%, stvorenje u poteri je brže od njega, pa se sakrij, baci kamen ili upotrebi prvu pomoć. Stamina se troši na penjanje i sablju, a obnavlja se u mirovanju, hodu i najsporije u trku. Pločica je vraća odmah, a voda privremeno ubrzava obnovu.
- Prikradaj se oko velikih stena i potraži poruku HIDDEN. Ako je stvorenje već preblizu i juri, samo čučanje ne garantuje da će te izgubiti. Kamen skreće pažnju stvorenja ako je dovoljno blizu mesta pada.
- Svetlo i noćni režim troše bateriju; rezervna se automatski troši kad se aktivna isprazni. Svetlo takođe može lakše privući stvorenje. Bolja lampa može da se pronađe, ali dodatno povećava domet na kojem svetlo privlači stvorenje.
- Dve označene tačke predstavljaju penjanje: priđi i pritisni interakciju. Za severni prolaz potrebna je pronađena penjačka oprema; penjanje troši staminu. Animacija je pojednostavljeno pomeranje, ne detaljna animacija hvatanja užeta.
- Uz staze su proceduralne 3D jele; obližnja stabla imaju jednostavnu prepreku oko debla, dok dalja služe kao pozadina. Likovi imaju jednostavne pokrete udova, a čuju se sintetički koraci.
- Deo mape otkriva nacrtanu alternativnu trasu. Magla se pojačava u nekoliko opasnih zona i smanjuje vidljivost. Oko kule čuje se jednostavan zvučni signal koraka.
- Protivnik vreba i prati; može da te primeti, napadne, skoči ili uhvati. Ako ga primetiš pa skreneš pogled, u određenoj situaciji može da promeni položaj.

**Čuvanje:** igra pokušava automatski da čuva tragove, prikupljene predmete, inventar, zdravlje, vreme u igri, vremenske prilike i poslednju aktiviranu kontrolnu tačku u lokalnom prostoru pregledača: posle važnih radnji i otprilike na svakih 20 sekundi tokom igranja. Posle ponovnog otvaranja iste adrese pritisni CONTINUE EXPEDITION; Filip se vraća na poslednju kontrolnu tačku, ili na početak ako nije aktivirao kamp. Sejv je vezan za isti pregledač i adresu: promena porta, drugog računara, brisanje podataka ili privatni režim mogu ga učiniti nedostupnim. Pregledač može i blokirati čuvanje; na kampu će tada pisati SAVE UNAVAILABLE. NEW EXPEDITION (ili Y na početnom ekranu kada je kontroler povezan) briše postojeći sejv tek posle potvrde.

## Razgovori

Svakom čoveku možeš da postaviš više pitanja. Prve dve linije su odluka i mogu biti konačne, a pitanja ispod njih nisu. Odgovori otkrivaju priču, otvaraju nova pitanja za druge ljude i zapisuju se u dnevnik (J), a neka mesta se sama obeleže na mapi. „Ask what to do next“ daje nagoveštaj za misije koje još nisu gotove. Prva misija je **Last Night**: pogledaj oko mesta gde se Filip probudio, pa pitaj nekoga da li je video avion. Nova misija **The Man Who Came Back** otvara se kada nekog pitaš za avion. Biraš brojevima, mišem ili sa D-pad i A.

## Dvolični likovi i osećaj da te neko posmatra

Neki ljudi i životinje Filipu iskreno pomažu i iskreno mu štete: pastir Vakho (staza ka selu), Tamar (kod jezera), osedlani konj u kampu, krava u selu i dete na stazi iza tihog gaja, kada Elene stigne kući. Razgovaraj sa njima više puta, jer se priča nastavlja. Dnevnik (J) beleži šta je Filip shvatio.

**Ko laže:** Nino, Dato, Vakho i Tamar pričaju različite verzije iste zime. Pitaj ih sve, pa izaberi „That is not what happened” i pokaži im nešto što si našao. Kada dve laži padnu, reci Luki u kampu kome veruješ. Ta osoba ti od tada pomaže, svaka na svoj način.

**Kamera:** kada je uzmeš, neka mesta koja si već pregledao možeš ponovo da pogledaš kroz nju (E / RB). Snimak može da posluži kao dokaz.

**Šta sam shvatio:** strana u dnevniku na kojoj se priča slaže redom. Red sa znakom pitanja je deo koji nedostaje i kaže gde da pitaš ili tražiš.

Daleka figura ponekad stoji i gleda. Ne napada i nikada se ne najavljuje. Pojavljuje se i odlazi dok gledaš na drugu stranu, a vremenom stoji sve bliže. Koraci iza Filipa mogu da se čuju još trenutak pošto stane. Igraj sa slušalicama.

Nove misije: **Do Not Turn Around**, **The Horse That Waits**, **Count the Knocks** (noću ostani u bunkeru; odgovori sa E ili ćuti), **The Last Frame** (posle pokvarene kamere), **The Other Elene** (kad je Elene kod kuće) i **A Name for the Mountain** (preko Vakha).

## Skrivanje

Pored staza stoje stari ormari. Uđi sa E / RB i isto tako izađi. Ako te stvorenje izbliza vidi kako ulaziš, otvoriće vrata. Ako te je izgubilo, doći će da te traži: hoda okolo, stane i osluškuje. Kad stane blizu, drži Ctrl / LT da zadržiš dah. Dah traje devet sekundi, a kad ga ponestane, Filip glasno udahne. Upaljena lampa te lakše odaje.

Sablja samo kupuje vreme: tri brza ili dva jaka udarca obore stvorenje na devet sekundi, pa ono ponovo ustane.

## Tragovi, niska vrata i crna magla

Pored staza stoji jedanaest tragova koji sami pričaju priču o jednoj zimi, bez ijednog razgovora. Ono što Filip nađe ostaje u dnevniku i otvara nova pitanja ljudima. Nova misija **The Long Winter** počinje kod prvog od četiri glavna traga. **The Last Set**, **The Lost Route**, **Across the Ridge** i **A Mountain Remembered** sada imaju nastavak posle prvog pronalaska.

- **Niska vrata:** svako sklonište ima mala vrata u zadnjem zidu, a selo i meteorološka stanica imaju podrum. Ispod njih prolazi povezuju svih devet mesta, pa ne moraš ponovo da pešačiš. Otvaraš ih sa E / RB. Jedan izbor uvek vodi na mesto koje još nisi video.
- **Crna magla:** nešto je unutra, čuje se, ali se ne vidi. Ima šest različitih susreta i nijedan se ne ponavlja dok ne prođu svi ostali. Magla ne ubija, ali te dodirne ako pogrešiš. Pravila su zakucana na stub pored staze ka kampu. Sklonište je uvek prekida.
- Stvorenja se smenjuju: jedno dođe po tebe, drugo čeka u ljudskom obliku, treće samo pređe stazu ispred tebe, a između njih dolazi crna magla.

## Kucanje iznutra, lica i krevet

- Prazna kuća ponekad zakuca iznutra. Na vratima odgovori istim brojem kucanja (E / RB) i otvoriće se. Ako pogrešiš, utihne, pa te kucanje čeka kod druge kuće.
- Kad oboriš stvorenje, nakratko leži mirno. Priđi i pritisni E / RB da mu pogledaš lice.
- Neko od njih ponekad stane i gleda te. Ako i ti stojiš mirno, možda će te pustiti. Ako potrčiš, juri te.
- U najzapadnijoj kući u selu gori svetlo. Pritisni E / RB na vratima da uđeš. Vrata se ne otvaraju dok svih pet kartica sa imenima ne stoji na pravom mestu. Razgledaj stvari u sobi, uzmi kartice iz kutije na stolu, pa pogledaj mesto za stolom da na njega staviš karticu. Pogrešne kartice ti se vrate, tačne ostaju. Unutra te ništa ne juri. Ako zapneš, kuća sama daje male znake.
- U skloništu te od druge posete može čekati prostrt krevet i topla supa.
- U crnoj magli te neko može uzeti za ruku. Prati ga i izvešće te.
- Jedan ormar je već zauzet.
- Na dugom putu pored staze ponekad gori sveća i nešto te čeka. Svaka takva stvar traži odluku.
- Niska vrata u skloništima, u selu, kod stanice i kod stare kule štede dugo hodanje.
- Igra sada ima kraj. Do njega vodi dnevnik, napredak se sačuva pre njega i može da se igra ponovo.

## Dan, noć i vremenske prilike

- Jedan ceo ciklus dana i noći traje **30 minuta aktivnog igranja**; igra počinje oko 14:00. Sat se vidi kad uđeš u novi kraj, i staje dok je igra pauzirana ili otvoren meni. Svetlost neba i okruženja prati svitanje, dan, zalazak i noć.
- Vreme postepeno prelazi iz oblaka u kišu i oluju, zatim sneg i slabiju oblačnost. Prvi redosled vodi do oluje; kasnije promene i njihovo trajanje variraju. Kiša, sneg, munja i vetar su efekti u 3D prostoru, uz sintetičke zvuke vetra, kiše i groma. Snežna oluja dodatno umanjuje vidljivost.
- Prilikom prvih munja, kada je pogled dovoljno otvoren, nakratko može da se pojavi silueta stvorenja. To je poseban kratki vizuelni događaj, bez dodatnog napada ili sudara; postojeći neprijatelj i dalje funkcioniše zasebno. Događaj se pamti u sejvu.
- U pauzi postoji opcija **Softer lightning**. Klikni, ili je izaberi strelicama i pritisni Space; na kontroleru Y u meniju pauze menja opciju. Ona smanjuje intenzitet bljeska, ali ga ne isključuje sasvim.

### Brz pregled bez menjanja sejva

Dok je lokalni server pokrenut, u istom pregledaču možeš otvoriti sledeće adrese i kliknuti **START WEATHER PREVIEW**:

- `http://localhost:8000/?weather=day` — dan
- `http://localhost:8000/?weather=sunset` — zalazak
- `http://localhost:8000/?weather=night` — noć
- `http://localhost:8000/?weather=storm` — noćna oluja; okreni pogled pravo napred i sačekaj nekoliko sekundi za munju
- `http://localhost:8000/?weather=snow` — sneg

Ovi pregledi ne učitavaju niti prepisuju sačuvani napredak. Ako koristiš drugi port, zameni `8000`. Za normalnu igru otvori adresu bez dodatka `?weather=...`.

## Gde da probaš stvari (mali spojler)

Ekran je prazan dok nešto ne zatreba: zdravlje, izdržljivost, baterija i zalihe pojave se samo kad se menjaju. Ako želiš da sve stalno bude na ekranu, u pauzi izaberi **On-screen information**. Koordinate su E i N i vide se uz ime kraja. Početak je oko E 0 / N -520. Pribor je oko E 70 / N -445. Ranac je oko E -335 / N -125, kamera blizu napuštenog sela E -1010 / N -245, a zapis kod kule E -600 / N 735. Fragment mape i oprema su oko meteorološke stanice E 930 / N 550. Mapa je 3 × 3 km: stizanje pešice do udaljenih mesta traje nekoliko minuta.

## Xbox Series S i USB

Ovo je HTML/WebGL prototip, **nije instalaciona Xbox igra**. Folder igre na USB-u sam po sebi ne instalira niti pokreće ovu igru na Xboxu. Može da se otvori u Microsoft Edge-u na konzoli kada se postavi na HTTPS adresu; taj link još nije napravljen.

1. U Edge-u levi stick prvo pomera kursor. Drži **Menu ☰**, izaberi **Use game controls** i pritisni A. Igra to ispisuje dok kontroler ne proradi u njoj. Ponovno držanje dugmeta Menu vraća kursor.
2. Sve može da se igra bez dugmadi Menu i View: pritisak na desni stick (R3) je pauza, D-pad gore je mapa, a D-pad gore pa Y je dnevnik.
3. Edge može da oduzme kontroler igri kada pritisneš View. Pritisni Xbox dugme dvaput da ga vratiš. Igra se pauzira kada to primeti.
4. Ako radi sporo, isključi **Apps can add a border** u podešavanjima TV-a i ekrana na konzoli; kod drugih igara u pregledaču to pomaže.

Ponašanje Edge-a, kontrolera, zvuka i brzina na pravoj Series S konzoli nisu provereni.

## Testovi i tehničke napomene

Za automatske testove instaliraj Node.js 18+ pa u folderu pokreni `npm test`. Testovi ne instaliraju pakete i koriste simulirane kontrole/pregledač. Proveravaju logiku resursa, neprijatelja, borbe, hvata, tragova, dnevnika, penjanja, čuvanja i učitavanja, kontrolne tačke, magle, mape i osnovnih kontrola. Testovi novog kretanja prolaze kroz kontrolu tastaturom i simuliranim kontrolerom: uspon na stenu hodom i komandom E / RB, potrošnju stamine, doskok, pad po silasku, zaustavljanje pred previsokom liticom i sporiji uspon na strmoj stazi. Dodatno proveravaju geometriju označenih staza sa novim kolizijama; ne proveravaju ručno igranje cele mape. Ne zamenjuju ručno testiranje u stvarnom pregledaču i na konzoli.

Slike u `screenshots/` dobijene su rekonstrukcijom WebGL poziva igre u OpenGL ES, bez prozora pregledača i bez 2D menija. Vremenske prilike u kadrovima su nameštene radi prikaza. Stene, deblo i teksture tla i kamena u novom izdanju su iz CC0 biblioteke Poly Haven; materijali likova su ranije AI-generisane slike. Kadrovi su snimljeni rekonstrukcijom poziva renderera u OpenGL ES, bez provere u stvarnom pregledaču; izgled na drugom uređaju može da se razlikuje.

Kratki video `screenshots/penjanje_pregled.mp4` prikazuje simuliranu komandu E i njen render bez interfejsa i zvuka.
