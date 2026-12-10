const $ = id => document.getElementById(id);
const USERS_KEY="campusfind_users_v1", ITEMS_KEY="campusfind_items_v1", SESSION_KEY="campusfind_session_v1";
const users=JSON.parse(localStorage.getItem(USERS_KEY)||"[]");
const items=JSON.parse(localStorage.getItem(ITEMS_KEY)||"[]");
const currentUser=JSON.parse(sessionStorage.getItem(SESSION_KEY)||"null");
const params=new URLSearchParams(location.search), itemId=params.get("id");
const safe=(v="")=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateLabel=d=>d?new Date(d+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"}):"Not specified";
if(currentUser){$("detailUserBadge").textContent="Hi, "+currentUser.name.split(" ")[0];$("detailUserBadge").classList.remove("hidden")}
const item=items.find(x=>x.id===itemId);
if(!item){$("detailPageContent").innerHTML=`<section class="not-found glass"><div>🔎</div><h1>Item not found</h1><p>This listing may have been removed or is not available in this browser.</p><a class="button button-primary" href="index.html#browse">Browse found items</a></section>`;}
else{
 const finder=users.find(u=>u.id===item.finderId);
 const isOwner=currentUser&&finder&&currentUser.id===finder.id;
 let contact;
 if(currentUser&&finder){contact=`<section class="finder-panel"><div class="finder-panel-heading"><span class="finder-avatar">${safe((finder.name||"S").charAt(0).toUpperCase())}</span><div><span class="eyebrow">PERSON WHO FOUND THIS ITEM</span><h3>${safe(finder.name)}</h3></div></div><div class="finder-details"><div><span>College ID</span><strong>${safe(finder.collegeId||"Not provided")}</strong></div><div><span>Phone number</span><strong><a href="tel:${safe(finder.phone||"")}">${safe(finder.phone||"Not provided")}</a></strong></div><div><span>College email</span><strong><a href="mailto:${safe(finder.email||"")}">${safe(finder.email||"Not provided")}</a></strong></div></div><p class="contact-note">Contact the finder to arrange a safe handover on campus. Verify ownership before collecting the item.</p></section>`}
 else if(!currentUser){const returnTo="item.html?id="+encodeURIComponent(item.id);contact=`<section class="finder-panel"><span class="eyebrow">CONNECT WITH THE FINDER</span><h3>Want to contact the student who found this?</h3><p>Log in with your college account to view their college ID, phone number and email address.</p><a class="button button-primary" href="index.html?login=1&return=${encodeURIComponent(returnTo)}">Log in to view contact details</a></section>`}
 else{contact=`<section class="finder-panel"><h3>Finder contact unavailable</h3><p>The account associated with this listing could not be found in this browser.</p></section>`}
 const image=item.photo?`<img class="product-detail-image" src="${item.photo}" alt="${safe(item.name)}">`:`<div class="product-detail-placeholder">🎒</div>`;
 $("detailPageContent").innerHTML=`<article class="product-detail-card glass"><div class="product-image-column">${image}<div class="image-caption">Uploaded photo of the found item</div></div><div class="product-info-column"><span class="category-pill">${safe(item.category)}</span><span class="eyebrow detail-eyebrow">FOUND ITEM DETAILS</span><h1>${safe(item.name)}</h1><p class="product-description">${safe(item.description)}</p><div class="detail-facts"><div><span>📍 Found location</span><strong>${safe(item.location)}</strong></div><div><span>📅 Date found</span><strong>${safe(dateLabel(item.date))}</strong></div><div><span>🕒 Posted on</span><strong>${new Date(item.createdAt).toLocaleString()}</strong></div></div>${contact}${isOwner?`<button id="deleteListing" class="button button-outline full-width delete-listing">Remove my listing</button>`:""}</div></article>`;
 if(isOwner){$("deleteListing").onclick=()=>{if(confirm("Are you sure you want to remove this listing?")){localStorage.setItem(ITEMS_KEY,JSON.stringify(items.filter(x=>x.id!==item.id)));location.href="index.html#browse"}}}
}
