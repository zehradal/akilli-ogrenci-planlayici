const GOREV_STORAGE_KEY = "zehra_planlayici_gorevler";
const AYAR_STORAGE_KEY = "zehra_planlayici_ayarlar";

const varsayilanGorevler = [
    {
        id: 101,
        baslik: "Web Tasarımı Dönem Projesi Dosya Yapısını Tamamla",
        ders: "Web Tasarımı ve Programlama I",
        tarih: "2026-12-20",
        oncelik: "Yüksek",
        tamamlandi: true
    },
    {
        id: 102,
        baslik: "SQL Normalizasyon Örneklerini Çöz",
        ders: "Veri Tabanı ve Yönetim Sistemleri",
        tarih: "2026-12-24",
        oncelik: "Orta",
        tamamlandi: false
    }
];

const yedekDersler = [
    {
        id: 1,
        kod: "2416G2003",
        ad: "Web Tasarımı ve Programlama I",
        kredi: 5,
        ogretimElemani: "Öğr. Gör. Rajaa Naeem",
        kategori: "Yazılım",
        renk: "#2563eb",
        aciklama: "HTML5, CSS3, JavaScript, DOM manipülasyonu ve Fetch API uygulamaları."
    },
    {
        id: 2,
        kod: "2416G2002",
        ad: "Veri Tabanı ve Yönetim Sistemleri",
        kredi: 5,
        ogretimElemani: "Dr. Öğr. Üyesi Jumana Alhalisi",
        kategori: "Veri",
        renk: "#059669",
        aciklama: "İlişkisel veri tabanı tasarımı, normalizasyon (1NF-3NF) ve SQL sorguları."
    },
    {
        id: 3,
        kod: "2416G2001",
        ad: "İşletim Sistemleri",
        kredi: 5,
        ogretimElemani: "Dr. Öğr. Üyesi Elif Mutlu",
        kategori: "Yazılım",
        renk: "#7c3aed",
        aciklama: "Süreç yönetimi, bellek tahsisi, dosya sistemleri ve Linux terminal uygulamaları."
    },
    {
        id: 4,
        kod: "2416G2004",
        ad: "Karar Destek Sistemleri",
        kredi: 4,
        ogretimElemani: "Öğr. Gör. Saman T.",
        kategori: "Analiz",
        renk: "#d97706",
        aciklama: "Yönetsel karar modelleri, veri analizi ve iş zekası raporlama süreçleri."
    },
    {
        id: 5,
        kod: "2416G2005",
        ad: "Bilimsel Araştırma Yöntemleri",
        kredi: 3,
        ogretimElemani: "Dr. Öğr. Üyesi Ozge Eren",
        kategori: "Genel",
        renk: "#dc2626",
        aciklama: "Akademik literatür taraması, araştırma tasarımı ve bilimsel raporlama."
    }
];

let tumDersler = [];

function gorevleriGetir() {
    const kayitli = localStorage.getItem(GOREV_STORAGE_KEY);
    if (!kayitli) {
        localStorage.setItem(GOREV_STORAGE_KEY, JSON.stringify(varsayilanGorevler));
        return [...varsayilanGorevler];
    }
    return JSON.parse(kayitli);
}

function gorevleriKaydet(gorevListesi) {
    localStorage.setItem(GOREV_STORAGE_KEY, JSON.stringify(gorevListesi));
}

function ayarlariUygula() {
    const kayitliAyar = JSON.parse(localStorage.getItem(AYAR_STORAGE_KEY)) || {
        tema: "acik",
        hedef: 15
    };

    if (kayitliAyar.tema === "koyu") {
        document.body.classList.add("koyu-tema");
    } else {
        document.body.classList.remove("koyu-tema");
    }

    return kayitliAyar;
}

async function dersleriYukle() {
    const kartAlani = document.getElementById("ders-kartlari-listesi");
    const durumMetni = document.getElementById("json-durum");
    if (!kartAlani) return;

    try {
        const yanit = await fetch("data.json");
        if (!yanit.ok) {
            throw new Error(`HTTP Hatası: ${yanit.status}`);
        }
        tumDersler = await yanit.json();
        if (durumMetni) {
            durumMetni.textContent = `Toplam ${tumDersler.length} ders JSON kaynağından başarıyla yüklendi.`;
        }
        dersKartlariniCiz(tumDersler);
    } catch (hata) {
        tumDersler = [...yedekDersler];
        if (durumMetni) {
            durumMetni.textContent = "Yerel dosya protokolü (file://) nedeniyle yedek ders verisi yüklendi.";
        }
        dersKartlariniCiz(tumDersler);
    }
}

