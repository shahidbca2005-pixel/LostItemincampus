// CampusFind front-end demo. Data is stored in this browser's localStorage only.
const $ = (id) => document.getElementById(id);
const KEYS = {users:"campusfind_users_v1", items:"campusfind_items_v1", session:"campusfind_session_v1"};
let mode = "login";
let selectedPhoto = "";
let currentUser = null;

const getUsers = () => JSON.parse(localStorage.getItem(KEYS.users) || "[]");
const getItems = () => JSON.parse(localStorage.getItem(KEYS.items) || "[]");
const saveItems = (items) => localStorage.setItem(KEYS.items, JSON.stringify(items));
const safe = (value="") => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateLabel = d => d ? new Date(d+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}) : "";
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2800)}
function openModal(id){$(id).classList.remove("hidden");document.body.style.overflow="hidden"}
function closeModal(id){$(id).classList.add("hidden");if(!document.querySelector(".modal-backdrop:not(.hidden)"))document.body.style.overflow=""}
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(bg=>bg.addEventListener("click",e=>{if(e.target===bg)closeModal(bg.id)}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach(m=>closeModal(m.id))});

function updateHeader(){
  currentUser = JSON.parse(sessionStorage.getItem(KEYS.session) || "null");
  if(currentUser){$("userBadge").textContent="Hi, "+currentUser.name.split(" ")[0];$("userBadge").classList.remove("hidden");$("authNavBtn").textContent="Log out"}
  else{$("userBadge").classList.add("hidden");$("authNavBtn").textContent="Log in"}
}
function setAuthMode(next){
  mode=next;const signup=mode==="signup";
  $("loginTab").classList.toggle("active",!signup);$("signupTab").classList.toggle("active",signup);
  $("authTitle").textContent=signup?"Create your account":"Welcome back";
  $("authIntro").textContent=signup?"Use your college details to join the campus community.":"Log in with your college account to continue.";
  ["nameWrap","collegeIdWrap","phoneWrap","termsWrap"].forEach(id=>$(id).classList.toggle("hidden",!signup));
  $("authSubmit").textContent=signup?"Create account":"Log in";$("password").autocomplete=signup?"new-password":"current-password";$("authMessage").textContent="";
}
$("loginTab").onclick=()=>setAuthMode("login");$("signupTab").onclick=()=>setAuthMode("signup");
$("authNavBtn").onclick=()=>{if(currentUser){sessionStorage.removeItem(KEYS.session);updateHeader();renderItems();
const params = new URLSearchParams(location.search);
if(params.get("login")==="1" && !currentUser){setAuthMode("login");openModal("authModal");}toast("You have logged out.")}else{setAuthMode("login");openModal("authModal")}};
function requireLogin(action){if(!currentUser){setAuthMode("login");openModal("authModal");toast("Please log in or create an account first.");return false}return true}
$("authForm").addEventListener("submit",e=>{
  e.preventDefault();const email=$("email").value.trim().toLowerCase(),password=$("password").value;
  const users=getUsers();
  if(mode==="signup"){
    const name=$("fullName").value.trim(),collegeId=$("collegeId").value.trim(),phone=$("phone").value.trim();
    if(!name||!collegeId||!phone){$("authMessage").textContent="Please complete all your details.";return}
    if(!/^[0-9+\-\s()]{10,16}$/.test(phone)){$("authMessage").textContent="Enter a valid phone number.";return}
    if(!$("termsCheck").checked){$("authMessage").textContent="Please accept the Terms & Safety Rules.";return}
    if(users.some(u=>u.email===email||u.collegeId.toLowerCase()===collegeId.toLowerCase())){$("authMessage").textContent="That email or college ID is already registered.";return}
    // Demo only: never store real passwords this way in a production app.
    const user={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,email,collegeId,phone,password};
    users.push(user);localStorage.setItem(KEYS.users,JSON.stringify(users));
    sessionStorage.setItem(KEYS.session,JSON.stringify({id:user.id,name:user.name,email:user.email,collegeId:user.collegeId,phone:user.phone}));
  }else{
    const user=users.find(u=>u.email===email&&u.password===password);
    if(!user){$("authMessage").textContent="Email or password is incorrect. Create an account if you are new.";return}
    sessionStorage.setItem(KEYS.session,JSON.stringify({id:user.id,name:user.name,email:user.email,collegeId:user.collegeId,phone:user.phone}));
  }
  updateHeader();closeModal("authModal");$("authForm").reset();setAuthMode("login");renderItems();
  const returnTo = new URLSearchParams(location.search).get("return");
  if(returnTo){ location.href = returnTo; return; }
  toast("You are signed in successfully!");
});

