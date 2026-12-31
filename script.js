const verses = [
  {text:"“For I know the plans I have for you,” declares the Lord, “plans to prosper you and not to harm you, plans to give you hope and a future.”",ref:"JEREMIAH 29:11"},
  {text:"“The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.”",ref:"NUMBERS 6:24–25"},
  {text:"“Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.”",ref:"JOSHUA 1:9"},
  {text:"“Commit to the Lord whatever you do, and he will establish your plans.”",ref:"PROVERBS 16:3"},
  {text:"“The steadfast love of the Lord never ceases; his mercies never come to an end; they are new every morning.”",ref:"LAMENTATIONS 3:22–23"},
  {text:"“Trust in the Lord with all your heart and lean not on your own understanding.”",ref:"PROVERBS 3:5"},
  {text:"“I can do all things through him who strengthens me.”",ref:"PHILIPPIANS 4:13"},
  {text:"“This is the day that the Lord has made; let us rejoice and be glad in it.”",ref:"PSALM 118:24"}
];
const verseText=document.getElementById('verseText'), verseRef=document.getElementById('verseReference'), progress=document.getElementById('verseProgress');
const HOLD=18000, FADE=850; let verseIndex=0, verseStarted=Date.now();
function showVerse(i){verseText.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(8px)'}],{duration:FADE/2,fill:'forwards'}).onfinish=()=>{verseText.textContent=verses[i].text;verseRef.textContent=verses[i].ref;verseText.animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'translateY(0)'}],{duration:FADE/2,fill:'forwards'});};}
function verseLoop(){const elapsed=Date.now()-verseStarted;progress.style.width=`${Math.min(100,elapsed/HOLD*100)}%`;if(elapsed>=HOLD){verseIndex=(verseIndex+1)%verses.length;verseStarted=Date.now();showVerse(verseIndex);}requestAnimationFrame(verseLoop)}requestAnimationFrame(verseLoop);
const cards={};document.querySelectorAll('.unit').forEach(u=>cards[u.dataset.unit]=u.querySelector('.flip-card'));
function setDigit(unit,value){const card=cards[unit],old=card.querySelector('.digit');if(old.textContent===value)return;const next=card.querySelector('.digit-next');next.textContent=value;card.classList.remove('flipping');void card.offsetWidth;card.classList.add('flipping');setTimeout(()=>{old.textContent=value;card.classList.remove('flipping')},470);}
const pad=n=>String(n).padStart(2,'0');
let celebrated=false;
function updateClock(){const now=new Date();let target=new Date(now.getFullYear()+1,0,1,0,0,0,0);const diff=Math.max(0,target-now);if(diff===0){if(!celebrated){celebrated=true;document.getElementById('midnight').hidden=false;startConfetti();document.getElementById('yearLabel').textContent='HAPPY NEW YEAR';}return;}
const s=Math.floor(diff/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60;
setDigit('days',pad(d));setDigit('hours',pad(h));setDigit('minutes',pad(m));setDigit('seconds',pad(sec));document.getElementById('yearLabel').textContent=`WELCOME ${target.getFullYear()}`;}
updateClock();setInterval(updateClock,250);
const fsBtn=document.getElementById('fullscreenBtn');fsBtn.addEventListener('click',async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch(e){console.warn('Fullscreen unavailable',e)}});
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;fsBtn.querySelector('.fs-label').textContent=on?'EXIT FULL SCREEN':'FULL SCREEN';fsBtn.setAttribute('aria-label',on?'Exit full screen':'Enter full screen')});
let confettiFrame;function startConfetti(){const canvas=document.getElementById('confetti'),ctx=canvas.getContext('2d');canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);const bits=Array.from({length:170},()=>({x:Math.random()*innerWidth,y:-Math.random()*innerHeight,w:4+Math.random()*6,h:7+Math.random()*9,v:2+Math.random()*4,a:Math.random()*6.28,spin:(Math.random()-.5)*.14,life:Math.random()*220}));const colors=['#f4d6a8','#fff0d8','#d89b70','#b8a8d8','#f4eee6'];function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);bits.forEach(b=>{b.y+=b.v;b.x+=Math.sin(b.a)*1.3;b.a+=b.spin;if(b.y>innerHeight+20){b.y=-20;b.x=Math.random()*innerWidth}ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);ctx.fillStyle=colors[Math.floor((b.life++)%colors.length)];ctx.fillRect(-b.w/2,-b.h/2,b.w,b.h);ctx.restore()});confettiFrame=requestAnimationFrame(draw)}draw();window.addEventListener('resize',()=>{canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)},{once:true});}
