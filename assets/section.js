/* Presenta la ficha guardada tras identificarse y refresca en segundo plano, sin reconstruir la página. */
(() => {
 const $=id=>document.getElementById(id),session=window.AsturSession,layout=window.AsturLayout;
 const panel=document.body.dataset.portalPage==='panel';let shown=false,sequence=0,timer=null,checking=false,lastCheck=0,displayToken=null;
 function showPanel(s){if(!panel)return;
   const hour=Number(new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
   $('greeting').textContent=(hour<6?'Buenas noches':hour<13?'Buenos días':hour<21?'Buenas tardes':'Buenas noches')+', '+s.nombre;
   $('tokens').textContent=s.restantes;$('tokenMeta').textContent='Temporada '+s.temporada+' · Asignación anual: '+s.anuales;
   if($('courseStatus'))$('courseStatus').textContent=s.apto===true?'APTO':s.apto===false?'Sin superar':'Estado no disponible';
   $('fill').style.width=(s.anuales>0?Math.min(100,s.restantes/s.anuales*100):0)+'%';
 }
 function hide(){shown=false;displayToken=null;$('sectionView').hidden=true;layout.hideMember();if(window.AsturMemberPage)window.AsturMemberPage.hide();$('loadingView').hidden=false;$('sectionError').hidden=true;}
 function leave(){sequence++;clearTimeout(timer);hide();session.logout();location.replace(layout.loginURL);}
 function render(result){const rec=session.read();if(!rec){leave();return;}if(shown&&displayToken!==rec.token){hide();}const first=!shown;shown=true;displayToken=rec.token;layout.showMember(result.socio);showPanel(result.socio);
   $('loadingView').hidden=true;$('sectionError').hidden=true;$('sectionView').hidden=false;
   const page=window.AsturMemberPage;if(page){if(first)page.show(result.socio);else if(page.update)page.update(result.socio);}
   clearTimeout(timer);timer=setTimeout(leave,Math.max(0,result.vence-Date.now()));
 }
 async function verify(force=false){if(!session.read()){leave();return;}if(checking)return;
   const cached=session.snapshot({allowStale:true});if(cached)render(cached);
   if(!force&&session.snapshot()){return;} // ya verificada recientemente
   checking=true;lastCheck=Date.now();const current=++sequence;
   try{const result=await session.validate({force:true});if(current!==sequence)return;if(!result){leave();return;}render(result);}
   catch(_){if(current!==sequence)return;if(!shown){$('loadingView').hidden=true;$('sectionError').hidden=false;}}finally{checking=false;}
 }
 function resume(){const rec=session.read();if(!rec){leave();return;}const cached=session.snapshot({allowStale:true});if(cached)render(cached);if(!session.snapshot()&&Date.now()-lastCheck>30000)verify();const page=window.AsturMemberPage;if(shown&&page?.resume)page.resume();}
 $('logout').addEventListener('click',leave);$('sectionRetry').addEventListener('click',()=>verify(true));if($('newAccess'))$('newAccess').addEventListener('click',()=>session.logout());
 window.addEventListener('pageshow',e=>{if(e.persisted)resume();});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resume();});
 setInterval(()=>{if(document.visibilityState==='visible'&&!session.snapshot())verify();},session.freshMs);
 verify();
})();
