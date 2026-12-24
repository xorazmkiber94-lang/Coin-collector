
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Coin Collector</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#080e20;color:white;font-family:Arial;overflow:hidden;touch-action:none}
#game{display:block;width:100vw;height:100dvh}
#hud{position:absolute;top:15px;left:15px;right:15px;display:flex;justify-content:space-between;pointer-events:none}
.panel{background:#101d38dd;border:1px solid #38d9ff;padding:12px 16px;border-radius:14px;font-weight:bold}
#controls{position:absolute;bottom:25px;left:25px;display:grid;grid-template-columns:repeat(3,55px);gap:5px}
.ctrl{height:55px;border-radius:15px;background:#152b4cdd;color:white;border:1px solid #48dfff;font-size:23px;touch-action:none}
#up{grid-column:2}
#left{grid-column:1}
#down{grid-column:2}
#right{grid-column:3}
#message{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#050b19dd;text-align:center}
.card{background:#132343;padding:30px;border:2px solid #39dcff;border-radius:25px;width:85%;max-width:350px}
h1{color:#40e5ff}
#start{padding:15px 30px;border:0;border-radius:14px;background:#39eaff;font-size:19px;font-weight:bold}
</style>
</head>
<body>
<canvas id="game"></canvas>
<div id="hud">
 <div class="panel">🪙 Coins: <span id="coins">0</span></div>
 <div class="panel">💎 Gems: <span id="gems">0</span></div>
</div>
<div id="controls">
 <button class="ctrl" id="up">▲</button>
 <button class="ctrl" id="left">◀</button>
 <button class="ctrl" id="down">▼</button>
 <button class="ctrl" id="right">▶</button>
</div>
<div id="message">
 <div class="card">
  <h1>🪙 COIN COLLECTOR</h1>
  <p>Collect coins and discover rare gems!</p>
  <p>Use the controls to explore the world.</p>
  <button id="start">PLAY NOW</button>
 </div>
</div>
<script>
const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
let W,H,coins=0,gems=0,playing=false;
let keys={};
let player={x:0,y:0,speed:3,size:18};
let items=[];
let camera={x:0,y:0};
const world={w:1800,h:1800};

function resize(){
 W=canvas.width=innerWidth*devicePixelRatio;
 H=canvas.height=innerHeight*devicePixelRatio;
 ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
 W=innerWidth;H=innerHeight;
}
addEventListener("resize",resize);resize();

function spawn(){
 items=[];
 for(let i=0;i<75;i++){
  items.push({
   x:50+Math.random()*(world.w-100),
   y:50+Math.random()*(world.h-100),
   type:Math.random()<.12?"gem":"coin",
   phase:Math.random()*6
  });
 }
}
spawn();

function hold(id,key){
 const el=document.getElementById(id);
 el.addEventListener("pointerdown",e=>{e.preventDefault();keys[key]=true});
 ["pointerup","pointerleave","pointercancel"].forEach(ev=>
 el.addEventListener(ev,()=>keys[key]=false));
}
hold("up","up");hold("down","down");
hold("left","left");hold("right","right");

addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 if(k==="w"||k==="arrowup")keys.up=true;
 if(k==="s"||k==="arrowdown")keys.down=true;
 if(k==="a"||k==="arrowleft")keys.left=true;
 if(k==="d"||k==="arrowright")keys.right=true;
});
addEventListener("keyup",e=>{
 const k=e.key.toLowerCase();
 if(k==="w"||k==="arrowup")keys.up=false;
 if(k==="s"||k==="arrowdown")keys.down=false;
 if(k==="a"||k==="arrowleft")keys.left=false;
 if(k==="d"||k==="arrowright")keys.right=false;
});

document.getElementById("start").onclick=()=>{
 player.x=world.w/2;player.y=world.h/2;
 coins=0;gems=0;playing=true;
 document.getElementById("coins").textContent=0;
 document.getElementById("gems").textContent=0;
 document.getElementById("message").style.display="none";
};

function drawCoin(x,y,t){
 ctx.save();ctx.translate(x,y);
 ctx.rotate(Math.sin(t)*.2);
 ctx.fillStyle="#ffbb22";
 ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="#fff17b";ctx.lineWidth=3;
 ctx.stroke();
 ctx.fillStyle="#9a5900";ctx.font="bold 12px Arial";
 ctx.textAlign="center";ctx.fillText("$",0,4);
 ctx.restore();
}
function drawGem(x,y,t){
 ctx.save();ctx.translate(x,y);
 ctx.rotate(t);
 ctx.fillStyle="#4afaff";
 ctx.shadowColor="#00dfff";ctx.shadowBlur=18;
 ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(11,0);
 ctx.lineTo(0,13);ctx.lineTo(-11,0);
 ctx.closePath();ctx.fill();ctx.restore();
}

function update(){
 if(!playing)return;
 let dx=0,dy=0;
 if(keys.up)dy--;
 if(keys.down)dy++;
 if(keys.left)dx--;
 if(keys.right)dx++;
 if(dx&&dy){dx*=.707;dy*=.707}
 player.x=Math.max(20,Math.min(world.w-20,player.x+dx*player.speed));
 player.y=Math.max(20,Math.min(world.h-20,player.y+dy*player.speed));
 camera.x=player.x-W/2;
 camera.y=player.y-H/2;
 camera.x=Math.max(0,Math.min(world.w-W,camera.x));
 camera.y=Math.max(0,Math.min(world.h-H,camera.y));

 items=items.filter(item=>{
  if(Math.hypot(item.x-player.x,item.y-player.y)<28){
   if(item.type==="coin"){
    coins++;document.getElementById("coins").textContent=coins;
   }else{
    gems++;document.getElementById("gems").textContent=gems;
   }
   return false;
  }
  return true;
 });
 if(items.length<25)spawnMore();
}

function spawnMore(){
 for(let i=0;i<20;i++){
  items.push({
   x:Math.random()*world.w,
   y:Math.random()*world.h,
   type:Math.random()<.12?"gem":"coin",
   phase:Math.random()*6
  });
 }
}

function render(t){
 ctx.clearRect(0,0,W,H);
 ctx.fillStyle="#102442";ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(-camera.x,-camera.y);
 ctx.strokeStyle="#254568";ctx.lineWidth=1;
 for(let x=0;x<world.w;x+=60){
  ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,world.h);ctx.stroke();
 }
 for(let y=0;y<world.h;y+=60){
  ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(world.w,y);ctx.stroke();
 }
 ctx.strokeStyle="#43dfff";ctx.lineWidth=6;
 ctx.strokeRect(0,0,world.w,world.h);
 items.forEach(item=>{
  if(item.type==="coin")drawCoin(item.x,item.y,t/300+item.phase);
  else drawGem(item.x,item.y,t/500+item.phase);
 });
 ctx.fillStyle="#38eaff";ctx.shadowColor="#00dfff";
 ctx.shadowBlur=20;
 ctx.beginPath();ctx.arc(player.x,player.y,player.size,0,Math.PI*2);ctx.fill();
 ctx.shadowBlur=0;
 ctx.fillStyle="white";ctx.beginPath();
 ctx.arc(player.x-5,player.y-4,3,0,Math.PI*2);
 ctx.arc(player.x+5,player.y-4,3,0,Math.PI*2);ctx.fill();
 ctx.restore();
}

function loop(t){
 update();render(t);requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
</script>
</body>
</html>

