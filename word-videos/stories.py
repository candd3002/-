# The 28 word stories (Turkish dialogue, Arabic target word marked {w}).
# Each line: [who, subtitle, extras]. extras may hold: do (actions), shot, pre, post.
# Actions: {castkey: {x: walk-to, pose: arm pose, hold: item|None, lie: bool, face: -1|1}}
import json

NAMES = {"gpa": "Dede", "girl": "Meryem", "boy": "Ali", "dad": "Baba", "mom": "Anne",
         "nine": "Nine", "clerk": "Görevli", "nb": "Komşu"}

# Day plan: 3 words a day, grouped by theme (distractors come from the same group)
PLAN = [["ab", "umm", "jadd"], ["walad", "bint", "akh"], ["bayt", "bab", "sarir"],
        ["maa", "khubz", "taam"], ["shams", "qamar", "matar"], ["shajara", "nahr", "jabal"],
        ["yad", "ayn", "ras"], ["qalb", "salam", "shukran"], ["akala", "shariba", "nama"],
        ["dhahaba"]]

S = {}
def story(id, meaning, scene, cast, q, lines, props=None, icon=None):
    S[id] = dict(id=id, meaning=meaning, scene=scene, cast=cast, q=q, lines=lines,
                 props=props or [], icon=icon or id)

G, K = 800, 775  # ground for adults / children

story("ab", "baba", "courtyard",
      {"boy": {"x": 560, "dir": 1}, "dad": {"x": 1450, "dir": -1}, "gpa": {"x": 250, "dir": 1}},
      "Ali kapıda kimi gördü?", [
      ["nar", "Akşam oldu. Ali kapının önünde bekliyor.", {"shot": "wide"}],
      ["dad", "Selam Ali! Ben geldim.", {"do": {"dad": {"x": 900}}, "shot": "two"}],
      ["boy", "Babam geldi! Dede, bak!", {"do": {"boy": {"pose": "wave"}}}],
      ["gpa", "Arapçada babaya {w} denir.", {"do": {"boy": {"pose": "down"}}}],
      ["boy", "{w}... Babam, yani {w}!", {}],
      ["dad", "Evet oğlum. Ben senin babanım. Yani {w}.", {"do": {"dad": {"pose": "heart"}}}],
      ["boy", "{w}!", {"do": {"boy": {"x": 760, "pose": "wave"}, "dad": {"pose": "down"}}, "shot": "two"}],
      ])

story("umm", "anne", "courtyard",
      {"girl": {"x": 700, "dir": 1}, "mom": {"x": 180, "dir": 1}, "gpa": {"x": 1150, "dir": -1}},
      "Sabah mutfaktan kim geldi?", [
      ["nar", "Sabah oldu. Anne mutfaktan geliyor.", {"shot": "wide", "do": {"mom": {"x": 430, "hold": "bowl", "pose": "hold"}}}],
      ["girl", "Günaydın anneciğim!", {"do": {"girl": {"pose": "wave"}}}],
      ["mom", "Günaydın kızım. Kahvaltı hazır.", {"do": {"girl": {"pose": "down"}}}],
      ["gpa", "Meryem, Arapçada anneye {w} denir.", {}],
      ["girl", "{w}! Annem, yani {w}.", {}],
      ["mom", "Evet kızım. Cennet annelerin ayakları altındadır.", {"do": {"mom": {"hold": None, "pose": "heart"}}}],
      ["girl", "Seni seviyorum {w}!", {"do": {"girl": {"x": 560, "pose": "heart"}}, "shot": "two"}],
      ])

story("jadd", "dede", "courtyard",
      {"gpa": {"x": 700, "dir": 1}, "girl": {"x": 1250, "dir": -1}, "boy": {"x": 1450, "dir": -1}},
      "Çocuklar bahçede kime koştu?", [
      ["nar", "Dede bahçede oturuyor. Torunları geliyor.", {"shot": "wide", "do": {"girl": {"x": 1000}, "boy": {"x": 1180}}}],
      ["boy", "Dede! Dede! Bize masal anlat.", {"do": {"boy": {"pose": "wave"}}}],
      ["gpa", "Gelin çocuklar. Arapçada dedeye {w} denir.", {"do": {"boy": {"pose": "down"}, "gpa": {"pose": "wave"}}}],
      ["girl", "{w}... Sen bizim {w} mısın?", {"do": {"gpa": {"pose": "down"}}}],
      ["gpa", "Evet. Ben sizin dedenizim. Yani {w}.", {"do": {"gpa": {"pose": "heart"}}}],
      ["boy", "{w}, seni çok seviyoruz!", {"do": {"boy": {"pose": "heart"}, "girl": {"pose": "heart"}}, "shot": "two"}],
      ])

