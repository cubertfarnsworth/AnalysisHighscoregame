'use strict';

const $ = (selector) => document.querySelector(selector);
const TOTAL_QUESTIONS = 30;
const HIGH_SCORE_KEY = 'funktionenChallengeHighscoreV1';
const TOPIC_LABELS = {
  'Definitions- & Wertebereich': 'Definitions- & Wertebereich',
  'Symmetrie': 'Symmetrie',
  'Globalverhalten': 'Globalverhalten',
  'Monotonie': 'Monotonie',
  'Funktionswerte': 'Funktionswerte',
  'Wertetabellen': 'Wertetabellen',
  'Grad bestimmen': 'Grad bestimmen',
  'Nullstellen': 'Nullstellen',
  'Schnittpunkte': 'Schnittpunkte',
  'Graphen lesen': 'Graphen lesen'
};

let score = 0;
let streak = 0;
let currentIndex = 0;
let questions = [];
let currentQuestion = null;
let answered = false;
let correctCount = 0;
let topicStats = {};
let roundCounter = 0;
let maxStreak = 0;

const fns = {
  parabola: x => x*x - 4,
  downParabola: x => -x*x + 4,
  cubic: x => 0.5*x*x*x - 2*x,
  cubicDown: x => -0.5*x*x*x + 2*x,
  shiftedParabola: x => (x-1)*(x-1)-4,
  quartic: x => 0.25*x*x*x*x - x*x,
  lineParabola: x => x*x - 2*x - 3,
  evenQuartic: x => 0.18*x*x*x*x - 2,
  xCube: x => x*x*x,
  xSquare: x => x*x,
  inverseSquare: x => x === 0 ? NaN : 4/(x*x),
  line2x3: x => 2*x+3
};

