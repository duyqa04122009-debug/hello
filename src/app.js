import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref as dbRef, set, get } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";
import QRCode from "https://cdn.jsdelivr.net/npm/qrcode@1.5.3/+esm";
import { firebaseConfig } from "./firebase-config.js";
import { musicLibrary } from "./music-library.js";

const $ = id => document.getElementById(id);
const creator=$("creator"), receiver=$("receiver");
const redirect=new URLSearchParams(location.search).get("redirect");
if(redirect) history.replaceState(null,"",redirect);
const match=location.pathname.match(/\/p\/([A-Za-z0-9_-]+)/);
const isCreator=!match;
let db,storage,siteData=null,state=0,busy=false,selectedFiles=[],heartReadyAt=0,letterReadyAt=0;
let pointerStart=null,suppressTap=false,treeDisposers=[];
const configured=firebaseConfig.apiKey!=="YOUR_FIREBASE_API_KEY" && firebaseConfig.projectId!=="YOUR_PROJECT_ID" && firebaseConfig.databaseURL.startsWith("https://");
if(configured){try{const app=initializeApp(firebaseConfig);db=getDatabase(app);storage=getStorage(app);}catch(e){console.error(e);}}

function showError(msg){const el=$("receiver-error");el.textContent=msg;el.classList.remove("hidden");}
function showState(n){state=n;document.querySelectorAll(".receiver-state").forEach(el=>el.classList.add("hidden"));const ids=["state-password","state-loading","state-tree","state-letter","state-heart","state-main","state-viewer"];$(ids[n]).classList.remove("hidden");}
function randId(){return Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,"0")).join("");}
async function hash4(v){const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));return Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,"0")).join("");}
function basePath(){const a=location.pathname.split("/").filter(Boolean);return a.length?"/"+a[0]+"/":"/";}
musicLibrary.forEach(track=>{const o=document.createElement("option");o.value=track.url;o.textContent=track.name;$("music-choice").append(o);});

function drawPreviews(){
 const host=$("image-list");host.replaceChildren();
 selectedFiles.forEach((file,i)=>{const box=document.createElement("div");box.className="thumb";const img=document.createElement("img");img.src=URL.createObjectURL(file);img.alt=file.name;const x=document.createElement("button");x.type="button";x.textContent="×";x.setAttribute("aria-label","Xóa ảnh");x.onclick=()=>{selectedFiles.splice(i,1);drawPreviews();};box.append(img,x);host.append(box);});
}
$("images").addEventListener("change",e=>{
 const incoming=[...e.target.files].filter(f=>f.type.startsWith("image/"));
 if(selectedFiles.length+incoming.length>15){$("creator-status").textContent="Bạn chỉ có thể thêm tối đa 15 ảnh.";e.target.value="";return;}
 selectedFiles.push(...incoming);drawPreviews();e.target.value="";
});
$("wish-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const title=$("title").value.trim(),password=$("password").value,message=$("message").value.trim();
 if(!/^\d{4}$/.test(password)){$("creator-status").textContent="Mật khẩu phải gồm đúng 4 chữ số.";return;}
 if(!configured||!db||!storage){$("creator-status").textContent="Chưa cấu hình Firebase trong src/firebase-config.js.";return;}
 const btn=$("create-btn");btn.disabled=true;btn.textContent="Đang tạo...";
 $("creator-status").textContent="Đang tải ảnh và lưu lời chúc...";
 try{
  const siteId=randId(),images=[];
  for(let i=0;i<selectedFiles.length;i++){
   const f=selectedFiles[i],name=f.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-80);
   const r=storageRef(storage,"sites/"+siteId+"/"+i+"_"+name);
   await uploadBytes(r,f,{contentType:f.type});
   images.push({url:await getDownloadURL(r),name:f.name,order:i});
  }
  const music=$("music-url").value.trim()||$("music-choice").value||"";
  await set(dbRef(db,"sites/"+siteId),{siteId,title,passwordHash:await hash4(password),message,music,images,createdAt:Date.now()});
  const url=new URL(basePath()+"p/"+siteId,location.origin).href;
  $("share-link").href=url;$("share-link").textContent=url;
  $("qr-image").src=await QRCode.toDataURL(url,{width:320,margin:2});
  $("result").classList.remove("hidden");$("creator-status").textContent="Đã lưu lời chúc thành công.";
 }catch(err){console.error(err);$("creator-status").textContent="Không thể tạo website: "+(err.message||"Lỗi Firebase")+". Kiểm tra cấu hình và quyền truy cập.";}
 finally{btn.disabled=false;btn.textContent="Tạo website ✨";}
});
$("copy-link").onclick=async()=>{try{await navigator.clipboard.writeText($("share-link").href);$("copy-link").textContent="Đã sao chép ✓";}catch{$("creator-status").textContent="Không thể sao chép tự động trên trình duyệt này.";}};
$("download-qr").onclick=()=>{const a=document.createElement("a");a.href=$("qr-image").src;a.download="christmas-wish-qr.png";a.click();};

