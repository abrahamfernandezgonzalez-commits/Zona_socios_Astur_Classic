/* Panel: convierte el diploma del socio verificado en un enlace directo a un PDF. */
(() => {
 const $=id=>document.getElementById(id);
 const link=$('diplomaDownload'),note=$('pdfNotice'),badge=$('courseStatus');
 let current=0,pdfURL=null;
 function clearLink(){
   if(pdfURL){URL.revokeObjectURL(pdfURL);pdfURL=null;}
   link.removeAttribute('href');
   link.setAttribute('aria-disabled','true');link.setAttribute('tabindex','-1');
 }
 function hide(){
   current++;clearLink();note.textContent='';badge.classList.remove('is-pass','is-pending');
 }
 async function show(s){
   hide();const seq=current;
   if(s.apto===true){
     badge.classList.add('is-pass');
     $('courseDetail').textContent='Curso superado el '+s.fechaApto+'. Tu diploma está disponible.';
   }else if(s.apto===false){
     badge.classList.add('is-pending');
     $('courseDetail').textContent='Completa el examen para obtener tu diploma y la asignación anual de 10 tokens.';
   }else{
     $('courseDetail').textContent='Consulta el estado de tu curso y diploma.';
   }
   if(!window.AsturDiplomaPDF.eligible(s)){
     note.textContent=s.apto===false?'Diploma disponible al aprobar.':'No se ha podido confirmar el diploma.';
     return;
   }
   note.textContent='Preparando diploma…';
   try{
     const pdf=await window.AsturDiplomaPDF.create(s);
     if(seq!==current||!window.AsturSession.read())return;
     pdfURL=URL.createObjectURL(pdf);
     link.href=pdfURL;link.setAttribute('aria-disabled','false');link.removeAttribute('tabindex');
     note.textContent='';
   }catch(_){
     if(seq===current)note.textContent='No se pudo generar el PDF. Recarga el panel para reintentar.';
   }
 }
 link.addEventListener('click',e=>{
   if(link.getAttribute('aria-disabled')==='true'||!pdfURL||!window.AsturSession.read()){
     e.preventDefault();
   }
 });
 window.AsturMemberPage=Object.freeze({show,hide});
})();
