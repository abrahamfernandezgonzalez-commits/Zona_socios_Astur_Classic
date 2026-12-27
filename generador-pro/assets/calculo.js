/* Distancias enteras de la organización y factor exacto a seis decimales. */
(() => {
  const scale=1000000n;
  const decimal=(n,d=3)=>{const k=10**d;return (Math.round((n+Number.EPSILON*Math.max(1,Math.abs(n)))*k)/k).toFixed(d).replace('.',',');};
  function time(s){const t=Math.round(s*10);return String(Math.floor(t/600)).padStart(2,'0')+':'+String(Math.floor(t/10)%60).padStart(2,'0')+','+t%10;}
  function inputs(total,step,factor){
    const units=Math.round(factor*1e6);
    if(!Number.isSafeInteger(total)||total<=0||!Number.isSafeInteger(step)||step<=0||!Number.isSafeInteger(units)||units<=0)throw Error('Distancia, intervalo o factor fuera de rango.');
    return {f:BigInt(units),stride:BigInt(step)*scale};
  }
  function count(total,changes,step,factor){
    const {f,stride}=inputs(total,step,factor),end=BigInt(total)*f;
    return Number((end-1n)/stride)+changes.filter(c=>(BigInt(c.m)*f)%stride!==0n).length+2;
  }
  function rowsFor(total,initial,changes,step,factor){
    if(count(total,changes,step,factor)>10000)throw Error('Demasiadas filas.');
    const {f,stride}=inputs(total,step,factor),points=[{m:0,car:0,speed:initial,key:'Salida'}];
    let tick=stride;
    for(const c of [...changes,{m:total}]){
      const boundary=BigInt(c.m)*f;
      while(tick<boundary){points.push({m:Number(tick)/Number(f),car:Number(tick)/1e6});tick+=stride;}
      points.push({m:c.m,car:Number(boundary)/1e6,speed:c.speed,key:c.speed===undefined?'Meta':'Cambio de media'});
      if(tick===boundary)tick+=stride;
    }
    let base=0,baseSeconds=0,speed=initial;
    return points.map(p=>{
      const seconds=baseSeconds+(p.m-base)*3.6/speed;
      if(p.speed!==undefined){base=p.m;baseSeconds=seconds;speed=p.speed;}
      return {dis:decimal(p.m/1000),vel:String(speed).replace('.',','),ref:decimal(p.car/1000),tie:time(seconds),key:p.key};
    });
  }
  window.AsturProMath=Object.freeze({rowsFor,count});
})();
