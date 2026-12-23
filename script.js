// Hádací hra: klikni na telefon, který je podle tebe rychlejší.
// Tohle je Pipových ~30 % – motor hry. Data, texty a další sekce
// doplňuje Dominik (viz TODO), aby explorable byl jeho práce.
//
// TODO (Dominik):
// - dosadit vlastní data do pole "kola" (jména a čísla z overena-data.md)
// - napsat vlastní texty výsledků (spravneText / spatneText)
// - přidat posuvník rozpočtu a další sekce podle plan.md

// Každé kolo = jedna dvojice telefonů. Hodnota = Geekbench skóre.
const kola = [
  {
    a: { jmeno: "iPhone 11", hodnota: 1707 },
    b: { jmeno: "Redmi Note 14", hodnota: 725 },
  },
  {
    a: { jmeno: "iPhone XS", hodnota: 1306 },
    b: { jmeno: "Galaxy A16 5G", hodnota: 965 },
  },
  {
    a: { jmeno: "OnePlus 8 Pro", hodnota: 1132 },
    b: { jmeno: "Galaxy A17 5G", hodnota: 723 },
  },
  {
    a: { jmeno: "Galaxy S10", hodnota: 839 },
    b: { jmeno: "Galaxy A16 5G", hodnota: 965 },
  },
];

let indexKola = 0;
let skore = 0;
let odhaleno = false;

const kartaA = document.getElementById("karta-a");
const kartaB = document.getElementById("karta-b");
const vysledek = document.getElementById("vysledek");
const dalsi = document.getElementById("dalsi");

function zobrazKolo() {
  const kolo = kola[indexKola];
  odhaleno = false;
  document.querySelector("#karta-a .jmeno").textContent = kolo.a.jmeno;
  document.querySelector("#karta-b .jmeno").textContent = kolo.b.jmeno;
  document.getElementById("vypln-a").style.width = "0";
  document.getElementById("vypln-b").style.width = "0";
  document.getElementById("hodnota-a").textContent = "";
  document.getElementById("hodnota-b").textContent = "";
  vysledek.textContent = "";
  dalsi.hidden = true;
}

function odhal(vybrana) {
  if (odhaleno) return; // druhé kliknutí už skóre nemění
  odhaleno = true;
  const kolo = kola[indexKola];
  const max = Math.max(kolo.a.hodnota, kolo.b.hodnota);
  document.getElementById("vypln-a").style.width =
    (kolo.a.hodnota / max) * 100 + "%";
  document.getElementById("vypln-b").style.width =
    (kolo.b.hodnota / max) * 100 + "%";
  document.getElementById("hodnota-a").textContent = kolo.a.hodnota;
  document.getElementById("hodnota-b").textContent = kolo.b.hodnota;

  const spravne =
    (vybrana === "a" && kolo.a.hodnota >= kolo.b.hodnota) ||
    (vybrana === "b" && kolo.b.hodnota >= kolo.a.hodnota);
  if (spravne) skore++;

  // TODO (Dominik): vlastní text výsledku místo TODO
  const spravneText = "Přesně tak";
  const spatneText = "Novější neznamená rychlejší";
  vysledek.textContent =
    (spravne ? spravneText : spatneText) +
    " (" + skore + "/" + (indexKola + 1) + ")";
  dalsi.hidden = indexKola >= kola.length - 1;
}

kartaA.addEventListener("click", () => odhal("a"));
kartaB.addEventListener("click", () => odhal("b"));

dalsi.addEventListener("click", () => {
  indexKola++;
  zobrazKolo();
});

zobrazKolo();

// Tažení dekorativních symbolů v pozadí (myš i dotyk).
// Automatický pohyb dál řídí CSS, včetně prefers-reduced-motion.
document.querySelectorAll(".pozadi-symboly .symbol").forEach((symbol) => {
  symbol.addEventListener("dragstart", (udalost) => udalost.preventDefault());
  symbol.addEventListener("pointerdown", (udalost) => {
    udalost.preventDefault();
    symbol.classList.add("tahani");
    const ramecek = symbol.getBoundingClientRect();
    const posunX = udalost.clientX - ramecek.left;
    const posunY = udalost.clientY - ramecek.top;
    const deltaX = ramecek.left - symbol.offsetLeft;
    const deltaY = ramecek.top - symbol.offsetTop;
    symbol.setPointerCapture(udalost.pointerId);

    function pohyb(e) {
      const maxX = Math.max(window.innerWidth - symbol.offsetWidth, 0);
      const maxY = Math.max(window.innerHeight - symbol.offsetHeight, 0);
      const x = Math.min(Math.max(e.clientX - posunX, 0), maxX);
      const y = Math.min(Math.max(e.clientY - posunY, 0), maxY);
      symbol.style.left = (x - deltaX) + "px";
      symbol.style.top = (y - deltaY) + "px";
      symbol.style.right = "auto";
      symbol.style.bottom = "auto";
    }

    function konec() {
      symbol.classList.remove("tahani");
      symbol.removeEventListener("pointermove", pohyb);
      symbol.removeEventListener("pointerup", konec);
      symbol.removeEventListener("pointercancel", konec);
    }

    symbol.addEventListener("pointermove", pohyb);
    symbol.addEventListener("pointerup", konec);
    symbol.addEventListener("pointercancel", konec);
  });
});

// Minimalizace hry (data ani logika skóre se nemění)
const hraSekce = document.getElementById("hra");
const hraPrepinac = document.getElementById("hra-prepinac");
const konecneSkore = document.getElementById("konecne-skore");
let hraDokoncena = false;
function nastavMinimalizaci(min) {
  hraSekce.classList.toggle("minimalizovana", min);
  hraPrepinac.setAttribute("aria-expanded", String(!min));
  hraPrepinac.textContent = min ? (hraDokoncena ? "Rozbalit a hrát znovu" : "Rozbalit") : "Minimalizovat";
}
hraPrepinac.addEventListener("click", () => {
  const min = hraSekce.classList.contains("minimalizovana");
  if (min && hraDokoncena) {
    hraDokoncena = false;
    konecneSkore.hidden = true;
    indexKola = 0;
    skore = 0;
    zobrazKolo();
  }
  nastavMinimalizaci(!min);
});
[kartaA, kartaB].forEach((karta) => karta.addEventListener("click", () => {
  if (odhaleno && indexKola === kola.length - 1 && !hraDokoncena) {
    hraDokoncena = true;
    konecneSkore.textContent = "Konečné skóre: " + skore + " / " + kola.length;
    konecneSkore.hidden = false;
    setTimeout(() => nastavMinimalizaci(true), 1600);
  }
}));

