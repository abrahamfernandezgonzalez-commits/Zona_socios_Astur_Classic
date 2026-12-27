
'use strict';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const editor = $('#editor'), stages = $('#stages'), preview = $('#preview'), error = $('#error');
const copy = id => $(id).content.firstElementChild.cloneNode(true);
// Redondea correctamente los valores a mitad de metro, evitando errores binarios de toFixed.
const decimal = (n, digits = 3) => {
  const scale = 10 ** digits;
  const rounded = Math.round((n + Number.EPSILON * Math.max(1, Math.abs(n))) * scale) / scale;
  return rounded.toFixed(digits).replace('.', ',');
};
function fail(field, message) {
  const e = new Error(message);
  e.field = field;
  throw e;
}
function number(field, label, {defaultValue, digits = 6, min = 0, integer = false} = {}) {
  const text = field.value.trim();
  if (!text && defaultValue !== undefined) return defaultValue;
  const valid = integer ? /^\d+$/.test(text) : new RegExp('^[0-9]+(?:[,.][0-9]{1,' + digits + '})?$').test(text);
  const value = Number(text.replace(',', '.'));
  if (!valid || !Number.isFinite(value) || value <= 0 || value < min) {
    fail(field, `${label}: introduce ${integer ? 'un número entero positivo' : 'un número positivo con hasta ' + digits + ' decimales'}${min ? ' (mínimo ' + min + ')' : ''}.`);
  }
  return value;
}
function renumber() {
  const items = $$('.stage', stages);
  items.forEach((el, i) => {
    $('h3', el).textContent = `Tramo ${i + 1}`;
    $('.delete-stage', el).disabled = items.length === 1;
    $('.delete-stage', el).setAttribute('aria-label', `Eliminar tramo ${i + 1}`);
    refreshSegments(el);
  });
}
function refreshSegments(stage) {
  const entries = $$('.segment', stage);
  entries.forEach((entry, i) => {
    $('legend', entry).textContent =
      (i ? `Cambio ${i}` : 'Salida') + (i === entries.length - 1 ? ' · Hasta meta' : ' · Hasta el siguiente cambio');
    $('.speed-label', entry).textContent = i ? 'Nueva media (km/h)' : 'Media de salida (km/h)';
    // «Desde» es informativo: siempre coincide con el «Hasta» anterior.
    const from = $('.from', entry);
    from.value = i === 0 ? '0,000' : $('.until', entries[i - 1]).value.trim();
    from.placeholder = i && !from.value ? 'Pendiente' : '';
    const del = $('.delete-change', entry);
    del.hidden = !i;
    del.setAttribute('aria-label', `Eliminar cambio ${i} de ${$('h3', stage).textContent}`);
  });
}
function addSegment(stage, focus = false) {
  const row = copy('#segment-template');
  $('.segments', stage).append(row);
  refreshSegments(stage);
  if (focus) $('.speed', row).focus();
}
function updateSummary() {
  const items = $$('.stage', stages);
  let metres = 0, changes = 0, pending = 0;
  items.forEach((stage, i) => {
    try {
      const data = readStage(stage, i);
      metres += data.total;
      changes += data.changes.length;
    } catch (e) {
      if (!e.field) throw e;
      pending++;
    }
  });
  $('#total-stages').textContent = items.length;
  $('#total-km').textContent = decimal(metres / 1000);
  $('#total-changes').textContent = changes;
  const note = $('#pending');
  note.hidden = !pending;
  note.textContent = pending ? 'Los kilómetros y los cambios se suman al completar cada tramo.' : '';
}
function addStage(focus = false) {
  const stage = copy('#stage-template');
  stages.append(stage);
  renumber();
  addSegment(stage);
  updateSummary();
  if (focus) $('.name', stage).focus();
}
function invalidate() {
  document.body.classList.remove('export-authorized');
  preview.hidden = true;
  preview.replaceChildren();
  error.textContent = '';
  $('#rally-error').textContent = '';
  $$('[aria-invalid="true"]', editor).forEach(el => el.removeAttribute('aria-invalid'));
}
const rowsFor = window.AsturProMath.rowsFor;
function readStage(stage, i) {
  const name = $('.name', stage).value.trim();
  const title = `Tramo ${i + 1}${name ? ' · ' + name : ''}`;
  let previous = 0;
  const entries = $$('.segment', stage).map((entry, j) => {
    const label = `${title}, ${j ? 'cambio ' + j : 'salida'}`;
    const speed = number($('.speed', entry), label + ': media', {digits: 3});
    const until = $('.until', entry);
    const m = Math.round(number(until, label + ': Hasta (km oficiales)', {digits: 3}) * 1000);
    if(!Number.isSafeInteger(m)||m>10000000) fail(until,'Distancia fuera de rango.');
    if (m <= previous) fail(until, `${label}: «Hasta» debe ser mayor que el de la fila anterior (${decimal(previous / 1000)} km).`);
    previous = m;
    return {m, speed};
  });
  return {
    title, total: entries.at(-1).m, initial: entries[0].speed,
    changes: entries.slice(1).map((entry, j) => ({m: entries[j].m, speed: entry.speed}))
  };
}
function collect() {
  const factor = number($('#factor'), 'Factor de calibración', {min: 0.000001});
  const step = number($('#step'), 'Filas cada (metros)', {integer: true});
  if(!Number.isSafeInteger(step))fail($('#step'),'Intervalo fuera de rango.');
  if($$('.stage',stages).length>100)fail($('#step'),'Máximo 100 tramos por PDF.');
  let count = 0;
  return $$('.stage', stages).map((stage, i) => {
    const data = readStage(stage, i);
    try {count += window.AsturProMath.count(data.total,data.changes,step,factor);}
    catch (_) {fail($('#factor'),'Factor de calibración, intervalo o distancias fuera de rango.');}
    if (count > 10000) fail($('#step'), 'La tabla superaría 10.000 filas. Aumenta el intervalo o reduce el número de tramos.');
    return {...data, step, factor};
  });
}
function append(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (className) el.className = className;
  parent.append(el);
  return el;
}
function generate(scroll = true) {
  invalidate();
  try {
    const identity = validateIdentity();
    const data = collect();
    const name = identity.rally;
    
    append(preview, 'h2', 'Tablas de regularidad', 'screen');
    append(preview, 'p', 'Las filas regulares corresponden a lecturas exactas de tu odómetro. Salida, cambios de media y meta conservan sus posiciones oficiales.', 'screen muted');
    data.forEach(({title, total, initial, changes, step, factor}) => {
      const section = append(preview, 'section', null, 'preview-stage');
      const table = append(section, 'table');
      table.setAttribute('aria-label', `${name} · ${title}`);
      const thead = append(table, 'thead');
      const mast = append(append(thead, 'tr'), 'td', null, 'table-mast');
      mast.colSpan = 4;
      const banner = append(mast, 'div', null, 'table-banner');
      const logo = append(banner, 'img');
      logo.src = '../assets/club-astur-classic.png';
      logo.alt = '';
      logo.width = 58;
      logo.height = 58;
      const text = append(banner, 'div', null, 'table-identity');
      append(text, 'div', 'Club Astur Classic · Tablas de regularidad PRO', 'eyebrow');
      append(text, 'div', name, 'rally-name');
      append(text, 'div', title, 'stage-name');
      append(text, 'div', `${identity.place} · ${identity.participant}`, 'stage-name');
      const links = append(banner, 'div', null, 'table-contact');
      append(links, 'a', 'www.clubasturclassic.club').href = 'https://www.clubasturclassic.club/';
      append(links, 'a', 'clubasturclassic@gmail.com').href = 'mailto:clubasturclassic@gmail.com';
      // La cabecera indica siempre el factor utilizado; sin factor queda una casilla vacía.
      const meta = append(mast, 'div', null, 'table-meta table-meta-with-factor');
      append(meta, 'span', `${decimal(total / 1000)} km de tramo  ·  Filas cada ${step} m de odómetro`, 'table-meta-distance');
      const factorCell = append(meta, 'div', null, 'factor-indicator');
      append(factorCell, 'span', 'Factor de corrección', 'factor-indicator-label');
      const appliedFactor = $('#factor').value.trim().replace('.', ',');
      const factorValue = append(factorCell, 'span', appliedFactor || '\u00a0', 'factor-indicator-value');
      if (!appliedFactor) factorValue.classList.add('factor-indicator-empty');
      const head = append(thead, 'tr', null, 'columns');
      [['DIS','km'], ['VEL','km/h'], ['REF','km'], ['TIE','min:s,d']].forEach(([label, unit]) => {
        const th = append(head, 'th', label);
        th.scope = 'col';
        append(th, 'small', unit);
      });
      const body = append(table, 'tbody');
      rowsFor(total, initial, changes, step, factor).forEach(({dis, vel, ref, tie, key}) => {
        const row = append(body, 'tr', null, key === 'Cambio de media' ? 'key pace-change' : key ? 'key' : '');
        const distance = append(row, 'td', dis);
        if (key) append(distance, 'small', key, 'marker');
        [vel, ref, tie].forEach(value => append(row, 'td', value));
      });
    });
    preview.hidden = false;
    if(scroll) preview.scrollIntoView({behavior:'smooth', block:'start'});
    return true;
  } catch (e) {
    if (!e.field) throw e;
    const target = e.field.closest('.rally-panel') ? $('#rally-error') : error;
    target.textContent = e.message;
    e.field.setAttribute('aria-invalid', 'true');
    e.field.focus();
    return false;
  }
}

