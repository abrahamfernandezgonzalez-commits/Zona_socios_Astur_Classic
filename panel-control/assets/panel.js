/* Genera el PDF una vez por acreditación, no al volver a la pestaña. */
(() => {
 const $=id=>document.getElementById(id),link=$('diplomaDownload'),note=$('pdfNotice'),badge=$('courseStatus');
 let current=0,pdfURL=null,signature=null,member=null,pending=false;
 function clearLink(){if(pdfURL){URL.revokeObjectURL(pdfURL);pdfURL=null;}link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.setAttribute('tabindex','-1');}
 function hide(){current++;signature=null;member=null;pending=false;clearLink();window.AsturBuzon?.hide();note.textContent='';badge.classList.remove('is-pass','is-pending');}
 function status(s){badge.classList.remove('is-pass','is-pending');if(s.apto===true){badge.classList.add('is-pass');$('courseDetail').textContent='Curso superado el '+s.fechaApto+'. Tu diploma está disponible.';}else if(s.apto===false){badge.classList.add('is-pending');$('courseDetail').textContent='Completa el examen para obtener tu diploma y aumentar tu asignación anual en 5 tokens.';}else{$('courseDetail').textContent='Consulta el estado de tu curso y diploma.';}}
 async function prepare(s){const seq=++current;pending=true;note.textContent='Preparando diploma…';
   try{const pdf=await window.AsturDiplomaPDF.create(s);if(seq!==current||!window.AsturSession.read())return;pdfURL=URL.createObjectURL(pdf);link.href=pdfURL;link.setAttribute('aria-disabled','false');link.removeAttribute('tabindex');note.textContent='';}
   catch(_){if(seq===current){note.textContent='No se pudo preparar el PDF. ';const retry=document.createElement('button');retry.type='button';retry.className='pdf-retry';retry.textContent='Reintentar';retry.addEventListener('click',()=>{if(member&&!pending)prepare(member);});note.append(retry);}}
   finally{if(seq===current)pending=false;}
 }
 function show(s){member=s;window.AsturBuzon?.show(s);status(s);const next=JSON.stringify([s.numero,s.nombreCompleto,s.apto,s.fechaApto]);if(next===signature)return;signature=next;current++;pending=false;clearLink();
   if(!window.AsturDiplomaPDF.eligible(s)){note.textContent=s.apto===false?'Diploma disponible al aprobar.':'No se ha podido confirmar el diploma.';return;}prepare(s);}
 link.addEventListener('click',e=>{if(link.getAttribute('aria-disabled')==='true'||!pdfURL||!window.AsturSession.read()){e.preventDefault();}});
 window.AsturMemberPage=Object.freeze({show,update:show,hide});
})();
