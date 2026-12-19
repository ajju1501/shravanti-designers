/* Sample catalogue. Image names refer to assets/img/<name>.webp and <name>-s.webp */
const TYPES = {
  saree: [
    { id: 'kanchi',    name: ['Kanchi Pattu', 'కంచి పట్టు'],           img: 'kanchi-purple',  note: ['For weddings', 'పెళ్లిళ్లకు'] },
    { id: 'banarasi',  name: ['Banarasi', 'బనారసీ'],                   img: 'banarasi-sea',   note: ['Rich zari weave', 'జరీ నేత'] },
    { id: 'uppada',    name: ['Uppada Jamdani', 'ఉప్పాడ జమ్దానీ'],       img: 'jam-blue',       note: ['Light and soft', 'తేలికగా, మెత్తగా'] },
    { id: 'softsilk',  name: ['Soft Silk', 'సాఫ్ట్ సిల్క్'],              img: 'silk-magenta',   note: ['For functions', 'ఫంక్షన్లకు'] },
    { id: 'cotton',    name: ['Cotton & Handloom', 'కాటన్, చేనేత'],     img: 'cotton-mustard', note: ['For every day', 'రోజూ కట్టుకోవడానికి'] },
    { id: 'printed',   name: ['Printed', 'ప్రింటెడ్'],                   img: 'print-kalam',    note: ['Easy to wash', 'సులభంగా ఉతకవచ్చు'] },
    { id: 'party',     name: ['Party Wear', 'పార్టీ వేర్'],               img: 'party-ivory',    note: ['Embroidered', 'ఎంబ్రాయిడరీ'] }
  ],
  blouse: [
    { id: 'maggam',    name: ['Maggam Work', 'మగ్గం వర్క్'],            img: 'bl-temple',  note: ['Hand work', 'చేతి పని'] },
    { id: 'embroidery',name: ['Embroidered', 'ఎంబ్రాయిడరీ'],            img: 'bl-sequin',  note: ['Party look', 'పార్టీ లుక్'] },
    { id: 'sleeve',    name: ['High Neck & Puff', 'హై నెక్, పఫ్ స్లీవ్'], img: 'bl-puff',    note: ['New styles', 'కొత్త స్టైల్స్'] },
    { id: 'back',      name: ['Back Neck Designs', 'బ్యాక్ నెక్ డిజైన్లు'], img: 'bl-violet', note: ['Tie and cut work', 'డోరీ, కట్ వర్క్'] }
  ],
  dress: [
    { id: 'halfsaree', name: ['Half Saree', 'లంగా ఓణీ'],               img: 'half-navy',  note: ['Langa voni', 'హాఫ్ శారీ'] },
    { id: 'lehenga',   name: ['Lehenga', 'లెహంగా'],                    img: 'leh-orange', note: ['For weddings', 'పెళ్లిళ్లకు'] },
    { id: 'kurta',     name: ['Kurta', 'కుర్తా'],                       img: 'kur-red',    note: ['For every day', 'రోజువారీకి'] },
    { id: 'pajama',    name: ['Kurta Pajama Set', 'కుర్తా పైజామా సెట్'],  img: 'paj-navy',   note: ['Soft and easy', 'మెత్తగా, సౌకర్యంగా'] },
    { id: 'anarkali',  name: ['Anarkali & Chudidar', 'అనార్కలి, చుడీదార్'], img: 'ana-blue', note: ['With dupatta', 'దుపట్టాతో'] }
  ]
};

/* The three shop sections: web address, letter used for product numbers, and names */
const KINDS = {
  saree:  { url: 'sarees',  code: 'S', one: 'Saree',  many: ['Sarees', 'చీరలు'],    ask: ['Which saree do you want?', 'ఏ చీర కావాలి?'],   all: ['See all sarees', 'అన్ని చీరలు చూడండి'],      types: ['All saree types', 'అన్ని చీర రకాలు'],    allOf: ['All sarees', 'అన్ని చీరలు'] },
  blouse: { url: 'blouses', code: 'B', one: 'Blouse', many: ['Blouses', 'బ్లౌజులు'], ask: ['Which blouse do you want?', 'ఏ బ్లౌజ్ కావాలి?'], all: ['See all blouses', 'అన్ని బ్లౌజులు చూడండి'],  types: ['All blouse types', 'అన్ని బ్లౌజ్ రకాలు'], allOf: ['All blouses', 'అన్ని బ్లౌజులు'] },
  dress:  { url: 'dresses', code: 'D', one: 'Dress',  many: ['Dresses', 'డ్రెస్సులు'], ask: ['Which dress do you want?', 'ఏ డ్రెస్ కావాలి?'],   all: ['See all dresses', 'అన్ని డ్రెస్సులు చూడండి'], types: ['All dress types', 'అన్ని డ్రెస్ రకాలు'],  allOf: ['All dresses', 'అన్ని డ్రెస్సులు'] }
};

