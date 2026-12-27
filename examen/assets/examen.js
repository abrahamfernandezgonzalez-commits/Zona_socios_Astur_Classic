/* Examen V6. El navegador no recibe la clave de corrección durante el intento. */
(() => {
 const $=id=>document.getElementById(id), session=window.AsturSession, api=window.AsturApi;
 const names=['Fundamentos y preparación','Calibración y odómetro','Rutómetro y navegación','Cronometraje','Regularidad y tablas','Resolución de incidencias'];
 const letters=['A','B','C','D'], key='asturclassic.socios.examen.v6';
 let member=null, attempt=null, lastResult=null, epoch=0, busy=false, saveBusy=false, saveTimer=null, clockTimer=null, clockAt=0, clockRemaining=0, savedRevision=0;
 function make(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
 function view(name){['examLoading','examIntro','examActive','examResult'].forEach(id=>$(id).hidden=id!==name);}
 function error(message){$('examErrorText').textContent=message||'No se ha podido comunicar con el examen. Inténtalo otra vez.';$('examError').hidden=false;}
 function clearError(){$('examError').hidden=true;$('examErrorText').textContent='';}
 function setMember(s){if(!s)return;member=s;window.AsturLayout.showMember(s);$('examStatus').textContent=s.apto===true?'Curso superado':s.apto===false?'Curso pendiente':'Estado no disponible';$('introStatus').textContent=s.apto===true?'Ya tienes tu acreditación. Puedes repetir el examen tantas veces como quieras sin perder tu diploma.':'Demuestra lo aprendido y obtén tu acreditación del curso básico.';}
 function stopTimers(){clearInterval(clockTimer);clearTimeout(saveTimer);clockTimer=null;saveTimer=null;}
 function clearDraft(){try{sessionStorage.removeItem(key);}catch(_){}}
 function readDraft(id){try{const d=JSON.parse(sessionStorage.getItem(key)||'null');return d&&d.token===session.read()?.token&&d.id===id&&Array.isArray(d.answers)&&d.answers.length===20&&Number.isInteger(d.rev)?d:null;}catch(_){return null;}}
 function persist(){if(!attempt)return;try{sessionStorage.setItem(key,JSON.stringify({token:session.read()?.token,id:attempt.id,answers:attempt.answers,rev:attempt.rev}));}catch(_){}}
 function setBusy(on){busy=on;['startExam','submitExam','abandonExam','retryExam','reloadExam'].forEach(id=>$(id).disabled=on);if(attempt)document.querySelectorAll('#questionBlocks input').forEach(el=>el.disabled=on||remaining()<=0);}
 function syncClock(data){clockAt=performance.now();clockRemaining=Math.max(0,Number(data.vence)-Number(data.serverNow));}
 function remaining(){return Math.max(0,clockRemaining-(performance.now()-clockAt));}
 function tick(){if(!attempt||!member)return;const ms=remaining(),sec=Math.ceil(ms/1000);$('examClock').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');$('examProgressBar').classList.toggle('urgent',sec<=120);if(ms<=0){document.querySelectorAll('#questionBlocks input').forEach(el=>el.disabled=true);$('submissionNote').textContent='Tiempo agotado. Se corregirán las respuestas guardadas a tiempo.';if(!busy){clearInterval(clockTimer);clockTimer=null;submit(true);}}}
 function answered(){return attempt?attempt.answers.filter(v=>v!==null).length:0;}
 function progress(){const n=answered();$('answeredCount').textContent=n+' de 20 respondidas';$('answerProgress').value=n;$('submissionNote').textContent=n===20?'Has respondido todas las preguntas. Puedes corregir el examen.':`Quedan ${20-n} preguntas sin responder. Las respuestas en blanco no suman puntos.`;}
 function drawQuestions(){const wrap=$('questionBlocks');wrap.replaceChildren();let index=0;
  names.forEach((name,b)=>{const questions=attempt.questions.filter(q=>q.bloque===b+1);const section=make('section','question-block'), head=make('div','block-heading');head.append(make('h2','',name),make('span','',questions.length+' preguntas'));section.append(head);
   questions.forEach(q=>{const i=index++, field=make('fieldset','question-card'),legend=make('legend');legend.append(make('span','question-num',String(i+1).padStart(2,'0')),make('span','',q.pregunta));field.append(legend);const grid=make('div','option-grid');
    q.opciones.forEach((opt,j)=>{const label=make('label','option'),input=make('input');input.type='radio';input.name='q'+i;input.value=String(j);input.checked=attempt.answers[i]===j;input.addEventListener('change',()=>{if(!attempt||busy||remaining()<=0)return;attempt.answers[i]=j;attempt.rev++;persist();progress();$('saveStatus').textContent='Guardando…';scheduleSave(0);});label.append(input,make('span','option-letter',letters[j]+'.'),make('span','option-text',opt));grid.append(label);});field.append(grid);section.append(field);});wrap.append(section);});
 }
 function scheduleSave(delay=180){clearTimeout(saveTimer);saveTimer=setTimeout(save,delay);}
 async function save(){
  if(!attempt||!member||busy||saveBusy||attempt.rev<=savedRevision||remaining()<=0)return;
  const rec=session.read();if(!rec)return;const seq=epoch,id=attempt.id,rev=attempt.rev,answers=attempt.answers.slice();saveBusy=true;
  try{const r=await api.request('exam-save',{token:rec.token,intento:id,revision:rev,respuestas:answers});if(seq!==epoch||attempt?.id!==id)return;
   if(!r.ok){$('saveStatus').textContent='Sin confirmar · reintentando';if(r.codigo==='SESION'){error(r.mensaje);return;}scheduleSave(3000);return;}
   if(r.estado==='corregido'){handle(r);return;}
   savedRevision=Math.max(savedRevision,Number(r.revision)||0);syncClock(r);$('saveStatus').textContent=attempt.rev<=savedRevision?'Guardado':'Guardando…';if(attempt.rev>savedRevision)scheduleSave(0);
  }catch(_){if(seq===epoch&&attempt?.id===id){$('saveStatus').textContent='Sin conexión · reintentando';scheduleSave(3000);}}
  finally{saveBusy=false;if(seq!==epoch&&attempt&&member&&attempt.rev>savedRevision&&!busy)scheduleSave(0);}
 }
 function drawResult(data){
  const r=data.resultado;lastResult=data.intento;attempt=null;clearDraft();stopTimers();view('examResult');
  $('resultTop').classList.toggle('failed',!r.apto);$('resultLabel').textContent=r.apto?'APTO':'NO APTO';$('resultHeading').textContent=r.apto?'¡Examen superado!':'Todavía no has superado el examen';
  let msg=r.apto?(r.nuevoApto?`Has obtenido tu diploma y ${r.bonus} tokens adicionales. Encontrarás el diploma en el panel.`:'Has superado el examen. Tu acreditación y saldo se mantienen.'):member?.apto===true?'No alcanzaste los 15 aciertos en este intento. Conservas tu acreditación anterior.':'Necesitas al menos 15 aciertos. Revisa las correcciones y vuelve a intentarlo cuando quieras.';
  if(r.agotado)msg='Se agotó el tiempo. '+msg;$('resultText').textContent=msg;$('resultScore').textContent=r.aciertos+'/'+r.total;$('resultPercent').textContent=r.porcentaje+' % de aciertos';
  const blockWrap=$('resultBlocks');blockWrap.replaceChildren();names.forEach((name,i)=>{const qs=r.detalles.filter(q=>q.bloque===i+1),card=make('div','result-block');card.append(make('span','',name),make('strong','',qs.filter(q=>q.acierto).length+'/'+qs.length));blockWrap.append(card);});
  const review=$('reviewQuestions');review.replaceChildren();const misses=r.detalles.map((q,i)=>({...q,num:i+1})).filter(q=>!q.acierto);$('reviewTitle').textContent='Revisión de errores ('+misses.length+')';
  if(!misses.length)review.append(make('p','review-empty','No has cometido ningún error. ¡Enhorabuena!'));
  misses.forEach(q=>{const box=make('article','review-card');box.append(make('h3','',q.num+'. '+q.pregunta),make('p','wrong','Tu respuesta: '+(q.elegida===null?'Sin responder':letters[q.elegida]+'. '+q.opciones[q.elegida])),make('p','right','Respuesta correcta: '+letters[q.correcta]+'. '+q.opciones[q.correcta]),make('p','review-explanation',q.explicacion));review.append(box);});
  $('resultHeading').focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});
 }
 function handle(data){
  clearError();if(data.socio){session.updateMember(data.socio);setMember(data.socio);}
  if(data.estado==='disponible'){stopTimers();attempt=null;lastResult=null;clearDraft();view('examIntro');return;}
  if(data.estado==='corregido'){drawResult(data);return;}
  if(data.estado!=='activo'||!Array.isArray(data.preguntas)||data.preguntas.length!==20)throw new Error('Respuesta de examen no válida.');
  stopTimers();const old=readDraft(data.intento),rev=Number(data.revision)||0;
  attempt={id:data.intento,questions:data.preguntas,answers:old&&old.rev>rev?old.answers.slice():data.respuestas.slice(),rev:old&&old.rev>rev?old.rev:rev};savedRevision=rev;persist();syncClock(data);drawQuestions();view('examActive');progress();$('saveStatus').textContent=attempt.rev>savedRevision?'Guardando…':'Guardado';clockTimer=setInterval(tick,250);tick();if(attempt.rev>savedRevision)scheduleSave(0);
 }
 async function action(name,params={}){
  if(busy)return;const rec=session.read();if(!rec)return;const seq=epoch;setBusy(true);clearError();
  try{const data=await api.request(name,{...params,token:rec.token});if(seq!==epoch)return;if(!data.ok){error(data.mensaje);if(name==='exam-status')view('');return;}handle(data);}
  catch(_){if(seq===epoch){error('No se pudo confirmar la operación. Reintenta sin cerrar la página.');if(name==='exam-status')view('');}}
  finally{if(seq===epoch){setBusy(false);if(attempt&&attempt.rev>savedRevision&&remaining()>0)scheduleSave(0);}}
 }
 async function submit(automatic=false){
  if(!attempt||busy)return;if(!automatic&&answered()<20&&!window.confirm('Quedan preguntas sin responder. ¿Quieres entregar y corregir el examen igualmente?'))return;
  const params={intento:attempt.id,revision:attempt.rev,respuestas:attempt.answers.slice()};await action('exam-submit',params);
 }
 function hide(){epoch++;stopTimers();member=null;busy=false;attempt=null;lastResult=null;view('examLoading');clearError();$('questionBlocks').replaceChildren();$('reviewQuestions').replaceChildren();}
 function show(s){stopTimers();setMember(s);view('examLoading');action('exam-status');}
 $('startExam').addEventListener('click',()=>action('exam-start'));
 $('retryExam').addEventListener('click',()=>action('exam-start',{anterior:lastResult}));
 $('reloadExam').addEventListener('click',()=>action('exam-status'));
 $('submitExam').addEventListener('click',()=>submit(false));
 $('jumpSubmit').addEventListener('click',()=>$('examEnd').scrollIntoView({behavior:'smooth',block:'start'}));
 $('abandonExam').addEventListener('click',()=>{if(attempt&&window.confirm('¿Abandonar este intento? No se registrará ningún resultado.'))action('exam-abandon',{intento:attempt.id});});
 window.AsturMemberPage=Object.freeze({show,hide,update:setMember,resume:()=>{if(attempt)tick();}});
})();
