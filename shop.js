const $ = id => document.getElementById(id);
const drawer = document.querySelector('dialog');
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const money = n => '$'+n.toFixed(2);
const product = id => paints.find(p=>p.id===id);
const categories = p => p.categories || [p.type];
const sku = p => p.sku || p.id;
const colors = availableColors;
let selectedColor='d4';
function colorOptions(p,selected){
  const ids=colors(p);
  const groups=[...new Set(ids.map(id=>colorById(id).collection||'Product colors'))];
  return groups.map(group=>`<optgroup label="${group}">${ids.filter(id=>(colorById(id).collection||'Product colors')===group).map(id=>`<option value="${id}" ${selected===id?'selected':''}>${colorLabel(id)}</option>`).join('')}</optgroup>`).join('');
}
let category='All', favorites=[], basket=[], choices={}, timer;
try {
  const saved=JSON.parse(localStorage.getItem('bpo-v2'));
  if(saved){
    favorites=saved.favorites.filter(product);
    basket=saved.basket.map(l=>{
      const p=product(l.id);
      const migrated=p&&colors(p).find(id=>id===l.color||colorLabel(id)===l.color);
      return {...l,color:migrated};
    }).filter(l=>product(l.id)&&l.color);
  }
} catch {}
function sync(){
  $('favorites').classList.toggle('liked',favorites.length>0);
  $('count').textContent=basket.reduce((sum,l)=>sum+l.qty,0);
  try{localStorage.setItem('bpo-v2',JSON.stringify({favorites,basket}))}catch{}
}
function renderTones(){
  const term=$('color-query').value.trim().toLowerCase();
  const list=mercuryColors.filter(c=>c.collection===$('color-collection').value&&c.name.toLowerCase().includes(term));
  $('color-results').textContent=list.length+' colors';
  $('tones').innerHTML=list.map(c=>`<button class="tone" aria-pressed="${selectedColor===c.id}" onclick="preview('${c.id}')" aria-label="Preview ${c.name}"><span style="background:${c.hex}"></span><b>${c.name}</b></button>`).join('')||'<p class="muted">No colors match. Try another name or collection.</p>';
}
function preview(id){
  const c=colorById(id);
  if(!c)return;
  selectedColor=id;
  $('shade').textContent=c.name;
  $('sample-name').textContent=c.name;
  $('shade-collection').textContent=c.collection||'Product color';
  $('sample-hex').textContent=c.hex.toUpperCase()+' · screen approximation';
  $('large-swatch').style.backgroundColor=c.hex;
  $('room-preview').style.setProperty('--preview-color',c.hex);
  $('room-preview').setAttribute('aria-label','Illustrative room with '+c.name+' walls');
  renderTones();
}
function chooseColor(id,value){
  if(!colors(product(id)).includes(value))return;
  choices[id]=value;
  const c=colorById(value);
  $('chip'+id).style.backgroundColor=c.hex;
  $('chosen'+id).textContent=c.name;
  if(c.collection)$('color-collection').value=c.collection;
  $('color-query').value='';
  preview(value);
}
function showColor(id){
  chooseColor(id,$('color'+id).value);
  $('color-studio').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  $('studio-title').focus({preventScroll:true});
}
$('color-collection').value='Designer';
$('color-query').oninput=renderTones;
$('color-collection').onchange=renderTones;
preview(selectedColor);

