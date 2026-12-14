// Kendini sına soruları. Tarayıcı (göstermek için) ve sunucu (puanlamak için) aynı dosyayı kullanır;
// yanıt anahtarının tek kaynağı burasıdır. Yanıt kodları: 0 = doğru, 1 = yanlış, 2 = emin değilim (her zaman yanlış sayılır).

export const ITEM_SET = 3;

export const ITEMS = [
  {
    key: 0,
    text: "Aynı takvim yılında doğan çocukların bulunduğu bir sınıfta, aralık ayında doğan bir çocuk, ocak ayında doğan bir sınıf arkadaşından yaklaşık 12 ay küçük olabilir.",
    why: "Yaş grubu takvim yılına göre oluşturulduğunda en büyük ve en küçük çocuk arasında 11–12 ay fark olabilir. 4 yaşındaki bir çocuk için bu, hayatının yaklaşık dörtte biri demektir.",
  },
  {
    key: 1,
    text: "4 yaşındaki bir çocuğun 20 dakikalık bir grup etkinliğinde yerinde oturamaması, güçlü bir DEHB işaretidir.",
    why: "Bu yaşta uzun süre oturarak dikkat sürdürmek gelişimsel olarak zordur ve çocuklar arasında büyük farklar olağandır. Sorun çoğu zaman çocukta değil, etkinliğin süresindedir.",
  },
  {
    key: 0,
    text: "Pek çok ülkede yapılan çalışmalarda, sınıfın en küçükleri en büyüklerine göre DEHB tanısını daha sık almıştır.",
    why: "Bu 'göreli yaş etkisi' pek çok ülkede bulunmuştur (her yerde değil; ör. okula başlama yaşının esnek olduğu Danimarka). Etki, okula başlama sınırının olduğu yere göre kayar; bu da farkın bir kısmının olgunluğun belirti sanılmasından kaynaklandığını düşündürür.",
  },
  {
    key: 1,
    text: "Öğretmenin doldurduğu bir derecelendirme ölçeği, DEHB tanısı koymak için tek başına yeterlidir.",
    why: "Ölçekler bilgi toplamaya yarar; tanı ise uzman hekimin farklı ortamlardan bilgi, gelişim öyküsü ve muayene ile koyduğu klinik bir karardır.",
  },
  {
    key: 0,
    text: "Anne-babalar ve öğretmenler aynı çocuğun davranışlarını çoğu zaman oldukça farklı değerlendirir.",
    why: "Ev ve okul farklı ortamlardır ve farklı beklentiler içerir. Araştırmalarda farklı türden değerlendiriciler (ör. anne-baba ve öğretmen) arasındaki ortalama uyum düşüktür (r ≈ .28). Bu yüzden iki görüş de gereklidir.",
  },
  {
    key: 1,
    text: "4–5 yaşında DEHB belirtileri gösteren bir çocuk için önerilen ilk adım ilaç tedavisidir.",
    why: "Amerikan Pediatri Akademisi bu yaş için önce ebeveynlere davranış yönetimi eğitimi ve/veya sınıf içi davranışsal destek önerir. İlaç ancak bunlar yeterli olmazsa, hekim kararıyla düşünülür.",
  },
  {
    key: 0,
    text: "DEHB'de dikkat eksikliği, aşırı hareketlilik olmadan da görülebilir.",
    why: "DEHB'nin ağırlıklı olarak dikkat eksikliğiyle seyreden bir türü vardır. Sessiz, hayalci çocuklar, özellikle kızlar, bu yüzden gözden kaçabilir. Türkiye'de yerel bir araştırmada öğretmenlerin yalnızca %41'i bunu biliyordu.",
  },
  {
    key: 1,
    text: "Türkiye'de DEHB'nin tıbbi tanısını Rehberlik ve Araştırma Merkezi (RAM) koyar.",
    why: "Tıbbi tanıyı hekim (genellikle çocuk ve ergen psikiyatristi) koyar. RAM ise eğitsel değerlendirme yapar ve çocuğun alacağı eğitim desteğine karar verir.",
  },
  {
    key: 0,
    text: "Yönlendirmeden önce öğretmenin, belirli davranışları birkaç hafta boyunca gözlemleyip tarihleriyle not alması iyi bir uygulamadır.",
    why: "Tarihli, somut gözlemler rehber öğretmen ve uzmanlar için en değerli bilgidir. Notun başına çocuğun ay olarak yaşını yazmak, olgunluk farkını belirtiden ayırmaya da yardım eder.",
  },
  {
    key: 1,
    text: "DEHB'nin temel nedeni ebeveynlerin çocuğu şımartması ya da yetersiz disiplindir.",
    why: "Türkiye'de yapılan iki yerel araştırmada öğretmenlerin yarısından fazlası böyle düşünüyordu, ama DEHB büyük ölçüde kalıtsaldır (ikiz çalışmalarında yaklaşık %74). Ebeveynlik, belirtilerin günlük hayata nasıl yansıdığını etkiler; bu yüzden aile eğitimi yine de işe yarar.",
  },
];

/** @param {number[]} answers */
export function score(answers) {
  const correct = ITEMS.map((it, i) => (answers[i] === it.key ? 1 : 0));
  return { score: correct.reduce((a, b) => a + b, 0), max: ITEMS.length, correct };
}
