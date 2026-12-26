/* Identificación en la página raíz. El menú está en panel-control/index.html. */
(() => {
 const $=id=>document.getElementById(id);
 const session=window.AsturSession, layout=window.AsturLayout, api=window.AsturApi;
 const email=$('email'), password=$('password'), form=$('loginForm'), submit=$('submitBtn'), error=$('error');
 let sequence=0;
 function message(text){error.textContent=text;error.hidden=!text;}
 function busy(on){submit.disabled=on||!api.isReady;email.disabled=on;password.disabled=on;$('reveal').disabled=on;submit.textContent=on?'Comprobando datos…':'Acceder al portal →';}
 function mask(){password.type='password';$('reveal').textContent='Ver';$('reveal').setAttribute('aria-label','Mostrar contraseña');$('reveal').setAttribute('aria-pressed','false');}
 function showLogin(info=''){sequence++;layout.hideMember();form.reset();mask();busy(false);message(info);$('loadingView').hidden=true;$('loginView').hidden=false;}
 function goPanel(){form.reset();mask();$('loginView').hidden=true;$('loadingView').hidden=false;location.replace(layout.panelURL);}
 async function restore(){
   if(!session.read()){showLogin();return;}
   const req=++sequence;$('loginView').hidden=true;$('loadingView').hidden=false;
   try{const data=await session.validate();if(req!==sequence)return;if(data)goPanel();else showLogin('Identifícate de nuevo para continuar.');}
   catch(_){if(req===sequence){session.logout();showLogin('No se pudo verificar la sesión. Inténtalo de nuevo.');}}
 }
 email.addEventListener('input',()=>{message('');});
 password.addEventListener('input',()=>{message('');});
 $('reveal').addEventListener('click',()=>{
   const show=password.type==='password';password.type=show?'text':'password';
   $('reveal').textContent=show?'Ocultar':'Ver';$('reveal').setAttribute('aria-pressed',String(show));$('reveal').setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña');
 });
 form.addEventListener('submit',async e=>{
   e.preventDefault();message('');
   const u=email.value.trim().toLowerCase(), p=password.value;
   if(!u||!p){message('Introduce tu correo y contraseña.');return;}
   const attempt=++sequence;busy(true);
   try{
     const result=await session.login(u,p);
     if(attempt!==sequence){if(result?.ok)session.logout();return;}
     if(result.ok){goPanel();return;}
     const info=String(result.mensaje||'');
     // Nunca mostramos una respuesta antigua que explique cómo se compone la clave.
     message(/demasiados intentos/i.test(info)?'Demasiados intentos. Espera 15 minutos antes de volver a intentarlo.':/servicio de socios|solicitudes en curso/i.test(info)?'El servicio no está disponible en este momento. Inténtalo más tarde.':'No hemos podido identificarte. Revisa tus credenciales o contacta con el club.');
   }catch(_){if(attempt===sequence)message('No se pudo conectar con el portal o mantener la sesión. Inténtalo más tarde.');}
   finally{if(attempt===sequence&&!$('loginView').hidden)busy(false);}
 });
 window.addEventListener('pagehide',()=>{form.reset();mask();});
 window.addEventListener('pageshow',e=>{if(e.persisted)restore();});
 if(!api.isReady){showLogin('El portal todavía no está conectado. Contacta con el club.');}else restore();
})();
