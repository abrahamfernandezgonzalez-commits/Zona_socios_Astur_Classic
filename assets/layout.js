/* Cabecera y pie compartidos por todas las páginas de socios. */
(() => {
 const page = document.body.dataset.portalPage;
 const home = page === 'login';
 const base = home ? './' : '../';
 const loginURL = base+'index.html';
 const panelURL = base+'panel-control/index.html';
 const school='https://escuela.clubasturclassic.club/';
 const club='https://www.clubasturclassic.club/';
 const header=document.getElementById('siteHeader');
 const footer=document.getElementById('siteFooter');
 header.innerHTML =
   '<div class="wrap bar">'+
   '<a class="brand" id="brandLink" href="'+(home?school:panelURL)+'"><img src="'+base+'assets/club-astur-classic.png" alt="Escudo de Club Astur Classic"><span><small>CLUB ASTUR CLASSIC</small><strong>ESCUELA DE REGULARIDAD</strong><span class="private">ZONA PRIVADA DE SOCIOS</span></span></a>'+
   '<div class="header-actions" id="publicActions"'+(home?'':' hidden')+'><a class="header-action" href="'+school+'" data-exit>← Volver a la escuela</a></div>'+
   '<div class="header-actions session-bar" id="privateActions" hidden><div class="account"><div class="account-name"><span id="headerName"></span><small id="headerId"></small></div><div class="balance" aria-label="Tokens restantes"><strong id="headerTokens">0</strong><span>tokens</span></div></div>'+
   (page==='section'?'<a class="header-action portal-back" href="'+panelURL+'">← Panel</a>':'')+
   '<button class="header-action" id="logout" type="button">Cerrar sesión</button></div></div>';
 footer.innerHTML='<div class="wrap"><span>Club Astur Classic · Asturias</span><a href="'+club+'" data-exit>Web oficial del club ↗</a></div>';
 function showMember(s){
   document.getElementById('headerName').textContent=s.nombre;
   document.getElementById('headerId').textContent='Socio n.º '+s.numero;
   document.getElementById('headerTokens').textContent=s.restantes;
   document.getElementById('brandLink').href=panelURL;
   document.getElementById('publicActions').hidden=true;
   document.getElementById('privateActions').hidden=false;
 }
 function hideMember(){
   document.getElementById('headerName').textContent='';
   document.getElementById('headerId').textContent='';
   document.getElementById('headerTokens').textContent='0';
   document.getElementById('brandLink').href=home?school:panelURL;
   document.getElementById('publicActions').hidden=!home;
   document.getElementById('privateActions').hidden=true;
 }
 // Salir del portal mediante los enlaces externos termina la sesión.
 document.querySelectorAll('a[data-exit]').forEach(a=>a.addEventListener('click',()=>window.AsturSession.logout()));
 window.AsturLayout=Object.freeze({showMember,hideMember,base,loginURL,panelURL});
})();
