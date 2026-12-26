/* Wersja i data publikacji, pokazywane na dole ekranu startowego */
const APP = { ver: '1.0', date: '26.12.2026' };

/* Baza drużyn. Wiersz: id, nazwa, skrót, kraj, siła (1-99), wzór, kolor 1, kolor 2, napis, obwódka
   Wzory: solid, stripes (pionowe pasy), hoops (poziome pasy), halves, sleeves, center, band, sash, diag
   Siła to nasza szacunkowa ocena do symulacji, można ją zmienić w aplikacji. */
const RAW = `
psg|PSG|PSG|FRA|93|center|#0A2342|#DA1F3D|#fff|
bay|Bayern|BAY|GER|92|solid|#DC052D||#fff|#fff
rma|Real Madryt|RMA|ESP|91|solid|#FFFFFF||#1E2A6B|#E0A92E
liv|Liverpool|LIV|ENG|89|solid|#C8102E||#fff|#00B2A9
int|Inter|INT|ITA|88|stripes|#0B5FB4|#10141C|#fff|
mci|Man City|MCI|ENG|90|solid|#6CABDD||#12213F|#fff
ars|Arsenal|ARS|ENG|92|sleeves|#E2061A|#FFFFFF|#fff|
bar|Barcelona|BAR|ESP|91|stripes|#A50044|#004D98|#FFD21F|
atm|Atletico|ATM|ESP|87|stripes|#CB3524|#FFFFFF|#1B2A5B|
bvb|Dortmund|BVB|GER|85|solid|#FDE100||#111|#111
rom|Roma|ROM|ITA|83|solid|#8E1F2F||#F6C343|#F6C343
scp|Sporting|SCP|POR|83|hoops|#00804C|#FFFFFF|#111|
avl|Aston Villa|AVL|ENG|85|sleeves|#670E36|#95BFE5|#fff|
por|Porto|POR|POR|83|stripes|#1257A8|#FFFFFF|#0B2A55|
mun|Man United|MUN|ENG|86|solid|#DA291C||#fff|#FBE122
bru|Club Brugge|BRU|BEL|81|stripes|#0A6EBD|#0B0B0B|#fff|
bet|Betis|BET|ESP|82|stripes|#0BA35A|#FFFFFF|#06351E|
psv|PSV|PSV|NED|81|stripes|#ED1C24|#FFFFFF|#111|
fey|Feyenoord|FEY|NED|80|halves|#D9121F|#FFFFFF|#111|
lil|Lille|LIL|FRA|81|solid|#E01E13||#fff|#1B2A5B
bod|Bodø/Glimt|BOD|NOR|80|solid|#FFDD00||#111|
nap|Napoli|NAP|ITA|86|solid|#12A0D7||#fff|#fff
rbl|RB Lipsk|RBL|GER|82|band|#FFFFFF|#DD0741|#fff|
vil|Villarreal|VIL|ESP|82|solid|#FFE667||#005187|#005187
fen|Fenerbahçe|FEN|TUR|80|stripes|#163962|#FFED00|#fff|
sha|Szachtar|SZA|UKR|78|stripes|#F36C21|#111111|#fff|
gal|Galatasaray|GAL|TUR|82|halves|#A90432|#FDB912|#fff|
sla|Slavia Praga|SLA|CZE|77|halves|#FFFFFF|#D7141A|#111|
slo|Slovan|SLO|SVK|71|solid|#5DB5E8||#0B2A55|#fff
vfb|Stuttgart|VFB|GER|81|band|#FFFFFF|#E32219|#fff|
aek|AEK Ateny|AEK|GRE|75|sleeves|#FFD400|#111111|#111|
las|LASK|LAS|AUT|73|stripes|#111111|#FFFFFF|#fff|
com|Como|COM|ITA|82|solid|#0E4DA4||#fff|#8EC5F4
len|Lens|LEN|FRA|80|stripes|#E2001A|#FFE500|#111|
vik|Viking|VIK|NOR|72|solid|#0C2C56||#fff|#fff
sab|Sabah|SAB|AZE|69|halves|#1D4FA8|#FFFFFF|#0B1F4B|
lev|Leverkusen|B04|GER|84|solid|#1A1A1A||#fff|#E32221
ben|Benfica|BEN|POR|83|solid|#E00A17||#fff|
juv|Juventus|JUV|ITA|84|stripes|#FFFFFF|#111111|#fff|
mil|Milan|MIL|ITA|84|stripes|#C8102E|#0E0E0E|#fff|
lyo|Lyon|LYO|FRA|81|solid|#FFFFFF||#14387F|#DA0812
aza|AZ Alkmaar|AZ|NED|77|solid|#CC0E1B||#fff|#111
oly|Olympiakos|OLY|GRE|78|stripes|#D8121B|#FFFFFF|#111|
rso|Real Sociedad|RSO|ESP|79|stripes|#0067B1|#FFFFFF|#0B2A55|
mar|Marsylia|MAR|FRA|82|solid|#FFFFFF||#0A77B0|#2FAEE0
fer|Ferencváros|FTC|HUN|75|stripes|#007A33|#FFFFFF|#06351E|
plz|Viktoria Pilzno|PLZ|CZE|75|stripes|#D2122E|#1E3F8F|#fff|
usg|Union SG|USG|BEL|77|solid|#FFD100||#1B3F8B|#1B3F8B
dza|Dinamo Zagrzeb|DZG|CRO|75|solid|#1141A5||#fff|#fff
sal|Salzburg|SAL|AUT|76|sleeves|#FFFFFF|#D9121F|#D9121F|
cel|Celtic|CEL|SCO|76|hoops|#018749|#FFFFFF|#06351E|
spa|Sparta Praga|SPA|CZE|76|solid|#8E1B30||#fff|#F5C400
ren|Rennes|REN|FRA|79|sleeves|#E2061A|#111111|#fff|
and|Anderlecht|AND|BEL|76|solid|#5B2A86||#fff|#fff
stu|Sturm Graz|STU|AUT|74|halves|#111111|#FFFFFF|#fff|
lpo|Lech Poznań|LPO|POL|75|solid|#0B5CAD||#fff|#fff
cry|Crystal Palace|CRY|ENG|81|stripes|#1B458F|#C4122E|#fff|
bou|Bournemouth|BOU|ENG|81|stripes|#DA291C|#111111|#fff|
sun|Sunderland|SUN|ENG|79|stripes|#EB172B|#FFFFFF|#111|
clj|Celje|CLJ|SVN|71|halves|#FFDE00|#164194|#fff|
jag|Jagiellonia|JAG|POL|74|stripes|#FFD200|#D8121B|#111|
omo|Omonia|OMO|CYP|71|solid|#00843D||#fff|#fff
cvg|Celta Vigo|CEL|ESP|79|solid|#8AC3EE||#12213F|#C8102E
hof|Hoffenheim|TSG|GER|79|solid|#1961B5||#fff|#fff
bes|Beşiktaş|BJK|TUR|77|stripes|#111111|#FFFFFF|#fff|
tor|Torreense|TOR|POR|68|stripes|#B3122A|#1F3F94|#fff|
hbs|Beer Szewa|HBS|ISR|71|solid|#D61A21||#fff|#fff
nec|N.E.C.|NEC|NED|76|band|#D4121A|#0B8A3E|#fff|
ofi|OFI Kreta|OFI|GRE|70|band|#FFFFFF|#111111|#fff|
lsn|Lillestrøm|LSK|NOR|70|solid|#FFE100||#111|#111
lvs|Lewski Sofia|LEV|BUL|71|solid|#1148A8||#FFD21F|
ara|Ararat-Armenia|ARA|ARM|68|solid|#0A2F6B||#fff|#F28C1E
ata|Atalanta|ATA|ITA|84|stripes|#1E71B8|#111111|#fff|
bra|Braga|BRA|POR|78|sleeves|#D3121C|#FFFFFF|#fff|
aja|Ajax|AJA|NED|79|center|#FFFFFF|#D2122E|#fff|
fre|Freiburg|SCF|GER|80|halves|#111111|#E2001A|#fff|
mon|Monaco|ASM|FRA|82|diag|#E30613|#FFFFFF|#111|
cop|Kopenhaga|FCK|DEN|77|solid|#FFFFFF||#0B3C8C|#0B3C8C
mid|Midtjylland|FCM|DEN|76|band|#111111|#D9121F|#fff|
crv|Crvena Zvezda|CZV|SRB|76|stripes|#E1121C|#FFFFFF|#111|
gnt|Gent|GNT|BEL|75|solid|#005CA9||#fff|#fff
pan|Panathinaikos|PAO|GRE|76|solid|#007A3D||#fff|#fff
paf|Pafos|PAF|CYP|73|sleeves|#1B4F9C|#FFFFFF|#fff|
bha|Brighton|BHA|ENG|82|stripes|#0057B8|#FFFFFF|#0B2A55|
lug|Lugano|LUG|SUI|73|solid|#111111||#fff|#fff
get|Getafe|GET|ESP|77|solid|#0A4DA2||#fff|
kup|KuPS|KUP|FIN|68|stripes|#FFE000|#111111|#fff|
twe|Twente|TWE|NED|77|solid|#D5001C||#fff|#fff
lin|Lincoln Red Imps|LRI|GIB|63|sash|#D4121A|#111111|#fff|
bor|Borac|BOR|BIH|67|halves|#D4121A|#1D3E94|#fff|
stv|Sint-Truiden|STV|BEL|74|sleeves|#FFDF00|#1D3E94|#1D3E94|
brn|Brann|BRN|NOR|74|solid|#D9121F||#fff|#fff
hea|Hearts|HEA|SCO|74|solid|#8B1538||#fff|#fff
kai|Kajrat Ałmaty|KAI|KAZ|69|halves|#FFD700|#111111|#fff|
tra|Trabzonspor|TRA|TUR|76|stripes|#8A1538|#4AA3DF|#fff|
ucr|Univ. Krajowa|CRA|ROU|71|solid|#1C63B7||#fff|#fff
rig|Riga|RIG|LVA|69|solid|#5FA9DD||#0B2A55|#fff
haj|Hajduk Split|HAJ|CRO|73|solid|#FFFFFF||#C8102E|#1E4FA3
jab|Jablonec|JAB|CZE|72|halves|#12914A|#FFFFFF|#06351E|
nor|Nordsjælland|FCN|DEN|73|solid|#E30613||#FFE100|#FFE100
aar|Aarhus|AGF|DEN|73|sleeves|#FFFFFF|#12305E|#12305E|
ine|Inter Escaldes|INE|AND|62|halves|#1550A0|#111111|#fff|
thu|Thun|THU|SUI|72|sash|#D4121A|#FFFFFF|#111|
csk|CSKA Sofia|CSK|BUL|71|band|#D9121F|#FFFFFF|#B00E18|
kau|Kauno Žalgiris|KAU|LTU|68|stripes|#0A7B3E|#FFFFFF|#06351E|
mja|Mjällby|MJA|SWE|72|stripes|#FFE000|#111111|#fff|
ibe|Iberia Tbilisi|IBE|GEO|66|solid|#A8122A||#fff|#F2B705
egn|Egnatia|EGN|ALB|65|solid|#1550A0||#fff|#FFD100
#pl
leg|Legia|LEG|POL|74|solid|#FFFFFF||#0B6B3A|#0B6B3A
rak|Raków|RAK|POL|73|solid|#D7141A||#fff|#1D3E94
gor|Górnik Zabrze|GOR|POL|73|sleeves|#FFFFFF|#1C55A5|#C8102E|
pog|Pogoń|POG|POL|71|stripes|#8A1538|#12305E|#fff|
wid|Widzew|WID|POL|71|solid|#E2061A||#fff|#fff
wis|Wisła Kraków|WIS|POL|71|sash|#D7141A|#FFFFFF|#12305E|
crc|Cracovia|CRC|POL|71|stripes|#E1121C|#FFFFFF|#111|
slw|Śląsk|SLW|POL|69|hoops|#0B7A3E|#FFFFFF|#C8102E|
zag|Zagłębie Lubin|ZAG|POL|70|solid|#E56A17||#fff|#0B7A3E
pia|Piast|PIA|POL|69|halves|#1C55A5|#D7141A|#fff|
gks|GKS Katowice|GKS|POL|70|stripes|#FFDD00|#111111|#fff|
mot|Motor Lublin|MOT|POL|68|band|#FFDD00|#1C55A5|#fff|
rad|Radomiak|RAD|POL|68|solid|#0B7A3E||#fff|#fff
kor|Korona|KOR|POL|69|halves|#FFD200|#D7141A|#111|
ark|Arka|ARK|POL|67|halves|#FFDD00|#1C55A5|#fff|
lgd|Lechia|LGD|POL|68|stripes|#0B8A44|#FFFFFF|#06351E|
wpl|Wisła Płock|WPL|POL|69|solid|#1C63B7||#fff|#D7141A
ruc|Ruch Chorzów|RUC|POL|66|solid|#1F6FC4||#fff|#fff
war|Warta Poznań|WAR|POL|63|solid|#0A8A45||#fff|#fff
zaw|Zawisza|ZAW|POL|58|stripes|#1C55A5|#111111|#fff|
#eu
che|Chelsea|CHE|ENG|86|solid|#034694||#fff|#fff
tot|Tottenham|TOT|ENG|83|solid|#FFFFFF||#132257|#132257
new|Newcastle|NEW|ENG|84|stripes|#111111|#FFFFFF|#fff|
eve|Everton|EVE|ENG|80|solid|#13409A||#fff|#fff
whu|West Ham|WHU|ENG|78|sleeves|#7A263A|#4FA8DC|#fff|
nfo|Nottingham|NFO|ENG|80|solid|#D7000F||#fff|#fff
ful|Fulham|FUL|ENG|80|solid|#FFFFFF||#111|#111
lee|Leeds|LEE|ENG|78|solid|#FFFFFF||#1D428A|#FFCD00
ath|Athletic|ATH|ESP|82|stripes|#E1121C|#FFFFFF|#111|
sev|Sevilla|SEV|ESP|79|solid|#FFFFFF||#D4121A|#D4121A
val|Valencia|VAL|ESP|78|solid|#FFFFFF||#111|#F28C1E
laz|Lazio|LAZ|ITA|81|solid|#87D8F7||#12305E|#fff
fio|Fiorentina|FIO|ITA|80|solid|#5E2A8C||#fff|#D4121A
bol|Bologna|BOL|ITA|82|stripes|#A21C26|#1A2F48|#fff|
trn|Torino|TRN|ITA|78|solid|#8A1E1C||#fff|
sge|Frankfurt|SGE|GER|82|sleeves|#111111|#E1000F|#fff|
bmg|Gladbach|BMG|GER|79|solid|#FFFFFF||#111|#0B8A44
wob|Wolfsburg|WOB|GER|79|solid|#65B32E||#fff|#fff
fcu|Union Berlin|FCU|GER|78|solid|#E30613||#fff|#FFD100
hsv|Hamburg|HSV|GER|77|solid|#0A3F86||#fff|#111
s04|Schalke|S04|GER|76|solid|#004D9D||#fff|#fff
nic|Nice|NIC|FRA|79|stripes|#E30613|#111111|#fff|
str|Strasbourg|STR|FRA|81|solid|#009FE3||#fff|#fff
ste|Saint-Étienne|STE|FRA|74|solid|#009640||#fff|#fff
gen|Genk|GEN|BEL|76|solid|#1D4F9F||#fff|#fff
utr|Utrecht|UTR|NED|76|halves|#D7141A|#FFFFFF|#111|
vit|Guimarães|VIT|POR|75|solid|#FFFFFF||#111|#111
rfc|Rangers|RFC|SCO|75|solid|#1B458F||#fff|#D7141A
bas|Basel|BAS|SUI|75|halves|#D4121A|#1D3E94|#fff|
yb|Young Boys|YB|SUI|74|solid|#FFDD00||#111|#111
rap|Rapid Wiedeń|RAP|AUT|73|solid|#0B8A44||#fff|#fff
pao|PAOK|PAK|GRE|76|stripes|#111111|#FFFFFF|#fff|
dyk|Dynamo Kijów|DYK|UKR|74|solid|#FFFFFF||#1C63B7|#1C63B7
bsk|Başakşehir|IBF|TUR|75|solid|#F27A1A||#12305E|#12305E
qar|Karabach|QAR|AZE|75|solid|#1A1A1A||#fff|#fff
mta|Maccabi Tel Awiw|MTA|ISR|73|solid|#FFDD00||#1C55A5|#1C55A5
fcs|FCSB|FCS|ROU|74|halves|#D7141A|#1D3E94|#fff|
clu|CFR Cluj|CFR|ROU|72|solid|#8A1538||#fff|#fff
lud|Łudogorec|LUD|BUL|73|solid|#0B8A44||#fff|#111
prt|Partizan|PRT|SRB|72|stripes|#111111|#FFFFFF|#fff|
rij|Rijeka|RIJ|CRO|73|solid|#7CC0EA||#12305E|#fff
mrb|Maribor|MRB|SVN|70|solid|#5B2A86||#FFDD00|#FFDD00
mal|Malmö|MAL|SWE|73|solid|#6FB7E6||#12305E|#fff
ros|Rosenborg|RBK|NOR|71|solid|#FFFFFF||#111|#111
mol|Molde|MOL|NOR|71|solid|#1C55A5||#fff|#fff
hjk|HJK Helsinki|HJK|FIN|69|stripes|#1C55A5|#FFFFFF|#0B2A55|
#sw
mia|Inter Miami|MIA|USA|77|solid|#F7B5CD||#111|#111
nas|Al-Nassr|NAS|KSA|79|solid|#FFDD00||#1C55A5|#1C55A5
hil|Al-Hilal|HIL|KSA|81|solid|#1550C0||#fff|#fff
aha|Al-Ahli|AHL|KSA|78|solid|#0B8A44||#fff|#fff
fla|Flamengo|FLA|BRA|82|hoops|#C8102E|#111111|#fff|
pal|Palmeiras|PAL|BRA|81|solid|#0B6B3A||#fff|#fff
san|Santos|SAN|BRA|76|stripes|#FFFFFF|#111111|#fff|
boc|Boca Juniors|BOC|ARG|78|band|#103F79|#F3B229|#103F79|
riv|River Plate|RIV|ARG|78|sash|#FFFFFF|#E2061A|#111|
ahy|Al-Ahly Kair|AHY|EGY|74|solid|#C8102E||#fff|#fff
sdw|Sundowns|SUN|RSA|72|solid|#FFDD00||#0B6B3A|#0B6B3A
ame|Club América|AME|MEX|76|solid|#FFE58A||#12305E|#D7141A
lag|LA Galaxy|LAG|USA|73|sash|#FFFFFF|#12305E|#12305E|
`;

