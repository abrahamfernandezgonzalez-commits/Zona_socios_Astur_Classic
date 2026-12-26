# Portal de socios · Club Astur Classic · V4

## Estructura definitiva
```
index.html                        Identificación
panel-control/index.html          Panel de socios (menú, saludo y tokens)
generador-pro/index.html           Generador de tablas PRO
examen/index.html                  Examen y diploma
formacion-avanzada/index.html      Formación avanzada
mi-actividad/index.html            Mi actividad
examen-diploma/index.html           Redirección de compatibilidad V3 → examen
config.js                         URL pública de Apps Script
assets/                           Estilos, imagen y scripts comunes
```

Todos los enlaces de navegación interna indican el index.html de su destino.
Para desarrollar una herramienta, modifica solo su carpeta, conservando el
contenedor sectionView y los scripts comunes de sesión. El menú está siempre
en panel-control/index.html. Los apartados provisionales no consumen tokens.

## Instalación
1. Actualiza primero el Apps Script de socios (no el registro de rallyes) con
   el archivo Codigo_socios_V4.txt suministrado por separado. Guarda y actualiza
   la implementación existente con una nueva versión para conservar la URL.
2. Descomprime este ZIP en la raíz PUBLICADA de GitHub Pages de socios,
   conservando la estructura, el CNAME y la configuración del repositorio.
   El index.html de identificación debe estar directamente en esa raíz.
3. En el repositorio de la escuela pública, sustituye únicamente
   socios/index.html por el archivo incluido en el ZIP de enlace de la escuela,
   si el enlace anterior todavía apunta a la página en construcción.
4. Comprueba en una sola pestaña de https://socios.clubasturclassic.club/
   el acceso, las cuatro tarjetas, el retorno al panel y el cierre de sesión.
   Para una prueba local, utiliza un servidor HTTP: los navegadores no manejan
   de forma uniforme las sesiones entre archivos abiertos con file://.

## Credenciales y datos
El nuevo formulario solicita correo y contraseña. La actualización del servidor
conserva los datos de las cinco columnas y la compatibilidad con las credenciales
actuales. No se altera ningún saldo ni se cambia ninguna otra pestaña. La
columna D admite el encabezado actual o Contraseña; para mejorar la privacidad,
asigna códigos individuales privados e independientes en esa misma columna
(2–64 caracteres, letras, números y guiones; no distingue mayúsculas).
No se debe compartir la hoja de cálculo públicamente.

La sesión temporal se conserva en sessionStorage en una sola pestaña para
navegar entre páginas; cada página comprueba la sesión y el saldo en el
servidor. Cerrar sesión borra el identificador local e intenta invalidarlo
en el servidor. El HTML estático de GitHub Pages es público: no deben
incluirse datos de socios ni secretos. Cualquier futura operación de consumo
de tokens deberá validarse en Apps Script.
