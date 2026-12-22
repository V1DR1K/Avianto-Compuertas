export const palette={Rojo:'#ea2119',Azul:'#135abb','Azul oscuro':'#0a3489',Blanco:'#f4f4f1',Negro:'#222226',Gris:'#848588',Amarillo:'#ffcf05',Naranja:'#fa7406','Verde lima':'#8cda22','Verde oliva':'#75862a',Verde:'#0aa04d',Violeta:'#903db4'}
export const catalog={
 1500:{Rojo:67,Azul:62,'Verde lima':68,Amarillo:61,Naranja:65,Violeta:69,Gris:64,Negro:66,Blanco:63},
 1800:{Rojo:76,Azul:79,Verde:77,Amarillo:78,Naranja:71,Negro:72,Blanco:70},
 2340:{Rojo:89,Azul:84,'Azul oscuro':83,'Verde lima':91,'Verde oliva':90,Amarillo:92,Naranja:87,Negro:88,Blanco:86}
}
const R='Trasera',L='Lateral',wide=[780,520],portrait=[416,520]
const cab=[[L,245,245,433,245,433,293,245,293]]
export const trucks=[
 [2,'Atardecer · Cabina blanca',wide,[[R,446,227,738,227,738,322,446,328],[L,205,226,274,227,274,306,205,299],[L,274,227,446,227,446,328,274,306]]],
 [0,'Ruta · Cielo despejado',wide,[[R,86,208,381,205,381,329,86,308],[L,381,205,514,205,514,293,381,329],[L,514,205,604,206,604,272,514,293],[L,604,206,721,207,721,256,604,272]]],
 [1,'Atardecer · Cabina negra',wide,[[L,250,239,500,239,500,316,250,315],[L,500,239,745,239,745,316,500,316]]],
 [3,'Ruta · Cabina blanca',wide,[[R,39,240,296,240,296,344,39,337],[L,296,240,497,241,497,308,296,344],[L,497,241,584,242,584,290,497,308]]],
 [4,'Galpón · Imagen ilustrativa con marca de IA',[810,456],[[R,74,146,415,117,415,268,74,256],[L,415,117,586,162,586,251,415,268],[L,586,162,638,182,638,245,586,251]]],
 [141,'Ruta · Vista trasera derecha',portrait,[[R,260,241,394,241,394,301,260,309],[L,102,243,159,242,159,293,102,284],[L,159,242,260,241,260,309,159,293]]],
 [9,'Ruta · Vista trasera izquierda',portrait,[[R,22,241,155,241,155,310,22,302],[L,155,241,256,242,256,293,155,310],[L,256,242,311,243,311,284,256,293]]],
 [139,'Campo · Vista de la culata',portrait,[[R,112,172,305,172,305,258,112,270],[L,-37,173,112,172,112,270,-37,249]]],
 [140,'Curva · Vista delantera',portrait,[[L,301,174,384,173,384,248,301,234],[L,384,173,532,171,532,275,384,248]]],
 ...[[10,'Atardecer · Azul'],[26,'Atardecer · Blanco'],[156,'Atardecer · Violeta'],[142,'Playa de maniobras · Rojo'],[157,'Playa de maniobras · Violeta'],[170,'Playa de maniobras · Verde']].map(([id,title])=>[id,title,portrait,cab])
].map(([id,title,size,faces])=>({id,title,size,faces}))
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a)
export const galleries={
 'Taller':[96,47,100,114,51,34,37,48,57,94,95,97,98,99,23,...range(42,46),...range(49,50),...range(52,56),58,59],
 '1500':[60,...range(61,69)],
 '1800':[82,74,75,81,80,73,76,70,71,72,77,78,79],
 '2340':[112,111,113,93,89,91,84,83,85,86,87,88,90,92,...range(101,110)],
 'Detalles':[144,152,151,148,125,126,11,12,13,14,15,17,18,19,21,28,35,36,39,117,119,120,145,146,149,150,159,161,162,163,164,165,166],
 'Colores':[33,24,153,171,40,123,124,5,6,7,8,16,20,22,25,27,29,30,31,32,38,41,115,116,118,121,122,137,138,143,147,154,155,158,160,167,168,169],
 'Camiones':trucks.map(t=>t.id)
}
export const features=[
 ['Portacandado','La placa negra se fija con cuatro tornillos. En esta vista podés ver el ojal de cierre y su posición entre los refuerzos.',144],
 ['Herrajes superiores','Los herrajes curvos sobresalen en los extremos del borde superior. Mirá cómo se encuentran con el marco en la foto de montaje.',152],
 ['Bisagras inferiores','Tres apoyos distribuidos en la base forman el eje de giro de la compuerta.',148],
 ['Panel reforzado','Los nervios horizontales y los dos refuerzos verticales forman parte del cuerpo plástico. El corte muestra el perfil interior.',37],
 ['Logotipo personalizado','El espacio central permite integrar una marca al panel. Consultanos por las opciones de personalización.',100]
]