const COLOURS = {
  red: ['Red', 'ఎరుపు', '#B3122B'], pink: ['Pink', 'గులాబీ', '#D6337C'], orange: ['Orange', 'నారింజ', '#E06A1B'],
  yellow: ['Yellow', 'పసుపు', '#D9A514'], green: ['Green', 'ఆకుపచ్చ', '#1F6B4A'], blue: ['Blue', 'నీలం', '#2A4C9B'],
  purple: ['Purple', 'ఊదా', '#6B2E8A'], cream: ['Cream', 'క్రీమ్', '#EBDDBF'], black: ['Black', 'నలుపు', '#25212A'],
  brown: ['Brown', 'గోధుమ', '#6E3A33'], multi: ['Multicolour', 'రంగురంగుల', 'conic-gradient(#D6337C,#E06A1B,#D9A514,#1F6B4A,#2A4C9B,#D6337C)']
};

const SEED_PRODUCTS = (() => {
  // id, type, English, Telugu, price, old price, stock, colour, images, fabric, new?
  const s = [
    ['S101','kanchi','Purple Kanchi Pattu with Gold Zari','బంగారు జరీ ఊదా కంచి పట్టు',14500,0,3,'purple',['kanchi-purple'],'Pure silk',1],
    ['S102','kanchi','Red Butta Pattu with Silver Border','వెండి అంచు ఎరుపు బుట్టా పట్టు',12800,14200,5,'red',['kanchi-red'],'Pure silk',1],
    ['S103','kanchi','Cream Gold Bridal Pattu','క్రీమ్ గోల్డ్ పెళ్లి పట్టు',18500,0,2,'cream',['kanchi-cream'],'Pure silk',0],
    ['S104','kanchi','Rust Checks Pattu with Maroon Pallu','మెరూన్ పల్లు రస్ట్ గళ్ల పట్టు',11200,0,4,'orange',['kanchi-rust','bl-navy'],'Pure silk',0],
    ['S105','kanchi','Ivory Pattu with Pink Temple Border','గులాబీ టెంపుల్ అంచు ఐవరీ పట్టు',15900,17500,1,'cream',['kanchi-ivory','bl-magenta'],'Pure silk',0],
    ['S106','kanchi','Mustard Pattu with Purple Border','ఊదా అంచు ఆవపువ్వు రంగు పట్టు',9800,0,6,'yellow',['kanchi-mustard'],'Silk blend',0],
    ['S201','banarasi','Sea Green Banarasi Tissue','సీ గ్రీన్ బనారసీ టిష్యూ',8900,0,4,'green',['banarasi-sea'],'Tissue silk',1],
    ['S202','banarasi','Antique Gold Banarasi','యాంటిక్ గోల్డ్ బనారసీ',7600,8400,3,'cream',['banarasi-gold'],'Banarasi silk',0],
    ['S203','banarasi','Peach Banarasi with Red Border','ఎరుపు అంచు పీచ్ బనారసీ',9400,0,5,'orange',['banarasi-peach'],'Banarasi silk',0],
    ['S204','banarasi','Blush Banarasi with Green Border','ఆకుపచ్చ అంచు లేత గులాబీ బనారసీ',10500,0,0,'cream',['banarasi-mint'],'Banarasi silk',0],
    ['S301','uppada','Royal Blue Uppada with Silver Butta','వెండి బుట్టా రాయల్ బ్లూ ఉప్పాడ',6900,7800,4,'blue',['jam-blue','jam-blue-2'],'Silk cotton',1],
    ['S302','uppada','Wine Uppada with Gold Border','బంగారు అంచు వైన్ ఉప్పాడ',5800,0,7,'brown',['jam-wine'],'Silk cotton',0],
    ['S303','uppada','Sky Grey Butta Jamdani','స్కై గ్రే బుట్టా జమ్దానీ',5400,0,3,'blue',['jam-grey'],'Silk cotton',0],
    ['S304','uppada','Aubergine Jamdani','వంకాయ రంగు జమ్దానీ',6200,0,2,'purple',['jam-aubergine'],'Silk cotton',0],
    ['S305','uppada','Black Jamdani with Silver Pallu','వెండి పల్లు నలుపు జమ్దానీ',5900,6500,5,'black',['jam-black'],'Silk cotton',0],
    ['S306','uppada','Sunset Red and Yellow Jamdani','ఎరుపు పసుపు సన్‌సెట్ జమ్దానీ',4800,0,8,'multi',['jam-sunset','jam-sunset-2'],'Silk cotton',0],
    ['S307','uppada','Violet Leaf Jamdani','వయొలెట్ ఆకు జమ్దానీ',4600,0,6,'purple',['jam-purple'],'Cotton',0],
    ['S401','softsilk','Magenta Soft Silk with Black Border','నలుపు అంచు మెజెంటా సాఫ్ట్ సిల్క్',3450,3900,9,'pink',['silk-magenta'],'Soft silk',1],
    ['S402','softsilk','Silver Green Tissue Silk','సిల్వర్ గ్రీన్ టిష్యూ సిల్క్',3800,0,4,'green',['silk-silver','silk-silver-2'],'Tissue silk',0],
    ['S403','softsilk','Baby Pink Soft Silk','బేబీ పింక్ సాఫ్ట్ సిల్క్',2950,0,6,'pink',['silk-rose'],'Soft silk',0],
    ['S404','softsilk','Peacock Blue Silk','నెమలి నీలం సిల్క్',4200,0,3,'blue',['silk-peacock'],'Soft silk',0],
    ['S405','softsilk','Coral Dots Silk with Gold Border','బంగారు అంచు కోరల్ చుక్కల సిల్క్',4650,5200,5,'red',['silk-coral','silk-coral-2'],'Soft silk',0],
    ['S501','cotton','Mustard Handloom Cotton','ఆవపువ్వు రంగు చేనేత కాటన్',1250,0,14,'yellow',['cotton-mustard'],'Pure cotton',1],
    ['S502','cotton','White Block Print Cotton','తెలుపు బ్లాక్ ప్రింట్ కాటన్',1150,1350,10,'cream',['cotton-block','cotton-block-2'],'Pure cotton',0],
    ['S503','cotton','Blue Checks Handloom','నీలం గళ్ల చేనేత',1650,0,7,'blue',['cotton-check'],'Pure cotton',0],
    ['S504','cotton','Bottle Green Dots Cotton','బాటిల్ గ్రీన్ చుక్కల కాటన్',1350,0,9,'green',['cotton-green'],'Pure cotton',0],
    ['S505','cotton','Lemon Yellow Cotton Silk','నిమ్మ పసుపు కాటన్ సిల్క్',1850,0,2,'yellow',['cotton-lemon','cotton-lemon-2'],'Cotton silk',0],
    ['S506','cotton','Cream Cotton with Black Border','నలుపు అంచు క్రీమ్ కాటన్',1450,0,8,'cream',['cotton-white'],'Pure cotton',0],
    ['S601','printed','Kalamkari Style Print Saree','కలంకారీ స్టైల్ ప్రింట్ చీర',1399,1699,12,'multi',['print-kalam','print-kalam-2'],'Crepe',1],
    ['S602','printed','Blue Floral Chiffon','నీలం పూల షిఫాన్',999,0,15,'blue',['print-blue'],'Chiffon',0],
    ['S603','printed','Pink Yellow Tie Dye Georgette','గులాబీ పసుపు టై డై జార్జెట్',1199,0,11,'multi',['print-tie'],'Georgette',0],
    ['S604','printed','Red Rose Print Chiffon','ఎర్ర గులాబీల షిఫాన్',899,1099,3,'red',['print-rose'],'Chiffon',0],
    ['S701','party','Ivory Embroidered Saree','ఐవరీ ఎంబ్రాయిడరీ చీర',8200,0,3,'cream',['party-ivory','party-ivory-2'],'Net and silk',1],
    ['S702','party','Emerald Green Party Saree','ఎమరాల్డ్ గ్రీన్ పార్టీ చీర',6400,7200,4,'green',['party-green'],'Georgette',0],
    ['S703','party','Deep Red Lace Border Saree','లేస్ అంచు ముదురు ఎరుపు చీర',5600,0,5,'red',['party-red'],'Georgette',0],
    ['S704','party','Peach Ruffle Saree','పీచ్ రఫుల్ చీర',4900,0,2,'cream',['party-peach','bl-drape'],'Chiffon',0],
    ['S705','party','Orange Embroidered Border Saree','ఎంబ్రాయిడరీ అంచు నారింజ చీర',3900,0,6,'orange',['party-orange'],'Georgette',0]
  ];
  const b = [
    ['B101','maggam','Pink Maggam Work Blouse','గులాబీ మగ్గం వర్క్ బ్లౌజ్',2800,0,4,'pink',['bl-pink'],'Raw silk',1],
    ['B102','maggam','Temple Work Bridal Sleeve Blouse','టెంపుల్ వర్క్ పెళ్లి బ్లౌజ్',4500,5200,2,'pink',['bl-temple'],'Raw silk',1],
    ['B103','maggam','Gold Beads Bridal Blouse','బంగారు పూసల పెళ్లి బ్లౌజ్',5200,0,3,'orange',['bl-gold'],'Raw silk',0],
    ['B104','maggam','Navy Blouse with Zari Sleeve','జరీ స్లీవ్ నేవీ బ్లౌజ్',2200,0,5,'blue',['bl-navy'],'Silk',0],
    ['B201','embroidery','Maroon Thread Work Blouse','మెరూన్ థ్రెడ్ వర్క్ బ్లౌజ్',2600,0,4,'red',['bl-maroon'],'Raw silk',1],
    ['B202','embroidery','Rose Sequin Blouse','రోజ్ సీక్విన్ బ్లౌజ్',3100,3600,3,'pink',['bl-sequin'],'Net',0],
    ['B203','embroidery','Silver Grey Full Sleeve Blouse','సిల్వర్ గ్రే ఫుల్ స్లీవ్ బ్లౌజ్',2900,0,0,'black',['bl-grey'],'Georgette',0],
    ['B204','embroidery','Forest Green Sleeveless Blouse','ముదురు ఆకుపచ్చ స్లీవ్‌లెస్ బ్లౌజ్',2400,0,6,'green',['bl-forest'],'Silk',0],
    ['B301','sleeve','Black High Neck Blouse','నలుపు హై నెక్ బ్లౌజ్',1200,0,9,'black',['bl-black'],'Silk cotton',0],
    ['B302','sleeve','Magenta Puff Sleeve Blouse','మెజెంటా పఫ్ స్లీవ్ బ్లౌజ్',1450,1700,7,'pink',['bl-puff'],'Silk',1],
    ['B303','sleeve','Pink Elbow Sleeve Blouse','గులాబీ ఎల్బో స్లీవ్ బ్లౌజ్',1650,0,5,'pink',['bl-magenta'],'Silk',0],
    ['B401','back','Red Square Back with Tie','డోరీ ఎరుపు స్క్వేర్ బ్యాక్ బ్లౌజ్',1850,0,4,'red',['bl-tie'],'Silk',0],
    ['B402','back','Peach Open Back Lace Blouse','పీచ్ ఓపెన్ బ్యాక్ లేస్ బ్లౌజ్',2300,0,3,'cream',['bl-drape'],'Net',0],
    ['B403','back','Violet Pot Neck Blouse','వయొలెట్ పాట్ నెక్ బ్లౌజ్',1550,0,8,'purple',['bl-violet'],'Silk',0]
  ];
  const d = [
    ['D101','halfsaree','Navy Pattu Langa with Red Voni','ఎరుపు ఓణీ నేవీ పట్టు లంగా',6800,7600,4,'blue',['half-navy'],'Silk blend',1],
    ['D102','halfsaree','Black Print Langa with Red Voni','ఎరుపు ఓణీ నలుపు ప్రింట్ లంగా',3200,0,5,'black',['half-black'],'Cotton silk',0],
    ['D103','halfsaree','Teal Langa with Purple Voni','ఊదా ఓణీ టీల్ లంగా',4900,0,3,'green',['half-teal'],'Soft silk',1],
    ['D104','halfsaree','Maroon Checks Langa with Green Voni','ఆకుపచ్చ ఓణీ మెరూన్ గళ్ల లంగా',4400,0,6,'red',['half-maroon'],'Cotton silk',0],
    ['D105','halfsaree','Pink Langa with Green Voni','ఆకుపచ్చ ఓణీ గులాబీ లంగా',3900,4500,4,'pink',['half-pink'],'Soft silk',0],
    ['D201','lehenga','Orange Zari Work Lehenga','జరీ వర్క్ నారింజ లెహంగా',16500,0,2,'orange',['leh-orange'],'Raw silk',1],
    ['D202','lehenga','Rose Sequin Lehenga','రోజ్ సీక్విన్ లెహంగా',14800,16500,3,'pink',['leh-rose'],'Net',0],
    ['D203','lehenga','Pink Bridal Lehenga with Green Blouse','ఆకుపచ్చ బ్లౌజ్ గులాబీ పెళ్లి లెహంగా',21500,0,1,'pink',['leh-bridal'],'Net and silk',0],
    ['D204','lehenga','Deep Red Flared Lehenga','ముదురు ఎరుపు ఘేరా లెహంగా',8900,0,4,'red',['leh-red'],'Georgette',0],
    ['D205','lehenga','Maroon Velvet Bridal Lehenga','మెరూన్ వెల్వెట్ పెళ్లి లెహంగా',24500,0,2,'red',['leh-velvet','leh-velvet-2'],'Velvet',0],
    ['D206','lehenga','Mustard Lehenga with Peach Dupatta','పీచ్ దుపట్టా ఆవపువ్వు రంగు లెహంగా',5600,6400,6,'yellow',['leh-mustard'],'Georgette',0],
    ['D207','lehenga','Lavender Embroidered Lehenga','లావెండర్ ఎంబ్రాయిడరీ లెహంగా',9800,0,0,'purple',['leh-lavender'],'Net',0],
    ['D301','kurta','Wine Thread Work Kurta','వైన్ థ్రెడ్ వర్క్ కుర్తా',1350,0,9,'purple',['kur-wine','kur-wine-2'],'Georgette',1],
    ['D302','kurta','Red Kurta with Floral Dupatta','పూల దుపట్టా ఎరుపు కుర్తా',1599,1899,12,'red',['kur-red','kur-red-2'],'Silk cotton',0],
    ['D303','kurta','Magenta Paisley Print Kurta','మామిడి పిందెల మెజెంటా కుర్తా',1150,0,8,'pink',['kur-paisley'],'Pure cotton',0],
    ['D401','pajama','Navy Kalamkari Print Set','నేవీ కలంకారీ ప్రింట్ సెట్',1450,0,10,'blue',['paj-navy'],'Pure cotton',1],
    ['D402','pajama','Ikat Print Kurta Pajama','ఇక్కత్ ప్రింట్ కుర్తా పైజామా',1650,1950,7,'multi',['paj-ikat','paj-ikat-2'],'Pure cotton',0],
    ['D403','pajama','Maroon Border Print Set','మెరూన్ బోర్డర్ ప్రింట్ సెట్',1550,0,3,'red',['paj-maroon'],'Silk cotton',0],
    ['D501','anarkali','Ivory Anarkali with Dupatta','దుపట్టాతో ఐవరీ అనార్కలి',4200,0,4,'cream',['ana-ivory','ana-ivory-2'],'Georgette',0],
    ['D502','anarkali','Royal Blue Silk Chudidar','రాయల్ బ్లూ సిల్క్ చుడీదార్',2800,3200,6,'blue',['ana-blue'],'Soft silk',1],
    ['D503','anarkali','Rani Pink Chudidar Set','రాణి పింక్ చుడీదార్ సెట్',2400,0,5,'pink',['ana-pink'],'Silk cotton',0],
    ['D504','anarkali','Black and Gold Long Anarkali','నలుపు బంగారు లాంగ్ అనార్కలి',3600,0,3,'black',['ana-black'],'Silk blend',0]
  ];
  const mk = kind => r => ({ id:r[0], kind, type:r[1], name:r[2], te:r[3], price:r[4], mrp:r[5], stock:r[6], colour:r[7], imgs:r[8], fabric:r[9], isNew:!!r[10], hidden:false });
  return [...s.map(mk('saree')), ...b.map(mk('blouse')), ...d.map(mk('dress'))];
})();