function dersKartlariniCiz(dersListesi) {
    const kartAlani = document.getElementById("ders-kartlari-listesi");
    if (!kartAlani) return;

    kartAlani.innerHTML = "";
    dersListesi.forEach((ders) => {
        const kart = document.createElement("article");
        kart.className = "ders-karti";
        kart.style.borderLeftColor = ders.renk;

        kart.innerHTML = `
      <span class="ders-etiket">${ders.kategori} • ${ders.kredi} AKTS</span>
      <h3>${ders.kod} - ${ders.ad}</h3>
      <p><strong>Öğretim Elemanı:</strong> ${ders.ogretimElemani}</p>
      <p>${ders.aciklama}</p>
    `;
        kartAlani.appendChild(kart);
    });
}

function gorevleriListele() {
    const listeEl = document.getElementById("gorev-listesi");
    if (!listeEl) return;

    const filtreSelect = document.getElementById("gorev-durum-filtre");
    const seciliDurum = filtreSelect ? filtreSelect.value : "hepsi";
    const gorevler = gorevleriGetir();

    const filtrelenmis = gorevler.filter((g) => {
        if (seciliDurum === "tamamlanan") return g.tamamlandi;
        if (seciliDurum === "bekleyen") return !g.tamamlandi;
        return true;
    });

    listeEl.innerHTML = "";

    if (filtrelenmis.length === 0) {
        listeEl.innerHTML = "<li class='bilgi-mesaji'>Bu filtreye uygun görev bulunamadı.</li>";
        return;
    }

    filtrelenmis.forEach((gorev) => {
        const li = document.createElement("li");
        li.className = `gorev-ogesi ${gorev.tamamlandi ? "tamamlandi" : ""}`;

        li.innerHTML = `
      <div>
        <strong class="gorev-baslik-metin">${gorev.baslik}</strong>
        <p class="alt-baslik">${gorev.ders} • Son Tarih: ${gorev.tarih} • Öncelik: ${gorev.oncelik}</p>
      </div>
      <div class="gorev-aksiyonlar">
        <button type="button" class="btn-kucuk btn-birincil" onclick="gorevDurumDegistir(${gorev.id})">
          ${gorev.tamamlandi ? "Geri Al" : "Tamamla"}
        </button>
        <button type="button" class="btn-kucuk btn-tehlike" onclick="gorevSil(${gorev.id})">Sil</button>
      </div>
    `;
        listeEl.appendChild(li);
    });
}

function gorevDurumDegistir(id) {
    const gorevler = gorevleriGetir();
    const guncel = gorevler.map((g) =>
        g.id === id ? { ...g, tamamlandi: !g.tamamlandi } : g
    );
    gorevleriKaydet(guncel);
    gorevleriListele();
    ozetVeIstatistikGuncelle();
}

function gorevSil(id) {
    const gorevler = gorevleriGetir().filter((g) => g.id !== id);
    gorevleriKaydet(gorevler);
    gorevleriListele();
    ozetVeIstatistikGuncelle();
}

function ozetVeIstatistikGuncelle() {
    const gorevler = gorevleriGetir();
    const toplam = gorevler.length;
    const tamamlanan = gorevler.filter((g) => g.tamamlandi).length;
    const bekleyen = toplam - tamamlanan;
    const yuzde = toplam === 0 ? 0 : Math.round((tamamlanan / toplam) * 100);
    const ayarlar = ayarlariUygula();

    const ozetGorevEl = document.getElementById("ozet-gorev-sayisi");
    const ozetTamamlanmaEl = document.getElementById("ozet-tamamlanma");
    if (ozetGorevEl) ozetGorevEl.textContent = toplam;
    if (ozetTamamlanmaEl) ozetTamamlanmaEl.textContent = `%${yuzde}`;

    const cubukIc = document.getElementById("ilerleme-cubugu-ic");
    const cubukDis = document.querySelector(".ilerleme-cubugu-dis");
    const ozetMetin = document.getElementById("istatistik-ozet-metin");
    const statTamamlanan = document.getElementById("stat-tamamlanan");
    const statBekleyen = document.getElementById("stat-bekleyen");
    const statHedef = document.getElementById("stat-hedef");

    if (cubukIc) {
        cubukIc.style.width = `${yuzde}%`;
        cubukIc.textContent = `%${yuzde}`;
    }
    if (cubukDis) {
        cubukDis.setAttribute("aria-valuenow", yuzde);
    }
    if (ozetMetin) {
        ozetMetin.textContent = `Toplam ${toplam} görevden ${tamamlanan} tanesi tamamlandı.`;
    }
    if (statTamamlanan) statTamamlanan.textContent = tamamlanan;
    if (statBekleyen) statBekleyen.textContent = bekleyen;
    if (statHedef) statHedef.textContent = `${ayarlar.hedef} Saat`;
}

