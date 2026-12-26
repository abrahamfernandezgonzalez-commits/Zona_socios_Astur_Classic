/* Protección y cabecera de los documentos de cada apartado. */
(() => {
 const $=id=>document.getElementById(id);
 const session=window.AsturSession, layout=window.AsturLayout;
 const panel=document.body.dataset.portalPage==='panel';
 function showPanel(s){
   if(!panel)return;
   const hour=Number(new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
   const saludo=hour<6?'Buenas noches':hour<13?'Buenos días':hour<21?'Buenas tardes':'Buenas noches';
   $('greeting').textContent=saludo+', '+s.nombre;
   $('tokens').textContent=s.restantes;
   $('tokenMeta').textContent='Temporada '+s.temporada+' · Asignación anual: '+s.anuales;
   if($('courseStatus')){
     $('courseStatus').textContent=s.apto===true?'APTO':s.apto===false?'Sin superar':'Estado no disponible';
     if($('courseDetail'))$('courseDetail').textContent=s.apto===true
       ?'Curso básico superado el '+s.fechaApto+'. Consulta tu diploma.'
       :s.apto===false?'Examen pendiente. Consigue la asignación de 10 tokens con el curso.'
       :'Consulta tu estado y diploma del curso básico de regularidad.';
   }
   $('fill').style.width=(s.anuales>0?Math.min(100,s.restantes/s.anuales*100):0)+'%';
 }
 let sequence=0, timer=null;
 function hide(){
   $('sectionView').hidden=true;layout.hideMember();
   if(window.AsturMemberPage)window.AsturMemberPage.hide();
   $('loadingView').hidden=false;$('sectionError').hidden=true;
 }
 function leave(){
   sequence++;clearTimeout(timer);hide();
   session.logout();location.replace(layout.loginURL);
 }
 async function verify(){
   if(!session.read()){leave();return;}
   const current=++sequence;hide();
   try{
     const result=await session.validate();
     if(current!==sequence)return;
     if(!result){leave();return;}
     layout.showMember(result.socio);showPanel(result.socio);
     if(window.AsturMemberPage)window.AsturMemberPage.show(result.socio);
     $('loadingView').hidden=true;$('sectionView').hidden=false;
     clearTimeout(timer);timer=setTimeout(leave,Math.max(0,result.vence-Date.now()));
   }catch(_){
     if(current!==sequence)return;
     $('loadingView').hidden=true;$('sectionError').hidden=false;
   }
 }
 $('logout').addEventListener('click',leave);
 $('sectionRetry').addEventListener('click',verify);
 if($('newAccess'))$('newAccess').addEventListener('click',()=>session.logout());
 window.addEventListener('pagehide',hide);
 window.addEventListener('pageshow',e=>{if(e.persisted)verify();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!$('sectionView').hidden)verify();});
 verify();
})();
