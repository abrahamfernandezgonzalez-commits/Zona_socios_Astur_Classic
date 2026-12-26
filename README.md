# Portal de socios · Club Astur Classic · V5

## Instalación

1. En el proyecto independiente de Apps Script de socios, sustituir el contenido
   de Código.gs por el archivo Codigo_socios_V5.txt, suministrado por separado.
   Guardar. Implementar > Gestionar implementaciones > editar la implementación
   existente > Nueva versión > Implementar. Mantener sus permisos y URL /exec.
2. Descomprimir este ZIP y subir su contenido a la raíz publicada de GitHub Pages
   de socios. El archivo CNAME incluido conserva el subdominio actual.
3. No subir Codigo_socios_V5.txt ni la hoja de datos de socios a GitHub.
4. Recargar el portal con Ctrl+F5 y comprobar identificación y examen/diploma.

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
