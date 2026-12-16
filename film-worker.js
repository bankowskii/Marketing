// Serve byte ranges from the original MP4, stored in eight parts on Pages.
self.addEventListener('activate', e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e=>{
 if(e.request.url!==new URL('beauty.mp4',self.location.href).href)return;
 const total=61270010,size=8184000;
 const m=/^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range')||'');
 let pos=m?Number(m[1]):0;
 const end=m&&m[2]?Math.min(total-1,Number(m[2])):total-1;
 if(pos>end){e.respondWith(new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}}));return}
 const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-pos+1)};
 if(m)headers['Content-Range']='bytes '+pos+'-'+end+'/'+total;
 const body=new ReadableStream({
  async pull(c){
   const part=Math.floor(pos/size),offset=pos%size;
   const response=await fetch('beauty'+part+'.bin');
   if(!response.ok)throw Error('Missing media');
   const bytes=new Uint8Array(await response.arrayBuffer());
   const slice=bytes.subarray(offset,offset+end-pos+1);
   if(!slice.length)throw Error('Empty media');
   pos+=slice.length;c.enqueue(slice);
   if(pos>end)c.close();
  }
 });
 e.respondWith(new Response(body,{status:m?206:200,headers}));
});