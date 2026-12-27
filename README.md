# Portal de socios · Club Astur Classic · V7

## Instalación (primero Apps Script, después GitHub)

1. En el proyecto de Apps Script del portal de socios, conservar las propiedades
   SPREADSHEET_ID y TEMPORADA_TOKENS y el activador anual de V5.2.
   Sustituir Código.gs por el contenido del archivo separado Codigo_socios_V7.txt.
2. Guardar y seleccionar prepararPortalV7 en el desplegable del editor. Ejecutar.
   Debe informar de 200 preguntas activas, bloques 20 / 40 / 30 / 40 / 50 / 20,
   de Sugerencias y de Generaciones PRO preparadas. Si falta alguna pregunta o hay un
   encabezado distinto, corregirlo antes de publicar. No se reinician saldos.
3. Implementar > Gestionar implementaciones > seleccionar la implementación web
   activa > editar (lápiz) > Nueva versión > Implementar. Mantener la misma
   implementación y URL /exec, ejecutar como propietario y acceso de la aplicación
   web igual que en V5.2. Si se solicita autorización, concederla en el editor.
   Abrir la URL /exec y comprobar {"ok":true,"version":"7.0"}.
4. Descomprimir este ZIP y subir su contenido a la raíz del repositorio de socios.
   Conservar CNAME y la estructura de carpetas. No subir Codigo_socios_V7.txt,
   hojas, datos ni credenciales al repositorio. La URL de config.js es la misma
   que ya estaba funcionando. Si se ha creado una implementación nueva por error,
   revisar config.js antes de publicar (es preferible actualizar la existente).
5. Una vez publicado, recargar con Ctrl+F5 e iniciar sesión. Probar enviar una
   sugerencia, iniciar el examen, contestar, recargar, corregir y volver al panel.
   Usar una cuenta de prueba si se desea comprobar el primer aprobado (+5 tokens).
   Un socio ya acreditado no recibirá el bono otra vez. Probar también el generador PRO con una cuenta de prueba y la impresión pública de Escuela.

## Estructura

- index.html: identificación (sin cambios en el sistema de acceso).
- panel-control/index.html: panel principal; examen, diploma PDF y buzón.
- examen/index.html: única página del examen (inicio, preguntas y corrección).
- examen/examen.html y examen-diploma/index.html: redirecciones de compatibilidad
  al examen definitivo. examen/diploma.html: redirección al panel (PDF en tarjeta).
- generador-pro/: herramienta operativa, con su HTML, estilos y motor de cálculo.
- formacion-avanzada/, mi-actividad/: mantienen sus páginas provisionales.
- assets/: recursos, estilos y scripts compartidos; no contiene respuestas.
- config.js: URL pública de Apps Script.
- CNAME: socios.clubasturclassic.club.

## Google Sheets

Base de datos: D1 = asignación base (5). F = saldo. G = fecha APTO Examen.
El bono de acreditación es de 5, una sola vez. La renovación anual sigue
sustituyendo el saldo en enero por 5 o 10 (D1 + 5), sin acumular ni cambiar la fecha.

Banco de preguntas: encabezados en A1:K1, datos desde fila 2. ID, Bloque,
Pregunta, A, B, C, D, Correcta, Explicación, Imagen, Activa. Controlar las
preguntas con SI/NO en Activa. No publicar la hoja ni exponer sus respuestas.

Sugerencias (prepararPortalV7 la crea automáticamente si falta): Fecha, N Socio,
Alias, Apellidos, Categoría, Sugerencia, Estado, ID envío. Solo el usuario del
club con acceso al Sheets ve el buzón. Estado inicial: Pendiente. El ID permite
reintentar el mismo envío sin duplicar registros. No se cobran tokens por enviar.

Generaciones PRO: la crea prepararPortalV7 automáticamente. Registra fecha, origen,
número de socio, alias y apellidos de la cuenta verificada, datos del rally y
participante, factor, intervalo, kilómetros, consentimiento opcional, ID, temporada,
saldos anterior/posterior y estado. No borrar ni cambiar IDs ni huellas.
Si una interrupción deja una operación PENDIENTE, reintentar con los mismos datos
en la misma sesión. Si el saldo ya no coincide o cambia la temporada, el club
deberá conciliar esa fila antes de continuar. No modificar saldos a ciegas.

