/* my-orders-show-fix.js - SANTRAJET MALL ke liye */
/* Sirf apne main mobile ke order, duplicate list nahi banayega */
(function(){
  if(window._santraOrdersShowFix) return;
  window._santraOrdersShowFix = true;

  function clean(n){ return String(n||'').replace(/\D/g,'').slice(-10); }
  var main = clean(localStorage.getItem('uniqueMobile') ||
                   localStorage.getItem('loginMobile') ||
                   localStorage.getItem('customerMobile'));
  if(!main) return;

  function getDb(){
    try{
      if(window.db) return window.db;
      if(window.firebase && firebase.apps.length) return firebase.firestore();
    }catch(e){}
    return null;
  }

  function santraOrder(o){
    var t = String(o.type||'').toLowerCase();
    var id = String(o.orderId||o.id||'').toUpperCase();
    if(t.indexOf('restro') !== -1) return false;
    if(id.indexOf('RESTRO') === 0) return false;
    return true;
  }

  async function loadOrders(){
    var db = getDb();
    if(!db){ setTimeout(loadOrders, 800); return; }
    try{
      var snaps = await Promise.allSettled([
        db.collection('customers').doc(main).collection('orders').get(),
        db.collection('orders').where('loginMobile','==',main).get(),
        db.collection('santra_orders').where('loginMobile','==',main).get()
      ]);
      var map = {};
      snaps.forEach(function(r){
        if(r.status !== 'fulfilled') return;
        r.value.forEach(function(d){
          var o = d.data();
          if(!santraOrder(o)) return;
          map[d.id] = Object.assign({}, map[d.id]||{}, o,
                                    {id:d.id, orderId:o.orderId||d.id});
        });
      });
      var arr = Object.values(map).sort(function(a,b){
        return (new Date(b.createdAt||b.date||0).getTime()||0) -
               (new Date(a.createdAt||a.date||0).getTime()||0);
      });
      localStorage.setItem('myOrdersCache_santra', JSON.stringify(arr));
      window._mySantraOrders = arr;

      /* Page pe order pehle se dikh rahe hain to duplicate mat banao */
      var pageText = document.body.innerText || '';
      if(pageText.indexOf('PRESENT') !== -1 &&
         pageText.indexOf('Order #') !== -1) return;

      /* Khali hai to yahi list dikhao */
      var box = document.getElementById('ordersList') ||
                document.getElementById('myOrders') ||
                document.getElementById('orderList');
      if(!box) return;
      if(!arr.length){
        box.innerHTML = '<div style="text-align:center;padding:40px;color:#999">' +
          'Abhi koi order nahi hai</div>';
        return;
      }
      box.innerHTML = arr.map(function(o){
        var items = (o.cart || o.items || []).map(function(it,i){
          return '<div>' + (i+1) + '. ' + (it.name||'') +
                 '<br>Qty: ' + (it.qty||1) + ' x ₹' + (it.price||0) + '</div>';
        }).join('');
        return '<div style="background:#fff;border:1px solid #eee;' +
          'border-radius:12px;padding:14px;margin:10px">' +
          '<b>Order ID:</b> ' + o.orderId + '<br>' +
          '<b>Status:</b> ' + (o.status||'Pending') + '<br>' +
          '<b>Total:</b> ₹' + (o.total||o.grandTotal||0) + '<br>' +
          items + '</div>';
      }).join('');
    }catch(e){ console.log('santra orders', e); }
  }

  if(document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', loadOrders);
  else loadOrders();
})();