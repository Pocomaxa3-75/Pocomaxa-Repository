(async()=>{
for(const a of document.querySelectorAll('a[href^="#"]'))a.href=location.href.split('#')[0]+a.getAttribute('href');
const updates=fetch('https://ros-collections-admin.kindbench4.chatgpt.site/updates',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(3000)}).then(r=>r.json()).catch(()=>null);
const select=document.getElementById('locale'),valid=s=>['ru','en','es'].includes(s);
let saved;
try{saved=localStorage.getItem('rosLang')}catch{}
const forced=new URLSearchParams(location.search).get('lang');
let lang=valid(forced)?forced:saved;
select.onclick=e=>{
 const choice=e.target.closest('button')?.dataset.lang;
 if(!valid(choice))return;
 try{localStorage.setItem('rosLang',choice)}catch{}
 const url=new URL(location.href);
 url.searchParams.set('lang',choice);
 location.replace(url);
};
if(!valid(lang)){
 try{
 const r=await fetch('https://api.country.is/',{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(1350)});
 const {country:c}=await r.json();
 lang=c==='RU'?'ru':'AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE'.split(' ').includes(c)?'es':'en';
 }catch{lang='en'}
}
function launch(l){
 document.documentElement.lang=l;
 for(const button of select.children)button.setAttribute('aria-pressed',button.dataset.lang===l);
 const script=document.createElement('script');
 script.src=(l==='ru'?'app':'app-'+l)+'.js?v=19.4';
 script.onerror=()=>{if(l!=='ru')launch('ru')};
 document.head.append(script);
}
// Translate only the published stories. Subsequent editor changes take precedence.
const stories={
  "3": {
    "en": "The curve of the Espada recalls a Spanish navaja. Andrew Demko and Lynn Thompson kept its long silhouette and added a plate on the spine that catches the pocket seam as the knife comes out.",
    "es": "La curva de la Espada delata su parentesco con la navaja española. Andrew Demko y Lynn Thompson conservaron su silueta alargada y añadieron una placa en el lomo que se engancha en el borde del bolsillo al sacar la navaja."
  },
  "4": {
    "en": "The Recon 1 came with several blade profiles. The concave sweep of the spine towards the tip sets the Clip Point apart from the angular Tanto and the almost symmetrical Spear Point.",
    "es": "La Recon 1 se fabricó con varios perfiles de hoja. La curva cóncava del lomo hacia la punta distingue la Clip Point de la angulosa Tanto y de la Spear Point, casi simétrica."
  },
  "5": {
    "en": "Andrew Demko borrowed the thick spine, fine point and long straight edge of the Japanese kabutowari for the Frenzy. Milling through alternating layers of black and blue G-10 reveals the blue stripes on the Frenzy II.",
    "es": "Andrew Demko se inspiró en el kabutowari japonés para diseñar la Frenzy, con su lomo grueso, punta fina y largo filo recto. Las franjas azules de la Frenzy II aparecen al fresar las capas alternas de G-10 negro y azul."
  },
  "6": {
    "en": "The Kyoto II looks as though its grip is wrapped like a Japanese sword. The diamond weave is actually molded into the handle. Its curved edge distinguishes it from the angular tanto on the Kyoto I.",
    "es": "El mango del Kyoto II parece encordado como el de una espada japonesa. Los rombos están moldeados en el propio mango. La curva del filo lo distingue del tanto anguloso del Kyoto I."
  },
  "7": {
    "en": "The Ti-Lite Kris brings two traditions together. The slender handle and projecting guard recall an Italian stiletto, while the undulating blade takes its cue from the Malay kris.",
    "es": "La Ti-Lite Kris reúne dos tradiciones. El mango estrecho y la guarda recuerdan al estilete italiano, mientras que la hoja ondulada evoca el kris malayo."
  },
  "8": {
    "en": "Cold Steel drew on the seax, a single-edged knife used by Germanic peoples over a thousand years ago. The telltale feature is the abrupt diagonal drop of the spine towards an almost straight edge.",
    "es": "Cold Steel se inspiró en el seax, un cuchillo de un solo filo que utilizaban los pueblos germánicos hace más de mil años. El lomo cae bruscamente en diagonal hasta encontrarse con un filo casi recto."
  },
  "10": {
    "en": "The Laredo Bowie has a second sharpened edge nearly 4½ inches long along its spine. That long concave clip runs almost halfway down the blade and gives it a surprisingly slender profile.",
    "es": "El Laredo Bowie lleva un segundo filo de casi 11,5 centímetros en el lomo. Ese largo vaciado cóncavo ocupa casi la mitad de la hoja y le da un perfil sorprendentemente fino."
  },
  "11": {
    "en": "The 1917 Frontier Bowie borrows a detail from the saber. The lower guard curves back towards the pommel to form a knuckle bow. A broad fuller along the spine reinforces the resemblance.",
    "es": "El 1917 Frontier Bowie toma un detalle del sable. La parte inferior de la guarda se curva hacia el pomo formando un guardamano. Un ancho acanalado junto al lomo acentúa el parecido."
  },
  "12": {
    "en": "Cold Steel looked to the oversized knives of Hollywood westerns for the Wild West Bowie. The brass of its S-shaped guard reappears in the three screws holding the rosewood scales to the tang.",
    "es": "El Wild West Bowie se inspira en los enormes cuchillos de las películas del Oeste. El latón de la guarda en S se repite en los tres tornillos que sujetan las cachas de palisandro a la espiga."
  },
  "13": {
    "en": "The Mini Crooked River pairs a traditional hunting clip point with an AXIS lock. Two orange accents stand out against the wood on the production model, the ring around the pivot and the spacer along the back.",
    "es": "La Mini Crooked River combina una hoja de caza clip point con un bloqueo AXIS. Sobre la madera del modelo de serie destacan dos detalles naranjas, el aro del pivote y el separador del dorso."
  },
  "14": {
    "en": "Almost the entire edge of the Hidden Canyon Hunter follows a gentle arc. That gives a blade just 2.79 inches long a generous belly. The bright orange Boltaron sheath identifies this version.",
    "es": "Casi todo el filo del Hidden Canyon Hunter describe un arco suave. Así conserva una amplia curva de corte en una hoja de apenas siete centímetros. La funda naranja de Boltaron distingue esta versión."
  },
  "15": {
    "en": "Look along the back of the Para Military 2 to find the Compression Lock. With the blade open, a steel tab sits between the tang and the stop pin. The finger recess spans both blade and handle.",
    "es": "En el dorso de la Para Military 2 se ve el Compression Lock. Al abrir la hoja, una lámina de acero queda entre el talón y el pasador de tope. El hueco para el índice abarca la hoja y el mango."
  },
  "16": {
    "en": "Sal Glesser designed the Police to fit as much blade as possible into a narrow, flat handle. The classic stainless version folds into what looks like a thin strip of metal.",
    "es": "Sal Glesser diseñó la Police para alojar la mayor longitud de hoja posible en un mango estrecho y plano. Cerrada, la versión clásica de acero inoxidable parece una fina tira de metal."
  },
  "17": {
    "en": "Sal Glesser called his take on the American Bowie the Respect. Alongside the traditional concave clip sits Spyderco’s round opening hole. On a fixed blade it serves as the maker’s signature.",
    "es": "Sal Glesser llamó Respect a su interpretación del Bowie estadounidense. Junto al clásico recorte cóncavo del lomo aparece el orificio redondo de Spyderco. En una hoja fija funciona como firma de la marca."
  },
  "18": {
    "en": "Two intermeshing gears are visible at the base of the PowerAccess Assist pliers. They are the heart of SOG’s Compound Leverage system, transmitting force from the handles to the jaws.",
    "es": "En la base de los alicates PowerAccess Assist se ven dos engranajes acoplados. Son el corazón del sistema Compound Leverage de SOG, que transmite la fuerza de los mangos a las mordazas."
  },
  "19": {
    "en": "Kiku Matsuda brought the distinctive facets of his custom blades to the Kiku XR folder. Turn it in the light and the changing reflections reveal how the grind shifts along the blade.",
    "es": "Kiku Matsuda trasladó a la navaja Kiku XR los planos de sus hojas artesanales. Al girarla bajo la luz, los reflejos revelan cómo cambia la geometría del vaciado a lo largo de la hoja."
  },
  "20": {
    "en": "This three-inch Eklipse combines a harpoon-like rise on the spine with Hinderer’s reinforced Spanto tip. The name blends two blade shapes, spear point and tanto.",
    "es": "Esta Eklipse de tres pulgadas combina un resalte de arpón en el lomo con la punta reforzada Spanto de Hinderer. El nombre fusiona dos perfiles de hoja, spear point y tanto."
  },
  "21": {
    "en": "Rick Hinderer explained the difference between the Eklipse and XM-18 with an imaginary line. Trace it back from the open Eklipse’s tip and it runs through the center of your grip, above two sweeping finger grooves.",
    "es": "Rick Hinderer explicaba la diferencia entre la Eklipse y la XM-18 con una línea imaginaria. Desde la punta de la Eklipse abierta pasa por el centro de la palma, por encima de dos profundas curvas para los dedos."
  },
  "22": {
    "en": "The R in BF2R stands for Razor. The spine extends past the pivot like the tang of a straight razor. That projecting lever is the easiest way to tell it from the original BF2.",
    "es": "La R de BF2R viene de Razor. El lomo se prolonga más allá del eje como en una navaja de afeitar. Esa palanca permite distinguirla de la BF2 original."
  },
  "23": {
    "en": "The third generation of the Parrot gained a thumb stud. Daggerr also offered two blade shapes, so the same handle and Parrot 3.0 marking can accompany two quite different silhouettes.",
    "es": "La tercera generación de la Parrot incorporó un perno de apertura. Daggerr también ofreció dos perfiles de hoja, así que un mismo mango y el nombre Parrot 3.0 pueden acompañar a dos siluetas distintas."
  },
  "24": {
    "en": "The Vendetta has the proportions of a dagger, with a long narrow blade and an equally slender handle. Daggerr kept that outline through titanium, carbon fiber, Damascus and numbered editions.",
    "es": "La Vendetta tiene proporciones de daga, con hoja larga y estrecha y un mango igual de esbelto. Daggerr mantuvo esa silueta en versiones de titanio, fibra de carbono, damasco y ediciones numeradas."
  },
  "25": {
    "en": "Introduced in 2024, the Anaconda has a broad reverse tanto blade. The sharp break in the spine contrasts with the gentle curve of the edge. A button beside the pivot controls the lock.",
    "es": "La Anaconda de 2024 lleva una hoja ancha de tanto invertido. El quiebro del lomo contrasta con la suave curva del filo. Junto al pivote se ve el botón del bloqueo."
  },
  "26": {
    "en": "The first Ronin appeared in April 2021. Between that debut and the 2.0, Daggerr released a fully serrated version. The angular Japanese profile ties all three together.",
    "es": "La primera Ronin apareció en abril de 2021. Antes de la versión 2.0, Daggerr lanzó una variante con todo el filo dentado. Las tres comparten el perfil anguloso de inspiración japonesa."
  },
  "27": {
    "en": "The Tesak brings a kitchen cleaver silhouette to the Discover series. Its tall blade ends in an almost vertical face, making it look especially broad beside the short folding handle.",
    "es": "La Tesak lleva la silueta de una cuchilla de cocina a la serie Discover. Su hoja alta termina en un frente casi vertical que acentúa la anchura junto al corto mango plegable."
  },
  "28": {
    "en": "Daggerr took the name Toothpick literally. Its long narrow blade tapers to a fine point and in profile looks almost like an extension of the handle.",
    "es": "Toothpick significa «palillo». Daggerr jugó con esa idea al dibujar una hoja larga y estrecha que se afina hasta la punta y casi prolonga la línea del mango."
  },
  "29": {
    "en": "The Navaja de Combate borrows its outline from traditional Spanish folding knives. Open it and the curve of the spine flows into the handle and its hooked end.",
    "es": "La Navaja de Combate recupera la silueta de la navaja española tradicional. Abierta, la curva del lomo continúa en el arco del mango y su extremo ganchudo."
  },
  "30": {
    "en": "The Alligator’s pattern comes from layers of G-Mascus. Milling at different depths makes those layers trace the contours of the grip. Daggerr chose CPM MagnaCut for the broad blade.",
    "es": "El dibujo de la Alligator nace de las capas de G-Mascus. El fresado a distintas profundidades hace que el dibujo siga el relieve del mango. Daggerr eligió CPM MagnaCut para la hoja ancha."
  },
  "31": {
    "en": "Kizlyar Supreme glosses the Spanish name Bastardo as “scoundrel.” The blade accounts for 21.5 of its 35 centimeters, putting the balance of this camp knife noticeably forward.",
    "es": "Kizlyar Supreme interpreta el nombre Bastardo como «canalla». De sus 35 centímetros, 21,5 corresponden a la hoja, lo que desplaza el equilibrio de este cuchillo de campamento hacia delante."
  },
  "34": {
    "en": "Bradford shares the credit for the Guardian 3. Brad designed it and Nicole named it. The deep index finger recess begins on the blade itself, leaving room for the whole hand on a short grip.",
    "es": "Bradford reparte la autoría del Guardian 3. Brad lo diseñó y Nicole le puso nombre. El hueco del índice empieza en la propia hoja y deja espacio para toda la mano en un mango corto."
  },
  "35": {
    "en": "The GMF1-XL scales up a compact design by Jens Ansø and Jesper Voxnaes. They kept the familiar deep index finger recess and gave the remaining fingers more room.",
    "es": "El GMF1-XL amplía un diseño compacto de Jens Ansø y Jesper Voxnaes. Conserva el profundo hueco del índice y deja más espacio para los demás dedos."
  },
  "36": {
    "en": "Lucas Burnley named the Obake after the shapeshifting spirits of Japanese folklore. A dark coating and acid etching give the blade the appearance of old metal with a pattern emerging through the patina.",
    "es": "Lucas Burnley bautizó el Obake en alusión a los espíritus del folclore japonés que cambian de forma. El revestimiento oscuro y el grabado al ácido dan a la hoja el aspecto de metal antiguo con un dibujo bajo la pátina."
  },
  "37": {
    "en": "The Meskwaki measures nearly 17 cm closed, with almost 14 cm of blade tucked inside. Fox supplies this unusually large folder with its own belt sheath.",
    "es": "La Meskwaki mide unos 17 cm cerrada y guarda casi 14 cm de hoja dentro del mango. Fox incluye una funda de cinturón para esta navaja de dimensiones poco habituales."
  },
  "38": {
    "en": "The Bounty Hunter finish echoes Boba Fett’s battered armor from Star Wars. Pale marks along the edges simulate wear, while the red switch and screws stand out against the green body.",
    "es": "El acabado Bounty Hunter evoca la armadura gastada de Boba Fett en Star Wars. Las marcas claras de los cantos simulan desgaste y el pulsador y los tornillos rojos destacan sobre el cuerpo verde."
  },
  "39": {
    "en": "Microtech introduced the first SOCOM in 1996. The Elite retains the handle that narrows towards the butt. Orange aluminum frames the dark grip inserts and highlights their individual contours.",
    "es": "Microtech presentó la primera SOCOM en 1996. La Elite conserva el mango que se estrecha hacia el extremo. El aluminio naranja enmarca las inserciones oscuras y resalta el contorno de cada una."
  },
  "40": {
    "en": "RAT stands for Randall’s Adventure & Training. Look at the open Model 1 from the side and a distinctive step appears where the blade spine sits below the back of the handle.",
    "es": "RAT son las siglas de Randall’s Adventure & Training. Vista de lado, la Model 1 abierta muestra un escalón característico donde el lomo de la hoja queda por debajo del dorso del mango."
  },
  "41": {
    "en": "Orange G-10 scales identify this Charge Plus even when folded. Two outside blades remain accessible with the pliers closed, a plain S30V blade and a serrated one with a hook on its spine.",
    "es": "Las cachas naranjas de G-10 identifican esta Charge Plus incluso plegada. Con los alicates cerrados siguen accesibles dos hojas, una lisa de S30V y otra dentada con un gancho en el lomo."
  },
  "42": {
    "en": "The handle of the Billy Bones evokes an old nautical chart. Its namesake is the sailor in Treasure Island whose chest yields Jim Hawkins’s map. The long narrow blade has been left plain.",
    "es": "El mango de la Billy Bones recuerda una carta náutica antigua. Lleva el nombre del marinero de La isla del tesoro en cuyo baúl Jim Hawkins encuentra el mapa. La hoja larga y estrecha queda sin decorar."
  },
  "44": {
    "en": "Buck introduced the 110 Folding Hunter in 1964 to give hunters a folding blade that locked open. Brass bolsters, wood scales and a long concave clip still define the classic version.",
    "es": "Buck lanzó la 110 Folding Hunter en 1964 para ofrecer a los cazadores una hoja plegable que quedara bloqueada al abrirse. Las virolas de latón, las cachas de madera y el largo recorte cóncavo distinguen la versión clásica."
  },
  "45": {
    "en": "Richard Rogers designed the CEO to pass for a pen in a shirt pocket. That explains its slender handle and clip. Even the original thumb stud sits in a recess in the scale.",
    "es": "Richard Rogers diseñó la CEO para que pareciera un bolígrafo en el bolsillo de una camisa. De ahí el mango estrecho y el clip. Hasta el perno de apertura del modelo original queda alojado en la cacha."
  },
  "46": {
    "en": "Maxace gave the same elongated Ubume outline several material combinations. On the Timascus version, muted gray lines in the patterned blade give way to vivid blue and violet bands on the handle.",
    "es": "Maxace combinó distintos materiales sobre la misma silueta alargada del Ubume. En la versión de Timascus, las líneas grises de la hoja dan paso a franjas azules y violetas en el mango."
  },
  "47": {
    "en": "Steven Dunnuck gave the compact Loki a Wharncliffe profile. Its straight edge meets the sloping spine near the bottom of the blade. The copper tone comes from a Rose Gold coating over D2 tool steel.",
    "es": "Steven Dunnuck dio al pequeño Loki un perfil Wharncliffe. El filo recto se une al lomo inclinado en la parte baja de la hoja. El tono cobrizo procede del recubrimiento Rose Gold sobre acero D2."
  },
  "48": {
    "en": "This Rexbo plays on a frosted doughnut. Multicolored sprinkles cover the pink scales, paired with a bright blue blade. The rounded handle echoes the sweep of the edge.",
    "es": "Esta Rexbo juega con la imagen de una rosquilla glaseada. Las cachas rosas llevan virutas de colores y la hoja es azul intenso. El contorno redondeado del mango sigue la curva del filo."
  },
  "49": {
    "en": "Rolf Helbig paired a flipper tab with a traditional slip joint on the Foosa. Spring tension holds the blade in place, leaving the handle free of a separate release button.",
    "es": "Rolf Helbig combinó una aleta de apertura con un mecanismo tradicional de muelle en la Foosa. La tensión del muelle mantiene la hoja en posición sin un botón de desbloqueo en el mango."
  },
  "50": {
    "en": "Drop Damascus Feather describes two patterns. Drop point refers to the spine sweeping down towards the tip. Feather describes the lines in the steel branching from a central shaft like the barbs of a feather.",
    "es": "Drop Damascus Feather describe dos dibujos. Drop point alude al lomo que desciende hacia la punta. Feather describe las líneas del acero que se abren desde un eje central como las barbas de una pluma."
  },
  "51": {
    "en": "A traditional Japanese kiridashi concentrates its edge on a short diagonal at the end of a strip of steel. N.C. Custom turned the remaining surface into a miniature Treasure Island illustration that runs right up to the bevel.",
    "es": "El kiridashi japonés concentra el filo en una corta diagonal al final de una tira de acero. N.C. Custom convirtió el resto de la superficie en una ilustración en miniatura de La isla del tesoro que llega hasta el bisel."
  }
};
if(lang==='en'||lang==='es'){
 for(const knife of window.CATALOG.knives){
   const story=stories[knife.id];
   if(story)knife.note=story[lang];
 }
}
const patch=await updates;
for(const tab of ['airsoft','knives']){
 const list=window.CATALOG[tab];
 for(const item of patch?.[tab]||[]){
 const row=list.find(x=>x.id===item.id);
 if(row)Object.assign(row,item);else if(item.title)list.push(item);
 }
}
launch(lang);
})();