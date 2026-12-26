/* Sesión solo en la pestaña. Los saldos y permisos siempre se consultan en el servidor. */
(() => {
  const key = 'asturclassic.socios.sesion.v4';
  const api = window.AsturApi;
  const validToken = value => typeof value === 'string' && /^[a-f0-9-]{72}$/i.test(value);
  let memory = null;
  function clear(){
    memory = null;
    try{sessionStorage.removeItem(key);}catch(_){}
  }
  function read(){
    let record;
    try{record = JSON.parse(sessionStorage.getItem(key) || 'null');}
    catch(_){record = memory;}
    if(!record || !validToken(record.token) || !Number.isFinite(record.vence) || record.vence <= Date.now()){
      clear(); return null;
    }
    memory = record; return record;
  }
  function remember(response){
    if(!response?.ok || !validToken(response.sesion) || !Number.isFinite(response.vence) || response.vence <= Date.now()){
      throw new Error('Sesión no válida.');
    }
    const record = {token:response.sesion, vence:response.vence};
    // Es imprescindible para navegar entre documentos HTML de la misma pestaña.
    sessionStorage.setItem(key,JSON.stringify(record));
    memory = record;
    return record;
  }
  function validMember(s){
    return !!s && typeof s.nombre === 'string' && s.nombre.trim() && typeof s.numero === 'string' &&
      Number.isSafeInteger(s.restantes) && s.restantes >= 0 &&
      Number.isSafeInteger(s.anuales) && s.anuales >= 0 && Number.isSafeInteger(s.temporada);
  }
  async function login(email,password){
    // Mantener compatibilidad con las implementaciones existentes y nuevas.
    // Se envía una única petición; el nombre del campo no modifica la clave real.
    const response=await api.request('login',{email,password,plate:password});
    if(!response.ok)return response;
    if(!validMember(response.socio))throw new Error('Respuesta de socio no válida.');
    try{remember(response);}catch(error){
      if(validToken(response.sesion))api.request('logout',{token:response.sesion}).catch(()=>{});
      throw error;
    }
    return response;
  }
  async function validate(){
    const record = read(); if(!record)return null;
    const response = await api.request('session',{token:record.token});
    // No reactivar una sesión después de cerrar sesión o cambiar de socio.
    const current=read(); if(!current||current.token!==record.token)return null;
    if(!response.ok||!validMember(response.socio)){clear();return null;}
    return {socio:response.socio,vence:record.vence};
  }
  function logout(){
    const record=read();clear();
    if(record)api.request('logout',{token:record.token}).catch(()=>{});
  }
  window.AsturSession=Object.freeze({read,login,validate,logout,clear});
})();
