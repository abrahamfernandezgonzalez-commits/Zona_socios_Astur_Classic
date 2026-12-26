# Portal de socios · Club Astur Classic · V5.1

## Instalación V5.1

Esta actualización restaura la estructura del repositorio. Descomprimir el ZIP
completo y subir TODO su contenido a la raíz del repositorio de socios.
La raíz contiene index.html (identificación), config.js (URL correcta de la
implementación V5), CNAME y las carpetas assets/, panel-control/, examen/,
generador-pro/, formacion-avanzada/, mi-actividad/ y examen-diploma/.
No subir el index.html de panel-control a la raíz.

No modificar Apps Script ni Google Sheets: se conserva la conexión que funcionaba.
El nuevo panel abre el diploma como PDF local en una nueva pestaña.
No subir datos ni credenciales al repositorio.

## Estructura

- index.html: identificación.
- panel-control/: panel de control.
- generador-pro/: herramienta futura.
- examen/: menú, examen provisional, diploma imprimible y recursos.
- formacion-avanzada/: herramienta futura.
- mi-actividad/: herramienta futura.
- examen-diploma/: redirección de compatibilidad a examen/.
- assets/: recursos, estilos y scripts comunes.
- config.js: URL pública de Apps Script.
- CNAME: socios.clubasturclassic.club.

## Hoja Base de datos

D1: asignación anual con curso superado (10 en la configuración actual).
Fila 2, A:G: N Socio, Alias, apellidos, Email, Matricula principal (o Contraseña),
Tokens Restantes, APTO Examen. Datos desde la fila 3.

El portal usa cinco tokens como asignación anual sin curso superado. El saldo
mostrado se lee de F; no se renueva, incrementa, descuenta ni reescribe al acceder.
La fecha válida de G acredita el curso. El diploma usa el alias y apellidos de
la sesión verificada, sin firma ni verificación pública de autenticidad.
El examen todavía no está implementado: 20 preguntas, 15 aciertos, intentos
ilimitados y sin coste. La futura grabación de aprobados se hará en el servidor.

La sesión temporal se valida en cada página; se conserva solo el identificador
en sessionStorage durante la navegación en la misma pestaña. No se incluyen
credenciales ni registros de socios en el repositorio. 