document.addEventListener("DOMContentLoaded", () => {
    const mevcutAyarlar = ayarlariUygula();
    ozetVeIstatistikGuncelle();
    dersleriYukle();
    gorevleriListele();

    const kategoriFiltre = document.getElementById("kategori-filtre");
    if (kategoriFiltre) {
        kategoriFiltre.addEventListener("change", (e) => {
            const secim = e.target.value;
            const sonuc = secim === "Tümü"
                ? tumDersler
                : tumDersler.filter((d) => d.kategori === secim);
            dersKartlariniCiz(sonuc);
        });
    }

    const durumFiltre = document.getElementById("gorev-durum-filtre");
    if (durumFiltre) {
        durumFiltre.addEventListener("change", gorevleriListele);
    }

    const gorevFormu = document.getElementById("gorev-formu");
    if (gorevFormu) {
        gorevFormu.addEventListener("submit", (e) => {
            e.preventDefault();
            const baslik = document.getElementById("gorev-baslik").value.trim();
            const ders = document.getElementById("gorev-ders").value;
            const tarih = document.getElementById("gorev-tarih").value;
            const oncelik = document.getElementById("gorev-oncelik").value;
            const hataEl = document.getElementById("form-hata");

            if (baslik.length < 3) {
                hataEl.textContent = "Lütfen en az 3 karakterlik bir görev başlığı girin.";
                return;
            }
            if (!ders) {
                hataEl.textContent = "Lütfen ilgili dersi seçin.";
                return;
            }
            if (!tarih) {
                hataEl.textContent = "Lütfen son teslim tarihini seçin.";
                return;
            }

            hataEl.textContent = "";
            const gorevler = gorevleriGetir();
            gorevler.push({
                id: Date.now(),
                baslik,
                ders,
                tarih,
                oncelik,
                tamamlandi: false
            });

            gorevleriKaydet(gorevler);
            gorevFormu.reset();
            gorevleriListele();
            ozetVeIstatistikGuncelle();
        });
    }

    const ayarFormu = document.getElementById("ayar-formu");
    if (ayarFormu) {
        document.getElementById("tema-secimi").value = mevcutAyarlar.tema;
        document.getElementById("haftalik-hedef-input").value = mevcutAyarlar.hedef;

        ayarFormu.addEventListener("submit", (e) => {
            e.preventDefault();
            const yeniAyar = {
                tema: document.getElementById("tema-secimi").value,
                hedef: Number(document.getElementById("haftalik-hedef-input").value) || 15
            };
            localStorage.setItem(AYAR_STORAGE_KEY, JSON.stringify(yeniAyar));
            ayarlariUygula();
            ozetVeIstatistikGuncelle();
            const mesajEl = document.getElementById("ayar-mesaj");
            if (mesajEl) mesajEl.textContent = "Tercihleriniz tarayıcı hafızasına kaydedildi!";
        });
    }

    const sifirlaBtn = document.getElementById("verileri-sifirla-btn");
    if (sifirlaBtn) {
        sifirlaBtn.addEventListener("click", () => {
            localStorage.removeItem(GOREV_STORAGE_KEY);
            gorevleriListele();
            ozetVeIstatistikGuncelle();
            const mesajEl = document.getElementById("ayar-mesaj");
            if (mesajEl) mesajEl.textContent = "Görev listesi varsayılan haline sıfırlandı.";
        });
    }
});