function filterBy(name){
  category=name;
  $('query').value='';
  render();
}
function savedOnly(){filterBy('Saved');$('shop').scrollIntoView()}
function searchShop(){filterBy('All');$('shop').scrollIntoView();$('query').focus({preventScroll:true})}
function art(p,cls){
  return '<div class="'+cls+'"><img src="'+p.image+'" alt="Mercury '+sku(p)+' '+p.name+(p.generated?' — illustrative product image':'')+'" loading="lazy" decoding="async"></div>';
}
function toggleSaved(id,btn){
  if(favorites.includes(id)) favorites=favorites.filter(x=>x!==id);
  else favorites.push(id);
  sync();
  btn.classList.toggle('liked',favorites.includes(id));
  btn.setAttribute('aria-pressed',favorites.includes(id));
  if(category==='Saved')render();
}
function render(){
  $('filters').innerHTML=['All','Interior','Exterior','Primer','Saved'].map(name=>
    `<button aria-pressed="${category===name}" onclick="filterBy(this.textContent)">${name}</button>`).join('');
  const term=$('query').value.trim().toLowerCase();
  const list=paints.filter(p=>(category==='All'||categories(p).includes(category)||(category==='Saved'&&favorites.includes(p.id)))&&
    ('mercury paint '+sku(p)+' '+p.name+' '+p.description+' '+p.type).toLowerCase().includes(term));
  const order=$('sort').selectedIndex;
  if(order)list.sort((a,b)=>(a.price-b.price)*(order===1?1:-1));
  $('products').innerHTML=list.map(p=>{
    const selected=choices[p.id]||(colors(p).includes(selectedColor)?selectedColor:colors(p)[0]);
    const chosen=colorById(selected);
    return `
    <article class="product">
      ${art(p,'art')}
      <button class="save round ${favorites.includes(p.id)?'liked':''}" aria-label="Save ${p.name}" aria-pressed="${favorites.includes(p.id)}" onclick="toggleSaved(${p.id},this)">${icon('heart')}</button>
      <span class="brand">Mercury Paint &middot; ${sku(p)}</span>
      <h3>${p.name}</h3>
      <p class="product-note">${p.type} &middot; 1 gallon${p.generated?' &middot; Illustrative product image':''}</p>
      <details class="purchase"><summary>Choose color &amp; buy <span>${money(p.price)} <small>demo</small></span></summary>
      <label class="product-color-label" for="color${p.id}">Mercury color</label>
      <select id="color${p.id}" onchange="chooseColor(${p.id},this.value)">
      ${colorOptions(p,selected)}</select>
      <div class="chosen-color"><span id="chip${p.id}" style="background:${chosen.hex}" aria-hidden="true"></span><strong id="chosen${p.id}">${chosen.name}</strong><button onclick="showColor(${p.id})" aria-label="Preview selected color for ${p.name}">Preview ↗</button></div>
      <button class="add primary" onclick="add(${p.id},this)">${icon('bag')} Add to cart</button>
      </details>
    </article>`}).join('')||`<div><h3>${category==='Saved'&&!term?'No saved paints yet':'No matching paints'}</h3><p>Use the heart on a paint to save it here.</p><button class="primary" onclick="filterBy('All')">See all paint</button></div>`;
}
$('query').oninput=render;
$('sort').onchange=render;
sync();
render();

// Keep browsing after adding. Group by both product and tint.
function add(id,button){
  const color=$('color'+id).value;
  if(!colors(product(id)).includes(color))return;
  const line=basket.find(l=>l.id===id&&l.color===color);
  if(line)line.qty++;
  else basket.push({id,color,qty:1});
  sync();
  button.classList.add('done');
  button.innerHTML='&#10003; Added to cart';
  clearTimeout(button.timer);
  button.timer=setTimeout(()=>{button.classList.remove('done');button.innerHTML=icon('bag')+' Add to cart'},1400);
  clearTimeout(timer);
  $('toast').innerHTML='<span>'+product(id).name+' added</span><button onclick="openCart()">View cart &rarr;</button>';
  timer=setTimeout(()=>$('toast').innerHTML='',4000);
  $('cart').animate?.([{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],matchMedia('(prefers-reduced-motion: reduce)').matches?0:330);
}
const subtotal=()=>basket.reduce((sum,l)=>sum+product(l.id).price*l.qty,0);
function change(i,amount){
  basket[i].qty+=amount;
  if(basket[i].qty<=0)basket.splice(i,1);
  sync();
  openCart();
}
function openCart(){
  drawer.classList.remove('confirmation');
  drawer.classList.remove('checkout');
  $('toast').innerHTML='';
  $('title').textContent='Your cart ('+$('count').textContent+')';
  $('items').innerHTML=basket.map((l,i)=>{
    const p=product(l.id);
    return `<div class="row">${art(p,'mini')}<div class="detail">
      <div class="line"><strong>${p.name}</strong><b>${money(p.price*l.qty)}</b></div>
      <p class="muted">${colorLabel(l.color)} &middot; 1 gal</p>
      <div class="line"><div class="qty">
      <button aria-label="Decrease ${p.name}" onclick="change(${i},-1)">&minus;</button>${l.qty}
      <button aria-label="Increase ${p.name}" onclick="change(${i},1)">+</button></div>
      <button class="remove" onclick="change(${i},-${l.qty})">Remove</button></div>
      </div></div>`;
  }).join('')||'<div class="empty">'+icon('bag')+'<h3>Your cart is empty</h3><p>Choose a finish and color to get started.</p></div>';
  $('summary').innerHTML=(basket.length?`<div class="total">Subtotal <b>${money(subtotal())}</b></div>
    <p class="muted">Free pickup and free shipping. Tax excluded.</p>
    <button class="primary red" onclick="checkout()">Checkout · Enter card details ${icon('arrow')}</button>`:'')+
    '<button class="primary" onclick="drawer.close(); $(\'shop\').scrollIntoView()">Continue shopping</button>';
  if(!drawer.open)drawer.showModal();
}
drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()};

