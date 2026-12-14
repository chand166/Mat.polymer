// Synchronous mount contract used by the existing landing-page and language switch.
(()=>{
  const entry=document.currentScript.src,base=new URL('.',entry);
  const engine=import(new URL('./molecular-render-v12.4888cd048f62.js',base).href);
  let fallbackPromise;
  const api={mount(host,options={}){
    let controller,failed=false;
    const handle={sync(){controller?.sync();},refresh(){controller?.refresh();}};
    async function fallback(){
      if(failed)return;failed=true;controller?.dispose?.();
      const old=host.querySelector('canvas');old.replaceWith(old.cloneNode());
      try{
        fallbackPromise??=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('./molecular-fallback-v12.f6d7a54764e2.js',base).href;script.onload=()=>{const legacy=window.PolymerScene;window.PolymerScene=api;resolve(legacy);};script.onerror=reject;document.head.append(script);});
        controller=(await fallbackPromise).mount(host,options);host.dataset.renderer='canvas-fallback';
      }catch{host.classList.add('pm-fallback');host.dataset.renderer='poster-fallback';}
    }
    engine.then(module=>{if(!host.isConnected)return;try{controller=module.mount3D(host,{...options,onFailure:fallback});}catch(error){host.dataset.renderError=String(error.message).slice(0,100);fallback();}}).catch(fallback);
    return handle;
  }};window.PolymerScene=api;
})();
