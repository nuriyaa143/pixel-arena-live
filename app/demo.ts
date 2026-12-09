export const zones = [
  { id: "pc", name: "PC Arena", label: "PC", image: "/pc.webp", price: 4, pack: 10, detail: "Yüksək yenilənmə tezliyi, dəqiq idarəetmə və komandanla yan-yana oyun.", games: [
    { name: "Counter-Strike 2", genre: "Taktiki atıcı", image: "/games/cs2.webp", description: "Beş nəfərlik komandalar raundlarda hədəfi qorumaq və ya ələ keçirmək üçün mübarizə aparır." },
    { name: "VALORANT", genre: "Taktiki atıcı", image: "/games/valorant.webp", description: "Dəqiq atış və agentlərin xüsusi bacarıqları ilə komandan üçün üstünlük yarat." },
    { name: "Fortnite", genre: "Battle royale", image: "/games/fortnite.webp", description: "Adada tək və ya komanda ilə mübarizə apar, daralan oyun sahəsində sonadək qal." },
  ], stations: ["PC-01", "PC-02", "PC-03", "PC-04"] },
  { id: "ps", name: "PlayStation 5", label: "PlayStation", image: "/ps.webp", price: 6, pack: 15, detail: "Dostlarınla divanda yerini tut və böyük ekranda oyuna qoşul.", games: [
    { name: "EA SPORTS FC", genre: "Futbol", image: "/games/fc.webp", description: "Komandanı seç və meydanda dostunla üz-üzə futbol matçı oyna." },
    { name: "Tekken 8", genre: "Döyüş", image: "/games/tekken.webp", description: "Döyüşçünü seç, zərbə kombinasiyalarını öyrən və təkbətək qarşılaşmada bacarığını göstər." },
    { name: "Mortal Kombat 1", genre: "Döyüş", image: "/games/mk.webp", description: "Fərqli döyüş üslubları olan personajlarla təkbətək qarşılaşmalara qatıl." },
  ], stations: ["PS5-01", "PS5-02", "PS5-03"] },
  { id: "vr", name: "VR Təcrübəsi", label: "VR", image: "/vr.webp", price: 10, pack: 25, detail: "Hərəkətə həssas VR avadanlığı ilə oyunun içinə addım at.", games: [
    { name: "Beat Saber", genre: "Ritm", image: "/games/beat-saber.webp", description: "Musiqinin ritminə uyğun olaraq neon blokları düzgün istiqamətdə kəs." },
    { name: "SUPERHOT VR", genre: "Aksiyon", image: "/games/superhot.webp", description: "Hərəkət etdikcə zaman irəliləyir. Maneələrdən yayınmaq üçün hər addımı düşün." },
    { name: "Pistol Whip", genre: "Ritm və aksiyon", image: "/games/pistol-whip.webp", description: "Musiqinin ritminə uyğun atəş aç və maneələrdən yayın." },
  ], stations: ["VR-01", "VR-02"] },
] as const;

export type ZoneId = (typeof zones)[number]["id"];
export const times = ["12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
export const events = [
  { day: "19", month: "DEK", title: "Counter-Strike 2", detail: "5v5 · Komanda turniri", status: "Gözlənilir", result: "" },
  { day: "26", month: "DEK", title: "EA SPORTS FC", detail: "1v1 · Fərdi turnir", status: "Gözlənilir", result: "" },
  { day: "05", month: "DEK", title: "VALORANT", detail: "5v5 · Komanda turniri", status: "Bitib", result: "1-ci yer · Neon Wolves" },
] as const;

export const players = [
  { name: "NovaStrike", level: "Diamond", score: "2 840" },
  { name: "GhostPixel", level: "Platinum", score: "2 610" },
  { name: "AzeriPhantom", level: "Platinum", score: "2 430" },
  { name: "VioletRush", level: "Gold", score: "2 180" },
] as const;

export function dateKey() {
  const date = new Date();
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
