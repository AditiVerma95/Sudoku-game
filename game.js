const $=s=>document.getElementById(s),menu=$('menu'),play=$('play'),modal=$('modal'),board=$('board')
const paths={home:'M3 11L12 3 21 11V21H15V14H9V21H3Z',sound:'M3 9H7L12 5V19L7 15H3Z M16 9Q19 12 16 15M19 6Q25 12 19 18',off:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15',palette:'M12 2a10 10 0 1 0 0 20c6 0-2-7 5-7 8 0 6-13-5-13Z M7 11h.5M11 7h.5M16 8h.5M8 16h.5',pause:'M8 5V19M16 5V19',Undo:'M9 4L3 10 9 16M3 10H15A5 5 0 0 1 15 20H12',Erase:'M3 14L14 3 21 10 11 20H9Z M8 9L15 16 M10 20H22',Notes:'M4 16L17 3 21 7 8 20 3 21Z M14 6L18 10',Hint:'M9 17C9 14 5 13 5 9A7 7 0 1 1 19 9C19 13 15 14 15 17ZM10 21H14'}
function icon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
for(let k of ['home','palette','pause'])$(k).innerHTML=icon(k)
function load(k){try{return JSON.parse(localStorage[k])}catch{}}
function save(k,v){try{localStorage[k]=JSON.stringify(v)}catch{}}
let g=load('bunny1'),mute=load('quiet'),audio,notes=false,historyList=[]
const music = new Audio('Audio/deawthanapon-lofi-relax-beat-loop-bpm-88-eb-major-ii-v-i-361752.mp3')
music.loop = true
music.volume = 0.25
let interacted = false
function syncMusic() {
  if (mute || document.hidden) music.pause()
  else if (interacted && music.paused) music.play().catch(() => {}) // Retry on the next gesture.
}
function activateMusic() {
  interacted = true
  syncMusic()
}
document.addEventListener('click', activateMusic)
document.addEventListener('keydown', activateMusic)
document.addEventListener('visibilitychange', syncMusic)
function tone(freq=530){try{if(mute)return
audio??=new AudioContext()
let o=audio.createOscillator(),a=audio.createGain()
o.frequency.value=freq;o.connect(a);a.connect(audio.destination);a.gain.value=.06;a.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.17);o.start();o.stop(audio.currentTime+.18)}catch{}}
function sound(){ $('sound').innerHTML=icon(mute?'off':'sound');$('sound').ariaLabel=mute?'Enable sound':'Mute sound'}
sound();$('sound').onclick=()=>{mute=!mute;save('quiet',mute);sound()}
document.addEventListener('click',e=>{if(e.target.closest('button'))tone(420)})
const themes={'Mint':['#86e2c3','#117559','#ffffff'],'Peach':['#ffb699','#a74328','#fffaf6'],'Lilac':['#cebaff','#7046b1','#fdfaff'],'Sky':['#98d9ff','#206baf','#f7fcff']}
function theme(k){themes[k].forEach((v,i)=>document.body.style.setProperty(['--pop','--deep','--paper'][i],v));save('coat',k)}
theme(load('coat')||'Mint')
function button(parent,label,fn){let b=document.createElement('button');b.innerHTML=label;b.onclick=fn;parent.append(b);return b}
function popup(title,items,body='',close='Back'){
modal.innerHTML='<h2>'+title+'</h2>'+body
for(let [label,fn] of items)button(modal,label,()=>{modal.close();fn()})
button(modal,close,()=>modal.close()).className='primary'
modal.showModal()}
$('palette').onclick=()=>popup('Appearance',Object.entries(themes).map(([k,t])=>['<i style="background:'+t[0]+'"></i>'+k,()=>theme(k)]))
$('help').onclick=()=>popup('How to play',[],'<p>Fill each row, column and 3 × 3 box with the numbers 1 to 9, using each number once.</p><p>Tap a square, then a number. Pink marks a wrong answer. Use Notes for possible numbers or Hint to reveal a square.</p>','Got it')
const cells=Array.from({length:81},(_,i)=>i),row=i=>Math.floor(i/9),col=i=>i%9,box=i=>Math.floor(i/27)*3+Math.floor(col(i)/3),peer=(i,j)=>row(i)==row(j)||col(i)==col(j)||box(i)==box(j)
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function unique(a){
let r=Array(9).fill(0),c=r.slice(),b=r.slice(),count=0
function toggle(i,m){r[row(i)]^=m;c[col(i)]^=m;b[box(i)]^=m}
for(let i of cells)if(a[i])toggle(i,1<<a[i])
function solve(){
let best=10,p=-1,mask
for(let i of cells)if(!a[i]){
let m=1022&~(r[row(i)]|c[col(i)]|b[box(i)]),n=0
for(let x=m;x;x&=x-1)n++
if(!n)return
if(n<best){best=n;p=i;mask=m;if(n==1)break}}
if(p<0){count++;return}
a[p]=-1
while(mask&&count<2){let bit=mask&-mask;mask-=bit;toggle(p,bit);solve();toggle(p,bit)}
a[p]=0}
solve();return count==1}
function fresh(name,n){
let group=()=>shuffle([0,1,2]),order=()=>group().flatMap(x=>group().map(y=>3*x+y)),r=order(),c=order(),digits=shuffle([1,2,3,4,5,6,7,8,9])
let sol=cells.map(i=>digits[(3*r[row(i)]+Math.floor(r[row(i)]/3)+c[col(i)])%9]),fixed=sol.slice()
for(let i of shuffle(cells.slice())){fixed[i]=0;if(!unique(fixed))fixed[i]=sol[i];else if(!--n)break}
g={name,sol,fixed,v:fixed.slice(),marks:cells.map(()=>0),sec:0,i:fixed.indexOf(0)}
historyList=[];openGame()}
$('start').onclick=()=>popup('New game',['Easy','Medium','Hard'].map((k,i)=>[k,()=>fresh(k,[37,46,54][i])]),g?'<p>Choosing a difficulty replaces your saved puzzle.</p>':'')
function lobby(){menu.hidden=false;play.hidden=$('home').hidden=true;$('resume').hidden=!g}
function openGame(){menu.hidden=true;play.hidden=$('home').hidden=false;notes=false;draw()}
$('resume').onclick=openGame;$('home').onclick=lobby;$('pause').onclick=()=>popup('Paused',[['Main menu',lobby]],'','Resume')
function clock(){return [Math.floor(g.sec/60),g.sec%60].map(x=>String(x).padStart(2,'0')).join(':')}
setInterval(()=>{if(!play.hidden&&!modal.open&&!document.hidden){g.sec++;$('time').textContent=clock();save('bunny1',g)}},1000)
for(let i of cells){let b=button(board,'',()=>{g.i=i;draw()});b.ariaLabel='Row '+(row(i)+1)+' column '+(col(i)+1)}
for(let i=1;i<=9;i++)button($('keys'),i,()=>put(i))
function draw(){
save('bunny1',g);$('time').textContent=clock();$('level').textContent=g.name
$('Notes').className=notes?'active':''
for(let i of cells){
let b=board.children[i],v=g.v[i]
b.className=(i==g.i?'active':v&&v==g.v[g.i]?'same':peer(i,g.i)?'peer':'')+(v&&v!=g.sol[i]?' bad':v&&!g.fixed[i]&&i!=g.i?' entered':'')
b.innerHTML=v||(g.marks[i]?'<span class=notes>'+Array.from({length:9},(_,j)=>'<span>'+(g.marks[i]&(2<<j)?j+1:'')+'</span>').join('')+'</span>':'')
}}
function put(n,hint=false){
let i=g.i
if(g.fixed[i])return
if(notes&&n&&!hint&&g.v[i])return
historyList.push([g.v.slice(),g.marks.slice(),i])
if(notes&&n&&!hint)g.marks[i]^=1<<n
else{g.v[i]=n;g.marks[i]=0
if(n==g.sol[i])for(let j of cells)if(peer(i,j))g.marks[j]&=~(1<<n)
tone(n&&n!=g.sol[i]?210:680)}
draw()
if(g.v.every((v,j)=>v==g.sol[j])){
let result=g.name+' · '+clock();g=null;save('bunny1',g);lobby();tone(900);popup('Puzzle complete!',[['New game',()=>$('start').click()]],'<p style="text-align:center">'+result+'</p>','Main menu')}}
for(let [k,fn] of Object.entries({Undo:()=>{if(historyList.length){[g.v,g.marks,g.i]=historyList.pop();draw()}},Erase:()=>put(0),Notes:()=>{notes=!notes;draw()},Hint:()=>{if(g.v[g.i]==g.sol[g.i])g.i=cells.find(j=>g.v[j]!=g.sol[j]);put(g.sol[g.i],true)}}))button($('actions'),icon(k)+k,fn).id=k
document.onkeydown=e=>{if(play.hidden||modal.open||e.ctrlKey||e.metaKey)return
if(/^[1-9]$/.test(e.key))put(+e.key)
if(['Backspace','Delete','0'].includes(e.key))put(0)
if(e.key=='n')$('Notes').click()
let d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key]
if(d){e.preventDefault();g.i=(g.i+d+81)%81;draw()}}
lobby()