// Jede Aufgabe ist geprüft und besitzt eine feste Musterlösung. Graphen werden aus
// denselben Funktionsdefinitionen gezeichnet, die auch für die Musterlösung gelten.
const bank = [
  {id:'m01',format:'choice',topic:'Definitions- & Wertebereich',level:1,points:50,title:'Welchen Definitionsbereich besitzt die Potenzfunktion f(x) = x⁷?',choices:['Alle reellen Zahlen ℝ','Nur x ≥ 0','Alle reellen Zahlen außer 0','Nur positive Zahlen'],correct:0,explain:'Bei positiven ganzzahligen Exponenten ist x⁷ für alle reellen Zahlen definiert.'},
  {id:'m02',format:'choice',topic:'Definitions- & Wertebereich',level:1,points:50,title:'Welcher Wert ist aus dem Definitionsbereich von f(x) = 3/x² ausgeschlossen?',choices:['x = −1','x = 0','x = 1','Keiner'],correct:1,explain:'Durch 0 darf nicht geteilt werden. Deshalb ist x = 0 ausgeschlossen.'},
  {id:'m03',format:'choice',topic:'Definitions- & Wertebereich',level:2,points:75,title:'Welchen Wertebereich hat f(x) = x² + 3?',choices:['Alle reellen Zahlen','y ≥ 0','y ≥ 3','y ≤ 3'],correct:2,explain:'Da x² niemals negativ ist, ist der kleinste Funktionswert 3. Der Wertebereich ist [3; +∞).'},
  {id:'m04',format:'choice',topic:'Definitions- & Wertebereich',level:2,points:75,title:'Welchen Wertebereich hat f(x) = −x² + 4?',choices:['y ≥ 4','y ≤ 4','Alle reellen Zahlen','y ≤ 0'],correct:1,explain:'Der Graph ist eine nach unten geöffnete Parabel mit dem Maximum 4. Somit gilt y ≤ 4.'},
  {id:'m05',format:'choice',topic:'Symmetrie',level:1,points:50,title:'Welche Symmetrie besitzt f(x) = x⁶ − 2x² + 5?',choices:['Punktsymmetrie zum Ursprung','Achsensymmetrie zur y-Achse','Keine Symmetrie','Symmetrie zur x-Achse'],correct:1,explain:'Es kommen nur gerade Exponenten und eine Konstante vor. Daher ist die Funktion y-achsensymmetrisch.'},
  {id:'m06',format:'choice',topic:'Symmetrie',level:1,points:50,title:'Welche Symmetrie besitzt f(x) = 2x⁵ − 4x³?',choices:['Achsensymmetrie zur y-Achse','Punktsymmetrie zum Ursprung','Keine Symmetrie','Symmetrie zur x-Achse'],correct:1,explain:'Es kommen ausschließlich ungerade Exponenten vor. Die Funktion ist punktsymmetrisch zum Ursprung.'},
  {id:'m07',format:'choice',topic:'Symmetrie',level:2,points:75,title:'Welche Aussage zu f(x) = x⁴ + x³ ist richtig?',choices:['Die Funktion ist y-achsensymmetrisch.','Die Funktion ist punktsymmetrisch.','Die Funktion hat keine der beiden Symmetrien.','Der Graph ist zur x-Achse symmetrisch.'],correct:2,explain:'Die Funktion enthält gerade und ungerade Potenzen. Sie ist daher weder gerade noch ungerade.'},
  {id:'m08',format:'choice',topic:'Monotonie',level:1,points:50,title:'Wie verhält sich die Funktion f(x) = x² auf ℝ?',choices:['Überall streng steigend','Überall streng fallend','Bis x = 0 fallend, danach steigend','Bis x = 0 steigend, danach fallend'],correct:2,explain:'Die Parabel fällt bis zum Tiefpunkt bei x = 0 und steigt danach.'},
  {id:'m09',format:'choice',topic:'Monotonie',level:1,points:50,title:'Wie verhält sich f(x) = −x² auf ℝ?',choices:['Bis x = 0 steigend, danach fallend','Bis x = 0 fallend, danach steigend','Überall steigend','Überall fallend'],correct:0,explain:'Die nach unten geöffnete Parabel steigt bis zum Hochpunkt bei x = 0 und fällt danach.'},
  {id:'m10',format:'choice',topic:'Monotonie',level:2,points:75,title:'Welche Aussage trifft auf f(x) = x³ zu?',choices:['Überall streng steigend','Überall streng fallend','Erst fallend, dann steigend','Erst steigend, dann fallend'],correct:0,explain:'Die Funktion x³ ist auf dem gesamten Definitionsbereich streng monoton steigend.'},
  {id:'m11',format:'choice',topic:'Globalverhalten',level:2,points:75,title:'Wie verhält sich f(x) = 2x⁶ − 3x² + 1 für x → +∞ und x → −∞?',choices:['Beide Male gegen +∞','Beide Male gegen −∞','Links −∞, rechts +∞','Links +∞, rechts −∞'],correct:0,explain:'Der höchste Term 2x⁶ bestimmt das Globalverhalten: gerade Potenz mit positivem Vorzeichen, also auf beiden Seiten +∞.'},
  {id:'m12',format:'choice',topic:'Globalverhalten',level:2,points:75,title:'Was gilt für f(x) = −3x⁴ + x² − 8 bei x → ±∞?',choices:['f(x) → +∞ auf beiden Seiten','f(x) → −∞ auf beiden Seiten','Links −∞, rechts +∞','Links +∞, rechts −∞'],correct:1,explain:'Der höchste Term ist −3x⁴. Gerade Potenz mit negativem Leitkoeffizienten: beide Enden gehen nach unten.'},
  {id:'m13',format:'choice',topic:'Globalverhalten',level:2,points:75,title:'Welches Globalverhalten hat f(x) = 5x⁵ − 2x²?',choices:['Links +∞, rechts +∞','Links −∞, rechts −∞','Links −∞, rechts +∞','Links +∞, rechts −∞'],correct:2,explain:'Der höchste Term 5x⁵ hat ungeraden Grad und positives Vorzeichen: links nach unten, rechts nach oben.'},
  {id:'m14',format:'choice',topic:'Grad bestimmen',level:1,points:50,title:'Welchen Grad hat f(x) = −7x⁹?',choices:['7','−7','9','−9'],correct:2,explain:'Der Grad ist der Exponent 9. Das Vorzeichen des Koeffizienten ändert den Grad nicht.'},
  {id:'m15',format:'choice',topic:'Grad bestimmen',level:1,points:50,title:'Welchen Grad hat f(x) = 4x⁶ − 2x³ + 8?',choices:['3','4','6','8'],correct:2,explain:'Der höchste Exponent mit einem Koeffizienten ungleich 0 ist 6.'},
  {id:'m16',format:'choice',topic:'Definitions- & Wertebereich',level:1,points:50,title:'Welchen Definitionsbereich hat jede ganzrationale Funktion?',choices:['Nur positive Zahlen','Alle reellen Zahlen ℝ','Alle reellen Zahlen außer 0','Nur ganze Zahlen'],correct:1,explain:'Polynome enthalten keine Nenner mit x und keine Wurzeln mit variablen Radikanden. Sie sind für alle reellen x definiert.'},
  {id:'m17',format:'choice',topic:'Globalverhalten',level:3,points:100,title:'Bei einer ganzrationalen Funktion ist der höchste Term −4x⁷. Was folgt für das Globalverhalten?',choices:['Links +∞, rechts −∞','Links −∞, rechts +∞','Beide Enden +∞','Beide Enden −∞'],correct:0,explain:'Ungerader Grad und negativer Leitkoeffizient: links geht der Graph nach oben, rechts nach unten.'},
  {id:'m18',format:'choice',topic:'Wertetabellen',level:1,points:50,title:'Eine Funktion ist y-achsensymmetrisch. Es gilt f(−3) = 7. Wie groß ist f(3)?',choices:['−7','3','7','0'],correct:2,explain:'Bei y-Achsensymmetrie gilt f(−x) = f(x). Die Funktionswerte sind gleich.'},
  {id:'m19',format:'choice',topic:'Wertetabellen',level:1,points:50,title:'Eine Funktion ist punktsymmetrisch zum Ursprung. Es gilt f(−2) = 6. Wie groß ist f(2)?',choices:['6','−6','2','−2'],correct:1,explain:'Bei Punktsymmetrie gilt f(−x) = −f(x). Der Funktionswert wechselt also das Vorzeichen.'},
  {id:'c01',format:'input',topic:'Funktionswerte',level:1,points:100,title:'Berechne den Funktionswert.',description:'Gegeben ist f(x) = 2x² − 3. Berechne f(−2).',fields:[{label:'f(−2) =',answer:5}],explain:'Einsetzen: 2 · (−2)² − 3 = 2 · 4 − 3 = 5.'},
  {id:'c02',format:'input',topic:'Funktionswerte',level:1,points:100,title:'Setze den x-Wert in den Funktionsterm ein.',description:'Gegeben ist f(x) = x³ − 2x. Berechne f(−2).',fields:[{label:'f(−2) =',answer:-4}],explain:'Einsetzen: (−2)³ − 2 · (−2) = −8 + 4 = −4.'},
  {id:'c03',format:'input',topic:'Funktionswerte',level:2,points:100,title:'Wie lautet der Funktionswert?',description:'Gegeben ist g(x) = −2x² + 5x. Berechne g(3).',fields:[{label:'g(3) =',answer:-3}],explain:'g(3) = −2 · 3² + 5 · 3 = −18 + 15 = −3.'},
  {id:'c04',format:'input',topic:'Grad bestimmen',level:1,points:100,title:'Bestimme den Grad der Funktion.',description:'f(x) = 7x³ − 4x⁸ + 2x⁵',fields:[{label:'Grad =',answer:8}],explain:'Der höchste vorkommende Exponent ist 8. Die Reihenfolge der Terme ist egal.'},
  {id:'c05',format:'input',topic:'Nullstellen',level:2,points:125,title:'Berechne beide Nullstellen.',description:'Gegeben ist f(x) = x² − 25. Trage die kleinere und die größere Nullstelle ein.',fields:[{label:'Kleinere Nullstelle x₁ =',answer:-5},{label:'Größere Nullstelle x₂ =',answer:5}],explain:'x² − 25 = 0 ⇒ x² = 25. Daher sind die Nullstellen x = −5 und x = 5.'},
  {id:'c06',format:'input',topic:'Nullstellen',level:2,points:125,title:'Bestimme die Nullstellen mithilfe der Produktform.',description:'Gegeben ist f(x) = x · (x − 4). Trage beide Nullstellen ein.',fields:[{label:'Nullstelle x₁ =',answer:0},{label:'Nullstelle x₂ =',answer:4}],explain:'Ein Produkt ist 0, wenn mindestens ein Faktor 0 ist: x = 0 oder x − 4 = 0.'},
  {id:'c07',format:'input',topic:'Schnittpunkte',level:3,points:150,title:'Berechne die x-Koordinaten der Schnittpunkte.',description:'Die Graphen von f(x) = x² und g(x) = 2x + 3 schneiden sich zweimal. Bestimme die beiden x-Werte (kleinerer zuerst).',fields:[{label:'Kleinerer x-Wert =',answer:-1},{label:'Größerer x-Wert =',answer:3}],explain:'Gleichsetzen: x² = 2x + 3 ⇒ x² − 2x − 3 = 0 ⇒ (x − 3)(x + 1) = 0. Also x = −1 und x = 3.'},
  {id:'c08',format:'input',topic:'Schnittpunkte',level:2,points:125,title:'Wo schneiden sich die Funktionen?',description:'f(x) = x² und g(x) = 4. Bestimme die x-Koordinaten der Schnittpunkte.',fields:[{label:'Kleinerer x-Wert =',answer:-2},{label:'Größerer x-Wert =',answer:2}],explain:'x² = 4 ⇒ x = −2 oder x = 2. Die Schnittpunkte sind (−2 | 4) und (2 | 4).'},
  {id:'c09',format:'input',topic:'Funktionswerte',level:2,points:100,title:'Berechne den fehlenden Wert.',description:'Gegeben ist h(x) = −x³ + 2x. Berechne h(−3).',fields:[{label:'h(−3) =',answer:21}],explain:'h(−3) = −(−3)³ + 2 · (−3) = 27 − 6 = 21.'},
  {id:'c10',format:'input',topic:'Schnittpunkte',level:1,points:100,title:'Bestimme den Schnittpunkt mit der y-Achse.',description:'Gegeben ist f(x) = 2x² − 4x + 7. Trage die Koordinaten des Schnittpunkts ein.',fields:[{label:'x-Koordinate =',answer:0},{label:'y-Koordinate =',answer:7}],explain:'Für den Schnittpunkt mit der y-Achse setzt man x = 0. Es gilt f(0) = 7. Der Punkt ist (0 | 7).'},
  {id:'t01',format:'table',topic:'Wertetabellen',level:1,points:150,title:'Vervollständige die Wertetabelle.',description:'Gegeben ist f(x) = x². Berechne die fehlenden Funktionswerte.',table:{x:[-3,-2,-1,0,1,2,3],y:[9,null,1,0,null,4,9]},missing:[1,4],answers:[4,1],explain:'Für f(x) = x² wird jeder x-Wert quadriert. Deshalb ist f(−2) = 4 und f(1) = 1.'},
  {id:'t02',format:'table',topic:'Wertetabellen',level:1,points:150,title:'Nutze die Achsensymmetrie.',description:'Die Funktion ist y-achsensymmetrisch. Ergänze die fehlenden Werte passend zur Tabelle.',table:{x:[-3,-2,-1,0,1,2,3],y:[9,4,1,0,null,null,null]},missing:[4,5,6],answers:[1,4,9],explain:'Bei y-Achsensymmetrie gilt f(−x) = f(x). Die Werte rechts und links der y-Achse sind gleich.'},
  {id:'t03',format:'table',topic:'Wertetabellen',level:2,points:150,title:'Ergänze die Tabelle mithilfe der Punktsymmetrie.',description:'Die Funktion ist punktsymmetrisch zum Ursprung. Ergänze die fehlenden Werte.',table:{x:[-2,-1,0,1,2],y:[-8,-1,0,null,null]},missing:[3,4],answers:[1,8],explain:'Bei Punktsymmetrie gilt f(−x) = −f(x). Daher sind f(1) = 1 und f(2) = 8.'},
  {id:'t04',format:'table',topic:'Wertetabellen',level:2,points:150,title:'Berechne die fehlenden Werte der Tabelle.',description:'Gegeben ist f(x) = 2x − 1. Berechne die fehlenden Funktionswerte.',table:{x:[-2,-1,0,1,2],y:[-5,null,-1,null,3]},missing:[1,3],answers:[-3,1],explain:'Setze x in f(x) = 2x − 1 ein: f(−1) = −3 und f(1) = 1.'},
  {id:'t05',format:'table',topic:'Wertetabellen',level:2,points:150,title:'Ergänze die Wertetabelle der Funktion.',description:'Gegeben ist f(x) = x³. Berechne die fehlenden Werte.',table:{x:[-2,-1,0,1,2],y:[-8,null,0,1,null]},missing:[1,4],answers:[-1,8],explain:'Bei f(x) = x³ wird x hoch 3 genommen: (−1)³ = −1 und 2³ = 8.'},
  {id:'t06',format:'table',topic:'Wertetabellen',level:3,points:150,title:'Erstelle die fehlenden Tabellenwerte.',description:'Gegeben ist f(x) = −x² + 4. Trage die beiden fehlenden Funktionswerte ein.',table:{x:[-2,-1,0,1,2],y:[0,null,4,null,0]},missing:[1,3],answers:[3,3],explain:'f(−1) = −1 + 4 = 3 und f(1) = −1 + 4 = 3.'},
  {id:'g01',format:'graph-choice',topic:'Nullstellen',level:1,points:150,title:'Lies die Nullstellen am Graphen ab.',description:'An welchen Stellen schneidet der Graph die x-Achse?',graph:{fn:'parabola',xmin:-4,xmax:4,ymin:-5,ymax:8,label:'f(x) = x² − 4'},choices:['x = −4 und x = 4','x = −2 und x = 2','x = 0 und x = 4','x = −1 und x = 1'],correct:1,explain:'Die Nullstellen liegen dort, wo der Graph die x-Achse schneidet: bei x = −2 und x = 2.'},
  {id:'g02',format:'graph-input',topic:'Schnittpunkte',level:1,points:150,title:'Lies den Schnittpunkt mit der y-Achse ab.',description:'Bei welchem y-Wert schneidet der Graph die y-Achse? Trage die Koordinaten ein.',graph:{fn:'parabola',xmin:-4,xmax:4,ymin:-5,ymax:8,label:'f(x) = x² − 4'},fields:[{label:'x-Koordinate =',answer:0},{label:'y-Koordinate =',answer:-4}],explain:'Die y-Achse wird bei x = 0 geschnitten. Am Graphen liest du y = −4 ab. Der Schnittpunkt ist (0 | −4).'},
  {id:'g03',format:'graph-choice',topic:'Globalverhalten',level:2,points:150,title:'Bestimme das Globalverhalten am Graphen.',description:'Was gilt für x → +∞?',graph:{fn:'cubic',xmin:-4,xmax:4,ymin:-6,ymax:6,label:'f(x) = 0,5x³ − 2x'},choices:['f(x) → +∞','f(x) → −∞','f(x) → 0','f(x) → 2'],correct:0,explain:'Der Graph steigt rechts immer weiter an. Daher gilt: Für x → +∞ geht f(x) → +∞.'},
  {id:'g04',format:'graph-choice',topic:'Globalverhalten',level:2,points:150,title:'Beschreibe das linke Ende des Graphen.',description:'Was gilt für x → −∞?',graph:{fn:'cubicDown',xmin:-4,xmax:4,ymin:-6,ymax:6,label:'f(x) = −0,5x³ + 2x'},choices:['f(x) → +∞','f(x) → −∞','f(x) → 0','f(x) → 4'],correct:0,explain:'Links steigt der Graph nach oben. Somit gilt für x → −∞: f(x) → +∞.'},
  {id:'g05',format:'graph-choice',topic:'Symmetrie',level:1,points:150,title:'Welche Symmetrie erkennst du am Graphen?',description:'Untersuche die dargestellte Funktion.',graph:{fn:'downParabola',xmin:-4,xmax:4,ymin:-5,ymax:6,label:'f(x) = −x² + 4'},choices:['Achsensymmetrie zur y-Achse','Punktsymmetrie zum Ursprung','Keine Symmetrie','Achsensymmetrie zur x-Achse'],correct:0,explain:'Die linke und rechte Graphenhälfte sind Spiegelbilder an der y-Achse.'},
  {id:'g06',format:'graph-choice',topic:'Monotonie',level:2,points:150,title:'In welchem Intervall steigt der Graph?',description:'Betrachte den Verlauf der Parabel.',graph:{fn:'downParabola',xmin:-4,xmax:4,ymin:-5,ymax:6,label:'f(x) = −x² + 4'},choices:['Für x < 0','Für x > 0','Auf ganz ℝ','Nirgends'],correct:0,explain:'Die Parabel steigt bis zum Hochpunkt bei x = 0 und fällt danach. Sie steigt also für x < 0.'},
  {id:'g07',format:'graph-choice',topic:'Monotonie',level:2,points:150,title:'Wo fällt der dargestellte Graph?',description:'Wähle das passende Intervall.',graph:{fn:'parabola',xmin:-4,xmax:4,ymin:-5,ymax:8,label:'f(x) = x² − 4'},choices:['Für x < 0','Für x > 0','Auf ganz ℝ','Nirgends'],correct:0,explain:'Die nach oben geöffnete Parabel fällt links vom Tiefpunkt x = 0 und steigt rechts davon.'},
  {id:'g08',format:'graph-input',topic:'Funktionswerte',level:1,points:150,title:'Lies einen Funktionswert ab.',description:'Welchen y-Wert besitzt der Graph an der Stelle x = 2?',graph:{fn:'parabola',xmin:-4,xmax:4,ymin:-5,ymax:8,label:'f(x) = x² − 4'},fields:[{label:'f(2) =',answer:0}],explain:'Bei x = 2 liegt der Graph auf der x-Achse. Deshalb ist f(2) = 0.'},
  {id:'g09',format:'graph-choice',topic:'Definitions- & Wertebereich',level:2,points:150,title:'Bestimme den Wertebereich des Graphen.',description:'Welcher Wertebereich gehört zur dargestellten Parabel?',graph:{fn:'parabola',xmin:-4,xmax:4,ymin:-5,ymax:8,label:'f(x) = x² − 4'},choices:['y ≥ −4','y ≤ −4','Alle reellen Zahlen','y ≥ 0'],correct:0,explain:'Der tiefste Punkt des Graphen liegt bei y = −4. Alle größeren y-Werte werden angenommen.'},
  {id:'g10',format:'graph-input',topic:'Nullstellen',level:2,points:150,title:'Lies die drei Nullstellen des Graphen ab.',description:'Trage die Nullstellen von links nach rechts ein.',graph:{fn:'cubic',xmin:-4,xmax:4,ymin:-6,ymax:6,label:'f(x) = 0,5x³ − 2x'},fields:[{label:'Linke Nullstelle =',answer:-2},{label:'Mittlere Nullstelle =',answer:0},{label:'Rechte Nullstelle =',answer:2}],explain:'Der Graph schneidet die x-Achse bei x = −2, x = 0 und x = 2.'},
  {id:'g11',format:'graph-choice',topic:'Symmetrie',level:2,points:150,title:'Welche Symmetrie besitzt der gezeichnete Graph?',description:'Achte auf das Verhalten links und rechts des Ursprungs.',graph:{fn:'cubic',xmin:-4,xmax:4,ymin:-6,ymax:6,label:'f(x) = 0,5x³ − 2x'},choices:['Achsensymmetrie zur y-Achse','Punktsymmetrie zum Ursprung','Keine Symmetrie','Achsensymmetrie zur x-Achse'],correct:1,explain:'Der Graph ist bei einer Drehung um 180° um den Ursprung deckungsgleich mit sich selbst.'},
  {id:'g12',format:'graph-choice',topic:'Globalverhalten',level:2,points:150,title:'Was gilt für das rechte Ende des Graphen?',description:'Lies das Globalverhalten für x → +∞ ab.',graph:{fn:'cubicDown',xmin:-4,xmax:4,ymin:-6,ymax:6,label:'f(x) = −0,5x³ + 2x'},choices:['f(x) → +∞','f(x) → −∞','f(x) → 0','f(x) → 2'],correct:1,explain:'Der Graph fällt rechts unbegrenzt. Für x → +∞ gilt deshalb f(x) → −∞.'},
  {id:'g13',format:'graph-input',topic:'Schnittpunkte',level:2,points:150,title:'Lies die Schnittpunkte mit der x-Achse ab.',description:'Gib beide x-Koordinaten an. Der Graph gehört zu einer verschobenen Parabel.',graph:{fn:'shiftedParabola',xmin:-3,xmax:5,ymin:-5,ymax:7,label:'f(x) = (x − 1)² − 4'},fields:[{label:'Linke Nullstelle =',answer:-1},{label:'Rechte Nullstelle =',answer:3}],explain:'Der Graph schneidet die x-Achse bei x = −1 und x = 3.'},
  {id:'g14',format:'graph-choice',topic:'Monotonie',level:3,points:150,title:'In wie viele Monotonieabschnitte ist der Graph unterteilt?',description:'Achte auf die Wechsel zwischen steigendem und fallendem Verlauf.',graph:{fn:'quartic',xmin:-3.5,xmax:3.5,ymin:-3,ymax:8,label:'f(x) = 0,25x⁴ − x²'},choices:['Zwei Abschnitte','Drei Abschnitte','Vier Abschnitte','Fünf Abschnitte'],correct:2,explain:'Der Graph fällt, steigt, fällt und steigt. Er besitzt drei Extrempunkte und damit vier Monotonieabschnitte.'},
  {id:'x01',format:'choice',topic:'Schnittpunkte',level:1,points:50,title:'Wie berechnet man den Schnittpunkt zweier Funktionsgraphen?',choices:['Die Funktionsterme addieren','Die Funktionsterme gleichsetzen','Beide Funktionsterme ableiten','Immer x = 0 einsetzen'],correct:1,explain:'Am Schnittpunkt haben beide Funktionen denselben y-Wert. Deshalb setzt man f(x) = g(x).'},
  {id:'x02',format:'choice',topic:'Nullstellen',level:1,points:50,title:'Was bedeutet eine Nullstelle geometrisch?',choices:['Schnittpunkt mit der y-Achse','Schnittpunkt mit der x-Achse','Höchster Punkt des Graphen','Tiefster Punkt des Graphen'],correct:1,explain:'An einer Nullstelle gilt f(x) = 0. Der Graph liegt dort auf der x-Achse.'},
  {id:'x03',format:'choice',topic:'Grad bestimmen',level:2,points:75,title:'Welchen Grad hat f(x) = 5x⁴ − 3x⁹ + 2x²?',choices:['2','4','5','9'],correct:3,explain:'Der höchste Exponent ist 9. Deshalb hat das Polynom den Grad 9.'},
  {id:'x04',format:'choice',topic:'Definitions- & Wertebereich',level:2,points:75,title:'Welche Aussage ist für f(x) = 1/x² richtig?',choices:['Definitionsbereich ℝ, Wertebereich y > 0','Definitionsbereich ℝ ohne 0, Wertebereich y > 0','Definitionsbereich x > 0, Wertebereich ℝ','Definitionsbereich ℝ ohne 0, Wertebereich y ≥ 0'],correct:1,explain:'x = 0 ist ausgeschlossen. Der Funktionswert ist immer positiv, erreicht aber nie 0.'},
  {id:'x05',format:'choice',topic:'Globalverhalten',level:3,points:100,title:'Eine ganzrationale Funktion hat den höchsten Term 2x⁸. Welche Aussage ist richtig?',choices:['Beide Enden zeigen nach oben.','Beide Enden zeigen nach unten.','Links nach unten, rechts nach oben.','Links nach oben, rechts nach unten.'],correct:0,explain:'Gerader Grad und positiver Leitkoeffizient bedeuten, dass beide Graphenenden nach oben zeigen.'},
  {id:'x06',format:'choice',topic:'Symmetrie',level:2,points:75,title:'Welche Bedingung gilt für Punktsymmetrie zum Ursprung?',choices:['f(−x) = f(x)','f(−x) = −f(x)','f(x) = 0','f(−x) = 1'],correct:1,explain:'Eine Funktion ist punktsymmetrisch zum Ursprung, wenn f(−x) = −f(x) gilt.'},
  {id:'x07',format:'input',topic:'Funktionswerte',level:1,points:100,title:'Berechne f(2).',description:'Gegeben ist f(x) = 3x² − 2x + 1.',fields:[{label:'f(2) =',answer:9}],explain:'f(2) = 3 · 4 − 4 + 1 = 9.'},
  {id:'x08',format:'input',topic:'Nullstellen',level:2,points:125,title:'Bestimme die Nullstellen.',description:'Gegeben ist f(x) = x² − 9. Trage die kleinere und größere Nullstelle ein.',fields:[{label:'x₁ =',answer:-3},{label:'x₂ =',answer:3}],explain:'x² − 9 = 0 ⇒ x² = 9 ⇒ x = −3 oder x = 3.'},
  {id:'x09',format:'input',topic:'Grad bestimmen',level:2,points:100,title:'Bestimme den Grad des Polynoms.',description:'g(x) = 0,5x⁷ + 8x² − x⁵ + 1',fields:[{label:'Grad =',answer:7}],explain:'Der größte Exponent ist 7. Der Grad ist also 7.'},
  {id:'x10',format:'input',topic:'Schnittpunkte',level:2,points:125,title:'Berechne den Schnittpunkt der Geraden und Parabel.',description:'f(x) = x² und g(x) = 3x. Trage die beiden x-Werte ein.',fields:[{label:'Kleinerer x-Wert =',answer:0},{label:'Größerer x-Wert =',answer:3}],explain:'Gleichsetzen: x² = 3x ⇒ x(x − 3) = 0. Also x = 0 oder x = 3.'},
  {id:'x11',format:'table',topic:'Wertetabellen',level:2,points:150,title:'Vervollständige die Wertetabelle.',description:'Gegeben ist f(x) = −x². Berechne die beiden fehlenden Werte.',table:{x:[-2,-1,0,1,2],y:[-4,null,0,null,-4]},missing:[1,3],answers:[-1,-1],explain:'f(−1) = −(−1)² = −1 und f(1) = −1.'},
  {id:'x12',format:'graph-choice',topic:'Definitions- & Wertebereich',level:3,points:150,title:'Was fällt am dargestellten Graphen auf?',description:'Der Graph gehört zur Funktion f(x) = 4/x². Welche Aussage ist korrekt?',graph:{fn:'inverseSquare',xmin:-4,xmax:4,ymin:-1,ymax:10,label:'f(x) = 4/x²'},choices:['Der Graph schneidet die y-Achse bei 0.','x = 0 gehört zum Definitionsbereich.','Der Graph liegt vollständig oberhalb der x-Achse.','Der Wertebereich enthält negative Zahlen.'],correct:2,explain:'4/x² ist für alle x ≠ 0 positiv. Der Graph liegt oberhalb der x-Achse; x = 0 ist nicht definiert.'},
  {id:'g15',format:'graph-input',topic:'Schnittpunkte',level:3,points:150,title:'Lies die Schnittpunkte der beiden Graphen ab.',description:'Die violette Kurve zeigt f(x) = x², die orange Gerade g(x) = 2x + 3. Trage die x-Koordinaten beider Schnittpunkte ein (kleinerer Wert zuerst).',graph:{fn:'xSquare',secondFn:'line2x3',firstLabel:'f(x) = x²',secondLabel:'g(x) = 2x + 3',xmin:-2,xmax:4,ymin:-2,ymax:12,label:'f(x) = x² und g(x) = 2x + 3'},fields:[{label:'Kleinerer x-Wert =',answer:-1},{label:'Größerer x-Wert =',answer:3}],explain:'Die Graphen schneiden sich bei (−1 | 1) und (3 | 9). Die gesuchten x-Koordinaten sind −1 und 3.'},
  {id:'x13',format:'graph-choice',topic:'Nullstellen',level:2,points:150,title:'Wie viele Nullstellen hat der dargestellte Graph?',description:'Lies die Anzahl der Schnitt- und Berührpunkte mit der x-Achse ab.',graph:{fn:'quartic',xmin:-3.5,xmax:3.5,ymin:-3,ymax:8,label:'f(x) = 0,25x⁴ − x²'},choices:['Keine','Eine','Zwei','Drei'],correct:3,explain:'Der Graph hat drei verschiedene Nullstellen: x = −2, x = 0 und x = 2. Bei x = 0 berührt er die x-Achse.'}
];