// Rozpočet: TODO (Dominik) texty si přepiš vlastními slovy a ověř
// přesné kapacity baterií a roky podpory; Geekbench je ze hry výše.
const rozpocetData = [
  [3000,
    "<h3>Starý flagship z bazaru</h3><ul><li>iPhone XS – Geekbench 1306, iPhone 11 – 1707, Galaxy S20</li><li>Baterie: zkontroluj zdraví, může být opotřebená</li><li>Podpora: kratší než u nového telefonu</li></ul>",
    "<h3>Nový budget</h3><ul><li>Redmi Note 14 v akci – Geekbench 725</li><li>Baterie: nová, plná kapacita</li><li>Podpora: delší aktualizace a záruka</li></ul>"],
  [5000,
    "<h3>Starý flagship z bazaru</h3><ul><li>iPhone 11 – Geekbench 1707, OnePlus 8 Pro – 1132</li><li>Baterie: záleží na kusu, chtěj dobrý stav</li><li>Podpora: kratší než u nového telefonu</li></ul>",
    "<h3>Nový budget</h3><ul><li>Galaxy A16 5G – Geekbench 965</li><li>Baterie: nová, plná kapacita</li><li>Podpora: delší aktualizace a záruka</li></ul>"],
  [7000,
    "<h3>Lepší kusy starých flagshipů</h3><ul><li>iPhone 11 – Geekbench 1707, iPhone XS – 1306, OnePlus 8 Pro – 1132, Galaxy S10 – 839</li><li>Baterie: za tyhle peníze chtěj ověřený dobrý stav</li><li>Podpora: kratší než u nového telefonu</li></ul>",
    "<h3>Nový budget</h3><ul><li>Galaxy A17 5G za 6 490 Kč – Geekbench 723</li><li>Baterie: nová, plná kapacita</li><li>Podpora: delší aktualizace a záruka</li></ul>"]
];
const rozpocetSlider = document.getElementById("rozpocet-slider");
const rozpocetHodnota = document.getElementById("rozpocet-hodnota");
const rozpocetVypis = document.getElementById("rozpocet-vypis");
function zobrazRozpocet() {  if (window.telefonyNacteny) return;
  const castka = Number(rozpocetSlider.value);
  rozpocetHodnota.textContent = castka.toLocaleString("cs-CZ") + " Kč";
  const uroven = rozpocetData.find((d) => castka <= d[0]) || rozpocetData[rozpocetData.length - 1];
  rozpocetVypis.innerHTML = "<div>" + uroven[1] + "</div><div>" + uroven[2] + "</div>";
}
rozpocetSlider.addEventListener("input", zobrazRozpocet);
zobrazRozpocet();

// Hlasování v závěru (počítadlo jen v tomto prohlížeči)
const hlasyEl = document.getElementById("hlasy");
let hlasy = { stary: 0, novy: 0 };
try { hlasy = JSON.parse(localStorage.getItem("hlasy")) || hlasy; } catch (e) {}
function zobrazHlasy() {
  hlasyEl.textContent = "Starší flagship: " + hlasy.stary + " hlasů · Nový budget: " + hlasy.novy + " hlasů";
}
document.querySelectorAll(".volba").forEach((tlacitko) => {
  tlacitko.addEventListener("click", () => {
    hlasy[tlacitko.dataset.volba]++;
    try { localStorage.setItem("hlasy", JSON.stringify(hlasy)); } catch (e) {}
    zobrazHlasy();
  });
});
zobrazHlasy();

// Rozpočet z telefony.json (152 telefonů); při selhání fetch
// zůstává původní statický obsah z zobrazRozpocet() jako záloha.
let telefonyData = null;
function radekTelefonu(t) {
  const cena = Number(t.cena_kc).toLocaleString("cs-CZ") + " Kč" + (t.cena_typ ? " (" + t.cena_typ + ")" : "");
  const baterie = t.baterie_mah ? Number(t.baterie_mah).toLocaleString("cs-CZ") + " mAh" : "baterie neuvedena";
  return "<li><strong>" + t.nazev + "</strong> (" + t.rok + ") – Geekbench " + t.geekbench6_single + ", " + cena + ", " + baterie + ", podpora: " + (t.podpora || "neuvedena") + "</li>";
}
function zobrazTelefony() {
  if (!telefonyData) return;
  const castka = Number(rozpocetSlider.value);
  rozpocetHodnota.textContent = castka.toLocaleString("cs-CZ") + " Kč";
  const vRozpoctu = telefonyData.filter((t) => Number(t.cena_kc) <= castka);
  const nejlepsi = (typ, nadpis) => {
    const top = vRozpoctu
      .filter((t) => String(t.typ).toLowerCase().includes(typ))
      .sort((a, b) => Number(b.geekbench6_single) - Number(a.geekbench6_single))[0];
    return "<div><h3>" + nadpis + "</h3>" + (top ? "<ol>" + radekTelefonu(top) + "</ol>" : "<p>Žádný telefon v rozpočtu.</p>") + "</div>";
  };
  rozpocetVypis.innerHTML =
    "<p style=\"grid-column:1/-1;font-weight:800\">V rozpočtu je " + vRozpoctu.length + " z " + telefonyData.length + " telefonů.</p>" +
    nejlepsi("flagship", "Starší flagship") + nejlepsi("budget", "Nový budget");
}
fetch("telefony.json", { cache: "no-store" })
  .then((odpoved) => { if (!odpoved.ok) throw new Error(odpoved.status); return odpoved.json(); })
  .then((data) => {
    telefonyData = Array.isArray(data) ? data : data.telefony;
    window.telefonyNacteny = true;
    zobrazTelefony();
  })
  .catch(() => { telefonyData = null; });
