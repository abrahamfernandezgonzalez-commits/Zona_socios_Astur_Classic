/* V5. Los datos del curso y la identidad se reciben de la sesión verificada. */
(() => {
 const $=id=>document.getElementById(id);
 const kind=document.body.dataset.examPage;
 let canPrint=false;
 function set(id,value){const el=$(id);if(el)el.textContent=value;}
 function hidden(id,value){const el=$(id);if(el)el.hidden=value;}
 function eligible(s){
   return !!(s.apto===true && typeof s.fechaApto==='string' && /^\d{2}\/\d{2}\/\d{4}$/.test(s.fechaApto)
     && typeof s.nombreCompleto==='string' && s.nombreCompleto.trim());
 }
 function hide(){
   canPrint=false;
   set('examStatus','Consultando estado');set('examSummary','Consultando estado del curso…');set('examDetail','');
   set('examAnnual','—');set('diplomaStatus','Consultando estado');set('diplomaName','');set('diplomaDate','');
   hidden('openDiploma',true);hidden('diplomaLocked',true);hidden('diplomaAvailable',true);hidden('diplomaUnavailable',true);
   if($('printDiploma'))$('printDiploma').disabled=true;
 }
 function show(s){
   hide();
   const known=typeof s.apto==='boolean', pass=known&&s.apto, allowed=eligible(s);
   set('examStatus',pass?'APTO':known?'Sin superar':'Estado no disponible');
   if(kind==='menu'){
     set('examSummary',pass?'Curso básico superado':known?'Curso básico pendiente':'Estado aún no disponible');
     set('examDetail',pass?'Fecha de superación: '+s.fechaApto+'. El diploma no caduca.':known?'Podrás obtener el diploma al aprobar el examen final.':'No se ha podido consultar el estado del curso. Contacta con el club.');
     set('examAnnual',String(s.anuales));
     set('diplomaStatus',allowed?'Disponible':known?'Pendiente':'Sin datos');
     set('diplomaDetail',allowed?'Tu diploma está disponible para imprimir o guardar como PDF.':'Diploma personalizado del curso básico de regularidad.');
     hidden('openDiploma',!allowed);hidden('diplomaLocked',allowed);
     set('diplomaLocked',known?'Disponible al superar el examen.':'No se ha podido comprobar el estado del curso.');
   }
   if(kind==='diploma'){
     if(allowed){
       set('diplomaName',s.nombreCompleto);set('diplomaDate',s.fechaApto);
       hidden('diplomaAvailable',false);canPrint=true;$('printDiploma').disabled=false;
     }else{
       set('unavailableText',known?'El diploma se habilita cuando se registra la fecha de superación del examen.':'No se ha podido comprobar el estado del curso. Contacta con el club.');
       hidden('diplomaUnavailable',false);
     }
   }
 }
 if($('printDiploma'))$('printDiploma').addEventListener('click',()=>{if(canPrint&&!$('diplomaAvailable').hidden&&window.AsturSession.read())window.print();});
 window.AsturMemberPage=Object.freeze({show,hide});
})();