// Sample fulfillment estimates for the demo; replace with store/carrier estimates
// when real order fulfillment is connected. Weekends are excluded, holidays are not.
function fulfillmentEstimate(method,from=new Date()){
  const dateAfter=days=>{
    const date=new Date(from);
    while(days>0){
      date.setDate(date.getDate()+1);
      if(date.getDay()!==0&&date.getDay()!==6)days--;
    }
    return new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(date);
  };
  return method==='shipping'
    ?{title:'Estimated delivery',date:dateAfter(3)+' – '+dateAfter(5),timing:'3–5 business days · Free shipping'}
    :{title:'Estimated pickup readiness',date:dateAfter(1),timing:'Next business day · Free store pickup'};
}
function checkout(){
  drawer.classList.remove('confirmation');
  drawer.classList.add('checkout');
  $('title').textContent='Payment & delivery';
  $('items').innerHTML=`<p class="checkout-steps">1. Enter card details → 2. Place demo order → 3. See ETA &amp; tracking</p>
  <form id="payment-form" class="payment-form" autocomplete="off">
    <h3>Enter your card information</h3>
    <p class="muted" id="payment-help">Demo only. Any test details work. No real card is needed and nothing will be charged.</p>
    <label for="cardholder">Name on card</label>
    <input id="cardholder" type="text" placeholder="e.g. Demo Customer" autocomplete="off" aria-describedby="payment-help">
    <label for="card-number">Card number</label>
    <input id="card-number" type="text" inputmode="numeric" placeholder="e.g. 4242 4242 4242 4242" autocomplete="off">
    <div class="payment-fields"><div><label for="card-expiry">Expiry date</label>
      <input id="card-expiry" type="text" placeholder="MM/YY" autocomplete="off"></div>
    <div><label for="card-cvc">Security code</label>
      <input id="card-cvc" type="text" inputmode="numeric" placeholder="e.g. 123" autocomplete="off"></div></div>
    <label for="card-postal">Billing ZIP / postal code</label>
    <input id="card-postal" type="text" placeholder="e.g. 11203" autocomplete="off">
  </form>
  <h3>Delivery method</h3>
  <select id="delivery" aria-label="Delivery method"><option value="pickup">Store pickup &middot; Free</option><option value="shipping">Standard shipping &middot; Free</option></select>
  <p class="muted" id="note"></p>
  <h3>Order summary</h3>
  ${basket.map(l=>'<div class="row">'+l.qty+' &times; '+product(l.id).name+' / '+colorLabel(l.color)+' '+money(product(l.id).price*l.qty)+'</div>').join('')}`;
  $('items').scrollTop=0;
  $('summary').innerHTML='<div class="total">Total before tax <b id="total"></b></div><button class="primary red" type="submit" form="payment-form">Place demo order · See ETA &amp; tracking</button><button onclick="openCart()">Back to cart</button>';
  $('payment-form').onsubmit=e=>{e.preventDefault();finish()};
  $('delivery').onchange=()=>{
    const shipping=$('delivery').value==='shipping';
    $('total').textContent=money(subtotal());
    $('note').textContent=shipping?'Standard shipping is free.':'When you arrive at the Brooklyn store, tell the staff you’re picking up an order from Buy Paints Online.';
  };
  $('delivery').onchange();
  $('cardholder').focus({preventScroll:true});
}
function finish(){
  if(!basket.length)return;
  const method=$('delivery').value;
  const estimate=fulfillmentEstimate(method);
  const tracking='DEMO-BPO-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  const orderTotal=subtotal();
  basket=[];
  sync();
  drawer.classList.remove('checkout');
  drawer.classList.add('confirmation');
  $('title').textContent='Order confirmation';
  $('items').innerHTML=`<div class="confirmation-heading"><span class="confirmation-check" aria-hidden="true">✓</span>
      <h3 tabindex="-1" id="confirmation-title">Your demo order is placed!</h3><p>Your estimated timing and tracking details are below.</p></div>
    <div class="order-eta" role="status"><span>${estimate.title}</span>
      <strong>${estimate.date}</strong><p>${estimate.timing}</p></div>
    <div class="tracking-panel"><span>Demo tracking number</span><strong>${tracking}</strong>
      <p>${method==='shipping'?'Status: Demo order received':'Status: Demo pickup requested'}</p>
      <p class="muted">Sample reference only; this number cannot be tracked with a carrier.</p></div>
    <div class="confirmation-total"><span>Demo order total before tax</span><strong>${money(orderTotal)}</strong></div>
    <p class="pickup-instructions">${method==='shipping'?'Shipping is free. This delivery window is a sample estimate.':'For a real pickup, wait for your ready-for-pickup email before visiting. Tell the store staff you’re picking up an order from Buy Paints Online.'}</p>
    <p class="muted">Demo confirmation. No real order was submitted or payment taken. Card details are not saved or sent.</p>`;
  $('items').scrollTop=0;
  $('summary').innerHTML='<button class="primary" onclick="drawer.close()">Done</button>';
  $('confirmation-title').focus({preventScroll:true});
}