const FABRIC_TE = { 'Pure silk':'ప్యూర్ సిల్క్','Silk blend':'సిల్క్ బ్లెండ్','Tissue silk':'టిష్యూ సిల్క్','Banarasi silk':'బనారసీ సిల్క్','Silk cotton':'సిల్క్ కాటన్','Cotton':'కాటన్','Soft silk':'సాఫ్ట్ సిల్క్','Pure cotton':'ప్యూర్ కాటన్','Cotton silk':'కాటన్ సిల్క్','Crepe':'క్రేప్','Chiffon':'షిఫాన్','Georgette':'జార్జెట్','Net and silk':'నెట్, సిల్క్','Raw silk':'రా సిల్క్','Silk':'సిల్క్','Net':'నెట్','Velvet':'వెల్వెట్' };

/* Sample reviews. Replace with real customer reviews before launch. */
const SEED_REVIEWS = [
  { id:'R1', name:'Lakshmi Prasanna', place:['Siddipet','సిద్దిపేట'], stars:5, product:'S101', ok:true, text:['The pattu saree looked just like the photo. My whole family asked where I bought it.','చీర ఫోటోలో ఉన్నట్టే ఉంది. ఇంట్లో అందరూ ఎక్కడ కొన్నావని అడిగారు.'] },
  { id:'R2', name:'Sujatha', place:['Karimnagar','కరీంనగర్'], stars:5, product:'B101', ok:true, text:['Maggam work is very neat and the fitting is perfect. Got it two days before the wedding.','మగ్గం వర్క్ చాలా నీట్‌గా ఉంది, ఫిటింగ్ పర్ఫెక్ట్. పెళ్లికి రెండు రోజుల ముందే ఇచ్చారు.'] },
  { id:'R3', name:'Anitha Reddy', place:['Warangal','వరంగల్'], stars:4, product:'S501', ok:true, text:['Soft cotton, good for daily wear. Colour did not fade after washing.','మెత్తని కాటన్, రోజూ కట్టుకోవడానికి బాగుంది. ఉతికినా రంగు పోలేదు.'] },
  { id:'R4', name:'Padma', place:['Nalgonda','నల్గొండ'], stars:5, product:'S405', ok:true, text:['I ordered on WhatsApp with my daughter. Paid cash when it reached home.','మా అమ్మాయితో కలిసి వాట్సాప్‌లో ఆర్డర్ చేశాను. ఇంటికి వచ్చాక డబ్బు ఇచ్చాను.'] },
  { id:'R5', name:'Swapna', place:['Hyderabad','హైదరాబాద్'], stars:5, product:'B403', ok:true, text:['I showed a photo of the back neck I wanted and they stitched exactly that.','నాకు కావాల్సిన బ్యాక్ నెక్ ఫోటో చూపించాను, అచ్చం అలాగే కుట్టారు.'] },
  { id:'R6', name:'Rajeshwari', place:['Khammam','ఖమ్మం'], stars:4, product:'S601', ok:true, text:['Nice print and light to carry. Good for travel and small functions.','ప్రింట్ బాగుంది, తేలికగా ఉంది. ప్రయాణాలకు, చిన్న ఫంక్షన్లకు బాగుంటుంది.'] }
];

