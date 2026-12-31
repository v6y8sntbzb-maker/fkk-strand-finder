document.addEventListener("DOMContentLoaded",()=>{
  const saved=localStorage.getItem("fkkDarkMode");
  const dark=saved==="1";
  document.body.classList.toggle("darkMode",dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content",dark?"#0b1724":"#0d6efd");
});
function setDarkMode(enabled){
  document.body.classList.toggle("darkMode",enabled);
  localStorage.setItem("fkkDarkMode",enabled?"1":"0");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content",enabled?"#0b1724":"#0d6efd");
  const b=document.getElementById("moreTheme");
  if(b) b.textContent=enabled?"☀️ Heller Modus":"🌙 Dunkler Modus";
  if(typeof map!=="undefined" && map) setTimeout(()=>map.invalidateSize(),80);
}
// v58.32: Zuverlässiger Offline-Hinweis und erneute Größenberechnung nach Rückkehr des Netzes.
(function(){
  function updateNetworkStatus(){
    const banner=document.getElementById("offlineBanner");
    if(!banner) return;
    const offline=!navigator.onLine;
    banner.classList.toggle("hidden",!offline);
    banner.textContent=offline
      ? "📡 Offline – gespeicherte FKK-Orte und Favoriten sind verfügbar. Kartenkacheln, neue Ortssuchen und Fahrzeiten benötigen Internet."
      : "✅ Verbindung wiederhergestellt.";
    if(!offline){
      window.setTimeout(()=>banner.classList.add("hidden"),2600);
      if(typeof map!=="undefined" && map) window.setTimeout(()=>map.invalidateSize(),150);
    }
  }
  window.addEventListener("online",updateNetworkStatus);
  window.addEventListener("offline",updateNetworkStatus);
  document.addEventListener("DOMContentLoaded",updateNetworkStatus);
})();

// FKK Strand Finder v56
// Statische FKK-Datenbasis. Die Suche kann vom GPS-Standort ODER von einem eingegebenen Ort starten.

document.addEventListener("DOMContentLoaded",()=>{ const b=document.getElementById("searchAction"); if(b) b.innerHTML='<span aria-hidden="true">⌕</span> FKK-Orte suchen'; });

const DATA_SNAPSHOT_DATE = "08.10.2026 · Teilprüfung Bayern/RLP/Brandenburg/Sachsen 31.12.2026";
const APP_VERSION = "v58.46";

const FKK_PLACES = [
  // v56 – weitere FKK-Badestellen aus aktueller FKK-Liste, Koordinaten separat geprüft
  {name:"Aileswasensee – FKK-Strand",lat:48.60199,lon:9.25984,label:"FKK",type:"Badesee",evidence:"Badesee-heute FKK + OpenStreetMap/Mapcarta",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/fkk/",status:"FKK-Strand am Aileswasensee; Koordinate des Sees geprüft.",active:true},
  {name:"Kleiner Ersinger Badesee – FKK-Bereich",lat:48.29344,lon:9.86377,label:"FKK",type:"Badesee",evidence:"Badesee-heute FKK + OpenStreetMap/Mapcarta",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/see/kleiner-ersinger-badesee/",status:"FKK-Bereich rund 300 m südlich des Kleinen Ersinger Badesees; Koordinate des Sees geprüft.",active:true},
  {name:"Kleiner Opfinger See – FKK-Strand",lat:47.99625,lon:7.74329,label:"Badeverbot – FKK-Zugang gesperrt",type:"Badesee",evidence:"Offizielle Stadt Freiburg: Badeverbot im Kleinen Opfinger See wegen erhöhter Cyanotoxin-Werte",source:"Stadt Freiburg – Forstamt",sourceUrl:"https://www.freiburg.de/pb/2097564.html",status:"Die Stadt Freiburg weist auf ihrer offiziellen Seite ein Badeverbot für den Kleinen Opfinger See (Ochsenmoos) aus, nachdem erhöhte Cyanotoxin-Werte festgestellt wurden. Bis zur ausdrücklichen Aufhebung bleibt der FKK-Badeeintrag deaktiviert; vor einem Besuch die aktuelle Allgemeinverfügung prüfen.",active:false},
  {name:"Baggersee Greffern – FKK-Bereich",lat:48.75310,lon:7.99120,label:"FKK",type:"Badesee",evidence:"Badeklar FKK + OpenStreetMap/Mapcarta",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"FKK-Bereich am Baggersee Greffern; Koordinate des Sees geprüft.",active:true},
  {name:"Baggersee Streitköpfle – FKK",lat:49.11772,lon:8.38260,label:"FKK",type:"Badesee",evidence:"Badesee-heute FKK + OpenStreetMap",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/fkk/",status:"FKK ist am Baggersee Streitköpfle verzeichnet; Koordinate des Badebereichs geprüft.",active:true},
  {name:"Baggersee Staffort – FKK",lat:49.08240,lon:8.50120,label:"FKK",type:"Badesee",evidence:"Badesee-heute FKK + OpenStreetMap",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/fkk/",status:"FKK ist am Baggersee Staffort verzeichnet; Koordinate des Sees geprüft.",active:true},
  {name:"Grötzinger Baggersee – FKK",lat:49.03100,lon:8.50530,label:"FKK",type:"Badesee",evidence:"Badesee-heute FKK + OpenStreetMap/Mapcarta",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/fkk/",status:"FKK ist am Grötzinger Baggersee verzeichnet; Koordinate des Sees geprüft.",active:true},
  {name:"Oberer Seewaldsee – FKK",lat:48.99270,lon:8.96900,label:"FKK",type:"Badesee",evidence:"Badesee-heute FKK + OpenStreetMap/Mapcarta",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/fkk/",status:"FKK ist am Oberen Seewaldsee verzeichnet; Koordinate des Sees geprüft.",active:true},
  // v52 – weitere einzeln geprüfte FKK-Stellen
  {name:"FKK-Strand Bötzsee – Petershagen/Eggersdorf",lat:52.55814,lon:13.83014,label:"FKK-Strand",type:"Badesee",evidence:"Stadtgui + OpenStreetMap-Kontext",source:"Stadtgui",sourceUrl:"https://www.stadtgui.de/nacktbaden/deutschland/brandenburg/eggersdorf_boetzsee.php",status:"Separater FKK-Strand am Bötzsee; GPS-Punkt aus der dokumentierten FKK-Stelle geprüft.",active:true},
  {name:"Almer Weiher – Mintraching",lat:48.96472,lon:12.29128,label:"FKK",type:"Badesee",evidence:"Stadtgui + Naturist Compass",source:"Stadtgui / Naturist Compass",sourceUrl:"https://www.stadtgui.de/nacktbaden/deutschland/bayern/regensburg_mintraching_almer_weiher.php",status:"FKK wird rund um den See geduldet; Haupt-FKK-Bereich auf der Halbinsel. Koordinate auf den dokumentierten FKK-Punkt gesetzt.",active:true},
  {name:"FKK Birkensee – Röthenbach an der Pegnitz",lat:49.45586,lon:11.25958,label:"FKK",type:"Badesee",evidence:"Stadtgui + Naturist Compass",source:"Stadtgui / Naturist Compass",sourceUrl:"https://www.stadtgui.de/nacktbaden/deutschland/bayern/nuernberg_birkensee.html",status:"Etablierte FKK-Stelle am Birkensee bei Nürnberg; GPS-Punkt auf den dokumentierten FKK-Bereich gesetzt.",active:true},
  // v43 – Brandenburg: weitere einzeln geprüfte FKK-Strandobjekte
  {name:"FKK-Strand Cottbus – Klein Gaglow",lat:51.72946,lon:14.2899,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + Badeklar",source:"OpenStreetMap / Mapcarta / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand in Kolkwitz/Klein Gaglow bei Cottbus verzeichnet; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Strand Buchwalde – Senftenberger See",lat:51.51149,lon:14.02942,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + Badeklar",source:"OpenStreetMap / Mapcarta / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"FKK-Strand Buchwalde am Senftenberger See; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Strand Caputh – Schwielowsee",lat:52.35896,lon:13.02104,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + FKK-Verzeichnis",source:"OpenStreetMap / Mapcarta",sourceUrl:"https://mapcarta.com/de/W1299815903",status:"Als FKK-Strand bei Caputh am Schwielowsee verzeichnet; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Strand Limsdorf – Melangsee",lat:52.15388,lon:13.99949,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap",source:"OpenStreetMap / Mapcarta",sourceUrl:"https://mapcarta.com/de/W498083358",status:"Als FKK Strand am Melangsee bei Limsdorf verzeichnet; OSM-Objekt geprüft. Vor Ort auf aktuelle Kennzeichnung achten.",active:true},

  // v42 – Brandenburg/Sachsen: weitere verifizierte FKK-Strandabschnitte
  {name:"FKK-Strand Prenzlau",lat:53.28843,lon:13.87771,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + Badeklar",source:"OpenStreetMap / Mapcarta / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand bei Prenzlau verzeichnet; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Strand Hohennauen – Rathenow",lat:52.66349,lon:12.36544,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + Badeklar + Stadt Rathenow",source:"OpenStreetMap / Badeklar / Stadt Rathenow",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"FKK-Strand am Hohennauener-Ferchesarer See; örtliche Hinweise beachten.",active:true},
  {name:"FKK-Strand Niemtzsch – Senftenberger See",lat:51.48207,lon:13.98216,label:"FKK-Hinweis – Südsee-Umfeld",type:"Badesee",evidence:"OpenStreetMap-Markierung; offizielle FKK-Übersicht nennt Buchwalde, Großkoschen und Südsee, aber nicht Niemtsch",source:"OpenStreetMap / Lausitzer Seenland",sourceUrl:"https://www.lausitzerseenland.de/de/service/infomaterial/faq/artikel-an_welchen_seen_und_strandbereichen_befinden_sich_fkk-straende.html",status:"Ein kartiertes FKK-Strandobjekt liegt bei Niemtzsch. Die offizielle Lausitzer-Seenland-Übersicht bestätigt FKK am Senftenberger See unter anderem im Bereich Südsee, führt Niemtsch aber nicht separat auf. Eintrag bleibt als Hinweis aktiv; genaue Zuordnung zum Südsee-Abschnitt vor Ort prüfen.",active:true},
  {name:"FKK-Strand Bärwalder See – Boxberg",lat:51.39385,lon:14.57813,label:"FKK-Strand",type:"Badesee",evidence:"Stadtgui + Lausitzer Seenland",source:"Stadtgui / Lausitzer Seenland",sourceUrl:"https://www.lausitzerseenland.de/de/erleben/urlaub-mit-hund/hundestraende/artikel-badestrand-baerwalder-see-uferbereich-boxberg-o-l-.html",status:"Ausgeschilderter FKK-Strand am Boxberger Ufer; Badesaison und örtliche Strandordnung beachten.",active:true},
  {name:"FKK-Strand Bärwalder See – Uhyst",lat:51.37301,lon:14.51335,label:"FKK-Strand",type:"Badesee",evidence:"Lausitzer Seenland + Reiseland Brandenburg",source:"Lausitzer Seenland / Reiseland Brandenburg",sourceUrl:"https://www.lausitzerseenland.de/de/die-seen/seeprofile/baerwalder-see/standort-6-m2/artikel-standort-6-m2.html",status:"Ausgeschilderter FKK-Strand am Uhyster Ufer; Badesaison 15.05.–15.09. beachten.",active:true},

  // v41 – weitere verifizierte FKK-Stellen; Koordinaten gezielt geprüft
  {name:"FKK-Strand Hennersdorf",lat:51.63453,lon:13.62847,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap / Mapcarta",source:"OpenStreetMap / Mapcarta",sourceUrl:"https://mapcarta.com/de/W347279948",status:"Als FKK-Strand am Hennersdorfer See verzeichnet.",active:true},
  {name:"FKK-Strand Wangels",lat:54.31000,lon:10.78200,label:"FKK-Strand",type:"Strand",evidence:"Ortsrecht + FKK-Verzeichnis",source:"Gemeinde Wangels / ClothingOptional",sourceUrl:"https://clothingoptional.org/locations/germany/schleswig-holstein/fkk-strand-wangels-schleswig-holstein/",status:"FKK-Strand im Bereich des Weißhäuser Strandes; örtliche Strandregelung beachten.",active:true},
  {name:"FKK-Strand am Felixsee",lat:51.61280,lon:14.54800,label:"FKK-Strand",type:"Badesee",evidence:"Aktuelle FKK-Quelle + Kartenpunkt",source:"ClothingOptional / Kartenquellen",sourceUrl:"https://clothingoptional.org/locations/germany/brandenburg/fkk-strand-am-felixsee-brandenburg/",status:"FKK-Bereich am Felixsee; Zugang und lokale Regeln vor Ort beachten.",active:true},
  {name:"Walldorfer Badesee – FKK-Nordufer",lat:50.01511,lon:8.59781,label:"FKK-Nordufer",type:"Badesee",evidence:"Stadtgui + Ortsbeschreibung",source:"Stadtgui / Wikivoyage",sourceUrl:"https://www.stadtgui.de/nacktbaden/deutschland/hessen/moerfelden_walldorf_walldorfer_badesee.php?seite=4",status:"FKK-Bereich am Nordufer; Strandbad und Parkplatz sind gebührenpflichtig.",active:true},
  // v40 – weitere verifizierte FKK-Orte aus OSM/Badeklar und ergänzenden Ortsquellen
  {name:"Malge – FKK Strand",lat:52.37268,lon:12.48060,label:"Teilweise FKK",type:"Badesee",evidence:"Offizielles Badegewässerprofil Brandenburg: teilweise FKK",source:"Land Brandenburg – Badestellenportal",sourceUrl:"https://badestellen.brandenburg.de/pl/badestelle?_zitbb_badestellen_details_portlet_ZitbbBadestellenPortlet_badestellenId=31511810&_zitbb_badestellen_details_portlet_ZitbbBadestellenPortlet_bnr=20",status:"Das offizielle Badegewässerprofil beschreibt den Strand Malge am Breitlingsee als teilweise FKK. Nicht der gesamte Strand ist textilfrei; örtliche Kennzeichnung beachten.",active:true},
  {name:"FKK-Strand Parkstetten – Weiher 12",lat:48.93790,lon:12.56660,label:"FKK-Strand",type:"Badesee",evidence:"Ortsquelle + FKK-Verzeichnis",source:"Sehenswerter Bayerischer Wald / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"FKK-Badeplatz am Weiher 12; Koordinate aus Ortsbeschreibung.",active:true},
  {name:"FKK-Badeplatz Halblech",lat:47.61837,lon:10.75841,label:"FKK-Badeplatz",type:"Badesee",evidence:"OpenStreetMap + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badeplatz verzeichnet; OSM-Badeobjekt geprüft.",active:true},
  {name:"FKK-Strand Herrenwieser Weiher – Kempten",lat:47.71500,lon:10.25200,label:"FKK-Strand",type:"Badesee",evidence:"Ortsquelle + FKK-Verzeichnis",source:"ClothingOptional / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand in Kempten verzeichnet; Koordinate der FKK-Stelle.",active:true},
  {name:"FKK-Strand Biggesee – Attendorn",lat:51.09470,lon:7.86170,label:"FKK-Strand",type:"Stausee",evidence:"Ortsquelle + FKK-Verzeichnis",source:"ClothingOptional / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"FKK-Strand am Biggesee; Koordinate der verzeichneten FKK-Stelle.",active:true},

  // v39 – weitere verifizierte FKK-Strände aus OSM/Badeklar
  {name:"FKK-Strand Surendorf",lat:54.48119,lon:10.09070,label:"FKK-Strand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK Strand Wallnau – Fehmarn",lat:54.48893,lon:11.01425,label:"FKK-Strand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Strand Kappeln – Olpenitz",lat:54.65529,lon:10.03272,label:"FKK-Strand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Badestrand Grömitz",lat:54.16818,lon:11.02396,label:"FKK-Badestrand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badestrand verzeichnet; Koordinate des OSM-Punkts geprüft.",active:true},
  {name:"FKK-Bereich Timmendorfer Strand",lat:54.00901,lon:10.77273,label:"FKK-Bereich",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Bereich verzeichnet; OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Bereich Großsander",lat:53.29224,lon:7.82050,label:"FKK geduldet",type:"Badesee",evidence:"Sekundäre Ortsbeschreibung; keine offizielle Ausweisung",source:"nudeplaces / NaturZone",sourceUrl:"https://www.nudeplaces.de/germany/grosssander__uplengen",status:"Kein offiziell ausgewiesener FKK-Bereich. FKK wird am Westufer gegenüber dem Versorgungsgebäude laut Ortsbeschreibung seit Jahren geduldet; Regeln und Beschilderung vor Ort beachten.",active:true},
  {name:"FKK Chiemsee – Übersee",lat:47.83943,lon:12.46584,label:"FKK-Badeplatz",type:"Badesee",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badeplatz verzeichnet; ausgewiesener FKK-Bereich am Chiemsee.",active:true},

  // v28 – weitere verifizierte FKK-Strände (OSM/Badeklar)
  {name:"FKK Strand Falckenstein – Kiel",lat:54.41369,lon:10.18598,label:"FKK-Strand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet"},
  {name:"FKK Strand Avendorf – Fehmarn",lat:54.40235,lon:11.12220,label:"FKK-Strand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet"},
  {name:"FKK Strand Wulfener Hals – Fehmarn",lat:54.40768,lon:11.18514,label:"FKK-Strand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet"},
  {name:"FKK Strand Niedamm / Golsmaas – Pommerby",lat:54.76033,lon:9.97403,label:"FKK-Strand",type:"Ostseestrand",evidence:"OpenStreetMap-Koordinate + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet"},

  // v27 – weitere FKK-Badestellen mit überprüfbaren OSM/Quellen-Koordinaten
  {name:"Niklassee FKK – Bad Schussenried",lat:48.01066,lon:9.69657,label:"FKK-Bereich",type:"Badesee",evidence:"FKK-Verzeichnis + OpenStreetMap-Koordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badestelle verzeichnet; Koordinate des OSM-Schwimmbereichs geprüft.",active:true},
  {name:"FKK-Strand Baiersdorf",lat:49.66563,lon:11.02236,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + OpenStreetMap-Koordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate des OSM-Strandobjekts geprüft.",active:true},
  {name:"Klostersee Triefenstein – FKK",lat:49.80225,lon:9.61784,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + OpenStreetMap-Koordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Direkter FKK-Strand am Klostersee; separates OSM-Strandobjekt geprüft.",active:true},
  {name:"FKK-Badestelle Arkenberger Baggersee",lat:52.63675,lon:13.41536,label:"FKK-Badestelle",type:"Badesee",evidence:"FKK-Verzeichnis + OpenStreetMap-Koordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badestelle verzeichnet; Koordinate des OSM-Strandobjekts geprüft.",active:true},
  {name:"Baggersee Diez",lat:50.37018,lon:7.99191,label:"FKK-Bereich",type:"Badesee",evidence:"FKK-Verzeichnis + OpenStreetMap-Koordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badestelle verzeichnet; Koordinate des OSM-Gewässers geprüft.",active:true},
  {name:"Geiseltalsee – FKK-Strand Stöbnitz",lat:51.31672,lon:11.82097,label:"FKK-Strand",type:"Badesee",evidence:"Stadt Mücheln + Geiseltalsee Betreiber: bewachte FKK-Zone am Strandbad Stöbnitz",source:"Stadt Mücheln / Geiseltalsee Betreiber",sourceUrl:"https://www.muecheln.de/strand",status:"Stadt Mücheln und Betreiber bestätigen am bewachten Strandbad Stöbnitz eine FKK-Zone neben dem Textilbereich. Koordinate markiert das Strandbad, nicht die exakte Zonengrenze; Saisonbetrieb beachten.",active:true},

  // v25 – weitere FKK-Badestellen mit belegten Koordinaten
  {name:"Badesee Westrittrum",lat:52.9705,lon:8.3171,label:"FKK-Hinweis unbestätigt",type:"Badesee",evidence:"Nur sekundäres FKK-Verzeichnis; Gemeinde bestätigt Badegewässer, aber keine FKK-Ausweisung",source:"Badesee-heute / Gemeinde Großenkneten",sourceUrl:"https://www.grossenkneten.de/portal/seiten/bademoeglichkeiten-900000063-22300.html",status:"Die Gemeinde beschreibt den See als frei zugängliches Badegewässer, bestätigt jedoch keinen FKK-Bereich. Die FKK-Angabe stammt nur aus einem Verzeichnis und ist nicht amtlich belegt; vorerst als unbestätigt gekennzeichnet.",active:true},
  {name:"Großer Heidesee – Bad Laer",lat:52.0970,lon:8.0478,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis + OSM-Koordinate",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/fkk/niedersachsen/",status:"Als FKK-Ort in Niedersachsen verzeichnet.",active:true},
  {name:"Kiefhölzer Teich",lat:51.8303,lon:10.3686,label:"FKK-Hinweis unbestätigt",type:"Badesee",evidence:"OpenStreetMap-FKK-Markierung; amtlicher Atlas bestätigt nur Badestelle, nicht FKK",source:"OpenStreetMap / NLGA Niedersachsen",sourceUrl:"https://www.apps.nlga.niedersachsen.de/batlas/index.php?b=DENI_PR_TK25_4128_01&p=bx",status:"Der amtliche Badegewässer-Atlas bestätigt den Badeteich, nennt aber keinen FKK-Bereich. Eine textilfreie Stelle ist nur kartografisch verzeichnet; deshalb nicht als amtlich ausgewiesen darstellen.",active:true},
  {name:"Kronensee",lat:52.3709,lon:8.2372,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis + OSM",source:"Badesee-heute / OpenStreetMap",sourceUrl:"https://badesee-heute.de/fkk/niedersachsen/",status:"FKK-Bereich am Südwestufer verzeichnet.",active:true},
  {name:"Goldbergsee – Ohlenstedt (FKK-Westufer)",lat:53.2869,lon:8.7575,label:"FKK-Abschnitt ausgewiesen",type:"Badesee",evidence:"Amtlicher Badegewässer-Atlas Niedersachsen",source:"NLGA Niedersachsen / Landkreis Osterholz",sourceUrl:"https://www.apps.nlga.niedersachsen.de/batlas/index.php?b=DENI_PR_TK25_2718_03&p=bx",status:"Am Westufer des Goldbergsees ist ein FKK-Abschnitt beschrieben. Kartenpunkt auf die amtliche Badestellen-Koordinate des Goldbergsees korrigiert; der genaue Zugang zum FKK-Ufer liegt westlich davon.",active:true},
  {name:"FKK-Bad Borkum",lat:53.6189,lon:6.7461,label:"FKK-Strand ausgewiesen",type:"Küstenstrand",evidence:"Amtlicher Badegewässer-Atlas Niedersachsen",source:"NLGA Niedersachsen / Stadt Borkum",sourceUrl:"https://www.apps.nlga.niedersachsen.de/batlas/index.php?b=DENI_PR_TK25_2306_01&p=bx",status:"Amtlich beschriebener FKK-Badestrand im Norden Borkums. Koordinate aus dem Badegewässer-Atlas; vor Ort nur die markierten Badefelder nutzen.",active:true},
  {name:"Kleiner Bornhorster See",lat:53.1841,lon:8.2686,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/niedersachsen/",status:"Mehrere aktive Einträge mit gleichem Ortsnamen und unterschiedlichen Koordinaten; exakten FKK-Zugang vor Ort bzw. anhand einer offiziellen Quelle prüfen – Ortszuordnung derzeit unklar.",active:true},
  {name:"Wippinger Kolk",lat:52.9146,lon:7.3920,label:"FKK geduldet",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/niedersachsen/",status:"Als FKK-Bereich mit Duldung verzeichnet.",active:true},
  {name:"Woldsee",lat:53.1604,lon:8.1200,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/niedersachsen/",status:"FKK-Bereich am Südostufer verzeichnet.",active:true},
  {name:"Stadtwaldsee – Bremen",lat:53.1118,lon:8.8288,label:"FKK-Bereich ausgewiesen",type:"Badesee",evidence:"Offizielle Information des Sportamts Bremen",source:"Sportamt Bremen / Bremen.de",sourceUrl:"https://www.sportamt.bremen.de/sport-in-bremen/bademoeglichkeiten/badestellen/weitere-informationen-zu-den-badestellen-an-seen-2259",status:"Das Sportamt Bremen beschreibt am östlichen Ufer des Stadtwaldsees ausdrücklich einen FKK-Bereich. Kartenpunkt bleibt auf dem bisherigen Strandbereich.",active:true},
  {name:"Nordseestrand Duhnen – FKK-Düne",lat:53.88246,lon:8.62793,label:"FKK-Strand ausgewiesen",type:"Küstenstrand",evidence:"Offizielle Tourismusinformation Cuxhaven + OpenStreetMap-FKK-Strandobjekt",source:"Nordseeheilbad Cuxhaven / OpenStreetMap",sourceUrl:"https://www.nordseeheilbad-cuxhaven.de/entdecken/poi/fkk-strand",status:"Offizieller FKK-Abschnitt am westlichen Ende der Duhner Promenade, Strandabschnitt 1. Koordinate auf das kartierte FKK-Strandobjekt korrigiert.",active:true},
  {name:"Nordseestrand Oase – Norderney",lat:53.7229,lon:7.2390,label:"FKK erlaubt",type:"Küstenstrand",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/niedersachsen/",status:"Eine textilfreie Stelle verzeichnet.",active:true},
  {name:"FKK-Strand Großkoschen – Senftenberger See",lat:51.498805,lon:14.061470,label:"FKK-Strand ausgewiesen",type:"Badesee",evidence:"Offizielle Tourismusinformation Lausitzer Seenland + FKK-FAQ",source:"Zweckverband Lausitzer Seenland Brandenburg",sourceUrl:"https://www.ngp.lausitzerseenland.de/de/erleben/familienurlaub/badespass-und-wassererlebnisse/artikel-seestrand-grosskoschen-senftenberger-see.html",status:"Am Seestrand Großkoschen sind separat ausgewiesene Textil- und FKK-Abschnitte vorhanden. Koordinate des Strandbereichs; die genaue FKK-Grenze vor Ort beachten.",active:true},
  {name:"FKK-Strand Südsee – Senftenberger See",lat:51.479565,lon:14.002247,label:"FKK-Strand ausgewiesen",type:"Badesee",evidence:"Offizielle FKK-FAQ Lausitzer Seenland + kartierter Strandpunkt",source:"Zweckverband Lausitzer Seenland Brandenburg",sourceUrl:"https://www.lausitzerseenland.de/de/service/infomaterial/faq/artikel-an_welchen_seen_und_strandbereichen_befinden_sich_fkk-straende.html",status:"Die offizielle FKK-Übersicht nennt die Südsee als ausgewiesenen FKK-Strandbereich. Koordinate auf den kartierten Südsee-Strand gesetzt; genaue Strandabschnittsgrenzen vor Ort beachten.",active:true},
  {name:"Naturbad Luppa – FKK-Strand",lat:51.346320,lon:12.975457,label:"FKK-Bereich ausgewiesen",type:"Badesee",evidence:"Aktuelle Betreiberseite Naturbad Luppa; FKK-Strand ausgeschildert",source:"Naturcamp Luppa",sourceUrl:"https://www.naturcampluppa.de/naturbad/",status:"Der Betreiber weist rund 1.000 m des etwa 1.500 m langen Strandes als ausgeschilderten FKK-Bereich aus. Saison laut Betreiber 15.05.–15.09.; Koordinate des Naturbads, nicht der exakten FKK-Grenze.",active:true},{name:"Haselbacher See",lat:51.0838,lon:12.3978,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/sachsen/",status:"Drei textilfreie Stellen verzeichnet.",active:true},
  {name:"Partwitzer See",lat:51.5215,lon:14.1425,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/sachsen/",status:"FKK-Bereich am Nordufer verzeichnet.",active:true},
  {name:"Störmthaler See",lat:51.2293,lon:12.4536,label:"FKK üblich",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/sachsen/",status:"Zwei textilfreie Stellen verzeichnet.",active:true},
  {name:"Talsperre Bautzen",lat:51.20227,lon:14.45231,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/sachsen/",status:"Mehrere aktive Einträge mit gleichem Ortsnamen und unterschiedlichen Koordinaten; exakten FKK-Zugang anhand einer offiziellen Quelle prüfen – Ortszuordnung derzeit unklar.",active:true},
  // Badeklar – zusätzliche FKK-Badestellen mit zuvor verifizierten Routenkoordinaten
  {name:"Baggersee Kollerinsel – Brühl",lat:49.3781,lon:8.4779,label:"FKK-Bereich",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badestelle verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"Baggersee – Eggenstein",lat:49.0867,lon:8.3713,label:"FKK-Bereich",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Badestelle verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"FKK-Strand Brühl",lat:49.38283,lon:8.4672,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"FKK-Strand Freiburg im Breisgau",lat:48.00545,lon:7.76027,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"FKK-Strand Kressbronn am Bodensee",lat:47.58436,lon:9.57295,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"FKK-Strand Lichtenau",lat:48.74407,lon:7.98809,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"FKK-Strand Neuenburg am Rhein",lat:47.7601,lon:7.54694,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"FKK-Strand Rheinmünster",lat:48.75248,lon:7.98779,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},
  {name:"FKK-Strand Rheinstetten",lat:48.96672,lon:8.32051,label:"FKK-Strand",type:"Badesee",evidence:"FKK-Verzeichnis + Routenkoordinate",source:"Badeklar / OpenStreetMap",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand verzeichnet; Koordinate über die ausgewiesene Routenposition geprüft.",active:true},

  // Niedersachsen / Norddeutschland
  {name:"Altwarmbüchener See",lat:52.4211,lon:9.8506,label:"FKK möglich",type:"Badesee",evidence:"Aktuelles FKK-Verzeichnis; amtliche Quellen bestätigen Badestellen, nicht die FKK-Ausweisung",source:"Baden und Schwimmen / Badegewässer-Atlas Niedersachsen",sourceUrl:"https://www.baden-und-schwimmen.de/deutschland/niedersachsen/isernhagen/altwarmbuechener-see",status:"FKK wird am See als möglich beschrieben, ist in den amtlichen Badegewässer-Informationen aber nicht als ausgewiesene FKK-Zone bestätigt. Der Kartenpunkt bezeichnet den See, nicht den konkreten textilfreien Uferabschnitt." ,active:true},
  {name:"Ricklinger Kiesteiche – Sieben-Meter-Teich",lat:52.3369,lon:9.7450,label:"FKK-Bereich ausgewiesen",type:"Badesee",evidence:"offizielle Quelle",source:"Region Hannover",sourceUrl:"https://www.visit-hannover.com/Kultur-Sehensw%C3%BCrdigkeiten/Hannover-Urlaubsregion/Ausflugsziele-in-der-Region/Natur-Landschaft/Seen/Ricklinger-Kiesteiche",status:"Das Nordufer des Sieben-Meter-Teichs ist als FKK-Bereich ausgewiesen." ,active:true},
  {name:"Kennel-Bad",lat:52.24216,lon:10.52115,label:"Abgetrennter FKK-Bereich",type:"Naturbad",evidence:"offizielle Quelle",source:"Kennel-Bad",sourceUrl:"https://kennel-bad.de/",status:"Das Bad verfügt über einen abgetrennten FKK-Bereich." ,active:true},
  {name:"Allersee Wolfsburg",lat:52.43361,lon:10.81917,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/niedersachsen/",status:"Mehrere aktive Einträge mit gleichem Ortsnamen und unterschiedlichen Koordinaten; exakten FKK-Zugang anhand einer offiziellen Quelle prüfen – Ortszuordnung derzeit unklar.",active:true},
  {name:"Oldenstädter See – Uelzen",lat:52.982843,lon:10.588481,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/niedersachsen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Fümmelsee – Wolfenbüttel",lat:52.1679,lon:10.5017,label:"FKK",type:"Naturbad",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/niedersachsen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Inselsee – FKK-Strand",lat:53.30388,lon:10.48878,label:"FKK-Strand",type:"Badesee",evidence:"offizielle Quelle",source:"Gemeinde Scharnebeck",sourceUrl:"https://gemeinde-scharnebeck.de/kultur-und-tourismus/inselsee/",status:"Die Gemeinde nennt ausdrücklich einen FKK-Strand am Inselsee." ,active:true},
  {name:"Pulvermühlenteich – Seevetal",lat:53.41451,lon:10.03654,label:"FKK",type:"See",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/niedersachsen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},

  // Schleswig-Holstein / Nordsee
  {name:"Bottsand",lat:54.42833,lon:10.29180,label:"FKK erlaubt",type:"Strand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/bottsand/",status:"Eine FKK-Stelle ist in OpenStreetMap als textilfrei verzeichnet." ,active:true},
  {name:"Holnis Drei",lat:54.8628,lon:9.5963,label:"FKK erlaubt",type:"Strand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/holnis-drei/",status:"Eine FKK-Stelle ist in OpenStreetMap als textilfrei verzeichnet." ,active:true},
  {name:"Kalifornien Kurstrand",lat:54.4309,lon:10.3691,label:"FKK-Bereich ausgewiesen",type:"Strand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/kalifornien-kurstrand/",status:"Ein FKK-Bereich ist in OpenStreetMap ausgewiesen." ,active:true},
  {name:"Dagebüll",lat:54.7294,lon:8.6935,label:"FKK-Bereich ausgewiesen",type:"Nordseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/dagebuell/",status:"Mehrere FKK-Stellen sind als ausgewiesene FKK-Bereiche verzeichnet." ,active:true},
  {name:"Elpersbütteler Deich",lat:54.0893,lon:8.9565,label:"FKK erlaubt",type:"Nordseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/elpersbuetteler-deich/",status:"Eine FKK-Stelle ist als FKK erlaubt verzeichnet." ,active:true},
  {name:"Föhr – Nieblum FKK-Strand",lat:54.6901,lon:8.4600,label:"FKK-Bereich ausgewiesen",type:"Nordseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/foehr-nieblum-fkk-strand/",status:"Mehrere ausgewiesene FKK-Stellen sind verzeichnet." ,active:true},

  // Mecklenburg-Vorpommern / Ostsee
  {name:"Ahlbeck – Sportferienpark",lat:53.9400,lon:14.1900,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-ahlbeck-sportferienpark/",status:"Mehrere FKK-Bereiche sind verzeichnet." ,active:true},
  {name:"Ahrenshoop – Hohes Ufer",lat:54.3772,lon:12.4088,label:"FKK",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-ahrenshoop-hohes-ufer/",status:"Als textilfreie Stelle verzeichnet." ,active:true},
  {name:"Ahrenshoop – REHA-Klinik",lat:54.3908,lon:12.4357,label:"FKK",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-ahrenshoop-reha-klinik/",status:"Als textilfreie Stelle verzeichnet." ,active:true},
  {name:"Born – Nordstrand Bernsteinweg",lat:54.4573,lon:12.5483,label:"Textilfreiheit vorgeschrieben",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-born-nordstrand-bernsteinweg/",status:"Als textilfreie Stelle verzeichnet." ,active:true},
  {name:"Börgerende – Ferien-Camp",lat:54.1540,lon:11.9009,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-boergerende-ferien-camp/",status:"Als FKK-Stelle verzeichnet." ,active:true},
  {name:"Dierhagen – Am Plateau",lat:54.2936,lon:12.3305,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-dierhagen-am-plateau/",status:"Als FKK-Stelle verzeichnet." ,active:true},
  {name:"Dierhagen – Dierhagen-Ost",lat:54.3094,lon:12.3505,label:"FKK",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-dierhagen-dierhagen-ost/",status:"Als textilfreie Stelle verzeichnet." ,active:true},
  {name:"Nienhagen – Strandtreppe",lat:54.1649,lon:11.9475,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-nienhagen-strandtreppe/",status:"Mehrere FKK-Stellen sind verzeichnet." ,active:true},
  {name:"Prerow – An der Seebrücke",lat:54.4536,lon:12.5695,label:"Textilfreiheit vorgeschrieben",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-prerow-an-der-seebruecke/",status:"Als textilfreie Stelle verzeichnet." ,active:true},
  {name:"Prerow – Parkplatz Hohe Düne",lat:54.4514,lon:12.5922,label:"FKK-Bereich ausgewiesen",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-prerow-parkplatz-hohe-duene/",status:"Ein ausgewiesener FKK-Bereich ist verzeichnet." ,active:true},
  {name:"Karlshagen – Campingplatz",lat:54.1111,lon:13.8573,label:"FKK",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-karlshagen-campingplatz/",status:"Mehrere FKK-Stellen sind verzeichnet." ,active:true},
  {name:"Karlshagen – Hauptstrand",lat:54.1208,lon:13.8442,label:"FKK",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-karlshagen-hauptstrand/",status:"Als FKK-Stelle verzeichnet." ,active:true},
  {name:"Koserow – FKK-Parkplatz",lat:54.0644,lon:13.9838,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-koserow-fkk-parkplatz/",status:"Mehrere FKK-Bereiche sind verzeichnet." ,active:true},
  {name:"Koserow – Kurplatz",lat:54.0591,lon:14.0004,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-koserow-kurplatz/",status:"Ein FKK-Bereich ist verzeichnet." ,active:true},
  {name:"Trassenheide – Campingplatz",lat:54.0918,lon:13.8910,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-trassenheide-campingplatz/",status:"Mehrere FKK-Stellen sind verzeichnet." ,active:true},
  {name:"Trassenheide – Hauptstrand",lat:54.0967,lon:13.8805,label:"FKK",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-trassenheide-hauptstrand/",status:"Als textilfreie Stelle verzeichnet." ,active:true},
  {name:"Wustrow – Fischländer Strand",lat:54.3516,lon:12.3856,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-wustrow-fischlaender-strand/",status:"Mehrere FKK-Bereiche sind verzeichnet." ,active:true},
  {name:"Zingst – Kurhaus",lat:54.4418,lon:12.6824,label:"FKK-Bereich ausgewiesen",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-zingst-kurhaus/",status:"Ein ausgewiesener FKK-Bereich ist verzeichnet." ,active:true},
  {name:"Zingst – Müggenburg",lat:54.4420,lon:12.7461,label:"FKK-Bereich ausgewiesen",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-zingst-mueggenburg/",status:"Mehrere FKK-Bereiche sind verzeichnet." ,active:true},
  {name:"Zinnowitz – Campingplatz",lat:54.0860,lon:13.9041,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-zinnowitz-campingplatz/",status:"Als FKK-Stelle verzeichnet." ,active:true},
  {name:"Zinnowitz – Hauptzugang",lat:54.0785,lon:13.9250,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-zinnowitz-hauptzugang/",status:"Als FKK-Stelle verzeichnet." ,active:true},
  {name:"Ückeritz – DLRG",lat:54.0183,lon:14.0685,label:"FKK erlaubt",type:"Ostseestrand",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/strand/ostsee-ueckeritz-dlrg/",status:"Ein FKK-Bereich ist verzeichnet." ,active:true},

  // Brandenburg / Sachsen / Thüringen / Sachsen-Anhalt
  {name:"Beetzsee",lat:52.4780,lon:12.5800,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Badesee verzeichnet." ,active:true},
  {name:"Germendorfer Waldsee",lat:52.7180,lon:13.1900,label:"FKK-Bereich ausgewiesen",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als ausgewiesener FKK-Bereich verzeichnet." ,active:true},
  {name:"Helenesee",lat:52.2620,lon:14.4250,label:"FKK-Strand gesperrt",type:"Badesee",evidence:"LBGR-Sperrverfügung 2021/Änderung 2024 + Betreiberhinweis",source:"LBGR Brandenburg / Helenesee Betreiber",sourceUrl:"https://lbgr.brandenburg.de/lbgr/de/aktuell/buergerinformationen/helenesee/",status:"Der bisherige FKK-Strand liegt im gesperrten Nord-/Nordostuferbereich. 2024 wurde nur ein begrenzter Abschnitt am Ostufer freigegeben; der Betreiber weist weiterhin auf die Sperrung der Strände hin. FKK-Zugang am bisherigen Punkt nicht bestätigt; Datensatz vorläufig deaktiviert." ,active:false},
  {name:"Cospudener See",lat:51.2670,lon:12.3363,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/cospudener-see/",status:"Mehrere FKK-Stellen sind verzeichnet." ,active:true},
  {name:"Bärwalder See",lat:51.3782,lon:14.5446,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/baerwalder-see/",status:"Mehrere FKK-Stellen sind verzeichnet." ,active:true},
  {name:"Talsperre Pöhl",lat:50.542771,lon:12.202651,label:"FKK-Bereich ausgewiesen",type:"Stausee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/talsperre-poehl/",status:"Als FKK-Stelle verzeichnet." ,active:true},
  {name:"Altmühlsee",lat:49.14486,lon:10.72187,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/altmuehlsee/",status:"Eine FKK-Stelle ist verzeichnet." ,active:true},
  {name:"Großer Alpsee",lat:47.5726,lon:10.1732,label:"FKK-Badeplatz beschrieben",type:"Badesee",evidence:"Touristische Ortsinformation Alpsee Immenstadt: FKK-Badeplatz an der Südseite Richtung Trieblings",source:"Alpsee Immenstadt",sourceUrl:"https://www.alpsee-immenstadt.de/alpsee-baden/",status:"Die örtliche Tourismusinformation beschreibt einen FKK-Badeplatz an der Südseite des Großen Alpsees in Richtung Trieblings. Die Koordinate ist nur eine grobe Orientierung am See; den konkreten Zugang vor Ort prüfen." ,active:true},
  {name:"Hohenwarte-Stausee",lat:50.6061,lon:11.5708,label:"FKK erlaubt",type:"Stausee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/hohenwarte-stausee/",status:"Mehrere FKK-Stellen sind verzeichnet." ,active:true},
  {name:"Stausee Kelbra",lat:51.4358,lon:10.9940,label:"FKK erlaubt",type:"Stausee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/stausee-kelbra/",status:"Eine FKK-Stelle ist verzeichnet." ,active:true},
  {name:"Arendsee",lat:52.89529,lon:11.50018,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/arendsee/",status:"Als FKK-Badesee verzeichnet." ,active:true},

  // Baden-Württemberg / Bayern / Hessen / Rheinland-Pfalz / NRW / Berlin
  {name:"Aileswasensee",lat:48.6038,lon:9.2626,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/aileswasensee/",status:"Eine FKK-Stelle ist verzeichnet." ,active:true},
  {name:"Opfinger See",lat:48.0051,lon:7.7583,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/opfinger-see/",status:"Eine FKK-Stelle ist verzeichnet." ,active:true},
  {name:"Otterstädter Altrhein",lat:49.3888,lon:8.4764,label:"FKK-Bereich ausgewiesen",type:"Altrhein / Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/otterstaedter-altrhein/",status:"Mehrere FKK-Stellen sind verzeichnet." ,active:true},
  {name:"Adriaweiher – Blaue Adria",lat:49.4249,lon:8.4619,label:"FKK-Bereich ausgewiesen",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/adriaweiher-blaue-adria/",status:"Als ausgewiesener FKK-Bereich verzeichnet." ,active:true},
  {name:"Biggesee",lat:51.0708,lon:7.8615,label:"FKK erlaubt",type:"Stausee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/biggesee/",status:"Ein FKK-Bereich ist am Nordufer verzeichnet." ,active:true},
  {name:"Langener Waldsee",lat:50.01358,lon:8.61860,label:"FKK",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/langener-waldsee/",status:"Mehrere textilfreie Stellen sind verzeichnet." ,active:true},
  {name:"Walldorfer Badesee",lat:50.0148,lon:8.5981,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/walldorfer-badesee/",status:"Mehrere FKK-Bereiche sind verzeichnet." ,active:true},
  {name:"Großer Müggelsee",lat:52.44668,lon:13.66889,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/grosser-mueggelsee/",status:"FKK ist am See verzeichnet." ,active:true},
  {name:"Grunewaldsee",lat:52.4705,lon:13.2622,label:"FKK erlaubt",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/see/grunewaldsee/",status:"Als FKK-Ort verzeichnet." ,active:true},

  // Weitere bundesweite FKK-Badestellen aus aktuellen Verzeichnissen
  {name:"Dippelsdorfer Teich – Moritzburg",lat:51.1267,lon:13.6780,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Naturbad – Pirna",lat:50.9579,lon:13.9404,label:"FKK",type:"Naturbad",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Naturbad mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Talsperre Bautzen",lat:51.1830,lon:14.4870,label:"FKK",type:"Stausee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Mehrere aktive Einträge mit gleichem Ortsnamen und unterschiedlichen Koordinaten; exakten FKK-Zugang anhand einer offiziellen Quelle prüfen – Ortszuordnung derzeit unklar.",active:true},
  {name:"Olbasee – Guttau",lat:51.2900,lon:14.5610,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Olbersdorfer See – Zittau",lat:50.8920,lon:14.7820,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Bleecher – Leutersdorf",lat:50.9520,lon:14.6580,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Halbendorfer See",lat:51.3920,lon:14.5750,label:"FKK-Bereich",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Knappensee",lat:51.3930,lon:14.3000,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Kulkwitzer See",lat:51.3100,lon:12.2450,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Schladitzer See",lat:51.4550,lon:12.3550,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Kirchenteich – Wermsdorf",lat:51.2850,lon:12.9440,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Kiebitzsee – Falkenberg/Elster",lat:51.6010,lon:13.2570,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Gantikower See – Kyritz",lat:52.9600,lon:12.3600,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Glambecksee – Kieve",lat:53.3400,lon:12.5600,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Fleesensee – Malchow",lat:53.4900,lon:12.4800,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Inselsee – Güstrow",lat:53.7700,lon:12.1800,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Krakower See",lat:53.6500,lon:12.2700,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Einfelder See – Neumünster",lat:54.1200,lon:9.9600,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Wittensee – Bünsdorf",lat:54.3900,lon:9.7000,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Tonkuhle – Moorrege",lat:53.6650,lon:9.6650,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Baggersee – Appen-Etz",lat:53.6500,lon:9.7500,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Kleiner Bornhorster See",lat:53.1800,lon:8.2800,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Mehrere aktive Einträge mit gleichem Ortsnamen und unterschiedlichen Koordinaten; exakten FKK-Zugang anhand einer offiziellen Quelle prüfen – Ortszuordnung derzeit unklar.",active:true},
  {name:"Quellsee – Ohlenstedt",lat:53.2897,lon:8.7644,label:"Kein FKK-Nachweis",type:"Badesee",evidence:"Amtlicher Badegewässer-Atlas bestätigt nur die Badestelle, keinen FKK-Bereich",source:"NLGA Niedersachsen",sourceUrl:"https://www.apps.nlga.niedersachsen.de/batlas/index.php?b=DENI_PR_TK25_2718_01&p=bx",status:"Der amtliche Badegewässer-Atlas bestätigt den Quellsee und seine Badestelle, nennt aber keinen FKK-Abschnitt. Die frühere FKK-Angabe ist nicht belegt; Datensatz deshalb deaktiviert." ,active:false},
  {name:"Werdersee – Bremen",lat:53.0550,lon:8.8100,label:"FKK-Hinweis unbestätigt",type:"Badesee",evidence:"Nur sekundäres FKK-Verzeichnis; offizielle Stadtinformation bestätigt keinen FKK-Bereich",source:"Badesee-Suche / Bremen.de",sourceUrl:"https://www.bremen.de/leben-in-bremen/sport/baden/der-werdersee",status:"Die Stadt Bremen beschreibt den nördlichen Sandstrand als öffentliche Badestelle, bestätigt dort aber keinen FKK-Bereich. Die FKK-Angabe ist nicht belastbar belegt; Datensatz bis zu einer Bestätigung deaktiviert." ,active:false},
  {name:"Bugasee – Kassel",lat:51.2850,lon:9.5050,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Twistesee – Bad Arolsen",lat:51.3850,lon:9.0600,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Diemelsee",lat:51.3700,lon:8.7300,label:"FKK",type:"Stausee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Seepark – Weimar/Niederweimar",lat:50.7600,lon:8.7300,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Launsbacher See",lat:50.6250,lon:8.6500,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Heuchelheimer See",lat:50.6000,lon:8.6200,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Northeimer Seenplatte",lat:51.7100,lon:9.9800,label:"FKK",type:"Seenplatte",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Martinsee – Wolfenbüttel",lat:52.1600,lon:10.5100,label:"FKK nicht bestätigt",type:"Badesee",evidence:"aktuelle Gegenprüfung",source:"Badesee-Suche / Seen.de",sourceUrl:"https://www.badesee-suche.de/see/wolfenbuettel/martinsee-1628/",status:"Nicht als FKK-Badeplatz führen: FKK wird zwar in Verzeichnissen genannt, das Baden ist laut Badesee-Suche nicht freigegeben; Seen.de nennt aktuell keine Zugangsmöglichkeit.",active:false},
  {name:"Halberstädter See",lat:51.9091667,lon:11.0852778,label:"FKK-Bereich ausgewiesen",type:"Badesee",evidence:"offizielle Quelle",source:"Land Sachsen-Anhalt / Stadt Halberstadt",sourceUrl:"https://ms.sachsen-anhalt.de/themen/gesundheit-und-pflege/daten-zu-gesundheit/badegewaesser/page/halberstaedter-see",status:"Die amtliche Badegewässer-Seite nennt ausdrücklich einen FKK-Bereich. Koordinaten aus der offiziellen Camping-/Tourismusangabe." ,active:true},
  {name:"Neustädter See – Magdeburg",lat:52.1800,lon:11.6200,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Salbker Seen – Magdeburg",lat:52.0800,lon:11.6500,label:"FKK nicht mehr bestätigt",type:"Badesee",evidence:"aktuelle Gegenprüfung",source:"Seen.de",sourceUrl:"https://www.seen.de/salbker-seen/",status:"Nicht mehr als FKK-Stelle führen: aktuelle Quelle berichtet, dass FKK dort inzwischen nicht mehr besteht.",active:false},
  {name:"Löderburger See",lat:51.8700,lon:11.5700,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Unterbacher See",lat:51.1600,lon:6.8700,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Horstmarer See – Lünen",lat:51.6100,lon:7.5300,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Xantener Südsee",lat:51.6700,lon:6.4300,label:"FKK",type:"Badesee",evidence:"FKK-Verzeichnis",source:"Badesee-Suche",sourceUrl:"https://www.badesee-suche.de/seen/fkk-seen/",status:"Als Badesee mit FKK-Möglichkeit verzeichnet." ,active:true},
  {name:"Birkensee – Bergkirchen",lat:48.2400,lon:11.3300,label:"FKK",type:"Badesee",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Badesee bekannt." ,active:true},
  {name:"Pucher Meer – Fürstenfeldbruck",lat:48.1800,lon:11.2500,label:"FKK-Strand",type:"Badesee",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Strand bekannt." ,active:true},
  {name:"Altmühlsee – FKK-Strand Muhr am See",lat:49.1438747,lon:10.7253170,label:"FKK-Strand bestätigt",type:"Badesee",evidence:"Zweckverband Altmühlsee + Fränkisches Seenland: FKK-Strand am Nordufer",source:"Zweckverband Altmühlsee / Fränkisches Seenland",sourceUrl:"https://www.altmuehlsee.de/index.php/seezentrum-muhr-am-see.html",status:"Der Zweckverband Altmühlsee bestätigt einen FKK-Strand am Seezentrum Muhr am See; das Fränkische Seenland verortet ihn am Nordufer. Koordinate zeigt das Seezentrum als Orientierungspunkt, nicht die genaue Grenze des FKK-Strandes." ,active:true},
  {name:"Absberg – Seespitz",lat:49.13919,lon:10.89272,label:"FKK-Strand ausgewiesen",type:"Strandbad",evidence:"Fränkisches Seenland: offiziell ausgewiesener FKK-Strand am Kleinen Brombachsee",source:"Fränkisches Seenland",sourceUrl:"https://www.fraenkisches-seenland.de/fkk/",status:"Das Fränkische Seenland führt die Freizeitanlage Absberg-Seespitz ausdrücklich als offiziell ausgewiesenen FKK-Strand am Kleinen Brombachsee. Kartenpunkt auf das Seezentrum bezogen; vor Ort den ausgeschilderten FKK-Abschnitt nutzen." ,active:true},
  {name:"Hof – FKK-Badestelle",lat:50.3100,lon:11.9200,label:"FKK-Badestelle",type:"Badesee",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Badestelle verzeichnet." ,active:true},
  {name:"Binsfeld – Speyer",lat:49.3500,lon:8.4300,label:"FKK-Strand",type:"Badesee",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Strand verzeichnet." ,active:true},
  {name:"Plüderhausen – FKK-Bereich",lat:48.8000,lon:9.6000,label:"FKK-Bereich",type:"Badesee",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Bereich verzeichnet." ,active:true},
  {name:"Priwall – Travemünde",lat:53.9650,lon:10.8800,label:"FKK-Strand",type:"Ostseestrand",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Strand verzeichnet." ,active:true},
  {name:"Westerland – FKK-Strand",lat:54.9050,lon:8.3100,label:"FKK-Strand",type:"Nordseestrand",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Strand verzeichnet." ,active:true},
  {name:"Ording – FKK-Strand",lat:54.3000,lon:8.6300,label:"FKK-Strand",type:"Nordseestrand",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Strand verzeichnet." ,active:true},
  {name:"Binz – FKK-Strand",lat:54.3950,lon:13.6200,label:"FKK-Strand",type:"Ostseestrand",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Strand verzeichnet." ,active:true},
  {name:"Strausberg – FKK-Strand",lat:52.5700,lon:13.9000,label:"FKK-Strand",type:"Badesee",evidence:"Lokale Quelle",source:"Kartendaten",sourceUrl:"https://www.openstreetmap.org/",status:"Als FKK-Strand verzeichnet." ,active:true},
  {name:"Badesee Teningen-Nimburg",lat:48.1153,lon:7.7834,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Baggersee Epple Kirchentellinsfurt",lat:48.5412,lon:9.1511,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Baggersee Grenis",lat:47.7473,lon:9.7628,label:"FKK geduldet",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Baggersee Streitköpfle",lat:49.1195,lon:8.3815,label:"ausgewiesener FKK-Bereich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Goldscheuerer Baggersee",lat:48.4997,lon:7.8007,label:"FKK üblich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Großer Burkwanger Baggersee",lat:47.6927,lon:10.0766,label:"FKK üblich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Grötzinger Baggersee",lat:49.031,lon:8.5053,label:"FKK geduldet",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:false},
  {name:"Katzenbach-Stausee",lat:49.0511,lon:8.9393,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Kleiner Ersinger Badesee",lat:48.2934,lon:9.8638,label:"FKK geduldet",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:false},
  {name:"Neuer Pfandersee",lat:49.187,lon:8.4587,label:"FKK geduldet",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Oberer Seewaldsee",lat:48.9927,lon:8.969,label:"FKK üblich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:false},
  {name:"Achernsee",lat:48.6443,lon:8.0334,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Eschacher Weiher",lat:47.6959,lon:10.19,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Forggensee",lat:47.6168,lon:10.7353,label:"FKK üblich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Großer Pullinger See",lat:48.3523,lon:11.7115,label:"ausgewiesener FKK-Bereich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Happinger Ausee",lat:47.8286,lon:12.1414,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Floriansee",lat:47.8347,lon:12.1459,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Baggersee Dettelbach",lat:49.7985,lon:10.1827,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Neuer Baggersee Dettelbach",lat:49.8006,lon:10.1732,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Lußsee",lat:48.198,lon:11.4187,label:"FKK üblich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Ickinger Stausee",lat:47.9489,lon:11.4527,label:"FKK üblich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Motzener See – FKK-Strandbad Kallinchen",lat:52.21390,lon:13.56422,label:"FKK-Bereich bestätigt",type:"Badesee",evidence:"Offizielles Badegewässerportal Brandenburg: FKK-Bereich am Strandbad Kallinchen",source:"Land Brandenburg – Badestellenportal",sourceUrl:"https://badestellen.brandenburg.de/badestelle?_zitbb_badestellen_details_portlet_ZitbbBadestellenPortlet_badestellenId=31513021&_zitbb_badestellen_details_portlet_ZitbbBadestellenPortlet_bnr=209",status:"Das Landesportal bestätigt am Strandbad Kallinchen ausdrücklich einen FKK-Bereich. Kartenpunkt auf die amtliche Badestellen-/Probenahmekoordinate korrigiert; diese markiert den Strandbadbereich, nicht die exakte Grenze des FKK-Abschnitts.",active:true},
  {name:"Schwielochsee",lat:52.0562,lon:14.2123,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Gorinsee",lat:52.6872,lon:13.47,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Carwitzer See",lat:53.3013,lon:13.4646,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Großer Steeder See",lat:53.7838,lon:11.6831,label:"Textilfreiheit vorgeschrieben",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Rätzsee",lat:53.2412,lon:12.8896,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Useriner See",lat:53.3398,lon:12.97,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Luckower See",lat:53.7163,lon:11.8098,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Leppinsee",lat:53.3446,lon:12.8212,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},
  {name:"Langhäger See",lat:53.3894,lon:12.9557,label:"FKK erlaubt",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"Badesee-heute",sourceUrl:"https://badesee-heute.de/fkk/",status:"Als FKK-Stelle verzeichnet.",active:true},  {name:"FKK Binsfeld I – Otterstadt",lat:49.3619,lon:8.46365,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand in Binsfeld verzeichnet; Koordinate direkt aus OSM geprüft.",active:true},
  {name:"FKK Binsfeld II – Otterstadt",lat:49.3609,lon:8.46279,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand in Binsfeld verzeichnet; Koordinate direkt aus OSM geprüft.",active:true},
  {name:"FKK Binsfeld III – Otterstadt",lat:49.36016,lon:8.46221,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"Als FKK-Strand in Binsfeld verzeichnet; Koordinate direkt aus OSM geprüft.",active:true},
  {name:"FKK-Strand Kenzingen – Nachtallmendsee",lat:48.2082,lon:7.75606,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"FKK-Strand am Nachtallmendsee; Koordinate direkt aus OSM geprüft.",active:true},
  {name:"FKK-Strand Filzteich – Schneeberg",lat:50.57195,lon:12.61218,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://badeklar.de/fkk-badestellen",status:"FKK-Strand am Filzteich; FKK ist am Strandbad möglich; Koordinate aus OSM-Objektumfeld geprüft.",active:true},
  // v44 – Brandenburg: zwei weitere verifizierte FKK-Strände
  {name:"FKK-Strand Branitzer See – Cottbus",lat:51.7286,lon:14.3713,label:"FKK-Strand",type:"Badesee",evidence:"ClothingOptional + lokale FKK-Quelle",source:"ClothingOptional / FKK-Freunde",sourceUrl:"https://clothingoptional.org/locations/germany/brandenburg/fkk-strand-branitzer-see-brandenburg/",status:"FKK-Strand am Branitzer See; Koordinate aus aktueller Ortsquelle geprüft. Vor Ort Beschilderung beachten.",active:true},
  {name:"FKK-Strand Talsperre Spremberg",lat:51.6465,lon:14.4122,label:"FKK-Strand",type:"Badesee",evidence:"ClothingOptional + Badeklar",source:"ClothingOptional / Badeklar",sourceUrl:"https://clothingoptional.org/locations/germany/brandenburg/fkk-strand-talsperre-spremberg-brandenburg/",status:"FKK-Strand an der Talsperre Spremberg; Koordinate aus aktueller Ortsquelle geprüft.",active:true},
  // v53 – Bayern: weitere einzeln geprüfte FKK-Stellen
  {name:"Badeeinstieg FKK – Langfurth",lat:49.11515,lon:10.43158,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle",source:"OpenStreetMap / Mapcarta",sourceUrl:"https://mapcarta.com/de/W1216582877",status:"Als eigener FKK-Badeeinstieg am Walkweiher bei Langfurth/Dentlein kartiert.",active:true},
  {name:"Badeweiher Herrenweiher Tanzenhaid – Emskirchen",lat:49.59684,lon:10.74180,label:"FKK-Bereich",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://mapcarta.com/de/W23171119",status:"Badeweiher mit verzeichnetem FKK-Bereich; Koordinate des kartierten Schwimmbereichs.",active:true},
  {name:"Wildes FKK – Kreuzwertheim",lat:49.74518,lon:9.56057,label:"FKK-Strand",type:"Badesee",evidence:"OpenStreetMap-basierte Quelle + FKK-Verzeichnis",source:"OpenStreetMap / Badeklar",sourceUrl:"https://mapcarta.com/de/W1177496580",status:"Als natürlicher Strand mit FKK-Vermerk bei Kreuzwertheim kartiert.",active:true},
  {name:"FKK Sindersbachsee – Gemünden am Main",lat:50.06002,lon:9.61154,label:"FKK-Bereich",type:"Badesee",evidence:"OpenStreetMap + Stadtgui + FKK-Freunde",source:"OpenStreetMap / Stadtgui / FKK-Freunde",sourceUrl:"https://mapcarta.com/de/W289680858",status:"Separater FKK-Bereich am Sindersbachsee; der FKK-Punkt ist als eigene OSM-Fläche kartiert.",active:true},
  {name:"FKK Badestelle Rieneck – Gemünden",lat:50.08955,lon:9.67075,label:"FKK-Badestelle",type:"Badestelle",evidence:"OpenStreetMap-basierte Quelle",source:"OpenStreetMap / Mapcarta",sourceUrl:"https://mapcarta.com/de/W1164234254",status:"Eigene FKK-Badestelle westlich von Rieneck; separat vom allgemeinen Badeplatz kartiert.",active:true},
  // v54 – Bayern, einzeln anhand konkreter Quellen geprüft
  {name:"FKK-Strand Bürgstadt – Bürgstadter See",lat:49.73928,lon:9.29047,label:"FKK-Strand",type:"Badesee",evidence:"Stadtgui",source:"Stadtgui",sourceUrl:"https://www.stadtgui.de/nacktbaden/deutschland/bayern/buergstadt_am_main_buergstaedter_see.php",status:"FKK-Strand am Bürgstadter See.",active:true},
  {name:"FKK Freising – Großer Pullinger See",lat:48.35038,lon:11.71247,label:"FKK-Bereich",type:"Badesee",evidence:"OpenStreetMap / Mapcarta",source:"OpenStreetMap",sourceUrl:"https://mapcarta.com/de/W712521492",status:"Als FKK-Bereich am Großen Pullinger See kartiert.",active:true},
  {name:"FKK-Wiese – Kempten/Allgäu",lat:47.6977,lon:10.18962,label:"FKK-Bereich",type:"Badesee",evidence:"OpenStreetMap / Mapcarta",source:"OpenStreetMap",sourceUrl:"https://mapcarta.com/de/N4652771814",status:"Als FKK-Wiese kartiert.",active:true},
  {name:"FKK-Gelände Haldenmühle – Kempten/Allgäu",lat:47.825178,lon:10.223286,label:"FKK-Gelände",type:"Badesee",evidence:"OpenStreetMap / karte.bayern",source:"OpenStreetMap",sourceUrl:"https://karte.bayern/poi/ort/fkk-gelaende-haldenmuehle-way-144976823",status:"Als FKK-Gelände Haldenmühle kartiert.",active:true},
] ;

let map;
let userMarker = null;
let radiusCircle = null;
let resultMarkers = [];
let markerClusterGroup = null;
let searchOrigin = null; // {lat, lon, label, kind}
let smartSearchMode = "all";
let searchTimer = null;
let favorites = new Set(JSON.parse(localStorage.getItem("fkkFavorites") || "[]"));

const radiusEl = document.getElementById("radius");
const radiusValueEl = document.getElementById("radiusValue");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const locateBtn = document.getElementById("locateBtn");
const confirmedOnlyEl = document.getElementById("confirmedOnly");
const typeFilterEl = document.getElementById("typeFilter");
const resultSortEl = document.getElementById("resultSort");
const resetFiltersEl = document.getElementById("resetFilters");
const placeInput = document.getElementById("placeInput");
const placeSearchBtn = document.getElementById("placeSearchBtn");
const originInfoEl = document.getElementById("originInfo");
const searchHereBtn = document.getElementById("searchHereBtn");
const mapRadiusButtons = [...document.querySelectorAll("[data-map-radius]")];
let mapDragging = false;
const modalEl = document.getElementById("modal");
const modalTitleEl = document.getElementById("modalTitle");
const modalTextEl = document.getElementById("modalText");
const closeModalEl = document.getElementById("closeModal");


function weatherDescription(code){
  const map={0:"Klar",1:"Überwiegend klar",2:"Teilweise bewölkt",3:"Bedeckt",45:"Nebel",48:"Reifnebel",51:"Leichter Nieselregen",53:"Nieselregen",55:"Starker Nieselregen",61:"Leichter Regen",63:"Regen",65:"Starker Regen",71:"Leichter Schneefall",73:"Schneefall",75:"Starker Schneefall",80:"Regenschauer",81:"Regenschauer",82:"Starke Regenschauer",95:"Gewitter",96:"Gewitter mit Hagel",99:"Gewitter mit Hagel"};
  return map[code] || "Wetterdaten verfügbar";
}
function weatherIcon(code){
  if(code===0) return "☀️";
  if([1,2].includes(code)) return "🌤️";
  if([3,45,48].includes(code)) return "☁️";
  if([51,53,55,61,63,65,80,81,82].includes(code)) return "🌧️";
  if([71,73,75].includes(code)) return "❄️";
  if([95,96,99].includes(code)) return "⛈️";
  return "🌤️";
}
async function loadPlaceWeather(p){
  const el=document.getElementById("profileWeather");
  if(!el) return;
  if(!navigator.onLine){ el.innerHTML='<div class="liveDataMuted">📡 Wetter ist offline nicht verfügbar.</div>'; return; }
  el.innerHTML='<div class="liveDataLoading">🌤️ Wetter wird geladen …</div>';
  try{
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(p.lat)}&longitude=${encodeURIComponent(p.lon)}&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,precipitation&daily=precipitation_probability_max&forecast_days=1&timezone=auto`;
    const r=await fetch(url,{cache:"no-store"});
    if(!r.ok) throw new Error("weather");
    const d=await r.json(); const c=d.current||{};
    const rainProb=Array.isArray(d.daily?.precipitation_probability_max)?d.daily.precipitation_probability_max[0]:null;
    const windDir=Number.isFinite(c.wind_direction_10m)?`${Math.round(c.wind_direction_10m)}°`:"–";
    const updated=c.time?new Date(c.time).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit",timeZone:d.timezone||undefined}):"";
    el.innerHTML=`<div class="liveWeather"><div class="weatherMain"><span class="weatherIcon">${weatherIcon(c.weather_code)}</span><strong>${Number.isFinite(c.temperature_2m)?Math.round(c.temperature_2m):"–"} °C</strong><span>${escapeHtml(weatherDescription(c.weather_code))}</span></div><div class="weatherMeta"><span>💨 Wind ${Number.isFinite(c.wind_speed_10m)?Math.round(c.wind_speed_10m):"–"} km/h (${windDir})</span><span>🌧️ Regen heute: ${Number.isFinite(rainProb)?rainProb+" %":"keine Angabe"}</span><span>💧 Niederschlag aktuell: ${Number.isFinite(c.precipitation)?c.precipitation.toFixed(1):"–"} mm</span></div><small>Open-Meteo · ${updated?"Stand "+escapeHtml(updated):"Aktuelle Wetterdaten"} · Regenwert = Tageshöchstwahrscheinlichkeit</small></div>`;
  }catch(e){ el.innerHTML='<div class="liveDataMuted">⚠️ Wetterdaten konnten gerade nicht geladen werden.</div>'; }
}
async function loadDriveTime(p){
  const el=document.getElementById("profileDrive");
  if(!el) return;
  if(!searchOrigin){ el.innerHTML='<div class="liveDataMuted">📍 Suchort festlegen, um die ungefähre Fahrzeit zu berechnen.</div>'; return; }
  if(!navigator.onLine){ el.innerHTML='<div class="liveDataMuted">📡 Fahrzeit ist offline nicht verfügbar.</div>'; return; }
  el.innerHTML='<div class="liveDataLoading">🧭 Fahrzeit wird berechnet …</div>';
  try{
    const coords=`${searchOrigin.lon},${searchOrigin.lat};${p.lon},${p.lat}`;
    const url=`https://router.project-osrm.org/route/v1/driving/${coords}?overview=false&alternatives=false&steps=false`;
    const r=await fetch(url,{cache:"no-store"});
    if(!r.ok) throw new Error("route");
    const d=await r.json(); const route=d.routes?.[0];
    const sec=route?.duration, meters=route?.distance;
    if(!Number.isFinite(sec) || !Number.isFinite(meters)) throw new Error("route");
    const mins=Math.max(1,Math.round(sec/60));
    const h=Math.floor(mins/60), m=mins%60;
    const text=h?`${h} Std. ${m} Min.`:`${m} Min.`;
    const km=meters/1000;
    const distanceText=km>=100?km.toLocaleString("de-DE",{maximumFractionDigits:0}):km.toLocaleString("de-DE",{maximumFractionDigits:1});
    el.innerHTML=`<div class="driveTime"><strong>🧭 ca. ${text}</strong><div class="driveDistance">🚗 Straßenentfernung: <b>${distanceText} km</b></div><span>Ab ${escapeHtml(searchOrigin.label||"deinem Suchort")}</span><small>Geschätzte Route · OpenStreetMap/OSRM. Verkehr und Sperrungen können abweichen.</small></div>`;
  }catch(e){ el.innerHTML='<div class="liveDataMuted">⚠️ Fahrzeit konnte gerade nicht berechnet werden.</div>'; }
}

function openingSeasonInfo(p){
  const text=String(p.status||"");
  const season=text.match(/(?:saison|geöffnet|öffnungszeiten|öffnungszeit)[^.;]{0,90}/i);
  if(!season) return '<p class="profileMuted">Keine verlässlichen Öffnungszeiten oder Saisonangaben hinterlegt. Bitte Hinweise des Betreibers vor Ort prüfen.</p>';
  return `<p>${escapeHtml(season[0].trim())}</p><p class="profileMuted">Angabe aus dem hinterlegten Eintrag; bitte vor dem Besuch aktuell bestätigen.</p>`;
}
function sharePlace(p){
  const url=(p.sourceUrl && /^https?:\/\//i.test(p.sourceUrl)) ? p.sourceUrl : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name+", Deutschland")}`;
  const text=`Diesen FKK-Ort habe ich gefunden: ${p.name}\n${url}`;
  if(navigator.share){ navigator.share({title:p.name,text,url}).catch(()=>{}); }
  else if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(()=>alert("Link zum FKK-Ort wurde kopiert."),()=>window.prompt("Link kopieren:",text)); }
  else window.prompt("Link kopieren:",text);
}

async function loadPlacePhoto(p){
  const target=document.getElementById("profilePlacePhoto");
  if(!target) return;
  target.innerHTML='<div class="placePhotoLoading">📷 Suche nach einem passenden Ortsfoto …</div>';
  const cacheKey=`fkkPlacePhoto:${p.lat.toFixed(4)}:${p.lon.toFixed(4)}`;
  try{
    let cached=null;
    try{ cached=JSON.parse(sessionStorage.getItem(cacheKey)||"null"); }catch(_e){}
    let photo=cached;
    if(!photo){
      const params=new URLSearchParams({action:"query",generator:"geosearch",ggscoord:`${p.lat}|${p.lon}`,ggsradius:"500",ggslimit:"10",ggsnamespace:"6",prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"1000",format:"json",origin:"*"});
      const response=await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`,{headers:{Accept:"application/json"}});
      if(!response.ok) throw new Error("Fotoquelle nicht erreichbar");
      const data=await response.json();
      const pages=Object.values(data?.query?.pages||{});
      const candidates=pages.map(page=>{
        const info=page.imageinfo?.[0];
        const meta=info?.extmetadata||{};
        const distance=Number(page?.coordinates?.[0]?.dist ?? 999999);
        return {title:page.title,thumb:info?.thumburl||info?.url, pageUrl:info?.descriptionurl, author:meta.Artist?.value||"Urheberangabe auf Wikimedia Commons", license:meta.LicenseShortName?.value||meta.UsageTerms?.value||"Lizenzangaben auf der Quellseite", distance};
      }).filter(x=>x.thumb && x.pageUrl && /\.(jpe?g|png|webp)$/i.test(new URL(x.thumb).pathname));
      candidates.sort((a,b)=>a.distance-b.distance);
      photo=candidates[0]||null;
      try{sessionStorage.setItem(cacheKey,JSON.stringify(photo));}catch(_e){}
    }
    const current=document.getElementById("profilePlacePhoto");
    if(!current) return;
    if(!photo){ current.innerHTML='<div class="placePhotoEmpty">Für diesen Ort wurde kein passendes, frei nutzbares Foto in Wikimedia Commons gefunden.</div>'; return; }
    current.innerHTML=`<figure class="placePhotoFigure"><a href="${escapeHtml(photo.pageUrl)}" target="_blank" rel="noopener" aria-label="Fotoquelle und Lizenzangaben öffnen"><img src="${escapeHtml(photo.thumb)}" alt="Foto aus der Umgebung von ${escapeHtml(p.name)}" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>📷 ${escapeHtml(photo.title.replace(/^File:/,""))}<br><span>${escapeHtml(photo.license)} · <a href="${escapeHtml(photo.pageUrl)}" target="_blank" rel="noopener">Urheber & Lizenz</a></span></figcaption></figure>`;
    const img=current.querySelector("img");
    if(img) img.onerror=()=>{current.innerHTML='<div class="placePhotoEmpty">Das Foto kann gerade nicht geladen werden. <a href="'+escapeHtml(photo.pageUrl)+'" target="_blank" rel="noopener">Fotoquelle öffnen</a></div>';};
  }catch(_e){
    const current=document.getElementById("profilePlacePhoto");
    if(current) current.innerHTML='<div class="placePhotoEmpty">Fotos benötigen eine Internetverbindung. Bitte später erneut versuchen.</div>';
  }
}

function placeReviewKey(p){return 'fkkPlaceReviews:'+String(p.name||'').trim().toLowerCase()+'|'+Number(p.lat).toFixed(4)+'|'+Number(p.lon).toFixed(4)}
function getPlaceReviews(p){try{return JSON.parse(localStorage.getItem(placeReviewKey(p))||'[]')}catch(_e){return []}}
function renderPlaceReviews(p){
  const host=document.getElementById('placeReviewsList'); if(!host)return;
  const reviews=getPlaceReviews(p); const count=reviews.length;
  const avg=count?reviews.reduce((sum,r)=>sum+Number(r.rating||0),0)/count:0;
  const summary=document.getElementById('placeReviewSummary');
  if(summary) summary.innerHTML=count?`<strong class="reviewAvg">${avg.toFixed(1)} ★</strong> <span>${count} ${count===1?'Bewertung':'Bewertungen'}</span>`:'Noch keine Bewertungen – sei der Erste!';
  host.innerHTML=count?reviews.slice().reverse().map(r=>`<article class="placeReview"><div class="placeReviewTop"><span class="reviewStars" aria-label="${Number(r.rating)} von 5 Sternen">${'★'.repeat(Number(r.rating))}${'☆'.repeat(5-Number(r.rating))}</span><span class="reviewDate">${escapeHtml(r.date||'')}</span></div>${r.text?`<p>${escapeHtml(r.text)}</p>`:''}${r.photos&&r.photos.length?`<div class="reviewPhotos">${r.photos.map(src=>`<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="Vom Nutzer hinzugefügtes Foto" loading="lazy"></a>`).join('')}</div>`:''}</article>`).join(''):'<p class="profileMuted">Hier gibt es noch keine Erfahrungsberichte.</p>';
}
function setupPlaceReviews(p){
  const form=document.getElementById('placeReviewForm'); if(!form)return;
  let selectedRating=5; const ratingInput=document.getElementById('placeReviewRating');
  const stars=[...form.querySelectorAll('[data-review-rating]')];
  function updateStars(){stars.forEach(b=>{const on=Number(b.dataset.reviewRating)<=selectedRating;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(Number(b.dataset.reviewRating)===selectedRating));});if(ratingInput)ratingInput.value=String(selectedRating)}
  stars.forEach(b=>b.addEventListener('click',()=>{selectedRating=Number(b.dataset.reviewRating);updateStars()}));updateStars();renderPlaceReviews(p);
  form.addEventListener('submit',async ev=>{
    ev.preventDefault();const save=form.querySelector('button[type="submit"]');const status=document.getElementById('placeReviewStatus');
    const text=document.getElementById('placeReviewText').value.trim();const files=[...(document.getElementById('placeReviewPhotos').files||[])].slice(0,3);
    if(!text&&!files.length){if(status)status.textContent='Bitte schreibe einen kurzen Eindruck oder füge ein Foto hinzu.';return}
    if(save){save.disabled=true;save.textContent='Wird gespeichert …'}
    try{
      const photos=[];
      for(const file of files){if(!file.type.startsWith('image/'))continue;const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const im=new Image();im.onload=()=>{const scale=Math.min(1,900/Math.max(im.width,im.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(im.width*scale));canvas.height=Math.max(1,Math.round(im.height*scale));canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',0.72))};im.onerror=reject;im.src=reader.result};reader.onerror=reject;reader.readAsDataURL(file)});photos.push(data)}
      const reviews=getPlaceReviews(p);reviews.push({rating:selectedRating,text,photos,date:new Date().toLocaleDateString('de-DE')});
      try{localStorage.setItem(placeReviewKey(p),JSON.stringify(reviews))}catch(_e){throw new Error('Der lokale Speicher ist voll. Bitte weniger oder kleinere Fotos auswählen.')}
      form.reset();selectedRating=5;updateStars();renderPlaceReviews(p);if(status)status.textContent='Bewertung und Fotos wurden auf diesem Gerät gespeichert.';
    }catch(err){if(status)status.textContent=err.message||'Speichern fehlgeschlagen. Bitte kleinere Fotos versuchen.'}
    finally{if(save){save.disabled=false;save.textContent='Bewertung speichern'}}
  });
}

function openPlaceProfile(p){
  if(!modalEl) return;
  const v=verificationInfo(p);
  const d=destinationInfo(p);
  const sourceLink=p.sourceUrl ? `<a href="${escapeHtml(p.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(p.source||"Quelle öffnen")}</a>` : escapeHtml(p.source||"Keine Quelle hinterlegt");
  modalTitleEl.textContent=p.name;
  modalTextEl.innerHTML=`
    <div class="profileHero">
      <div class="profileDistance">📍 ${p.distance!=null ? p.distance.toFixed(1)+" km Luftlinie" : "Entfernung nicht berechnet"}</div>
      <div class="profileBadges"><span class="destinationBadge destination-${d.kind}">📍 ${d.label}</span><span class="verificationBadge verification-${v.kind}">${v.icon} ${v.label}</span><span class="qualityBadge quality-${qualityInfo(p).kind}">${qualityInfo(p).icon} ${qualityInfo(p).label}</span></div>
    </div>
    <div class="profileSection profilePhotoSection"><h3>📷 Foto vom Standort</h3><div id="profilePlacePhoto" aria-live="polite"><div class="placePhotoLoading">Foto wird vorbereitet …</div></div><p class="profileMuted">Fotos stammen aus Wikimedia Commons und können die nähere Umgebung zeigen. Urheber und Lizenz findest du über das Foto.</p></div>
    <div class="profileGrid">
      <div><span>Art</span><strong>${escapeHtml(p.label||"FKK-Ort")}</strong></div>
      <div><span>Typ</span><strong>${escapeHtml(p.type||"–")}</strong></div>
    </div>
    <div class="profileLiveGrid"><div class="profileLiveCard"><h3>🌤️ Wetter vor Ort</h3><div id="profileWeather"></div></div><div class="profileLiveCard"><h3>🧭 Fahrzeit</h3><div id="profileDrive"></div></div></div>
    <div class="profileSection"><h3>ℹ️ Informationen</h3><p>${escapeHtml(p.status||"Keine zusätzlichen Angaben hinterlegt.")}</p></div>
    <div class="profileSection"><h3>🕒 Öffnungszeiten / Saison</h3>${openingSeasonInfo(p)}</div>
    <div class="profileSection"><h3>🧾 Belegte Hinweise</h3>${amenityHints(p).length ? `<div class="amenityList">${amenityHints(p).map(x=>`<span>${x}</span>`).join("")}</div>` : `<p class="profileMuted">Für diesen Ort sind aktuell keine zusätzlichen Ausstattungsangaben hinterlegt.</p>`}</div>
    ${accessHint(p) ? `<div class="profileSection"><h3>⚠️ Zugang & Hinweise</h3><p>${escapeHtml(accessHint(p))}</p></div>` : ""}
    <div class="profileSection"><h3>🔎 Datenqualität</h3><p><strong>${qualityInfo(p).icon} ${qualityInfo(p).label}</strong></p><p class="profileMuted">Einordnung: ${escapeHtml(v.label)} · Zielpunkt: ${escapeHtml(d.label)}</p><p class="profileMuted">Datenstand der Zusammenstellung: ${DATA_SNAPSHOT_DATE}. Das ist kein Datum einer individuellen Vor-Ort-Prüfung.</p></div>
    <div class="profileSection"><h3>📍 Kartenposition</h3><p>Breitengrad: <strong>${Number(p.lat).toFixed(5)}</strong><br>Längengrad: <strong>${Number(p.lon).toFixed(5)}</strong></p><p><a href="https://www.openstreetmap.org/?mlat=${encodeURIComponent(p.lat)}&mlon=${encodeURIComponent(p.lon)}#map=16/${encodeURIComponent(p.lat)}/${encodeURIComponent(p.lon)}" target="_blank" rel="noopener">Position in OpenStreetMap prüfen ↗</a></p>${dataQualityMarkup(p)}</div>
    <div class="profileSection profileReviewsSection"><h3>⭐ Bewertungen & Fotos</h3><div id="placeReviewSummary" class="placeReviewSummary"></div><form id="placeReviewForm" class="placeReviewForm"><label>Deine Bewertung</label><div class="reviewStarPicker" role="group" aria-label="Bewertung von 1 bis 5 Sternen">${[1,2,3,4,5].map(n=>`<button type="button" data-review-rating="${n}" aria-label="${n} Sterne" aria-pressed="false">★</button>`).join('')}</div><input id="placeReviewRating" type="hidden" value="5"><label for="placeReviewText">Dein Eindruck (optional)</label><textarea id="placeReviewText" rows="3" maxlength="800" placeholder="Wie war der Strand? Zugang, Sauberkeit, Ruhe …"></textarea><label for="placeReviewPhotos">Fotos hinzufügen (max. 3)</label><input id="placeReviewPhotos" type="file" accept="image/*" multiple><p class="profileMuted">Bitte keine erkennbaren Personen ohne deren Zustimmung fotografieren. Bewertungen und Fotos werden nur auf diesem Gerät gespeichert und nicht öffentlich übertragen.</p><button class="modalAction reviewSubmit" type="submit">Bewertung speichern</button><p id="placeReviewStatus" class="profileMuted" aria-live="polite"></p></form><div id="placeReviewsList" class="placeReviewsList"></div></div>
    <div class="profileSection"><h3>📚 Quelle</h3><p>${sourceLink}</p><p class="profileMuted">${escapeHtml(p.evidence||"Keine weitere Einordnung hinterlegt.")}</p></div>
    <div class="profileActions">
      <button id="profileFavoriteBtn" class="modalAction" type="button">${favorites.has(p.name)?"★ Aus Favoriten entfernen":"☆ Zu Favoriten hinzufügen"}</button>
      <button id="profileMapBtn" class="modalAction" type="button">🗺️ Auf Karte zeigen</button>
      <button id="profileShareBtn" class="modalAction" type="button">❤️ FKK-Ort teilen</button>
      ${navigationLinks(p)}
      ${reportIssueLink(p)}
    </div>`;
  modalEl.classList.remove("hidden");
  document.body.classList.add("modalOpen");
  setupPlaceReviews(p);
  loadPlacePhoto(p);
  loadPlaceWeather(p);
  loadDriveTime(p);
  const favBtn=document.getElementById("profileFavoriteBtn");
  favBtn.onclick=()=>{
    if(favorites.has(p.name)) favorites.delete(p.name); else favorites.add(p.name);
    localStorage.setItem("fkkFavorites",JSON.stringify([...favorites]));
    favBtn.textContent=favorites.has(p.name)?"★ Aus Favoriten entfernen":"☆ Zu Favoriten hinzufügen";
    renderFavorites();
  };
  document.getElementById("profileShareBtn").onclick=()=>sharePlace(p);
  document.getElementById("profileMapBtn").onclick=()=>{
    modalEl.classList.add("hidden");
    document.body.classList.remove("modalOpen");
    setFooterActive("footerMap");
    scrollToId("mapSection");
    setTimeout(()=>{
      map.invalidateSize();
      map.flyTo([p.lat,p.lon],15,{duration:1.15,easeLinearity:0.12});
      const marker=resultMarkers.find(m=>m.__fkkName===p.name);
      if(marker) marker.openPopup();
    },220);
  };
}

function closePlaceProfile(){
  if(modalEl){ modalEl.classList.add("hidden"); document.body.classList.remove("modalOpen"); }
}
if(closeModalEl) closeModalEl.addEventListener("click",closePlaceProfile);
if(modalEl) modalEl.addEventListener("click",e=>{if(e.target===modalEl) closePlaceProfile();});
document.addEventListener("keydown",e=>{if(e.key==="Escape") closePlaceProfile();});

radiusEl.addEventListener("input", () => {
  radiusValueEl.textContent = radiusEl.value;
  mapRadiusButtons.forEach(b => b.classList.toggle("active", Number(b.dataset.mapRadius) === Number(radiusEl.value)));
  if (searchOrigin) {
    updateRadiusCircle(true);
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => searchPlaces(), 180);
  }
});

mapRadiusButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const value = Number(btn.dataset.mapRadius);
    radiusEl.value = value;
    radiusValueEl.textContent = value;
    mapRadiusButtons.forEach(b => b.classList.toggle("active", b === btn));
    if (searchOrigin) searchPlaces();
  });
});

if (searchHereBtn) {
  searchHereBtn.addEventListener("click", () => {
    if (!map) return;
    const c = map.getCenter();
    searchOrigin = {lat:c.lat, lon:c.lng, label:"Kartenzentrum", kind:"place"};
    placeInput.value = "";
    showOrigin(searchOrigin);
    searchHereBtn.classList.remove("isReady");
    searchHereBtn.textContent = "✓ Suche läuft …";
    searchPlaces();
    window.setTimeout(()=>{ if(searchHereBtn) searchHereBtn.textContent="⌖ Hier suchen"; },650);
    setFooterActive("footerMap");
  });
}

placeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchFromPlace();
});

function initMap(){
  if (typeof L === "undefined") {
    document.getElementById("map").innerHTML = '<div style="padding:20px;font-size:15px">⚠️ Die Kartenbibliothek konnte nicht geladen werden. Bitte die Seite einmal neu laden.</div>';
    return;
  }
  map = L.map("map", {
    zoomControl: false,
    zoomAnimation: true,
    fadeAnimation: true,
    markerZoomAnimation: true,
    zoomSnap: 0.1,
    zoomDelta: 0.25,
    wheelDebounceTime: 35,
    wheelPxPerZoomLevel: 240,
    zoomAnimation: true,
    zoomAnimationThreshold: 12
  }).setView([52.62,10.08], 9);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom:19, attribution:"© OpenStreetMap-Mitwirkende"
  }).addTo(map);
  // Orte werden bei kleiner Zoomstufe zusammengefasst. Falls das Zusatzmodul
  // offline nicht geladen werden kann, bleiben einzelne Marker weiterhin nutzbar.
  if (typeof L.markerClusterGroup === "function") {
    markerClusterGroup = L.markerClusterGroup({
      showCoverageOnHover:false, spiderfyOnMaxZoom:true, zoomToBoundsOnClick:true,
      disableClusteringAtZoom:13, maxClusterRadius:48,
      iconCreateFunction: function(cluster) {
        const count = cluster.getChildCount();
        const size = count < 10 ? "small" : count < 50 ? "medium" : "large";
        return L.divIcon({html:`<span>${count}</span>`,className:`fkkCluster fkkCluster-${size}`,iconSize:[42,42]});
      }
    }).addTo(map);
  }
  map.on("dragstart", () => { mapDragging = true; });
  map.on("dragend", () => {
    mapDragging = false;
    if (searchHereBtn) {
      searchHereBtn.classList.add("isReady");
      searchHereBtn.textContent = "⌖ Hier suchen";
      searchHereBtn.setAttribute("aria-label", "Im sichtbaren Kartenausschnitt nach FKK-Orten suchen");
    }
  });
}

function haversineKm(aLat,aLon,bLat,bLon){
  const R=6371;
  const dLat=(bLat-aLat)*Math.PI/180;
  const dLon=(bLon-aLon)*Math.PI/180;
  const x=Math.sin(dLat/2)**2 + Math.cos(aLat*Math.PI/180)*Math.cos(bLat*Math.PI/180)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(x));
}

function escapeHtml(s){
  return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
}

function clearMarkers(){
  if (markerClusterGroup) markerClusterGroup.clearLayers();
  resultMarkers.forEach(m=>{ if (!markerClusterGroup && map.hasLayer(m)) map.removeLayer(m); });
  resultMarkers=[];
}

function radiusBounds(lat, lon, radiusKm){
  const latDelta = radiusKm / 111.32;
  const lonScale = Math.max(Math.cos(lat * Math.PI / 180), 0.15);
  const lonDelta = radiusKm / (111.32 * lonScale);
  return L.latLngBounds([lat - latDelta, lon - lonDelta], [lat + latDelta, lon + lonDelta]);
}

function updateRadiusCircle(shouldFit=true){
  if (!map || !searchOrigin) return;
  const radiusKm = Math.max(1, Number(radiusEl.value) || 25);
  const center = [searchOrigin.lat, searchOrigin.lon];
  if (!radiusCircle) {
    radiusCircle = L.circle(center, {
      radius: radiusKm * 1000,
      color: "#1685ec", weight: 2, opacity: 0.9,
      fillColor: "#1685ec", fillOpacity: 0.08, interactive: false
    }).addTo(map);
  } else {
    radiusCircle.setLatLng(center);
    radiusCircle.setRadius(radiusKm * 1000);
  }
  if (shouldFit) {
    setTimeout(() => {
      if (!map || !searchOrigin || !radiusCircle) return;
      map.invalidateSize({animate:false});
      map.fitBounds(radiusBounds(searchOrigin.lat, searchOrigin.lon, radiusKm), {
        paddingTopLeft: [22, 22], paddingBottomRight: [22, 90], maxZoom: 14,
        animate: true, duration: 1.15, easeLinearity: 0.12
      });
    }, 40);
  }
}

function clearRadiusCircle(){
  if (radiusCircle && map) map.removeLayer(radiusCircle);
  radiusCircle = null;
}

function showOrigin(origin){
  if (userMarker) map.removeLayer(userMarker);
  const iconClass = origin.kind === "gps" ? "originMarker originMarkerGps" : "originMarker originMarkerPlace";
  const iconText = origin.kind === "gps" ? "●" : "●";
  const originIcon = L.divIcon({
    className: "originIconWrap",
    html: `<div class="${iconClass}"><span>${iconText}</span></div>`,
    iconSize: [46,46],
    iconAnchor: [23,23],
    popupAnchor: [0,-24]
  });
  userMarker=L.marker([origin.lat,origin.lon],{icon:originIcon,zIndexOffset:1000}).addTo(map)
    .bindPopup(`<strong>${origin.kind === "gps" ? "Mein Standort" : "Suchort"}</strong><br>${escapeHtml(origin.label)}`);
  originInfoEl.classList.remove("hidden");
  originInfoEl.innerHTML = `🔎 Suche ab <strong>${escapeHtml(origin.label)}</strong> <button id="clearOrigin" type="button">×</button>`;
  document.getElementById("clearOrigin").addEventListener("click", clearOrigin);
}

function clearOrigin(){
  searchOrigin=null;
  clearRadiusCircle();
  if (userMarker) { map.removeLayer(userMarker); userMarker=null; }
  originInfoEl.classList.add("hidden");
  statusEl.textContent="Wähle deinen Standort oder gib einen Ort ein.";
  resultsEl.innerHTML="";
  clearMarkers();
}

function verificationInfo(p){
  const evidence=String(p.evidence||"").trim().toLowerCase();
  const source=String(p.source||"").trim().toLowerCase();
  const status=String(p.status||"").toLowerCase();
  // Official status is only used for records explicitly marked as backed by an official source.
  if(evidence==="offizielle quelle" || evidence==="amtliche quelle" || evidence==="offizielle bestätigung") {
    return {kind:"official",label:"Offizielle Quelle hinterlegt",icon:"✓"};
  }
  if(!p.sourceUrl || !p.source || /nicht bestätigt|nicht als fkk|unbestätigt|zweifelhaft|unklar|keine aktuelle|keine badefreigabe/.test(status)) {
    return {kind:"uncertain",label:"Bitte vor Ort prüfen",icon:"⚠"};
  }
  return {kind:"directory",label:"Verzeichnis-/Karteneintrag",icon:"i"};
}

function accessHint(p){
  const status=String(p.status||"");
  const lower=status.toLowerCase();
  const terms=["zugang","gesperrt","eintritt","parkplatz","parken","nur mit","permission","erlaubnis","badfreigabe","badefreigabe","öffnungszeit","öffnung","saison"];
  if(!terms.some(t=>lower.includes(t))) return "";
  return status;
}

function qualityInfo(p){
  const v=verificationInfo(p);
  const d=destinationInfo(p);
  if(v.kind==="official") return {label:"Amtliche Quelle hinterlegt",kind:"good",icon:"✓"};
  if(v.kind==="uncertain") return {label:"Aktuelle Prüfung empfohlen",kind:"review",icon:"!"};
  if(d.kind==="direct") return {label:"Kartierter FKK-Punkt · Status nicht amtlich bestätigt",kind:"checked",icon:"●"};
  return {label:"Verzeichniseintrag · Status nicht amtlich bestätigt",kind:"checked",icon:"●"};
}

function amenityHints(p){
  const text=String(p.status||"").toLowerCase();
  const out=[];
  if(/parkplatz|parken/.test(text)) out.push("🚗 Parkplatz-Hinweis");
  if(/wc|toilette|sanitär/.test(text)) out.push("🚻 WC/Sanitär erwähnt");
  if(/eintritt|gebühr|kostenpflicht/.test(text)) out.push("💶 Eintritt/Gebühr erwähnt");
  if(/saison|mai|juni|juli|august|september/.test(text)) out.push("🗓️ Saison-/Öffnungshinweis");
  return out;
}

function destinationInfo(p){
  const evidence=String(p.evidence||"").toLowerCase();
  const status=String(p.status||"").toLowerCase();
  const direct=/koordinate.*fkk|fkk.*koordinate|eigene fkk|separater fkk|direkt aus osm|osm.*fkk|strandobjekt|badeeinstieg|fkks?\s*punkt/.test(evidence+" "+status);
  return direct ? {label:"Direkter FKK-Zielpunkt",kind:"direct"} : {label:"FKK-Ort / Bereich",kind:"area"};
}

function navMode(p){
  // Source-backed exact points are preferred. Approximate lake/area points
  // navigate by place name so the user is not sent to a misleading pin.
  return (p.evidence==="offizielle Quelle" || p.evidence==="OpenStreetMap-basierte Quelle") ? "coords" : "place";
}

function reportIssueLink(p){
  return `<button class="reportBtn reportButton" type="button" data-report-name="${escapeHtml(p.name)}">⚠️ Fehler melden</button>`;
}

function openReportForm(p){
  const modal=document.getElementById("modal");
  document.getElementById("modalTitle").textContent="⚠️ FKK-Ort melden";
  document.getElementById("modalText").innerHTML=`
    <div class="reportIntro"><strong>${escapeHtml(p.name)}</strong><br><span>Hilf uns, diesen Eintrag aktuell zu halten.</span></div>
    <label class="reportLabel" for="reportReason">Was stimmt nicht?</label>
    <select id="reportReason" class="reportSelect">
      <option value="FKK-Ort nicht mehr vorhanden">FKK-Ort nicht mehr vorhanden</option>
      <option value="Standort falsch">Standort ist falsch</option>
      <option value="Zugang nicht möglich">Zugang nicht möglich</option>
      <option value="FKK nicht bestätigt">FKK nicht mehr bestätigt</option>
      <option value="Angaben veraltet oder falsch">Angaben veraltet oder falsch</option>
      <option value="Sonstiges">Sonstiges</option>
    </select>
    <label class="reportLabel" for="reportMessage">Zusätzliche Hinweise</label>
    <textarea id="reportMessage" class="reportTextarea" rows="4" placeholder="Was hast du vor Ort festgestellt?"></textarea>
    <div class="reportActions">
      <button class="modalAction reportCancel" type="button">Abbrechen</button>
      <button class="modalAction reportSubmit" type="button">Meldung vorbereiten</button>
    </div>
    <p class="reportPrivacy">Es werden keine Standortdaten von dir gespeichert. Beim Absenden öffnet sich GitHub, damit du die Meldung selbst abschicken kannst.</p>`;
  modal.classList.remove("hidden");
  document.querySelector(".reportCancel").onclick=()=>modal.classList.add("hidden");
  document.querySelector(".reportSubmit").onclick=()=>{
    const reason=document.getElementById("reportReason").value;
    const message=document.getElementById("reportMessage").value.trim();
    const title=`FKK-Ort melden: ${p.name}`;
    const body=[
      `### Meldung zum FKK-Ort`,
      `**Ort:** ${p.name}`,
      `**Meldegrund:** ${reason}`,
      `**Koordinaten:** ${p.lat}, ${p.lon}`,
      `**Aktueller Status:** ${p.status || ""}`,
      `**Quelle:** ${p.source || ""}`,
      `**Quelle-Link:** ${p.sourceUrl || ""}`,
      `**Hinweise des Nutzers:** ${message || "Keine zusätzlichen Hinweise."}`
    ].join("\n\n");
    const url=`https://github.com/v6y8sntbzb-maker/fkk-strand-finder/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=${encodeURIComponent("Datenprüfung")}`;
    window.open(url,"_blank","noopener");
    modal.classList.add("hidden");
  };
}

function navigationLinks(p){
  const mode=navMode(p);
  const query=`${p.name}, Deutschland`;
  const apple=mode==="coords" ? `maps://?daddr=${encodeURIComponent(p.lat+","+p.lon)}` : `maps://?q=${encodeURIComponent(query)}`;
  const google=mode==="coords" ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.lat+","+p.lon)}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
  const note=mode==="coords" ? "" : `<div class="navHint">🧭 Navigation zum Gewässer/Ort – die Datenbank hat für diesen Eintrag keinen exakt belegten FKK-Punkt.</div>`;
  return `<div class="navButtons"><a class="navBtn" href="${apple}"> Apple Karten</a><a class="navBtn" href="${google}" target="_blank" rel="noopener">🗺️ Google Maps</a></div>${note}`;
}


function renderResults(items, radius){
  clearMarkers();
  resultsEl.innerHTML="";
  const sortMode = resultSortEl ? resultSortEl.value : "distance";
  items.sort((a,b)=>{
    if(sortMode === "name") return a.name.localeCompare(b.name, "de-DE");
    if(sortMode === "official") {
      const score = p => verificationInfo(p).kind === "official" ? 0 : verificationInfo(p).kind === "directory" ? 1 : 2;
      return score(a)-score(b) || a.distance-b.distance;
    }
    return a.distance-b.distance;
  });

  if (!items.length){
    statusEl.textContent=`ℹ️ Keine FKK-Orte innerhalb von ${radius} km in der lokalen Datenbank.`;
    resultsEl.innerHTML='<div class="card"><div class="muted">Keine passenden FKK-Orte im gewählten Radius gefunden.</div><div class="source">Tipp: Suchradius vergrößern, den Ort ändern oder Filter zurücksetzen.</div><button class="resetFiltersButton" type="button" id="emptyResetFilters">Filter zurücksetzen</button></div>';
    document.getElementById("emptyResetFilters")?.addEventListener("click",()=>document.getElementById("resetFilters")?.click());
    return;
  }

  items.forEach((p)=>{
    const makeFkkIcon = (isFavorite) => L.divIcon({
      className:"fkkIconWrap",
      html: isFavorite
        ? `<div class="fkkMarker favoriteMapMarker"><span class="markerStar" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 6.5l5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L24 33.6l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7L24 6.5Z"/></svg></span></div>`
        : `<div class="fkkMarker"><span class="markerUmbrella" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M8 23c3-10 11-15 16-15s13 5 16 15H8Z"/><path d="M24 23v15c0 3 2 5 5 5"/><path d="M18 43h12"/></svg></span></div>`,
      iconSize:[30,36],iconAnchor:[15,34],popupAnchor:[0,-30]
    });
    const marker=L.marker([p.lat,p.lon],{icon:makeFkkIcon(favorites.has(p.name))});
    marker.__fkkName=p.name;
    const popupNav = navigationLinks(p);
    const popupFavoriteLabel = favorites.has(p.name) ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen";
    marker.bindPopup(`
      <div class="mapPlacePopup">
        <div class="mapPlacePopupTitle">${escapeHtml(p.name)}</div>
        <div class="mapPlacePopupDistance">📍 ${p.distance.toFixed(1)} km Luftlinie</div>
        <div class="mapPlacePopupMeta"><strong>${escapeHtml(p.label)}</strong> · ${escapeHtml(p.type)}</div>
        <div class="destinationBadge destination-${destinationInfo(p).kind}">📍 ${destinationInfo(p).label}</div>
        <div class="verificationBadge verification-${verificationInfo(p).kind}">${verificationInfo(p).icon} ${verificationInfo(p).label}</div>
        <div class="qualityBadge quality-${qualityInfo(p).kind}">${qualityInfo(p).icon} ${qualityInfo(p).label}</div>
        <div class="mapPlacePopupStatus">${escapeHtml(p.status)}</div>
        ${dataQualityMarkup(p)}
        ${accessHint(p) ? `<div class="accessHint">⚠️ ${escapeHtml(accessHint(p))}</div>` : ""}
        <div class="mapPlacePopupActions">
          <button class="mapFavoriteButton ${favorites.has(p.name)?"isFavorite":""}" type="button" aria-label="${popupFavoriteLabel}" title="${popupFavoriteLabel}">${favorites.has(p.name)?"★":"☆"} ${popupFavoriteLabel}</button>
          ${popupNav}
          ${reportIssueLink(p)}
        </div>
      </div>`, {maxWidth:300, className:"fkkMapPopup"});
    marker.on("popupopen", () => {
      const popup = marker.getPopup();
      const popupEl = popup && popup.getElement ? popup.getElement() : null;
      const button = popupEl ? popupEl.querySelector(".mapFavoriteButton") : null;
      const detailsButton = popupEl ? popupEl.querySelector(".mapDetailsButton") : null;
      const reportButton = popupEl ? popupEl.querySelector(".reportButton") : null;
      if (detailsButton) detailsButton.onclick = (event) => { event.stopPropagation(); openPlaceProfile(p); };
      // Leaflet kann Klicks innerhalb eines Popups abfangen, bevor sie das
      // globale Dokument-Event erreichen. Deshalb den Melde-Button direkt
      // am geöffneten Popup verdrahten.
      if (reportButton) reportButton.onclick = (event) => { event.preventDefault(); event.stopPropagation(); openReportForm(p); };
      if (!button) return;
      button.onclick = (event) => {
        event.stopPropagation();
        if (favorites.has(p.name)) favorites.delete(p.name); else favorites.add(p.name);
        localStorage.setItem("fkkFavorites", JSON.stringify([...favorites]));
        const isFavorite = favorites.has(p.name);
        button.classList.toggle("isFavorite", isFavorite);
        button.textContent = isFavorite ? "★ Aus Favoriten entfernen" : "☆ Zu Favoriten hinzufügen";
        button.setAttribute("aria-label", isFavorite ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen");
        button.title = button.getAttribute("aria-label");
        marker.setIcon(makeFkkIcon(isFavorite));
        // Auch die Favoriten-Schaltfläche der zugehörigen Ergebnis-Karte aktualisieren.
        const cards = resultsEl.querySelectorAll(".card");
        cards.forEach(card => {
          const title = card.querySelector(".favoriteTitle");
          const cardButton = card.querySelector(".favoriteButton");
          if (title && cardButton && title.textContent.trim() === p.name) {
            cardButton.classList.toggle("isFavorite", isFavorite);
            cardButton.textContent = isFavorite ? "★" : "☆";
            cardButton.setAttribute("aria-label", isFavorite ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen");
            cardButton.title = cardButton.getAttribute("aria-label");
          }
        });
      };
    });
    resultMarkers.push(marker);
    if (markerClusterGroup) markerClusterGroup.addLayer(marker); else marker.addTo(map);

    const sourceLink = p.sourceUrl ? `<a href="${escapeHtml(p.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(p.source)}</a>` : escapeHtml(p.source||"");
    const card=document.createElement("div");
    card.className="card";
    card.innerHTML=`
      <button class="favoriteButton ${favorites.has(p.name)?"isFavorite":""}" type="button" aria-label="${favorites.has(p.name)?"Aus Favoriten entfernen":"Zu Favoriten hinzufügen"}" title="${favorites.has(p.name)?"Aus Favoriten entfernen":"Zu Favoriten hinzufügen"}">${favorites.has(p.name)?"★":"☆"}</button>
      <h3 class="favoriteTitle">${escapeHtml(p.name)}</h3>
      <div class="meta resultMeta">
        <div class="distanceLine">📍 <strong>${p.distance.toFixed(1)} km</strong> Luftlinie</div><div class="distanceHint">🧭 Genaue Fahrzeit in „Ortsdetails“ berechnen</div>
        <div class="detailLine"><strong>${escapeHtml(p.label)}</strong> <span class="typePill">${escapeHtml(p.type)}</span></div>
        <div class="destinationBadge destination-${destinationInfo(p).kind}">📍 ${destinationInfo(p).label}</div>
        <div class="verificationBadge verification-${verificationInfo(p).kind}">${verificationInfo(p).icon} ${verificationInfo(p).label}</div>
        <div class="qualityBadge quality-${qualityInfo(p).kind}">${qualityInfo(p).icon} ${qualityInfo(p).label}</div>
        <div class="detailLine">ℹ️ ${escapeHtml(p.status)}</div>
        ${dataQualityMarkup(p)}
        ${accessHint(p) ? `<div class="accessHint">⚠️ ${escapeHtml(accessHint(p))}</div>` : ""}
      </div>
      <div class="source">Quelle: ${sourceLink}<br>Einordnung: ${escapeHtml(p.evidence)}<br>Datenstand der Zusammenstellung: ${DATA_SNAPSHOT_DATE}</div>
      <div class="resultActions"><button class="profileButton" type="button">🏖️ Ortsdetails</button><button class="mapResultButton" type="button">🗺️ Auf Karte zeigen</button>${reportIssueLink(p)}</div>
      ${navigationLinks(p)}`;
    const favoriteButton = card.querySelector(".favoriteButton");
    favoriteButton.addEventListener("click", (event) => {
      event.stopPropagation();
      if (favorites.has(p.name)) favorites.delete(p.name); else favorites.add(p.name);
      localStorage.setItem("fkkFavorites", JSON.stringify([...favorites]));
      const isFavorite = favorites.has(p.name);
      favoriteButton.classList.toggle("isFavorite", isFavorite);
      favoriteButton.textContent = isFavorite ? "★" : "☆";
      favoriteButton.setAttribute("aria-label", isFavorite ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen");
      favoriteButton.title = favoriteButton.getAttribute("aria-label");
      marker.setIcon(makeFkkIcon(isFavorite));
      favoriteButton.title = favoriteButton.getAttribute("aria-label");
    });
    const profileButton=card.querySelector(".profileButton");
    profileButton.addEventListener("click",(event)=>{ event.stopPropagation(); openPlaceProfile(p); });
    const mapResultButton=card.querySelector(".mapResultButton");
    mapResultButton.addEventListener("click",(event)=>{
      event.stopPropagation();
      setFooterActive("footerMap");
      scrollToId("mapSection");
      setTimeout(()=>{ map.invalidateSize(); map.flyTo([p.lat,p.lon],15,{duration:1.15,easeLinearity:0.12}); marker.openPopup(); },220);
    });
    card.addEventListener("click",(event)=>{
      if(event.target.closest("a,button")) return;
      setFooterActive("footerMap");
      scrollToId("mapSection");
      setTimeout(()=>{ map.invalidateSize(); map.flyTo([p.lat,p.lon],15,{duration:1.15,easeLinearity:0.12}); marker.openPopup(); },220);
    });
    resultsEl.appendChild(card);
    const reportButton=card.querySelector(".reportButton");
    reportButton.addEventListener("click",(event)=>{ event.stopPropagation(); openReportForm(p); });
  });

  const official=items.filter(p=>verificationInfo(p).kind==="official").length;
  const directory=items.filter(p=>verificationInfo(p).kind==="directory").length;
  const warningCount=items.filter(p=>placeDataWarnings(p).length>0).length;
  statusEl.innerHTML=`✅ ${items.length} FKK-Ort(e) innerhalb von ${radius} km gefunden. <span class="statusSmall">${official} mit explizit hinterlegter offizieller Quelle · ${directory} Verzeichnis-/Karteneinträge · ${warningCount} Eintrag/Einträge mit Datenhinweis · Datenstand ${DATA_SNAPSHOT_DATE}; nicht jeder Ort wurde vor Ort geprüft.${invalidCoordinateCount?` ${invalidCoordinateCount} Eintrag/Einträge mit unplausiblen Koordinaten wurden aus der Suche ausgeschlossen.`:""}</span>`;
}

function parseSmartSearch(raw){
  const original = (raw || "").trim();
  let q = original.replace(/[“”„”]/g, "").trim();
  const normalized = q.toLocaleLowerCase("de-DE");
  smartSearchMode = "all";
  if (/\bsee(?:n)?\b|\bbadesee\b|\bweiher\b/.test(normalized)) smartSearchMode = "see";
  if (/\bstrand\b|\bmeer\b|\bnordsee\b|\bostsee\b/.test(normalized)) smartSearchMode = "strand";
  // Remove search-topic words and common connectors, leaving the actual place name.
  q = q.replace(/\bfkk\b/ig, " ").replace(/\b(nackt?baden|textilfrei|badesee|seen?|weiher|strand|strände|meer|nordsee|ostsee|bei|in|am|an|der|dem|den|nähe|umgebung|um|von|orte?|finden|suche|suchen)\b/ig, " ").replace(/[,:;]+/g, " ").replace(/\s+/g, " ").trim();
  return { locationQuery: q, mode: smartSearchMode, original };
}


// v58.34: Laufzeit-Datencheck. Er erkennt unplausible Koordinaten und doppelte Kartenpunkte,
// ohne einen Datensatz allein deshalb als offiziell oder vor Ort geprüft auszugeben.
function placeDataWarnings(p){
  const warnings=[];
  const lat=Number(p.lat), lon=Number(p.lon);
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat < 47 || lat > 56 || lon < 5 || lon > 16){
    warnings.push("Koordinaten außerhalb des erwarteten Deutschland-Bereichs – bitte prüfen");
  }
  const duplicate=FKK_PLACES.find(q=>q.name!==p.name && Number.isFinite(Number(q.lat)) && Number.isFinite(Number(q.lon)) &&
    Math.abs(Number(q.lat)-lat)<0.00008 && Math.abs(Number(q.lon)-lon)<0.00008);
  if(duplicate) warnings.push("Mehrere Datenbankeinträge liegen nahezu am selben Kartenpunkt");
  if(!p.sourceUrl || !p.source) warnings.push("Keine verlinkte Quelle hinterlegt");
  const sameName=FKK_PLACES.find(q=>q!==p && q.active!==false && String(q.name||"").trim().toLocaleLowerCase("de-DE")===String(p.name||"").trim().toLocaleLowerCase("de-DE"));
  if(sameName) warnings.push("Mehrere aktive Einträge mit gleichem Ortsnamen und unterschiedlichen Koordinaten – genaue FKK-Stelle prüfen");
  if(/koordinate des (sees|gewässers)|koordinate des badegewässers|koordinate des osm/i.test(String(p.status||""))) warnings.push("Koordinate beschreibt möglicherweise den See statt den tatsächlichen FKK-Zugang");
  return warnings;
}
function dataQualityMarkup(p){
  const warnings=placeDataWarnings(p);
  return warnings.length
    ? `<div class="dataAuditWarning" role="note">⚠️ Datenhinweis: ${warnings.map(escapeHtml).join(" · ")}</div>`
    : "";
}

async function fetchOpenStreetMapFkkPlaces(lat, lon, radiusKm){
  if(!navigator.onLine) return [];
  const radiusM=Math.max(1000,Math.min(100000,Math.round(radiusKm*1000)));
  // Nur ausdrücklich als textilfrei markierte OSM-Objekte abfragen; keine bloßen Seen/Strände erraten.
  const query=`[out:json][timeout:8];(nwr(around:${radiusM},${lat},${lon})[nudism~"^(yes|designated|permissive)$",i];);out center tags;`;
  const endpoints=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
  for(const endpoint of endpoints){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),9000);
    try{
      const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8","Accept":"application/json"},body:"data="+encodeURIComponent(query),signal:controller.signal,cache:"no-store"});
      if(!response.ok) throw new Error("Overpass response");
      const data=await response.json();
      return (data.elements||[]).map(el=>{
        const tags=el.tags||{};
        const point=el.type==="node"?{lat:el.lat,lon:el.lon}:el.center||{};
        const name=String(tags.name||tags.description||tags.operator||"").trim();
        if(!name || !Number.isFinite(Number(point.lat)) || !Number.isFinite(Number(point.lon))) return null;
        const label=String(tags.nudism||"").toLowerCase();
        const type=/beach|strand|coast/i.test(`${tags.natural||""} ${tags.leisure||""} ${name}`)?"FKK-Strand":(/swimming|bathing|water/i.test(`${tags.leisure||""} ${tags.sport||""} ${name}`)?"Badestelle":"FKK-Bereich");
        return {name,lat:Number(point.lat),lon:Number(point.lon),label:"FKK · OSM",type,evidence:"OpenStreetMap nudism-Tag",source:"OpenStreetMap",sourceUrl:`https://www.openstreetmap.org/${el.type}/${el.id}`,status:`In OpenStreetMap mit nudism=${label} markiert. Kennzeichnung und Zugänglichkeit vor Ort prüfen.`,active:true,osmId:`${el.type}/${el.id}`,isLiveOsm:true};
      }).filter(Boolean);
    }catch(e){ /* zweite öffentliche Overpass-Instanz versuchen */ }
    finally{clearTimeout(timeout);}
  }
  return [];
}

function matchesPlaceType(p, filter){
  if(!filter || filter==="all") return true;
  const type=String(p.type||"").toLowerCase();
  const label=String(p.label||"").toLowerCase();
  const name=String(p.name||"").toLowerCase();
  const combined=type+" "+label+" "+name;
  if(filter==="Badesee") return /badesee|stausee|(^|\s)see(\s|$)|naturbad|strandbad|seenplatte|altrhein/.test(type);
  if(filter==="Badestelle") return /badestelle/.test(type);
  if(filter==="FKK-Strand") return /strand|küste/.test(type) || /fkk[- ]?strand/.test(combined);
  if(filter==="FKK-Bereich") return !/gelände|camping|verein|naturisten/.test(combined) && (/fkk[- ]?bereich|fkk[- ]?zone|fkk[- ]?abschnitt|fkk[- ]?ufer/.test(combined) || (!/strand|küste/.test(type) && /fkk/.test(combined)));
  if(filter==="FKK-Gelände") return /gelände|camping|verein|naturisten/.test(combined);
  return type===String(filter).toLowerCase();
}

async function searchPlaces(){
  if(!searchOrigin) return;
  updateRadiusCircle(true);
  const {lat,lon}=searchOrigin;
  const radiusKm=Number(radiusEl.value);
  statusEl.textContent="🔎 Suche in der lokalen Datenbank und in OpenStreetMap …";
  resultsEl.innerHTML='<div class="card">FKK-Orte werden gesucht …</div>';

  const activePlaces=FKK_PLACES.filter(p=>p.active!==false);
  const invalidCoordinateCount=activePlaces.filter(p=>{
    const la=Number(p.lat), lo=Number(p.lon);
    return !Number.isFinite(la)||!Number.isFinite(lo)||la < 47||la > 56||lo < 5||lo > 16;
  }).length;
  const local=activePlaces
    .filter(p=>Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lon))&&Number(p.lat)>=47&&Number(p.lat)<=56&&Number(p.lon)>=5&&Number(p.lon)<=16)
    .map(p=>({...p,distance:haversineKm(lat,lon,p.lat,p.lon)}))
    .filter(p=>p.distance<=radiusKm);

  const live=await fetchOpenStreetMapFkkPlaces(lat,lon,radiusKm);
  const merged=[...local];
  for(const p of live){
    const distance=haversineKm(lat,lon,p.lat,p.lon);
    if(distance>radiusKm) continue;
    const nameKey=p.name.toLocaleLowerCase("de-DE").replace(/[^a-z0-9äöüß]/g,"");
    const duplicate=merged.some(q=>{
      const qName=String(q.name||"").toLocaleLowerCase("de-DE").replace(/[^a-z0-9äöüß]/g,"");
      return qName===nameKey || haversineKm(p.lat,p.lon,q.lat,q.lon)<0.15;
    });
    if(!duplicate) merged.push({...p,distance});
  }
  let items=merged;
  if(smartSearchMode === "see") items=items.filter(p=>/see|badesee|weiher|teich|naturbad|natursee/i.test(`${p.name} ${p.type} ${p.label}`));
  if(smartSearchMode === "strand") items=items.filter(p=>/strand|ufer|küste|nordsee|ostsee/i.test(`${p.name} ${p.type} ${p.label}`));

  if(confirmedOnlyEl && confirmedOnlyEl.checked){
    // OSM-Tags sind kein amtlicher Nachweis und werden deshalb hier nicht als offiziell ausgegeben.
    items=items.filter(p=>verificationInfo(p).kind==="official");
  }
  if(typeFilterEl && typeFilterEl.value!=="all"){
    items=items.filter(p=>matchesPlaceType(p,typeFilterEl.value));
  }
  const sortMode = resultSortEl ? resultSortEl.value : "distance";
  if(sortMode === "name") items.sort((a,b)=>a.name.localeCompare(b.name, "de-DE"));
  else if(sortMode === "official") items.sort((a,b)=>{
    const score = p => verificationInfo(p).kind === "official" ? 0 : verificationInfo(p).kind === "directory" ? 1 : 2;
    return score(a)-score(b) || a.distance-b.distance;
  });
  else items.sort((a,b)=>a.distance-b.distance);
  renderResults(items,radiusKm);
  if(live.length){
    statusEl.textContent=`✅ ${items.length} passende Orte · lokale Datenbank + OpenStreetMap (${live.length} Online-Treffer vor Dublettenprüfung). OSM-Angaben sind nicht automatisch amtlich bestätigt.`;
  }else if(navigator.onLine){
    statusEl.textContent=`ℹ️ ${items.length} passende Orte aus der lokalen Datenbank. OpenStreetMap lieferte gerade keine zusätzlichen Treffer; bitte später erneut versuchen.`;
  }else{
    statusEl.textContent=`📡 Offline: ${items.length} passende Orte aus der lokalen Datenbank.`;
  }
}

function useLocation(){
  if(!navigator.geolocation){
    statusEl.textContent="❌ Dein Browser unterstützt keine Standortabfrage.";
    return;
  }
  statusEl.textContent="📍 Standort wird ermittelt …";
  navigator.geolocation.getCurrentPosition(
    pos=>{
      searchOrigin={lat:pos.coords.latitude,lon:pos.coords.longitude,label:"Mein aktueller Standort",kind:"gps"};
      placeInput.value="";
      showOrigin(searchOrigin);
      map.flyTo([searchOrigin.lat,searchOrigin.lon],12,{duration:1.15,easeLinearity:0.12});
      updateRadiusCircle(true);
      searchPlaces();
      setFooterActive("footerMap");
      setTimeout(()=>scrollToId("resultsSection"),450);
    },
    ()=>{ statusEl.textContent="❌ Standort konnte nicht ermittelt werden. Bitte Standortfreigabe für diese Website erlauben."; },
    {enableHighAccuracy:true,timeout:15000,maximumAge:60000}
  );
}

async function searchFromPlace(){
  const parsed=parseSmartSearch(placeInput.value);
  const q=parsed.locationQuery;
  if(!parsed.original){ statusEl.textContent="Bitte einen Ort eingeben, z. B. Hannover oder ‘FKK bei Hannover’."; placeInput.focus(); return; }
  if(!q){
    if(!searchOrigin){ statusEl.textContent="Für ‘FKK See’ oder ‘FKK Strand’ gib bitte auch einen Ort ein, z. B. ‘FKK See bei Hannover’, oder nutze ‘FKK-Orte in meiner Nähe’."; placeInput.focus(); return; }
    searchPlaces();
    return;
  }
  placeSearchBtn.disabled=true;
  statusEl.textContent="🔎 Passenden Suchort wird ermittelt …";
  try{
    const url=`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=de&accept-language=de&q=${encodeURIComponent(q)}`;
    const res=await fetch(url,{headers:{"Accept":"application/json"}});
    if(!res.ok) throw new Error("Geocoding failed");
    const data=await res.json();
    if(!data.length){
      statusEl.textContent="❌ Ort nicht gefunden. Bitte z. B. Stadt oder vollständige Adresse eingeben.";
      return;
    }
    const r=data[0];
    searchOrigin={lat:Number(r.lat),lon:Number(r.lon),label:r.display_name,kind:"place"};
    showOrigin(searchOrigin);
    map.flyTo([searchOrigin.lat,searchOrigin.lon],10,{duration:1.05,easeLinearity:0.12});
    updateRadiusCircle(true);
    searchPlaces();
  }catch(e){
    statusEl.textContent="❌ Die Ortssuche ist gerade nicht erreichbar. Bitte später noch einmal versuchen.";
  }finally{
    placeSearchBtn.disabled=false;
  }
}

locateBtn.addEventListener("click",useLocation);
document.getElementById("searchAction").addEventListener("click",()=>{ const parsed=parseSmartSearch(placeInput.value); if(parsed.locationQuery || !searchOrigin) searchFromPlace(); else searchPlaces(); });
placeSearchBtn.addEventListener("click",searchFromPlace);
document.getElementById("closeModal").addEventListener("click",()=>document.getElementById("modal").classList.add("hidden"));

function setFooterActive(id){
  document.querySelectorAll(".footerItem").forEach(el=>el.classList.remove("active"));
  const el=document.getElementById(id); if(el) el.classList.add("active");
}
function scrollToId(id){
  const el=document.getElementById(id);
  if(el) el.scrollIntoView({behavior:"smooth",block:"start"});
}
function renderFavorites(){
  let favItems=FKK_PLACES.filter(p=>p.active!==false && favorites.has(p.name));
  const favoriteSort = localStorage.getItem("fkkFavoriteSort") || (searchOrigin ? "distance" : "name");
  document.getElementById("modalTitle").textContent="Meine FKK-Orte";
  if(!favItems.length){
    document.getElementById("modalText").innerHTML='<div class="favoriteEmpty"><div class="favoriteEmptyIcon">☆</div><strong>Noch keine Favoriten</strong><p>Tippe bei einem FKK-Ort auf ☆, um ihn hier zu speichern.</p></div>';
    return;
  }
  if(searchOrigin){ favItems=favItems.map(p=>({...p,distance:haversineKm(searchOrigin.lat,searchOrigin.lon,p.lat,p.lon)})); }
  if(favoriteSort === "distance" && searchOrigin) favItems.sort((a,b)=>a.distance-b.distance);
  if(favoriteSort === "name") favItems.sort((a,b)=>a.name.localeCompare(b.name,"de"));
  const cards=favItems.map(p=>{
    const sourceLink=p.sourceUrl ? `<a href="${escapeHtml(p.sourceUrl)}" target="_blank" rel="noopener">Quelle öffnen</a>` : "";
    const dist=searchOrigin ? `<div class="favoriteModalDistance">📍 ${p.distance.toFixed(1)} km Luftlinie</div>` : "";
    const savedNote=(JSON.parse(localStorage.getItem("fkkFavoriteNotes")||"{}"))[p.name]||"";
    return `<div class="favoriteModalCard"><div class="favoriteModalTop"><strong>${escapeHtml(p.name)}</strong><button class="favoriteRemove" type="button" data-fav="${escapeHtml(p.name)}" aria-label="Aus Favoriten entfernen">★</button></div><div class="favoriteModalMeta">${escapeHtml(p.label)} · ${escapeHtml(p.type)}</div>${dist}<div class="verificationBadge verification-${verificationInfo(p).kind}">${verificationInfo(p).icon} ${verificationInfo(p).label}</div><div class="favoriteModalStatus">${escapeHtml(p.status)}</div><label class="favoriteNoteLabel" for="favNote-${encodeURIComponent(p.name).replace(/%/g,"_")}">📝 Meine Notiz</label><textarea class="favoriteNoteInput" id="favNote-${encodeURIComponent(p.name).replace(/%/g,"_")}" data-fav-note="${escapeHtml(p.name)}" maxlength="500" rows="2" placeholder="z. B. Parkplatz, Zugang, bester Besuchszeitpunkt …">${escapeHtml(savedNote)}</textarea><div class="favoriteNoteStatus" aria-live="polite">${savedNote ? "Notiz gespeichert" : "Wird automatisch auf diesem Gerät gespeichert"}</div><div class="favoriteModalActions"><button class="modalAction favMapButton" type="button" data-lat="${p.lat}" data-lon="${p.lon}">🗺️ Auf Karte zeigen</button><button class="modalAction favShareOne" type="button" data-fav-share="${escapeHtml(p.name)}">↗️ Diesen Ort teilen</button>${navigationLinks(p)}${reportIssueLink(p)}${sourceLink}</div></div>`;
  }).join("");
  document.getElementById("modalText").innerHTML=`<div class="favoriteToolbar"><div><div class="favoriteCount">Meine FKK-Orte · ${favItems.length} gespeichert</div><div class="favoriteQualityNote">✓ Offiziell bestätigt = mit offizieller Quelle belegt. Andere Einträge stammen aus FKK-Verzeichnissen oder Kartendaten; bitte örtliche Hinweise prüfen.</div><div class="favoriteSortRow"><label for="favoriteSort">Sortieren</label><select id="favoriteSort"><option value="distance" ${favoriteSort==="distance"?"selected":""} ${searchOrigin?"":"disabled"}>📍 Entfernung</option><option value="name" ${favoriteSort==="name"?"selected":""}>🔤 Name</option></select></div></div><div class="favoriteToolbarButtons"><button class="favoriteMapAll" id="favoriteMapAll" type="button">🗺️ Alle auf Karte</button><button class="favoriteShare" id="favoriteShare" type="button">↗️ Teilen</button></div></div><div class="favoriteList">${cards}</div>`;
  document.getElementById("favoriteSort").addEventListener("change",(event)=>{
    localStorage.setItem("fkkFavoriteSort",event.target.value);
    renderFavorites();
  });
  document.querySelectorAll(".favoriteNoteInput").forEach(input=>input.addEventListener("input",()=>{
    let notes={};
    try{ notes=JSON.parse(localStorage.getItem("fkkFavoriteNotes")||"{}"); }catch(e){ notes={}; }
    const value=input.value.slice(0,500);
    if(value.trim()) notes[input.dataset.favNote]=value; else delete notes[input.dataset.favNote];
    try{ localStorage.setItem("fkkFavoriteNotes",JSON.stringify(notes)); }catch(e){ console.warn("Favoriten-Notiz konnte nicht gespeichert werden",e); }
    const status=input.parentElement.querySelector(".favoriteNoteStatus");
    if(status) status.textContent="✓ Lokal gespeichert";
  }));
  document.getElementById("favoriteShare").addEventListener("click",async()=>{
    let noteMap={}; try{ noteMap=JSON.parse(localStorage.getItem("fkkFavoriteNotes")||"{}"); }catch(e){}
    const shareText = "Meine FKK-Favoriten\n\n" + favItems.map((p,i)=>`${i+1}. ${p.name}${searchOrigin && Number.isFinite(p.distance)?` – ${p.distance.toFixed(1)} km`:""}${noteMap[p.name]?`\n   Notiz: ${noteMap[p.name]}`:""}`).join("\n");
    try{
      if(navigator.share){ await navigator.share({title:"Meine FKK-Favoriten",text:shareText}); }
      else if(navigator.clipboard){ await navigator.clipboard.writeText(shareText); alert("Favoriten wurden in die Zwischenablage kopiert."); }
      else { alert(shareText); }
    }catch(e){ if(e && e.name !== "AbortError") console.warn(e); }
  });
  document.querySelectorAll(".favShareOne").forEach(btn=>btn.addEventListener("click",()=>{
    const place=FKK_PLACES.find(p=>p.name===btn.dataset.favShare);
    if(place) sharePlace(place);
  }));
  document.querySelectorAll(".favoriteRemove").forEach(btn=>btn.addEventListener("click",()=>{
    favorites.delete(btn.dataset.fav);
    localStorage.setItem("fkkFavorites",JSON.stringify([...favorites]));
    renderFavorites();
    if(searchOrigin) searchPlaces();
  }));
  document.querySelectorAll(".favMapButton").forEach(btn=>btn.addEventListener("click",()=>{
    const lat=Number(btn.dataset.lat), lon=Number(btn.dataset.lon);
    document.getElementById("modal").classList.add("hidden");
    setFooterActive("footerMap");
    scrollToId("mapSection");
    if(map){ setTimeout(()=>{ map.invalidateSize(); map.flyTo([lat,lon],14,{duration:1.05,easeLinearity:0.12}); const place=FKK_PLACES.find(p=>Math.abs(p.lat-lat)<1e-8&&Math.abs(p.lon-lon)<1e-8); if(place){ const marker=resultMarkers.find(m=>m.__fkkName===place.name); if(marker) marker.openPopup(); } },350); }
  }));
  document.getElementById("favoriteMapAll").addEventListener("click",()=>{
    document.getElementById("modal").classList.add("hidden");
    setFooterActive("footerMap");
    scrollToId("mapSection");
    const points=favItems.map(p=>[p.lat,p.lon]);
    if(!map || !points.length) return;
    setTimeout(()=>{ map.invalidateSize(); if(points.length===1){ map.flyTo(points[0],14,{duration:1.05,easeLinearity:0.12}); } else { map.flyToBounds(L.latLngBounds(points),{padding:[38,38],maxZoom:12,duration:1.1,easeLinearity:0.12}); } },350);
  });
}
function showFavorites(){
  const modal=document.getElementById("modal");
  // Zweiter Klick auf das Favoriten-Icon schließt die bereits geöffnete Favoritenliste.
  if(!modal.classList.contains("hidden") && document.getElementById("modalTitle").textContent === "Meine FKK-Orte"){
    modal.classList.add("hidden");
    setFooterActive("footerStart");
    return;
  }
  setFooterActive("footerFavorites");
  renderFavorites();
  modal.classList.remove("hidden");
}
function showMore(){
  setFooterActive("footerMore");
  const modal=document.getElementById("modal");
  document.getElementById("modalTitle").textContent="Mehr";
  const darkMode=localStorage.getItem("fkkDarkMode")==="1";
  document.getElementById("modalText").innerHTML=`<div>FKK Strand Finder v58.41</div><div class="modalActions"><button class="modalAction" id="moreAbout" type="button">ℹ️ Über die App</button><button class="modalAction" id="morePrivacy" type="button">🔒 Datenschutz</button><button class="modalAction" id="moreTheme" type="button">${darkMode?"☀️ Heller Modus":"🌙 Dunkler Modus"}</button><button class="modalAction" id="moreReset" type="button">☆ Favoriten zurücksetzen</button></div>`;
  modal.classList.remove("hidden");
  document.getElementById("moreAbout").onclick=()=>{document.getElementById("modalText").innerHTML='<div><strong>FKK Strand Finder</strong><br>Suche FKK-Badestellen nach Entfernung. Die Daten sind dokumentiert und können sich ändern; vor Ort gelten Beschilderung und Badeordnung.</div>';};
  document.getElementById("moreTheme").onclick=()=>setDarkMode(!document.body.classList.contains("darkMode"));
  document.getElementById("morePrivacy").onclick=()=>{document.getElementById("modalText").innerHTML='<div class="privacyCard"><h3>🔒 Datenschutz</h3><p><strong>Dein Standort wird nicht von der App gespeichert.</strong> GPS-Koordinaten werden nur während der aktuellen Suche im Arbeitsspeicher verwendet.</p><p>Deine Favoriten und deine gewählte Favoriten-Sortierung werden ausschließlich lokal in deinem Browser gespeichert. Es gibt dafür kein Benutzerkonto.</p><p>Wenn du einen Ort suchst, wird die eingegebene Ortsbezeichnung an <strong>OpenStreetMap/Nominatim</strong> zur Geocodierung gesendet. Für Navigation öffnet die App Apple Karten oder Google Maps erst nach deiner Auswahl.</p><p>Für Wetterdaten werden die Koordinaten des ausgewählten FKK-Ortes an <strong>Open-Meteo</strong> abgefragt. Für die ungefähre Fahrzeit werden Suchort und Ziel an <strong>OSRM/OpenStreetMap</strong> übermittelt. Diese Live-Funktionen sind optional und benötigen Internet.</p><p>Die Standortfreigabe wird vom Browser/iPhone gesteuert. Du kannst sie jederzeit in den Website-Einstellungen widerrufen.</p><p class="privacySmall">Die App verwendet keine eigene Nutzeranalyse und übermittelt den GPS-Standort nicht an einen eigenen Server.</p></div>';};
  document.getElementById("moreReset").onclick=()=>{favorites.clear();localStorage.removeItem("fkkFavorites");modal.classList.add("hidden"); if(searchOrigin) searchPlaces();};
}
document.getElementById("footerStart").addEventListener("click",()=>{setFooterActive("footerStart");scrollToId("startSection");});
document.getElementById("footerMap").addEventListener("click",()=>{setFooterActive("footerMap");scrollToId("mapSection"); if(map) setTimeout(()=>map.invalidateSize(),350);});
document.getElementById("footerFavorites").addEventListener("click",(event)=>{ event.preventDefault(); event.stopPropagation(); showFavorites(); });
document.getElementById("footerMore").addEventListener("click",showMore);
document.querySelector(".menuButton").addEventListener("click",showMore);
document.addEventListener("click",(event)=>{
  const btn=event.target.closest(".reportButton");
  if(!btn || !btn.dataset.reportName) return;
  const place=FKK_PLACES.find(p=>p.name===btn.dataset.reportName);
  if(place){ event.preventDefault(); event.stopPropagation(); openReportForm(place); }
});
document.getElementById("closeModal").addEventListener("click",()=>document.getElementById("modal").classList.add("hidden"));
confirmedOnlyEl.addEventListener("change",()=>{ if(searchOrigin) searchPlaces(); });
typeFilterEl.addEventListener("change",()=>{ if(searchOrigin) searchPlaces(); });
if(resultSortEl) resultSortEl.addEventListener("change",()=>{ if(searchOrigin) searchPlaces(); });
if(resetFiltersEl) resetFiltersEl.addEventListener("click",()=>{
  if(typeFilterEl) typeFilterEl.value="all";
  if(confirmedOnlyEl) confirmedOnlyEl.checked=false;
  if(resultSortEl) resultSortEl.value="distance";
  if(searchOrigin) searchPlaces();
  else statusEl.textContent="Filter zurückgesetzt. Wähle einen Suchort, um FKK-Orte zu finden.";
});

initMap();
window.FKK_APP_VERSION = "v58.41";



/* v58.30: robustly remove the unwanted result-sort row and refresh cached app assets. */
(function removeUnwantedSortRow(){
  const labelRe = /sortieren\s+nach/i;
  const valueRe = /nächste\s+zuerst/i;
  function clean(){
    // Find the visible label even when the label and select are separate siblings.
    const candidates = [...document.querySelectorAll('label, span, div, section, p, strong')];
    for (const el of candidates) {
      if (!el.isConnected) continue;
      const own = (el.childElementCount === 0 ? el.textContent : '').replace(/\s+/g,' ').trim();
      if (!labelRe.test(own)) continue;
      let target = el;
      for (let i=0; i<5 && target.parentElement; i++) {
        const parent = target.parentElement;
        const txt = (parent.innerText || parent.textContent || '').replace(/\s+/g,' ').trim();
        if (txt.length > 260) break;
        if (valueRe.test(txt)) { target = parent; break; }
        target = parent;
      }
      const txt = (target.innerText || target.textContent || '').replace(/\s+/g,' ').trim();
      if (valueRe.test(txt) && target.parentElement) target.remove();
    }
    // Fallback for compact layout wrappers where the label is not a leaf element.
    for (const el of document.querySelectorAll('div, section, fieldset, label')) {
      const txt = (el.innerText || el.textContent || '').replace(/\s+/g,' ').trim();
      if (txt.length > 180 || !labelRe.test(txt) || !valueRe.test(txt)) continue;
      let target = el;
      for (let i=0; i<3 && target.parentElement; i++) {
        const p = target.parentElement;
        const t = (p.innerText || p.textContent || '').replace(/\s+/g,' ').trim();
        if (t.length > 220 || !labelRe.test(t) || !valueRe.test(t)) break;
        target = p;
      }
      if (target.parentElement) target.remove();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', clean, {once:true}); else clean();
  const observer = new MutationObserver(clean);
  observer.observe(document.documentElement, {childList:true, subtree:true});
})();