story("walad", "oğlan çocuk", "courtyard",
      {"gpa": {"x": 1250, "dir": -1}, "girl": {"x": 1000, "dir": -1}, "boy": {"x": 560, "dir": 1}},
      "Bahçede top oynayan kimdi?", [
      ["nar", "Bahçede bir çocuk top oynuyor.", {"shot": "wide", "do": {"boy": {"pose": "play"}}}],
      ["girl", "Dede, bak! Ali top oynuyor.", {"do": {"girl": {"pose": "point"}}}],
      ["gpa", "Ali küçük bir oğlan. Arapçada oğlana {w} denir.", {"do": {"girl": {"pose": "down"}}}],
      ["girl", "{w} mı? Ali bir {w}!", {}],
      ["boy", "Evet! Ben bir {w}. Meryem de bir kız.", {"do": {"boy": {"pose": "heart", "x": 700}}}],
      ["gpa", "Doğru. Ali bir {w}.", {}],
      ], props=[{"t": "ball", "x": 640, "y": 790}])

story("bint", "kız çocuk", "courtyard",
      {"girl": {"x": 950, "dir": 1}, "boy": {"x": 520, "dir": 1}, "gpa": {"x": 300, "dir": 1}},
      "Çiçekleri kim suladı?", [
      ["nar", "Meryem çiçekleri suluyor.", {"shot": "wide", "do": {"girl": {"pose": "hold", "hold": "jug"}}}],
      ["boy", "Dede, Meryem ne yapıyor?", {"do": {"boy": {"pose": "point"}}}],
      ["gpa", "Çiçekleri suluyor. O çok iyi bir kız.", {"do": {"boy": {"pose": "down"}}}],
      ["gpa", "Arapçada kıza {w} denir.", {}],
      ["boy", "{w}... Meryem bir {w}!", {}],
      ["girl", "Evet, ben bir {w}!", {"do": {"girl": {"hold": None, "pose": "wave", "face": -1}}}],
      ])

story("akh", "erkek kardeş", "courtyard",
      {"boy": {"x": 1350, "dir": -1}, "girl": {"x": 750, "dir": 1}, "gpa": {"x": 330, "dir": 1}},
      "Erkek kardeşe Arapçada ne denir?", [
      ["nar", "Ali ile Meryem kardeş.", {"shot": "wide", "do": {"boy": {"x": 1000, "hold": "bag", "pose": "hold"}}}],
      ["boy", "Meryem, yardım eder misin? Çanta çok ağır.", {}],
      ["girl", "Tabii! Sen benim kardeşimsin.", {"do": {"girl": {"x": 860, "pose": "hold", "hold": "bag"}, "boy": {"hold": None, "pose": "down"}}}],
      ["gpa", "Arapçada erkek kardeşe {w} denir.", {}],
      ["girl", "{w}... Ali benim {w}.", {}],
      ["boy", "Sen de benim kız kardeşimsin. Seni seviyorum.", {"do": {"boy": {"pose": "heart"}}}],
      ])

story("bayt", "ev", "land",
      {"gpa": {"x": 1650, "dir": -1}, "girl": {"x": 1780, "dir": -1}},
      "Dede ile Meryem nereye döndü?", [
      ["nar", "Dede ile Meryem pazardan dönüyor.", {"shot": "wide", "do": {"gpa": {"x": 1150}, "girl": {"x": 1300}}}],
      ["girl", "Dede, çok yoruldum.", {}],
      ["gpa", "Az kaldı kızım. Bak, işte evimiz!", {"do": {"gpa": {"pose": "point", "face": -1}}, "shot": "wide"}],
      ["gpa", "Arapçada eve {w} denir.", {"do": {"gpa": {"pose": "down", "face": 1}}}],
      ["girl", "{w}! Bu bizim {w}.", {"do": {"girl": {"pose": "point", "face": -1}}}],
      ["gpa", "Evet kızım. Bu bizim {w}. Hadi içeri girelim.", {"do": {"gpa": {"x": 560}, "girl": {"x": 700, "pose": "down"}}, "shot": "wide"}],
      ], props=[{"t": "house", "x": 380, "y": 800}], icon="house")