/* Koszyki sezonu 2026/27 według UEFA (losowanie 27-28 sierpnia 2026) */
const SEASON = {
  lm: [
    'psg bay rma liv int mci ars bar atm',
    'bvb rom scp avl por mun bru bet psv',
    'fey lil bod nap rbl vil fen sha gal',
    'sla slo vfb aek las com len vik sab'
  ],
  le: [
    'lev ben juv mil lyo aza oly rso mar',
    'fer plz usg dza sal cel spa ren and',
    'stu lpo cry bou sun clj jag omo cvg',
    'hof bes tor hbs nec ofi lsn lvs ara'
  ],
  lk: [
    'ata bra aja fre mon cop',
    'mid crv gnt pan paf bha',
    'lug get kup twe lin bor',
    'stv brn hea kai tra ucr',
    'rig haj jab nor aar ine',
    'thu csk kau mja ibe egn'
  ]
};
for (const k in SEASON) SEASON[k] = SEASON[k].map(s => s.split(' '));

const KRAJE = {
  FRA:'Francja', GER:'Niemcy', ESP:'Hiszpania', ENG:'Anglia', ITA:'Włochy', POR:'Portugalia', BEL:'Belgia', NED:'Holandia',
  NOR:'Norwegia', TUR:'Turcja', UKR:'Ukraina', CZE:'Czechy', SVK:'Słowacja', GRE:'Grecja', AUT:'Austria', AZE:'Azerbejdżan',
  HUN:'Węgry', CRO:'Chorwacja', SCO:'Szkocja', POL:'Polska', SVN:'Słowenia', CYP:'Cypr', ISR:'Izrael', BUL:'Bułgaria',
  ARM:'Armenia', DEN:'Dania', SRB:'Serbia', SUI:'Szwajcaria', FIN:'Finlandia', GIB:'Gibraltar', BIH:'Bośnia i Hercegowina',
  KAZ:'Kazachstan', ROU:'Rumunia', LVA:'Łotwa', AND:'Andora', LTU:'Litwa', SWE:'Szwecja', GEO:'Gruzja', ALB:'Albania',
  USA:'USA', KSA:'Arabia Saudyjska', BRA:'Brazylia', ARG:'Argentyna', EGY:'Egipt', RSA:'RPA', MEX:'Meksyk', XXX:'Nasza drużyna'
};

