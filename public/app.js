const API_ROOT = '/api';

function qs(sel){return document.querySelector(sel)}

const trackerSteps = ['Select','Details','Confirm','Payment','Success'];
function renderTracker(active){
  const el = qs('#tracker'); el.innerHTML=''; el.setAttribute('aria-hidden','false');
  const container = document.createElement('div'); container.className='pizza-tracker';
  trackerSteps.forEach((s,i)=>{
    const wrap = document.createElement('div'); const slice = document.createElement('div'); slice.className='slice '+(i<=active? 'done':'pending'); slice.textContent= String(i+1);
    const label = document.createElement('div'); label.className='step-label '+(i===active? 'active':''); label.textContent=s;
    wrap.appendChild(slice); wrap.appendChild(label); container.appendChild(wrap);
  });
  el.appendChild(container);
}

async function fetchApts(){
  const res = await fetch(`${API_ROOT}/apartments`);
  const j = await res.json().catch(()=>null);
  if (!res.ok) throw j || { error: { message: 'Failed to fetch apartments' } };
  return j;
}

async function lookupUserByEmail(email){
  const res = await fetch(`${API_ROOT}/users?email=${encodeURIComponent(email)}`);
  return res.json();
}

async function searchUsersQuery(q){
  const res = await fetch(`${API_ROOT}/users/search?q=${encodeURIComponent(q)}`);
  return res.json();
}

async function fetchBookingsForUser(userId){
  const res = await fetch(`${API_ROOT}/users/${userId}/bookings`);
  return res.json();
}

async function fetchBookingsByEmail(email){
  // Simple: fetch bookings and filter by tenantEmail
  const res = await fetch(`${API_ROOT}/bookings`);
  const j = await res.json();
  return (j.data||[]).filter(b=>b.tenantEmail===email || (b.tenantEmail && b.tenantEmail.toLowerCase()===email.toLowerCase()));
}

function showPanel(name){
  document.querySelectorAll('.panel').forEach(p=>p.classList.add('hidden'));
  document.getElementById(name).classList.remove('hidden');
}

async function init(){
  renderTracker(0);
  showPanel('list');
  const list = qs('#apartments'); list.innerHTML='';
  let data;
  try{
    data = await fetchApts();
  }catch(err){
    const msg = (err && err.error && err.error.message) || JSON.stringify(err);
    list.innerHTML = `<div class="card">Error loading apartments: ${msg}</div>`;
    return;
  }

  (data.data||[]).forEach(a=>{
    const c=document.createElement('div'); c.className='card';
    c.innerHTML=`<h3>${a.title}</h3><p>${a.city} — ₱${(a.monthlyRentCents/100).toLocaleString()}</p><p>${a.bedrooms} br • ${a.bathrooms} ba</p>`;
    const btn=document.createElement('button'); btn.textContent='View'; btn.onclick=()=>showDetails(a); c.appendChild(btn);
    list.appendChild(c);
  });
}

let currentApartment=null, currentBooking=null;
function showDetails(a){
  currentApartment=a;
  renderTracker(1);
  showPanel('details');
  const d=qs('#apartmentDetail'); d.innerHTML=`<h2>${a.title}</h2><p>${a.description}</p><p><strong>₱${(a.monthlyRentCents/100).toLocaleString()}</strong></p><div class="actions"><button id="bookNow">Book</button></div>`;
  qs('#backToList').onclick=()=>{renderTracker(0);showPanel('list')}
  qs('#bookNow').onclick=()=>{renderTracker(2);showPanel('booking');}
}

qs('#bookingForm')?.addEventListener('submit',async(e)=>{
  e.preventDefault();
  const email = qs('#userEmail').value.trim();
  const lookup = await lookupUserByEmail(email).catch(()=>null);
  const userId = lookup && lookup.data ? lookup.data.id : null;
  if(!userId){alert('User not found by email; use a seeded email like alice@example.com');return}
  const moveIn=qs('#moveIn').value; const moveOut=qs('#moveOut').value;
  if(!userId||!moveIn||!moveOut){alert('Please fill fields');return}
  // For simplicity we skip creating a formal booking endpoint and proceed to payment simulation
  currentBooking={apartmentId:currentApartment.id, userId, amount: (currentApartment.monthlyRentCents/100)};
  qs('#paymentSummary').textContent=`Pay ₱${currentBooking.amount.toLocaleString()} for ${currentApartment.title}`;
  renderTracker(3);
  showPanel('payment');
});

qs('#lookupBtn')?.addEventListener('click',async(e)=>{
  e.preventDefault();
  const email = qs('#lookupEmail').value.trim();
  if(!email){alert('enter email');return}
  const lookup = await lookupUserByEmail(email).catch(()=>null);
  const out = qs('#bookings'); out.innerHTML='';
  if(!lookup || !lookup.data){ out.textContent='User not found'; return }
  const userId = lookup.data.id;
  const j = await fetchBookingsForUser(userId).catch(()=>null);
  const bookings = j && j.data ? j.data : [];
  if(bookings.length===0){out.textContent='No bookings for this user';return}
  bookings.forEach(b=>{
    const d=document.createElement('div'); d.className='card'; d.innerHTML=`<img src="${b.apartmentImage||''}" style="width:80px;height:60px;object-fit:cover;border-radius:6px;margin-right:8px;float:left"/><h3>Booking ${b.id}</h3><p>${b.apartmentTitle||b.apartmentId} — ₱${(b.totalAmountCents/100).toLocaleString()}</p><p>Status: ${b.status}</p><div style="clear:both"></div>`;
    out.appendChild(d);
  })
});

qs('#payButton')?.addEventListener('click',async()=>{
  renderTracker(3);
  qs('#payButton').disabled=true; qs('#payButton').textContent='Processing...';
  try{
    const res = await fetch(`${API_ROOT}/apartments/${currentApartment.id}/pay`,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({userId:currentBooking.userId, amount: currentBooking.amount})
    });
    const j = await res.json();
    if(!res.ok) throw j;
    renderTracker(4);
    showPanel('success');
    qs('#successMessage').textContent=`Booking ${j.data ? JSON.stringify(j.data) : ''} — booking id: ${j.data?.bookingId ?? j.bookingId ?? ''}`;
  }catch(err){
    alert('Payment failed: '+(err?.error?.message||JSON.stringify(err)));
  }finally{qs('#payButton').disabled=false;qs('#payButton').textContent='Simulate GCash Payment'}
});

window.addEventListener('load',init);