story("bab", "kapı", "hotel",
      {"gpa": {"x": 1000, "dir": -1}, "girl": {"x": 1180, "dir": -1}, "clerk": {"x": 480, "dir": 1}},
      "Dede anahtarla neyi açtı?", [
      ["nar", "Dede ile Meryem bir otele geldi.", {"shot": "wide"}],
      ["clerk", "Hoş geldiniz! Buyurun, anahtarınız.", {"do": {"clerk": {"pose": "give", "hold": "key"}}}],
      ["gpa", "Teşekkürler. Odamız nerede?", {"do": {"clerk": {"pose": "down", "hold": None}, "gpa": {"pose": "hold", "hold": "key"}}}],
      ["clerk", "Şu {w}. On iki numara.", {"do": {"clerk": {"pose": "point", "face": 1}}}],
      ["girl", "{w} mı? Ne demek?", {"do": {"clerk": {"pose": "down"}}}],
      ["gpa", "Arapçada kapıya {w} denir. Hadi açalım.", {"do": {"gpa": {"x": 1330, "face": 1}, "girl": {"x": 1180}}, "shot": "wide"}],
      ["girl", "{w}!", {"do": {"gpa": {"pose": "point"}, "door": {"open": 1}}, "shot": "prop"}],
      ], props=[{"t": "door", "x": 1450, "y": 800, "num": "12"}], icon="door")

story("maa", "su", "courtyard",
      {"gpa": {"x": 1330, "dir": -1}, "girl": {"x": 620, "dir": 1}},
      "Dede susayınca ne istedi?", [
      ["nar", "Bir yaz günü. Hava çok sıcak.", {"shot": "wide", "do": {"gpa": {"x": 1010}}}],
      ["gpa", "Of of... Çok susadım.", {"do": {"gpa": {"pose": "wipe"}, "sweat": {"on": 1}}}],
      ["girl", "Dede, geldin mi? Ne istiyorsun?", {"do": {"gpa": {"pose": "down"}}, "shot": "two"}],
      ["gpa", "Kızım, bana {w} getirir misin?", {}],
      ["girl", "{w} mı? Bu ne demek, dede?", {}],
      ["gpa", "Arapçada suya {w} denir.", {"do": {"girl": {"x": 400, "after": "jug"}}}],
      ["girl", "Buyur dede. Soğuk {w}.", {"pre": 1.6, "do": {"girl": {"x": 840, "pose": "give", "hold": "glass"}}, "shot": "two"}],
      ["gpa", "Elhamdülillah! Sağ ol kızım. Hadi, sen de söyle.", {"pre": 1.2, "do": {"girl": {"pose": "down", "hold": None}, "gpa": {"pose": "drink", "hold": "glass"}, "sweat": {"on": 0}}}],
      ["girl", "{w}!", {"do": {"gpa": {"pose": "hold"}}}],
      ], props=[{"t": "jug", "x": 330, "y": 650}], icon="glass")

story("khubz", "ekmek", "courtyard",
      {"nine": {"x": 380, "dir": 1}, "girl": {"x": 900, "dir": -1}, "gpa": {"x": 1250, "dir": -1}},
      "Nine tandırda ne pişirdi?", [
      ["nar", "Nine tandırda ekmek pişiriyor.", {"shot": "wide"}],
      ["girl", "Mmm! Çok güzel kokuyor!", {"do": {"girl": {"x": 640}}}],
      ["nine", "Buyur kızım. Sıcak sıcak ekmek.", {"do": {"nine": {"pose": "give", "hold": "bread"}}}],
      ["gpa", "Arapçada ekmeğe {w} denir.", {"do": {"nine": {"pose": "down", "hold": None}, "girl": {"pose": "hold", "hold": "bread"}}}],
      ["girl", "{w}! Sıcak {w}!", {}],
      ["nine", "Afiyet olsun!", {}],
      ["girl", "Bismillah. Çok lezzetli bir {w}.", {"do": {"girl": {"pose": "eat"}}}],
      ], props=[{"t": "tonur", "x": 190, "y": 790}], icon="bread")

story("taam", "yemek", "courtyard",
      {"mom": {"x": 200, "dir": 1}, "boy": {"x": 1100, "dir": -1}, "gpa": {"x": 1350, "dir": -1}},
      "Anne herkese ne hazırladı?", [
      ["mom", "Herkes gelsin! Yemek hazır!", {"shot": "wide", "do": {"mom": {"x": 520, "hold": "plov", "pose": "hold"}}}],
      ["boy", "Ne yemeği, anne?", {"do": {"boy": {"x": 840}}}],
      ["mom", "Pilav yaptım. Arapçada yemeğe {w} denir.", {}],
      ["boy", "{w}... Ben {w} çok severim!", {"do": {"boy": {"pose": "heart"}}}],
      ["gpa", "Bismillah. Afiyet olsun.", {"do": {"gpa": {"x": 1080}}}],
      ["boy", "{w}!", {"do": {"boy": {"pose": "eat"}}}],
      ], icon="plov")

