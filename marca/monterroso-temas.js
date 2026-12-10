/* ═══════════════════════════════════════════════════════════════════
   MONTERROSO-TEMAS.JS — temas de color del Ecosistema MONTERROSO
   Se carga después de monterroso-tokens.css.

   - Tema por defecto de la firma: Vino Monterroso (claro u oscuro).
   - Se conservan todos los temas que ya existían en los paneles S
     (decisión de Antonio, 2026-10-27).
   - Cada color tiene versión clara y oscura (pedido de Antonio, 2026-10-30):
     los claros y oscuros del mismo tono van en pareja (Marfil · Dorado,
     Pastel · Rosa…); la que no venía hecha se calcula del mismo color principal y acento,
     con letra que pasa el contraste AA. El modo se elige aparte:
     Claro · Oscuro · Automático (sigue al equipo).
   - Los nombres de las variables son los MISMOS que usan los paneles S
     (--primary, --bg, --card, --text, …) para poder adoptarlos sin
     reescribir su CSS.
   - Uso:  MonterrosoTema.aplicar('teal', 'claro'|'oscuro'|'auto')  ·  MonterrosoTema.alternarModo()
           MonterrosoTema.version('teal', 'claro') da los colores de esa versión.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  const TEMAS = {
    "vinoClaro": {"nombre":"Vino Monterroso · Claro","primary":"#7a2e3b","primaryDark":"#5c2130","primaryDeeper":"#3e121c","accent":"#a07a3f","bg":"#f7f2ea","bg2":"#fffdf9","bg3":"#efe7da","card":"#fffdf9","border":"#e2d6c4","text":"#2a1a1d","textMuted":"#6b5558","modo":"claro"},
    "vino": {"nombre":"Vino Monterroso · Oscuro","primary":"#7a2e3b","primaryDark":"#5c2130","primaryDeeper":"#3e121c","accent":"#c9a66b","bg":"#170f12","bg2":"#1d1418","bg3":"#26191e","card":"#1d1418","border":"#3d232a","text":"#f4ebe2","textMuted":"#b39a96","modo":"oscuro"},
    "dorado": {"nombre":"Dorado Formal","primary":"#d4a53f","primaryDark":"#b8862f","primaryDeeper":"#8a6524","accent":"#e8c76f","bg":"#111925","bg2":"#1a2433","bg3":"#23303f","card":"#1a2433","border":"#33445a","text":"#f2f4f6","textMuted":"#9aa7b8","modo":"oscuro"},
    "teal": {"nombre":"Teal Océano","primary":"#4f95a8","primaryDark":"#2e6a7a","primaryDeeper":"#1b3c42","accent":"#f5deac","bg":"#14282d","bg2":"#1b3c42","bg3":"#234750","card":"#1b3c42","border":"#2e5760","text":"#f2f6f5","textMuted":"#7fafbc","modo":"oscuro"},
    "olivini": {"nombre":"Olivini Gold","primary":"#c99a3e","primaryDark":"#a97f2f","primaryDeeper":"#3c4a2a","accent":"#b9c17e","bg":"#2b3320","bg2":"#34402a","bg3":"#3d4a30","card":"#34402a","border":"#4a5738","text":"#f1ecd2","textMuted":"#a9a877","modo":"oscuro"},
    "naranja": {"nombre":"Naranja Corp.","primary":"#e0703a","primaryDark":"#c85f2d","primaryDeeper":"#a84f25","accent":"#c9d0b0","bg":"#2f3128","bg2":"#3a3c31","bg3":"#45473b","card":"#3a3c31","border":"#52543f","text":"#eee9da","textMuted":"#a3ad94","modo":"oscuro"},
    "violeta": {"nombre":"Violeta Noche","primary":"#8b6ff0","primaryDark":"#6f52d6","primaryDeeper":"#4a3899","accent":"#c4b5fd","bg":"#141224","bg2":"#1e1a35","bg3":"#282242","card":"#1e1a35","border":"#3a3260","text":"#f1eefb","textMuted":"#a79cd6","modo":"oscuro"},
    "rosa": {"nombre":"Rosa Elegante","primary":"#d8577f","primaryDark":"#b7466a","primaryDeeper":"#7c2f47","accent":"#f0a6bf","bg":"#20131a","bg2":"#2c1a24","bg3":"#38232f","card":"#2c1a24","border":"#4a2c39","text":"#fbeef2","textMuted":"#cf9baf","modo":"oscuro"},
    "azulcielo": {"nombre":"Azul Clásico","primary":"#0ea5e9","primaryDark":"#0284c7","primaryDeeper":"#0369a1","accent":"#38bdf8","bg":"#0f172a","bg2":"#1e293b","bg3":"#273549","card":"#1e293b","border":"#2d3f55","text":"#f1f5f9","textMuted":"#94a3b8","modo":"oscuro"},
    "grafito": {"nombre":"Grafito","primary":"#8a94a6","primaryDark":"#6b7688","primaryDeeper":"#3d4452","accent":"#c3cad6","bg":"#15171c","bg2":"#1d2027","bg3":"#262a33","card":"#1d2027","border":"#343943","text":"#eef0f3","textMuted":"#98a0ad","modo":"oscuro"},
    "esmeralda": {"nombre":"Esmeralda","primary":"#22a878","primaryDark":"#1a8760","primaryDeeper":"#0f5c40","accent":"#7fe0bb","bg":"#0c1c17","bg2":"#12281f","bg3":"#183529","card":"#12281f","border":"#22463a","text":"#eafbf3","textMuted":"#8fc9ab","modo":"oscuro"},
    "medianoche": {"nombre":"Medianoche","primary":"#5b6ee1","primaryDark":"#4557c4","primaryDeeper":"#2b3a94","accent":"#a5b3f5","bg":"#0b0e1c","bg2":"#131728","bg3":"#1b2036","card":"#131728","border":"#2a3050","text":"#eef0fb","textMuted":"#9aa3d1","modo":"oscuro"},
    "cyberpunk": {"nombre":"Cyberpunk","primary":"#f637ec","primaryDark":"#d81fd0","primaryDeeper":"#7a0f74","accent":"#5ef0ff","bg":"#0a0212","bg2":"#150a24","bg3":"#20112f","card":"#150a24","border":"#3a1d55","text":"#f7ecff","textMuted":"#c69ae0","modo":"oscuro"},
    "lava": {"nombre":"Lava","primary":"#ff5722","primaryDark":"#e0451a","primaryDeeper":"#8f2a0f","accent":"#ffb185","bg":"#1a0e0a","bg2":"#251510","bg3":"#301c15","card":"#251510","border":"#4a2a1e","text":"#fff0e8","textMuted":"#d8a68f","modo":"oscuro"},
    "limon": {"nombre":"Limón Neón","primary":"#c6ea3c","primaryDark":"#a8cb26","primaryDeeper":"#5f7014","accent":"#e8f79e","bg":"#12140a","bg2":"#1a1d0f","bg3":"#232714","card":"#1a1d0f","border":"#39401e","text":"#f6f9e6","textMuted":"#b6c187","modo":"oscuro"},
    "aqua": {"nombre":"Aqua Retro","primary":"#26d0ce","primaryDark":"#1aada8","primaryDeeper":"#0f6d6a","accent":"#9df3f1","bg":"#08191a","bg2":"#0f2426","bg3":"#153033","card":"#0f2426","border":"#1f4448","text":"#e9fbfb","textMuted":"#83c2c1","modo":"oscuro"},
    "marfil": {"nombre":"Marfil Oficina","primary":"#8a6d3b","primaryDark":"#725a2f","primaryDeeper":"#4d3c1f","accent":"#b89b5e","bg":"#f7f4ec","bg2":"#ffffff","bg3":"#eee8d8","card":"#ffffff","border":"#ddd3ba","text":"#2c2717","textMuted":"#7a7156","modo":"claro"},
    "plataclaro": {"nombre":"Plata Clara","primary":"#3b5bdb","primaryDark":"#2f4bb8","primaryDeeper":"#1e3280","accent":"#7691f0","bg":"#f2f4f8","bg2":"#ffffff","bg3":"#e6eaf2","card":"#ffffff","border":"#d3d9e6","text":"#1a2233","textMuted":"#5c6780","modo":"claro"},
    "pastel": {"nombre":"Pastel Suave","primary":"#e07a9e","primaryDark":"#c95f85","primaryDeeper":"#9c3f63","accent":"#f5b7cc","bg":"#fdf5f8","bg2":"#ffffff","bg3":"#fbe8ee","card":"#ffffff","border":"#f0d3de","text":"#3a2530","textMuted":"#9a7382","modo":"claro"},
    "menta": {"nombre":"Menta Fresca","primary":"#2fb88a","primaryDark":"#249b73","primaryDeeper":"#166b4d","accent":"#8fe4c4","bg":"#f2fbf7","bg2":"#ffffff","bg3":"#e3f7ec","card":"#ffffff","border":"#c9ecdc","text":"#173327","textMuted":"#5c8f76","modo":"claro"},
    "durazno": {"nombre":"Durazno","primary":"#f0824e","primaryDark":"#d66935","primaryDeeper":"#9c4720","accent":"#f9bd97","bg":"#fef6f1","bg2":"#ffffff","bg3":"#fce8dc","card":"#ffffff","border":"#f2d2bc","text":"#3a271b","textMuted":"#9c7c65","modo":"claro"},
    "lila": {"nombre":"Lila Pastel","primary":"#9b8ad4","primaryDark":"#8171bd","primaryDeeper":"#5c4f96","accent":"#c9bdec","bg":"#f7f5fc","bg2":"#ffffff","bg3":"#ece7f7","card":"#ffffff","border":"#dbd2ef","text":"#2e2740","textMuted":"#8579a3","modo":"claro"},
    "grismate": {"nombre":"Gris Mate","primary":"#8f8f8f","primaryDark":"#767676","primaryDeeper":"#525252","accent":"#c4c4c4","bg":"#f4f4f4","bg2":"#ffffff","bg3":"#e8e8e8","card":"#ffffff","border":"#d6d6d6","text":"#2b2b2b","textMuted":"#7c7c7c","modo":"claro"},
    "cafe": {"nombre":"Café con Leche","primary":"#9c6b3f","primaryDark":"#805531","primaryDeeper":"#5a3b21","accent":"#c9a679","bg":"#fbf6f0","bg2":"#ffffff","bg3":"#f0e6d8","card":"#ffffff","border":"#e0d0ba","text":"#33261a","textMuted":"#8a7360","modo":"claro"},
    "negropuro": {"nombre":"Negro Puro","primary":"#e5e5e5","primaryDark":"#c4c4c4","primaryDeeper":"#8a8a8a","accent":"#ffffff","bg":"#000000","bg2":"#0d0d0d","bg3":"#1a1a1a","card":"#0d0d0d","border":"#2a2a2a","text":"#f5f5f5","textMuted":"#8a8a8a","modo":"oscuro"},
    "carbon": {"nombre":"Carbón","primary":"#a1a1aa","primaryDark":"#71717a","primaryDeeper":"#3f3f46","accent":"#d4d4d8","bg":"#18181b","bg2":"#212124","bg3":"#2a2a2e","card":"#212124","border":"#38383c","text":"#f4f4f5","textMuted":"#9b9ba3","modo":"oscuro"},
    "grisclaro": {"nombre":"Gris Claro","primary":"#525866","primaryDark":"#414753","primaryDeeper":"#2c313a","accent":"#7b8494","bg":"#f0f1f3","bg2":"#ffffff","bg3":"#e4e6ea","card":"#ffffff","border":"#d3d6dc","text":"#1e2126","textMuted":"#6b7280","modo":"claro"},
    "pizarra": {"nombre":"Pizarra","primary":"#64748b","primaryDark":"#52606f","primaryDeeper":"#374151","accent":"#94a3b8","bg":"#0f1115","bg2":"#171a20","bg3":"#1f232b","card":"#171a20","border":"#2d323c","text":"#eef0f3","textMuted":"#94a0b0","modo":"oscuro"},
    "azulmarino": {"nombre":"Azul Marino","primary":"#3b5998","primaryDark":"#2f477b","primaryDeeper":"#1e2f52","accent":"#7a9bd6","bg":"#0c1220","bg2":"#141c30","bg3":"#1c263e","card":"#141c30","border":"#2b3a5a","text":"#eef2fb","textMuted":"#8fa0c4","modo":"oscuro"},
    "azulrey": {"nombre":"Azul Rey","primary":"#2563eb","primaryDark":"#1d4ed8","primaryDeeper":"#1e3a8a","accent":"#93c5fd","bg":"#0a1226","bg2":"#0f1c38","bg3":"#152548","card":"#0f1c38","border":"#233768","text":"#eef3fd","textMuted":"#8ba5db","modo":"oscuro"},
    "azulhielo": {"nombre":"Azul Hielo","primary":"#3b82c4","primaryDark":"#2f68a3","primaryDeeper":"#1f4670","accent":"#a6d4f0","bg":"#f0f6fb","bg2":"#ffffff","bg3":"#e2eef8","card":"#ffffff","border":"#cbe0f2","text":"#152736","textMuted":"#5b7f96","modo":"claro"},
    "petroleo": {"nombre":"Azul Petróleo","primary":"#2a7f8c","primaryDark":"#216570","primaryDeeper":"#154349","accent":"#7fc2cc","bg":"#081b1e","bg2":"#0f292d","bg3":"#16373c","card":"#0f292d","border":"#254d52","text":"#e9f6f7","textMuted":"#7fabb1","modo":"oscuro"},
    "amarillosol": {"nombre":"Amarillo Sol","primary":"#eab308","primaryDark":"#ca8a04","primaryDeeper":"#854d0e","accent":"#fde047","bg":"#1a1608","bg2":"#26200e","bg3":"#332b13","card":"#26200e","border":"#4d4020","text":"#fdf9e8","textMuted":"#c9b878","modo":"oscuro"},
    "mostaza": {"nombre":"Mostaza","primary":"#d4a017","primaryDark":"#b3860f","primaryDeeper":"#7a5a0a","accent":"#f0cd6a","bg":"#1c1608","bg2":"#28200d","bg3":"#352a12","card":"#28200d","border":"#4f3f1c","text":"#faf3e0","textMuted":"#c4ac74","modo":"oscuro"},
    "amarilloclaro": {"nombre":"Amarillo Claro","primary":"#ca9a04","primaryDark":"#a97e03","primaryDeeper":"#785902","accent":"#f5d76e","bg":"#fdfaf0","bg2":"#ffffff","bg3":"#faf3d9","card":"#ffffff","border":"#f0e3ae","text":"#3a2f0d","textMuted":"#96803f","modo":"claro"},
    "chocolate": {"nombre":"Chocolate","primary":"#8b5a2b","primaryDark":"#734923","primaryDeeper":"#4a2f16","accent":"#c99a63","bg":"#170f08","bg2":"#22160d","bg3":"#2e1e12","card":"#22160d","border":"#4a331f","text":"#f5ebdd","textMuted":"#b8987a","modo":"oscuro"},
    "terracota": {"nombre":"Terracota","primary":"#c1622d","primaryDark":"#a34f23","primaryDeeper":"#6b3316","accent":"#e8a374","bg":"#1a0f09","bg2":"#26160d","bg3":"#331e12","card":"#26160d","border":"#4d321e","text":"#f9ece2","textMuted":"#c9a58b","modo":"oscuro"},
    "arena": {"nombre":"Arena","primary":"#a9885c","primaryDark":"#8d7049","primaryDeeper":"#5f4a30","accent":"#d4bd97","bg":"#f7f2e9","bg2":"#ffffff","bg3":"#efe6d3","card":"#ffffff","border":"#ddceb0","text":"#332818","textMuted":"#8a7757","modo":"claro"},
    "bosque": {"nombre":"Verde Bosque","primary":"#3f8f5c","primaryDark":"#2f6f47","primaryDeeper":"#1c3f2a","accent":"#c9b27a","bg":"#0e1712","bg2":"#15211a","bg3":"#1c2b22","card":"#15211a","border":"#2a3d31","text":"#edf3ee","textMuted":"#9db3a4","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "bosqueClaro": {"nombre":"Verde Bosque","primary":"#2f6f47","primaryDark":"#255a3a","primaryDeeper":"#173a26","accent":"#a8873f","bg":"#f4f7f2","bg2":"#ffffff","bg3":"#e6eee6","card":"#ffffff","border":"#cfdccf","text":"#17261c","textMuted":"#5b6f61","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "ingles": {"nombre":"Verde Inglés","primary":"#2f6b52","primaryDark":"#24543f","primaryDeeper":"#123326","accent":"#d4af6a","bg":"#0b1310","bg2":"#121d18","bg3":"#18271f","card":"#121d18","border":"#26392f","text":"#eef3ef","textMuted":"#9fb2a7","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "inglesClaro": {"nombre":"Verde Inglés","primary":"#24543f","primaryDark":"#1c4232","primaryDeeper":"#112a20","accent":"#a5823c","bg":"#f6f5ef","bg2":"#fffdf8","bg3":"#ebe9de","card":"#fffdf8","border":"#d9d6c6","text":"#1b2620","textMuted":"#5d6a62","modo":"claro","estadosBase":{"exito":"#1d5fb0","info":"#5a2f9e"}},
    "salvia": {"nombre":"Salvia","primary":"#8aa892","primaryDark":"#6f8d77","primaryDeeper":"#3a4d40","accent":"#d9c9a3","bg":"#141a16","bg2":"#1b231e","bg3":"#232d27","card":"#1b231e","border":"#33413a","text":"#eef2ee","textMuted":"#a3b3a8","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "salviaClaro": {"nombre":"Salvia","primary":"#5f7d66","primaryDark":"#4c6853","primaryDeeper":"#2f4535","accent":"#b59f73","bg":"#f5f7f3","bg2":"#ffffff","bg3":"#e9eee7","card":"#ffffff","border":"#d5ddd3","text":"#1f2a22","textMuted":"#5f6e63","modo":"claro","estadosBase":{"exito":"#1d5fb0","info":"#5a2f9e"}},
    "oliva": {"nombre":"Oliva","primary":"#8a9a3b","primaryDark":"#6f7d2c","primaryDeeper":"#3b4318","accent":"#d6c98a","bg":"#15170c","bg2":"#1d2012","bg3":"#262a18","card":"#1d2012","border":"#3a4024","text":"#f2f3e6","textMuted":"#b0b48c","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "olivaClaro": {"nombre":"Oliva","primary":"#5f6b22","primaryDark":"#4d5719","primaryDeeper":"#33390f","accent":"#a28a3a","bg":"#f7f7ee","bg2":"#ffffff","bg3":"#edeedd","card":"#ffffff","border":"#dadcc0","text":"#262a12","textMuted":"#676c45","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "jade": {"nombre":"Jade","primary":"#1f9a84","primaryDark":"#17806d","primaryDeeper":"#0e4f44","accent":"#8fe0cf","bg":"#0b1a18","bg2":"#112523","bg3":"#17302d","card":"#112523","border":"#22443f","text":"#e9f8f5","textMuted":"#8cc2b8","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "jadeClaro": {"nombre":"Jade","primary":"#157a68","primaryDark":"#116455","primaryDeeper":"#0b4238","accent":"#4fb8a3","bg":"#f1f9f7","bg2":"#ffffff","bg3":"#e0f1ed","card":"#ffffff","border":"#c5e2dc","text":"#12302a","textMuted":"#4f7a71","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "pistacho": {"nombre":"Pistacho","primary":"#9cc46a","primaryDark":"#80a852","primaryDeeper":"#3e5424","accent":"#e6d9a0","bg":"#121608","bg2":"#1a200f","bg3":"#232a16","card":"#1a200f","border":"#363f24","text":"#f3f6e8","textMuted":"#b2bd98","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "pistachoClaro": {"nombre":"Pistacho","primary":"#557a28","primaryDark":"#45641f","primaryDeeper":"#2d4213","accent":"#b39a4a","bg":"#f6f9ef","bg2":"#ffffff","bg3":"#ebf2dc","card":"#ffffff","border":"#d6e2c0","text":"#1f2a12","textMuted":"#5e6c4a","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "eucalipto": {"nombre":"Eucalipto","primary":"#7fa8a0","primaryDark":"#668d86","primaryDeeper":"#34504b","accent":"#d3c7a6","bg":"#111816","bg2":"#18211f","bg3":"#202b28","card":"#18211f","border":"#2f3e3a","text":"#ecf3f1","textMuted":"#9fb5b0","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "eucaliptoClaro": {"nombre":"Eucalipto","primary":"#4b7770","primaryDark":"#3c625c","primaryDeeper":"#26413c","accent":"#a8966a","bg":"#f3f7f6","bg2":"#ffffff","bg3":"#e4eeec","card":"#ffffff","border":"#cfdfdc","text":"#192826","textMuted":"#566a66","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "trebol": {"nombre":"Trébol","primary":"#2fa84f","primaryDark":"#248a40","primaryDeeper":"#145a28","accent":"#f2d06b","bg":"#0a160d","bg2":"#102014","bg3":"#162a1b","card":"#102014","border":"#22422b","text":"#ebf8ee","textMuted":"#8fc39d","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "trebolClaro": {"nombre":"Trébol","primary":"#1f7a39","primaryDark":"#18652f","primaryDeeper":"#0f4320","accent":"#c99a1f","bg":"#f1faf3","bg2":"#ffffff","bg3":"#e0f2e5","card":"#ffffff","border":"#c3e3cc","text":"#11301a","textMuted":"#4b7458","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "musgo": {"nombre":"Musgo","primary":"#7d8f4e","primaryDark":"#65763d","primaryDeeper":"#353f20","accent":"#c7a46a","bg":"#13150e","bg2":"#1b1e14","bg3":"#24281b","card":"#1b1e14","border":"#363c28","text":"#eff1e6","textMuted":"#aab192","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "musgoClaro": {"nombre":"Musgo","primary":"#5a6a33","primaryDark":"#4a5729","primaryDeeper":"#2f381a","accent":"#9c7a3c","bg":"#f6f6f0","bg2":"#fffefa","bg3":"#ebece0","card":"#fffefa","border":"#d8dbc6","text":"#23271a","textMuted":"#626950","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "rubi": {"nombre":"Rubí","primary":"#b0203f","primaryDark":"#901a34","primaryDeeper":"#561525","accent":"#e8b9a2","bg":"#1c0e13","bg2":"#29161d","bg3":"#371d27","card":"#29161d","border":"#522836","text":"#f1e4e4","textMuted":"#ab8a8f","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "rubiClaro": {"nombre":"Rubí","primary":"#9b1c37","primaryDark":"#7f172d","primaryDeeper":"#4f0e1c","accent":"#a28271","bg":"#f7efee","bg2":"#ffffff","bg3":"#eadad9","card":"#ffffff","border":"#d7baba","text":"#2a171e","textMuted":"#6b5159","modo":"claro","estadosBase":{"peligro":"#9a1a8c"}},
    "coral": {"nombre":"Coral","primary":"#e0675a","primaryDark":"#b8544a","primaryDeeper":"#6c3531","accent":"#f2c79b","bg":"#201416","bg2":"#2f1f21","bg3":"#3f292c","card":"#2f1f21","border":"#603c3e","text":"#f4e9e6","textMuted":"#b59994","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "coralClaro": {"nombre":"Coral","primary":"#c55b4f","primaryDark":"#a14a41","primaryDeeper":"#652e28","accent":"#a98b6c","bg":"#faf3ef","bg2":"#ffffff","bg3":"#efe1dc","card":"#ffffff","border":"#e0c7bf","text":"#302022","textMuted":"#725c5d","modo":"claro","estadosBase":{"peligro":"#9a1a8c","aviso":"#7a6400"}},
    "frambuesa": {"nombre":"Frambuesa","primary":"#c42a6b","primaryDark":"#a12258","primaryDeeper":"#5f1a38","accent":"#f0b3cf","bg":"#1d0f17","bg2":"#2c1723","bg3":"#3a1e2e","card":"#2c1723","border":"#582b43","text":"#f2e5e7","textMuted":"#af8c98","modo":"oscuro","estadosBase":{"peligro":"#ff8a4c","aviso":"#e8d84a"}},
    "frambuesaClaro": {"nombre":"Frambuesa","primary":"#ac255e","primaryDark":"#8d1e4d","primaryDeeper":"#581330","accent":"#a87d91","bg":"#f8f0f0","bg2":"#ffffff","bg3":"#ecdbdd","card":"#ffffff","border":"#dbbcc2","text":"#2d1824","textMuted":"#6e5360","modo":"claro"},
    "cereza": {"nombre":"Cereza","primary":"#d33a3a","primaryDark":"#ad3030","primaryDeeper":"#662122","accent":"#f3c58a","bg":"#1f1013","bg2":"#2e191c","bg3":"#3d2126","card":"#2e191c","border":"#5c2f35","text":"#f4e6e3","textMuted":"#b2908e","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "cerezaClaro": {"nombre":"Cereza","primary":"#ba3333","primaryDark":"#982a2a","primaryDeeper":"#5f1a1a","accent":"#aa8a61","bg":"#f9f0ee","bg2":"#ffffff","bg3":"#eeddd8","card":"#ffffff","border":"#debfb9","text":"#2e1a1e","textMuted":"#705559","modo":"claro","estadosBase":{"peligro":"#9a1a8c"}},
    "ciruela": {"nombre":"Ciruela","primary":"#8a3f7e","primaryDark":"#713467","primaryDeeper":"#452341","accent":"#d9b3cf","bg":"#181119","bg2":"#241a25","bg3":"#302232","card":"#241a25","border":"#483148","text":"#eee6e8","textMuted":"#a4919c","modo":"oscuro"},
    "ciruelaClaro": {"nombre":"Ciruela","primary":"#79376f","primaryDark":"#632d5b","primaryDeeper":"#3e1c39","accent":"#987d91","bg":"#f5f1f1","bg2":"#ffffff","bg3":"#e7dddf","card":"#ffffff","border":"#d1c0c5","text":"#261b26","textMuted":"#655663","modo":"claro"},
    "orquidea": {"nombre":"Orquídea","primary":"#b45cb0","primaryDark":"#944b90","primaryDeeper":"#583057","accent":"#e9c2e6","bg":"#1c131d","bg2":"#2a1d2c","bg3":"#38273a","card":"#2a1d2c","border":"#543956","text":"#f1e8ec","textMuted":"#ac96a6","modo":"oscuro"},
    "orquideaClaro": {"nombre":"Orquídea","primary":"#9e519b","primaryDark":"#82427f","primaryDeeper":"#51294f","accent":"#a388a1","bg":"#f7f2f3","bg2":"#ffffff","bg3":"#ebe0e4","card":"#ffffff","border":"#d8c5ce","text":"#2b1e2c","textMuted":"#6c5a6a","modo":"claro"},
    "indigo": {"nombre":"Índigo","primary":"#4a45b5","primaryDark":"#3d3994","primaryDeeper":"#28265a","accent":"#b8b5f0","bg":"#12111e","bg2":"#1c1a2c","bg3":"#25233b","card":"#1c1a2c","border":"#363257","text":"#eae7ec","textMuted":"#9792a7","modo":"oscuro"},
    "indigoClaro": {"nombre":"Índigo","primary":"#413d9f","primaryDark":"#353282","primaryDeeper":"#211f51","accent":"#817fa8","bg":"#f2f1f4","bg2":"#ffffff","bg3":"#e0dee5","card":"#ffffff","border":"#c5c1cf","text":"#1e1c2d","textMuted":"#5c576b","modo":"claro"},
    "berenjena": {"nombre":"Berenjena","primary":"#6a2f68","primaryDark":"#572755","primaryDeeper":"#371c37","accent":"#cfa86a","bg":"#150f17","bg2":"#201822","bg3":"#2b1f2e","card":"#201822","border":"#3f2c42","text":"#ece5e6","textMuted":"#9d8d97","modo":"oscuro"},
    "berenjenaClaro": {"nombre":"Berenjena","primary":"#5d295c","primaryDark":"#4c224b","primaryDeeper":"#30152f","accent":"#91764a","bg":"#f4f0f0","bg2":"#ffffff","bg3":"#e4dcdd","card":"#ffffff","border":"#cbbdc1","text":"#221923","textMuted":"#615460","modo":"claro"},
    "zafiro": {"nombre":"Zafiro","primary":"#1f4e9c","primaryDark":"#194080","primaryDeeper":"#152a4e","accent":"#a9c4ef","bg":"#0f121c","bg2":"#161c29","bg3":"#1e2437","card":"#161c29","border":"#2a3550","text":"#e7e7ea","textMuted":"#8e94a2","modo":"oscuro"},
    "zafiroClaro": {"nombre":"Zafiro","primary":"#1b4589","primaryDark":"#163870","primaryDeeper":"#0e2346","accent":"#7689a7","bg":"#f0f1f2","bg2":"#ffffff","bg3":"#dcdfe2","card":"#ffffff","border":"#bdc2cb","text":"#191d2a","textMuted":"#555867","modo":"claro","estadosBase":{"info":"#5a3d9e"}},
    "turquesa": {"nombre":"Turquesa","primary":"#14a3a8","primaryDark":"#10868a","primaryDeeper":"#105054","accent":"#9fe3e0","bg":"#0e1a1d","bg2":"#15272b","bg3":"#1c3339","card":"#15272b","border":"#274d54","text":"#e6edeb","textMuted":"#8ca5a4","modo":"oscuro","estadosBase":{"exito":"#a8d65a"}},
    "turquesaClaro": {"nombre":"Turquesa","primary":"#128f94","primaryDark":"#0e7579","primaryDeeper":"#09494c","accent":"#6f9f9d","bg":"#eff6f3","bg2":"#ffffff","bg3":"#dbe7e3","card":"#ffffff","border":"#bbd2cd","text":"#18272b","textMuted":"#546569","modo":"claro","estadosBase":{"exito":"#3d6b12"}},
    "denim": {"nombre":"Denim","primary":"#4d6f94","primaryDark":"#3f5b79","primaryDeeper":"#2a394b","accent":"#c9b48a","bg":"#13151b","bg2":"#1c2028","bg3":"#262a35","card":"#1c2028","border":"#373e4e","text":"#eaeaea","textMuted":"#979aa0","modo":"oscuro"},
    "denimClaro": {"nombre":"Denim","primary":"#446282","primaryDark":"#37506b","primaryDeeper":"#233243","accent":"#8d7e61","bg":"#f2f3f2","bg2":"#ffffff","bg3":"#e1e2e1","card":"#ffffff","border":"#c6c8c9","text":"#1e2129","textMuted":"#5c5d66","modo":"claro"},
    "glaciar": {"nombre":"Glaciar","primary":"#6fa8c7","primaryDark":"#5b8aa3","primaryDeeper":"#395262","accent":"#d6ecf6","bg":"#161a20","bg2":"#21272f","bg3":"#2c343e","card":"#21272f","border":"#404e5c","text":"#edeeed","textMuted":"#9ea6aa","modo":"oscuro"},
    "glaciarClaro": {"nombre":"Glaciar","primary":"#6294af","primaryDark":"#50798f","primaryDeeper":"#324c5a","accent":"#96a5ac","bg":"#f4f6f5","bg2":"#ffffff","bg3":"#e4e8e6","card":"#ffffff","border":"#ccd3d2","text":"#22282f","textMuted":"#61666e","modo":"claro"},
    "caramelo": {"nombre":"Caramelo","primary":"#c27a2f","primaryDark":"#9f6427","primaryDeeper":"#5e3d1d","accent":"#ecd09a","bg":"#1d1612","bg2":"#2b211b","bg3":"#3a2c24","card":"#2b211b","border":"#574132","text":"#f2ebe2","textMuted":"#af9c8c","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "carameloClaro": {"nombre":"Caramelo","primary":"#ab6b29","primaryDark":"#8c5822","primaryDeeper":"#573715","accent":"#a5926c","bg":"#f8f4ed","bg2":"#ffffff","bg3":"#ece3d7","card":"#ffffff","border":"#dbcab7","text":"#2c221d","textMuted":"#6e5f57","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "canela": {"nombre":"Canela","primary":"#b0562e","primaryDark":"#904726","primaryDeeper":"#562d1d","accent":"#e7b98f","bg":"#1c1312","bg2":"#291d1b","bg3":"#372624","card":"#291d1b","border":"#523732","text":"#f1e8e2","textMuted":"#ab958c","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "canelaClaro": {"nombre":"Canela","primary":"#9b4c28","primaryDark":"#7f3e21","primaryDeeper":"#4f2715","accent":"#a28264","bg":"#f7f2ed","bg2":"#ffffff","bg3":"#eae0d7","card":"#ffffff","border":"#d7c4b7","text":"#2a1e1c","textMuted":"#6b5957","modo":"claro","estadosBase":{"peligro":"#9a1a8c"}},
    "ladrillo": {"nombre":"Ladrillo","primary":"#9e3b2b","primaryDark":"#823023","primaryDeeper":"#4e211c","accent":"#d9b27a","bg":"#1a1012","bg2":"#27191a","bg3":"#342124","card":"#27191a","border":"#4d2f31","text":"#f0e6e2","textMuted":"#a8908b","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "ladrilloClaro": {"nombre":"Ladrillo","primary":"#8b3426","primaryDark":"#722a1f","primaryDeeper":"#471b13","accent":"#987d55","bg":"#f6f0ed","bg2":"#ffffff","bg3":"#e9ddd7","card":"#ffffff","border":"#d4bfb6","text":"#281a1c","textMuted":"#685556","modo":"claro","estadosBase":{"peligro":"#9a1a8c","aviso":"#7a6400"}},
    "miel": {"nombre":"Miel","primary":"#d9a441","primaryDark":"#b28635","primaryDeeper":"#695026","accent":"#f3e2a8","bg":"#1f1a14","bg2":"#2e271d","bg3":"#3e3327","card":"#2e271d","border":"#5e4d37","text":"#f4ede4","textMuted":"#b3a58f","modo":"oscuro"},
    "mielClaro": {"nombre":"Miel","primary":"#bf9039","primaryDark":"#9c762f","primaryDeeper":"#624a1d","accent":"#aa9e76","bg":"#f9f6ee","bg2":"#ffffff","bg3":"#efe8d9","card":"#ffffff","border":"#dfd2ba","text":"#2f271f","textMuted":"#71655a","modo":"claro","estadosBase":{"aviso":"#b4400a","peligro":"#9a1a8c"}},
    "topo": {"nombre":"Topo","primary":"#8a7768","primaryDark":"#716255","primaryDeeper":"#453c37","accent":"#d8c7a8","bg":"#181617","bg2":"#242122","bg3":"#302b2e","card":"#242122","border":"#484042","text":"#eeeae6","textMuted":"#a49c97","modo":"oscuro","estadosBase":{"peligro":"#ff7a6b"}},
    "topoClaro": {"nombre":"Topo","primary":"#79695c","primaryDark":"#63564b","primaryDeeper":"#3e362f","accent":"#978b76","bg":"#f5f3f0","bg2":"#ffffff","bg3":"#e7e3dd","card":"#ffffff","border":"#d1cac1","text":"#262223","textMuted":"#655e60","modo":"claro"},
    "champan": {"nombre":"Champán","primary":"#b49a6e","primaryDark":"#947e5a","primaryDeeper":"#584c3a","accent":"#efe0bd","bg":"#1c1918","bg2":"#2a2523","bg3":"#38312f","card":"#2a2523","border":"#544a44","text":"#f1ede7","textMuted":"#aca398","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "champanClaro": {"nombre":"Champán","primary":"#9e8861","primaryDark":"#826f4f","primaryDeeper":"#514531","accent":"#a79d84","bg":"#f7f5f0","bg2":"#ffffff","bg3":"#ebe6de","card":"#ffffff","border":"#d8d0c2","text":"#2b2624","textMuted":"#6c6460","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "perla": {"nombre":"Perla","primary":"#8e99a6","primaryDark":"#747d88","primaryDeeper":"#474b53","accent":"#dfe5ec","bg":"#19191d","bg2":"#25252a","bg3":"#313138","card":"#25252a","border":"#494a53","text":"#efedeb","textMuted":"#a4a3a4","modo":"oscuro","estadosBase":{"peligro":"#ff7a6b","info":"#c4a6f5"}},
    "perlaClaro": {"nombre":"Perla","primary":"#7d8792","primaryDark":"#666e78","primaryDeeper":"#40454b","accent":"#9ca0a5","bg":"#f6f5f3","bg2":"#ffffff","bg3":"#e7e6e3","card":"#ffffff","border":"#d1d0cd","text":"#26262b","textMuted":"#666369","modo":"claro"},
    "humo": {"nombre":"Humo","primary":"#77708a","primaryDark":"#625c71","primaryDeeper":"#3d3946","accent":"#cfc6e0","bg":"#17151a","bg2":"#222027","bg3":"#2d2a34","card":"#222027","border":"#423e4b","text":"#edeae9","textMuted":"#a09a9e","modo":"oscuro"},
    "humoClaro": {"nombre":"Humo","primary":"#696379","primaryDark":"#565163","primaryDeeper":"#36323e","accent":"#918b9d","bg":"#f4f3f2","bg2":"#ffffff","bg3":"#e5e2e0","card":"#ffffff","border":"#cdc9c8","text":"#232127","textMuted":"#635d65","modo":"claro"},
    "melocoton": {"nombre":"Melocotón","primary":"#e39a7f","primaryDark":"#ba7e68","primaryDeeper":"#6d4c41","accent":"#f7d3b8","bg":"#201919","bg2":"#302525","bg3":"#3f3132","card":"#302525","border":"#614a48","text":"#f5ede8","textMuted":"#b5a39c","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "melocotonClaro": {"nombre":"Melocotón","primary":"#c88870","primaryDark":"#a36f5b","primaryDeeper":"#664539","accent":"#ad9481","bg":"#faf5f1","bg2":"#ffffff","bg3":"#f0e6df","card":"#ffffff","border":"#e1d0c6","text":"#302626","textMuted":"#736463","modo":"claro"},
    "rosapalo": {"nombre":"Rosa Palo","primary":"#c98b9a","primaryDark":"#a5727e","primaryDeeper":"#62454e","accent":"#f0d0d8","bg":"#1e171c","bg2":"#2c2329","bg3":"#3b2f36","card":"#2c2329","border":"#594650","text":"#f3ecea","textMuted":"#b0a0a1","modo":"oscuro","estadosBase":{"peligro":"#ff8a4c","aviso":"#e8d84a"}},
    "rosapaloClaro": {"nombre":"Rosa Palo","primary":"#b17a88","primaryDark":"#91646f","primaryDeeper":"#5a3f45","accent":"#a89297","bg":"#f8f4f2","bg2":"#ffffff","bg3":"#ede5e2","card":"#ffffff","border":"#dccdca","text":"#2d2429","textMuted":"#6f6167","modo":"claro"},
    "cielo": {"nombre":"Cielo","primary":"#7aa7d6","primaryDark":"#6489af","primaryDeeper":"#3e5269","accent":"#cfe3f6","bg":"#171a21","bg2":"#222731","bg3":"#2e3441","card":"#222731","border":"#434e61","text":"#edeeee","textMuted":"#a0a5ad","modo":"oscuro","estadosBase":{"info":"#c4a6f5"}},
    "cieloClaro": {"nombre":"Cielo","primary":"#6b93bc","primaryDark":"#58789a","primaryDeeper":"#374b60","accent":"#919fac","bg":"#f5f6f5","bg2":"#ffffff","bg3":"#e5e8e8","card":"#ffffff","border":"#ced2d5","text":"#242731","textMuted":"#636670","modo":"claro","estadosBase":{"info":"#5a3d9e"}},
    "lavanda": {"nombre":"Lavanda","primary":"#9a8fc8","primaryDark":"#7e75a4","primaryDeeper":"#4c4762","accent":"#ddd6f3","bg":"#1a1820","bg2":"#26242f","bg3":"#33303e","card":"#26242f","border":"#4c475d","text":"#f0eced","textMuted":"#a7a1aa","modo":"oscuro"},
    "lavandaClaro": {"nombre":"Lavanda","primary":"#887eb0","primaryDark":"#6f6790","primaryDeeper":"#45405a","accent":"#9b96aa","bg":"#f6f5f5","bg2":"#ffffff","bg3":"#e8e5e7","card":"#ffffff","border":"#d3ced3","text":"#28252f","textMuted":"#68626e","modo":"claro"},
    "magenta": {"nombre":"Magenta","primary":"#d1338f","primaryDark":"#ab2a75","primaryDeeper":"#651e49","accent":"#f6b3d8","bg":"#1f101b","bg2":"#2d1827","bg3":"#3c2035","card":"#2d1827","border":"#5c2d4d","text":"#f3e6e9","textMuted":"#b28e9f","modo":"oscuro"},
    "magentaClaro": {"nombre":"Magenta","primary":"#b82d7e","primaryDark":"#962567","primaryDeeper":"#5e1740","accent":"#ac7d97","bg":"#f9f0f2","bg2":"#ffffff","bg3":"#eedce1","card":"#ffffff","border":"#ddbec8","text":"#2e1928","textMuted":"#705465","modo":"claro"},
    "cian": {"nombre":"Cian","primary":"#16a5c9","primaryDark":"#1287a5","primaryDeeper":"#115163","accent":"#a8e6f5","bg":"#0e1a20","bg2":"#15272f","bg3":"#1d333e","card":"#15272f","border":"#274d5d","text":"#e6eeed","textMuted":"#8ca5ab","modo":"oscuro"},
    "cianClaro": {"nombre":"Cian","primary":"#1391b1","primaryDark":"#107791","primaryDeeper":"#0a4a5a","accent":"#76a1ac","bg":"#f0f6f5","bg2":"#ffffff","bg3":"#dbe8e7","card":"#ffffff","border":"#bcd2d3","text":"#18272f","textMuted":"#54656e","modo":"claro"},
    "ambar": {"nombre":"Ámbar","primary":"#e59a12","primaryDark":"#bc7e0f","primaryDeeper":"#6e4c10","accent":"#f8d98a","bg":"#20190f","bg2":"#302517","bg3":"#40311f","card":"#302517","border":"#614a2a","text":"#f5ede0","textMuted":"#b6a386","modo":"oscuro"},
    "ambarClaro": {"nombre":"Ámbar","primary":"#ca8810","primaryDark":"#a56f0d","primaryDeeper":"#674508","accent":"#ae9861","bg":"#faf5ec","bg2":"#ffffff","bg3":"#f0e6d4","card":"#ffffff","border":"#e1d0b2","text":"#312619","textMuted":"#736453","modo":"claro","estadosBase":{"aviso":"#4f7a00","peligro":"#9a1a8c"}},
    "electrico": {"nombre":"Violeta Eléctrico","primary":"#7b3fe4","primaryDark":"#6534bb","primaryDeeper":"#3e236f","accent":"#c9b0fa","bg":"#171122","bg2":"#221a33","bg3":"#2e2243","card":"#221a33","border":"#443165","text":"#ede6ef","textMuted":"#a191b0","modo":"oscuro"},
    "electricoClaro": {"nombre":"Violeta Eléctrico","primary":"#6c37c9","primaryDark":"#592da4","primaryDeeper":"#371c67","accent":"#8d7baf","bg":"#f5f1f6","bg2":"#ffffff","bg3":"#e5dde9","card":"#ffffff","border":"#cec0d8","text":"#241b32","textMuted":"#635672","modo":"claro"},
    "tinta": {"nombre":"Tinta","primary":"#2e3a74","primaryDark":"#26305f","primaryDeeper":"#1c213c","accent":"#a9b6e8","bg":"#101018","bg2":"#181924","bg3":"#212130","card":"#181924","border":"#2e2f45","text":"#e8e6e7","textMuted":"#91909a","modo":"oscuro"},
    "tintaClaro": {"nombre":"Tinta","primary":"#283366","primaryDark":"#212a54","primaryDeeper":"#151a34","accent":"#767fa2","bg":"#f1f0f0","bg2":"#ffffff","bg3":"#deddde","card":"#ffffff","border":"#c0bfc4","text":"#1b1a25","textMuted":"#585561","modo":"claro"},
    "borgona": {"nombre":"Borgoña","primary":"#6d1f3c","primaryDark":"#591931","primaryDeeper":"#381523","accent":"#d9a96a","bg":"#160e13","bg2":"#20151d","bg3":"#2b1d26","card":"#20151d","border":"#402836","text":"#ece4e3","textMuted":"#9e8a8e","modo":"oscuro"},
    "borgonaClaro": {"nombre":"Borgoña","primary":"#601b35","primaryDark":"#4e162b","primaryDeeper":"#310e1b","accent":"#98764a","bg":"#f4efee","bg2":"#ffffff","bg3":"#e4dad9","card":"#ffffff","border":"#cbbab9","text":"#22171e","textMuted":"#615159","modo":"claro","estadosBase":{"aviso":"#7a6400"}},
    "cacao": {"nombre":"Cacao","primary":"#5a3a2a","primaryDark":"#4a3022","primaryDeeper":"#30211b","accent":"#d6b48a","bg":"#141011","bg2":"#1e191a","bg3":"#282123","card":"#1e191a","border":"#3a2f30","text":"#ebe6e2","textMuted":"#9a908b","modo":"oscuro"},
    "cacaoClaro": {"nombre":"Cacao","primary":"#4f3325","primaryDark":"#412a1e","primaryDeeper":"#281a13","accent":"#967e61","bg":"#f3f0ed","bg2":"#ffffff","bg3":"#e2ddd7","card":"#ffffff","border":"#c8bfb6","text":"#201a1c","textMuted":"#5e5556","modo":"claro","estadosBase":{"aviso":"#7a6400"}},
    "abismo": {"nombre":"Abismo","primary":"#164a5c","primaryDark":"#123d4b","primaryDeeper":"#112832","accent":"#8fd1dd","bg":"#0e1216","bg2":"#151b21","bg3":"#1d242c","card":"#151b21","border":"#27343e","text":"#e6e7e6","textMuted":"#8c9395","modo":"oscuro"},
    "abismoClaro": {"nombre":"Abismo","primary":"#134151","primaryDark":"#103542","primaryDeeper":"#0a2129","accent":"#64929b","bg":"#f0f1ef","bg2":"#ffffff","bg3":"#dbdedc","card":"#ffffff","border":"#bcc2bf","text":"#181c22","textMuted":"#54585e","modo":"claro"},
    "peonia": {"nombre":"Peonía","primary":"#d46a8c","primaryDark":"#ae5773","primaryDeeper":"#673647","accent":"#f3c6d4","bg":"#1f141a","bg2":"#2e1f27","bg3":"#3d2934","card":"#2e1f27","border":"#5c3d4c","text":"#f4e9e9","textMuted":"#b2999e","modo":"oscuro","estadosBase":{"peligro":"#ff8a4c","aviso":"#e8d84a"}},
    "peoniaClaro": {"nombre":"Peonía","primary":"#bb5d7b","primaryDark":"#994c65","primaryDeeper":"#5f303f","accent":"#aa8b94","bg":"#f9f3f2","bg2":"#ffffff","bg3":"#eee2e1","card":"#ffffff","border":"#dec7c8","text":"#2f2028","textMuted":"#715c65","modo":"claro","estadosBase":{"aviso":"#7a6400"}},
    "jacaranda": {"nombre":"Jacaranda","primary":"#8a6fc9","primaryDark":"#715ba5","primaryDeeper":"#453963","accent":"#d6cbf2","bg":"#181520","bg2":"#24202f","bg3":"#302a3e","card":"#24202f","border":"#483e5d","text":"#eeeaed","textMuted":"#a49aab","modo":"oscuro"},
    "jacarandaClaro": {"nombre":"Jacaranda","primary":"#7962b1","primaryDark":"#635091","primaryDeeper":"#3e325a","accent":"#968ea9","bg":"#f5f3f5","bg2":"#ffffff","bg3":"#e7e2e7","card":"#ffffff","border":"#d1c8d3","text":"#26212f","textMuted":"#655d6e","modo":"claro"},
    "amapola": {"nombre":"Amapola","primary":"#d9452e","primaryDark":"#b23926","primaryDeeper":"#69261d","accent":"#f5c58a","bg":"#1f1112","bg2":"#2e1a1b","bg3":"#3e2324","card":"#2e1a1b","border":"#5e3232","text":"#f4e7e2","textMuted":"#b3928c","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "amapolaClaro": {"nombre":"Amapola","primary":"#bf3d28","primaryDark":"#9c3221","primaryDeeper":"#621f15","accent":"#ac8a61","bg":"#f9f1ed","bg2":"#ffffff","bg3":"#efded7","card":"#ffffff","border":"#dfc1b7","text":"#2f1c1c","textMuted":"#715757","modo":"claro","estadosBase":{"peligro":"#9a1a8c"}},
    "hortensia": {"nombre":"Hortensia","primary":"#6f8fd0","primaryDark":"#5b75ab","primaryDeeper":"#394766","accent":"#cdd9f4","bg":"#161820","bg2":"#212430","bg3":"#2c3040","card":"#212430","border":"#40475f","text":"#edecee","textMuted":"#9ea1ac","modo":"oscuro"},
    "hortensiaClaro": {"nombre":"Hortensia","primary":"#627eb7","primaryDark":"#506796","primaryDeeper":"#32405e","accent":"#9098ab","bg":"#f4f5f5","bg2":"#ffffff","bg3":"#e4e5e7","card":"#ffffff","border":"#ccced4","text":"#222530","textMuted":"#61626f","modo":"claro"},
    "mandarina": {"nombre":"Mandarina","primary":"#f07c2a","primaryDark":"#c56622","primaryDeeper":"#733e1b","accent":"#fad3a8","bg":"#211611","bg2":"#31221a","bg3":"#422c23","card":"#31221a","border":"#644230","text":"#f6ebe2","textMuted":"#b89d8b","modo":"oscuro"},
    "mandarinaClaro": {"nombre":"Mandarina","primary":"#d36d25","primaryDark":"#ad591e","primaryDeeper":"#6c3813","accent":"#af9476","bg":"#faf4ed","bg2":"#ffffff","bg3":"#f1e4d7","card":"#ffffff","border":"#e3cbb6","text":"#32221c","textMuted":"#755f56","modo":"claro"},
    "uva": {"nombre":"Uva","primary":"#6b3a8a","primaryDark":"#583071","primaryDeeper":"#372146","accent":"#d4b4e6","bg":"#15101a","bg2":"#201927","bg3":"#2b2134","card":"#201927","border":"#3f2f4b","text":"#ece6e9","textMuted":"#9d909e","modo":"oscuro"},
    "uvaClaro": {"nombre":"Uva","primary":"#5e3379","primaryDark":"#4d2a63","primaryDeeper":"#301a3e","accent":"#947ea1","bg":"#f4f0f2","bg2":"#ffffff","bg3":"#e4dde0","card":"#ffffff","border":"#cbbfc8","text":"#221a27","textMuted":"#615565","modo":"claro"},
    "kiwi": {"nombre":"Kiwi","primary":"#8fa93a","primaryDark":"#758b30","primaryDeeper":"#485322","accent":"#e2eaa8","bg":"#191a13","bg2":"#25271c","bg3":"#313426","card":"#25271c","border":"#494e35","text":"#efeee3","textMuted":"#a5a68e","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2","aviso":"#ff9f50","peligro":"#f08ae0"}},
    "kiwiClaro": {"nombre":"Kiwi","primary":"#7e9533","primaryDark":"#677a2a","primaryDeeper":"#404c1a","accent":"#9ea476","bg":"#f6f6ee","bg2":"#ffffff","bg3":"#e7e8d8","card":"#ffffff","border":"#d1d3b9","text":"#26281e","textMuted":"#666659","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0","aviso":"#b4400a","peligro":"#9a1a8c"}},
    "guayaba": {"nombre":"Guayaba","primary":"#e07b8a","primaryDark":"#b86571","primaryDeeper":"#6c3e46","accent":"#f7d0c4","bg":"#20161a","bg2":"#2f2127","bg3":"#3f2c34","card":"#2f2127","border":"#60414b","text":"#f4ebe9","textMuted":"#b59d9e","modo":"oscuro","estadosBase":{"peligro":"#e86aff","aviso":"#e8d84a"}},
    "guayabaClaro": {"nombre":"Guayaba","primary":"#c56c79","primaryDark":"#a15963","primaryDeeper":"#65373e","accent":"#ad9289","bg":"#faf4f2","bg2":"#ffffff","bg3":"#efe3e0","card":"#ffffff","border":"#e0cbc8","text":"#302227","textMuted":"#725f65","modo":"claro"},
    "espresso": {"nombre":"Espresso","primary":"#4a3025","primaryDark":"#3d271e","primaryDeeper":"#281c19","accent":"#d3ad7f","bg":"#120f11","bg2":"#1c181a","bg3":"#251f23","card":"#1c181a","border":"#362c2f","text":"#eae5e2","textMuted":"#978e8a","modo":"oscuro"},
    "espressoClaro": {"nombre":"Espresso","primary":"#412a21","primaryDark":"#35231b","primaryDeeper":"#211611","accent":"#947959","bg":"#f2f0ec","bg2":"#ffffff","bg3":"#e0dcd6","card":"#ffffff","border":"#c5bdb5","text":"#1e191b","textMuted":"#5c5455","modo":"claro"},
    "capuchino": {"nombre":"Capuchino","primary":"#a07f63","primaryDark":"#836851","primaryDeeper":"#4f4035","accent":"#ead7bd","bg":"#1a1617","bg2":"#272222","bg3":"#342d2d","card":"#272222","border":"#4e4340","text":"#f0ebe6","textMuted":"#a89d96","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "capuchinoClaro": {"nombre":"Capuchino","primary":"#8d7057","primaryDark":"#735b47","primaryDeeper":"#48392d","accent":"#a49684","bg":"#f6f4f0","bg2":"#ffffff","bg3":"#e9e4dc","card":"#ffffff","border":"#d4cbc0","text":"#282323","textMuted":"#69605f","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "moka": {"nombre":"Moka","primary":"#7a5844","primaryDark":"#644838","primaryDeeper":"#3e2e27","accent":"#e0c39a","bg":"#171314","bg2":"#221d1e","bg3":"#2e2628","card":"#221d1e","border":"#433838","text":"#ede8e4","textMuted":"#a09690","modo":"oscuro"},
    "mokaClaro": {"nombre":"Moka","primary":"#6b4d3c","primaryDark":"#583f31","primaryDeeper":"#37281f","accent":"#9d886c","bg":"#f5f2ee","bg2":"#ffffff","bg3":"#e5e0d9","card":"#ffffff","border":"#cec4bb","text":"#241e1f","textMuted":"#635a5a","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "latte": {"nombre":"Latte","primary":"#c4a88a","primaryDark":"#a18a71","primaryDeeper":"#5f5246","accent":"#f1e3cf","bg":"#1d1a1a","bg2":"#2c2727","bg3":"#3a3434","card":"#2c2727","border":"#584e4b","text":"#f2eee9","textMuted":"#afa69e","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "latteClaro": {"nombre":"Latte","primary":"#ac9479","primaryDark":"#8d7963","primaryDeeper":"#584c3e","accent":"#a99f91","bg":"#f8f6f2","bg2":"#ffffff","bg3":"#ece8e0","card":"#ffffff","border":"#dbd3c8","text":"#2d2827","textMuted":"#6e6665","modo":"claro"},
    "acero": {"nombre":"Acero","primary":"#5b6b7a","primaryDark":"#4b5864","primaryDeeper":"#30373f","accent":"#c9d3dc","bg":"#141519","bg2":"#1e1f25","bg3":"#282931","card":"#1e1f25","border":"#3b3d47","text":"#ebe9e8","textMuted":"#9a999b","modo":"oscuro"},
    "aceroClaro": {"nombre":"Acero","primary":"#505e6b","primaryDark":"#424d58","primaryDeeper":"#293037","accent":"#8d949a","bg":"#f3f3f1","bg2":"#ffffff","bg3":"#e2e2df","card":"#ffffff","border":"#c8c8c5","text":"#202026","textMuted":"#5e5d62","modo":"claro"},
    "cobre": {"nombre":"Cobre","primary":"#b8673a","primaryDark":"#975430","primaryDeeper":"#5a3522","accent":"#f0c9a0","bg":"#1c1413","bg2":"#2a1f1c","bg3":"#382926","card":"#2a1f1c","border":"#553c35","text":"#f2e9e3","textMuted":"#ad998e","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "cobreClaro": {"nombre":"Cobre","primary":"#a25b33","primaryDark":"#844a2a","primaryDeeper":"#532e1a","accent":"#a88d70","bg":"#f8f3ee","bg2":"#ffffff","bg3":"#ebe1d8","card":"#ffffff","border":"#d9c7b9","text":"#2b201e","textMuted":"#6c5c59","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "bronce": {"nombre":"Bronce","primary":"#9a7b3f","primaryDark":"#7e6534","primaryDeeper":"#4c3e25","accent":"#e6cf98","bg":"#1a1613","bg2":"#26211d","bg3":"#332c27","card":"#26211d","border":"#4c4136","text":"#f0ebe4","textMuted":"#a79d8f","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "bronceClaro": {"nombre":"Bronce","primary":"#886c37","primaryDark":"#6f592d","primaryDeeper":"#45371c","accent":"#a1916a","bg":"#f6f4ee","bg2":"#ffffff","bg3":"#e8e3d9","card":"#ffffff","border":"#d3cbba","text":"#28221e","textMuted":"#685f59","modo":"claro","estadosBase":{"aviso":"#b4400a","peligro":"#9a1a8c"}},
    "obsidiana": {"nombre":"Obsidiana","primary":"#3a3848","primaryDark":"#302e3b","primaryDeeper":"#212029","accent":"#b9b4d0","bg":"#111014","bg2":"#1a191e","bg3":"#232128","card":"#1a191e","border":"#312f39","text":"#e9e6e4","textMuted":"#948f91","modo":"oscuro"},
    "obsidianaClaro": {"nombre":"Obsidiana","primary":"#33313f","primaryDark":"#2a2834","primaryDeeper":"#1a1920","accent":"#827e92","bg":"#f1f0ee","bg2":"#ffffff","bg3":"#dfddda","card":"#ffffff","border":"#c2bebc","text":"#1c1a20","textMuted":"#59555b","modo":"claro"},
    "amatista": {"nombre":"Amatista","primary":"#9b59b6","primaryDark":"#7f4995","primaryDeeper":"#4d2f5a","accent":"#e2c8ef","bg":"#1a131e","bg2":"#261d2d","bg3":"#33263b","card":"#261d2d","border":"#4d3858","text":"#f0e8ec","textMuted":"#a796a7","modo":"oscuro"},
    "amatistaClaro": {"nombre":"Amatista","primary":"#884ea0","primaryDark":"#704083","primaryDeeper":"#462852","accent":"#9e8ca7","bg":"#f6f2f4","bg2":"#ffffff","bg3":"#e8e0e5","card":"#ffffff","border":"#d4c4cf","text":"#281e2d","textMuted":"#685a6b","modo":"claro"},
    "topacio": {"nombre":"Topacio","primary":"#c9902b","primaryDark":"#a57623","primaryDeeper":"#62471c","accent":"#f2dc9e","bg":"#1e1812","bg2":"#2c241a","bg3":"#3b3024","card":"#2c241a","border":"#594731","text":"#f3ece2","textMuted":"#b0a18b","modo":"oscuro"},
    "topacioClaro": {"nombre":"Topacio","primary":"#b17f26","primaryDark":"#91681f","primaryDeeper":"#5a4113","accent":"#a99a6f","bg":"#f8f5ed","bg2":"#ffffff","bg3":"#ede6d7","card":"#ffffff","border":"#dcceb6","text":"#2d251c","textMuted":"#6f6256","modo":"claro","estadosBase":{"aviso":"#4f7a00","peligro":"#9a1a8c"}},
    "opalo": {"nombre":"Ópalo","primary":"#6fa9b0","primaryDark":"#5b8b90","primaryDeeper":"#395357","accent":"#d8eef0","bg":"#161a1d","bg2":"#21272c","bg3":"#2c343a","card":"#21272c","border":"#404e56","text":"#edeeec","textMuted":"#9ea6a6","modo":"oscuro","estadosBase":{"exito":"#bde05a","info":"#c4a6f5"}},
    "opaloClaro": {"nombre":"Ópalo","primary":"#62959b","primaryDark":"#507a7f","primaryDeeper":"#324c4f","accent":"#97a7a8","bg":"#f4f6f3","bg2":"#ffffff","bg3":"#e4e8e4","card":"#ffffff","border":"#ccd3ce","text":"#22282c","textMuted":"#61666a","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "granate": {"nombre":"Granate","primary":"#8e2040","primaryDark":"#741a34","primaryDeeper":"#471525","accent":"#e8b8a0","bg":"#190e13","bg2":"#25161d","bg3":"#311d27","card":"#25161d","border":"#492837","text":"#efe4e4","textMuted":"#a48a8f","modo":"oscuro"},
    "granateClaro": {"nombre":"Granate","primary":"#7d1c38","primaryDark":"#66172e","primaryDeeper":"#400e1d","accent":"#a28170","bg":"#f6efee","bg2":"#ffffff","bg3":"#e7dad9","card":"#ffffff","border":"#d1baba","text":"#26171f","textMuted":"#66515a","modo":"claro","estadosBase":{"peligro":"#9a1a8c"}},
    "marea": {"nombre":"Marea","primary":"#2b6f8f","primaryDark":"#235b75","primaryDeeper":"#1a3949","accent":"#a9d6e8","bg":"#10151b","bg2":"#182027","bg3":"#202a35","card":"#182027","border":"#2d3e4d","text":"#e8eae9","textMuted":"#919a9f","modo":"oscuro"},
    "mareaClaro": {"nombre":"Marea","primary":"#26627e","primaryDark":"#1f5067","primaryDeeper":"#133240","accent":"#7696a2","bg":"#f1f3f2","bg2":"#ffffff","bg3":"#dde2e1","card":"#ffffff","border":"#bfc8c8","text":"#1a2128","textMuted":"#575d65","modo":"claro"},
    "laguna": {"nombre":"Laguna","primary":"#3aa6a0","primaryDark":"#308883","primaryDeeper":"#215150","accent":"#bfeee8","bg":"#111a1c","bg2":"#1a272a","bg3":"#233337","card":"#1a272a","border":"#314d52","text":"#e9eeea","textMuted":"#94a5a2","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "lagunaClaro": {"nombre":"Laguna","primary":"#33928d","primaryDark":"#2a7873","primaryDeeper":"#1a4b48","accent":"#86a7a2","bg":"#f1f6f3","bg2":"#ffffff","bg3":"#dfe8e3","card":"#ffffff","border":"#c2d2cb","text":"#1c272a","textMuted":"#596568","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "alga": {"nombre":"Alga","primary":"#4f7a4a","primaryDark":"#41643d","primaryDeeper":"#2b3d2a","accent":"#c9e0b0","bg":"#131614","bg2":"#1d211e","bg3":"#262c29","card":"#1d211e","border":"#374139","text":"#eaebe4","textMuted":"#989c91","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "algaClaro": {"nombre":"Alga","primary":"#466b41","primaryDark":"#395835","primaryDeeper":"#243721","accent":"#8d9d7b","bg":"#f2f4ee","bg2":"#ffffff","bg3":"#e1e3da","card":"#ffffff","border":"#c6cabc","text":"#1f2220","textMuted":"#5d5f5b","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "brisa": {"nombre":"Brisa","primary":"#8fbcd4","primaryDark":"#759aae","primaryDeeper":"#485b68","accent":"#e0f0f8","bg":"#191c21","bg2":"#252a30","bg3":"#313740","card":"#252a30","border":"#495460","text":"#efefee","textMuted":"#a5aaad","modo":"oscuro","estadosBase":{"info":"#c4a6f5","peligro":"#ff6b8a","exito":"#9be07a"}},
    "brisaClaro": {"nombre":"Brisa","primary":"#7ea5bb","primaryDark":"#678799","primaryDeeper":"#40555f","accent":"#9da8ae","bg":"#f6f7f5","bg2":"#ffffff","bg3":"#e7eae8","card":"#ffffff","border":"#d1d6d5","text":"#262a30","textMuted":"#666970","modo":"claro"},
    "arcilla": {"nombre":"Arcilla","primary":"#b5694a","primaryDark":"#94563d","primaryDeeper":"#59362a","accent":"#f0c8a8","bg":"#1c1414","bg2":"#2a1f1e","bg3":"#382929","card":"#2a1f1e","border":"#543c39","text":"#f1e9e4","textMuted":"#ac9991","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "arcillaClaro": {"nombre":"Arcilla","primary":"#9f5c41","primaryDark":"#824c35","primaryDeeper":"#512f21","accent":"#a88c76","bg":"#f8f3ee","bg2":"#ffffff","bg3":"#ebe2da","card":"#ffffff","border":"#d8c7bc","text":"#2b2020","textMuted":"#6c5c5b","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "desierto": {"nombre":"Desierto","primary":"#c9a074","primaryDark":"#a5835f","primaryDeeper":"#624f3c","accent":"#f3e2c4","bg":"#1e1918","bg2":"#2c2624","bg3":"#3b3230","card":"#2c2624","border":"#594c45","text":"#f3ede7","textMuted":"#b0a49a","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "desiertoClaro": {"nombre":"Desierto","primary":"#b18d66","primaryDark":"#917354","primaryDeeper":"#5a4834","accent":"#aa9e89","bg":"#f8f6f0","bg2":"#ffffff","bg3":"#ede7de","card":"#ffffff","border":"#dcd1c4","text":"#2d2725","textMuted":"#6f6461","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "cactus": {"nombre":"Cactus","primary":"#5f8a5a","primaryDark":"#4e714a","primaryDeeper":"#324531","accent":"#d6e6b8","bg":"#141716","bg2":"#1f2321","bg3":"#292f2c","card":"#1f2321","border":"#3c463e","text":"#ebece6","textMuted":"#9ba094","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "cactusClaro": {"nombre":"Cactus","primary":"#54794f","primaryDark":"#446341","primaryDeeper":"#2b3e28","accent":"#96a181","bg":"#f3f4ef","bg2":"#ffffff","bg3":"#e2e5dc","card":"#ffffff","border":"#c9cdbf","text":"#212422","textMuted":"#5f615d","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "barro": {"nombre":"Barro","primary":"#6b4a3a","primaryDark":"#583d30","primaryDeeper":"#372822","accent":"#d8b896","bg":"#151213","bg2":"#201b1c","bg3":"#2b2426","card":"#201b1c","border":"#3f3435","text":"#ece7e3","textMuted":"#9d938e","modo":"oscuro"},
    "barroClaro": {"nombre":"Barro","primary":"#5e4133","primaryDark":"#4d352a","primaryDeeper":"#30211a","accent":"#978169","bg":"#f4f1ee","bg2":"#ffffff","bg3":"#e4ded8","card":"#ffffff","border":"#cbc2b9","text":"#221c1e","textMuted":"#615859","modo":"claro","estadosBase":{"aviso":"#5f6a00"}},
    "aurora": {"nombre":"Aurora","primary":"#3fae9a","primaryDark":"#348f7e","primaryDeeper":"#24554e","accent":"#c8f2e6","bg":"#121b1c","bg2":"#1a2829","bg3":"#243536","card":"#1a2829","border":"#335050","text":"#e9eeea","textMuted":"#95a7a1","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "auroraClaro": {"nombre":"Aurora","primary":"#379988","primaryDark":"#2d7d6f","primaryDeeper":"#1c4e45","accent":"#8ca9a1","bg":"#f2f6f2","bg2":"#ffffff","bg3":"#dfe8e2","card":"#ffffff","border":"#c3d4ca","text":"#1d2829","textMuted":"#5a6767","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "galaxia": {"nombre":"Galaxia","primary":"#3b3a8f","primaryDark":"#303075","primaryDeeper":"#222149","accent":"#c2c0f2","bg":"#11101b","bg2":"#1a1927","bg3":"#232135","card":"#1a1927","border":"#322f4d","text":"#e9e6e9","textMuted":"#94909f","modo":"oscuro"},
    "galaxiaClaro": {"nombre":"Galaxia","primary":"#34337e","primaryDark":"#2a2a67","primaryDeeper":"#1b1a40","accent":"#8886a9","bg":"#f1f0f2","bg2":"#ffffff","bg3":"#dfdde1","card":"#ffffff","border":"#c2bfc8","text":"#1c1a28","textMuted":"#5a5565","modo":"claro"},
    "eclipse": {"nombre":"Eclipse","primary":"#4a3f55","primaryDark":"#3d3446","primaryDeeper":"#28232e","accent":"#d0b8e0","bg":"#121115","bg2":"#1c1a20","bg3":"#25222b","card":"#1c1a20","border":"#36313d","text":"#eae6e5","textMuted":"#979193","modo":"oscuro"},
    "eclipseClaro": {"nombre":"Eclipse","primary":"#41374b","primaryDark":"#352d3d","primaryDeeper":"#211c26","accent":"#92819d","bg":"#f2f1ef","bg2":"#ffffff","bg3":"#e0dddb","card":"#ffffff","border":"#c5c0be","text":"#1e1b21","textMuted":"#5c565d","modo":"claro"},
    "luna": {"nombre":"Luna","primary":"#a9a6c2","primaryDark":"#8b889f","primaryDeeper":"#535160","accent":"#ecebf6","bg":"#1b1a1f","bg2":"#28272e","bg3":"#36333d","card":"#28272e","border":"#504d5b","text":"#f1eeed","textMuted":"#aaa5a9","modo":"oscuro","estadosBase":{"info":"#c4a6f5","peligro":"#ff7a6b"}},
    "lunaClaro": {"nombre":"Luna","primary":"#9592ab","primaryDark":"#7a788c","primaryDeeper":"#4c4b57","accent":"#a5a4ac","bg":"#f7f6f4","bg2":"#ffffff","bg3":"#eae8e6","card":"#ffffff","border":"#d6d2d2","text":"#29272e","textMuted":"#6a656d","modo":"claro"},
    "quetzal": {"nombre":"Quetzal","primary":"#0e8c4a","primaryDark":"#0b733d","primaryDeeper":"#0d462a","accent":"#f2b0a8","bg":"#0d1814","bg2":"#14241e","bg3":"#1b2f29","card":"#14241e","border":"#254639","text":"#e6ece4","textMuted":"#8ba091","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "quetzalClaro": {"nombre":"Quetzal","primary":"#0c7b41","primaryDark":"#0a6535","primaryDeeper":"#063f21","accent":"#a97b76","bg":"#eff4ee","bg2":"#ffffff","bg3":"#dae5da","card":"#ffffff","border":"#bacebc","text":"#172420","textMuted":"#53625b","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "atitlan": {"nombre":"Atitlán","primary":"#2a6fa8","primaryDark":"#225b8a","primaryDeeper":"#1a3954","accent":"#bfdcf2","bg":"#10151d","bg2":"#18202b","bg3":"#202a39","card":"#18202b","border":"#2d3e54","text":"#e8eaeb","textMuted":"#909aa4","modo":"oscuro"},
    "atitlanClaro": {"nombre":"Atitlán","primary":"#256294","primaryDark":"#1e5079","primaryDeeper":"#13324c","accent":"#869aa9","bg":"#f1f3f3","bg2":"#ffffff","bg3":"#dde2e3","card":"#ffffff","border":"#bfc8cd","text":"#1a212b","textMuted":"#575d69","modo":"claro"},
    "volcan": {"nombre":"Volcán","primary":"#7a2e22","primaryDark":"#64261c","primaryDeeper":"#3e1b18","accent":"#f4b08a","bg":"#170f11","bg2":"#221719","bg3":"#2e1f22","card":"#221719","border":"#432c2e","text":"#ede5e2","textMuted":"#a08d89","modo":"oscuro"},
    "volcanClaro": {"nombre":"Volcán","primary":"#6b281e","primaryDark":"#582118","primaryDeeper":"#37150f","accent":"#ab7b61","bg":"#f5f0ec","bg2":"#ffffff","bg3":"#e5dcd6","card":"#ffffff","border":"#cebdb5","text":"#24191b","textMuted":"#635355","modo":"claro","estadosBase":{"aviso":"#5f6a00","peligro":"#9a1a8c"}},
    "maiz": {"nombre":"Maíz","primary":"#d8b830","primaryDark":"#b19727","primaryDeeper":"#68591e","accent":"#f6e6a8","bg":"#1f1b12","bg2":"#2e291b","bg3":"#3e3724","card":"#2e291b","border":"#5e5232","text":"#f4efe3","textMuted":"#b3a98c","modo":"oscuro","estadosBase":{"aviso":"#ff7a4a","peligro":"#f08ae0"}},
    "maizClaro": {"nombre":"Maíz","primary":"#bea22a","primaryDark":"#9c8423","primaryDeeper":"#615316","accent":"#aca176","bg":"#f9f7ed","bg2":"#ffffff","bg3":"#eeead7","card":"#ffffff","border":"#dfd6b7","text":"#2f291d","textMuted":"#716857","modo":"claro","estadosBase":{"aviso":"#a84800","peligro":"#9a1a8c"}},
    "amanecer": {"nombre":"Amanecer","primary":"#f08a60","primaryDark":"#c5714f","primaryDeeper":"#734533","accent":"#fbd8c4","bg":"#211716","bg2":"#312321","bg3":"#422f2d","card":"#312321","border":"#644640","text":"#f6ece6","textMuted":"#b8a096","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "amanecerClaro": {"nombre":"Amanecer","primary":"#d37954","primaryDark":"#ad6345","primaryDeeper":"#6c3e2b","accent":"#b09789","bg":"#faf4ef","bg2":"#ffffff","bg3":"#f1e5dc","card":"#ffffff","border":"#e3cdc0","text":"#322422","textMuted":"#75615e","modo":"claro","estadosBase":{"aviso":"#5f6a00","peligro":"#9a1a8c"}},
    "atardecer": {"nombre":"Atardecer","primary":"#b84a8a","primaryDark":"#973d71","primaryDeeper":"#5a2846","accent":"#f2c0d8","bg":"#1c121a","bg2":"#2a1b27","bg3":"#382434","card":"#2a1b27","border":"#55344b","text":"#f2e7e9","textMuted":"#ad939e","modo":"oscuro","estadosBase":{"peligro":"#ff7a45"}},
    "atardecerClaro": {"nombre":"Atardecer","primary":"#a24179","primaryDark":"#843563","primaryDeeper":"#53213e","accent":"#a98697","bg":"#f8f1f2","bg2":"#ffffff","bg3":"#ebdee0","card":"#ffffff","border":"#d9c2c8","text":"#2b1c27","textMuted":"#6c5865","modo":"claro"},
    "crepusculo": {"nombre":"Crepúsculo","primary":"#4d2386","primaryDark":"#3f1d6e","primaryDeeper":"#2a1645","accent":"#d4c0f0","bg":"#130e1a","bg2":"#1c1626","bg3":"#261d33","card":"#1c1626","border":"#37294a","text":"#eae4e9","textMuted":"#978b9d","modo":"oscuro"},
    "crepusculoClaro": {"nombre":"Crepúsculo","primary":"#441f76","primaryDark":"#371960","primaryDeeper":"#23103c","accent":"#9486a8","bg":"#f2eff1","bg2":"#ffffff","bg3":"#e1dbe0","card":"#ffffff","border":"#c6bbc7","text":"#1e1827","textMuted":"#5c5264","modo":"claro"},
    "nebulosa": {"nombre":"Nebulosa","primary":"#8c1a88","primaryDark":"#731570","primaryDeeper":"#461245","accent":"#f0b8e8","bg":"#180d1a","bg2":"#241527","bg3":"#311c33","card":"#241527","border":"#48264b","text":"#efe4e9","textMuted":"#a4899e","modo":"oscuro"},
    "nebulosaClaro": {"nombre":"Nebulosa","primary":"#7b1778","primaryDark":"#651362","primaryDeeper":"#3f0c3d","accent":"#a881a2","bg":"#f5eff1","bg2":"#ffffff","bg3":"#e7dae0","card":"#ffffff","border":"#d1b9c7","text":"#261627","textMuted":"#665064","modo":"claro"},
    "chicle": {"nombre":"Chicle","primary":"#f06cb8","primaryDark":"#c55997","primaryDeeper":"#73375b","accent":"#fcd0ea","bg":"#21151e","bg2":"#311f2d","bg3":"#422a3c","card":"#311f2d","border":"#643d58","text":"#f6eaec","textMuted":"#b89aa7","modo":"oscuro","estadosBase":{"peligro":"#ff6a30"}},
    "chicleClaro": {"nombre":"Chicle","primary":"#d35fa2","primaryDark":"#ad4e84","primaryDeeper":"#6c3153","accent":"#b092a4","bg":"#faf3f4","bg2":"#ffffff","bg3":"#f1e2e5","card":"#ffffff","border":"#e3c8d0","text":"#32202d","textMuted":"#755d6c","modo":"claro"},
    "algodon": {"nombre":"Algodón","primary":"#e89ac0","primaryDark":"#be7e9d","primaryDeeper":"#704c5f","accent":"#fae0ee","bg":"#21191f","bg2":"#30252e","bg3":"#40313d","card":"#30252e","border":"#624a5a","text":"#f5eded","textMuted":"#b6a3a9","modo":"oscuro","estadosBase":{"aviso":"#e8e050","peligro":"#ff7020"}},
    "algodonClaro": {"nombre":"Algodón","primary":"#cc88a9","primaryDark":"#a76f8a","primaryDeeper":"#684556","accent":"#af9da7","bg":"#faf5f4","bg2":"#ffffff","bg3":"#f0e6e6","card":"#ffffff","border":"#e1d0d1","text":"#31262e","textMuted":"#74646d","modo":"claro"},
    "limonada": {"nombre":"Limonada","primary":"#b8c832","primaryDark":"#97a429","primaryDeeper":"#5a611f","accent":"#eef2b0","bg":"#1c1d12","bg2":"#2a2b1b","bg3":"#383925","card":"#2a2b1b","border":"#555733","text":"#f2f0e3","textMuted":"#adac8c","modo":"oscuro","estadosBase":{"aviso":"#ff9a4a","peligro":"#f08ae0"}},
    "limonadaClaro": {"nombre":"Limonada","primary":"#a2b02c","primaryDark":"#849024","primaryDeeper":"#535a16","accent":"#a7a97b","bg":"#f8f8ed","bg2":"#ffffff","bg3":"#ebebd8","card":"#ffffff","border":"#d9d8b8","text":"#2b2b1d","textMuted":"#6c6a57","modo":"claro","estadosBase":{"aviso":"#a84800","peligro":"#9a1a8c"}},
    "regaliz": {"nombre":"Regaliz","primary":"#2a1a2e","primaryDark":"#221526","primaryDeeper":"#1a121d","accent":"#d8c0dc","bg":"#100d12","bg2":"#18151b","bg3":"#201c24","card":"#18151b","border":"#2d2632","text":"#e8e4e2","textMuted":"#90898c","modo":"oscuro"},
    "regalizClaro": {"nombre":"Regaliz","primary":"#251728","primaryDark":"#1e1321","primaryDeeper":"#130c15","accent":"#97869a","bg":"#f1efed","bg2":"#ffffff","bg3":"#dddad7","card":"#ffffff","border":"#bfb9b7","text":"#1a161c","textMuted":"#575057","modo":"claro"},
    "ceiba": {"nombre":"Ceiba","primary":"#4d7722","primaryDark":"#3f621c","primaryDeeper":"#2a3c18","accent":"#d4e6b0","bg":"#131611","bg2":"#1c2119","bg3":"#262b22","card":"#1c2119","border":"#37402e","text":"#eaeae2","textMuted":"#979c89","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "ceibaClaro": {"nombre":"Ceiba","primary":"#44691e","primaryDark":"#375618","primaryDeeper":"#23360f","accent":"#94a17b","bg":"#f2f3ec","bg2":"#ffffff","bg3":"#e1e3d6","card":"#ffffff","border":"#c6cab5","text":"#1e221b","textMuted":"#5c5e55","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "helecho": {"nombre":"Helecho","primary":"#3a9a2a","primaryDark":"#307e22","primaryDeeper":"#214c1b","accent":"#c8ecb8","bg":"#111911","bg2":"#1a251a","bg3":"#233123","card":"#1a251a","border":"#314a30","text":"#e9ede2","textMuted":"#94a38b","modo":"oscuro","estadosBase":{"exito":"#5cd0e8","info":"#a9a2f2"}},
    "helechoClaro": {"nombre":"Helecho","primary":"#338825","primaryDark":"#2a6f1e","primaryDeeper":"#1a4513","accent":"#8ca581","bg":"#f1f5ed","bg2":"#ffffff","bg3":"#dfe6d7","card":"#ffffff","border":"#c2d0b6","text":"#1c261c","textMuted":"#596456","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "bromelia": {"nombre":"Bromelia","primary":"#c060d0","primaryDark":"#9d4fab","primaryDeeper":"#5e3266","accent":"#f0d0f6","bg":"#1d1420","bg2":"#2b1e30","bg3":"#3a2840","card":"#2b1e30","border":"#573a5f","text":"#f2e9ee","textMuted":"#ae97ac","modo":"oscuro"},
    "bromeliaClaro": {"nombre":"Bromelia","primary":"#a954b7","primaryDark":"#8a4596","primaryDeeper":"#562b5e","accent":"#a892ac","bg":"#f8f2f5","bg2":"#ffffff","bg3":"#ece1e7","card":"#ffffff","border":"#dac6d4","text":"#2c1f30","textMuted":"#6e5b6f","modo":"claro"},
    "papagayo": {"nombre":"Papagayo","primary":"#22c84a","primaryDark":"#1ca43d","primaryDeeper":"#16612a","accent":"#c0f2cc","bg":"#0f1d14","bg2":"#172b1e","bg3":"#1f3929","card":"#172b1e","border":"#2b5739","text":"#e7f0e4","textMuted":"#8fac91","modo":"oscuro"},
    "papagayoClaro": {"nombre":"Papagayo","primary":"#1eb041","primaryDark":"#189035","primaryDeeper":"#0f5a21","accent":"#86a98f","bg":"#f0f8ee","bg2":"#ffffff","bg3":"#dcebda","card":"#ffffff","border":"#bed8bc","text":"#192b20","textMuted":"#566a5b","modo":"claro"},
    "ultramar": {"nombre":"Ultramar","primary":"#2424b8","primaryDark":"#1e1e97","primaryDeeper":"#17175b","accent":"#c0c4f4","bg":"#0f0e1e","bg2":"#17162d","bg3":"#1f1d3c","card":"#17162d","border":"#2b2958","text":"#e7e5ec","textMuted":"#8f8ba7","modo":"oscuro"},
    "ultramarClaro": {"nombre":"Ultramar","primary":"#2020a2","primaryDark":"#1a1a84","primaryDeeper":"#101053","accent":"#8689ab","bg":"#f0eff4","bg2":"#ffffff","bg3":"#dcdbe5","card":"#ffffff","border":"#bebbd0","text":"#19182d","textMuted":"#56526c","modo":"claro"},
    "purpura": {"nombre":"Púrpura","primary":"#9a1ab8","primaryDark":"#7e1597","primaryDeeper":"#4c125b","accent":"#ecc0f4","bg":"#1a0d1e","bg2":"#26152d","bg3":"#331c3c","card":"#26152d","border":"#4c2658","text":"#f0e4ec","textMuted":"#a789a7","modo":"oscuro"},
    "purpuraClaro": {"nombre":"Púrpura","primary":"#8817a2","primaryDark":"#6f1384","primaryDeeper":"#450c53","accent":"#a586ab","bg":"#f6eff4","bg2":"#ffffff","bg3":"#e8dae5","card":"#ffffff","border":"#d3b9d0","text":"#28162d","textMuted":"#68506c","modo":"claro"},
    "ocre": {"nombre":"Ocre","primary":"#8a7418","primaryDark":"#715f14","primaryDeeper":"#453b13","accent":"#f0e0a8","bg":"#181510","bg2":"#242018","bg3":"#302b20","card":"#242018","border":"#483f2b","text":"#eeeae1","textMuted":"#a49b87","modo":"oscuro"},
    "ocreClaro": {"nombre":"Ocre","primary":"#796615","primaryDark":"#635411","primaryDeeper":"#3e340b","accent":"#a89d76","bg":"#f5f3ec","bg2":"#ffffff","bg3":"#e7e3d5","card":"#ffffff","border":"#d1c9b3","text":"#26211a","textMuted":"#655e54","modo":"claro","estadosBase":{"peligro":"#9a1a8c"}},
    "verdigris": {"nombre":"Verdigrís","primary":"#2ec89a","primaryDark":"#26a47e","primaryDeeper":"#1c614e","accent":"#c4f2e4","bg":"#101d1c","bg2":"#182b29","bg3":"#213936","card":"#182b29","border":"#2e5750","text":"#e8f0ea","textMuted":"#91aca1","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "verdigrisClaro": {"nombre":"Verdigrís","primary":"#28b088","primaryDark":"#21906f","primaryDeeper":"#155a45","accent":"#89a9a0","bg":"#f1f8f2","bg2":"#ffffff","bg3":"#deebe2","card":"#ffffff","border":"#c0d8ca","text":"#1b2b29","textMuted":"#586a67","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "rosaviejo": {"nombre":"Rosa viejo","primary":"#b46464","primaryDark":"#945252","primaryDeeper":"#583435","accent":"#f2d0c8","bg":"#1c1417","bg2":"#2a1e22","bg3":"#38282d","card":"#2a1e22","border":"#543b41","text":"#f1e9e6","textMuted":"#ac9896","modo":"oscuro","estadosBase":{"peligro":"#f08ae0"}},
    "rosaviejoClaro": {"nombre":"Rosa viejo","primary":"#9e5858","primaryDark":"#824848","primaryDeeper":"#512d2d","accent":"#a9928c","bg":"#f7f2f0","bg2":"#ffffff","bg3":"#ebe1dd","card":"#ffffff","border":"#d8c6c1","text":"#2b1f23","textMuted":"#6c5c5f","modo":"claro"},
    "pasa": {"nombre":"Pasa","primary":"#91466b","primaryDark":"#773958","primaryDeeper":"#482638","accent":"#ecc8dc","bg":"#191117","bg2":"#251a23","bg3":"#32232e","card":"#251a23","border":"#4a3343","text":"#efe7e7","textMuted":"#a59298","modo":"oscuro","estadosBase":{"peligro":"#ff5a3a"}},
    "pasaClaro": {"nombre":"Pasa","primary":"#803e5e","primaryDark":"#68324d","primaryDeeper":"#412030","accent":"#a58c9a","bg":"#f6f1f0","bg2":"#ffffff","bg3":"#e7dedd","card":"#ffffff","border":"#d2c1c2","text":"#271c24","textMuted":"#665760","modo":"claro"},
    "caqui": {"nombre":"Caqui","primary":"#b0ae60","primaryDark":"#908f4f","primaryDeeper":"#565533","accent":"#eeecc4","bg":"#1c1b16","bg2":"#292821","bg3":"#37352d","card":"#292821","border":"#525040","text":"#f1eee6","textMuted":"#aba796","modo":"oscuro","estadosBase":{"exito":"#bde05a","aviso":"#e8e050"}},
    "caquiClaro": {"nombre":"Caqui","primary":"#9b9954","primaryDark":"#7f7d45","primaryDeeper":"#4f4e2b","accent":"#a7a589","bg":"#f7f6ef","bg2":"#ffffff","bg3":"#eae8dc","card":"#ffffff","border":"#d7d4c0","text":"#2a2822","textMuted":"#6b675e","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0","peligro":"#9a1a8c"}},
    "aciano": {"nombre":"Aciano","primary":"#4d77cb","primaryDark":"#3f62a6","primaryDeeper":"#2a3c64","accent":"#c8d8f4","bg":"#131620","bg2":"#1c212f","bg3":"#262b3f","card":"#1c212f","border":"#37405e","text":"#eaeaed","textMuted":"#979cab","modo":"oscuro"},
    "acianoClaro": {"nombre":"Aciano","primary":"#4469b3","primaryDark":"#375692","primaryDeeper":"#23365b","accent":"#8c97ab","bg":"#f2f3f5","bg2":"#ffffff","bg3":"#e1e3e7","card":"#ffffff","border":"#c6cad3","text":"#1e222f","textMuted":"#5c5e6e","modo":"claro"},
    "albahaca": {"nombre":"Albahaca","primary":"#3ad06a","primaryDark":"#30ab57","primaryDeeper":"#216438","accent":"#c8f4d4","bg":"#111e17","bg2":"#1a2c23","bg3":"#233b2e","card":"#1a2c23","border":"#315942","text":"#e9f1e7","textMuted":"#94ae98","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "albahacaClaro": {"nombre":"Albahaca","primary":"#33b75d","primaryDark":"#2a964c","primaryDeeper":"#1a5e30","accent":"#8cab94","bg":"#f1f8f0","bg2":"#ffffff","bg3":"#dfecdd","card":"#ffffff","border":"#c2dac2","text":"#1c2c24","textMuted":"#596c60","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "laurel": {"nombre":"Laurel","primary":"#5e6732","primaryDark":"#4d5429","primaryDeeper":"#31351f","accent":"#dce4b8","bg":"#141412","bg2":"#1e1f1b","bg3":"#292925","card":"#1e1f1b","border":"#3b3c33","text":"#ebe9e3","textMuted":"#9b998c","modo":"oscuro"},
    "laurelClaro": {"nombre":"Laurel","primary":"#535b2c","primaryDark":"#444a24","primaryDeeper":"#2a2e16","accent":"#9aa081","bg":"#f3f3ed","bg2":"#ffffff","bg3":"#e2e1d8","card":"#ffffff","border":"#c9c7b8","text":"#20201d","textMuted":"#5f5c57","modo":"claro","estadosBase":{"exito":"#2a5aa0","info":"#7a2a8a","aviso":"#a84800","peligro":"#9a1a8c"}},
    "romero": {"nombre":"Romero","primary":"#64a878","primaryDark":"#528a62","primaryDeeper":"#34523e","accent":"#cce8d4","bg":"#151a18","bg2":"#1f2724","bg3":"#2a3431","card":"#1f2724","border":"#3d4e46","text":"#eceee8","textMuted":"#9ca69a","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "romeroClaro": {"nombre":"Romero","primary":"#58946a","primaryDark":"#487956","primaryDeeper":"#2d4c36","accent":"#8fa294","bg":"#f3f6f1","bg2":"#ffffff","bg3":"#e3e8df","card":"#ffffff","border":"#cad3c4","text":"#212825","textMuted":"#606662","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "tomillo": {"nombre":"Tomillo","primary":"#94a070","primaryDark":"#79835c","primaryDeeper":"#4a4f3b","accent":"#e4ecc8","bg":"#191918","bg2":"#262623","bg3":"#32322f","card":"#262623","border":"#4b4c44","text":"#efede7","textMuted":"#a6a499","modo":"oscuro","estadosBase":{"exito":"#bde05a"}},
    "tomilloClaro": {"nombre":"Tomillo","primary":"#828d63","primaryDark":"#6b7351","primaryDeeper":"#434832","accent":"#a0a58c","bg":"#f6f6f0","bg2":"#ffffff","bg3":"#e8e7de","card":"#ffffff","border":"#d2d1c3","text":"#272724","textMuted":"#676461","modo":"claro","estadosBase":{"exito":"#0f6a80","info":"#4a3fa0"}},
    "jamaica": {"nombre":"Jamaica","primary":"#a01050","primaryDark":"#830d42","primaryDeeper":"#4f0e2c","accent":"#f4c0d4","bg":"#1a0c15","bg2":"#27131f","bg3":"#341a2a","card":"#27131f","border":"#4e233b","text":"#f0e3e5","textMuted":"#a88792","modo":"oscuro","estadosBase":{"peligro":"#ff5a3a"}},
    "jamaicaClaro": {"nombre":"Jamaica","primary":"#8d0e46","primaryDark":"#730c3a","primaryDeeper":"#480724","accent":"#ab8694","bg":"#f6eeef","bg2":"#ffffff","bg3":"#e9d9db","card":"#ffffff","border":"#d4b7bd","text":"#281520","textMuted":"#694f5c","modo":"claro"},
    "horchata": {"nombre":"Horchata","primary":"#ccb688","primaryDark":"#b4a583","primaryDeeper":"#6a6150","accent":"#f6ecd8","bg":"#201d1c","bg2":"#2f2c2a","bg3":"#3e3937","card":"#2f2c2a","border":"#5f5752","text":"#f4f0ea","textMuted":"#b4aca2","modo":"oscuro","estadosBase":{"exito":"#bde05a","aviso":"#e8e050","peligro":"#f08ae0"}},
    "horchataClaro": {"nombre":"Horchata","primary":"#c2b18d","primaryDark":"#9e9173","primaryDeeper":"#635a48","accent":"#aca597","bg":"#f9f8f3","bg2":"#ffffff","bg3":"#efebe3","card":"#ffffff","border":"#dfd9cb","text":"#302b2a","textMuted":"#726b68","modo":"claro","estadosBase":{"exito":"#506e00"}},
    "mora": {"nombre":"Mora","primary":"#7e1458","primaryDark":"#671048","primaryDeeper":"#401030","accent":"#e8bcd8","bg":"#170d16","bg2":"#231420","bg3":"#2e1b2b","card":"#231420","border":"#44253d","text":"#eee3e5","textMuted":"#a18894","modo":"oscuro"},
    "moraClaro": {"nombre":"Mora","primary":"#6f124d","primaryDark":"#5b0e3f","primaryDeeper":"#390928","accent":"#a28497","bg":"#f5eeef","bg2":"#ffffff","bg3":"#e6d9db","card":"#ffffff","border":"#ceb8be","text":"#241621","textMuted":"#64505d","modo":"claro"},
    "naranjada": {"nombre":"Naranjada","primary":"#f08a10","primaryDark":"#c5710d","primaryDeeper":"#73450f","accent":"#fcdcb4","bg":"#21170f","bg2":"#312317","bg3":"#422f1f","card":"#312317","border":"#644629","text":"#f6ece0","textMuted":"#b8a086","modo":"oscuro"},
    "naranjadaClaro": {"nombre":"Naranjada","primary":"#d3790e","primaryDark":"#ad630c","primaryDeeper":"#6c3e07","accent":"#b09a7e","bg":"#faf4eb","bg2":"#ffffff","bg3":"#f1e5d4","card":"#ffffff","border":"#e3cdb2","text":"#322419","textMuted":"#756152","modo":"claro","estadosBase":{"aviso":"#5f6a00"}}
  };

  // Colores que ya traen sus dos versiones hechas a mano: cada claro con el oscuro de su mismo tono (Antonio, 2026-10-30).
  // Los demás calculan la que les falta.
  const PARES = {
    vino: { oscuro: 'vino', claro: 'vinoClaro' }, dorado: { oscuro: 'dorado', claro: 'marfil' }, azulrey: { oscuro: 'azulrey', claro: 'plataclaro' },
    rosa: { oscuro: 'rosa', claro: 'pastel' }, esmeralda: { oscuro: 'esmeralda', claro: 'menta' }, naranja: { oscuro: 'naranja', claro: 'durazno' },
    violeta: { oscuro: 'violeta', claro: 'lila' }, carbon: { oscuro: 'carbon', claro: 'grismate' }, chocolate: { oscuro: 'chocolate', claro: 'cafe' },
    pizarra: { oscuro: 'pizarra', claro: 'grisclaro' }, azulcielo: { oscuro: 'azulcielo', claro: 'azulhielo' }, amarillosol: { oscuro: 'amarillosol', claro: 'amarilloclaro' },
    mostaza: { oscuro: 'mostaza', claro: 'arena' },
    bosque: { oscuro: 'bosque', claro: 'bosqueClaro' }, ingles: { oscuro: 'ingles', claro: 'inglesClaro' }, salvia: { oscuro: 'salvia', claro: 'salviaClaro' },
    oliva: { oscuro: 'oliva', claro: 'olivaClaro' }, jade: { oscuro: 'jade', claro: 'jadeClaro' }, pistacho: { oscuro: 'pistacho', claro: 'pistachoClaro' },
    eucalipto: { oscuro: 'eucalipto', claro: 'eucaliptoClaro' }, trebol: { oscuro: 'trebol', claro: 'trebolClaro' }, musgo: { oscuro: 'musgo', claro: 'musgoClaro' },
    rubi: { oscuro: 'rubi', claro: 'rubiClaro' }, coral: { oscuro: 'coral', claro: 'coralClaro' }, frambuesa: { oscuro: 'frambuesa', claro: 'frambuesaClaro' }, cereza: { oscuro: 'cereza', claro: 'cerezaClaro' },
    ciruela: { oscuro: 'ciruela', claro: 'ciruelaClaro' }, orquidea: { oscuro: 'orquidea', claro: 'orquideaClaro' }, indigo: { oscuro: 'indigo', claro: 'indigoClaro' }, berenjena: { oscuro: 'berenjena', claro: 'berenjenaClaro' },
    zafiro: { oscuro: 'zafiro', claro: 'zafiroClaro' }, turquesa: { oscuro: 'turquesa', claro: 'turquesaClaro' }, denim: { oscuro: 'denim', claro: 'denimClaro' }, glaciar: { oscuro: 'glaciar', claro: 'glaciarClaro' },
    caramelo: { oscuro: 'caramelo', claro: 'carameloClaro' }, canela: { oscuro: 'canela', claro: 'canelaClaro' }, ladrillo: { oscuro: 'ladrillo', claro: 'ladrilloClaro' }, miel: { oscuro: 'miel', claro: 'mielClaro' },
    topo: { oscuro: 'topo', claro: 'topoClaro' }, champan: { oscuro: 'champan', claro: 'champanClaro' }, perla: { oscuro: 'perla', claro: 'perlaClaro' }, humo: { oscuro: 'humo', claro: 'humoClaro' },
    melocoton: { oscuro: 'melocoton', claro: 'melocotonClaro' }, rosapalo: { oscuro: 'rosapalo', claro: 'rosapaloClaro' }, cielo: { oscuro: 'cielo', claro: 'cieloClaro' }, lavanda: { oscuro: 'lavanda', claro: 'lavandaClaro' },
    magenta: { oscuro: 'magenta', claro: 'magentaClaro' }, cian: { oscuro: 'cian', claro: 'cianClaro' }, ambar: { oscuro: 'ambar', claro: 'ambarClaro' }, electrico: { oscuro: 'electrico', claro: 'electricoClaro' },
    tinta: { oscuro: 'tinta', claro: 'tintaClaro' }, borgona: { oscuro: 'borgona', claro: 'borgonaClaro' }, cacao: { oscuro: 'cacao', claro: 'cacaoClaro' }, abismo: { oscuro: 'abismo', claro: 'abismoClaro' },
    peonia: { oscuro: 'peonia', claro: 'peoniaClaro' }, jacaranda: { oscuro: 'jacaranda', claro: 'jacarandaClaro' }, amapola: { oscuro: 'amapola', claro: 'amapolaClaro' }, hortensia: { oscuro: 'hortensia', claro: 'hortensiaClaro' },
    mandarina: { oscuro: 'mandarina', claro: 'mandarinaClaro' }, uva: { oscuro: 'uva', claro: 'uvaClaro' }, kiwi: { oscuro: 'kiwi', claro: 'kiwiClaro' }, guayaba: { oscuro: 'guayaba', claro: 'guayabaClaro' },
    espresso: { oscuro: 'espresso', claro: 'espressoClaro' }, capuchino: { oscuro: 'capuchino', claro: 'capuchinoClaro' }, moka: { oscuro: 'moka', claro: 'mokaClaro' }, latte: { oscuro: 'latte', claro: 'latteClaro' },
    acero: { oscuro: 'acero', claro: 'aceroClaro' }, cobre: { oscuro: 'cobre', claro: 'cobreClaro' }, bronce: { oscuro: 'bronce', claro: 'bronceClaro' }, obsidiana: { oscuro: 'obsidiana', claro: 'obsidianaClaro' },
    amatista: { oscuro: 'amatista', claro: 'amatistaClaro' }, topacio: { oscuro: 'topacio', claro: 'topacioClaro' }, opalo: { oscuro: 'opalo', claro: 'opaloClaro' }, granate: { oscuro: 'granate', claro: 'granateClaro' },
    marea: { oscuro: 'marea', claro: 'mareaClaro' }, laguna: { oscuro: 'laguna', claro: 'lagunaClaro' }, alga: { oscuro: 'alga', claro: 'algaClaro' }, brisa: { oscuro: 'brisa', claro: 'brisaClaro' },
    arcilla: { oscuro: 'arcilla', claro: 'arcillaClaro' }, desierto: { oscuro: 'desierto', claro: 'desiertoClaro' }, cactus: { oscuro: 'cactus', claro: 'cactusClaro' }, barro: { oscuro: 'barro', claro: 'barroClaro' },
    aurora: { oscuro: 'aurora', claro: 'auroraClaro' }, galaxia: { oscuro: 'galaxia', claro: 'galaxiaClaro' }, eclipse: { oscuro: 'eclipse', claro: 'eclipseClaro' }, luna: { oscuro: 'luna', claro: 'lunaClaro' },
    quetzal: { oscuro: 'quetzal', claro: 'quetzalClaro' }, atitlan: { oscuro: 'atitlan', claro: 'atitlanClaro' }, volcan: { oscuro: 'volcan', claro: 'volcanClaro' }, maiz: { oscuro: 'maiz', claro: 'maizClaro' },
    amanecer: { oscuro: 'amanecer', claro: 'amanecerClaro' }, atardecer: { oscuro: 'atardecer', claro: 'atardecerClaro' }, crepusculo: { oscuro: 'crepusculo', claro: 'crepusculoClaro' }, nebulosa: { oscuro: 'nebulosa', claro: 'nebulosaClaro' },
    chicle: { oscuro: 'chicle', claro: 'chicleClaro' }, algodon: { oscuro: 'algodon', claro: 'algodonClaro' }, limonada: { oscuro: 'limonada', claro: 'limonadaClaro' }, regaliz: { oscuro: 'regaliz', claro: 'regalizClaro' },
    ceiba: { oscuro: 'ceiba', claro: 'ceibaClaro' }, helecho: { oscuro: 'helecho', claro: 'helechoClaro' }, bromelia: { oscuro: 'bromelia', claro: 'bromeliaClaro' }, papagayo: { oscuro: 'papagayo', claro: 'papagayoClaro' },
    ultramar: { oscuro: 'ultramar', claro: 'ultramarClaro' }, purpura: { oscuro: 'purpura', claro: 'purpuraClaro' }, ocre: { oscuro: 'ocre', claro: 'ocreClaro' }, verdigris: { oscuro: 'verdigris', claro: 'verdigrisClaro' },
    rosaviejo: { oscuro: 'rosaviejo', claro: 'rosaviejoClaro' }, pasa: { oscuro: 'pasa', claro: 'pasaClaro' }, caqui: { oscuro: 'caqui', claro: 'caquiClaro' }, aciano: { oscuro: 'aciano', claro: 'acianoClaro' },
    albahaca: { oscuro: 'albahaca', claro: 'albahacaClaro' }, laurel: { oscuro: 'laurel', claro: 'laurelClaro' }, romero: { oscuro: 'romero', claro: 'romeroClaro' }, tomillo: { oscuro: 'tomillo', claro: 'tomilloClaro' },
    jamaica: { oscuro: 'jamaica', claro: 'jamaicaClaro' }, horchata: { oscuro: 'horchata', claro: 'horchataClaro' }, mora: { oscuro: 'mora', claro: 'moraClaro' }, naranjada: { oscuro: 'naranjada', claro: 'naranjadaClaro' }
  };
  const DE_PAR = {}; Object.keys(PARES).forEach(k => { if (PARES[k].claro !== k) DE_PAR[PARES[k].claro] = k; });
  const COLORES = Object.keys(TEMAS).filter(k => !DE_PAR[k]);
  const nombreBase = k => TEMAS[k].nombre.replace(/\s*·\s*(Claro|Oscuro)$/i, '');

  const CLAVE_GUARDADA = 'monterroso.tema', CLAVE_MODO = 'monterroso.modo';
  const POR_DEFECTO = 'vino';   // Vino oscuro, como AuditOS (decisión 2026-10-27)

  const leerDe = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardarEn = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento: no pasa nada */ } };

  // ── Color: mezclas y contraste (WCAG) ──
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mezcla = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); }; // t = cuánto de b
  function luminancia(h) {
    const c = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const contraste = (a, b) => { const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // Acerca un color a blanco o a negro (sin cambiar su tono) hasta que se lea sobre el fondo
  function hastaContraste(c, fondo, min) {
    const hacia = luminancia(fondo) > 0.4 ? '#000000' : '#ffffff';
    for (let i = 0; i < 60 && contraste(c, fondo) < min; i++) c = mezcla(c, hacia, 0.06);
    return c;
  }

  // La versión que no venía hecha: mismo color principal y acento, fondo y letra del otro modo
  function calcular(t, modo) {
    const tinte = t.primary, v = { nombre: t.nombre, modo };
    if (modo === 'oscuro') {
      Object.assign(v, { bg: mezcla(tinte, '#0c0c0f', 0.9), bg2: mezcla(tinte, '#141418', 0.86), bg3: mezcla(tinte, '#1d1d22', 0.82) });
      v.card = v.bg2; v.border = mezcla(tinte, '#2c2c32', 0.66);
      v.text = hastaContraste(mezcla(tinte, '#f5f2ee', 0.92), v.bg2, 12);
      v.textMuted = hastaContraste(mezcla(tinte, '#a9a4a0', 0.82), v.bg2, 4.6);
      // El principal es el fondo de los botones: si es muy oscuro se aclara un poco para que se distinga del fondo
      v.primary = hastaContraste(t.primary, v.bg, 2.2); v.primaryDark = mezcla(v.primary, '#000000', 0.18); v.primaryDeeper = mezcla(v.primary, v.bg, 0.62);
      v.accent = hastaContraste(t.accent, v.bg2, 4.6);
    } else {
      Object.assign(v, { bg: mezcla(tinte, '#fbfaf8', 0.94), bg2: '#ffffff', bg3: mezcla(tinte, '#f2f0ec', 0.9) });
      v.card = '#ffffff'; v.border = mezcla(tinte, '#e1ddd6', 0.8);
      v.text = hastaContraste(mezcla(tinte, '#17151b', 0.88), v.bg, 12);
      v.textMuted = hastaContraste(mezcla(tinte, '#615c62', 0.85), v.bg, 4.6);
      // En claro el principal también es letra (títulos, enlaces): se oscurece hasta que se lea sobre el fondo
      v.primary = hastaContraste(t.primary, v.bg, 4.6); v.primaryDark = mezcla(v.primary, '#000000', 0.18);
      v.primaryDeeper = luminancia(t.primaryDeeper) < 0.08 ? t.primaryDeeper : hastaContraste(mezcla(v.primary, '#000000', 0.35), '#ffffff', 7);
      v.accent = hastaContraste(t.accent, v.bg, 3);
    }
    return v;
  }
  // ── Tono (HSL) para separar los colores de estado del color del tema ──
  function aHsl(h) { let [r, g, b] = rgb(h).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, ss = 0;
    if (mx !== mn) { const d = mx - mn; ss = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
    return [hh, ss, l]; }
  function deHsl(hh, ss, l) { hh = ((hh % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * ss, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = hh < 60 ? [c, x, 0] : hh < 120 ? [x, c, 0] : hh < 180 ? [0, c, x] : hh < 240 ? [0, x, c] : hh < 300 ? [x, 0, c] : [c, 0, x];
    return hex([r, g, b].map(v => (v + m) * 255)); }
  const distTono = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  // Verde hecho, ámbar aviso, rojo urgente, azul info (los de monterroso-tokens.css)
  const ESTADOS = { claro: { exito: '#2a7353', aviso: '#8a5a0f', peligro: '#b3261e', info: '#2f5d8a' }, oscuro: { exito: '#5cc49a', aviso: '#e0b04f', peligro: '#f07b72', info: '#7fb0e0' } };
  // Si el color del tema tiene casi el mismo tono que un estado (Esmeralda y «hecho», Lava y «urgente»), el estado gira su tono
  // para distinguirse; y siempre se lee sobre el fondo. Vino queda como lo diseñó la firma.
  function estadosDe(v, color) {
    const propios = v.estadosBase || {}, base = Object.assign({}, ESTADOS[v.modo], propios), out = {}, [hp, sp] = aHsl(v.primary), fondo = v.modo === 'claro' ? v.bg : v.bg2;
    Object.keys(base).forEach(k => { let c = base[k];
      if (color !== 'vino' && !propios[k]) { let [h, s2, l] = aHsl(c);
        const d = distTono(h, hp); if (sp > 0.22 && d < 26) { const lado = (((h - hp) % 360) + 360) % 360 < 180 ? 1 : -1, nh = h + lado * Math.min(20, 30 - d);
          // No se gira si quedaría pegado a otro estado (p. ej. el ámbar de aviso hacia el rojo de urgente con Amarillo Sol)
          if (!Object.keys(base).some(o => o !== k && distTono(nh, aHsl(base[o])[0]) < 24)) h = nh; }
        c = deHsl(h, Math.min(1, s2 * 1.08), l); }
      out[k] = hastaContraste(c, fondo, 4.6); });
    return out;
  }
  // Grupos para elegir el color en Apariencia
  const GRUPOS = [
    ['Clásicos', ['vino', 'dorado', 'azulrey', 'azulmarino', 'pizarra', 'carbon', 'chocolate', 'mostaza']],
    ['Verdes', ['eucalipto', 'bosque', 'ingles', 'salvia', 'oliva', 'jade', 'pistacho', 'trebol', 'musgo', 'esmeralda', 'olivini', 'teal', 'petroleo', 'aqua']],
    ['Rojos y rosas', ['rubi', 'coral', 'frambuesa', 'cereza']],
    ['Morados', ['ciruela', 'orquidea', 'indigo', 'berenjena']],
    ['Azules y turquesas', ['zafiro', 'turquesa', 'denim', 'glaciar']],
    ['Cálidos y tierras', ['caramelo', 'canela', 'ladrillo', 'miel']],
    ['Neutros elegantes', ['topo', 'champan', 'perla', 'humo']],
    ['Pasteles', ['melocoton', 'rosapalo', 'cielo', 'lavanda']],
    ['Intensos', ['magenta', 'cian', 'ambar', 'electrico']],
    ['Profundos', ['tinta', 'borgona', 'cacao', 'abismo']],
    ['Flores', ['peonia', 'jacaranda', 'amapola', 'hortensia']],
    ['Frutas', ['mandarina', 'uva', 'kiwi', 'guayaba']],
    ['Cafetería', ['espresso', 'capuchino', 'moka', 'latte']],
    ['Metales y piedras', ['acero', 'cobre', 'bronce', 'obsidiana']],
    ['Joyas', ['amatista', 'topacio', 'opalo', 'granate']],
    ['Océano', ['marea', 'laguna', 'alga', 'brisa']],
    ['Tierra', ['arcilla', 'desierto', 'cactus', 'barro']],
    ['Noche', ['aurora', 'galaxia', 'eclipse', 'luna']],
    ['Guatemala', ['quetzal', 'atitlan', 'volcan', 'maiz']],
    ['Cielo', ['amanecer', 'atardecer', 'crepusculo', 'nebulosa']],
    ['Dulces', ['chicle', 'algodon', 'limonada', 'regaliz']],
    ['Selva', ['ceiba', 'helecho', 'bromelia', 'papagayo']],
    ['Pigmentos', ['ultramar', 'purpura', 'ocre', 'verdigris']],
    ['Antiguos', ['rosaviejo', 'pasa', 'caqui', 'aciano']],
    ['Hierbas', ['albahaca', 'laurel', 'romero', 'tomillo']],
    ['Bebidas', ['jamaica', 'horchata', 'mora', 'naranjada']],
    ['Suaves', ['rosa', 'naranja', 'violeta', 'azulcielo', 'amarillosol', 'terracota', 'grafito', 'medianoche']],
    ['Vivos', ['cyberpunk', 'lava', 'limon', 'negropuro']]
  ];
  const cache = {};
  function version(clave, modo) {
    const color = DE_PAR[clave] || (TEMAS[clave] ? clave : POR_DEFECTO);
    modo = modo === 'claro' ? 'claro' : 'oscuro';
    const k = color + ':' + modo; if (cache[k]) return cache[k];
    const par = PARES[color], hecho = par ? TEMAS[par[modo]] : TEMAS[color].modo === modo ? TEMAS[color] : null;
    const v = Object.assign(hecho ? Object.assign({}, hecho) : calcular(TEMAS[color], modo), { nombre: hecho && par ? nombreBase(par[modo]) : nombreBase(color), color, modo, calculada: !hecho });
    // Nombre para elegir el color: los dos nombres si cada versión tiene el suyo («Marfil Oficina · Dorado Formal»)
    v.par = par && nombreBase(par.claro) !== nombreBase(par.oscuro) ? nombreBase(par.claro) + ' · ' + nombreBase(par.oscuro) : nombreBase(color);
    // En todas: la letra gris se lee sobre el fondo y la tarjeta (AA), y el texto de los botones se lee sobre el principal
    v.textMuted = hastaContraste(hastaContraste(v.textMuted, v.bg, 4.6), v.bg2, 4.6);
    for (let i = 0; i < 20 && Math.max(contraste('#ffffff', v.primary), contraste('#1a1414', v.primary)) < 4.6; i++) v.primary = mezcla(v.primary, luminancia(v.primary) > 0.18 ? '#000000' : '#ffffff', 0.05);
    // Letra con el color del tema: el mismo tono, más oscuro en claro o más claro en oscuro, para que se lea (títulos, enlaces, lo marcado)
    const fondoTxt = v.modo === 'claro' ? v.bg : v.bg2;
    v.primaryTexto = hastaContraste(hastaContraste(v.primary, fondoTxt, 4.6), v.card || fondoTxt, 4.6);
    v.resaltado = color === 'vino' ? (v.modo === 'oscuro' ? '#b85c6e' : v.primary) : v.modo === 'oscuro' ? hastaContraste(mezcla(v.primary, '#ffffff', 0.25), v.bg2, 4.6) : v.primaryTexto;
    v.estados = estadosDe(v, color);
    leible(v);
    return (cache[k] = v);
  }

  // Que ninguna letra pierda su lectura (Antonio, 2026-10-31): cada letra se mide contra todas las superficies donde va
  // (fondo, tarjeta, fondo gris, chips con tinte del tema o de su estado), no solo contra el fondo.
  const mejorSobre = c => contraste('#ffffff', c) >= contraste('#1a1414', c) ? '#ffffff' : '#1a1414';
  function leible(v) {
    const hacia = v.modo === 'claro' ? '#000000' : '#ffffff', pT = v.modo === 'claro' ? 0.10 : 0.26, pE = v.modo === 'claro' ? 0.12 : 0.18;
    const empujar = (c, fondos, min) => { for (let i = 0; i < 80 && fondos.some(f => contraste(c, f) < min); i++) c = mezcla(c, hacia, 0.04); return c; };
    // (los tintes: chips y lo marcado del menú, 16 %)
    const lisos = [v.bg, v.bg2, v.bg3, v.card || v.bg2], tinte = c => [].concat(...[pT, 0.16].map(p => [mezcla(v.bg, c, p), mezcla(v.bg2, c, p), mezcla(v.bg3, c, p)]));
    // Cada estado se lee sobre su propio chip (verde sobre verde suave, etc.)
    Object.keys(v.estados).forEach(k => { let c = v.estados[k];
      for (let i = 0; i < 40; i++) { const f = [v.bg2, v.bg3].map(b => mezcla(b, c, pE)).concat([v.bg2, v.bg3].map(b => mezcla(b, c, 0.22))); if (f.every(x => contraste(c, x) >= 4.6)) break; c = mezcla(c, hacia, 0.04); }
      v.estados[k] = c; });
    const chipsEstado = [].concat(...Object.keys(v.estados).map(k => [mezcla(v.bg2, v.estados[k], pE), mezcla(v.bg3, v.estados[k], pE)]));
    const todas = lisos.concat(tinte(v.primary), chipsEstado);
    v.text = empujar(v.text, todas, 7);
    v.textMuted = empujar(v.textMuted, todas, 4.75);   // un poco más: también se usa en campos con su propio fondo
    v.primaryTexto = empujar(v.primaryTexto, lisos.concat(tinte(v.primary)), 4.6);
    v.accentTexto = empujar(v.accent, lisos.concat(tinte(v.primary)), 4.6);
    v.resaltado = empujar(v.resaltado, lisos.concat(tinte(v.primary)), 4.6);
    // Letra sobre lo que va relleno de color: blanca u oscura, la que más se lea
    v.sobre = { primary: mejorSobre(v.primary), accent: mejorSobre(v.accent), lateral: luminancia(v.primaryDeeper) > 0.2 ? '#151111' : '#f4ebe2' };
    if (contraste(v.sobre.lateral, v.primaryDeeper) < 4.6) v.sobre.lateral = mejorSobre(v.primaryDeeper);
    Object.keys(v.estados).forEach(k => { v.sobre[k] = mejorSobre(v.estados[k]); });
    // Lo seleccionado con el mouse: fondo del color del tema y la letra que se lea encima
    // (con un tema muy claro sobre oscuro, como Limón, el fondo se suaviza hasta que la letra se lea)
    for (let p = v.modo === 'claro' ? 0.24 : 0.5; p > 0.05; p -= 0.04) {
      v.selFondo = mezcla(v.bg2, v.primary, p); v.selTexto = contraste(v.text, v.selFondo) >= 7 ? v.text : mejorSobre(v.selFondo);
      if (contraste(v.selTexto, v.selFondo) >= 7) break; }
  }
  // Todas las variables de un tema (las usan aplicar y la vista previa)
  function varsDe(t) {
    const m = {
      '--primary': t.primary, '--primary-dark': t.primaryDark, '--primary-deeper': t.primaryDeeper,
      '--accent': t.accent, '--bg': t.bg, '--bg2': t.bg2, '--bg3': t.bg3, '--card': t.card,
      '--border': t.border, '--text': t.text, '--text-muted': t.textMuted,
      '--primary-texto': t.primaryTexto, '--accent-texto': t.accentTexto, '--vino-suave': t.resaltado,
      '--sobre-primary': t.sobre.primary, '--sobre-accent': t.sobre.accent, '--sobre-lateral': t.sobre.lateral,
      '--sel-fondo': t.selFondo, '--sel-texto': t.selTexto
    };
    Object.keys(t.estados).forEach(k => { m['--' + k] = t.estados[k]; m['--sobre-' + k] = t.sobre[k];
      m['--' + k + '-fondo'] = 'color-mix(in srgb, ' + t.estados[k] + ' ' + (t.modo === 'claro' ? 12 : 18) + '%, transparent)'; });
    return m;
  }

  // Tamaño de letra de la pantalla (por usuario). Solo la pantalla: los estados financieros, PDF y todo lo exportable
  // se arman en su propio documento con la letra de la firma, y al imprimir se vuelve al tamaño normal.
  const LETRAS = { normal: 'Normal', grande: 'Grande', mayor: 'Más grande' };
  let letraPref = 'normal';
  const oscuroEquipo = () => !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  let pref = null;   // 'claro' | 'oscuro' | 'auto'

  // aplicar(color, modo): el modo es 'claro', 'oscuro' o 'auto'; si no se dice, se queda el que ya estaba.
  // Las claves viejas siguen sirviendo: 'vinoClaro' = Vino en claro.
  function aplicar(clave, modo, op) {
    op = op || {};
    if (clave && String(clave).includes(':')) { const p = String(clave).split(':'); clave = p[0]; modo = modo || p[1]; }
    let color = DE_PAR[clave] || (TEMAS[clave] ? clave : POR_DEFECTO);
    if (!modo && DE_PAR[clave]) modo = 'claro';
    pref = ['claro', 'oscuro', 'auto'].includes(modo) ? modo : pref || (TEMAS[clave] ? TEMAS[clave].modo : 'oscuro');
    const enAuto = !!(autoCfg && autoCfg.on) && !!(op.auto || op.base);
    let guardado = color;
    if (enAuto) { if (op.base) color = colorDeHora(autoCfg); else guardado = leerDe(CLAVE_GUARDADA) || color; }
    const efectivo = pref === 'auto' ? (oscuroEquipo() ? 'oscuro' : 'claro') : pref, t = version(color, efectivo);
    const r = document.documentElement, mapa = varsDe(t);
    for (const v in mapa) r.style.setProperty(v, mapa[v]);
    r.dataset.tema = color;
    r.dataset.modo = efectivo;
    r.dataset.modoElegido = pref;
    r.style.colorScheme = efectivo === 'claro' ? 'light' : 'dark';
    guardarEn(CLAVE_GUARDADA, guardado); guardarEn(CLAVE_MODO, pref);
    document.dispatchEvent(new CustomEvent('monterroso:tema', { detail: { clave: color, guardado, auto: enAuto, modo: pref, efectivo, tema: t, letra: letraPref } }));
  }
  function letra(n) {
    letraPref = LETRAS[n] ? n : 'normal'; document.documentElement.dataset.letra = letraPref; guardarEn('monterroso.letra', letraPref);
    const r = document.documentElement; document.dispatchEvent(new CustomEvent('monterroso:tema', { detail: { clave: r.dataset.tema, modo: pref, efectivo: r.dataset.modo, tema: version(r.dataset.tema, r.dataset.modo), letra: letraPref } }));
  }

  function alternarModo() { aplicar(document.documentElement.dataset.tema, document.documentElement.dataset.modo === 'claro' ? 'oscuro' : 'claro', { auto: true }); }

  // En «Automático» el ERP cambia solo cuando el equipo pasa de claro a oscuro
  if (window.matchMedia) { const mq = window.matchMedia('(prefers-color-scheme: dark)'), alCambiar = () => { if (pref === 'auto') aplicar(document.documentElement.dataset.tema, 'auto', { auto: true }); };
    if (mq.addEventListener) mq.addEventListener('change', alCambiar); else if (mq.addListener) mq.addListener(alCambiar); }

  // Vista previa al pasar el mouse: pinta el color sin guardarlo ni avisar; vistaPrevia(null) vuelve al elegido
  const CLAVE_AUTO = 'monterroso.colorAuto', CADAS_AUTO = [15, 30, 60, 120, 240], periodo = cfg => ((cfg && cfg.cada) || 60) * 60000;
  let autoCfg = null, autoT = null, estiloFundido = null, fundidoT = null;
  const normalAuto = c => (c && typeof c === 'object' ? { on: !!c.on, colores: (Array.isArray(c.colores) ? c.colores : []).filter((k, i, l) => COLORES.includes(k) && l.indexOf(k) === i), cada: CADAS_AUTO.includes(Number(c.cada)) ? Number(c.cada) : 60 } : null);
  const leerAuto = () => { try { return normalAuto(JSON.parse(leerDe(CLAVE_AUTO) || 'null')); } catch (e) { return null; } };
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  function colorDeHora(cfg, cuando) {
    const l = cfg && cfg.colores && cfg.colores.length ? cfg.colores : COLORES, n = l.length, h = Math.floor((cuando == null ? Date.now() : cuando) / periodo(cfg));
    if (n < 2) return l[0] || POR_DEFECTO;
    const paso = [7, 5, 3, 1].find(p => p % n && mcd(p, n) === 1);
    return l[(h * paso) % n];
  }
  function ocupado() {
    const d = document, a = d.activeElement;
    return !!(d.querySelector('[aria-modal="true"], dialog[open], .erp-hoja-fondo, .m-modal-fondo') || (a && a !== d.body && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))));
  }
  function conFundido(hacer) {
    const r = document.documentElement;
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.head || !document.body) { hacer(); return; }
    if (!estiloFundido) { estiloFundido = document.createElement('style'); estiloFundido.textContent = ':root[data-tema-fundido], :root[data-tema-fundido] *, :root[data-tema-fundido] *::before, :root[data-tema-fundido] *::after { transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, box-shadow !important; transition-duration: 1500ms !important; transition-timing-function: cubic-bezier(0.23, 1, 0.32, 1) !important; transition-delay: 0s !important; } @media print { :root[data-tema-fundido] * { transition: none !important; } }'; document.head.appendChild(estiloFundido); }
    clearTimeout(fundidoT); r.setAttribute('data-tema-fundido', ''); void document.body.offsetWidth;
    hacer();
    fundidoT = setTimeout(() => r.removeAttribute('data-tema-fundido'), 1700);
  }
  function programarAuto() {
    clearTimeout(autoT); autoT = null;
    if (autoCfg && autoCfg.on) autoT = setTimeout(revisarAuto, periodo(autoCfg) - (Date.now() % periodo(autoCfg)) + 400);
  }
  function revisarAuto() {
    clearTimeout(autoT); autoT = null;
    if (!autoCfg || !autoCfg.on || document.hidden) return;
    const k = colorDeHora(autoCfg);
    if (k !== document.documentElement.dataset.tema) { if (ocupado()) { autoT = setTimeout(revisarAuto, 30000); return; } conFundido(() => aplicar(k, undefined, { auto: true })); }
    programarAuto();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revisarAuto(); });
  function auto(cfg, op) {
    if (cfg === undefined) return autoCfg ? { on: autoCfg.on, colores: autoCfg.colores.slice(), cada: autoCfg.cada } : { on: false, colores: [], cada: 60 };
    op = op || {};
    const antes = !!(autoCfg && autoCfg.on);
    autoCfg = normalAuto(cfg); guardarEn(CLAVE_AUTO, JSON.stringify(autoCfg || { on: false, colores: [] }));
    const ahora = !!(autoCfg && autoCfg.on);
    if (op.aplicar !== false) {
      if (ahora && !antes) conFundido(() => aplicar(colorDeHora(autoCfg), undefined, { auto: true }));
      else if (!ahora && antes) { const base = leerDe(CLAVE_GUARDADA) || POR_DEFECTO; if (base !== document.documentElement.dataset.tema) conFundido(() => aplicar(base)); }
    }
    programarAuto();
    return auto();
  }
  function siguienteAuto() {
    if (!autoCfg || !autoCfg.on) return null;
    const p = periodo(autoCfg), en = (Math.floor(Date.now() / p) + 1) * p;
    return { color: colorDeHora(autoCfg, en), en, ahora: colorDeHora(autoCfg) };
  }

  let previo = null;
  function vistaPrevia(color) {
    const r = document.documentElement;
    if (!color) { if (previo) { previo.forEach(([k, v]) => (v ? r.style.setProperty(k, v) : r.style.removeProperty(k))); r.dataset.modo = previo.modo; r.style.colorScheme = previo.esquema; previo = null; } return; }
    const efectivo = r.dataset.modo, t = version(color, efectivo);
    if (!previo) { previo = VARS.map(k => [k, r.style.getPropertyValue(k)]); previo.modo = r.dataset.modo; previo.esquema = r.style.colorScheme; }
    const val = varsDe(t);
    Object.keys(val).forEach(k => r.style.setProperty(k, val[k]));
  }
  const VARS = Object.keys(varsDe(version(POR_DEFECTO, 'oscuro')));

  window.MonterrosoTema = { TEMAS, COLORES, GRUPOS, VARS, LETRAS, version, aplicar, alternarModo, vistaPrevia, letra, letraActual: () => letraPref, contraste, auto, siguienteAuto, CADAS_AUTO,
    actual: () => document.documentElement.dataset.tema, modo: () => pref, efectivo: () => document.documentElement.dataset.modo };

  letraPref = LETRAS[leerDe('monterroso.letra')] ? leerDe('monterroso.letra') : 'normal'; document.documentElement.dataset.letra = letraPref;
  const guardado = leerDe(CLAVE_GUARDADA) || POR_DEFECTO, modoGuardado = leerDe(CLAVE_MODO);
  autoCfg = leerAuto();
  aplicar(guardado, modoGuardado || undefined, { base: true });
  programarAuto();
})();
