// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.
// Sayfayı Live Server ile açın. file:// ile açılan sayfada fetch çalışmaz.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];
let basvuracaklarim = JSON.parse(
    localStorage.getItem("basvuracaklarim") || "[]"
);

function sayaciGuncelle() {
    $("#liste-sayisi").textContent =
        "Başvuracaklarım: " + basvuracaklarim.length;
}

// Dört durum tek yerden yönetilir: yukleniyor, bos, hata, veri.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Bir ilan nesnesinden bir kart (<li>) üretir.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;


const buton = document.createElement("button");
buton.className = "basvur";
buton.type = "button";
buton.dataset.id = ilan.id;

if (basvuracaklarim.includes(ilan.id)) {
    buton.textContent = "Listemden çıkar";
} else {
    buton.textContent = "Listeme ekle";
}

li.append(baslik, firma, bilgi, aciklama, buton);

  return li;
}

// Verilen listeyi #ilanlar içine çizer ve durumu günceller.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));
  if (liste.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste.length} ilan`);
}

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");
  try {
    const yanit = await fetch(ADRES);
    if (!yanit.ok) {
    throw new Error("HTTP " + yanit.status);
}

   

   ilanlar = await yanit.json(); 
    filtrele();
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

function filtrele() {
    const alan = $("#alan").value;
    const arama = $("#arama").value.trim().toLocaleLowerCase("tr");

    const sonuc = ilanlar.filter(function (ilan) {
        const alanUygun = alan === "" || ilan.alan === alan;

        const aramaUygun =
            ilan.pozisyon.toLocaleLowerCase("tr").includes(arama) ||
            ilan.firma.toLocaleLowerCase("tr").includes(arama);

        return alanUygun && aramaUygun;
    });

    ciz(sonuc);
}

$("#alan").addEventListener("change", filtrele);
$("#arama").addEventListener("input", filtrele);

$("#ilanlar").addEventListener("click", function (event) {
    const buton = event.target.closest(".basvur");

    if (!buton) return;

    const id = Number(buton.dataset.id);

    if (basvuracaklarim.includes(id)) {
        basvuracaklarim = basvuracaklarim.filter(
            ilanId => ilanId !== id
        );
    } else {
        basvuracaklarim.push(id);
    }

    localStorage.setItem(
        "basvuracaklarim",
        JSON.stringify(basvuracaklarim)
    );

    sayaciGuncelle();
    filtrele();
});

sayaciGuncelle();

baslat();