story("sarir", "yatak", "room",
      {"gpa": {"x": 1350, "dir": -1}, "girl": {"x": 950, "dir": -1}},
      "Dede yorulunca nereye yattı?", [
      ["nar", "Gece oldu. Dede çok yorgun.", {"shot": "wide", "do": {"gpa": {"x": 1150}}}],
      ["gpa", "Ah, uykum geldi.", {"do": {"gpa": {"pose": "wipe"}}}],
      ["girl", "Dede, yatağın hazır. Gel, yat.", {"do": {"girl": {"pose": "point", "face": -1}, "gpa": {"pose": "down"}}}],
      ["gpa", "Sağ ol kızım. Arapçada yatağa {w} denir.", {"do": {"girl": {"pose": "down", "face": 1}}}],
      ["girl", "{w}... Yumuşak bir {w}.", {"do": {"girl": {"pose": "point", "face": -1}}, "shot": "prop"}],
      ["gpa", "İyi geceler.", {"do": {"gpa": {"lie": 1}, "girl": {"pose": "wave", "face": -1}}, "shot": "prop"}],
      ], props=[{"t": "bed", "x": 420, "y": 800}], icon="bed")

story("shams", "güneş", "land",
      {"gpa": {"x": 700, "dir": 1}, "girl": {"x": 950, "dir": -1}},
      "Sabah gökyüzünde ne doğdu?", [
      ["nar", "Sabah oldu. Gökyüzünde güneş doğdu.", {"shot": "sky"}],
      ["girl", "Dede, çok sıcak! Gözüm kamaşıyor.", {"do": {"girl": {"pose": "eye"}}}],
      ["gpa", "Bak, güneş. Arapçada güneşe {w} denir.", {"do": {"gpa": {"pose": "raise"}, "girl": {"pose": "down"}}}],
      ["girl", "{w}! Büyük, sarı bir {w}.", {"do": {"girl": {"pose": "raise"}}, "shot": "sky"}],
      ["gpa", "Evet. {w} bize ışık verir.", {"do": {"gpa": {"pose": "down"}}}],
      ], icon="sun")

story("qamar", "ay", "land",
      {"gpa": {"x": 700, "dir": 1}, "girl": {"x": 950, "dir": -1}},
      "Gece gökyüzünde ne parlıyordu?", [
      ["nar", "Gece oldu. Gökyüzünde ay parlıyor.", {"shot": "sky"}],
      ["girl", "Dede, bak! Ne güzel parlıyor!", {"do": {"girl": {"pose": "raise"}}}],
      ["gpa", "O ay. Arapçada aya {w} denir.", {"do": {"girl": {"pose": "down"}}}],
      ["girl", "{w}... Gümüş gibi bir {w}.", {"shot": "sky"}],
      ["gpa", "Evet kızım. {w} geceyi aydınlatır.", {"do": {"gpa": {"pose": "raise"}}}],
      ], icon="moon")

story("matar", "yağmur", "land",
      {"gpa": {"x": 700, "dir": 1}, "girl": {"x": 950, "dir": -1}},
      "Gökyüzünden ne yağdı?", [
      ["nar", "Birden hava bulutlandı.", {"shot": "wide", "do": {"rain": {"on": 1}}}],
      ["girl", "Dede, damla damla su düşüyor!", {"do": {"girl": {"pose": "give"}}}],
      ["gpa", "Yağmur yağıyor. Arapçada yağmura {w} denir.", {"do": {"girl": {"pose": "down"}}}],
      ["girl", "{w}! Çok güzel bir {w}.", {"do": {"girl": {"pose": "raise"}}}],
      ["gpa", "{w} rahmettir. Elhamdülillah.", {"do": {"gpa": {"pose": "give"}}, "shot": "wide"}],
      ], icon="rain")

story("shajara", "ağaç", "courtyard",
      {"gpa": {"x": 1150, "dir": -1}, "girl": {"x": 850, "dir": -1}},
      "Bahçede büyük ne vardı?", [
      ["nar", "Bahçede büyük bir elma ağacı var.", {"shot": "wide"}],
      ["girl", "Dede, bu ağaç çok büyük!", {"do": {"girl": {"pose": "point", "face": -1}}, "shot": "prop"}],
      ["gpa", "Evet. Arapçada ağaca {w} denir.", {"do": {"girl": {"pose": "down", "face": 1}}}],
      ["girl", "{w}... Elma {w}.", {"do": {"girl": {"pose": "raise", "face": -1}}, "shot": "prop"}],
      ["gpa", "Bu {w} meyve verir. Al, bir elma ye.", {"do": {"gpa": {"pose": "give", "hold": "apple"}, "girl": {"face": 1, "pose": "down"}}}],
      ["girl", "{w}!", {"do": {"gpa": {"pose": "down", "hold": None}, "girl": {"pose": "hold", "hold": "apple"}}}],
      ], props=[{"t": "tree", "x": 480, "y": 790}], icon="tree")

