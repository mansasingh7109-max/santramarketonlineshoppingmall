/* PRODUCT PHOTO FIX - photo, naam, rate wapas lao, jhootha stock message hatao */
(function(){
var products = [];
function photoOf(d){
  if(!d) return '';
  var v = d.image || d.img || d.photo || d.imageUrl || d.imageURL || d.url || '';
  if(!v && d.images && d.images.length) v = d.images[0].url || d.images[0].src || d.images[0];
  if(!v && d.gallery && d.gallery.length) v = d.gallery[0].url || d.gallery[0];
  return (typeof v === 'string' && v.length > 20) ? v : '';
}
function naamOf(d){ return d.name || d.title || d.productName || ''; }
function rateOf(d){ return d.price || d.rate || d.mrp || d.amount || ''; }
function idMatch(d, key){
  return d._key === key || d.id === key || d.productId === key || d.productCode === key || d.code === key;
}
function pageFix(){
  if(!products.length) return;
  var q = new URLSearchParams(location.search);
  var key = q.get('id') || q.get('code') || q.get('productId') || '';
  var p = null;
  products.forEach(function(d){ if(key && idMatch(d, key)) p = d; });
  if(!p){
    document.querySelectorAll('body *').forEach(function(el){
      if(el.children.length) return;
      var t = (el.textContent || '').trim();
      products.forEach(function(d){ if(t && (t === d._key || t === d.productCode)) p = d; });
    });
  }
  /* order/cart me naam ke paas khali photo bharo */
  document.querySelectorAll('img').forEach(function(img){
    var src = img.getAttribute('src') || '';
    if(src && src.length > 30 && !/no.?image|placeholder/i.test(src)) return;
    var box = img.closest('div');
    var text = box ? box.parentElement.textContent : '';
    products.forEach(function(d){
      var nm = naamOf(d);
      if(nm && text.indexOf(nm) > -1 && photoOf(d)) img.src = photoOf(d);
    });
    if(p && photoOf(p)) img.src = photoOf(p);
  });
  if(p){
    document.querySelectorAll('body *').forEach(function(el){
      if(el.children.length) return;
      var t = (el.textContent || '').trim();
      if(t === 'undefined' && naamOf(p)) el.textContent = naamOf(p);
      if(t === '₹undefined' && rateOf(p)) el.textContent = '₹' + rateOf(p);
      if(/Product Available Nahi Hai|stock khatam/i.test(t)){
        var card = el.closest('div');
        if(card && card.parentElement) card.parentElement.style.display = 'none';
      }
    });
  }
}
function loadKaro(){
  if(!window.firebase){ setTimeout(loadKaro, 1200); return; }
  try{
    firebase.firestore().collection('products').get().then(function(snap){
      snap.forEach(function(doc){ var d = doc.data(); d._key = doc.id; products.push(d); });
      pageFix();
    }).catch(function(){});
  }catch(e){}
  try{
    if(firebase.database){
      firebase.database().ref('products').once('value').then(function(snap){
        snap.forEach(function(ch){ var d = ch.val() || {}; d._key = ch.key; products.push(d); });
        pageFix();
      }).catch(function(){});
    }
  }catch(e){}
  setInterval(pageFix, 2500);
}
setTimeout(loadKaro, 800);
})();