/* Sample courses. The shop owner changes these in the admin page. */
const SEED_COURSES = [
  { id: 'K1', name: 'Basic stitching', te: 'బేసిక్ కుట్టు', weeks: 3, fee: 2500, seats: 8, note: 'Using the machine, taking measurements, straight seams, hooks and a simple blouse.', noteTe: 'మిషన్ వాడటం, కొలతలు తీసుకోవడం, నేరు కుట్లు, హుక్స్, సాధారణ బ్లౌజ్.' },
  { id: 'K2', name: 'Blouse and dress cutting', te: 'బ్లౌజ్, డ్రెస్ కటింగ్', weeks: 5, fee: 4500, seats: 6, note: 'Neck and sleeve designs, lining, piping, half sarees and kurtas.', noteTe: 'నెక్, స్లీవ్ డిజైన్లు, లైనింగ్, పైపింగ్, లంగా ఓణీలు, కుర్తాలు.' },
  { id: 'K3', name: 'Maggam and bridal work', te: 'మగ్గం, పెళ్లి వర్క్', weeks: 4, fee: 5500, seats: 2, note: 'Hand embroidery, bridal blouses, and how to price your work and take orders.', noteTe: 'చేతి ఎంబ్రాయిడరీ, పెళ్లి బ్లౌజులు, ధర నిర్ణయించడం, ఆర్డర్లు తీసుకోవడం.' }
];