story("nahr", "nehir", "land",
      {"gpa": {"x": 500, "dir": 1}, "boy": {"x": 760, "dir": -1}},
      "Dede ile Ali neyin kenarına gitti?", [
      ["nar", "Dede ile Ali nehir kenarına geldi.", {"shot": "wide"}],
      ["boy", "Dede, ne kadar çok su! Akıp gidiyor.", {"do": {"boy": {"pose": "point", "face": 1}}}],
      ["gpa", "Bu bir nehir. Arapçada nehre {w} denir.", {"do": {"boy": {"pose": "down", "face": -1}}}],
      ["boy", "{w}! Uzun bir {w}.", {"shot": "wide"}],
      ["gpa", "Evet. Balıklar {w} içinde yaşar.", {"do": {"gpa": {"pose": "point", "face": 1}}}],
      ], icon="river")

story("jabal", "dağ", "land",
      {"gpa": {"x": 700, "dir": 1}, "girl": {"x": 950, "dir": -1}},
      "Uzakta yüksek ne vardı?", [
      ["nar", "Uzakta büyük dağlar görünüyor.", {"shot": "wide"}],
      ["girl", "Dede, şu yüksek yer ne?", {"do": {"girl": {"pose": "point", "face": 1}}}],
      ["gpa", "O bir dağ. Arapçada dağa {w} denir.", {"do": {"girl": {"pose": "down", "face": -1}}}],
      ["girl", "{w}... Çok yüksek bir {w}.", {"shot": "wide"}],
      ["gpa", "Tepesinde kar var. Ne güzel bir {w}.", {"do": {"gpa": {"pose": "raise"}}}],
      ], icon="mountain")

story("yad", "el", "courtyard",
      {"gpa": {"x": 1200, "dir": -1}, "boy": {"x": 800, "dir": 1}},
      "Ali yemekten önce neyini yıkadı?", [
      ["gpa", "Ali, yemekten önce ellerini yıka.", {"shot": "two"}],
      ["boy", "Tamam dede.", {"do": {"boy": {"x": 650, "pose": "wash"}}, "shot": "two"}],
      ["gpa", "Arapçada ele {w} denir.", {}],
      ["boy", "{w}! Bu benim {w}.", {"do": {"boy": {"pose": "raise", "x": 800}}}],
      ["gpa", "Aferin. Temiz bir {w}. Şimdi yemeğe gel.", {"do": {"gpa": {"pose": "wave"}}}],
      ], props=[{"t": "basin", "x": 560, "y": 790}], icon="hand")

story("ayn", "göz", "courtyard",
      {"gpa": {"x": 1100, "dir": -1}, "girl": {"x": 600, "dir": 1}},
      "Dedenin neyi yaşlanmıştı?", [
      ["gpa", "Meryem, gözlüğüm nerede? İyi göremiyorum.", {"shot": "two", "do": {"gpa": {"pose": "eye"}}}],
      ["girl", "Buyur dede, gözlüğün burada.", {"do": {"girl": {"x": 850, "pose": "give", "hold": "specs"}, "gpa": {"pose": "down"}}}],
      ["gpa", "Sağ ol. Gözlerim yaşlandı.", {"do": {"girl": {"pose": "down", "hold": None}, "gpa": {"specs": 1}}}],
      ["gpa", "Arapçada göze {w} denir.", {"do": {"gpa": {"pose": "eye"}}}],
      ["girl", "{w}... Bu benim {w}.", {"do": {"girl": {"pose": "eye"}, "gpa": {"pose": "down"}}}],
      ["gpa", "Evet. Allah gözlerimizi korusun.", {"do": {"gpa": {"pose": "give"}}}],
      ], icon="eye")

story("qalb", "kalp", "courtyard",
      {"gpa": {"x": 1050, "dir": -1}, "girl": {"x": 750, "dir": 1}},
      "Dede, Meryem'i neyle seviyordu?", [
      ["girl", "Dede, beni seviyor musun?", {"shot": "two"}],
      ["gpa", "Seni bütün kalbimle seviyorum.", {"do": {"gpa": {"pose": "heart"}}}],
      ["gpa", "Arapçada kalbe {w} denir.", {}],
      ["girl", "{w}... Benim {w} de seni seviyor!", {"do": {"girl": {"pose": "heart"}}}],
      ["gpa", "Temiz bir {w} en güzel hazinedir.", {"shot": "two"}],
      ], icon="heart")