function makeTree(container){
 if(!container||!window.WebGLRenderingContext)throw new Error("Thiết bị chưa hỗ trợ WebGL.");
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x050505);
 const camera=new THREE.PerspectiveCamera(42,container.clientWidth/Math.max(1,container.clientHeight),.1,100);camera.position.set(0,4.2,10.5);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(container.clientWidth,container.clientHeight);container.replaceChildren(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=6;controls.maxDistance=17;controls.maxPolarAngle=Math.PI*.78;
 const count=Math.min(2400,Math.max(900,Math.floor(innerWidth*innerHeight/450))),pos=new Float32Array(count*3),colors=new Float32Array(count*3),c=new THREE.Color();
 for(let i=0;i<count;i++){const t=Math.random(),a=Math.random()*Math.PI*2,r=(1-t)*2.35*(.72+Math.random()*.28);pos[i*3]=Math.cos(a)*r;pos[i*3+1]=t*5.4-2.4;pos[i*3+2]=Math.sin(a)*r;c.setHSL(.29+Math.random()*.12,.85,.48+Math.random()*.35);colors.set([c.r,c.g,c.b],i*3);}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(pos,3));geo.setAttribute("color",new THREE.BufferAttribute(colors,3));
 const points=new THREE.Points(geo,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(points);
 const star=new THREE.Mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshBasicMaterial({color:0xffe7a0}));star.position.y=3.25;scene.add(star);
 const light=new THREE.PointLight(0xffd58a,18,9);light.position.copy(star.position);scene.add(light);
 const n=450,snowPos=new Float32Array(n*3);for(let i=0;i<n;i++){snowPos[i*3]=(Math.random()-.5)*9;snowPos[i*3+1]=Math.random()*1.5-3;snowPos[i*3+2]=(Math.random()-.5)*7;}
 const sg=new THREE.BufferGeometry();sg.setAttribute("position",new THREE.BufferAttribute(snowPos,3));const snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.035,transparent:true,opacity:.8}));scene.add(snow);
 let frame=0,dead=false;const animate=()=>{if(dead)return;frame=requestAnimationFrame(animate);points.rotation.y+=.0015;star.rotation.y+=.008;controls.update();renderer.render(scene,camera);};animate();
 const resize=()=>{if(!container.isConnected)return;camera.aspect=container.clientWidth/Math.max(1,container.clientHeight);camera.updateProjectionMatrix();renderer.setSize(container.clientWidth,container.clientHeight);};
 const observer=new ResizeObserver(resize);observer.observe(container);
 const dispose=()=>{dead=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();renderer.dispose();geo.dispose();sg.dispose();};treeDisposers.push(dispose);return dispose;
}
function initTrees(){try{makeTree($("tree-scene"));makeTree($("main-tree"));}catch(e){console.error(e);showError("Không thể khởi tạo cây thông 3D. Hãy dùng trình duyệt hỗ trợ WebGL.");}}
function renderGallery(){
 const host=$("gallery");host.replaceChildren();
 (siteData.images||[]).slice().sort((a,b)=>(a.order||0)-(b.order||0)).forEach((item,i)=>{
  const b=document.createElement("button"),img=document.createElement("img");img.src=item.url;img.alt=item.name||("Ảnh "+(i+1));img.loading="lazy";b.append(img);b.onclick=()=>{ $("viewer-image").src=item.url;showState(6);};host.append(b);
 });
}
$("close-viewer").onclick=()=>showState(5);
function heartPoints(n){const a=[];for(let i=0;i<n;i++){const t=(i+.5)/n*Math.PI*2,x=16*Math.pow(Math.sin(t),3),y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));a.push({x:50+x*1.45,y:47+y*1.35});}return a;}
function startHeart(){
 const host=$("heart-stage");host.replaceChildren();const images=(siteData.images||[]).slice(0,15);
 if(!images.length){heartReadyAt=Date.now()+1800;return;}
 const pts=heartPoints(images.length);
 images.forEach((item,i)=>{const img=document.createElement("img");img.className="heart-photo";img.src=item.url;img.alt="";img.style.setProperty("--x",pts[i].x+"%");img.style.setProperty("--y",pts[i].y+"%");img.style.setProperty("--fromx",((Math.random()-.5)*innerWidth)+"px");img.style.setProperty("--fromy",((Math.random()-.5)*innerHeight)+"px");img.style.setProperty("--delay",(i*.13)+"s");host.append(img);});
 heartReadyAt=Date.now()+2200+images.length*130;
}
$("unlock-form").addEventListener("submit",async e=>{
 e.preventDefault();const pass=$("unlock-password").value;
 if(!/^\d{4}$/.test(pass)){$("unlock-error").textContent="Vui lòng nhập đúng 4 chữ số.";return;}
 if(!siteData){$("unlock-error").textContent="Dữ liệu lời chúc chưa tải được.";return;}
 if(await hash4(pass)!==siteData.passwordHash){$("unlock-error").textContent="Mật khẩu chưa đúng, hãy thử lại nhé.";return;}
 $("unlock-error").textContent="";busy=true;showState(1);setTimeout(()=>{showState(2);initTrees();busy=false;},3000);
});
receiver.addEventListener("pointerdown",e=>{pointerStart={x:e.clientX,y:e.clientY};suppressTap=false;},{passive:true});
receiver.addEventListener("pointerup",e=>{if(pointerStart&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>9)suppressTap=true;pointerStart=null;},{passive:true});
receiver.addEventListener("pointercancel",()=>{pointerStart=null;suppressTap=true;},{passive:true});
receiver.addEventListener("click",e=>{
 if(suppressTap){suppressTap=false;return;}
 if(e.target.closest("button,input,a")||busy)return;
 if(state===2){busy=true;showState(3);letterReadyAt=Date.now()+1400;setTimeout(()=>busy=false,500);}
 else if(state===3&&Date.now()>=letterReadyAt&&!e.target.closest(".letter-card")){busy=true;showState(4);startHeart();setTimeout(()=>busy=false,500);}
 else if(state===4&&Date.now()>=heartReadyAt){busy=true;showState(5);setTimeout(()=>busy=false,500);}
});
async function loadSite(id){
 receiver.classList.remove("hidden");creator.classList.add("hidden");
 if(!configured||!db){showState(0);showError("Chưa cấu hình Firebase. Chủ website cần điền src/firebase-config.js và cấu hình quyền truy cập.");return;}
 try{
  const snap=await get(dbRef(db,"sites/"+id));if(!snap.exists())throw new Error("Không tìm thấy lời chúc này.");
  siteData=snap.val();if(!siteData.title||!siteData.passwordHash)throw new Error("Dữ liệu lời chúc không đầy đủ.");
  $("letter-title").textContent=siteData.title;$("letter-message").textContent=siteData.message||"";$("main-title").textContent=siteData.title;renderGallery();showState(0);
  if(siteData.music){$("wish-audio").src=siteData.music;$("music-toggle").classList.remove("hidden");}
 }catch(err){showState(0);showError("Không tải được lời chúc: "+err.message);}
}
$("music-toggle").onclick=async()=>{
 const audio=$("wish-audio"),btn=$("music-toggle");
 try{if(audio.paused){await audio.play();btn.textContent="♫";btn.setAttribute("aria-label","Tắt nhạc");}else{audio.pause();btn.textContent="♪";btn.setAttribute("aria-label","Bật nhạc");}}
 catch{showError("Không phát được URL nhạc. Hãy kiểm tra định dạng và quyền truy cập.");}
};
if(isCreator)creator.classList.remove("hidden");else loadSite(match[1]);
window.addEventListener("pagehide",()=>treeDisposers.forEach(fn=>fn()));