Rallyes reales y Resumen mensual: se conserva la lógica original del generador
público (A:H, confirmación JSONP, resumen de Escuela); no se incluyen los PRO
en esas estadísticas. No hay que cambiar código del generador público. V7
restaura los métodos de registro en la misma URL compartida por ambas webs.
Verifica la impresión pública en producción: las cabeceras reales no se han
podido comprobar en vivo, se ha seguido el código original recuperado.

## Generador PRO

Mismo formulario de Escuela (datos del rally, participante, factor, intervalo,
tramos, medias y botones). Nombre y correo del socio se rellenan automáticamente
y pueden editarse para el participante; la cuenta verificada queda registrada
por separado, sin confiar en esos campos para descontar tokens. Factor obligatorio
y campo de intervalo en metros del odómetro, 100 por defecto. Sin modo prueba.
Para una fila de odómetro O, distancia oficial = O / factor. Se calcula el tiempo
ideal con la distancia exacta antes de redondear para mostrar. Salida, cambios de
media y meta siempre aparecen; si coinciden exactamente con una fila regular
se fusionan. El PDF mantiene las columnas DIS, VEL, REF y TIE de Escuela.

Generar tablas y editar es gratis. Al confirmar Imprimir / Guardar PDF se
registra y descuenta 1 token en el servidor antes de abrir el diálogo estándar
de impresión (elige Guardar como PDF). Cancelar ese diálogo no revierte el
cargo; puedes reimprimir los mismos datos en la sesión sin gastar otro token,
también tras una respuesta de red perdida. Cambiar datos y confirmar una nueva
generación consume otro token. Con saldo cero se puede preparar la vista previa.
No hay cargo al entrar en la página, ni por examen/diploma/sugerencias.

## Sesión y diploma

La ficha temporal se reutiliza en la misma pestaña y se comprueba en segundo plano
cada cinco minutos cuando está visible. Operaciones de escritura, examen y PDF
siguen autenticadas en el servidor. El saldo se actualiza al recibir el resultado.
Sesión de una hora, sin guardar contraseña. El diploma incrusta el escudo del club:
se evita el problema al dibujar imágenes locales y se abre el PDF en otra pestaña.
Para probar desde tu PC antes de subir a GitHub, preferiblemente sirve la carpeta
descomprimida desde localhost (por ejemplo, con VS Code Live Server o
`py -m http.server 8000` en la carpeta y http://localhost:8000/). Abrir archivos
file:/// directamente puede limitar sesión o petición de red según el navegador.

## Examen

20 preguntas aleatorias de los seis bloques, en orden por bloque, con opciones
barajadas. Reparto 2/4/3/4/5/2. 30 min desde el botón de inicio, 15 aciertos
como mínimo, intentos ilimitados, sin descuento de tokens. Los errores y las
preguntas en blanco no restan. El servidor aplica el tiempo y corrige. No se
admiten respuestas nuevas fuera del plazo. Se guardan las respuestas durante el
intento y se recuperan al recargar la misma pestaña con sesión vigente. Si se
agota el tiempo se corrigen las guardadas: si se ha abandonado la página, al
volver dentro de esa sesión. Las sesiones e intentos temporales usan la caché
existente de Apps Script; si caduca, se cierra la pestaña o se pierde la caché,
se podrá comenzar otro intento, pero no se garantiza recuperar el anterior.
Si la sesión tiene menos de 31 min disponibles, se pide identificarse de nuevo
antes de iniciar el examen para garantizar los 30 min completos.

No se guarda un histórico de suspensos ni respuestas en Sheets. La acreditación
persiste en G y el saldo en F. El diploma conserva su fecha original, se genera
como PDF con nombre y apellidos de la sesión verificada y abre en otra pestaña.

## Pruebas V7

Verificados con un Apps Script simulado y los 200 registros de los seis Excel:
inicio de sesión, examen correcto y bono único, renovación 2027, sugerencias,
registro PRO con descuento único y repetición, interrupción después del cargo,
saldo insuficiente, aislamiento por socio, registro público y resumen mensual.
Comprobado el cálculo del odómetro con factores 0,980 / 1 / 1,020, medias y meta,
generación real de un PDF de diploma A4, reutilización de sesión y enlaces locales.
No se ha publicado ni probado contra la hoja de producción o con un navegador real;
antes de subir a GitHub conviene hacer una prueba local y otra en la web pública.