story("ras", "baş", "courtyard",
      {"gpa": {"x": 1000, "dir": -1}, "nine": {"x": 1300, "dir": -1}, "girl": {"x": 700, "dir": 1}},
      "Dedenin neresi ağrıyordu?", [
      ["gpa", "Ah, başım ağrıyor.", {"shot": "two", "do": {"gpa": {"pose": "head"}}}],
      ["nine", "Geçmiş olsun. Al, sıcak çay iç.", {"do": {"nine": {"x": 1160, "pose": "give", "hold": "tea"}}}],
      ["girl", "Dede, neren ağrıyor?", {"do": {"nine": {"pose": "down", "hold": None}, "gpa": {"pose": "hold", "hold": "tea"}}}],
      ["gpa", "Başım. Arapçada başa {w} denir.", {"do": {"gpa": {"pose": "head", "hold": None}}}],
      ["girl", "{w}... Dedemin {w} ağrıyor.", {"do": {"girl": {"pose": "head"}}}],
      ["nine", "Biraz dinlen. {w} ağrısı geçer.", {"do": {"girl": {"pose": "down"}, "gpa": {"pose": "down"}}}],
      ], icon="head")

story("akala", "yedi", "courtyard",
      {"boy": {"x": 700, "dir": 1}, "girl": {"x": 1000, "dir": -1}, "gpa": {"x": 1300, "dir": -1}},
      "Ali elmayı ne yaptı?", [
      ["nar", "Ali çok acıkmıştı. Bir elma aldı.", {"shot": "wide", "do": {"boy": {"pose": "hold", "hold": "apple"}}}],
      ["boy", "Mmm! Elmayı yedim!", {"do": {"boy": {"pose": "eat"}}}],
      ["girl", "Dede, Ali ne yaptı?", {"do": {"boy": {"pose": "down", "hold": None}}}],
      ["gpa", "Ali elmayı yedi. Arapçada 'yedi' {w} demektir.", {}],
      ["girl", "{w}... Ali elmayı {w}!", {"do": {"girl": {"pose": "point", "face": -1}}}],
      ["gpa", "Evet. Ali {w}. Elhamdülillah.", {"do": {"girl": {"pose": "down", "face": -1}}}],
      ], icon="eat")

story("shariba", "içti", "courtyard",
      {"gpa": {"x": 1100, "dir": -1}, "boy": {"x": 750, "dir": 1}},
      "Dede çayı ne yaptı?", [
      ["nar", "Dede bir bardak çay aldı.", {"shot": "two", "do": {"gpa": {"pose": "hold", "hold": "tea"}}}],
      ["gpa", "Oh, çok güzel bir çay.", {"do": {"gpa": {"pose": "drink"}}}],
      ["boy", "Dede çayı içti!", {"do": {"gpa": {"pose": "hold"}, "boy": {"pose": "point"}}}],
      ["gpa", "Arapçada 'içti' {w} demektir.", {"do": {"boy": {"pose": "down"}}}],
      ["boy", "{w}... Dede çayı {w}.", {}],
      ["gpa", "Aferin. Sen de sütünü iç.", {"do": {"gpa": {"pose": "down", "hold": None}}}],
      ], icon="drink")

story("nama", "uyudu", "room",
      {"boy": {"x": 760, "dir": -1}, "girl": {"x": 1050, "dir": -1}, "gpa": {"x": 1300, "dir": -1}},
      "Gece Ali ne yaptı?", [
      ["nar", "Gece oldu. Ali yatağa yattı.", {"shot": "wide", "do": {"boy": {"lie": 1}}}],
      ["girl", "Dede, Ali çok sessiz. Ne yapıyor?", {"do": {"girl": {"face": 1}}, "shot": "two2"}],
      ["gpa", "Ali uyudu. Arapçada 'uyudu' {w} demektir.", {}],
      ["girl", "{w}... Ali {w}.", {"do": {"girl": {"pose": "point", "face": -1}}, "shot": "prop"}],
      ["gpa", "Şşş... Ali {w}. İyi geceler.", {"do": {"girl": {"pose": "down", "face": 1}}}],
      ], props=[{"t": "bed", "x": 420, "y": 800}], icon="sleep")

story("dhahaba", "gitti", "courtyard",
      {"dad": {"x": 900, "dir": 1}, "girl": {"x": 600, "dir": 1}, "gpa": {"x": 330, "dir": 1}},
      "Sabah baba ne yaptı?", [
      ["dad", "Hoşça kalın! Ben işe gidiyorum.", {"shot": "two", "do": {"dad": {"pose": "wave", "hold": "bag"}}}],
      ["nar", "Baba kapıdan çıktı.", {"shot": "wide", "do": {"dad": {"x": 1800, "pose": "hold"}, "girl": {"pose": "wave"}}}],
      ["girl", "Dede, babam nereye gitti?", {"do": {"girl": {"pose": "down", "face": -1}}}],
      ["gpa", "Baban işe gitti. Arapçada 'gitti' {w} demektir.", {}],
      ["girl", "{w}... Babam işe {w}.", {"do": {"girl": {"pose": "point", "face": 1}}}],
      ["gpa", "Evet. Akşam yine gelecek inşallah.", {"do": {"girl": {"pose": "down", "face": -1}}}],
      ], icon="go")