$("reportHeroBtn").onclick=$("reportBtn").onclick=()=>{if(requireLogin()){openReport()}};
function openReport(){
  $("reportForm").reset();selectedPhoto="";$("photoPreview").classList.add("hidden");$("uploadPrompt").classList.remove("hidden");$("reportMessage").textContent="";
  $("itemDate").value=new Date().toISOString().slice(0,10);openModal("reportModal");
}
$("uploadArea").addEventListener("click",()=>{$("itemPhoto").click()});
$("itemPhoto").addEventListener("change",e=>{
  const file=e.target.files[0];if(!file)return;
  if(!file.type.startsWith("image/")){toast("Please choose an image file.");e.target.value="";return}
  if(file.size>3*1024*1024){toast("Image must be 3 MB or smaller.");e.target.value="";return}
  const reader=new FileReader();reader.onload=()=>{selectedPhoto=reader.result;$("photoPreview").src=selectedPhoto;$("photoPreview").classList.remove("hidden");$("uploadPrompt").classList.add("hidden")};reader.readAsDataURL(file);
});
$("reportForm").addEventListener("submit",e=>{
  e.preventDefault();if(!requireLogin())return;
  const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name:$("itemName").value.trim(),category:$("itemCategory").value,location:$("itemLocation").value.trim(),date:$("itemDate").value,description:$("itemDescription").value.trim(),photo:selectedPhoto,createdAt:Date.now(),finderId:currentUser.id};
  if(!item.name||!item.category||!item.location||!item.date||!item.description){$("reportMessage").textContent="Please fill in all required fields.";return}
  const items=getItems();items.unshift(item);
  try{saveItems(items)}catch(err){$("reportMessage").textContent="Browser storage is full. Try a smaller photo.";return}
  closeModal("reportModal");renderItems();toast("Your found item has been posted!");
});
function renderItems(){
  const q=$("searchInput").value.trim().toLowerCase(),cat=$("categoryFilter").value,sort=$("sortFilter").value;
  let items=getItems().filter(i=>(!cat||i.category===cat)&&[i.name,i.category,i.location,i.description].join(" ").toLowerCase().includes(q));
  items.sort((a,b)=>sort==="newest"?b.createdAt-a.createdAt:a.createdAt-b.createdAt);
  $("heroCount").textContent=getItems().length;
  $("itemsGrid").innerHTML=items.map(i=>`<article class="item-card glass" data-id="${safe(i.id)}" tabindex="0" role="button" aria-label="View ${safe(i.name)}">
    <div class="item-image">${i.photo?`<img src="${i.photo}" alt="${safe(i.name)}">`:"🎒"}</div>
    <div class="item-info"><div class="item-meta"><span class="category-pill">${safe(i.category)}</span><span class="item-date">${safe(dateLabel(i.date))}</span></div><h3>${safe(i.name)}</h3><p>${safe(i.description.slice(0,88))}${i.description.length>88?"…":""}</p><div class="item-location">⌖ ${safe(i.location)}</div></div></article>`).join("");
  $("emptyState").classList.toggle("hidden",items.length!==0);
  document.querySelectorAll(".item-card").forEach(card=>{card.onclick=()=>location.href=`item.html?id=${encodeURIComponent(card.dataset.id)}`;card.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();location.href=`item.html?id=${encodeURIComponent(card.dataset.id)}`}}});
}
["searchInput","categoryFilter","sortFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",renderItems));
function showDetails(id){
  const item=getItems().find(i=>i.id===id);if(!item)return;
  const finder=getUsers().find(u=>u.id===item.finderId);
  const photo=item.photo?`<img class="detail-photo" src="${item.photo}" alt="${safe(item.name)}">`:`<div class="detail-placeholder">🎒</div>`;
  let contact=currentUser&&finder?`<div class="contact-box"><strong>Finder contact</strong><p>College ID: ${safe(finder.collegeId)}</p><p>Phone: <a href="tel:${safe(finder.phone)}">${safe(finder.phone)}</a></p><p>Email: <a href="mailto:${safe(finder.email)}">${safe(finder.email)}</a></p></div>`:`<div class="contact-box"><strong>Want to contact the finder?</strong><p>Log in to view the finder’s college ID and contact details.</p><button class="button button-outline" id="detailLogin">Log in</button></div>`;
  const own=currentUser&&finder&&currentUser.id===finder.id?`<button class="button button-outline full-width" id="removeItem">Remove my listing</button>`:"";
  $("detailContent").innerHTML=`<div class="detail-layout"><div>${photo}</div><div class="detail-copy"><span class="category-pill">${safe(item.category)}</span><h2 id="detailTitle">${safe(item.name)}</h2><p>${safe(item.description)}</p><p><b>Found at:</b> ${safe(item.location)}</p><p><b>Date found:</b> ${safe(dateLabel(item.date))}</p>${contact}${own}</div></div>`;
  if(!$("detailLogin").classList.contains("hidden"))$("detailLogin").onclick=()=>{closeModal("detailModal");setAuthMode("login");openModal("authModal")};
  if($("removeItem"))$("removeItem").onclick=()=>{if(confirm("Remove this listing?")){saveItems(getItems().filter(x=>x.id!==id));closeModal("detailModal");renderItems();toast("Listing removed.")}};
  openModal("detailModal");
}
$("termsLink").onclick=e=>{e.preventDefault();openModal("termsModal")};
updateHeader();renderItems();
const params = new URLSearchParams(location.search);
if(params.get("login")==="1" && !currentUser){setAuthMode("login");openModal("authModal");}