function requiredText(field, label, minLength = 1) {
  const value = field.value.trim().replace(/\s+/g,' ');
  if (value.length < minLength) fail(field, `${label}: este dato es obligatorio.`);
  return value;
}
function validateIdentity() {
  const rally = requiredText($('#rally'), 'Nombre del rally', 3);
  const place = requiredText($('#rally-place'), 'Lugar del rally', 2);
  const participant = requiredText($('#participant-name'), 'Nombre y apellidos', 3);
  if (participant.split(' ').length < 2) fail($('#participant-name'), 'Indica nombre y apellidos.');
  const emailField = $('#participant-email');
  const email = requiredText(emailField, 'Email de contacto', 1);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(emailField, 'Escribe un correo electrónico válido.');
  return {rally,place,participant,email,noticias: $('#news-optin').checked};
}
$('#add-stage').addEventListener('click', () => { invalidate(); addStage(true); });
$('#show').addEventListener('click', () => generate());
// El servidor registra cada exportación y descuenta exactamente un token.
const pdfButton=$('#pdf'),pdfStatus=$('#pdf-status'), session=window.AsturSession;
const operationStore='asturclassic.socios.pro.v7';
let pdfBusy=false,member=null,localOperation=null;
function fingerprint(value){
  let h=0xcbf29ce484222325n;
  for(const ch of value){h^=BigInt(ch.codePointAt(0));h=BigInt.asUintN(64,h*0x100000001b3n);}
  return h.toString(16).padStart(16,'0');
}
function operationFor(identity,data,rec){
  const signature=fingerprint(JSON.stringify([identity,data]));
  const sessionId=fingerprint(rec.token);
  let entries=[];
  try{entries=JSON.parse(sessionStorage.getItem(operationStore)||'[]');if(!Array.isArray(entries))entries=[];}catch(_){}
  const huella=signature,match=entries.find(x=>x.member===member.numero&&x.sessionId===sessionId&&x.signature===signature);
  if(match)return match;
  if(localOperation?.member===member.numero&&localOperation?.sessionId===sessionId&&localOperation?.signature===signature)return localOperation;
  return {member:member.numero,sessionId,signature,huella,id:session.uuid(),confirmed:false};
}
function remember(op){
  localOperation=op;
  try{let entries=JSON.parse(sessionStorage.getItem(operationStore)||'[]');if(!Array.isArray(entries))entries=[];
    entries=entries.filter(x=>x.sessionId===op.sessionId&&x.id!==op.id);entries.push(op);
    sessionStorage.setItem(operationStore,JSON.stringify(entries.slice(-20)));
  }catch(_){}
}
function notice(text,error=false){pdfStatus.textContent=text;pdfStatus.classList.toggle('is-error',error);}
function showMember(s){
  const first=!member;member=s;
  if(first||!$('#participant-name').value.trim())$('#participant-name').value=s.nombreCompleto||s.nombre;
  if(first||!$('#participant-email').value.trim())$('#participant-email').value=s.email||'';
  $('#pro-balance').textContent='Disponibles: '+s.restantes+'.';
}
window.AsturMemberPage=Object.freeze({show:showMember,update:showMember,hide(){member=null;editor.reset();preview.replaceChildren();preview.hidden=true;localOperation=null;}});
pdfButton.addEventListener('click',async()=>{
  if(pdfBusy||!member)return;
  if(!generate(false))return;
  const rec=session.read();if(!rec){location.replace(window.AsturLayout.loginURL);return;}
  const identity=validateIdentity(),data=collect(),op=operationFor(identity,data,rec);
  if(!op.confirmed&&!confirm('Generar el PDF definitivo consume 1 token. Si repites la misma operación no se volverá a descontar. ¿Continuar?'))return;
  remember(op);
  pdfBusy=true;pdfButton.disabled=true;editor.inert=true;editor.setAttribute('aria-busy','true');
  notice('Registrando la generación definitiva…');
  try{
    const reply=await window.AsturApi.request('pro-export',{token:rec.token,idOperacion:op.id,huella:op.huella,
      rally:identity.rally,lugar:identity.place,nombre:identity.participant,email:identity.email,
      noticias:identity.noticias,tramos:data.length,km:data.reduce((a,x)=>a+x.total,0)/1000,
      factor:data[0].factor,intervalo:data[0].step});
    if(!reply.ok){
      if(reply.codigo==='SESION'){session.clear();location.replace(window.AsturLayout.loginURL);return;}
      notice(reply.mensaje||'No se pudo autorizar la impresión. Inténtalo de nuevo.',true);return;
    }
    const updated=session.updateMember(reply.socio,rec.token);
    if(!updated){notice('No se puede confirmar tu sesión. Vuelve a identificarte.',true);return;}
    op.confirmed=true;remember(op);showMember(updated.socio);window.AsturLayout.showMember(updated.socio);
    notice(reply.repetido?'PDF ya autorizado. No se descuentan más tokens.':'PDF autorizado. Se ha descontado 1 token.');
    document.body.classList.add('export-authorized');
    window.print();
  }catch(_){
    document.body.classList.remove('export-authorized');
    notice('No se pudo confirmar la operación. Pulsa de nuevo el botón; no se duplicará el cargo.',true);
  }finally{pdfBusy=false;pdfButton.disabled=false;editor.inert=false;editor.removeAttribute('aria-busy');}
});
window.addEventListener('afterprint', () => document.body.classList.remove('export-authorized'));
editor.addEventListener('submit', e => { e.preventDefault(); generate(); });
editor.addEventListener('input', e => {
  // Actualiza inmediatamente «Desde» al modificar cualquier «Hasta».
  if (e.target.matches('.until')) refreshSegments(e.target.closest('.stage'));
  invalidate();
  updateSummary();
});
stages.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  const stage = button.closest('.stage');
  if (button.matches('.add-change')) {
    addSegment(stage, true);
  } else if (button.matches('.delete-change')) {
    // Conserva el final del tramo o el punto de inicio del siguiente cambio.
    const row = button.closest('.segment');
    $('.until', row.previousElementSibling).value = $('.until', row).value;
    row.remove();
    refreshSegments(stage);
    $('.add-change', stage).focus();
  } else if (button.matches('.delete-stage')) {
    stage.remove();
    renumber();
    $('#add-stage').focus();
  }
  invalidate();
  updateSummary();
});
addStage();