story("salam", "selam, barış", "courtyard",
      {"gpa": {"x": 800, "dir": 1}, "girl": {"x": 560, "dir": 1}, "nb": {"x": 1450, "dir": -1}},
      "Komşular karşılaşınca ne dedi?", [
      ["nar", "Komşu kapıya geldi.", {"shot": "wide", "do": {"nb": {"x": 1080}}}],
      ["nb", "Esselamu aleyküm!", {"do": {"nb": {"pose": "heart"}}, "shot": "two"}],
      ["gpa", "Ve aleyküm selam! Hoş geldin.", {"do": {"gpa": {"pose": "heart"}}}],
      ["girl", "Dede, ne dediniz?", {"do": {"gpa": {"pose": "down", "face": -1}, "nb": {"pose": "down"}}}],
      ["gpa", "Selam verdik. Arapçada selama {w} denir. Yani barış.", {}],
      ["girl", "{w}! Size {w} olsun.", {"do": {"girl": {"pose": "wave"}}, "shot": "two"}],
      ], icon="salam")

story("shukran", "teşekkürler", "hotel",
      {"gpa": {"x": 900, "dir": 1}, "girl": {"x": 680, "dir": 1}, "clerk": {"x": 1400, "dir": -1}},
      "Biri bize yardım edince Arapçada ne deriz?", [
      ["nar", "Otelde bir görevli çantamızı taşıdı.", {"shot": "wide", "do": {"clerk": {"x": 1150, "hold": "bag", "pose": "hold"}}}],
      ["clerk", "Buyurun, çantanız burada.", {"do": {"clerk": {"hold": None, "pose": "give"}}}],
      ["gpa", "{w}!", {"do": {"gpa": {"pose": "heart"}, "clerk": {"pose": "down"}}}],
      ["girl", "Dede, ne dedin?", {"do": {"gpa": {"pose": "down", "face": -1}}}],
      ["gpa", "Arapçada teşekkür ederim, {w} demektir.", {}],
      ["girl", "{w}!", {"do": {"girl": {"pose": "heart", "face": 1}}, "shot": "two"}],
      ["clerk", "Rica ederim. İyi tatiller!", {"do": {"clerk": {"pose": "wave"}}}],
      ], props=[{"t": "bagfloor", "x": 1080, "y": 800}], icon="thanks")

W = {w["id"]: w for w in json.load(open("words.json"))}
order = [i for d in PLAN for i in d]
assert sorted(order) == sorted(S) == sorted(W), (set(S) ^ set(W))
for di, day in enumerate(PLAN):
    for id in day:
        s = S[id]; s["word"] = W[id]["word"]; s["day"] = di + 1
        group = [x for x in day if x != id]
        pool = group + [x for x in order if x not in day and x != id]
        s["distract"] = [W[x]["word"] for x in (group + [o for o in pool if o not in group])[:2]]
json.dump({"names": NAMES, "plan": PLAN, "stories": [S[i] for i in order]},
          open("stories.json", "w"), ensure_ascii=False, indent=1)
print(len(S), "stories")

