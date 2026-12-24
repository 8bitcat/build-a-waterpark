# App Store-texten för 1.0.1: undertitel, kampanjtext och beskrivning på 15 språk. python tools/text101.py
# Skriven från början (24 dec): 1.0 följde samma mall som Build a Rollercoaster Park. Stycket om reklam och köp behålls ordagrant ur den gamla texten.
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app')
N = {
'en': ("Pools, ducks & a snow island",
"Guests bob in the wave pool, a duck in a captain's hat hides by the pirate ship, and the snow island has steaming hot tubs. Flip-flops on, your park is open.",
"""Flip-flops on, the park opens soon. The little ones are waiting for the splash pool, the teens want something steeper, and somebody has already asked where the ice cream is.

You start with one slide and a paddling pool on a patch of grass. Later there is a wave pool, a lazy river and a diving tower, and one day a pirate ship, a volcano and a rainbow. Put out sun beds and parasols, plant palm trees, and light the torches before evening.

The slides bend the way you want them to. Trace one from the top of the tower down to the water, then fit a tunnel, a jump or a whirl where it feels right. Take a swim ring and test it. Your guests are in the slide too, so expect a few bumps on the way.

Worth finding:
• A snow island with pine trees, penguins and hot tubs
• 24 rubber ducks that turn up in your pools, from the captain to the ninja
• Rain showers, heat waves and evenings when the lamps come on
• A slide of the week, with the same tower for every player
• Badges, guest wishes and VIP visitors in the finest parks

Lifeguards, cleaners and a mascot lend a hand. Friends can try your best slide with a friend code. Everything is played in portrait, with one hand."""),
'': ("Pooler, badankor och en snöö",
"Gästerna guppar i vågpoolen, en anka med kaptensmössa gömmer sig vid piratskeppet och på snöön ångar de varma baden. På med badtofflorna, parken är öppen.",
"""På med badtofflorna, parken öppnar snart. De minsta väntar på plaskdammen, tonåringarna vill ha något brantare och någon har redan frågat var glassen finns.

Du börjar med en kana och en plaskdamm på en bit gräs. Sedan kommer en vågpool, en strömmande flod och ett hopptorn, och en dag ett piratskepp, en vulkan och en regnbåge. Ställ ut solstolar och parasoll, plantera palmer och tänd facklorna innan kvällen.

Kanorna svänger som du vill. Dra en från tornets topp ner till vattnet och sätt in en tunnel, ett hopp eller en virvel där det känns rätt. Ta en badring och prova. Gästerna åker också, så räkna med några knuffar på vägen.

Värt att hitta:
• En snöö med granar, pingviner och varma bad
• 24 badankor som dyker upp i poolerna, från kaptenen till ninjan
• Regnskurar, värmeböljor och kvällar när lamporna tänds
• Veckans kana, med samma torn för alla spelare
• Märken, gästernas önskemål och VIP-gäster i de finaste parkerna

Badvakter, städare och en maskot hjälper till. Kompisar kan prova din bästa kana med en kompiskod. Du spelar stående, med en hand."""),
'de-DE': ("Pools, Enten & Schneeinsel",
"Gäste schaukeln im Wellenbecken, eine Ente mit Kapitänsmütze versteckt sich beim Piratenschiff, und auf der Schneeinsel dampfen die Whirlpools. Dein Park ist offen.",
"""Badelatschen an, der Park macht gleich auf. Die Kleinen warten aufs Planschbecken, die Teenies wollen es steiler, und jemand hat schon gefragt, wo es Eis gibt.

Du fängst mit einer Rutsche und einem Planschbecken auf einem Stück Wiese an. Später kommen Wellenbecken, Strömungskanal und Sprungturm dazu, und eines Tages ein Piratenschiff, ein Vulkan und ein Regenbogen. Stell Liegen und Sonnenschirme auf, pflanze Palmen und zünde die Fackeln an, bevor es Abend wird.

Die Rutschen biegen sich, wie du willst. Zieh eine von der Turmspitze bis hinunter ins Wasser und setz einen Tunnel, einen Sprung oder einen Wirbel dorthin, wo es passt. Schnapp dir einen Schwimmreifen und probier sie aus. Deine Gäste rutschen auch, also rechne mit ein paar Remplern.

Das gibt es zu entdecken:
• Eine Schneeinsel mit Tannen, Pinguinen und Whirlpools
• 24 Badeenten, die in deinen Becken auftauchen, vom Kapitän bis zum Ninja
• Regenschauer, Hitzewellen und Abende, an denen die Lampen angehen
• Die Rutsche der Woche, mit demselben Turm für alle
• Abzeichen, Gästewünsche und VIP-Besuch in den schönsten Parks

Bademeister, Putzkräfte und ein Maskottchen helfen mit. Freunde können deine beste Rutsche mit einem Freundescode ausprobieren. Gespielt wird im Hochformat, mit einer Hand."""),
'fr-FR': ("Toboggans, canards et neige",
"Les visiteurs flottent dans la piscine à vagues, un canard capitaine se cache près du bateau pirate et l'île enneigée a ses bains chauds. Ton parc est ouvert.",
"""Enfile tes tongs, le parc ouvre bientôt. Les petits attendent la pataugeoire, les ados veulent plus raide, et quelqu'un a déjà demandé où sont les glaces.

Tu commences avec un toboggan et une pataugeoire sur un bout de pelouse. Viennent ensuite une piscine à vagues, une rivière et un plongeoir, puis un jour un bateau pirate, un volcan et un arc-en-ciel. Installe des transats et des parasols, plante des palmiers et allume les torches avant le soir.

Les toboggans tournent comme tu veux. Trace le tien du haut de la tour jusqu'à l'eau, puis ajoute un tunnel, un saut ou un tourbillon au bon endroit. Prends une bouée et essaie-le. Tes visiteurs glissent aussi, alors attends-toi à quelques bousculades.

À découvrir :
• Une île enneigée avec des sapins, des pingouins et des bains chauds
• 24 canards de bain qui apparaissent dans tes piscines, du capitaine au ninja
• Des averses, des canicules et des soirées où les lampes s'allument
• Le toboggan de la semaine, avec la même tour pour tous
• Des badges, les souhaits des visiteurs et des VIP dans les plus beaux parcs

Maîtres-nageurs, agents d'entretien et mascotte donnent un coup de main. Tes amis peuvent essayer ton meilleur toboggan avec un code ami. Tout se joue à la verticale, d'une seule main."""),
'es-ES': ("Piscinas, patos y mucha nieve",
"Los visitantes flotan en la piscina de olas, un pato capitán se esconde junto al barco pirata y en la isla de nieve humean los jacuzzis. Tu parque está abierto.",
"""Ponte las chanclas, el parque abre pronto. Los peques esperan la piscina infantil, los adolescentes quieren algo más empinado y alguien ya ha preguntado dónde están los helados.

Empiezas con un tobogán y una piscina infantil en un trozo de césped. Luego llegan la piscina de olas, el río y la torre de saltos, y un día un barco pirata, un volcán y un arcoíris. Pon tumbonas y sombrillas, planta palmeras y enciende las antorchas antes de que caiga la tarde.

Los toboganes giran como tú quieras. Traza uno desde lo alto de la torre hasta el agua y coloca un túnel, un salto o un remolino donde mejor quede. Coge un flotador y pruébalo. Tus visitantes también bajan, así que habrá algún empujón por el camino.

Vale la pena descubrir:
• Una isla de nieve con abetos, pingüinos y jacuzzis
• 24 patitos de goma que aparecen en tus piscinas, del capitán al ninja
• Chaparrones, olas de calor y tardes en las que se encienden las luces
• El tobogán de la semana, con la misma torre para todos
• Insignias, deseos de los visitantes e invitados VIP en los mejores parques

Socorristas, limpiadores y una mascota echan una mano. Tus amigos pueden probar tu mejor tobogán con un código de amigo. Se juega en vertical, con una mano."""),
'it': ("Piscine, paperelle e neve",
"Gli ospiti galleggiano tra le onde, una paperella capitano si nasconde vicino alla nave pirata e sull'isola di neve fumano le vasche calde. Il parco è aperto.",
"""Infila le infradito, il parco sta per aprire. I piccoli aspettano la piscinetta, i ragazzi vogliono qualcosa di più ripido e qualcuno ha già chiesto dov'è il gelato.

Si comincia con uno scivolo e una piscinetta su un pezzo di prato. Poi arrivano la piscina a onde, il fiume lento e la torre dei tuffi, e un giorno una nave pirata, un vulcano e un arcobaleno. Sistema lettini e ombrelloni, pianta palme e accendi le torce prima di sera.

Gli scivoli curvano come vuoi tu. Tracciane uno dalla cima della torre fino all'acqua, poi metti un tunnel, un salto o un vortice dove ti sembra giusto. Prendi un salvagente e provalo. Scendono anche gli ospiti, quindi aspettati qualche spinta.

Da scoprire:
• Un'isola di neve con abeti, pinguini e vasche calde
• 24 paperelle che spuntano nelle piscine, dal capitano al ninja
• Acquazzoni, ondate di caldo e serate in cui si accendono le luci
• Lo scivolo della settimana, con la stessa torre per tutti
• Distintivi, desideri degli ospiti e visitatori VIP nei parchi più belli

Bagnini, addetti alle pulizie e una mascotte danno una mano. Gli amici possono provare il tuo scivolo migliore con un codice amico. Si gioca in verticale, con una mano."""),
'pt-BR': ("Piscinas, patos e ilha de neve",
"Os visitantes boiam na piscina de ondas, um pato capitão se esconde perto do navio pirata e a ilha de neve tem banhos quentes. Calce o chinelo, o parque abriu.",
"""Calce o chinelo, o parque já vai abrir. Os pequenos esperam a piscininha, os adolescentes querem algo mais íngreme e alguém já perguntou onde fica o sorvete.

Você começa com um escorregador e uma piscininha num pedaço de grama. Depois vêm a piscina de ondas, o rio lento e a torre de saltos, e um dia um navio pirata, um vulcão e um arco-íris. Coloque espreguiçadeiras e guarda-sóis, plante palmeiras e acenda as tochas antes de anoitecer.

Os escorregadores fazem as curvas que você quiser. Trace um do alto da torre até a água e encaixe um túnel, um salto ou um redemoinho onde achar melhor. Pegue uma boia e teste. Os visitantes também descem, então espere uns esbarrões no caminho.

Vale a pena descobrir:
• Uma ilha de neve com pinheiros, pinguins e banhos quentes
• 24 patinhos de borracha que aparecem nas piscinas, do capitão ao ninja
• Pancadas de chuva, ondas de calor e noites em que as luzes se acendem
• O escorregador da semana, com a mesma torre para todos
• Medalhas, desejos dos visitantes e convidados VIP nos melhores parques

Salva-vidas, faxineiros e um mascote dão uma força. Amigos podem testar seu melhor escorregador com um código de amigo. Tudo na vertical, com uma mão só."""),
'nl-NL': ("Zwembaden, eendjes en sneeuw",
"Gasten dobberen in het golfslagbad, een eend met kapiteinspet verstopt zich bij het piratenschip en op het sneeuweiland dampen de bubbelbaden. Je park is open.",
"""Slippers aan, het park gaat zo open. De kleintjes wachten op het pierenbad, de tieners willen iets steilers en iemand heeft al gevraagd waar het ijs is.

Je begint met één glijbaan en een pierenbad op een lapje gras. Later komen er een golfslagbad, een stroomrivier en een duiktoren bij, en op een dag een piratenschip, een vulkaan en een regenboog. Zet ligbedden en parasols neer, plant palmen en steek de fakkels aan voordat het avond wordt.

De glijbanen buigen zoals jij dat wilt. Trek er een van de top van de toren tot in het water en zet een tunnel, een sprong of een draaikolk waar het goed voelt. Pak een zwemband en probeer hem uit. Je gasten glijden ook, dus reken op een paar botsingen.

Dit valt er te ontdekken:
• Een sneeuweiland met dennen, pinguïns en bubbelbaden
• 24 badeendjes die in je zwembaden opduiken, van de kapitein tot de ninja
• Regenbuien, hittegolven en avonden waarop de lampen aangaan
• De glijbaan van de week, met dezelfde toren voor iedereen
• Badges, wensen van gasten en vipbezoek in de mooiste parken

Badmeesters, schoonmakers en een mascotte helpen mee. Vrienden kunnen je beste glijbaan proberen met een vriendencode. Je speelt staand, met één hand."""),
'da': ("Pools, badeænder og en sneø",
"Gæsterne vugger i bølgebassinet, en and med kaptajnskasket gemmer sig ved piratskibet, og på sneøen damper de varme bade. På med klipklapperne, parken er åben.",
"""På med klipklapperne, parken åbner snart. De mindste venter på soppebassinet, de unge vil have noget stejlere, og nogen har allerede spurgt, hvor isen er.

Du begynder med én rutsjebane og et soppebassin på et stykke græs. Senere kommer der et bølgebassin, en flod og et udspringstårn, og en dag et piratskib, en vulkan og en regnbue. Stil liggestole og parasoller frem, plant palmer, og tænd faklerne, før det bliver aften.

Rutsjebanerne svinger, som du vil. Træk en fra toppen af tårnet ned til vandet, og sæt en tunnel, et hop eller en hvirvel ind, hvor det føles rigtigt. Tag en badering, og prøv den. Gæsterne rutsjer også, så regn med et par skub undervejs.

Værd at finde:
• En sneø med grantræer, pingviner og varme bade
• 24 badeænder, der dukker op i bassinerne, fra kaptajnen til ninjaen
• Regnbyger, hedebølger og aftener, hvor lamperne tændes
• Ugens rutsjebane, med det samme tårn til alle
• Mærker, gæsternes ønsker og VIP-gæster i de flotteste parker

Livreddere, rengøringsfolk og en maskot hjælper til. Venner kan prøve din bedste rutsjebane med en vennekode. Du spiller på højkant, med én hånd."""),
'no': ("Basseng, badeender og en snøøy",
"Gjestene dupper i bølgebassenget, en and med kapteinslue gjemmer seg ved piratskipet, og på snøøya damper de varme badene. På med badetøflene, parken er åpen.",
"""På med badetøflene, parken åpner snart. De minste venter på plaskebassenget, ungdommene vil ha noe brattere, og noen har alt spurt hvor isen er.

Du begynner med én sklie og et plaskebasseng på en gressflekk. Senere kommer et bølgebasseng, en elv og et stupetårn, og en dag et piratskip, en vulkan og en regnbue. Sett ut solsenger og parasoller, plant palmer, og tenn faklene før det blir kveld.

Skliene svinger som du vil. Trekk en fra toppen av tårnet ned til vannet, og sett inn en tunnel, et hopp eller en virvel der det føles riktig. Ta en badering og prøv den. Gjestene sklir også, så regn med noen dytt underveis.

Verdt å finne:
• En snøøy med grantrær, pingviner og varme bad
• 24 badeender som dukker opp i bassengene, fra kapteinen til ninjaen
• Regnbyger, hetebølger og kvelder når lampene tennes
• Ukens sklie, med samme tårn for alle
• Merker, gjestenes ønsker og VIP-gjester i de fineste parkene

Badevakter, renholdere og en maskot hjelper til. Venner kan prøve den beste sklien din med en vennekode. Du spiller stående, med én hånd."""),
'fi': ("Altaita, ankkoja ja lumisaari",
"Vieraat kelluvat aaltoaltaassa, kapteenilakkinen ankka piileskelee merirosvolaivan luona ja lumisaarella höyryävät kuumat altaat. Puistosi on auki.",
"""Varvassandaalit jalkaan, puisto avataan pian. Pienimmät odottavat kahluuallasta, teinit haluavat jotain jyrkempää, ja joku on jo kysynyt, mistä saa jäätelöä.

Aloitat yhdestä liukumäestä ja kahluualtaasta nurmikon palalla. Myöhemmin tulevat aaltoallas, virtausjoki ja hyppytorni, ja eräänä päivänä merirosvolaiva, tulivuori ja sateenkaari. Laita esiin aurinkotuoleja ja varjoja, istuta palmuja ja sytytä soihdut ennen iltaa.

Mäet kaartuvat juuri niin kuin haluat. Vedä mäki tornin huipulta veteen ja lisää tunneli, hyppy tai pyörre sinne, missä se tuntuu hyvältä. Ota uimarengas ja kokeile. Vieraatkin laskevat, joten varaudu muutamaan tönäisyyn.

Löydettävää:
• Lumisaari, jolla on kuusia, pingviinejä ja kuumia altaita
• 24 kylpyankkaa, jotka ilmestyvät altaisiin, kapteenista ninjaan
• Sadekuuroja, helleaaltoja ja iltoja, jolloin lamput syttyvät
• Viikon liukumäki, jossa kaikilla on sama torni
• Merkkejä, vieraiden toiveita ja VIP-vieraita hienoimmissa puistoissa

Uimavalvojat, siivoojat ja maskotti auttavat. Kaverit voivat kokeilla parasta mäkeäsi kaverikoodilla. Pelaat pystyasennossa, yhdellä kädellä."""),
'pl': ("Baseny, kaczki i śnieżna wyspa",
"Goście kołyszą się w basenie z falami, kaczka w czapce kapitana chowa się przy statku pirackim, a na śnieżnej wyspie parują gorące kąpiele. Park jest otwarty.",
"""Klapki na nogi, park zaraz się otwiera. Najmłodsi czekają na brodzik, nastolatki chcą czegoś bardziej stromego, a ktoś już zapytał, gdzie są lody.

Zaczynasz od jednej zjeżdżalni i brodzika na kawałku trawnika. Potem pojawiają się basen z falami, rwąca rzeka i wieża do skoków, a pewnego dnia statek piracki, wulkan i tęcza. Rozstaw leżaki i parasole, posadź palmy i zapal pochodnie, zanim nadejdzie wieczór.

Zjeżdżalnie skręcają tak, jak chcesz. Poprowadź jedną ze szczytu wieży aż do wody i wstaw tunel, skok lub wir tam, gdzie pasuje. Weź koło i wypróbuj ją. Goście też zjeżdżają, więc spodziewaj się kilku zderzeń.

Warto odkryć:
• Śnieżną wyspę z choinkami, pingwinami i gorącymi kąpielami
• 24 gumowe kaczki, które pojawiają się w basenach, od kapitana po ninję
• Ulewy, fale upałów i wieczory, gdy zapalają się lampy
• Zjeżdżalnię tygodnia, z tą samą wieżą dla wszystkich
• Odznaki, życzenia gości i wizyty VIP w najładniejszych parkach

Ratownicy, sprzątacze i maskotka pomagają. Znajomi mogą wypróbować twoją najlepszą zjeżdżalnię dzięki kodowi znajomego. Grasz w pionie, jedną ręką."""),
'tr': ("Havuzlar, ördekler, kar adası",
"Konuklar dalga havuzunda salınıyor, kaptan şapkalı bir ördek korsan gemisinin yanında saklanıyor, kar adasında sıcak havuzlar tütüyor. Parkın açık.",
"""Terlikleri giy, park birazdan açılıyor. Küçükler çocuk havuzunu bekliyor, gençler daha dik bir şey istiyor ve biri çoktan dondurmanın yerini sordu.

Bir parça çimende tek kaydırak ve küçük bir havuzla başlarsın. Sonra dalga havuzu, tembel nehir ve atlama kulesi gelir, bir gün de korsan gemisi, yanardağ ve gökkuşağı. Şezlongları ve şemsiyeleri yerleştir, palmiye dik ve akşam olmadan meşaleleri yak.

Kaydıraklar senin istediğin gibi kıvrılır. Kulenin tepesinden suya kadar bir tane çek, uygun gördüğün yere tünel, atlayış ya da girdap ekle. Bir simit al ve dene. Konukların da kayıyor, yolda birkaç çarpışma olabilir.

Keşfedilecekler:
• Çam ağaçları, penguenler ve sıcak havuzlarla bir kar adası
• Havuzlarında beliren 24 lastik ördek, kaptandan ninjaya
• Sağanaklar, sıcak dalgaları ve lambaların yandığı akşamlar
• Herkes için aynı kuleyle haftanın kaydırağı
• Rozetler, konuk dilekleri ve en güzel parklara gelen VIP konuklar

Cankurtaranlar, temizlikçiler ve bir maskot yardım eder. Arkadaşların, arkadaş koduyla en iyi kaydırağını deneyebilir. Dikey ekranda, tek elle oynanır."""),
'id': ("Kolam, bebek & pulau salju",
"Tamu mengapung di kolam ombak, bebek bertopi kapten bersembunyi dekat kapal bajak laut, dan di pulau salju kolam air hangat mengepul. Tamanmu sudah buka.",
"""Pakai sandal jepitmu, taman segera buka. Anak kecil menunggu kolam dangkal, remaja mau yang lebih curam, dan sudah ada yang bertanya di mana es krimnya.

Kamu mulai dengan satu seluncuran dan kolam dangkal di sepetak rumput. Nanti ada kolam ombak, sungai arus, dan menara loncat, lalu suatu hari kapal bajak laut, gunung api, dan pelangi. Tata kursi santai dan payung, tanam palem, dan nyalakan obor sebelum malam.

Seluncuran berkelok sesuai keinginanmu. Tarik satu dari puncak menara sampai ke air, lalu pasang terowongan, lompatan, atau pusaran di tempat yang pas. Ambil ban renang dan coba sendiri. Tamumu juga meluncur, jadi bersiaplah untuk sedikit senggolan.

Yang bisa ditemukan:
• Pulau salju dengan pohon cemara, penguin, dan kolam air hangat
• 24 bebek karet yang muncul di kolammu, dari kapten sampai ninja
• Hujan, gelombang panas, dan malam saat lampu menyala
• Seluncuran minggu ini, dengan menara yang sama untuk semua
• Lencana, keinginan tamu, dan tamu VIP di taman terbaik

Penjaga kolam, petugas kebersihan, dan maskot ikut membantu. Teman bisa mencoba seluncuran terbaikmu dengan kode teman. Dimainkan tegak, dengan satu tangan."""),
'ms': ("Kolam, itik & pulau salji",
"Tetamu terapung di kolam ombak, itik bertopi kapten bersembunyi dekat kapal lanun, dan kolam panas berwap di pulau salji. Taman anda sudah dibuka.",
"""Pakai selipar, taman akan dibuka sebentar lagi. Si kecil menunggu kolam cetek, remaja mahukan yang lebih curam, dan ada yang sudah bertanya di mana aiskrim.

Anda bermula dengan satu gelongsor dan kolam cetek di atas sebidang rumput. Kemudian ada kolam ombak, sungai arus dan menara terjun, dan suatu hari nanti kapal lanun, gunung berapi dan pelangi. Susun kerusi santai dan payung, tanam pokok palma, dan nyalakan obor sebelum petang.

Gelongsor membelok ikut kemahuan anda. Tarik satu dari puncak menara hingga ke air, kemudian pasang terowong, lompatan atau pusaran di tempat yang sesuai. Ambil pelampung dan cuba sendiri. Tetamu juga meluncur, jadi bersedialah untuk sedikit perlanggaran.

Untuk ditemui:
• Pulau salji dengan pokok pain, penguin dan kolam panas
• 24 itik getah yang muncul di kolam anda, daripada kapten hingga ninja
• Hujan, gelombang haba dan petang apabila lampu menyala
• Gelongsor minggu ini, dengan menara yang sama untuk semua
• Lencana, permintaan tetamu dan tetamu VIP di taman tercantik

Penyelamat, tukang cuci dan maskot turut membantu. Rakan boleh mencuba gelongsor terbaik anda dengan kod rakan. Dimainkan secara menegak, dengan sebelah tangan."""),
}
fel = 0
for k, (sub, promo, text) in N.items():
    f = f"{R}/appstore{'-' + k if k else ''}.md"
    s = open(f, encoding='utf-8', newline='').read()
    nl = '\r\n' if '\r\n' in s else '\n'
    t = s.replace('\r\n', '\n')
    def block(namn):
        return re.search(r'(\*\*' + namn + r'\*\*[^\n]*\n```\n)([\s\S]*?)(\n```)', t)
    st = block('Description').group(2).split('\n\n')
    kop = st[-1] if ':' in st[-1] else st[-2]   # stycket «No ads … Optional purchases: …», språkraden kan stå efter
    ny = text + '\n\n' + kop
    for namn, varde, tak in (('Subtitle', sub, 30), ('Promotional Text', promo, 170), ('Description', ny, 4000)):
        if len(varde) > tak:
            print('FÖR LÅNG', k or 'sv', namn, len(varde)); fel = 1
        m = block(namn)
        t = t[:m.start(2)] + varde + t[m.end(2):]
    print(k or 'sv', len(sub), len(promo), len(ny), '|', kop[:70])
    if not fel:
        open(f, 'w', encoding='utf-8', newline='').write(t.replace('\n', nl))
print('klart' if not fel else 'RÄTTA')