// Fix graph-specific multiple choice whose correct answer reflects the exact quartic.
bank.find(q => q.id === 'x13').choices = ['Keine','Eine','Zwei','Drei'];
bank.find(q => q.id === 'x13').correct = 3;

function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildRound() {
  const groups = {
    choice: shuffle(bank.filter(q => q.format === 'choice')),
    input: shuffle(bank.filter(q => q.format === 'input')),
    table: shuffle(bank.filter(q => q.format === 'table')),
    graph: shuffle(bank.filter(q => q.format.startsWith('graph-')))
  };
  const chosen = [
    ...groups.choice.slice(0, 7),
    ...groups.input.slice(0, 7),
    ...groups.table.slice(0, 5),
    ...groups.graph.slice(0, 11)
  ];
  // Bei späteren Erweiterungen der Bank wird die Runde weiterhin auf 30 aufgefüllt.
  const chosenIds = new Set(chosen.map(q => q.id));
  const rest = shuffle(bank.filter(q => !chosenIds.has(q.id)));
  while (chosen.length < TOTAL_QUESTIONS && rest.length) chosen.push(rest.shift());
  return shuffle(chosen.slice(0, TOTAL_QUESTIONS));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function numText(n) {
  return Number.isInteger(n) ? String(n) : String(n).replace('.', ',');
}

function graphSVG(spec) {
  const W = 680, H = 350, pad = {l:52,r:18,t:16,b:42};
  const plotW = W-pad.l-pad.r, plotH=H-pad.t-pad.b;
  const xMap = x => pad.l + (x-spec.xmin)/(spec.xmax-spec.xmin)*plotW;
  const yMap = y => pad.t + (spec.ymax-y)/(spec.ymax-spec.ymin)*plotH;
  const fn = fns[spec.fn];
  if (!fn) return '';
  const stepX = (spec.xmax-spec.xmin)/10;
  const stepY = (spec.ymax-spec.ymin)/8;
  let grid = '';
  for(let x=Math.ceil(spec.xmin/stepX)*stepX; x<=spec.xmax+1e-8; x+=stepX){
    const px=xMap(x); grid += `<line x1="${px}" y1="${pad.t}" x2="${px}" y2="${H-pad.b}" stroke="#dce3eb" stroke-width="1"/>`;
    if(Math.abs(x)<1e-8) continue;
    grid += `<text x="${px}" y="${H-pad.b+17}" text-anchor="middle" font-size="11" fill="#58677b">${Number(x.toFixed(2))}</text>`;
  }
  for(let y=Math.ceil(spec.ymin/stepY)*stepY; y<=spec.ymax+1e-8; y+=stepY){
    const py=yMap(y); grid += `<line x1="${pad.l}" y1="${py}" x2="${W-pad.r}" y2="${py}" stroke="#dce3eb" stroke-width="1"/>`;
    if(Math.abs(y)<1e-8) continue;
    grid += `<text x="${pad.l-10}" y="${py+4}" text-anchor="end" font-size="11" fill="#58677b">${Number(y.toFixed(2))}</text>`;
  }
  const xAxisY = spec.ymin<=0&&spec.ymax>=0 ? yMap(0) : H-pad.b;
  const yAxisX = spec.xmin<=0&&spec.xmax>=0 ? xMap(0) : pad.l;
  const makePath = curveFn => {
    let path='', active=false;
    const count=750;
    for(let i=0;i<=count;i++){
      const x=spec.xmin+(spec.xmax-spec.xmin)*i/count;
      const y=curveFn(x);
      if(!Number.isFinite(y)||y<spec.ymin-3*(spec.ymax-spec.ymin)||y>spec.ymax+3*(spec.ymax-spec.ymin)){active=false;continue;}
      const px=xMap(x), py=yMap(y);
      if(!active){path+=`M ${px.toFixed(2)} ${py.toFixed(2)} `;active=true;}else{path+=`L ${px.toFixed(2)} ${py.toFixed(2)} `;}
    }
    return path;
  };
  let curves=`<path d="${makePath(fn)}" fill="none" stroke="#6554d9" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(spec.secondFn && fns[spec.secondFn]) curves+=`<path d="${makePath(fns[spec.secondFn])}" fill="none" stroke="#e18b42" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  const legend=spec.secondFn?`<span style="color:#6554d9">● ${escapeHTML(spec.firstLabel||'f(x)')}</span> <span style="color:#e18b42">● ${escapeHTML(spec.secondLabel||'g(x)')}</span>`:'';
  return `<div class="graph-frame"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Koordinatensystem mit dem Graphen ${escapeHTML(spec.label)}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="plotClip"><rect x="${pad.l}" y="${pad.t}" width="${plotW}" height="${plotH}"/></clipPath></defs><rect x="0" y="0" width="${W}" height="${H}" rx="7" fill="#f8fafc"/>${grid}<line x1="${pad.l}" y1="${xAxisY}" x2="${W-pad.r}" y2="${xAxisY}" stroke="#45566e" stroke-width="1.8"/><line x1="${yAxisX}" y1="${pad.t}" x2="${yAxisX}" y2="${H-pad.b}" stroke="#45566e" stroke-width="1.8"/><path d="M ${W-pad.r-7} ${xAxisY-4} L ${W-pad.r} ${xAxisY} L ${W-pad.r-7} ${xAxisY+4}" fill="none" stroke="#45566e" stroke-width="1.6"/><path d="M ${yAxisX-4} ${pad.t+7} L ${yAxisX} ${pad.t} L ${yAxisX+4} ${pad.t+7}" fill="none" stroke="#45566e" stroke-width="1.6"/><text x="${W-pad.r-4}" y="${Math.min(H-7,xAxisY+18)}" text-anchor="end" font-size="13" font-weight="600" fill="#35445b">x</text><text x="${Math.min(W-9,yAxisX+10)}" y="${pad.t+10}" font-size="13" font-weight="600" fill="#35445b">y</text><text x="${yAxisX-8}" y="${xAxisY+16}" text-anchor="end" font-size="10" fill="#52627a">0</text><g clip-path="url(#plotClip)">${curves}</g></svg></div><div class="graph-caption">Schematisches Koordinatensystem · ${escapeHTML(spec.label)} ${legend}</div>`;
}

function startGame() {
  score=0; streak=0; currentIndex=0; correctCount=0; topicStats={}; maxStreak=0;
  questions=buildRound(); roundCounter++;
  $('#start-screen').classList.add('hidden');
  $('#result-screen').classList.add('hidden');
  $('#game-screen').classList.remove('hidden');
  $('#round-number').textContent=String(roundCounter).padStart(2,'0');
  renderQuestion();
  window.scrollTo({top:0,behavior:'smooth'});
}

function renderQuestion() {
  answered=false;
  currentQuestion=questions[currentIndex];
  $('#stage-title').textContent=`Aufgabe ${currentIndex+1} von ${TOTAL_QUESTIONS}`;
  $('#progress-label').textContent=`${currentIndex+1} / ${TOTAL_QUESTIONS}`;
  $('#progress-fill').style.width=`${((currentIndex)/TOTAL_QUESTIONS)*100}%`;
  $('#score-value').textContent=score.toLocaleString('de-DE');
  $('#streak-value').textContent=streak;
  $('#topic-pill').textContent=currentQuestion.topic.toUpperCase();
  $('#difficulty-pill').textContent=['','GRUNDLAGEN','FORTGESCHRITTEN','EXPERTEN'][currentQuestion.level];
  $('#points-pill').textContent=`+${currentQuestion.points} P`;
  $('#question-title').textContent=currentQuestion.title;
  $('#question-description').textContent=currentQuestion.description||'';
  const visual=$('#visual-area');
  visual.innerHTML=currentQuestion.graph?graphSVG(currentQuestion.graph):'';
  if(currentQuestion.format==='input'){
    visual.innerHTML=`<div class="formula-box">${escapeHTML(currentQuestion.description.split('Berechne')[0].trim())}</div>`;
  }
  if(currentQuestion.format==='table'){
    const t=currentQuestion.table;
    let html='<div class="table-wrap"><table class="value-table"><tr><th>x</th>';
    t.x.forEach(x=>html+=`<td>${numText(x)}</td>`);
    html+='</tr><tr><th>f(x)</th>';
    t.y.forEach((y,i)=>{
      if(currentQuestion.missing.includes(i)) html+=`<td><input class="answer-input table-input" type="text" inputmode="decimal" aria-label="Fehlender Tabellenwert für x gleich ${t.x[i]}" data-field-index="${currentQuestion.missing.indexOf(i)}" autocomplete="off"></td>`;
      else html+=`<td>${numText(y)}</td>`;
    });
    html+='</tr></table></div>';
    visual.innerHTML=html;
  }
  renderAnswerArea();
  $('#feedback-area').innerHTML='';
  $('#check-button').classList.remove('hidden');
  $('#next-button').classList.add('hidden');
  $('#check-button').disabled=true;
}

function renderAnswerArea() {
  const q=currentQuestion, area=$('#answer-area');
  if(q.choices){
    area.innerHTML='<span class="answer-label">Wähle eine Antwort aus.</span><div class="choice-list">'+q.choices.map((choice,i)=>`<button type="button" class="choice-option" data-choice="${i}"><span class="choice-letter">${String.fromCharCode(65+i)}</span><span>${escapeHTML(choice)}</span></button>`).join('')+'</div>';
    area.querySelectorAll('.choice-option').forEach(button=>button.addEventListener('click',()=>{
      if(answered)return;
      area.querySelectorAll('.choice-option').forEach(b=>b.classList.remove('selected'));
      button.classList.add('selected');
      $('#check-button').disabled=false;
    }));
    return;
  }
  if(q.format==='table'){
    area.innerHTML='<span class="answer-label">Ergänze die fehlenden Werte direkt in der Tabelle.</span>';
    $('#visual-area').querySelectorAll('[data-field-index]').forEach(input=>input.addEventListener('input',updateCheckButton));
    return;
  }
  let fields=[];
  if(q.fields) fields=q.fields;
  if(q.format==='table') fields=q.missing.map((idx,i)=>({label:`f(${numText(q.table.x[idx])}) =`,answer:q.answers[i]}));
  area.innerHTML='<span class="answer-label">Trage deine Lösung ein.</span><div class="input-grid">'+fields.map((field,i)=>`<div class="field-wrap"><label for="answer-${i}">${escapeHTML(field.label)}</label><input id="answer-${i}" class="answer-input ${q.format==='table'?'visually-managed':''}" type="text" inputmode="decimal" autocomplete="off" data-answer-index="${i}" placeholder="Ergebnis …"></div>`).join('')+'</div>';
  area.querySelectorAll('.answer-input').forEach(input=>input.addEventListener('input',updateCheckButton));
}

function getAnswerInputs(){
  if(currentQuestion.format==='table') return [...$('#visual-area').querySelectorAll('[data-field-index]')];
  return [...$('#answer-area').querySelectorAll('[data-answer-index]')];
}

function updateCheckButton(){
  if(answered)return;
  const q=currentQuestion;
  if(q.choices){$('#check-button').disabled=!$('#answer-area .choice-option.selected');return;}
  const inputs=getAnswerInputs();
  $('#check-button').disabled=inputs.length===0||inputs.some(input=>input.value.trim()==='');
}

function parseNumber(value){
  const cleaned=String(value).trim().replace(/\s/g,'').replace(',','.');
  if(!cleaned)return NaN;
  return Number(cleaned);
}
function numberMatches(actual,expected){
  if(!Number.isFinite(actual))return false;
  return Math.abs(actual-expected)<=Math.max(0.01,Math.abs(expected)*0.001);
}

function checkAnswer(){
  if(answered)return;
  const q=currentQuestion;
  let isCorrect=false, supplied=[];
  if(q.choices){
    const selected=$('#answer-area .choice-option.selected');
    if(!selected)return;
    const chosen=Number(selected.dataset.choice);
    isCorrect=chosen===q.correct;
    supplied=[chosen];
  }else{
    const inputs=getAnswerInputs();
    if(inputs.some(input=>input.value.trim()===''))return;
    supplied=inputs.map(input=>parseNumber(input.value));
    const expected=q.format==='table'?q.answers:q.fields.map(f=>f.answer);
    isCorrect=supplied.length===expected.length&&supplied.every((value,i)=>numberMatches(value,expected[i]));
  }
  answered=true;
  topicStats[q.topic]??={correct:0,total:0};
  topicStats[q.topic].total++;
  if(isCorrect){
    correctCount++;
    topicStats[q.topic].correct++;
    score+=q.points;
    streak++;
    if(streak>maxStreak)maxStreak=streak;
    if(streak>0&&streak%3===0)score+=25;
  }else streak=0;
  $('#score-value').textContent=score.toLocaleString('de-DE');
  $('#streak-value').textContent=streak;
  showFeedback(isCorrect,q);
  markAnswer(isCorrect,q);
  $('#check-button').classList.add('hidden');
  $('#next-button').classList.remove('hidden');
  $('#next-button').textContent=currentIndex===TOTAL_QUESTIONS-1?'Ergebnis ansehen →':'Nächste Aufgabe →';
  $('#progress-fill').style.width=`${((currentIndex+1)/TOTAL_QUESTIONS)*100}%`;
  $('#progress-label').textContent=`${currentIndex+1} / ${TOTAL_QUESTIONS}`;
}

function markAnswer(isCorrect,q){
  if(q.choices){
    const selected=$('#answer-area .choice-option.selected');
    $('#answer-area').querySelectorAll('.choice-option').forEach((button,i)=>{
      button.disabled=true;
      if(i===q.correct)button.classList.add('correct');
      else if(button===selected&&!isCorrect)button.classList.add('incorrect');
    });
  }else getAnswerInputs().forEach(input=>{
    input.disabled=true;
    const index=Number(input.dataset.answerIndex??input.dataset.fieldIndex);
    const expected=q.format==='table'?q.answers[index]:q.fields[index].answer;
    if(numberMatches(parseNumber(input.value),expected)) input.style.borderColor='#4acb91';
    else input.style.borderColor='#e77987';
  });
}

function showFeedback(isCorrect,q){
  const correctAnswer=q.choices?q.choices[q.correct]:(q.format==='table'?q.answers:q.fields.map(f=>f.answer));
  let answerText='';
  if(q.choices) answerText=correctAnswer;
  else if(q.format==='table') answerText=correctAnswer.map((n,i)=>`${q.fields?.[i]?.label||`Wert ${i+1}`} ${numText(n)}`).join(' · ');
  else answerText=q.fields.map((f,i)=>`${f.label} ${numText(f.answer)}`).join(' · ');
  const bonus=isCorrect&&streak>0&&streak%3===0?'<br><strong>Serienbonus: +25 Punkte!</strong>':'<br>';
  $('#feedback-area').innerHTML=`<div class="feedback ${isCorrect?'good':'bad'}"><span class="feedback-icon">${isCorrect?'✓':'✕'}</span><div><strong>${isCorrect?`Richtig! +${q.points} Punkte`:'Noch nicht ganz – die richtige Lösung:'}</strong>${isCorrect?'':`<div class="feedback-explanation">${escapeHTML(answerText)}</div>`}<div class="feedback-explanation">${escapeHTML(q.explain)}</div>${isCorrect?bonus:''}</div></div>`;
}

function nextQuestion(){
  if(currentIndex<TOTAL_QUESTIONS-1){currentIndex++;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}
  else finishGame();
}

function finishGame(){
  $('#game-screen').classList.add('hidden');
  $('#result-screen').classList.remove('hidden');
  const previous=Number(localStorage.getItem(HIGH_SCORE_KEY)||0);
  const isNew=score>previous;
  if(isNew)localStorage.setItem(HIGH_SCORE_KEY,String(score));
  updateHighScore();
  const accuracy=Math.round(correctCount/TOTAL_QUESTIONS*100);
  $('#final-score').textContent=score.toLocaleString('de-DE');
  $('#correct-count').textContent=correctCount;
  $('#wrong-count').textContent=TOTAL_QUESTIONS-correctCount;
  $('#accuracy-count').textContent=`${accuracy}%`;
  $('#result-title').textContent=accuracy>=90?'Funktionen-Champion!':accuracy>=75?'Richtig stark!':accuracy>=55?'Gute Leistung!':'Weiter üben – du schaffst das!';
  $('#result-subtitle').textContent=isNew?'Du hast einen neuen persönlichen Highscore aufgestellt!':'Deine Runde ist ausgewertet. Schau, wo du noch üben kannst.';
  $('#result-badge').textContent=accuracy>=93?'FUNKTIONEN-CHAMPION':accuracy>=80?'MATHE-PROFI':accuracy>=65?'FUNKTIONEN-TALENT':accuracy>=45?'AUF GUTEM WEG':'TRAINING MACHT DEN MEISTER';
  const topics=Object.entries(topicStats).sort((a,b)=>(a[1].correct/a[1].total)-(b[1].correct/b[1].total));
  $('#topic-review').innerHTML=topics.map(([topic,stat])=>`<div class="topic-review-item"><span>${escapeHTML(TOPIC_LABELS[topic]||topic)}</span><strong>${stat.correct}/${stat.total} richtig</strong></div>`).join('');
  window.scrollTo({top:0,behavior:'smooth'});
}

function updateHighScore(){
  $('#top-highscore').textContent=Number(localStorage.getItem(HIGH_SCORE_KEY)||0).toLocaleString('de-DE');
}

$('#start-button').addEventListener('click',startGame);
$('#check-button').addEventListener('click',checkAnswer);
$('#next-button').addEventListener('click',nextQuestion);
$('#replay-button').addEventListener('click',startGame);
$('#home-button').addEventListener('click',()=>{
  $('#result-screen').classList.add('hidden');$('#start-screen').classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});
});
$('#quit-button').addEventListener('click',()=>{
  if(confirm('Möchtest du die aktuelle Runde wirklich beenden? Dein bisheriger Punktestand dieser Runde geht verloren.')){
    $('#game-screen').classList.add('hidden');$('#start-screen').classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});
  }
});
const helpDialog=$('#help-dialog');
$('#help-button').addEventListener('click',()=>helpDialog.showModal());
$('.close-dialog').addEventListener('click',()=>helpDialog.close());
helpDialog.addEventListener('click',event=>{if(event.target===helpDialog)helpDialog.close();});

updateHighScore();
