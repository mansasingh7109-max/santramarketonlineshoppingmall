/*
⚠️ OLD CODE BACKUP - V35 FINAL - SAFE - KUCH HATAYA NAHI
Purana tha:
let loginMobile = customer.loginMobile || ... || "9829508335";
  number code me fix tha, dusra user order kare to bhi isi number pe jata tha
await db.collection('orders').doc(orderId).set(orderData)
  sirf 3 jagah save tha, santra_orders aur customers wali jagah nahi thi
  isliye kabhi admin me dikhta tha, kabhi customer ke orders me nahi
text me naam tha: Product - SANTRA MALL - V34 FINAL
Verify link me mobile ja raha tha, dusra khole to uska order dikh sakta tha
Firebase fail ho tab bhi 【entity-WhatsApp¦canonical_name=WhatsApp】 khul jata tha aur cart saaf ho jata tha
OLD BACKUP END - SAFE - AB V36 FINAL
*/
console.log("✅ share.js V36 FINAL - SANTRAJET MALL - Save Pehle, 【entity-WhatsApp¦canonical_name=WhatsApp】 Baad Me");

window.shareCart = async function(){
 try{
  let cartKey = window.CART_KEY || "santraMallCart_v2";
  let raw = localStorage.getItem(cartKey) || localStorage.getItem("santraMallCart_v2") || localStorage.getItem("santraMallCart") || localStorage.getItem("cart") || localStorage.getItem("santraMallCart_v3") || "[]";
  let cart = []; try{ cart=JSON.parse(raw); if(!Array.isArray(cart)) cart=Object.values(cart);}catch(e){cart=[];}
  if(cart.length===0){ alert("Cart khali hai"); return; }

  let clean = n => String(n||'').replace(/\D/g,'').slice(-10);
  let customer = {}; try{ customer = JSON.parse(localStorage.getItem('santra_customer')||'{}'); }catch(e){}
  let name = customer.name || customer.customerName || localStorage.getItem('customerName') || "Customer";

  /* UPDATE: Main mobile = unique profile, koi fix number nahi */
  let loginMobile = clean(customer.loginMobile || localStorage.getItem('uniqueMobile') ||
                          localStorage.getItem('loginMobile') || localStorage.getItem('santra_mobile') ||
                          customer.mobile || customer.customerMobile);
  if(loginMobile.length !== 10){
    alert("Pehle apne main mobile number se login karo, phir order karo");
    location.href = 'index.html?new=1';
    return;
  }
  /* Extra = sirf delivery ke liye */
  let deliveryMobile = clean(customer.deliveryMobile || customer.extraDeliveryMobile ||
                             customer.extraMobile || localStorage.getItem('extraMobile')) || loginMobile;

  let orderId = 'SM' + Date.now();
  let dateStr = new Date().toLocaleString('en-IN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true});
  let BASE_URL = "https://santramarketshoppingmall.web.app";
  let subtotal = 0; cart.forEach(it=>{ subtotal+=(parseInt(it.qty||1)||1)*(parseFloat(it.price||0)||0); });
  let delivery = 150; let grandTotal = subtotal + delivery;

  let arr = cart.map(it=>{
    let img = it.image || it.imageUrl || '';
    let rawId = (it.id || '').toString();
    let cleanId = rawId.split('_')[0].split('-')[0];
    return {...it, image:img, imageUrl:img, cleanId:cleanId, size:it.size||'M'};
  });

  /* Local pehle set */
  localStorage.setItem('lastOrderId', orderId);
  localStorage.setItem('lastOrderIdForOTP', orderId);
  localStorage.setItem('uniqueMobile', loginMobile);
  localStorage.setItem('loginMobile', loginMobile);
  localStorage.setItem('santra_mobile', loginMobile);
  try{
    localStorage.setItem('lastOrderCartBackup', JSON.stringify(arr));
    localStorage.setItem('lastOrderGrandTotal', String(grandTotal));
  }catch(e){}

  /* UPDATE: Firebase pehle, 5 jagah save, fail ho to WhatsApp nahi */
  let db = window.db || (window.firebase && firebase.firestore ? firebase.firestore() : null);
  if(!db){ alert("Order saved nahi hua, internet check karke dobara dabao"); return; }

  let orderData = {
    orderId:orderId, id:orderId,
    type:'santra', source:'SANTRAJET MALL',
    mobile:loginMobile, loginMobile:loginMobile, customerMobile:loginMobile,
    profileId:loginMobile,
    deliveryMobile:deliveryMobile, extraMobile:deliveryMobile,
    extraDeliveryMobile:deliveryMobile,
    name:name, customerName:name,
    address: customer.address || '',
    cart:arr, items:arr, products:arr,
    subtotal:subtotal, delivery:150, grandTotal:grandTotal, total:grandTotal,
    status:'Pending - OTP Wait', date:new Date().toISOString(), dateStr:dateStr,
    createdAt:new Date().toISOString(), presentTag:true, otp:''
  };

  try{
    await Promise.all([
      db.collection('orders').doc(orderId).set(orderData,{merge:true}),
      db.collection('santra_orders').doc(orderId).set(orderData,{merge:true}),
      db.collection('customers').doc(loginMobile).collection('orders').doc(orderId).set(orderData,{merge:true}),
      db.collection('customerOrderOtp').doc(orderId).set({orderId:orderId, mobile:loginMobile, loginMobile:loginMobile, otp:'', status:'Pending'},{merge:true}),
      db.collection('order_otps').doc(orderId).set({orderId:orderId, otp:'', loginMobile:loginMobile, presentTag:true},{merge:true})
    ]);
    console.log("✅ Firebase 5 jagah saved:", orderId);
  }catch(e){
    console.error("Firebase save fail", e);
    alert("Order saved nahi hua, internet check karke dobara dabao. Cart saaf nahi hua hai.");
    return;
  }

  /* UPDATE: Naam SANTRAJET MALL, link me mobile nahi */
  let text = `SANTRAJET MALL\n${BASE_URL}\n\nNew Order - SANTRAJET MALL\nOrder ID: ${orderId}\nDate: ${dateStr}\n\n`;
  arr.forEach((it,i)=>{
    let size=it.size||'M'; let qty=parseInt(it.qty)||1; let price=parseFloat(it.price)||0;
    text += `${i+1}. ${it.name||'Product'} (Size ${size}) Qty:${qty} x ₹${price}=₹${qty*price}\nCode:${it.code||it.shopCode||it.id||'N/A'}\nView: ${BASE_URL}/product?id=${it.cleanId}\n\n`;
  });
  text += `Subtotal: ₹${subtotal}\nDelivery: ₹150\nGRAND TOTAL: ₹${grandTotal}\n\nCustomer Details:\nName: ${name}\nMobile: ${loginMobile}\nExtra: ${deliveryMobile}\n\nVerify: ${BASE_URL}/share-otp-verify?orderId=${orderId}\nOrders: ${BASE_URL}/orders\n`;

  window.open(`https://wa.me/918769171078?text=${encodeURIComponent(text)}`, '_blank');

  /* Cart sirf save hone ke baad saaf */
  try{
    [cartKey,'santraMallCart_v2','santraMallCart','cart','santraMallCart_v3'].forEach(k=>{
      localStorage.setItem(k, JSON.stringify([]));
    });
    if(window.clearCart) window.clearCart();
  }catch(e){}

  setTimeout(()=>{ location.href = `share-otp-verify.html?orderId=${orderId}`; }, 1200);
 }catch(e){ alert(e.message); }
};