rozpocetSlider.addEventListener("input", zobrazTelefony);

// Přepínač jazyka CZ | More (EN, RU, PL, DE, ES, FR)
const jazykyPoradi = ["en", "ru", "pl", "de", "es", "fr"];
const preklady = [
["🇨🇿 Jsem Čech","🇨🇿 Made by a Czech","🇨🇿 Я чех","🇨🇿 Jestem Czechem","🇨🇿 Ich bin Tscheche","🇨🇿 Soy checo","🇨🇿 Je suis tchèque"],
["Levný moderní telefon? NE! Starší flagship.","A cheap modern phone? NO! An older flagship.","Дешёвый современный телефон? НЕТ! Старый флагман.","Tani nowoczesny telefon? NIE! Starszy flagowiec.","Ein günstiges modernes Telefon? NEIN! Ein älteres Flaggschiff.","¿Un teléfono moderno barato? ¡NO! Un flagship más antiguo.","Un téléphone moderne pas cher ? NON ! Un ancien flagship."],
["Představ si to takhle: máš novou bramboru, která je neuvařená a drahá. Pak vidíš, že babička přes ulici prodává bramboru uvařenou — sice starší, ale o dost levnější. Vybereš si ji, protože je obecně výhodnější.","Imagine it like this: you have a new potato that is uncooked and expensive. Then you see that the grandma across the street is selling a cooked potato — older, but much cheaper. You choose it because it is better value overall.","Представь себе так: у тебя есть новая картофелина, сырая и дорогая. Потом ты видишь, что бабушка через улицу продаёт варёную картофелину — постарше, но намного дешевле. Ты выбираешь её, потому что в целом это выгоднее.","Wyobraź to sobie tak: masz nowego ziemniaka, który jest nieugotowany i drogi. Potem widzisz, że babcia z naprzeciwka sprzedaje ugotowanego ziemniaka — starszego, ale znacznie tańszego. Wybierasz go, bo ogólnie bardziej się opłaca.","Stell es dir so vor: Du hast eine neue Kartoffel, die ungekocht und teuer ist. Dann siehst du, dass die Oma gegenüber eine gekochte Kartoffel verkauft — älter, aber viel günstiger. Du wählst sie, weil sie insgesamt das bessere Angebot ist.","Imagínalo así: tienes una patata nueva, cruda y cara. Luego ves que la abuela de enfrente vende una patata cocida, más vieja, pero mucho más barata. La eliges porque, en general, sale más a cuenta.","Imagine la chose ainsi : tu as une nouvelle pomme de terre, crue et chère. Puis tu vois que la grand-mère d'en face vend une pomme de terre cuite, plus vieille, mais bien moins chère. Tu la choisis parce qu'elle est globalement plus avantageuse."],
["Který je v benchmarku lepší?","Which one is better in the benchmark?","Какой лучше в бенчмарке?","Który jest lepszy w benchmarku?","Welches ist im Benchmark besser?","¿Cuál es mejor en el benchmark?","Lequel est meilleur au benchmark ?"],
["Minimalizovat","Minimize","Свернуть","Minimalizuj","Minimieren","Minimizar","Réduire"],
["Rozbalit","Expand","Развернуть","Rozwiń","Erweitern","Expandir","Développer"],
["Rozbalit a hrát znovu","Expand and play again","Развернуть и играть снова","Rozwiń i zagraj ponownie","Erweitern und erneut spielen","Expandir y jugar de nuevo","Développer et rejouer"],
["Další kolo","Next round","Следующий раунд","Następna runda","Nächste Runde","Siguiente ronda","Manche suivante"],
["Kolik dáš, tolik dostaneš. Ale co?","You get what you pay for. But do you?","Сколько заплатишь, столько и получишь. Но так ли это?","Dostajesz to, za co płacisz. Ale czy na pewno?","Du bekommst, wofür du zahlst. Aber wirklich?","Recibes lo que pagas. ¿Pero de verdad?","On en a pour son argent. Mais vraiment ?"],
["Rozpočet:","Budget:","Бюджет:","Budżet:","Budget:","Presupuesto:","Budget :"],
["Starší flagship","Older flagship","Старый флагман","Starszy flagowiec","Älteres Flaggschiff","Flagship más antiguo","Ancien flagship"],
["Nový budget","New budget","Новый бюджетный","Nowy budżetowy","Neues Budget-Handy","Nuevo económico","Nouveau budget"],
["Starý flagship z bazaru","Old flagship, second-hand","Старый флагман с рук","Stary flagowiec z drugiej ręki","Altes Flaggschiff, gebraucht","Flagship antiguo de segunda mano","Ancien flagship d'occasion"],
["Lepší kusy starých flagshipů","Better examples of old flagships","Лучшие экземпляры старых флагманов","Lepsze egzemplarze starych flagowców","Bessere Exemplare alter Flaggschiffe","Mejores ejemplares de flagships antiguos","Meilleurs exemplaires d'anciens flagships"],
["Žádný telefon v rozpočtu.","No phone within budget.","Нет телефона в рамках бюджета.","Brak telefonu w budżecie.","Kein Telefon im Budget.","Ningún teléfono dentro del presupuesto.","Aucun téléphone dans le budget."],
["Baterie: zkontroluj zdraví, může být opotřebená","Battery: check its health, it may be worn","Батарея: проверь её состояние, она может быть изношена","Bateria: sprawdź jej kondycję, może być zużyta","Akku: prüfe seinen Zustand, er kann abgenutzt sein","Batería: comprueba su estado, puede estar desgastada","Batterie : vérifie son état, elle peut être usée"],
["Podpora: kratší než u nového telefonu","Support: shorter than with a new phone","Поддержка: короче, чем у нового телефона","Wsparcie: krótsze niż w nowym telefonie","Support: kürzer als bei einem neuen Telefon","Soporte: más corto que en un teléfono nuevo","Support : plus court que sur un téléphone neuf"],
["Baterie: nová, plná kapacita","Battery: new, full capacity","Батарея: новая, полная ёмкость","Bateria: nowa, pełna pojemność","Akku: neu, volle Kapazität","Batería: nueva, capacidad completa","Batterie : neuve, pleine capacité"],
["Podpora: delší aktualizace a záruka","Support: longer updates and a warranty","Поддержка: дольше обновления и гарантия","Wsparcie: dłuższe aktualizacje i gwarancja","Support: längere Updates und Garantie","Soporte: actualizaciones más largas y garantía","Support : mises à jour plus longues et garantie"],
["Baterie: záleží na kusu, chtěj dobrý stav","Battery: depends on the example, look for a good one","Батарея: зависит от экземпляра, ищи хороший","Bateria: zależy od egzemplarza, szukaj dobrego","Akku: hängt vom Exemplar ab, nimm ein gutes","Batería: depende del ejemplar, busca uno bueno","Batterie : cela dépend de l'exemplaire, choisis-en un bon"],
["Baterie: za tyhle peníze chtěj ověřený dobrý stav","Battery: for this money, insist on verified good condition","Батарея: за эти деньги требуй проверенное хорошее состояние","Bateria: za te pieniądze wymagaj sprawdzonego dobrego stanu","Akku: verlange für dieses Geld einen geprüften guten Zustand","Batería: por este dinero, exige un buen estado comprobado","Batterie : pour ce prix, exige un bon état vérifié"],
["Někdy neznamená new is good, občas je lepší old is gold","Sometimes new isn't good, sometimes old is gold","Иногда новое — не значит хорошее, иногда старое — золото","Czasem nowe nie znaczy dobre, czasem stare to złoto","Manchmal ist neu nicht gut, manchmal ist alt Gold","A veces lo nuevo no es bueno, a veces lo viejo es oro","Parfois, le neuf n'est pas bon, parfois l'ancien vaut de l'or"],
["Čip","Chip","Чип","Chip","Chip","Chip","Puce"],
["Starý flagship bývá rychlejší: iPhone 11 má Geekbench 1707, nové budgety ve hře 723–965. Nový budget zase bývá úspornější.","An old flagship is usually faster: the iPhone 11 scores 1707 in Geekbench, the new budget phones in the game score 723–965. A new budget phone is usually more efficient, though.","Старый флагман обычно быстрее: у iPhone 11 Geekbench 1707, у новых бюджетных телефонов в игре 723–965. Новый бюджетный зато обычно экономичнее.","Stary flagowiec jest zwykle szybszy: iPhone 11 ma Geekbench 1707, nowe budżetowe telefony w grze 723–965. Nowy budżetowy jest za to zwykle oszczędniejszy.","Ein altes Flaggschiff ist meist schneller: Das iPhone 11 erreicht Geekbench 1707, die neuen Budget-Handys im Spiel 723–965. Ein neues Budget-Handy ist dafür meist sparsamer.","Un flagship antiguo suele ser más rápido: el iPhone 11 tiene 1707 en Geekbench, los nuevos económicos del juego 723–965. Un económico nuevo, en cambio, suele gastar menos.","Un ancien flagship est généralement plus rapide : l'iPhone 11 obtient 1707 au Geekbench, les nouveaux budgets du jeu 723–965. Un nouveau budget est en revanche généralement plus économe."],
["Úložiště","Storage","Память","Pamięć","Speicher","Almacenamiento","Stockage"],
["U bazarového flagshipu záleží na variantě, kterou koupíš. U nového budgetu si ověř velikost úložiště i slot na kartu u konkrétního modelu.","With a second-hand flagship, it depends on the variant you buy. With a new budget phone, check the storage size and card slot on the exact model.","У флагманa с рук всё зависит от варианта, который ты купишь. У нового бюджетного проверь объём памяти и слот для карты у конкретной модели.","Przy flagowcu z drugiej ręki zależy to od wariantu, który kupisz. Przy nowym budżetowym sprawdź rozmiar pamięci i slot na kartę w konkretnym modelu.","Bei einem gebrauchten Flaggschiff hängt es von der Variante ab, die du kaufst. Bei einem neuen Budget-Handy prüfe Speichergröße und Kartenslot beim konkreten Modell.","En un flagship de segunda mano depende de la variante que compres. En un económico nuevo, comprueba el almacenamiento y la ranura para tarjeta en el modelo concreto.","Pour un flagship d'occasion, cela dépend de la variante que tu achètes. Pour un nouveau budget, vérifie le stockage et l'emplacement de carte sur le modèle exact."],
["Baterie","Battery","Батарея","Bateria","Akku","Batería","Batterie"],
["Tady vyhrává nový budget: baterie je nová a v záruce. U starého flagshipu může být opotřebená, proto kontroluj její zdraví.","The new budget phone wins here: its battery is new and under warranty. An old flagship's battery may be worn, so check its health.","Здесь выигрывает новый бюджетный: батарея новая и на гарантии. У старого флагмана она может быть изношена, поэтому проверяй её состояние.","Tu wygrywa nowy budżetowy: bateria jest nowa i na gwarancji. W starym flagowcu może być zużyta, więc sprawdzaj jej kondycję.","Hier gewinnt das neue Budget-Handy: Der Akku ist neu und unter Garantie. Bei einem alten Flaggschiff kann er abgenutzt sein, prüfe also seinen Zustand.","Aquí gana el económico nuevo: la batería es nueva y está en garantía. En un flagship antiguo puede estar desgastada, así que comprueba su estado.","Ici, le nouveau budget gagne : sa batterie est neuve et sous garantie. Sur un ancien flagship, elle peut être usée, vérifie donc son état."],
["Aktualizace","Updates","Обновления","Aktualizacje","Updates","Actualizaciones","Mises à jour"],
["Tady vyhrává nový budget: delší podpora a záruka. Starý flagship má podporu kratší, někdy už skončila.","The new budget phone wins here: longer support and a warranty. An old flagship has shorter support, and sometimes it has already ended.","Здесь выигрывает новый бюджетный: дольше поддержка и гарантия. У старого флагмана поддержка короче, а иногда уже закончилась.","Tu wygrywa nowy budżetowy: dłuższe wsparcie i gwarancja. Stary flagowiec ma krótsze wsparcie, czasem już zakończone.","Hier gewinnt das neue Budget-Handy: längerer Support und Garantie. Ein altes Flaggschiff hat kürzeren Support, manchmal ist er schon vorbei.","Aquí gana el económico nuevo: soporte más largo y garantía. Un flagship antiguo tiene un soporte más corto, y a veces ya ha terminado.","Ici, le nouveau budget gagne : support plus long et garantie. Un ancien flagship a un support plus court, parfois déjà terminé."],
["Levné nové modely jako Galaxy A16 5G a A17 5G umí 5G. iPhone XS, iPhone 11 a základní Galaxy S10 ho nemají, OnePlus 8 Pro ano.","Cheap new models like the Galaxy A16 5G and A17 5G support 5G. The iPhone XS, iPhone 11 and the basic Galaxy S10 don't, the OnePlus 8 Pro does.","Дешёвые новые модели, такие как Galaxy A16 5G и A17 5G, поддерживают 5G. iPhone XS, iPhone 11 и базовый Galaxy S10 — нет, OnePlus 8 Pro — да.","Tanie nowe modele, takie jak Galaxy A16 5G i A17 5G, obsługują 5G. iPhone XS, iPhone 11 i podstawowy Galaxy S10 nie, OnePlus 8 Pro tak.","Günstige neue Modelle wie Galaxy A16 5G und A17 5G können 5G. iPhone XS, iPhone 11 und das Basis-Galaxy S10 nicht, das OnePlus 8 Pro schon.","Los modelos nuevos baratos como el Galaxy A16 5G y el A17 5G tienen 5G. El iPhone XS, el iPhone 11 y el Galaxy S10 básico no, el OnePlus 8 Pro sí.","Les nouveaux modèles pas chers comme les Galaxy A16 5G et A17 5G ont la 5G. Les iPhone XS, iPhone 11 et Galaxy S10 de base ne l'ont pas, le OnePlus 8 Pro oui."],
["Tak co si vybereš ty?","So, which will you choose?","Итак, что выберешь ты?","To co wybierzesz?","Also, was wählst du?","Entonces, ¿qué elegirás tú?","Alors, que choisiras-tu ?"],
["Vždy je to na člověku, kolik má zrovna rozpočet a jaký výkon potřebuje. Ve většině případů jde najít alternativa, která může být ve většině věcí lepší, ale většinou přichází s hodně háčky.","It always depends on the person, how much budget they have at the moment and how much performance they need. In most cases, you can find an alternative that can be better in most things, but it usually comes with a lot of catches.","Всё всегда зависит от человека: какой у него сейчас бюджет и какая производительность ему нужна. В большинстве случаев можно найти альтернативу, которая во многом может быть лучше, но обычно у неё много подводных камней.","Zawsze zależy to od człowieka: jaki ma akurat budżet i jakiej wydajności potrzebuje. W większości przypadków da się znaleźć alternatywę, która w większości rzeczy może być lepsza, ale zwykle wiąże się z wieloma haczykami.","Es hängt immer vom Menschen ab, wie viel Budget er gerade hat und wie viel Leistung er braucht. In den meisten Fällen lässt sich eine Alternative finden, die in den meisten Dingen besser sein kann, aber meist viele Haken hat.","Siempre depende de la persona, de cuánto presupuesto tenga en ese momento y de cuánto rendimiento necesite. En la mayoría de los casos se puede encontrar una alternativa que puede ser mejor en la mayoría de las cosas, pero suele venir con muchas pegas.","Cela dépend toujours de la personne, du budget qu'elle a à ce moment-là et des performances dont elle a besoin. Dans la plupart des cas, on peut trouver une alternative qui peut être meilleure sur la plupart des points, mais elle comporte généralement beaucoup de pièges."],
["Zdroje","Sources","Источники","Źródła","Quellen","Fuentes","Sources"],
["– výkon použitých telefonů","– performance of the phones used","– производительность использованных телефонов","– wydajność użytych telefonów","– Leistung der verwendeten Telefone","– rendimiento de los teléfonos utilizados","– performances des téléphones utilisés"],
["– specifikace telefonů","– phone specifications","– характеристики телефонов","– specyfikacje telefonów","– Telefonspezifikationen","– especificaciones de los teléfonos","– caractéristiques des téléphones"]
];
const nahrady = [
["speciální chlazení","special cooling","специальное охлаждение","specjalne chłodzenie","spezielle Kühlung","refrigeración especial","refroidissement spécial"],
["malé zvýšení skóre","a small score increase","небольшой рост результата","mały wzrost wyniku","wenig mehr Punkte","poca subida de puntuación","faible gain de score"],
["zvýšení skóre","score increase","рост результата","wzrost wyniku","mehr Punkte","subida de puntuación","gain de score"],
["za příplatek","for a surcharge","за доплату","za dopłatę","für einen Aufpreis","por un suplemento","pour un supplément"],
["keramické tělo","ceramic body","керамический корпус","ceramiczna obudowa","Keramikgehäuse","cuerpo de cerámica","boîtier en céramique"],
["kožené tělo","leather body","кожаный корпус","skórzana obudowa","Ledergehäuse","cuerpo de cuero","boîtier en cuir"],
["limitovaná edice","limited edition","ограниченная версия","edycja limitowana","limitierte Edition","edición limitada","édition limitée"],
["sběratelská edice","collector's edition","коллекционная версия","edycja kolekcjonerska","Sammleredition","edición de coleccionista","édition collector"],
["bezdrátové nabíjení","wireless charging","беспроводная зарядка","ładowanie bezprzewodowe","kabelloses Laden","carga inalámbrica","charge sans fil"],
["voděodolný","water-resistant","водостойкий","wodoodporny","wasserfest","resistente al agua","résistant à l'eau"],
["lepší fotoaparát","better camera","лучшая камера","lepszy aparat","bessere Kamera","mejor cámara","meilleur appareil photo"],
["větší baterie","bigger battery","больше батарея","większa bateria","größerer Akku","batería más grande","plus grosse batterie"],
["speciální","special","специальное","specjalne","spezielle","especial","spécial"],
["příplatek","surcharge","доплата","dopłata","Aufpreis","suplemento","supplément"],
["zvýšení","increase","рост","wzrost","Erhöhung","subida","gain"],
["keramické","ceramic","керамический","ceramiczna","Keramik","de cerámica","en céramique"],
["kožené","leather","кожаный","skórzana","Leder","de cuero","en cuir"],
["limitovaná","limited","ограниченная","limitowana","limitierte","limitada","limitée"],
["sběratelská","collector's","коллекционная","kolekcjonerska","Sammler","de coleccionista","collector"],
["zlatá","gold","золотая","złota","Gold","dorada","dorée"],
["stříbrná","silver","серебристая","srebrna","Silber","plateada","argentée"],
["černá","black","чёрная","czarna","Schwarz","negra","noire"],
["bílá","white","белая","biała","Weiß","blanca","blanche"],
["vylepšený","improved","улучшенный","ulepszony","verbessert","mejorado","amélioré"],
["silnější","more powerful","мощнее","mocniejszy","stärker","más potente","plus puissant"],
["rychlejší","faster","быстрее","szybszy","schneller","más rápido","plus rapide"],
["větší","bigger","больше","większy","größer","más grande","plus grand"],
["lepší","better","лучше","lepszy","besser","mejor","meilleur"],
["malé","small","небольшой","mały","wenig","poca","faible"],
["malý","small","небольшой","mały","klein","pequeño","petit"],
["velký","big","большой","duży","groß","grande","grand"],
["zdarma","free","бесплатно","za darmo","gratis","gratis","gratuit"],
["sleva","discount","скидка","rabat","Rabatt","descuento","remise"],
["luxusní edice přidá jen pár bodů Geekbench za tisíce korun navíc","the luxury edition adds only a few Geekbench points for thousands of crowns extra","люксовая версия добавляет лишь несколько баллов Geekbench за тысячи крон сверху","luksusowa edycja dodaje tylko kilka punktów Geekbench za tysiące koron więcej","die Luxus-Edition bringt nur wenige Geekbench-Punkte für tausende Kronen extra","la edición de lujo añade solo unos pocos puntos de Geekbench por miles de coronas más","l'édition de luxe n'ajoute que quelques points Geekbench pour des milliers de couronnes en plus"],
["navíc za tisíce korun","extra for thousands of crowns","сверху за тысячи крон","więcej za tysiące koron","extra für tausende Kronen","más por miles de coronas","en plus pour des milliers de couronnes"],
["aktualizace do cca","updates until around","обновления примерно до","aktualizacje mniej więcej do","Updates bis etwa","actualizaciones hasta aproximadamente","mises à jour jusqu'à environ"],
["luxusní edice přidá jen","the luxury edition adds only","люксовая версия добавляет лишь","luksusowa edycja dodaje tylko","die Luxus-Edition bringt nur","la edición de lujo añade solo","l'édition de luxe n'ajoute que"],
["titanové tělo","titanium body","титановый корпус","tytanowa obudowa","Titangehäuse","cuerpo de titanio","boîtier en titane"],
["luxusní edice","luxury edition","люксовая версия","luksusowa edycja","Luxus-Edition","edición de lujo","édition de luxe"],
["navíc za tisíce","extra for thousands","сверху за тысячи","więcej za tysiące","extra für tausende","más por miles","en plus pour des milliers"],
["blíží se ke konci","is coming to an end","подходит к концу","dobiega końca","geht zu Ende","está llegando a su fin","touche à sa fin"],
["přidá jen","adds only","добавляет лишь","dodaje tylko","bringt nur","añade solo","n'ajoute que"],
["titanové","titanium","титановый","tytanowa","Titan","de titanio","en titane"],
["luxusní","luxury","люксовая","luksusowa","Luxus","de lujo","de luxe"],
["edice","edition","версия","edycja","Edition","edición","édition"],
["tělo","body","корпус","obudowa","Gehäuse","cuerpo","boîtier"],
["končí","is ending","заканчивается","się kończy","endet","termina","se termine"],
["běží","ongoing","продолжается","trwa","läuft","en curso","en cours"],
["navíc","extra","сверху","więcej","extra","más","en plus"],
["tisíce","thousands","тысячи","tysiące","tausende","miles","des milliers"],
["korun","crowns","крон","koron","Kronen","coronas","couronnes"],
["podpora se blíží ke konci","support is coming to an end","поддержка подходит к концу","wsparcie dobiega końca","Support geht zu Ende","el soporte está llegando a su fin","le support touche à sa fin"],
["bez Google služeb","without Google services","без сервисов Google","bez usług Google","ohne Google-Dienste","sin servicios de Google","sans les services Google"],
["let aktualizací","years of updates","лет обновлений","lat aktualizacji","Jahre Updates","años de actualizaciones","ans de mises à jour"],
["aktualizace Androidu","Android updates","обновления Android","aktualizacje Androida","Android-Updates","actualizaciones de Android","mises à jour Android"],
["verzí Androidu","versions of Android","версий Android","wersji Androida","Android-Versionen","versiones de Android","versions d'Android"],
["verze Androidu","versions of Android","версии Android","wersje Androida","Android-Versionen","versiones de Android","versions d'Android"],
["let záplat","years of patches","лет патчей","lat łatek","Jahre Patches","años de parches","ans de correctifs"],
["konec podpory","end of support","конец поддержки","koniec wsparcia","Ende des Supports","fin del soporte","fin du support"],
["podpora běží","support ongoing","поддержка продолжается","wsparcie trwa","Support läuft","soporte en curso","support en cours"],
["podpora končí","support is ending","поддержка заканчивается","wsparcie się kończy","Support endet","el soporte termina","le support se termine"],
["podpora cca do","support until around","поддержка примерно до","wsparcie mniej więcej do","Support bis etwa","soporte hasta aproximadamente","support jusqu'à environ"],
["dle výrobce","depending on the manufacturer","в зависимости от производителя","zależnie od producenta","je nach Hersteller","según el fabricante","selon le fabricant"],
["dle regionu","depending on the region","в зависимости от региона","zależnie od regionu","je nach Region","según la región","selon la région"],
["bezpečnost","security","безопасность","bezpieczeństwo","Sicherheit","seguridad","sécurité"],
["záplaty","patches","патчи","łatki","Patches","parches","correctifs"],
["záplat","patches","патчей","łatek","Patches","parches","correctifs"],
["verzí","versions","версий","wersji","Versionen","versiones","versions"],
["verze","versions","версии","wersje","Versionen","versiones","versions"],
["Androidu","of Android","Android","Androida","Android","de Android","d'Android"],
["roky","years","года","lata","Jahre","años","ans"],
["let","years","лет","lat","Jahre","años","ans"],
["podpora","support","поддержка","wsparcie","Support","soporte","support"],
["cca","around","примерно","mniej więcej","etwa","aproximadamente","environ"],
["(skládací)","(foldable)","(складной)","(składany)","(faltbar)","(plegable)","(pliant)"],
["skládací","foldable","складной","składany","faltbar","plegable","pliant"],
["ohebný","foldable","гибкий","giętki","faltbar","flexible","flexible"],
["šíleně předražené","insanely overpriced","безумно дорого","szaleńczo przedrożone","wahnsinnig überteuert","locamente caro","follement trop cher"],
["předražené","overpriced","дорого","przedrożone","überteuert","caro","trop cher"],
["předražený","overpriced","дорогой","przedrożony","überteuert","caro","trop cher"],
["ŠÍLENĚ PŘEDRAŽENÝ BUDGET","INSANELY OVERPRICED BUDGET","БЕЗУМНО ДОРОГОЙ БЮДЖЕТНЫЙ","SZALEŃCZO PRZEDROŻONY BUDŻETOWY","WAHNSINNIG ÜBERTEUERTES BUDGET-HANDY","ECONÓMICO LOCAMENTE CARO","BUDGET FOLLEMENT TROP CHER"],
["ŠÍLENĚ PŘEDRAŽENÉ","INSANELY OVERPRICED","БЕЗУМНО ДОРОГО","SZALEŃCZO PRZEDROŻONE","WAHNSINNIG ÜBERTEUERT","LOCAMENTE CARO","FOLLEMENT TROP CHER"],
["ŠÍLENĚ PŘEDRAŽENÝ","INSANELY OVERPRICED","БЕЗУМНО ДОРОГОЙ","SZALEŃCZO PRZEDROŻONY","WAHNSINNIG ÜBERTEUERT","LOCAMENTE CARO","FOLLEMENT TROP CHER"],
["PŘEDRAŽENÉ","OVERPRICED","ДОРОГО","PRZEDROŻONE","ÜBERTEUERT","CARO","TROP CHER"],
["PŘEDRAŽENÝ","OVERPRICED","ДОРОГОЙ","PRZEDROŻONY","ÜBERTEUERT","CARO","TROP CHER"],
["vybraný čip a chlazení přidají jen pár bodů Geekbench za tisíce korun navíc","a binned chip and cooling add only a few Geekbench points for thousands of crowns extra","отобранный чип и охлаждение добавляют лишь несколько баллов Geekbench за тысячи крон сверху","wyselekcjonowany chip i chłodzenie dodają tylko kilka punktów Geekbench za tysiące koron więcej","ein selektierter Chip und Kühlung bringen nur wenige Geekbench-Punkte für tausende Kronen extra","un chip seleccionado y la refrigeración añaden solo unos pocos puntos de Geekbench por miles de coronas más","une puce triée et le refroidissement n'ajoutent que quelques points Geekbench pour des milliers de couronnes en plus"],
["vybraný čip, malý nárůst skóre za velký příplatek","a binned chip, a small score increase for a big surcharge","отобранный чип, небольшой рост результата за большую доплату","wyselekcjonowany chip, mały wzrost wyniku za dużą dopłatę","ein selektierter Chip, wenig mehr Punkte für einen großen Aufpreis","un chip seleccionado, poca subida de puntuación por un gran suplemento","une puce triée, faible gain de score pour un gros supplément"],
["karbonová úprava","carbon edition","карбоновая версия","wersja karbonowa","Carbon-Version","versión de carbono","version carbone"],
["aktualizace dle modelu do cca","updates depending on the model until around","обновления в зависимости от модели примерно до","aktualizacje zależnie od modelu mniej więcej do","Updates je nach Modell bis etwa","actualizaciones según el modelo hasta aproximadamente","mises à jour selon le modèle jusqu'à environ"],
["aktualizace do cca","updates until around","обновления примерно до","aktualizacje mniej więcej do","Updates bis etwa","actualizaciones hasta aproximadamente","mises à jour jusqu'à environ"],
["aktualizace dle modelu","updates depending on the model","обновления в зависимости от модели","aktualizacje zależnie od modelu","Updates je nach Modell","actualizaciones según el modelo","mises à jour selon le modèle"],
["aktualizace","updates","обновления","aktualizacje","Updates","actualizaciones","mises à jour"],
["dle modelu","depending on the model","в зависимости от модели","zależnie od modelu","je nach Modell","según el modelo","selon le modèle"],
["do cca","until around","примерно до","mniej więcej do","bis etwa","hasta aproximadamente","jusqu'à environ"],
["pár bodů","a few points","несколько баллов","kilka punktów","wenige Punkte","unos pocos puntos","quelques points"],
["tisíce korun navíc","thousands of crowns extra","тысячи крон сверху","tysiące koron więcej","tausende Kronen extra","miles de coronas más","des milliers de couronnes en plus"],
["velký příplatek","a big surcharge","большую доплату","dużą dopłatę","einen großen Aufpreis","un gran suplemento","un gros supplément"],
["malý nárůst skóre","a small score increase","небольшой рост результата","mały wzrost wyniku","wenig mehr Punkte","poca subida de puntuación","faible gain de score"],
["vybraný čip","a binned chip","отобранный чип","wyselekcjonowany chip","ein selektierter Chip","un chip seleccionado","une puce triée"],
["chlazení","cooling","охлаждение","chłodzenie","Kühlung","refrigeración","refroidissement"],
["přidají jen","add only","добавляют лишь","dodają tylko","bringen nur","añaden solo","n'ajoutent que"],
["karbonová","carbon","карбоновая","karbonowa","Carbon","de carbono","carbone"],
["úprava","edition","версия","wersja","Version","versión","version"],
["pouzity","used","подержанный","używany","gebraucht","de segunda mano","d'occasion"],
["novy","new","новый","nowy","neu","nuevo","neuf"],
["Novější neznamená rychlejší","Newer doesn't mean faster","Новее — не значит быстрее","Nowsze nie znaczy szybsze","Neuer heißt nicht schneller","Más nuevo no significa más rápido","Plus récent ne veut pas dire plus rapide"],
["Přesně tak","Exactly right","Именно так","Dokładnie tak","Genau richtig","Exactamente","Exactement"],
["Konečné skóre:","Final score:","Итоговый счёт:","Wynik końcowy:","Endstand:","Puntuación final:","Score final :"],
["Skóre:","Score:","Счёт:","Wynik:","Punkte:","Puntuación:","Score :"],
["baterie neuvedena","battery not listed","батарея не указана","bateria niepodana","Akku nicht angegeben","batería no indicada","batterie non indiquée"],
["podpora:","support:","поддержка:","wsparcie:","Support:","soporte:","support :"],
["neuvedena","not listed","не указана","niepodana","nicht angegeben","no indicada","non indiquée"],
["Kč","CZK","CZK","CZK","CZK","CZK","CZK"],
["bazar","second-hand","с рук","z drugiej ręki","gebraucht","de segunda mano","d'occasion"],
["akce","on sale","акция","promocja","Angebot","en oferta","en promotion"],
["nový","new","новый","nowy","neu","nuevo","neuf"]
];
let aktualniJazyk = "cs";
try { aktualniJazyk = localStorage.getItem("jazyk") || "cs"; } catch (e) {}
if (aktualniJazyk !== "cs" && !jazykyPoradi.includes(aktualniJazyk)) aktualniJazyk = "cs";
const puvodniTexty = new WeakMap();
function prelozRetezec(text) {
  const i = jazykyPoradi.indexOf(aktualniJazyk) + 1;
  const orezany = text.trim();
  const radek = preklady.find((r) => r[0] === orezany);
  if (radek) return text.replace(orezany, radek[i]);
  let vysledek = text.replace(/V rozpočtu je (\d+) z (\d+) telefonů\./, (m, a, b) => [
    a + " of " + b + " phones are within budget.",
    "В бюджете " + a + " из " + b + " телефонов.",
    "W budżecie jest " + a + " z " + b + " telefonów.",
    a + " von " + b + " Telefonen liegen im Budget.",
    a + " de " + b + " teléfonos están dentro del presupuesto.",
    a + " téléphones sur " + b + " sont dans le budget."
  ][i - 1]);
  vysledek = vysledek.replace(/Starší flagship: (\d+) hlasů · Nový budget: (\d+) hlasů/, (m, a, b) => [
    "Older flagship: " + a + " votes · New budget: " + b + " votes",
    "Старый флагман: " + a + " голосов · Новый бюджетный: " + b + " голосов",
    "Starszy flagowiec: " + a + " głosów · Nowy budżetowy: " + b + " głosów",
    "Älteres Flaggschiff: " + a + " Stimmen · Neues Budget-Handy: " + b + " Stimmen",
    "Flagship más antiguo: " + a + " votos · Nuevo económico: " + b + " votos",
    "Ancien flagship : " + a + " votes · Nouveau budget : " + b + " votes"
  ][i - 1]);
  [...nahrady].sort((a, b) => b[0].length - a[0].length).forEach((r) => { vysledek = vysledek.split(r[0]).join(r[i]); });
  return vysledek;
}
function prelozStranku() {
  document.documentElement.lang = aktualniJazyk;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const uzly = [];
  while (walker.nextNode()) uzly.push(walker.currentNode);
  uzly.forEach((uzel) => {
    if (uzel.parentElement && uzel.parentElement.closest(".jazyky")) return;
    if (!puvodniTexty.has(uzel)) puvodniTexty.set(uzel, uzel.nodeValue);
    const puvodni = puvodniTexty.get(uzel);
    const novy = aktualniJazyk === "cs" ? puvodni : prelozRetezec(puvodni);
    if (uzel.nodeValue !== novy) uzel.nodeValue = novy;
  });
  document.querySelectorAll("[data-jazyk]").forEach((tlacitko) => {
    const aktivni = tlacitko.dataset.jazyk === aktualniJazyk;
    tlacitko.classList.toggle("aktivni", aktivni);
    tlacitko.setAttribute("aria-pressed", String(aktivni));
  });
}
const jazykObserver = new MutationObserver(() => {
  jazykObserver.disconnect();
  prelozStranku();
  jazykObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
});
function nastavJazyk(jazyk) {
  aktualniJazyk = jazyk;
  try { localStorage.setItem("jazyk", jazyk); } catch (e) {}
  if (telefonyData) zobrazTelefony();
  prelozStranku();
}
const jazykMenu = document.querySelector(".jazyk-menu");
const jazykMore = document.querySelector(".jazyk-more");
jazykMore.addEventListener("click", (udalost) => {
  udalost.stopPropagation();
  jazykMenu.hidden = !jazykMenu.hidden;
  jazykMore.setAttribute("aria-expanded", String(!jazykMenu.hidden));
});
document.addEventListener("click", (udalost) => {
  if (!udalost.target.closest(".jazyky")) {
    jazykMenu.hidden = true;
    jazykMore.setAttribute("aria-expanded", "false");
  }
});
document.querySelectorAll("[data-jazyk]").forEach((tlacitko) => {
  tlacitko.addEventListener("click", () => {
    nastavJazyk(tlacitko.dataset.jazyk);
    jazykMenu.hidden = true;
    jazykMore.setAttribute("aria-expanded", "false");
  });
});
prelozStranku();
jazykObserver.observe(document.body, { childList: true, subtree: true, characterData: true });


