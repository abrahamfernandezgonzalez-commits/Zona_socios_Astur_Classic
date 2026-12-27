/* Sesión en la misma pestaña: ficha temporal, sin volver a cargar la pantalla en cada navegación. */
(() => {
  const key='asturclassic.socios.sesion.v4', api=window.AsturApi, freshMs=5*60*1000;
  const validToken=value=>typeof value==='string'&&/^[a-f0-9-]{72}$/i.test(value);
  let memory=null, inflight=null;
  function uuid(){
    const c=window.crypto||globalThis.crypto;
    if(typeof c?.randomUUID==='function')return c.randomUUID();
    if(!c?.getRandomValues)throw new Error('No se pudo crear el identificador de operación.');
    const bytes=c.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
    const h=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
  }
  function clear(){memory=null;try{sessionStorage.removeItem(key);sessionStorage.removeItem('asturclassic.socios.examen.v6');sessionStorage.removeItem('asturclassic.socios.pro.v7');}catch(_){}}
  function validMember(s){return !!s&&typeof s.nombre==='string'&&s.nombre.trim()&&typeof s.numero==='string'&&Number.isSafeInteger(s.restantes)&&s.restantes>=0&&Number.isSafeInteger(s.anuales)&&s.anuales>=0&&Number.isSafeInteger(s.temporada);}
  function read(){let rec;try{rec=JSON.parse(sessionStorage.getItem(key)||'null');}catch(_){rec=memory;}
    if(!rec||!validToken(rec.token)||!Number.isFinite(rec.vence)||rec.vence<=Date.now()){clear();return null;}memory=rec;return rec;}
  function persist(rec){sessionStorage.setItem(key,JSON.stringify(rec));memory=rec;return rec;}
  function snapshot({allowStale=false}={}){const r=read();if(!r||!validMember(r.socio))return null;
    if(!allowStale&&(!Number.isFinite(r.verificado)||Date.now()-r.verificado>=freshMs))return null;
    return {socio:r.socio,vence:r.vence,verificado:r.verificado||0};}
  function updateMember(s,token){const rec=read();if(!rec||token&&rec.token!==token||!validMember(s))return null;const next={...rec,socio:s,verificado:Date.now()};persist(next);return {socio:s,vence:next.vence,verificado:next.verificado};}
  async function login(email,password){const response=await api.request('login',{email,password,plate:password});if(!response.ok)return response;
    if(!validToken(response.sesion)||!Number.isFinite(response.vence)||response.vence<=Date.now()||!validMember(response.socio))throw new Error('Respuesta de sesión no válida.');
    try{persist({token:response.sesion,vence:response.vence,socio:response.socio,verificado:Date.now()});}catch(error){api.request('logout',{token:response.sesion}).catch(()=>{});throw error;}return response;}
  async function validate({force=false}={}){const r=read();if(!r)return null;if(!force){const cached=snapshot();if(cached)return cached;}
    if(inflight&&inflight.token===r.token)return inflight.promise;
    const task={token:r.token,promise:null};task.promise=(async()=>{try{
      const response=await api.request('session',{token:r.token});const current=read();if(!current||current.token!==r.token)return null;
      if(!response.ok){if(response.codigo==='REINTENTAR'||response.codigo==='SERVICIO')throw new Error(response.mensaje||'Servicio temporalmente no disponible.');clear();return null;}
      if(!validMember(response.socio))throw new Error('Respuesta no válida.');
      if((current.verificado||0)>(r.verificado||0))return snapshot({allowStale:true});
      return updateMember(response.socio,r.token);
    }finally{if(inflight===task)inflight=null;}})();inflight=task;return task.promise;}
  function logout(){const r=read();clear();if(r)api.request('logout',{token:r.token}).catch(()=>{});}
  window.AsturSession=Object.freeze({read,snapshot,updateMember,login,validate,logout,clear,uuid,freshMs});
})();
