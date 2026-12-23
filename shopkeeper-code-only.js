/* CUSTOMER SIDE - SIRF CODE DIKHEGA, DETAIL NAHI */
(function(){
var codeMap = {};
function badgeLagao(){
  document.querySelectorAll('body *').forEach(function(el){
    if(el.children.length || el.__codeBadge) return;
    var t = (el.textContent || '').trim();
    if(codeMap[t]){
      el.__codeBadge = true;
      var s = document.createElement('div');
      s.textContent = '🏪 ' + codeMap[t];
      s.style.cssText = 'display:inline-block;background:#fff3cd;color:#8a5a00;border:1px solid #f0c040;border-radius:14px;padding:2px 10px;font-size:12px;font-weight:bold;margin:3px 0;';
      el.parentNode.insertBefore(s, el.nextSibling);
    }
  });
  /* galti se mobile dikh raha ho to hata do */
  document.querySelectorAll('body *').forEach(function(el){
    if(el.children.length) return;
    if(/SHOP\d+-P\d+/.test(el.textContent) && /\d{10}/.test(el.textContent)){
      el.textContent = el.textContent.replace(/[-–]?\s*[^\s]*\d{10}/g,'').replace(/\s*-\s*[A-Za-z ]+(?=$)/,'');
    }
  });
}
function loadKaro(){
  if(!window.firebase || !firebase.firestore){ setTimeout(loadKaro, 1500); return; }
  firebase.firestore().collection('products').get().then(function(snap){
    snap.forEach(function(doc){
      var d = doc.data();
      if(d.name && d.productUniqueCode) codeMap[d.name.trim()] = d.productUniqueCode;
    });
    badgeLagao();
    setInterval(badgeLagao, 2000);
  }).catch(function(){});
}
setTimeout(loadKaro, 1000);
})();