# ---- clearer speech: Turkish parts are whole sentences, the Arabic word stands on its own ----
import re
FIX = {
 "{w}... Babam, yani {w}!": "{w}... Babam geldi! {w}!",
 "Evet oğlum. Ben senin babanım. Yani {w}.": "Evet oğlum. Ben senin babanım. {w}.",
 "{w}! Annem, yani {w}.": "{w}! Benim annem. {w}.",
 "Seni seviyorum {w}!": "Seni seviyorum anneciğim! {w}!",
 "{w}... Sen bizim {w} mısın?": "{w}... Sen bizim dedemizsin. {w}!",
 "Evet. Ben sizin dedenizim. Yani {w}.": "Evet. Ben sizin dedenizim. {w}.",
 "{w} mı? Ali bir {w}!": "{w}... Ali bir oğlan. {w}!",
 "Evet! Ben bir {w}. Meryem de bir kız.": "Evet, ben bir oğlanım. {w}! Meryem de bir kız.",
 "Doğru. Ali bir {w}.": "Doğru. Ali bir oğlan. {w}.",
 "{w}... Meryem bir {w}!": "{w}... Meryem bir kız. {w}!",
 "Evet, ben bir {w}!": "Evet, ben bir kızım. {w}!",
 "{w}... Ali benim {w}.": "{w}... Ali benim kardeşim. {w}.",
 "{w}! Bu bizim {w}.": "{w}! Bu bizim evimiz. {w}.",
 "Evet kızım. Bu bizim {w}. Hadi içeri girelim.": "Evet kızım. Bu bizim evimiz. {w}. Hadi içeri girelim.",
 "Şu {w}. On iki numara.": "Odanız şurada, on iki numara. {w}.",
 "{w} mı? Ne demek?": "{w}... Bu ne demek, dede?",
 "{w}... Yumuşak bir {w}.": "{w}... Çok yumuşak bir yatak. {w}.",
 "Kızım, bana {w} getirir misin?": "Kızım, bana bir şey getirir misin? {w}!",
 "{w} mı? Bu ne demek, dede?": "{w}... Bu ne demek, dede?",
 "Buyur dede. Soğuk {w}.": "Buyur dede. Soğuk su. {w}.",
 "{w}! Sıcak {w}!": "{w}! Sıcacık ekmek! {w}!",
 "Bismillah. Çok lezzetli bir {w}.": "Bismillah. Çok lezzetli bir ekmek. {w}.",
 "{w}... Ben {w} çok severim!": "{w}... Ben yemeği çok severim! {w}!",
 "{w}! Büyük, sarı bir {w}.": "{w}! Büyük, sarı bir güneş. {w}.",
 "Evet. {w} bize ışık verir.": "Evet. {w}. Güneş bize ışık verir.",
 "{w}... Gümüş gibi bir {w}.": "{w}... Gümüş gibi parlıyor. {w}.",
 "Evet kızım. {w} geceyi aydınlatır.": "Evet kızım. {w}. Ay geceyi aydınlatır.",
 "{w}! Çok güzel bir {w}.": "{w}! Çok güzel bir yağmur. {w}.",
 "{w} rahmettir. Elhamdülillah.": "{w}. Yağmur rahmettir. Elhamdülillah.",
 "{w}... Elma {w}.": "{w}... Bir elma ağacı. {w}.",
 "Bu {w} meyve verir. Al, bir elma ye.": "{w}. Bu ağaç meyve verir. Al, bir elma ye.",
 "{w}! Uzun bir {w}.": "{w}! Uzun bir nehir. {w}.",
 "Evet. Balıklar {w} içinde yaşar.": "Evet. {w}. Balıklar nehirde yaşar.",
 "{w}... Çok yüksek bir {w}.": "{w}... Çok yüksek bir dağ. {w}.",
 "Tepesinde kar var. Ne güzel bir {w}.": "Tepesinde kar var. Ne güzel bir dağ. {w}.",
 "{w}! Bu benim {w}.": "{w}! Bu benim elim. {w}.",
 "Aferin. Temiz bir {w}. Şimdi yemeğe gel.": "Aferin. Elin tertemiz. {w}. Şimdi yemeğe gel.",
 "{w}... Bu benim {w}.": "{w}... Bu benim gözüm. {w}.",
 "{w}... Dedemin {w} ağrıyor.": "{w}... Dedemin başı ağrıyor. {w}.",
 "Biraz dinlen. {w} ağrısı geçer.": "Biraz dinlen. Başının ağrısı geçer.",
 "{w}... Benim {w} de seni seviyor!": "{w}... Benim kalbim de seni seviyor! {w}!",
 "Temiz bir {w} en güzel hazinedir.": "Temiz bir kalp en güzel hazinedir. {w}.",
 "Selam verdik. Arapçada selama {w} denir. Yani barış.": "Selam verdik. Arapçada selama şöyle denir: {w}. Yani barış.",
 "{w}! Size {w} olsun.": "{w}! Size selam olsun! {w}!",
 "Arapçada teşekkür ederim, {w} demektir.": "Arapçada teşekkür ederken şöyle deriz: {w}.",
 "{w}... Ali elmayı {w}!": "{w}... Ali elmayı yedi! {w}!",
 "Evet. Ali {w}. Elhamdülillah.": "Evet. Ali elmayı yedi. {w}. Elhamdülillah.",
 "{w}... Dede çayı {w}.": "{w}... Dede çayı içti. {w}.",
 "{w}... Ali {w}.": "{w}... Ali uyudu. {w}.",
 "Şşş... Ali {w}. İyi geceler.": "Şşş... Ali uyudu. {w}. İyi geceler.",
 "{w}... Babam işe {w}.": "{w}... Babam işe gitti. {w}.",
}
def clear(sub):
    sub = FIX.get(sub, sub)
    sub = re.sub(r"Arapçada ([^.]*?) \{w\} denir\.", r"Arapçada \1 şöyle denir: {w}.", sub)
    sub = re.sub(r"Arapçada '(\w+)' \{w\} demektir\.", r"Arapçada '\1' şöyle denir: {w}.", sub)
    return sub
d = json.load(open("stories.json"))
for s in d["stories"]:
    for l in s["lines"]: l[1] = clear(l[1])
    # the grandpa no longer says the word mid-sentence, so the girl asks right after it
json.dump(d, open("stories.json", "w"), ensure_ascii=False, indent=1)
