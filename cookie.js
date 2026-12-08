(function(){
  var K='cookie-ok';
  try{if(localStorage.getItem(K))return}catch(e){}
  var b=document.createElement('div');
  b.setAttribute('role','region');b.setAttribute('aria-label','Уведомление о cookie');
  b.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;max-width:520px;margin:0 auto;z-index:50;display:flex;gap:14px;align-items:center;background:#FFFCF9;color:#26172A;border:1px solid #DDD2CB;border-radius:18px;padding:12px 14px 12px 18px;box-shadow:0 10px 30px rgba(38,23,42,.16);font:14px/1.45 Onest,system-ui,sans-serif';
  b.innerHTML='<span>Сайт использует cookie и учитывает посещения. <a href="privacy.html" style="color:#8C1F32">Подробнее</a></span>';
  var x=document.createElement('button');
  x.type='button';x.textContent='Понятно';
  x.style.cssText='flex:none;background:#8C1F32;color:#fff;border:0;border-radius:999px;padding:10px 18px;font:500 14px Onest,system-ui,sans-serif;cursor:pointer';
  x.onclick=function(){try{localStorage.setItem(K,'1')}catch(e){}b.remove()};
  b.appendChild(x);document.body.appendChild(b);
})();
