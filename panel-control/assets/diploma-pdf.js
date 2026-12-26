/* PDF A4 horizontal generado en el navegador; ninguna credencial ni dato viaja a terceros. */
(() => {
  const logoURL = new URL('../assets/club-astur-classic.png',document.baseURI).href;
  const encoder = new TextEncoder();
  function eligible(s){
    return !!(s && s.apto===true && typeof s.nombreCompleto==='string' && s.nombreCompleto.trim() &&
      typeof s.fechaApto==='string' && /^\d{2}\/\d{2}\/\d{4}$/.test(s.fechaApto));
  }
  function loadLogo(){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error('No se pudo cargar el escudo del club.'));
      img.src=logoURL;
    });
  }
  function drawCertificate(c,s,img){
    const W=1400,H=990;
    c.scale(2,2);
    c.fillStyle='#fbfaf4';c.fillRect(0,0,W,H);
    c.strokeStyle='#073629';c.lineWidth=28;c.strokeRect(22,22,W-44,H-44);
    c.strokeStyle='#ad8647';c.lineWidth=2;c.strokeRect(55,55,W-110,H-110);
    c.strokeStyle='#d3b87d';c.lineWidth=1;c.strokeRect(65,65,W-130,H-130);
    const center=W/2;
    const text=(value,y,font,color='#183c2d')=>{
      c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(value,center,y);
    };
    c.drawImage(img,center-66,108,132,132);
    text('CLUB ASTUR CLASSIC',267,'bold 18px system-ui, sans-serif','#1d4a36');
    text('Escuela de Regularidad',301,'26px Georgia, serif','#647469');
    text('Diploma de aprovechamiento',375,'60px Georgia, serif','#073629');
    text('Se otorga a',452,'23px system-ui, sans-serif','#52675c');
    // Reduce la tipografía si el nombre es largo, evitando cortar apellidos.
    const name=String(s.nombreCompleto).trim().replace(/\s+/g,' ');
    let size=66;c.font='bold '+size+'px Georgia, serif';
    while(c.measureText(name).width>1160 && size>26){size-=2;c.font='bold '+size+'px Georgia, serif';}
    c.fillStyle='#123c2d';c.textAlign='center';c.textBaseline='middle';c.fillText(name,center,538,1160);
    text('Por haber superado la evaluación del',625,'25px system-ui, sans-serif','#52675c');
    text('Curso básico de regularidad',684,'bold 39px Georgia, serif','#073629');
    c.fillStyle='#ad8647';c.fillRect(center-84,744,168,3);
    text('Fecha de superación: '+s.fechaApto,792,'27px system-ui, sans-serif','#183c2d');
    text('Club Astur Classic · Asturias',884,'21px system-ui, sans-serif','#647469');
  }
  // Writer PDF simple y autocontenido: 1 página A4, imagen JPEG de alta resolución.
  function jpegPDF(jpeg,width,height){
    const parts=[],offsets=[0];let length=0;
    const put=value=>{const bytes=typeof value==='string'?encoder.encode(value):value;parts.push(bytes);length+=bytes.length;};
    const obj=(n,body)=>{offsets[n]=length;put(n+' 0 obj\n');put(body);put('\nendobj\n');};
    put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offsets[4]=length;put('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');
    put(jpeg);put('\nendstream\nendobj\n');
    const drawing='q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n';
    obj(5,'<< /Length '+encoder.encode(drawing).length+' >>\nstream\n'+drawing+'endstream');
    obj(6,'<< /Title (Diploma - Escuela de Regularidad) /Author (Club Astur Classic) >>');
    const xref=length;put('xref\n0 7\n0000000000 65535 f \n');
    for(let i=1;i<=6;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    put('trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  async function create(s){
    if(!eligible(s))throw new Error('No consta una fecha de superación del curso.');
    const img=await loadLogo();
    const canvas=document.createElement('canvas');canvas.width=2800;canvas.height=1980;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw new Error('No se pudo preparar el diploma.');
    drawCertificate(ctx,s,img);
    const image=await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('No se pudo generar el PDF.')),'image/jpeg',.94));
    const jpg=new Uint8Array(await image.arrayBuffer());
    return jpegPDF(jpg,canvas.width,canvas.height);
  }
  window.AsturDiplomaPDF=Object.freeze({eligible,create});
})();
