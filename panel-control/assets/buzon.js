/* El socio se identifica siempre en el servidor a partir de la sesión. */
(() => {
 const $=id=>document.getElementById(id), form=$('suggestionForm');
 const texto=$('suggestionText'), categoria=$('suggestionCategory'), status=$('suggestionFeedback'), submit=$('sendSuggestion');
 let member=null, token=null, envio=null, pending=false, sequence=0;
 function feedback(text,error=false){status.textContent=text;status.hidden=!text;status.classList.toggle('error',error);}
 function count(){$('suggestionCount').textContent=texto.value.length+' / 1500';}
 function reset(){form.reset();envio=null;count();feedback('');}
 function lock(on){pending=on;submit.disabled=on;texto.disabled=on;categoria.disabled=on;submit.textContent=on?'Enviando…':'Enviar sugerencia →';}
 function hide(){sequence++;member=null;lock(false);}
 function show(s){const rec=window.AsturSession.read();if(!rec)return;if(token!==rec.token){reset();token=rec.token;}member=s;$('suggestionIdentity').textContent='Tu mensaje quedará identificado como '+s.nombre+' · Socio n.º '+s.numero+'.';}
 [texto,categoria].forEach(el=>el.addEventListener('input',()=>{envio=null;count();feedback('');}));
 form.addEventListener('submit',async e=>{
   e.preventDefault();const rec=window.AsturSession.read();if(!rec||!member||pending)return;
   if(!form.reportValidity()||texto.value.trim().length<5){feedback('Escribe una sugerencia de al menos 5 caracteres.',true);return;}
   if(!envio)envio=window.AsturSession.uuid();const seq=++sequence;lock(true);feedback('');
   try{
     const r=await window.AsturApi.request('suggestion',{token:rec.token,categoria:categoria.value,texto:texto.value.trim(),envio});
     if(seq!==sequence||window.AsturSession.read()?.token!==rec.token)return;
     if(!r.ok){feedback(r.mensaje||'No se pudo enviar. Inténtalo otra vez.',true);return;}
     reset();feedback(r.mensaje||'Sugerencia recibida. ¡Gracias!');
   }catch(_){if(seq===sequence)feedback('No se pudo confirmar el envío. Reintenta sin modificar el mensaje.',true);}
   finally{if(seq===sequence)lock(false);}
 });
 window.AsturBuzon=Object.freeze({show,hide});
})();
