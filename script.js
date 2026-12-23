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