const COMPS = {
  lm: { name: 'Liga Mistrzów', loc: 'w Lidze Mistrzów', win: 'Ligę Mistrzów', to: 'do Ligi Mistrzów', pots: 4, per: 2, rounds: 8 },
  le: { name: 'Liga Europy', loc: 'w Lidze Europy', win: 'Ligę Europy', to: 'do Ligi Europy', pots: 4, per: 2, rounds: 8 },
  lk: { name: 'Liga Konferencji', loc: 'w Lidze Konferencji', win: 'Ligę Konferencji', to: 'do Ligi Konferencji', pots: 6, per: 1, rounds: 6 }
};

const TEAMS = {};
{
  let grp = 'cup';
  for (const line of RAW.trim().split('\n')) {
    if (line[0] === '#') { grp = line.slice(1); continue; }
    const [id, name, code, c, r, pat, c1, c2, tx, ring] = line.split('|');
    TEAMS[id] = { id, name, code, c, r: +r, kit: [pat, c1, c2 || c1, tx, ring || ''], grp };
  }
}

function defaultPools() {
  const P = {};
  for (const k in SEASON) {
    P[k + ':liga'] = SEASON[k].map(p => p.slice());
    const flat = SEASON[k].flat().slice(0, 32);
    P[k + ':grupy'] = [0, 1, 2, 3].map(i => flat.slice(i * 8, i * 8 + 8));
  }
  return P;
}

if (typeof module !== 'undefined') module.exports = { TEAMS, SEASON, COMPS, KRAJE, defaultPools };
