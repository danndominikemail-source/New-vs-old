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
    a: { jmeno: "TODO telefon A", hodnota: 100 },
    b: { jmeno: "TODO telefon B", hodnota: 60 },
  },
  // TODO (Dominik): přidej další 3 dvojice ve stejném tvaru.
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
  const spravneText = "TODO správně";
  const spatneText = "TODO špatně";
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
