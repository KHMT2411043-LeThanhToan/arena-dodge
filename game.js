/* ===== ĐỘ KHÓ: chỉnh 3 hệ số này ===== spawn: số đạn (>1 = nhiều hơn), speed: tốc độ đạn (>1 = nhanh hơn), heal: lượng máu hồi bị động (<1 = ít hơn) */
const DIFF={spawn:1.2,speed:1.1,heal:0.5};
const CONTENT=window.CONTENT;
const ORIG_HTML='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
/* ============ CONSTANTS & UTILS ============ */
const W=900,H=520,FLOOR=470,WL=20,WR=880;
const cv=document.getElementById('c');let ctx=cv.getContext('2d');
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let AC=null;
let SOUND=true;
function beep(f=440,d=.08,v=.04,type='square'){if(!SOUND)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}

/* ============ QUESTION BANK (mở rộng bằng cách thêm vào mảng) ============ */
const QUESTIONS=[
 {q:'Ngôn ngữ nào chạy trực tiếp trên trình duyệt?',o:['Python','JavaScript','C++','Java'],a:1,d:1},
 {q:'HTML viết tắt của?',o:['HyperText Markup Language','High Tech Modern Language','Home Tool Markup Language','Hyperlink Text Markup'],a:0,d:1},
 {q:'Thủ đô của Việt Nam?',o:['Hà Nội','Huế','Đà Nẵng','Cần Thơ'],a:0,d:1},
 {q:'Bánh tét thường được ăn vào dịp nào?',o:['Trung thu','Tết Nguyên Đán','Giáng sinh','Quốc khánh'],a:1,d:1},
 {q:'Màu nào KHÔNG thuộc nhóm màu cơ bản RGB?',o:['Đỏ','Lục','Lam','Vàng'],a:3,d:1},
 {q:'2^10 bằng bao nhiêu?',o:['512','1024','2048','100'],a:1,d:2},
 {q:'Độ phức tạp của tìm kiếm nhị phân?',o:['O(n)','O(n²)','O(log n)','O(1)'],a:2,d:2},
 {q:'Đơn vị của lực trong hệ SI?',o:['Joule','Newton','Watt','Pascal'],a:1,d:2},
 {q:'Trong Canvas, phương thức nào vẽ đường tròn qua path?',o:['circle()','arc()','round()','ellipse2()'],a:1,d:2},
 {q:'Quy tắc Bayes dùng để?',o:['Tính xác suất có điều kiện','Sắp xếp dữ liệu','Mã hóa','Nén ảnh'],a:0,d:3},
 {q:'Dijkstra giải bài toán nào?',o:['Đường đi ngắn nhất (trọng số không âm)','Cây khung nhỏ nhất','Sắp xếp mảng','Tô màu đồ thị'],a:0,d:3},
 {q:'Random Forest thuộc nhóm phương pháp nào?',o:['Ensemble','Phân cụm thuần','Tiền xử lý','Chỉ là KNN'],a:0,d:3},
 {q:'Hệ số Gini dùng để đo?',o:['Độ bất bình đẳng','Nhiệt độ','Tốc độ','Độ sáng'],a:0,d:3}
];
const Qstate={used:[]};

/* ============ MAPS (ngẫu nhiên mỗi vòng) ============ */
const MAPS=CONTENT.maps;
const STARS=Array.from({length:80},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+.5}));

function drawMap(m,t){drawMap0(m,t);drawMapX(m,t)}
function drawMap0(m,t){
 // nền gradient
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,m.c[0]);g.addColorStop(1,m.c[1]);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();
 if(m.id==='lab'){ // Phòng thí nghiệm: tấm kim loại, ống neon, đèn cảnh báo
   ctx.strokeStyle='rgba(148,163,184,.12)';ctx.lineWidth=2;
   for(let x=0;x<W;x+=90){ctx.strokeRect(x+4,20,82,FLOOR-40)}
   const pipes=[[60,0,60,300],[180,120,180,H],[320,0,320,200],[600,0,600,160],[760,0,760,260],[860,90,860,H]];
   pipes.forEach((p,i)=>{ctx.lineWidth=4;ctx.strokeStyle=i%2?'rgba(168,85,247,.35)':'rgba(34,211,238,.35)';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[2],p[3]);ctx.stroke();
     ctx.fillStyle='rgba(34,211,238,.5)';ctx.fillRect(p[0]-3,p[3]-4,6,6)});
   ctx.fillStyle=`rgba(239,68,68,${.15+.1*Math.sin(t*5)})`;ctx.beginPath();ctx.arc(450,40,10,0,7);ctx.fill();
   for(const gx of[90,700]){ctx.strokeStyle='rgba(148,163,184,.25)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(gx,FLOOR-14,24,0,7);ctx.stroke();ctx.lineWidth=2;for(let i=0;i<6;i++){const a=i*Math.PI/3+t*2;ctx.beginPath();ctx.moveTo(gx,FLOOR-14);ctx.lineTo(gx+Math.cos(a)*20,FLOOR-14+Math.sin(a)*20);ctx.stroke()}}
 }
 if(m.id==='temple'){ // Độ kiếp: sương mù, bùa đỏ, âm dương, cột đá
   ctx.fillStyle='rgba(180,200,210,.08)';ctx.fillRect(0,0,W,H);
   for(let i=0;i<4;i++){const cx=((t*12+i*260)%(W+200))-100;ctx.fillStyle='rgba(203,213,225,.07)';ctx.beginPath();ctx.ellipse(cx,120+i*60,160,30,0,0,7);ctx.fill()}
   ctx.fillStyle='#334155';for(let x=0;x<W;x+=120){ctx.fillRect(x+8,FLOOR-190,8,150)}
   const talis=[[90,140],[800,130],[280,260],[640,300]];
   for(const[x,y]of talis){ctx.fillStyle='#fde68a';ctx.fillRect(x-14,y-40,28,80);ctx.strokeStyle='#b91c1c';ctx.lineWidth=3;ctx.strokeRect(x-14,y-40,28,80);ctx.fillStyle='#b91c1c';ctx.fillRect(x-8,y-22,16,4);ctx.fillRect(x-8,y-6,16,4);ctx.fillRect(x-8,y+10,16,4)}
   ctx.save();ctx.translate(760,200);ctx.rotate(t*.5);ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.arc(0,0,30,0,7);ctx.fill();ctx.fillStyle='#0f172a';ctx.beginPath();ctx.arc(0,0,30,Math.PI/2,Math.PI*1.5);ctx.fill();ctx.restore();
   ctx.strokeStyle=`rgba(251,191,36,${.35+.25*Math.sin(t*4)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(450,150,70,0,7);ctx.stroke();
 }
 if(m.id==='dungeon'){ // Hầm ngục: tường gạch, đuốc, xích, lồng sắt
   ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;
   for(let y=0;y<H;y+=28)for(let x=((y/28)%2)*36;x<W;x+=72)ctx.strokeRect(x,y,72,28);
   ctx.fillStyle='rgba(20,30,20,.35)';ctx.fillRect(0,0,W,H);
   ctx.strokeStyle='#52525b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(60,0);ctx.lineTo(60,140);ctx.stroke();ctx.beginPath();ctx.moveTo(840,0);ctx.lineTo(840,120);ctx.stroke();
   for(const x of[120,780]){ctx.fillStyle='#78350f';ctx.fillRect(x-3,190,6,40);const fl=Math.sin(t*12+x)*3;ctx.fillStyle='#f97316';ctx.beginPath();ctx.ellipse(x,186+fl*.3,8,14+fl,0,0,7);ctx.fill();
     ctx.fillStyle=`rgba(249,115,22,${.22+.1*Math.sin(t*9+x)})`;ctx.beginPath();ctx.arc(x,200,70,0,7);ctx.fill()}
   ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,FLOOR-24,W,24);
 }
 if(m.id==='minimal'){ // Tối giản: khung tương phản cao
   ctx.strokeStyle='rgba(255,255,255,.15)';ctx.lineWidth=1;ctx.strokeRect(WL+6,6,WR-WL-12,FLOOR-6);
 }
 if(m.id==='space'){ // Trạm vũ trụ: sao, hành tinh
   ctx.fillStyle='#fff';
   for(const s of STARS){ctx.globalAlpha=.4+.6*Math.abs(Math.sin(t+s.x));ctx.fillRect(s.x,s.y,s.s,s.s)}
   ctx.globalAlpha=1;
   const pg=ctx.createRadialGradient(780,110,10,780,110,70);pg.addColorStop(0,'#f0abfc');pg.addColorStop(1,'#4c1d95');
   ctx.fillStyle=pg;ctx.beginPath();ctx.arc(780,110,60,0,7);ctx.fill();
   ctx.strokeStyle='rgba(216,180,254,.5)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(780,110,90,14,-.3,0,7);ctx.stroke();
 }
 ctx.restore();
 // vignette
 const v=ctx.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,W*.65);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');
 ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 // sàn, tường, trần
 ctx.fillStyle=m.fl;ctx.fillRect(0,FLOOR,W,H-FLOOR);if(!P.inf){ctx.fillRect(0,0,WL,H);ctx.fillRect(WR,0,W-WR,H)}
 ctx.fillStyle='rgba(255,255,255,.05)';for(let x=WL;x<WR;x+=40)ctx.fillRect(x,FLOOR+8,1,H-FLOOR);
 ctx.fillStyle=m.acc;ctx.fillRect(0,FLOOR,W,3);if(!P.inf){ctx.fillRect(WL-2,0,2,H);ctx.fillRect(WR,0,2,H)}
 for(const[x,y,w]of m.plat){ctx.shadowColor=m.acc;ctx.shadowBlur=10;ctx.fillStyle=m.acc;ctx.fillRect(x,y,w,6);ctx.shadowBlur=0}
}

/* ============ GAME STATE ============ */
const P={x:450,y:FLOOR,vx:0,vy:0,face:1,cr:false,gnd:true,jumps:1,maxJ:1,dash:0,dashCD:0,hasDash:false,inv:0,para:0,frozen:0,slow:0,poison:[],pt:0,scale:1,shrinks:0,speedM:1,jumpM:1,shield:0,dot:false,walk:0};
const G={mode:'menu',round:1,t:0,hp:30,map:MAPS[0],bulletM:1,healPerQ:1,imm:{},corrects:0,storm:0,stormCD:0,timeLeft:20,spawnT:.6,bullets:[],parts:[],texts:[],flash:0,shake:0,banner:null,bannerT:0,best:0};
const Q={kind:'',n:0,cur:null};
const K={l:false,r:false,d:false,u:false,ju:false,jd:false};
let jumpPressed=false,dashPressed=false;
const pw=()=>28*P.scale, ph=()=>(P.cr?28:56)*P.scale;

function drawMapX(m,t){
 const im=MAPIMG[m.id];if(!im)return;
 if(im.complete&&im.naturalWidth){
  const gyi=m.gy||im.naturalHeight,sc=Math.max(FLOOR/gyi,W/im.naturalWidth),vw=W/sc,vh=FLOOR/sc,sx=(im.naturalWidth-vw)*(.5+.5*Math.sin(t*.06));
  /* Nhịp đập tổ mẫu: nền rung khi tổ co bóp */
  const nk=(m.id==='nest'&&G.nestShakeT>0)?G.nestShakeT:0;
  ctx.save();ctx.translate(Math.sin(t*46)*3.5*nk,Math.cos(t*39)*1.8*nk);
  ctx.drawImage(im,sx,gyi-vh,vw,vh,0,0,W,FLOOR);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(0,0,W,FLOOR);
  ctx.restore();
  mapPlats(m,t);
 }
 mapFx(m,t);
 if(m.id==='laudaide'){   /* Lâu Đài Đế Vương: vệt sáng chéo từ cửa sổ kính vòm, bụi sáng trôi, lửa đèn chập chờn (nhẹ, giữ đạn dễ đọc) */
  ctx.save();for(let i=0;i<4;i++){const x=150+i*215+Math.sin(t*.2+i)*10,p=.05+.025*Math.sin(t*.6+i*1.7);const g=ctx.createLinearGradient(x,0,x+150,FLOOR);g.addColorStop(0,`rgba(253,224,171,${p*2})`);g.addColorStop(1,'rgba(253,224,171,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+46,0);ctx.lineTo(x+210,FLOOR);ctx.lineTo(x+100,FLOOR);ctx.closePath();ctx.fill()}
  for(let i=0;i<26;i++){const x=(((i*83)%W)+t*(3+(i%4))+i*17)%W,y=((i*47)%(FLOOR-30))+8+Math.sin(t*.5+i)*5;ctx.globalAlpha=.18+.22*Math.abs(Math.sin(t*.9+i));ctx.fillStyle='#fde68a';ctx.fillRect(x,y,1.6,1.6)}
  ctx.globalAlpha=.05+.03*Math.sin(t*11)*Math.sin(t*3.1);ctx.fillStyle='#fb923c';ctx.fillRect(0,0,W,FLOOR);ctx.restore()}
 if(m.id==='phucma'){   /* Phục Ma Ngự Trù Tử: sương mù đỏ sẫm trôi, chớp đỏ xa, tàn lửa từ vạc, gợn sáng mặt nước (không gây nhiễu sân đấu) */
  ctx.save();for(let i=0;i<6;i++){const x=((t*(6+i*2.5)+i*200)%(W+460))-230,y=130+i*48+Math.sin(t*.3+i*1.9)*9;ctx.save();ctx.translate(x,y);ctx.scale(1,.2);const g=ctx.createRadialGradient(0,0,10,0,0,190);g.addColorStop(0,'rgba(190,60,90,.20)');g.addColorStop(1,'rgba(190,60,90,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,190,0,7);ctx.fill();ctx.restore()}
  const c=(t*.3)%5;if(c<.15){const k=Math.sin(c/.15*3.14159);ctx.globalAlpha=.10*k;ctx.fillStyle='#fb7185';ctx.fillRect(0,0,W,FLOOR)}
  for(let i=0;i<12;i++){const side=i%2,ph=(t*.3+i*.083)%1,x=(side?W*.8:W*.2)+Math.sin(i*2.3+t*.8)*30,y=FLOOR*.62-ph*150;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle=i%3?'#f97316':'#fde047';ctx.fillRect(x,y,2,2)}
  for(let i=0;i<5;i++){const x=W*.25+i*W*.12,y=FLOOR*.8+Math.sin(i*2)*6;ctx.globalAlpha=.12+.1*Math.sin(t*1.5+i*1.3);ctx.fillStyle='#fde68a';ctx.fillRect(x,y,26,1.5)}
  ctx.restore()}
 if(m.id==='hacthienvuc'){   /* Hắc Thiên Vực: mây đen cuộn chậm, chớp tím yếu, quầng nhật thực đỏ sẫm thở nhẹ, tàn lửa đỏ bốc lên từ hai mép sàn */
  ctx.save();for(let i=0;i<5;i++){const x=((t*(5+i*3)+i*230)%(W+500))-250,y=40+i*46+Math.sin(t*.25+i*1.8)*8;ctx.save();ctx.translate(x,y);ctx.scale(1,.2);const g=ctx.createRadialGradient(0,0,10,0,0,210);g.addColorStop(0,'rgba(10,6,16,.38)');g.addColorStop(1,'rgba(10,6,16,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,210,0,7);ctx.fill();ctx.restore()}
  {const g=ctx.createRadialGradient(W*.8,95,20,W*.8,95,150);const p=.12+.06*Math.sin(t*.9);g.addColorStop(0,`rgba(244,63,94,${p})`);g.addColorStop(1,'rgba(244,63,94,0)');ctx.fillStyle=g;ctx.fillRect(W*.8-150,0,300,260)}
  const c=(t*.35)%4;if(c<.18){const k=Math.sin(c/.18*3.14159),lx=130+Math.floor(t*.35/4)*271%640;ctx.globalAlpha=.16*k;ctx.fillStyle='#c4b5fd';ctx.fillRect(0,0,W,FLOOR);ctx.globalAlpha=.55*k;ctx.strokeStyle='#e9d5ff';ctx.lineWidth=2;ctx.beginPath();let px=lx,py=20;ctx.moveTo(px,py);for(let j=0;j<7;j++){px+=((j*37+13)%23)-11;py+=34;ctx.lineTo(px,py)}ctx.stroke()}
  for(let i=0;i<14;i++){const side=i%2,ph=(t*.35+i*.07)%1,x=(side?W-45:25)+Math.sin(i*2.3+t)*28,y=FLOOR-8-ph*190;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle=i%3?'#ef4444':'#fb923c';ctx.fillRect(x,y,2,2)}
  ctx.restore()}
 if(m.id==='tinhha'){   /* Rìa Tinh Hà: parallax nhẹ - bụi sao 3 lớp trôi chậm, mảnh vỡ thiên thạch, quầng tinh vân rực nhẹ ở hai rìa báo ranh giới */
  ctx.save();for(let L=0;L<3;L++){const sp=3+L*5,n=14+L*6;for(let i=0;i<n;i++){const x=(((i*97+L*41)%W)-t*sp*(L+1)*.3+W*4)%W,y=((i*53+L*29)%(FLOOR-60))+10;ctx.globalAlpha=.25+.12*L+.15*Math.sin(t*(.8+L*.4)+i);ctx.fillStyle=L==2?'#e2e8f0':L==1?'#a5b4fc':'#64748b';ctx.fillRect(x,y,1+(L>1),1+(L>1))}}
  for(let i=0;i<6;i++){const x=((i*173+t*(6+i*2))%(W+80))-40,y=60+((i*71)%240)+Math.sin(t*.3+i)*8,r=3+(i%3)*2;ctx.globalAlpha=.55;ctx.fillStyle='#1e1b2e';ctx.strokeStyle='#4b5563';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-r*.3,y-r);ctx.lineTo(x+r,y-r*.2);ctx.lineTo(x+r*.5,y+r);ctx.lineTo(x-r*.6,y+r*.7);ctx.closePath();ctx.fill();ctx.stroke()}
  for(const sg of[0,1]){const x=sg?W:0,g=ctx.createRadialGradient(x,FLOOR-40,10,x,FLOOR-40,170);const p=.12+.07*Math.sin(t*1.3+sg*2);g.addColorStop(0,`rgba(${sg?'167,139,250':'125,211,252'},${p*2})`);g.addColorStop(1,`rgba(${sg?'167,139,250':'125,211,252'},0)`);ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(sg?W-170:0,FLOOR-210,170,210)}
  ctx.restore()}
 if(m.id==='thoikhong'){   /* Vết Nứt Thời Không: bụi thời gian vàng/xanh trôi ngược chiều kim đồng hồ */
  ctx.save();for(let i=0;i<22;i++){const a=t*(.06+(i%5)*.012)*(i%2?-1:1)+i*.9,rr=90+((i*53)%330),x=W/2+Math.cos(a)*rr*1.45,y=FLOOR*.45+Math.sin(a)*rr*.6;ctx.globalAlpha=.35+.35*Math.sin(t*1.6+i);ctx.fillStyle=i%3?'#fde68a':'#7dd3fc';ctx.fillRect(x,y,2,2)}ctx.restore()}
 if(m.id==='hacchuong'){   /* Hắc Chướng Cổ Cốc: sương chướng khí tím nhạt trôi lững lờ (nhẹ, không che tầm nhìn) */
  ctx.save();for(let i=0;i<6;i++){const x=((t*(7+i*2.5)+i*210)%(W+480))-240,y=150+i*52+Math.sin(t*.35+i*1.7)*10,k=.5+.5*Math.sin(t*.3+i*2.1);ctx.save();ctx.translate(x,y);ctx.scale(1,.22);const g=ctx.createRadialGradient(0,0,10,0,0,190);g.addColorStop(0,'rgba(167,139,250,'+(.13+.05*k)+')');g.addColorStop(1,'rgba(167,139,250,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,190,0,7);ctx.fill();ctx.restore()}ctx.restore()}
 if(m.id==='nguyetquang'){   /* Nguyệt Quang Giáo Đường: chùm sáng trăng xanh từ cửa kính hoa, bụi sáng bay lên, đom đóm xanh quanh bụi hoa (nhẹ, giữ đạn dễ đọc) */
  ctx.save();{const p=.10+.05*Math.sin(t*.7),g=ctx.createLinearGradient(W/2,0,W/2,FLOOR);g.addColorStop(0,`rgba(147,197,253,${p*2})`);g.addColorStop(1,'rgba(147,197,253,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(W/2-58,0);ctx.lineTo(W/2+58,0);ctx.lineTo(W/2+210,FLOOR);ctx.lineTo(W/2-210,FLOOR);ctx.closePath();ctx.fill()}
  for(let i=0;i<24;i++){const ph=(t*.07+i*.0417)%1,x=((i*79)%W)+Math.sin(t*.6+i)*14,y=FLOOR-ph*(FLOOR-30);ctx.globalAlpha=.55*Math.sin(ph*3.1416);ctx.fillStyle=i%3?'#bfdbfe':'#a5f3fc';ctx.fillRect(x,y,1.8,1.8)}
  for(let i=0;i<9;i++){const x=(i<5?90+i*55:560+(i-5)*70)+Math.sin(t*.5+i*2)*18,y=FLOOR-60-((i*37)%90)+Math.cos(t*.7+i)*10;ctx.globalAlpha=.3+.5*Math.abs(Math.sin(t*1.3+i*1.9));ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(x,y,2.2,0,7);ctx.fill()}
  ctx.restore()}
 if(m.id==='caythegioi'){   /* Cây Thế Giới: tia nắng cầu vồng lung linh, lá xanh/vàng rơi chéo, đốm sáng thần thụ */
  ctx.save();for(let i=0;i<3;i++){const x=250+i*150+Math.sin(t*.25+i)*12,p=.05+.03*Math.sin(t*.5+i*2);const g=ctx.createLinearGradient(x,0,x+170,FLOOR);g.addColorStop(0,`rgba(254,243,199,${p*2})`);g.addColorStop(1,'rgba(254,243,199,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+60,0);ctx.lineTo(x+250,FLOOR);ctx.lineTo(x+110,FLOOR);ctx.closePath();ctx.fill()}
  for(let i=0;i<14;i++){const ph=(t*.05+i*.0714)%1,x=((i*131)%W)+ph*120-60+Math.sin(t*1.1+i)*18,y=ph*(FLOOR+20)-10;ctx.save();ctx.translate(x,y);ctx.rotate(t*1.3+i);ctx.globalAlpha=.6*Math.sin(ph*3.1416);ctx.fillStyle=i%3?'#86efac':'#fde68a';ctx.beginPath();ctx.ellipse(0,0,4.5,2.2,0,0,7);ctx.fill();ctx.restore()}
  for(let i=0;i<10;i++){const x=W*.45+Math.sin(i*2.7+t*.3)*120,y=70+((i*41)%220)+Math.cos(t*.4+i)*10;ctx.globalAlpha=.25+.4*Math.abs(Math.sin(t*1.1+i));ctx.fillStyle='#5eead4';ctx.fillRect(x,y,2,2)}
  ctx.restore()}
 if(m.id==='toantri'){   /* Toàn Tri Thư Viện: trang sách bay lượn, bụi vàng, ánh nến chập chờn */
  ctx.save();for(let i=0;i<11;i++){const ph=(t*.04+i*.0909)%1,x=((i*97)%W)+Math.sin(t*.6+i*1.7)*40,y=ph*(FLOOR+30)-15;ctx.save();ctx.translate(x,FLOOR-y+10);ctx.rotate(Math.sin(t*.9+i)*.8);ctx.globalAlpha=.55*Math.sin(ph*3.1416);ctx.fillStyle=i%3?'#fef3c7':'#e7d3a5';ctx.fillRect(-6,-4,12,8);ctx.strokeStyle='rgba(120,53,15,.5)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-4,-1);ctx.lineTo(4,-1);ctx.moveTo(-4,2);ctx.lineTo(3,2);ctx.stroke();ctx.restore()}
  for(let i=0;i<28;i++){const x=(((i*83)%W)+t*(2+(i%4)))%W,y=((i*47)%(FLOOR-40))+10+Math.sin(t*.5+i)*5;ctx.globalAlpha=.18+.3*Math.abs(Math.sin(t*.9+i));ctx.fillStyle='#fde68a';ctx.fillRect(x,y,1.8,1.8)}
  ctx.globalAlpha=.04+.03*Math.sin(t*9)*Math.sin(t*2.3);ctx.fillStyle='#fb923c';ctx.fillRect(0,0,W,FLOOR);ctx.restore()}
 if(m.id==='ice'){ctx.fillStyle='rgba(255,255,255,.8)';for(const s of STARS){const x=(s.x+t*(40+s.s*30)+Math.sin(t+s.y)*14)%W,y=(s.y+t*(50+s.s*40))%FLOOR;ctx.fillRect(x,y,s.s+.5,s.s+.5)}}
 if(m.id==='casino'){const w=G.wh,sp=w&&w.k?t*9:t*.8,cx=W/2,cy=38,R=24,col=['#dc2626','#fbbf24','#16a34a','#2563eb','#a855f7','#f97316'];
  ctx.save();ctx.translate(cx,cy);ctx.rotate(sp);for(let i=0;i<6;i++){ctx.fillStyle=col[i];ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,i*Math.PI/3,(i+1)*Math.PI/3);ctx.fill()}ctx.restore();
  ctx.strokeStyle='#fde047';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,R+2,0,7);ctx.stroke();ctx.fillStyle='#fde047';ctx.beginPath();ctx.moveTo(cx-6,cy-R-8);ctx.lineTo(cx+6,cy-R-8);ctx.lineTo(cx,cy-R+4);ctx.fill()}
 if(m.id==='void'&&(G.vtel>0||G.vflip>0)&&G.boss&&!G.boss.dead){const tl=G.vtel>0;ctx.fillStyle=tl?`rgba(244,114,182,${.06+.06*Math.sin(t*20)})`:'rgba(124,58,237,.16)';ctx.fillRect(0,0,W,FLOOR);ctx.fillStyle='rgba(233,213,255,.5)';ctx.font='bold 40px sans-serif';ctx.textAlign='center';for(let i=0;i<5;i++){const yy=((t*(tl?-140:-220)+i*110)%FLOOR+FLOOR)%FLOOR;ctx.fillText('▲',90+i*180,yy)}}
 if(m.id==='void'&&G.gf&&G.gf.k){ctx.fillStyle=G.gf.k==='low'?'rgba(125,211,252,.10)':'rgba(168,85,247,.14)';ctx.fillRect(0,0,W,FLOOR);
  if(G.gf.k==='pull'){ctx.fillStyle='rgba(216,180,254,.5)';ctx.font='bold 40px sans-serif';ctx.textAlign='center';for(let i=0;i<5;i++){const x=((t*160*G.gf.dir+i*180)%W+W)%W;ctx.fillText(G.gf.dir>0?'»':'«',x,260)}}}
}

/* ---- bệ đứng vẽ lại sau ảnh nền (ảnh phủ kín nên bệ phải vẽ sau) + hiệu ứng riêng 3 map mới ---- */
function mapPlats(m,t){
 for(const[x,y,w]of m.plat){
  if(m.id==='bamboo'){ctx.fillStyle='#3f4a3c';ctx.fillRect(x,y-2,w,11);ctx.fillStyle='#6b7a63';ctx.fillRect(x,y-2,w,3);ctx.fillStyle='#1f2a1e';for(let k=18;k<w;k+=34)ctx.fillRect(x+k,y-3,3,13);ctx.fillStyle='#b91c1c';ctx.beginPath();ctx.moveTo(x+w*.3,y-2);ctx.lineTo(x+w*.3+12,y-9);ctx.lineTo(x+w*.3+18,y-2);ctx.fill()}
  else if(m.id==='woods'){ctx.shadowColor='#2dd4bf';ctx.shadowBlur=12;ctx.fillStyle='#14b8a6';ctx.beginPath();ctx.ellipse(x+w/2,y+3,w/2,6,0,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#5eead4';ctx.fillRect(x+6,y,w-12,2)}
  else{ctx.shadowColor=m.acc;ctx.shadowBlur=10;ctx.fillStyle=m.acc;ctx.fillRect(x,y,w,6);ctx.shadowBlur=0}
 }
}
function mapFx(m,t){
 const cur=G.map===m,S=cur?G.mp:null;
 if(m.id==='woods'){
  ctx.save();
  for(let i=0;i<26;i++){const x=(i*97+Math.sin(t*.5+i)*30)%W,y=60+((i*53)%330)+Math.sin(t*.8+i*1.7)*16,a=.35+.55*Math.abs(Math.sin(t*1.3+i));ctx.globalAlpha=a;ctx.shadowColor='#fde047';ctx.shadowBlur=8;ctx.fillStyle='#fef08a';ctx.fillRect(x,y,2.5,2.5)}
  ctx.restore();
  for(const[px,py,pw2]of m.pads||[]){const sq=cur&&P.padT>0?.55:1,cx=px+pw2/2,c1=((px>450)?'#c084fc':'#22d3ee');
   ctx.fillStyle='#134e4a';ctx.fillRect(cx-6,py+4,12,FLOOR-py-4);
   ctx.shadowColor=c1;ctx.shadowBlur=16;ctx.fillStyle=c1;ctx.beginPath();ctx.ellipse(cx,py+2,pw2/2,11*sq,0,Math.PI,0);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle='rgba(255,255,255,.55)';for(let k=-1;k<=1;k++){ctx.beginPath();ctx.arc(cx+k*pw2*.24,py-4*sq,3,0,7);ctx.fill()}
   ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(px+4,py+1,pw2-8,3)}
  if(S&&S.pol)for(const q of S.pol){ctx.save();ctx.shadowColor=q.c?'#c084fc':'#fde047';ctx.shadowBlur=10;ctx.fillStyle=q.c?'#d8b4fe':'#fef08a';ctx.beginPath();ctx.arc(q.x,q.y,5,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(q.x,q.y,2,0,7);ctx.fill();ctx.restore()}
 }else if(m.id==='cityz'){
  if(cur){
   if(S&&S.el!==undefined&&S.el<1.9){ctx.fillStyle=`rgba(239,68,68,${.07+.09*Math.max(0,Math.sin(S.el*18))})`;ctx.fillRect(0,0,W,FLOOR)}
   for(const k of G.blocks||[]){
    const x0=k.x-k.w/2;
    if(k.st==='tel'){const a=.4+.4*Math.sin(G.t*28);ctx.save();ctx.strokeStyle=`rgba(248,113,113,${a})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(k.x,FLOOR-2,k.w/2+12,8,0,0,7);ctx.stroke();ctx.setLineDash([6,8]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(k.x,0);ctx.lineTo(k.x,FLOOR-8);ctx.stroke();ctx.restore();continue}
    const top=k.y-k.h;ctx.save();if(k.st==='land'&&k.life<1)ctx.globalAlpha=.4+.4*Math.abs(Math.sin(G.t*20));
    if(k.car){ctx.fillStyle='#57534e';ctx.fillRect(x0,top+k.h*.35,k.w,k.h*.65);ctx.fillStyle='#78716c';ctx.fillRect(x0+k.w*.15,top,k.w*.7,k.h*.4);ctx.fillStyle='#1c1917';ctx.fillRect(x0+k.w*.22,top+3,k.w*.56,k.h*.22);ctx.beginPath();ctx.arc(x0+k.w*.2,k.y,6,0,7);ctx.arc(x0+k.w*.8,k.y,6,0,7);ctx.fill()}
    else{ctx.fillStyle='#78716c';ctx.fillRect(x0,top,k.w,k.h);ctx.fillStyle='#a8a29e';ctx.fillRect(x0,top,k.w,5);ctx.fillStyle='#44403c';ctx.fillRect(x0+k.w*.3,top+10,3,k.h-10);ctx.fillRect(x0+k.w*.65,top+6,2,k.h-6);ctx.strokeStyle='#92400e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0+k.w*.2,top);ctx.lineTo(x0+k.w*.12,top-9);ctx.moveTo(x0+k.w*.8,top);ctx.lineTo(x0+k.w*.88,top-8);ctx.stroke()}
    ctx.restore()}
  }
  ctx.fillStyle=Math.sin(t*5)>0?'rgba(239,68,68,.9)':'rgba(120,20,20,.6)';ctx.fillRect(m.id==='cityz'?893:0,50,3,3);
 }else if(m.id==='bamboo'){
  ctx.save();ctx.fillStyle='#b91c1c';
  for(let i=0;i<14;i++){const x=((i*131+t*(14+i%4*6))%(W+40))-20,y=((i*71+t*(26+i%3*10))%FLOOR);ctx.save();ctx.translate(x,y);ctx.rotate(t*.8+i);ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(0,0,6,2.2,0,0,7);ctx.fill();ctx.restore()}
  ctx.restore();
  if(S&&S.t>0){ctx.strokeStyle='rgba(30,30,30,.22)';ctx.lineWidth=1.5;for(let i=0;i<9;i++){const y=40+i*48,x=((t*520*S.dir+i*210)%(W+240)+W+240)%(W+240)-120;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+S.dir*90,y+rnd(-3,3));ctx.stroke()}
   for(const l of S.lv){ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.r);ctx.fillStyle='#b91c1c';ctx.beginPath();ctx.ellipse(0,0,8,2.6,0,0,7);ctx.fill();ctx.restore()}}
 }
}
/* ============ BULLET TYPES ============ */
const BT={
 rain:{min:1,wt:10,c:'#67e8f9',sh:'streak',mk:()=>({x:rnd(WL+10,WR-10),y:-10,vx:0,vy:rnd(300,380),r:5})},
 high:{min:1,wt:6,c:'#f87171',sh:'bar',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:FLOOR-40,vx:L?400:-400,vy:0,r:8}}},
 roller:{min:1,wt:6,c:'#fb923c',sh:'bar',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:FLOOR-7,vx:L?330:-330,vy:0,r:7}}},
 sine:{min:2,wt:6,c:'#c084fc',sh:'circle',trail:1,mk:()=>{const L=Math.random()<.5,y=rnd(180,380);return{x:L?WL:WR,y,by:y,vx:L?240:-240,vy:0,r:8,t:0}},
   up:(b,dt)=>{b.t+=dt;b.x+=b.vx*dt;b.y=b.by+Math.sin(b.t*4)*60}},
 orb:{min:2,wt:5,c:'#fde047',sh:'glow',mk:()=>({x:rnd(200,700),y:rnd(80,300),vx:pick([-260,260]),vy:rnd(-200,200),r:10,bounce:6}),
   up:(b,dt)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;
     if(b.x<WL+b.r||b.x>WR-b.r){b.vx*=-1;b.bounce--;b.x=clamp(b.x,WL+b.r,WR-b.r)}
     if(b.y<b.r||b.y>FLOOR-b.r){b.vy*=-1;b.bounce--;b.y=clamp(b.y,b.r,FLOOR-b.r)}
     if(b.bounce<0)b.dead=true}},
 homing:{min:3,wt:3,c:'#f472b6',sh:'missile',trail:1,mk:()=>({x:rnd(100,800),y:-10,vx:0,vy:150,r:8,age:0}),
   up:(b,dt)=>{b.age+=dt;const dx=P.x-b.x,dy=(P.y-ph()/2)-b.y,d=Math.hypot(dx,dy)||1;
     b.vx+=(dx/d*260-b.vx)*dt*2;b.vy+=(dy/d*260-b.vy)*dt*2;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.age>3.5)b.dead=true}},
 burst:{min:3,wt:3,c:'#fca5a5',sh:'star',mk:()=>({x:rnd(150,750),y:-10,vx:0,vy:320,r:7}),
   up:(b,dt,out)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;
     if(b.y>130){b.dead=true;for(let i=0;i<7;i++){const a=Math.PI/2+(i-3)*.28;out.push({type:'ray',x:b.x,y:b.y,vx:Math.cos(a)*280,vy:Math.sin(a)*280,r:6})}}}},
 splitter:{min:3,wt:3,c:'#4ade80',sh:'circle',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:rnd(200,380),vx:L?320:-320,vy:0,r:10,age:0}},
   up:(b,dt,out)=>{b.age+=dt;b.x+=b.vx*dt;
     if((b.vx>0&&b.x>=WL+(WR-WL)*.35+ (WR-WL)*.25)||(b.vx<0&&b.x<=WR-(WR-WL)*.6)||b.age>1){
       b.dead=true;for(let i=0;i<5;i++){const a=rnd(0,Math.PI*2);out.push({type:'frag',x:b.x,y:b.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,r:5})}}}},
 gravity:{min:4,wt:3,c:'#60a5fa',sh:'diamond',mk:()=>({x:rnd(150,750),y:50,vx:rnd(-260,260),vy:0,r:9,fall:false}),
   up:(b,dt)=>{if(!b.fall){b.x+=b.vx*dt;if(b.x<WL+10)b.vx=Math.abs(b.vx);if(b.x>WR-10)b.vx=-Math.abs(b.vx);
       if(Math.abs(b.x-P.x)<14){b.fall=true;b.vy=350}}
     else{b.vy+=200*dt;b.y+=b.vy*dt}
     if(b.y>H+20)b.dead=true}},
 laser:{min:4,wt:2,c:'#ef4444',sh:'laser',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:0,vx:L?250:-250,vy:0,r:0,gap:rnd(100,360)}},
   up:(b,dt)=>{b.x+=b.vx*dt;if(b.x<-20||b.x>W+20)b.dead=true}},
 spike:{min:5,wt:3,c:'#e5e7eb',sh:'spike',mk:()=>({x:rnd(120,780),y:FLOOR,vx:0,vy:0,r:0,t:0}),
   up:(b,dt)=>{b.t+=dt;if(b.t>1.6)b.dead=true}},
 bomb:{min:5,wt:3,c:'#374151',sh:'bomb',mk:()=>({x:rnd(150,750),y:-10,vx:rnd(-80,80),vy:100,r:12,age:0,boom:0}),
   up:(b,dt)=>{if(b.boom>0){b.boom-=dt;if(b.boom<=0)b.dead=true;return}
     b.age+=dt;b.vy+=500*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
     if(b.y>=FLOOR-b.r||b.age>3){b.boom=.35;b.y=Math.min(b.y,FLOOR-b.r);b.noHit=true;explodeAt(b.x,b.y,110,'bomb')}}},
 chain:{min:5,wt:4,c:'#38bdf8',sh:'arc',mk:()=>({x:WL+5,y:rnd(150,380),vx:200,vy:0,r:11,age:0,boom:0}),
   up:(b,dt)=>{if(b.boom>0){b.boom-=dt;if(b.boom<=0)b.dead=true;return}
     b.age+=dt;b.x+=b.vx*dt;if(b.x>WR){b.vx=-Math.abs(b.vx)}if(b.x<WL){b.vx=Math.abs(b.vx)}
     if(Math.hypot(P.x-b.x,(P.y-ph()/2)-b.y)<30||b.age>2.6){b.boom=.35;b.noHit=true;explodeAt(b.x,b.y,110,'elec')}}},
 frost:{min:6,wt:4,c:'#e0f2fe',sh:'snow',trail:1,mk:()=>({x:rnd(WL+20,WR-20),y:-10,vx:rnd(-120,120),vy:200,r:9}),
   up:(b,dt,out)=>{b.x+=Math.sin(b.y/40)*40*dt;if(G.boss&&G.boss.d.ai==='yuki')b.x+=b.vx*dt;if(G.boss&&!G.boss.dead&&G.boss.d.ai==='yuki'&&(b.x<WL+b.r||b.x>WR-b.r)&&!b.split){b.split=1;b.dead=true;for(const q of[Math.PI/4,3*Math.PI/4,-Math.PI/4,-3*Math.PI/4])out.push({type:'bshot',x:clamp(b.x,WL+10,WR-10),y:b.y,vx:Math.cos(q)*240,vy:Math.sin(q)*240,r:7});burstParts(clamp(b.x,WL+10,WR-10),b.y,'#e0f2fe',8)}}},
 venom:{min:6,wt:4,c:'#22c55e',sh:'circle',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:FLOOR-rnd(20,120),vx:L?140:-140,vy:0,r:11}}},
 freeze:{min:7,wt:3,c:'#67e8f9',sh:'diamond',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:rnd(200,400),vx:L?520:-520,vy:0,r:8}}},
 blackhole:{min:7,wt:2,c:'#7c3aed',sh:'hole',noHit:true,mk:()=>({x:rnd(220,680),y:rnd(180,380),vx:0,vy:0,r:30,age:0}),
   up:(b,dt)=>{b.age+=dt;if(b.age>4.5)b.dead=true;
     if(!G.imm.gravity&&!P.lo_stable){const dx=b.x-P.x;if(Math.abs(dx)<300)P.x+=clamp(dx*1.4,-260,260)*dt}}},
 accel:{min:7,wt:3,c:'#fb7185',sh:'tri',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:rnd(250,400),vx:L?40:-40,vy:0,r:9,age:0}},
   up:(b,dt)=>{b.age+=dt;if(b.age>1)b.vx=Math.sign(b.vx||1)*700;b.x+=b.vx*dt;if(b.x<-30||b.x>W+30)b.dead=true}},
 phantom:{min:6,wt:3,c:'#e2e8f0',sh:'circle',alpha:.08,mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:rnd(150,430),vx:L?380:-380,vy:0,r:9}}},
 expanding:{min:6,wt:3,c:'#f0abfc',sh:'circle',mk:()=>({x:rnd(200,700),y:-10,vx:0,vy:180,r:4,age:0}),
   up:(b,dt)=>{b.age+=dt;b.r=4+Math.min(11,b.age*8);b.y+=b.vy*dt;if(b.y>H)b.dead=true}},
 portal:{min:8,wt:3,c:'#2dd4bf',sh:'ring',trail:1,mk:()=>{const L=Math.random()<.5;return{x:L?WL+5:WR-5,y:rnd(200,400),vx:L?300:-300,vy:0,r:9,age:0}},
   up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;if(b.x<WL-8)b.x=WR-10;if(b.x>WR+8)b.x=WL+10;if(b.age>6)b.dead=true}},
  bshot:{at:99,wt:0,c:'#f43f5e',trail:1,sh:'circle'},
  sgacc:{at:99,wt:0,c:'#fbbf24',sh:'circle',trail:1,up:(b,dt)=>sgAccUp(b,dt)},
  sgbomb:{at:99,wt:0,c:'#f59e0b',sh:'circle',up:(b,dt)=>sgBombUp(b,dt)},
  dfire:{at:99,wt:0,c:'#f97316',trail:1,sh:'circle'},
  ink:{at:99,wt:0,c:'#4c1d95',trail:1,sh:'circle'},
  blood:{at:99,wt:0,c:'#b91c1c',trail:1,sh:'circle'},
  /* Huyết Cầu (chiêu Cầu Máu Chuỗi của Bá Tước): bay uốn lượn về phía người chơi, hết hạn thì nổ thành vòng đạn máu nhỏ */
  vorb:{at:99,wt:0,c:'#dc2626',trail:1,sh:'circle',up:(b,dt,out)=>{b.age+=dt;const w=Math.sin(b.age*7+b.ph)*b.wv;b.x+=(b.vx-b.uy*w)*dt;b.y+=(b.vy+b.ux*w)*dt;
    if(b.age>=b.life){b.dead=true;burstParts(b.x,b.y,'#dc2626',12);beep(220,.08,.05,'triangle');for(let i=0;i<b.n;i++){const q=b.rot+i*Math.PI*2/b.n;out.push({type:'blood',x:b.x,y:b.y,vx:Math.cos(q)*210,vy:Math.sin(q)*210,r:6})}}}},
  sinfire:{at:99,wt:0,c:'#f0abfc',trail:1,sh:'circle'},
  yukibloom:{at:99,wt:0,c:'#e0f2fe',sh:'circle',up:(b,dt)=>{b.age+=dt;b.life-=dt;if(b.life<=0){b.dead=true;return}
    const g=G.gust,w=(g&&g.k==='blow'&&!P.lo_stable)?g.dir*190:0;
    if(b.age<1){b.x+=(b.tx-b.x)*Math.min(1,3*dt);b.y+=(b.ty-b.y)*Math.min(1,3*dt)}
    else{b.x+=(w+Math.sin(b.age*.9+b.ph)*14)*dt;b.y=b.ty+Math.sin(b.age*1.4+b.ph)*10}}},
  yukiicicle:{at:99,wt:0,c:'#bae6fd',sh:'circle',up:(b,dt,out)=>{b.age+=dt;
    if(!b.fall){if(b.age>=b.tel){b.fall=true;b.vy=120}}
    else{b.vy+=1600*dt;b.y+=b.vy*dt;if(b.y>=FLOOR-6){b.dead=true;burstParts(b.x,FLOOR,'#bae6fd',10);for(const d of[-1,1])out.push({type:'yukishard',x:b.x,y:FLOOR-8,vx:d*300,vy:0,r:8,age:0})}}}},
  yukishard:{at:99,wt:0,c:'#7dd3fc',trail:1,sh:'circle'},
  svacid:{at:99,wt:0,c:'#84cc16',trail:1,sh:'circle',up:(b,dt)=>{b.age+=dt;b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.y>FLOOR-b.r&&b.vy>0){b.y=FLOOR-b.r;b.vy=-690;b.bn++;burstParts(b.x,FLOOR,'#a3e635',6);beep(260,.05,.03,'sine');if(b.bn>=b.mx){b.dead=true;burstParts(b.x,FLOOR-6,'#84cc16',12)}}
    if(b.y<34&&b.vy<0){b.y=34;b.vy=Math.abs(b.vy)*.5}
    if(b.x<WL+10&&b.vx<0)b.vx=-b.vx;else if(b.x>WR-10&&b.vx>0)b.vx=-b.vx}},
  svpod:{at:99,wt:0,c:'#a3e635',sh:'circle',noHit:true,up:(b,dt,out)=>{b.age+=dt;b.y+=(b.ty-b.y)*Math.min(1,4*dt);b.x+=(b.tx-b.x)*Math.min(1,3*dt)+Math.sin(b.age*2+b.ph)*12*dt;
    if(b.age>=b.life){b.dead=true;burstParts(b.x,b.y,'#a3e635',14);beep(420,.08,.05,'square');
     const dirs=b.one?[P.x<b.x?-1:1]:[-1,1],sp=270+G.round*9;
     for(const d of dirs)out.push({type:'svlarva',x:b.x,y:b.y,vx:d*sp,vy:0,r:10,age:0})}}},
  svlarva:{at:99,wt:0,c:'#4ade80',sh:'circle',up:(b,dt)=>{b.age+=dt;if(b.y>=FLOOR-b.r-1){b.hopT=(b.hopT===undefined?rnd(.4,.8):b.hopT)-dt;if(b.hopT<=0){b.vy=-520;b.hopT=rnd(.9,1.2)}}if(b.y<FLOOR-b.r){b.vy+=1400*dt;b.y=Math.min(FLOOR-b.r,b.y+b.vy*dt)}else{b.y=FLOOR-b.r;b.vy=0}b.x+=b.vx*dt}},
  svring:{at:99,wt:0,c:'#86efac',sh:'circle',noHit:true,up:(b,dt)=>{b.age+=dt;b.rad+=b.sp*dt;if(b.rad>640){b.dead=true;return}
    if(!b.done&&G.mode==='playing'&&P.inv<=0&&P.ghostT<=0){const px=P.x-b.x,py=P.y-ph()/2-b.y,d=Math.hypot(px,py);
     if(Math.abs(d-b.rad)<10+pw()/4){let da=Math.atan2(py,px)-b.gap;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>b.gw){b.done=true;hurt(dmgOf(G.round))}}}}},
  sinspike:{at:99,wt:0,c:'#4ade80',trail:1,sh:'circle'},
  sinshard:{at:99,wt:0,c:'#fcd34d',sh:'circle',up:(b,dt)=>{b.age=(b.age||0)+dt;b.x+=b.vx*dt;b.y+=b.vy*dt}},
  sinorb:{at:99,wt:0,c:'#0b0b12',sh:'circle'},
  sinshade:{at:99,wt:0,c:'#14532d',sh:'circle',up:(b,dt)=>{b.life-=dt;if(b.life<=0){b.dead=true;return}const h=G.hist,tt=G.t-b.lag;let e=null;for(let i=h.length-1;i>=0;i--)if(h[i].t<=tt){e=h[i];break}if(e){b.x=e.x;b.y=e.y-26}}},
  bghost:{at:99,wt:0,c:'#e5e7eb',alpha:.18,sh:'circle',up:(b,dt,out)=>{b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if((G.round>=6||(G.boss&&(G.boss.pz||1)>=2))&&!b.sp&&b.age>.55){b.sp=1;const a=Math.atan2(b.vy,b.vx),v=Math.hypot(b.vx,b.vy);b.vx=Math.cos(a+.35)*v;b.vy=Math.sin(a+.35)*v;out.push({type:'bghost',x:b.x,y:b.y,vx:Math.cos(a-.35)*v,vy:Math.sin(a-.35)*v,r:10,s:b.s,age:1,sp:1})}}},
  bswell:{at:99,wt:0,c:'#e2e8f0',sh:'circle',up:(b,dt)=>{b.age+=dt;const tel=b.tel||.9;b.noHit=b.age<tel;if(b.age>=tel)b.r=Math.min(b.mx,6+(b.age-tel)*(b.gs||70));if(b.age>tel+1.7)b.dead=true}},
  bbounce:{at:99,wt:0,c:'#22d3ee',sh:'circle',trail:1,up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const hw=Math.min(430,polyHW(b.y)),l=450-hw,rr=450+hw;
    if(b.x<l+b.r){b.x=l+b.r;b.vx=Math.abs(b.vx)}if(b.x>rr-b.r){b.x=rr-b.r;b.vx=-Math.abs(b.vx)}
    if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)}if(b.y>FLOOR-b.r){b.y=FLOOR-b.r;b.vy=-Math.abs(b.vy)}if(b.age>6)b.dead=true}},
  cardlaser:{at:99,wt:0,c:'#22d3ee',sh:'cardlaser',mk:()=>({x:0,y:0,vx:0,vy:0,r:8,rot:0}),up:(b,dt)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=dt*16}},
  boomerang:{at:99,wt:0,c:'#fde047',sh:'boomerang',mk:()=>({x:0,y:190,vx:380,vy:0,r:18,rot:0,bounced:false}),up:(b,dt)=>{b.x+=b.vx*dt;b.rot+=dt*20;if(b.x<WL+b.r||b.x>WR-b.r){b.x=clamp(b.x,WL+b.r,WR-b.r);if(b.bounced){b.dead=true;return}b.bounced=true;b.vx*=-1;b.y=FLOOR-b.r-14;burstParts(b.x,b.y,'#fde047',8)}}},
  diceray:{at:99,wt:0,c:'#f87171',sh:'diceray',mk:()=>({x:0,y:0,vx:0,vy:0,r:6}),up:(b,dt)=>{b.x+=b.vx*dt;b.y+=b.vy*dt}},
  zegg:{at:99,wt:0,c:'#84cc16',sh:'circle',noHit:true,up:(b,dt,out)=>{b.age+=dt;if(b.age>=1.4){b.dead=true;out.push({type:b.hatch,x:b.x,y:FLOOR-14,vx:0,vy:0,r:14,age:0,sp:60,life:14,hopT:rnd(.5,1),hp:b.hatch==='zdreg'?2:1});burstParts(b.x,FLOOR-14,'#84cc16',10)}}},
  zdreg:{at:99,wt:0,c:'#64748b',sh:'circle',up:(b,dt)=>{b.age+=dt;b.x+=Math.sign(P.x-b.x)*(b.sp||60)*dt;b.y=FLOOR-b.r;if(b.age>(b.life||14))b.dead=true}},
  ztank:{at:99,wt:0,c:'#4d7c0f',sh:'circle',up:(b,dt)=>{b.age+=dt;b.x+=Math.sign(P.x-b.x)*(b.sp||40)*dt;b.y=FLOOR-b.r;if(b.age>(b.life||16))b.dead=true}},
  zbounce:{at:99,wt:0,c:'#a3e635',sh:'circle',up:(b,dt)=>{b.age+=dt;b.hopT-=dt;b.x+=Math.sign(P.x-b.x)*(b.sp||110)*dt;if(b.y>=FLOOR-b.r-1&&b.hopT<=0){b.vy=-430;b.hopT=b.evo?.7:1.1}b.vy=(b.vy||0)+1200*dt;b.y+=b.vy*dt;if(b.y>FLOOR-b.r){b.y=FLOOR-b.r;b.vy=0}if(b.age>12)b.dead=true}},
  spore:{at:99,wt:0,c:'#a3e635',sh:'circle',up:(b,dt)=>{b.age+=dt;b.vy=Math.min(240,(b.vy||0)+260*dt);b.y+=b.vy*dt;if(b.y>FLOOR-14||b.age>5)b.dead=true}},
  zgol:{at:99,wt:0,c:'#365314',sh:'circle',up:(b,dt,out)=>{b.age+=dt;b.x+=Math.sign(P.x-b.x)*(b.sp||25)*dt;b.y=FLOOR-b.r;b.sweepT=(b.sweepT===undefined?3.5:b.sweepT)-dt;if(b.sweepT<=0){b.sweepT=4.5;out.push({type:'gsweep',x:b.x,y:FLOOR-26,vx:Math.sign(P.x-b.x||1)*420,vy:0,r:14,age:0})}}},
  gsweep:{at:99,wt:0,c:'#4d7c0f',sh:'circle',up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;if(b.age>1.6||b.x<WL-40||b.x>WR+40)b.dead=true}},
  brood:{at:99,wt:0,c:'#7e22ce',sh:'circle',up:(b,dt,out)=>{b.age+=dt;b.y=FLOOR-b.r;b.spT=(b.spT===undefined?4:b.spT)-dt;if(b.spT<=0){b.spT=5;out.push({type:'zdreg',x:b.x,y:FLOOR-14,vx:0,vy:0,r:14,age:0,sp:60,life:14,hp:2})}}},
  vbat:{at:99,wt:0,c:'#7f1d1d',sh:'circle',noHit:false,mk:()=>({x:0,y:0,vx:0,vy:0,r:9,age:0,life:4.5}),up:(b,dt)=>{b.age+=dt;const dx=P.x-b.x,dy=(P.y-ph()/2)-b.y,d=Math.hypot(dx,dy)||1;const sp=200;b.vx+=(dx/d*sp-b.vx)*Math.min(1,3*dt);b.vy+=(dy/d*sp-b.vy)*Math.min(1,3*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.age>b.life)b.dead=true}},
  rose:{at:99,wt:0,c:'#b91c1c',sh:'circle',noHit:true,mk:()=>({x:0,y:0,vx:0,vy:0,r:14,age:0,life:6}),up:(b,dt)=>{b.age+=dt;b.y=FLOOR-10;if(b.age>b.life)b.dead=true}},
  gift:{at:99,wt:0,c:'#facc15',sh:'circle',mk:()=>({x:0,y:0,vx:0,vy:0,r:16,age:0,life:7}),up:(b,dt,out)=>{b.age+=dt;b.y+=Math.sin(b.age*2)*20*dt+30*dt;const hit=Math.abs(b.x-P.x)<b.r+pw()/2&&Math.abs(b.y-(P.y-ph()/2))<b.r+ph()/2;if(hit||b.age>b.life){b.dead=true;for(let i=0;i<8;i++){const q=i*Math.PI/4;out.push({type:'bshot',x:b.x,y:b.y,vx:Math.cos(q)*240,vy:Math.sin(q)*240,r:8})}burstParts(b.x,b.y,'#facc15',14)}}},
  jclone:{at:99,wt:0,c:'#a855f7',sh:'circle',noHit:true,mk:()=>({x:0,y:0,vx:0,vy:0,r:34,age:0}),up:(b,dt)=>{b.age+=dt;const B=G.boss,tx=(B&&!B.dead)?clamp(W-B.x+((b.slot||0)-1)*120,WL+60,WR-60):b.x;b.x+=(tx-b.x)*Math.min(1,2.2*dt);b.y=b.baseY+Math.sin(b.age*2.5+b.ph)*10}},
  ngpill:{at:99,wt:0,c:'#a3e635',sh:'circle',noHit:true,up:(b,dt)=>{b.age=(b.age||0)+dt;b.y=FLOOR-18+Math.sin(b.age*4)*3;if(b.age>14)b.dead=true}},
  ntg:{at:99,wt:0,c:'#fb7185',sh:'circle',noHit:true,
    up:(b,dt)=>{const B=G.boss;if(!B||B.dead||!B.ng){b.dead=true;return}b.age+=dt;const m=[B.x+B.ng.face*34,B.y-34];b.ox=m[0];b.oy=m[1];
      if(b.st==='out'){b.len+=b.sp*dt;if(b.len>=b.max)b.st='back';b.x=b.ox+Math.cos(b.ang)*b.len;b.y=b.oy+Math.sin(b.ang)*b.len;
        if(G.mode==='playing'&&!P.ghostT&&(P.inv<=0||B.ng.cb)&&!B.ng.pull&&Math.abs(b.x-P.x)<pw()/2+12&&Math.abs(b.y-(P.y-ph()/2))<ph()/2+12){b.st='hold';ngPullStart(B,b)}
        if(b.y>FLOOR+4){b.st='back'}}
      else if(b.st==='hold'){b.x=P.x;b.y=P.y-ph()/2;b.len=Math.hypot(b.x-b.ox,b.y-b.oy)}
      else{b.len-=b.sp*1.5*dt;if(b.len<=0){b.dead=true;if(B.ng.cb&&B.ng.cb.st==='web'&&!B.ng.pull)ngComboFail(B,'Lưỡi trượt! Combo hụt');return}b.x=b.ox+Math.cos(b.ang)*b.len;b.y=b.oy+Math.sin(b.ang)*b.len}}},
  nwb:{at:99,wt:0,c:'#c4b5fd',sh:'circle',noHit:true,
    up:(b,dt)=>{const B=G.boss;if(!B||B.dead||!B.ng){b.dead=true;return}b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(G.mode==='playing'&&!P.ghostT&&P.inv<=0&&circRect(b)){b.dead=true;burstParts(b.x,b.y,'#c4b5fd',16);ngWebHit(B,b);return}
      if(b.age>b.life||b.x<WL-30||b.x>WR+30||b.y>FLOOR+10||b.y<-40){b.dead=true;burstParts(b.x,Math.min(b.y,FLOOR-4),'#ddd6fe',8);if(b.combo&&B.ng.cb&&B.ng.cb.st==='web')ngComboFail(B,'Lưới trượt! Combo hụt')}}},
  nsn:{at:99,wt:0,c:'#2dd4bf',sh:'circle',noHit:true,
    up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(G.mode==='playing'&&!P.ghostT&&(b.force||P.inv<=0)&&circRect(b)){b.dead=true;burstParts(b.x,b.y,NG_COL[b.kind],12);const B=G.boss;ngHit(b.kind,b.dmg,b.force);return}
      if(b.y>=FLOOR-6){b.dead=true;burstParts(b.x,FLOOR-4,NG_COL[b.kind],10);if(b.kind==='snake'){G.ngPools=G.ngPools||[];G.ngPools.push({x:b.x,w:96,t:5,dmg:.25})}return}
      if(b.x<WL-30||b.x>WR+30||b.y<-60)b.dead=true}},
  nmk:{at:99,wt:0,c:'#a3e635',sh:'efx',noHit:true,up:(b,dt)=>{b.age+=dt;if(b.age>b.life)b.dead=true}},
  /* --- Trùng Vương (chỉ boss gọi ra) --- */
  bkwave:{at:99,wt:0,c:'#fb923c',sh:'circle',noHit:true,up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;if(b.x<WL-40||b.x>WR+40){b.dead=true;return}
    if(!b.hd&&P.y>FLOOR-46&&Math.abs(P.x-b.x)<pw()/2+14){b.hd=1;burstParts(P.x,P.y-20,'#fb923c',10);hurt(b.dmg)}}},
  bkthorn:{at:99,wt:0,c:'#fca5a5',sh:'circle',noHit:true,up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<-20||b.x>W+20||b.y<-20||b.y>FLOOR||b.age>3){b.dead=true;return}
    if(circRect(b)){b.dead=true;burstParts(b.x,b.y,'#fca5a5',8);hurt(b.dmg)}}},
  larva:{at:99,wt:0,c:'#fbbf24',sh:'circle',up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;b.y=FLOOR-9+Math.sin(b.age*14)*1.5;if(b.x<WL-30||b.x>WR+30)b.dead=true}},
  acid:{at:99,wt:0,c:'#84cc16',sh:'circle',up:(b,dt)=>{b.vy+=800*dt;b.y+=b.vy*dt;if(b.y>=FLOOR-4)b.dead=true}},
  vanlong:{at:99,wt:0,c:'#dc2626',sh:'circle',mk:()=>({x:0,y:0,vx:0,vy:0,r:14,age:0,life:7,base:0,amp:40,ph0:0}),up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;b.y=b.base+Math.sin(b.age*3+(b.ph0||0))*(b.amp||40);if(b.x<WL+12){b.x=WL+12;b.vx=Math.abs(b.vx)}if(b.x>WR-12){b.x=WR-12;b.vx=-Math.abs(b.vx)}if(b.age>b.life)b.dead=true}},
  thienthu:{at:99,wt:0,c:'#e2e8f0',sh:'circle',mk:()=>({x:0,y:0,vx:0,vy:0,r:16,age:0,life:4.5,sp:320}),up:(b,dt)=>{b.age+=dt;const dx=P.x-b.x,dy=(P.y-ph()/2)-b.y,d=Math.hypot(dx,dy)||1,sp=b.sp||320;b.vx+=(dx/d*sp-b.vx)*Math.min(1,.9*dt);b.vy+=(dy/d*sp-b.vy)*Math.min(1,.9*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.age>b.life)b.dead=true}},
  card:{at:2,maps:['casino'],wt:5,c:'#f8fafc',sh:'card',mk:()=>({x:WL,y:300,vx:340,vy:0,r:9,rot:0,red:Math.random()<.5}),up:(b,dt)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=dt*13}},
  dice:{at:2,maps:['casino'],wt:4,c:'#f1f5f9',sh:'dice',mk:()=>({x:rnd(150,750),y:-10,vx:rnd(-90,90),vy:120,r:11,rot:0,n:0,v:1+Math.floor(Math.random()*6)}),
    up:(b,dt,out)=>{b.vy+=1000*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vx*dt*.02+dt*4;
      if(b.x<WL+b.r||b.x>WR-b.r){b.vx*=-1;b.x=clamp(b.x,WL+b.r,WR-b.r)}
      if(b.y>=FLOOR-b.r){b.y=FLOOR-b.r;b.vy=-rnd(380,520);b.vx=rnd(-300,300);b.v=1+Math.floor(Math.random()*6);b.n++;burstParts(b.x,FLOOR,'#f1f5f9',6);if(b.n>=3){b.dead=true;diceFire(b,out)}}}},
  coin:{at:3,maps:['casino'],wt:4,c:'#facc15',sh:'coin',mk:()=>({x:rnd(WL+20,WR-20),y:-10,vx:0,vy:340,r:7,ph:Math.random()*6})},
  icicle:{at:2,maps:['ice'],wt:5,c:'#bae6fd',sh:'icicle',mk:()=>({x:rnd(100,800),y:28,vx:0,vy:0,r:10,fall:false,age:0}),
    up:(b,dt)=>{b.age+=dt;if(!b.fall){if(Math.abs(b.x-P.x)<46||b.age>4.5){b.fall=true;b.vy=80}}else{b.vy+=1500*dt;b.y+=b.vy*dt;if(b.y>FLOOR){b.dead=true;burstParts(b.x,FLOOR,'#bae6fd',10)}}}},
  /* ---- đạn mới ---- */
  bouncer:{wt:5,c:'#a3e635',sh:'bouncer',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:rnd(150,300),vx:L?270:-270,vy:0,r:10}},
    up:(b,dt)=>{b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>FLOOR-b.r){b.y=FLOOR-b.r;b.vy=-Math.max(430,Math.abs(b.vy)*.9)}}},
  boomerang:{wt:4,c:'#38bdf8',sh:'boomerang',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:rnd(200,430),vx:L?430:-430,vy:0,r:11}},
    up:(b,dt)=>{if(!b.ac){b.ac=b.vx*b.vx/700;b.dir=Math.sign(b.vx)}b.vx-=b.dir*b.ac*dt;b.x+=b.vx*dt}},
  shock:{wt:4,c:'#fbbf24',sh:'shock',mk:()=>{const L=Math.random()<.5;return{x:L?WL:WR,y:FLOOR-16,vx:L?330:-330,vy:0,r:15}}},
  meteor:{wt:3,c:'#bae6fd',sh:'comet',mk:()=>({x:0,y:0,vx:0,vy:0,r:8})},
  stalac:{wt:3,c:'#d4d4d8',sh:'stalac',mk:()=>({x:clamp(P.x+rnd(-220,220),WL+20,WR-20),y:14,vx:0,vy:0,r:12,tel:.9}),
    up:(b,dt)=>{if(b.tel>0){b.tel-=dt;b.y=14;return}b.vy+=1500*dt;b.y+=b.vy*dt;if(b.y>FLOOR-8){b.dead=true;burstParts(b.x,FLOOR,'#a1a1aa',10)}}},
  boulder:{wt:3,c:'#78716c',sh:'boulder',noHit:true,mk:()=>{const L=Math.random()<.5;return{x:L?WL-20:WR+20,y:FLOOR-27,vx:L?170:-170,vy:0,r:27,rot:0}},
    up:(b,dt)=>{b.x+=b.vx*dt;b.rot+=b.vx*dt/27;
      if(circRect(b)){P.x=clamp(P.x+b.vx*dt*1.15,WL+pw()/2,WR-pw()/2);contDmg(Math.max(1,dmgOf(G.round)>>1),.6)}}},
  beam:{wt:3,c:'#f43f5e',sh:'beam',noHit:true,mk:()=>({x:W/2,y:pick([FLOOR-18,FLOOR-48]),vx:0,vy:0,r:0,age:0}),
    up:(b,dt)=>{b.age+=dt;if(b.age>1.9){b.dead=true;return}
      if(b.age>1.2&&b.age<1.75&&P.y-ph()<b.y+8&&P.y>b.y-8)contDmg(dmgOf(G.round),.8)}},
  pendulum:{wt:2,c:'#94a3b8',sh:'pend',noHit:false,mk:()=>({x:450,y:0,vx:0,vy:0,r:17,px:rnd(250,650),py:0,len:rnd(390,440),t:0,amp:.78,f:1.9*Math.min(1,speedOf(G.round)+.2)}),
    up:(b,dt)=>{b.t+=dt;const a=b.amp*Math.cos(b.t*b.f);b.x=b.px+Math.sin(a)*b.len;b.y=b.py+Math.cos(a)*b.len;if(b.t>5.5)b.dead=true}},
  mine:{wt:3,c:'#f97316',sh:'mine',noHit:true,mk:()=>({x:rnd(100,800),y:FLOOR-8,vx:0,vy:0,r:10,age:0}),
    up:(b,dt)=>{b.age+=dt;
      if(b.boom>0){b.boom-=dt;if(b.boom<=0)b.dead=true;return}
      if(b.fuse===undefined&&b.age>.9&&Math.abs(P.x-b.x)<95)b.fuse=.6;
      if(b.fuse===undefined&&b.age>7)b.fuse=.2;
      if(b.fuse!==undefined){b.fuse-=dt;if(b.fuse<=0){b.boom=.3;explodeAt(b.x,b.y,90,'mine')}}}},
  sniper:{wt:2,c:'#f87171',sh:'sniper',noHit:true,mk:()=>({x:P.x,y:FLOOR,vx:0,vy:0,r:0,age:0}),
    up:(b,dt)=>{b.age+=dt;
      if(b.age<1.1)b.x+=clamp(P.x-b.x,-260*dt,260*dt);
      if(b.age>1.6&&b.age<1.95&&!b.hit&&Math.abs(P.x-b.x)<22+pw()/2){b.hit=1;hurt(dmgOf(G.round))}
      if(b.age>2.1)b.dead=true}},
  bolt:{wt:2,c:'#fde047',sh:'bolt',noHit:true,mk:()=>{const x0=rnd(120,780),x1=clamp(x0+rnd(-160,160),60,840),n=9,pts=[];
      for(let i=0;i<=n;i++){const t=i/n;pts.push([x0+(x1-x0)*t+(i&&i<n?rnd(-26,26):0),FLOOR*t])}
      return{x:x0,y:0,vx:0,vy:0,r:0,age:0,pts}},
    up:(b,dt)=>{b.age+=dt;if(b.age>1.5){b.dead=true;return}
      if(b.age>1.1&&b.age<1.4&&boltHit(b)){contDmg(dmgOf(G.round),.8);if((G.paraCD||0)<=0){G.paraCD=2.5;P.frozen=Math.max(P.frozen||0,.6)}popText('⚡ Tê liệt',P.x,P.y-ph()-30,'#fde047')}}},
  nova:{wt:2,c:'#fb7185',sh:'nova',noHit:true,mk:()=>({x:rnd(220,680),y:rnd(110,300),vx:0,vy:0,r:14,age:0,waves:2,next:1.1,rot:rnd(0,6)}),
    up:(b,dt,out)=>{b.age+=dt;
      if(b.age>=b.next){const n=12+Math.min(8,G.round>>1),sp=175*Math.min(1.05,speedOf(G.round)+.05);
        for(let i=0;i<n;i++){const a=b.rot+i*Math.PI*2/n;out.push({type:'nshot',x:b.x,y:b.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:6})}
        b.rot+=Math.PI/n;b.waves--;b.next+=.85;beep(520,.1,.04);if(b.waves<=0)b.dead=true}}},
  nshot:{min:99,wt:0,c:'#fb7185',sh:'nshot'},
  doom:{min:99,wt:0,c:'#fb923c',sh:'doom',noHit:true,up:(b,dt)=>{b.y+=b.vy*dt;if(b.y>FLOOR){b.dead=true;burstParts(b.x,FLOOR,'#fb923c',3)}}},
  firezone:{min:99,wt:0,c:'#f97316',sh:'fire',
    up:(b,dt)=>{b.age+=dt;if(b.age>3)b.dead=true;
      if(b.age>.15&&Math.abs(P.x-b.x)<70+pw()/2&&P.y>FLOOR-38)contDmg(Math.max(1,dmgOf(G.round)>>1),.7)}},
  // loại phụ sinh ra từ đạn khác (không xuất hiện ngẫu nhiên)
 heart:{min:99,wt:0,c:'#f472b6',sh:'heart'},
  /* --- Truy Phong Đao Khách (chỉ boss gọi ra) --- */
  bwave:{at:99,wt:0,c:'#b91c1c',sh:'bwave',noHit:true,
    up:(b,dt)=>{b.x+=b.vx*dt;b.age+=dt;
      if(P.x+pw()/2>b.x-b.hw&&P.x-pw()/2<b.x+b.hw&&P.y-ph()<b.y+b.hh&&P.y>b.y-b.hh){b.dead=true;hurt(b.dmg)}}},
  bfish:{at:99,wt:0,c:'#b91c1c',sh:'bfish',noHit:true,
    up:(b,dt)=>{b.vy+=700*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>FLOOR+6){b.dead=true;return}if(circRect(b)){b.dead=true;hurt(b.dmg)}}},
  bleaf:{at:99,wt:0,c:'#b91c1c',sh:'bleaf',noHit:true,
    up:(b,dt)=>{b.age+=dt;if(b.age>b.tel+b.life){b.dead=true;return}
      if(b.age>=b.tel&&Math.abs(P.x-b.x)<b.w/2+pw()/2){b.cd-=dt;if(b.cd<=0){b.cd=.7;hurt(b.dmg)}}}},
  bdust:{at:99,wt:0,c:'#1c1917',sh:'bdust',noHit:true,
    up:(b,dt)=>{b.x+=b.vx*dt;b.age+=dt;if(circRect({x:b.x,y:FLOOR-12,r:14})){b.dead=true;const h=G.hp;hurt(b.dmg);if(G.hp<h){P.vy=-300;P.gnd=false;P.x=clamp(P.x+Math.sign(b.vx)*45*(P.lo_stable?.3:1),WL+pw()/2,WR-pw()/2)}}}},
  bfx:{at:99,wt:0,c:'#b91c1c',sh:'bfx',noHit:true,up:(b,dt)=>{b.age+=dt;if(b.age>b.life)b.dead=true}},
  /* --- Tinh Linh Vương (chỉ boss gọi ra) --- */
  eshot:{at:99,wt:0,c:'#38bdf8',sh:'eshot',noHit:true,
    up:(b,dt)=>{b.age+=dt;if(b.life&&b.age>b.life){b.dead=true;return}
      if(b.om){const v=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx)+b.om*dt;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v}
      if(b.g)b.vy+=b.g*dt;
      b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.sway)b.x+=Math.sin(b.age*3+b.ph)*b.sway*dt;
      if(b.bn!==undefined&&b.y>FLOOR-b.r){b.y=FLOOR-b.r;if(b.bn>0){b.bn--;b.vy=-Math.abs(b.vy)*.86}else{b.dead=true;return}}
      if(b.y>FLOOR+10){b.dead=true;return}
      if(circRect(b)){b.dead=true;tsHit(b)}}},
  efx:{at:99,wt:0,c:'#facc15',sh:'efx',noHit:true,up:(b,dt)=>{b.age+=dt;if(b.age>b.life)b.dead=true}},
  /* --- Bồng Lai Kiếm Tiên (chỉ boss gọi ra) --- */
  swb:{at:99,wt:0,c:'#c4b5fd',sh:'swb',noHit:true,
    up:(b,dt)=>{b.age+=dt;
      if(b.hold>0){b.hold-=dt;if(b.hold>0)return;b.hold=0;if(b.rvy!==undefined){b.vx=b.rvx||0;b.vy=b.rvy}}
      if(b.g)b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.g||b.vx||b.vy)b.ang=Math.atan2(b.vy,b.vx);
      if(b.x<-70||b.x>W+70||b.y>H+60||b.y<-160){b.dead=true;return}
      if(circRect(b)){b.dead=true;hurt(b.dmg)}}},
  swr:{at:99,wt:0,c:'#fbbf24',sh:'swb',noHit:true,
    up:(b,dt)=>{b.age+=dt;if(b.age>b.life){b.dead=true;return}
      b.a+=b.w*dt;b.rad+=b.vr*dt;b.x=b.cx+Math.cos(b.a)*b.rad;b.y=b.cy+Math.sin(b.a)*b.rad;b.ang=b.a+(b.w>0?1.5708:-1.5708);
      if(b.y>FLOOR+40)return;if(circRect(b)){b.dead=true;hurt(b.dmg)}}},
  swm:{at:99,wt:0,c:'#ef4444',sh:'efx',noHit:true,up:(b,dt)=>{b.age+=dt;if(b.age>b.life)b.dead=true}},
  /* --- Pharaoh Cổ Đại (chỉ boss gọi ra) --- */
  pbl:{at:99,wt:0,c:'#fbbf24',sh:'eshot',noHit:true,
    up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<-60||b.x>W+60||b.y>H+60||b.y<-120){b.dead=true;return}
      if(circRect(b)){b.dead=true;prHurt(b.dmg,b.burn,false)}}},
  pps:{at:99,wt:0,c:'#fbbf24',sh:'eshot',noHit:true,
    up:(b,dt)=>{b.age+=dt;const B=G.boss;
      if(b.m==='out'&&b.age>=b.tout)b.m='in';
      if(b.m==='in'){if(!B||B.dead){b.dead=true;return}const dx=B.x-b.x,dy=B.y+15-b.y,d=Math.hypot(dx,dy);b.sp=Math.min(1000,b.sp+1300*dt);if(d<26){b.dead=true;return}b.vx=dx/d*b.sp;b.vy=dy/d*b.sp}
      b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>H+80||b.x<-80||b.x>W+80){b.dead=true;return}
      if(circRect(b)){b.dead=true;prHurt(b.dmg,b.burn,false)}}},
  pbo:{at:99,wt:0,c:'#f59e0b',sh:'eshot',noHit:true,
    up:(b,dt)=>{b.age+=dt;
      if(!b.go){const B=G.boss;if(!B||B.dead){b.dead=true;return}b.x=B.x;b.y=B.y+15;b.r=10+(b.rmax-10)*Math.min(1,b.age/b.hold);return}
      b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<-80||b.x>W+80||b.y>H+80||b.y<-120){b.dead=true;return}
      if(circRect(b)){b.dead=true;burstParts(b.x,b.y,b.sun?'#f97316':'#fde047',18);prHurt(b.dmg,b.burn,false)}}},
  pwv:{at:99,wt:0,c:'#a78bfa',sh:'eshot',noHit:true,
    up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;if(b.x<-40||b.x>W+40){b.dead=true;return}
      if(circRect(b)){b.dead=true;prHurt(b.dmg,b.burn,true)}}},
  pmk:{at:99,wt:0,c:'#22d3ee',sh:'efx',noHit:true,up:(b,dt)=>{b.age+=dt;if(b.age>b.life)b.dead=true}},
  /* --- Lõi Trí Tuệ Quá Tải (chỉ boss gọi ra) --- */
  lbeam:{at:99,wt:0,c:'#ef4444',sh:'lbeam',noHit:true,
    up:(b,dt)=>{b.age+=dt;
      if(b.age>=b.tel&&!b.fired){b.fired=1;G.shake=Math.max(G.shake,.18);beep(170,.3,.06,'sawtooth')}
      if(b.fired&&b.age<b.tel+b.hold){const y=b.y2===undefined?b.by:b.by+(b.y2-b.by)*clamp((P.x-WL)/(WR-WL),0,1),m=b.y2===undefined?6:9;
        if(P.y-ph()<y+m&&P.y>y-m)ovHit(b.dmg)}
      if(b.age>b.tel+b.hold+.12)b.dead=true}},
  apulse:{at:99,wt:0,c:'#fb923c',sh:'apulse',noHit:true,
    up:(b,dt)=>{b.age+=dt;
      if(b.ph===0){b.x+=b.vx*dt;if(b.trk)b.x+=clamp(P.x-b.x,-240*dt,240*dt);if(b.age>=b.drift){b.ph=1;b.t=0}}
      else if(b.ph===1){b.t+=dt;const q=Math.floor(b.t*12);if(q!==b.bp){b.bp=q;if(q%3===0)beep(1300,.04,.03,'square')}if(b.t>=b.hold){b.ph=2;b.vy=80}}
      else{b.vy+=2600*dt;b.y+=b.vy*dt;if(b.y>=FLOOR-4){b.dead=true;burstParts(b.x,FLOOR,'#fb923c',8)}}
      if(circRect(b)){b.dead=true;ovHit(b.dmg)}}},
  esph:{at:99,wt:0,c:'#38bdf8',sh:'esph',noHit:true,
    up:(b,dt,out)=>{b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.age>=b.life){esphBoom(b,out);b.dead=true;return}
      if(circRect(b)){esphBoom(b,out);b.dead=true;ovHit(b.dmg)}}},
  espk:{at:99,wt:0,c:'#7dd3fc',sh:'espk',noHit:true,
    up:(b,dt)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(circRect(b)){b.dead=true;ovHit(Math.max(1,b.dmg>>1))}}},
  pdrop:{at:99,wt:0,c:'#a3e635',sh:'pdrop',noHit:true,
    up:(b,dt)=>{b.vy+=520*dt;b.y+=b.vy*dt;if(b.y>FLOOR){b.dead=true;return}if(circRect(b)){b.dead=true;ovHit(Math.max(1,b.dmg>>1))}}},
  /* --- Thiên Kiếp Thượng Nhân (chỉ boss gọi ra) --- */
  tstrike:{at:99,wt:0,c:'#38bdf8',sh:'tstrike',noHit:true,
    up:(b,dt,out)=>{b.age+=dt;
      if(b.age>=b.tel&&!b.fired){b.fired=1;G.shake=Math.max(G.shake,.25);beep(80+rnd(0,40),.25,.08,'sawtooth');burstParts(b.x,FLOOR,b.col,10);
        if(b.pulse)for(const s of[-1,1])out.push({type:'tpulse',x:b.x,y:FLOOR-10,vx:s*330,vy:0,r:11,dmg:Math.max(1,b.dmg>>1),col:b.col})}
      if(b.fired&&!b.hd&&b.age<b.tel+.15&&Math.abs(P.x-b.x)<pw()/2+18){b.hd=1;hurt(b.dmg)}
      if(b.age>b.tel+.35)b.dead=true}},
  tpulse:{at:99,wt:0,c:'#38bdf8',sh:'tpulse',noHit:true,
    up:(b,dt)=>{b.x+=b.vx*dt;if(circRect(b)){b.dead=true;thHit(b.dmg,.3)}}},
  tsnake:{at:99,wt:0,c:'#fde047',trail:1,sh:'tsnake',noHit:true,
    up:(b,dt)=>{b.age+=dt;b.zt-=dt;if(b.zt<=0){b.zt=rnd(.16,.28);b.vy=(Math.random()<.5?-1:1)*b.sa}
      b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<180){b.y=180;b.vy=Math.abs(b.vy)}if(b.y>FLOOR-12){b.y=FLOOR-12;b.vy=-Math.abs(b.vy)}
      if(circRect(b)){b.dead=true;thHit(b.dmg,.45)}}},
  /* --- Thực Thể Dị Dạng (chỉ boss gọi ra) --- */
  vmine:{at:99,wt:0,c:'#a855f7',sh:'vmine',noHit:true,
    up:(b,dt)=>{b.age+=dt;const left=b.life-b.age;
      b.vis=b.age<.7?1:b.age<1.2?1-(b.age-.7)/.5*.9:.1;   /* rõ 0.7s → mờ dần → gần tàng hình */
      if(left<=0){b.dead=true;burstParts(b.x,b.y,'#a855f7',8);return}
      if(b.age>.45&&circRect(b)){b.dead=true;burstParts(b.x,b.y,'#c084fc',14);hurt(b.dmg)}}},
  vwarp:{at:99,wt:0,c:'#e879f9',trail:1,sh:'vwarp',noHit:true,
    up:(b,dt)=>{b.age+=dt;b.x+=b.vx*dt;
      if((b.vx<0&&b.x<WL-10)||(b.vx>0&&b.x>WR+10)){
        if(b.wr>=b.mw){b.dead=true;return}
        b.wr++;b.x=b.vx<0?WR+8:WL-8;b.tr=[];burstParts(b.x,b.y,'#e879f9',5)}   /* chui qua cổng, ra ở mép đối diện */
      if(b.age>7){b.dead=true;return}
      if(circRect(b)){b.dead=true;hurt(b.dmg)}}},
  vwell:{at:99,wt:0,c:'#7c3aed',sh:'vwell',noHit:true,
    up:(b,dt)=>{b.age+=dt;if(b.age>b.life){b.dead=true;return}
      if(b.age>.6&&!G.imm.gravity){const dx=b.x-P.x,dy=b.y-(P.y-ph()/2),d=Math.hypot(dx,dy);
        if(d<260){const f=(1-d/260)*b.st*dt;
          if(b.sg>0)P.x+=Math.sign(dx||1)*Math.min(Math.abs(dx),f);else P.x-=Math.sign(dx||1)*f;
          P.x=clamp(P.x,WL+pw()/2,WR-pw()/2)}}}},
  vslit:{at:99,wt:0,c:'#c084fc',sh:'vslit',noHit:true,
    up:(b,dt)=>{b.age+=dt;
      if(b.age>=b.tel&&!b.fired){b.fired=1;G.shake=Math.max(G.shake,.3);beep(120,.25,.08,'sawtooth');burstParts((b.x1+b.x2)/2,(b.y1+b.y2)/2,'#e9d5ff',16)}
      if(b.fired&&!b.hd&&b.age<b.tel+.28){const h=ph();
        for(const k of[.15,.5,.85])if(segDist(P.x,P.y-h*k,b.x1,b.y1,b.x2,b.y2)<b.hw+8){b.hd=1;hurt(b.dmg);break}}
      if(b.age>b.tel+.4)b.dead=true}},
 ray:{min:99,wt:0,c:'#fca5a5',sh:'star'},
  frag:{min:99,wt:0,c:'#4ade80',sh:'circle'}
};
/* Vòng bắt đầu xuất hiện của từng loại đạn */
Object.entries(CONTENT.bullets.tuning||{}).forEach(([k,v])=>{if(BT[k])Object.assign(BT[k],v)});

/* ============ HELPERS ============ */
function spikeH(b){const t=b.t;const p=t<.35?t/.35:t<1.1?1:Math.max(0,1-(t-1.1)/.5);return 44*p}
function dmgOf(r){return r<=3?1:r<=6?2:r<=9?3:r<=12?4:5+Math.floor((r-13)/3)}
/* Độ khó tăng dần: tốc độ đạn, nhịp spawn, thời điểm mở khóa loại đạn */
const speedOf=r=>Math.min(1.2,.62+.04*(r-1));
const unlockOf=m=>m<=1?1:Math.ceil(1+(m-1)*1.5);
function contDmg(d,gap){if(P.inv<=0&&G.mode==='playing'){hurt(d);P.inv=Math.min(P.inv,gap)}}
function segDist(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;let t=clamp(((px-x1)*dx+(py-y1)*dy)/l,0,1);return Math.hypot(px-(x1+t*dx),py-(y1+t*dy))}
function boltHit(b){const pa=[P.y-ph(),P.y-ph()/2,P.y-2];
  for(let i=0;i<b.pts.length-1;i++)for(const py of pa)if(segDist(P.x,py,b.pts[i][0],b.pts[i][1],b.pts[i+1][0],b.pts[i+1][1])<pw()/2+8)return true;
  return false}
function popText(s,x,y,c){G.texts.push({s,x,y,c,life:1})}
function banner(s){G.banner=s;G.bannerT=2}
function burstParts(x,y,c,n=24){for(let i=0;i<n;i++)G.parts.push({x,y,vx:rnd(-260,260),vy:rnd(-260,260),life:.6,c})}

/* ============ LÕI MỚI: GIỚI HẠN MÁU, KỸ NĂNG CHỦ ĐỘNG ============ */
function gainHP(n){if(P.lo_noble&&n>0&&(G.mode==='playing'||G.inCard))return;if(G.jesterRule==='noheal'&&n>0&&G.mode==='playing'){popText('🎪 Cấm hồi máu!',P.x,P.y-80,'#fbbf24');return}n*=10;G.hp=P.hpCap?Math.min(P.hpCap,G.hp+n):G.hp+n}
const SKDEF={blast:{n:'💥 Bộc Phá',cd:12,k:'q'},holy:{n:'✨ Khiên Thánh Quang',cd:15,k:'e'},stop:{n:'⏸️ Ngưng Đọng',cd:25,k:'r'},sprint:{n:'⚡ Siêu Tốc',cd:14,k:'f'},ghost:{n:'👻 Tàng Hình',cd:18,k:'g'},frost:{n:'❄️ Băng Sương',cd:20,k:'h'},purify:{n:'🧹 Thanh Tẩy',cd:18,k:'u'},doll:{n:'🎭 Hình Nhân Thế Mạng',cd:999,k:'i',once:1},heal:{n:'💗 Hồi Huyết',cd:20,k:'o'},rage:{n:'🔥 Tiểu Cường',cd:999,k:'p',once:1},bulwark:{n:'🧱 Khiên Bảo Hộ',cd:999,k:'y',once:1},accel:{n:'⏩ Thời Gian Gia Tốc',cd:30,k:'l'},armhv:{n:'🐢 Giáp Huyền Vũ',cd:22,k:'m'},thorn:{n:'🌵 Giáp Gai',cd:18,k:'b'},batdao:{n:'⚔️ Bạt Đao',cd:8,k:'k'},wheel:{n:'🎰 Bàn Xoay',cd:25,k:'n'},khaithien:{n:'⚔️ Khai Thiên Kiếm',cd:20,k:'v'},tubao:{n:'💥 Tự Bạo',cd:25,k:'z'},reset:{n:'🔄 Reset',cd:999,k:'x',once:1},tele:{n:'🌀 Thuấn Di',cd:14,k:'c'},devour:{n:'🕳️ Thôn Phệ',cd:18,k:'t'},bachao:{n:'🔖 Bách Hào Ấn',cd:0,k:'1'},anchor:{n:'⌛ Neo Thời Gian',cd:16,k:'-'},cyclone:{n:'🌪️ Bão Xoáy',cd:28,k:'-'},clone:{n:'👤 Phân Thân',cd:24,k:'-'},wrath:{n:'😤 Cơn Thịnh Nộ',cd:40,k:'-'},abyss:{n:'🌑 Quy Khư Hấp Lực',cd:26,k:'-'},thunder:{n:'⚡ Thiên Lôi Giáng Thế',cd:30,k:'-'}};
/* ============ HEO GẤU TRẮNG – hiệu ứng chiến đấu BĂNG GIÁ ============
   Đòn đánh boss = lưỡi chém băng lưỡi liềm (vệt tuyết), trúng thì vỡ thành mảnh băng.
   Khiên = gai băng nhô lên quanh người (khiên đang giữ = vòng tinh thể băng xoay).
   Nhận cường hóa / hồi–thanh tẩy–bộc phá = lốc xoáy băng + hơi lạnh (như khung gầm gừ); Lướt = bụi tuyết; Ngưng Đọng = bão tuyết. */
let BEARFX=[];
function isBear(){return SHOP.equip==='gautrang'&&!G.contrast}
function bearAdd(type,extra){if(!isBear())return;BEARFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(BEARFX.length>14)BEARFX.shift()}
function bearSkill(id){
 if(id==='stop')bearAdd('blizzard');
 else if(id==='blast'||id==='frost')bearAdd('nova');
 else if(id==='dash'||id==='sprint'||id==='batdao')bearAdd('dust');
 else if(id==='heal'||id==='purify'||id==='rage')bearAdd('vortex');
 else bearAdd('spikes');
}
function bearShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=8;j++){ctx.globalAlpha=.6*(1-j/9);ctx.fillStyle=j%2?'#e0f2fe':'#7dd3fc';ctx.beginPath();ctx.arc(s.x-ux*j*6+Math.sin(G.t*25+j*2)*1.8,s.y-uy*j*6+Math.cos(G.t*25+j)*1.8,(3.6-j*.3)*sc,0,7);ctx.fill()}
 ctx.globalAlpha=1;ctx.translate(s.x,s.y);ctx.rotate(a);ctx.scale(sc,sc);ctx.shadowColor=s.poi?'#22c55e':'#38bdf8';ctx.shadowBlur=12;
 const g=ctx.createLinearGradient(-12,0,15,0);g.addColorStop(0,'rgba(56,189,248,.15)');g.addColorStop(.55,'#7dd3fc');g.addColorStop(1,'#f0f9ff');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(15,0);ctx.quadraticCurveTo(3,-18,-10,-14);ctx.quadraticCurveTo(0,-5,-3,0);ctx.quadraticCurveTo(0,5,-10,14);ctx.quadraticCurveTo(3,18,15,0);ctx.fill();
 ctx.strokeStyle='#e0f2fe';ctx.lineWidth=1.2;ctx.stroke();
 ctx.restore();
}
function bearShotBurst(s){
 if(!isBear()||s.sw||s.bomb)return;
 for(const c of['#e0f2fe','#7dd3fc','#38bdf8','#ffffff'])burstParts(s.x,s.y,c,3);
 bearAdd('shard',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function bearShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield);
 ctx.save();ctx.shadowColor='#38bdf8';ctx.shadowBlur=10;
 ctx.globalAlpha=.18;ctx.fillStyle='#bae6fd';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 ctx.globalAlpha=.8;ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
 const N=6+n*2;ctx.fillStyle='#bae6fd';
 for(let i=0;i<N;i++){const a=G.t*.9+i*6.2832/N,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.beginPath();ctx.moveTo(-3.5,0);ctx.lineTo(0,-10-2*Math.sin(G.t*6+i));ctx.lineTo(3.5,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 ctx.restore();
}
function bearFxDraw(){
 if(!BEARFX.length)return;
 const now=G.t,dur=f=>f.type==='blizzard'?1.8:f.type==='shard'?.5:1.4;
 BEARFX=BEARFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of BEARFX){const k=(now-f.t0)/dur(f);ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='shard'){ctx.shadowColor='#38bdf8';ctx.shadowBlur=6;
   for(let j=0;j<9;j++){const a=j*.7+f.a,d=k*38;ctx.globalAlpha=(1-k)*.95;ctx.fillStyle=j%2?'#e0f2fe':'#7dd3fc';ctx.save();ctx.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+k*8);ctx.rotate(a);ctx.beginPath();ctx.moveTo(5*(1-k*.5),0);ctx.lineTo(-3,-2.2);ctx.lineTo(-3,2.2);ctx.closePath();ctx.fill();ctx.restore()}
   ctx.globalAlpha=(1-k)*.7;ctx.strokeStyle='#f0f9ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,6+k*22,0,7);ctx.stroke()}
  else if(f.type==='spikes'){const e=k<.22?k/.22:1-(k-.22)/.78,gy=py;ctx.shadowColor='#38bdf8';ctx.shadowBlur=12;
   for(let i=0;i<11;i++){const x=cx+(i-5)*ww*.2,hs=((i*37)%7)/7,h=hh*(.5+.6*(1-Math.abs(i-5)/6)*(.6+.4*hs))*Math.max(0,e),w=ww*.13;
    const g=ctx.createLinearGradient(x,gy,x,gy-h);g.addColorStop(0,'rgba(56,189,248,.9)');g.addColorStop(1,'rgba(240,249,255,.95)');
    ctx.globalAlpha=Math.min(1,e*1.4)*.9;ctx.fillStyle=g;ctx.strokeStyle='#e0f2fe';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-w,gy);ctx.lineTo(x+(i-5)*2,gy-h);ctx.lineTo(x+w,gy);ctx.closePath();ctx.fill();ctx.stroke()}
   ctx.globalAlpha=.5*Math.max(0,e);ctx.strokeStyle='#7dd3fc';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,gy,ww*1.3+k*10,9,0,0,7);ctx.stroke()}
  else if(f.type==='vortex'){const e=Math.sin(Math.min(1,k)*Math.PI);ctx.lineCap='round';ctx.shadowColor='#38bdf8';ctx.shadowBlur=10;
   for(let r=0;r<5;r++){const yy=py-hh*(.08+r*.22)-k*8,rx=ww*(1.55-r*.14)*(.7+.3*e),ph0=now*8+r*1.3;ctx.globalAlpha=.9*e;ctx.strokeStyle=r%2?'#e0f2fe':'#38bdf8';ctx.lineWidth=3.2;ctx.beginPath();ctx.ellipse(px,yy,rx,rx*.27,0,ph0,ph0+4.4);ctx.stroke()}
   ctx.fillStyle='#f0f9ff';for(let i=0;i<12;i++){const t=(k*1.3+i/12)%1,a=i*.9+now*3,sd=i%2?1:-1;ctx.globalAlpha=(1-t)*e*.8;ctx.beginPath();ctx.arc(px+sd*(ww*.7+t*ww*.8)+Math.cos(a)*4,py-hh*.35-t*hh*.5+Math.sin(a)*4,3.5+3*t,0,7);ctx.fill()}}
  else if(f.type==='nova'){const r=250*k;ctx.shadowColor='#38bdf8';ctx.shadowBlur=16;ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle='#e0f2fe';ctx.lineWidth=8*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#38bdf8';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,r*.82,0,7);ctx.stroke();
   for(let i=0;i<18;i++){const a=i*.349+now*.5;ctx.save();ctx.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.rotate(a);ctx.globalAlpha=(1-k);ctx.fillStyle='#f0f9ff';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(0,-3.5);ctx.lineTo(-5,0);ctx.lineTo(0,3.5);ctx.closePath();ctx.fill();ctx.restore()}}
  else if(f.type==='dust'){ctx.fillStyle='#e0f2fe';for(let i=0;i<8;i++){const t=Math.min(1,k*1.2);ctx.globalAlpha=.75*(1-k);ctx.beginPath();ctx.arc(f.x-P.face*(8+i*14)-P.face*t*i*6,f.y-6-Math.sin(i*2+now*5)*5-t*10,4+i*.7-t*2,0,7);ctx.fill()}}
  else if(f.type==='blizzard'){const e=k<.2?k/.2:k>.8?(1-k)/.2:1;ctx.globalAlpha=.1*e;ctx.fillStyle='#38bdf8';ctx.fillRect(0,0,W,H);
   ctx.strokeStyle='#f0f9ff';ctx.lineWidth=1.6;for(let i=0;i<46;i++){const x=((i*97+now*420)%(W+80))-40,y=((i*53+now*260)%(H+40))-20;ctx.globalAlpha=.7*e;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-22,y+9);ctx.stroke()}}
  ctx.restore()}
}
/* ============ HEO KILLUA – hiệu ứng chiến đấu: ĐIỆN THẦN TỐC (Godspeed) ============
   Đòn đánh boss = tia sét xanh giật zigzag (đầu cầu điện), trúng thì nổ hồ quang.
   Khiên = lồng sét xanh quanh người; kỹ năng = lồng điện bung ra; Bộc Phá = tia sét phóng ngang + sóng điện (như khung phóng sét);
   Lướt = ảo ảnh xanh mờ + vệt sét; Ngưng Đọng = lưới sét phủ màn hình; Tiểu Cường = tóc bốc lửa cam + sét; Hồi/Thanh tẩy = tia điện dâng lên;
   Nhận lõi/cường hóa = sét tụ quanh người (thần tốc) + cột sét dưới chân. */
let KILFX=[];
function isKil(){return SHOP.equip==='killua'&&!G.contrast}
function kilAdd(type,extra){if(!isKil())return;KILFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(KILFX.length>16)KILFX.shift()}
function kilSkill(id){
 if(id==='stop')kilAdd('web');
 else if(id==='blast'){kilAdd('beam',{f:P.face});kilAdd('nova')}
 else if(id==='dash'||id==='sprint'||id==='batdao')kilAdd('ghost',{f:P.face});
 else if(id==='rage')kilAdd('flame');
 else if(id==='heal'||id==='purify')kilAdd('aura');
 else kilAdd('cage');
}
function kilShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,sd=Math.floor(G.t*28)*3.7+s.x*.01;
 ctx.save();const col=s.poi?'#86efac':'#7dd3fc';
 fxBolt(s.x-ux*34,s.y-uy*34,s.x,s.y,sd,col,3.2*sc,.95);
 fxBolt(s.x-ux*20,s.y-uy*20+4,s.x-ux*2,s.y+uy*2,sd+9,'#e0f2fe',1.6*sc,.7);
 ctx.shadowColor=col;ctx.shadowBlur=14;ctx.fillStyle='#f0f9ff';ctx.beginPath();ctx.arc(s.x,s.y,3.6*sc,0,7);ctx.fill();
 ctx.globalAlpha=.4;ctx.fillStyle=col;ctx.beginPath();ctx.arc(s.x,s.y,7*sc,0,7);ctx.fill();
 ctx.restore();
}
function kilShotBurst(s){
 if(!isKil()||s.sw||s.bomb)return;
 for(const c of['#e0f2fe','#7dd3fc','#38bdf8','#ffffff'])burstParts(s.x,s.y,c,3);
 kilAdd('zap',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function kilShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.74,n=Math.min(3,P.shield),sd=Math.floor(G.t*18);
 ctx.save();ctx.globalAlpha=.13;ctx.fillStyle='#7dd3fc';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.restore();
 const N=5+n*2;for(let i=0;i<N;i++){const a0=G.t*1.6+i*6.2832/N,a1=a0+6.2832/N*.75;fxBolt(cx+Math.cos(a0)*R,cy+Math.sin(a0)*R,cx+Math.cos(a1)*R,cy+Math.sin(a1)*R,sd*5+i*3,'#7dd3fc',2.2,.9)}
}
function kilFxDraw(){
 if(!KILFX.length)return;
 const now=G.t,dur=f=>({zap:.45,web:1.4,beam:.9,nova:1.1,ghost:1,flame:1.6,aura:1.4,cage:1.2,charge:1.5})[f.type]||1;
 KILFX=KILFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of KILFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='zap'){for(let j=0;j<5;j++){const a=f.a+Math.PI+(j-2)*.9+fxH(sd+j)*.6,d=10+k*34;fxBolt(f.x,f.y,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,sd+j*3,'#7dd3fc',2.2*(1-k),(1-k))}
   ctx.globalAlpha=(1-k)*.8;ctx.strokeStyle='#f0f9ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,5+k*20,0,7);ctx.stroke()}
  else if(f.type==='cage'){const R=Math.max(ww,hh)*(.7+k*.5),e=1-k;ctx.globalAlpha=.16*e;ctx.fillStyle='#7dd3fc';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
   for(let i=0;i<9;i++){const a=i*.698+now*2,a2=a+.55;fxBolt(cx+Math.cos(a)*R,cy+Math.sin(a)*R,cx+Math.cos(a2)*R*.96,cy+Math.sin(a2)*R*.96,sd+i*4,'#7dd3fc',2.6*e+.6,e)}
   for(let i=0;i<5;i++){const a=i*1.257+now;fxBolt(cx,cy,cx+Math.cos(a)*R,cy+Math.sin(a)*R,sd+i*11,'#bae6fd',1.8*e+.4,e*.7)}}
  else if(f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),R=Math.max(ww,hh)*(.75+.2*e);
   for(let i=0;i<10;i++){const a=i*.628+now*3,r0=R*.35,r1=R*(.9+.35*fxH(sd+i));fxBolt(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*1.2,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*1.2,sd+i*6,i%2?'#38bdf8':'#bae6fd',2.4,.9*e)}
   fxBolt(px,py,px+(fxH(sd)-.5)*16,py-hh*2.1,sd+3,'#e0f2fe',3,.85*e);
   ctx.globalAlpha=.6*e;ctx.strokeStyle='#7dd3fc';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*.9),8+k*6,0,0,7);ctx.stroke();
   ctx.fillStyle='#f0f9ff';for(let i=0;i<10;i++){const t=(k*1.3+i/10)%1;ctx.globalAlpha=(1-t)*e;fxStar(px+Math.sin(i*3.1)*ww,py-t*hh*1.4,2+2*(1-t),'#e0f2fe',1)}}
  else if(f.type==='beam'){const e=k<.25?k/.25:1-(k-.25)/.75,y=cy,L=W;for(const sg of[1,-1]){const x1=Math.max(0,Math.min(W,px+sg*L));ctx.globalAlpha=.25*e;ctx.fillStyle='#38bdf8';ctx.fillRect(Math.min(px,x1),y-14*e,Math.abs(x1-px),28*e);
    fxBolt(px,y,x1,y,sd+(sg>0?0:50),'#7dd3fc',6*e+1,.95*e);fxBolt(px,y+2,x1,y-2,sd+20+(sg>0?0:50),'#e0f2fe',2.4*e,.8*e)}}
  else if(f.type==='nova'){const r=240*k;ctx.shadowColor='#38bdf8';ctx.shadowBlur=14;ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle='#bae6fd';ctx.lineWidth=7*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
   for(let i=0;i<10;i++){const a=i*.628+now,a2=a+.35;fxBolt(cx+Math.cos(a)*r,cy+Math.sin(a)*r,cx+Math.cos(a2)*r*1.1,cy+Math.sin(a2)*r*1.1,sd+i*4,'#e0f2fe',2.4*(1-k)+.6,1-k)}}
  else if(f.type==='ghost'){for(let i=1;i<=5;i++){const x=f.x-f.f*i*(14+k*22),al=(1-k)*(.5-i*.07);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#7dd3fc':'#e0f2fe';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.42,hh*.46,0,0,7);ctx.fill()}
   fxBolt(f.x-f.f*10,py-hh*.55,f.x-f.f*(70+k*60),py-hh*.4,sd,'#7dd3fc',2.4*(1-k)+.5,1-k);fxBolt(f.x-f.f*10,py-hh*.3,f.x-f.f*(60+k*50),py-hh*.25,sd+7,'#e0f2fe',1.6*(1-k)+.4,.8*(1-k))}
  else if(f.type==='flame'){const e=Math.sin(Math.min(1,k)*Math.PI),hy=py-hh-2;
   for(let i=0;i<7;i++){const x=cx+(i-3)*ww*.13,h=(14+10*fxH(sd+i))*e*(1-Math.abs(i-3)/5);ctx.globalAlpha=.9*e;ctx.fillStyle=i%2?'#fb923c':'#fde047';ctx.shadowColor='#f97316';ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(x-5,hy);ctx.quadraticCurveTo(x-2,hy-h*.6,x+(fxH(sd+i*2)-.5)*5,hy-h);ctx.quadraticCurveTo(x+3,hy-h*.5,x+5,hy);ctx.fill()}
   for(let i=0;i<6;i++){const a=i*1.047+now*2;fxBolt(cx,cy,cx+Math.cos(a)*ww*1.1,cy+Math.sin(a)*hh*.6,sd+i*5,'#7dd3fc',2,.8*e)}}
  else if(f.type==='aura'){for(let i=0;i<8;i++){const t=(k*1.2+i/8)%1,x=cx+(i-3.5)*ww*.16;fxBolt(x,py-t*hh*1.3,x+(fxH(sd+i)-.5)*10,py-t*hh*1.3-14,sd+i*3,i%2?'#bbf7d0':'#bae6fd',2,(1-t)*(1-k*.4))}}
  else if(f.type==='web'){const e=k<.2?k/.2:k>.8?(1-k)/.2:1;ctx.globalAlpha=.1*e;ctx.fillStyle='#38bdf8';ctx.fillRect(0,0,W,H);
   for(let i=0;i<7;i++){const x0=(i/6)*W,x1=((i*2+1)%7/6)*W;fxBolt(x0,0,x1,H,sd+i*8,'#7dd3fc',2.2,.8*e)}for(let i=0;i<4;i++)fxBolt(0,H*(.2+i*.22),W,H*(.2+i*.22)+(fxH(sd+i)-.5)*60,sd+i*13+40,'#bae6fd',1.6,.7*e)}
  ctx.restore()}
}
function fxKillua(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(125,211,252,.2)');g.addColorStop(1,'rgba(125,211,252,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 const sd=Math.floor(G.t*10);
 for(let i=0;i<3;i++){const a=fxH(sd+i*3.3)*6.28,r0=Wd*.4,r1=Wd*.4+8+6*fxH(sd+i);fxBolt(cx+Math.cos(a)*r0,cy+Math.sin(a)*H*.4,cx+Math.cos(a)*r1,cy+Math.sin(a)*H*.4+Math.sin(a)*8,sd+i*7,'#7dd3fc',1.4,.5+.4*fxH(sd+i*2))}
 if(mv)for(let i=0;i<3;i++)fxBolt(cx-P.face*Wd*.4,cy+(i-1)*H*.2,cx-P.face*(Wd*.4+24+10*i),cy+(i-1)*H*.2+(fxH(sd+i)-.5)*8,sd+i*5,'#bae6fd',1.6,.8);
}
/* ============ HEO ASTA – hiệu ứng chiến đấu: KIẾM PHẢN MA THUẬT (nhát chém đen bán nguyệt) ============
   Đòn đánh boss = nhát chém đen hình bán nguyệt viền đỏ thẫm (vệt tro đen), trúng thì vỡ thành mảnh đen–đỏ + vết chém chéo.
   Khiên = vòng nhát chém đen xoay quanh người (như khung xoáy kiếm); kỹ năng = xoáy chém đen–đỏ; Bộc Phá = hai nhát bán nguyệt khổng lồ bay ra hai bên;
   Lướt = ảo ảnh đen mờ + vệt đỏ; Ngưng Đọng = cánh quỷ đen phủ xuống + vết nứt đỏ; Tiểu Cường/Hồi = lửa ma khí đỏ–đen bốc lên;
   Nhận lõi/cường hóa = Quỷ Hóa: ngọn lửa đỏ–đen bao quanh người, cánh quỷ bung ra. */
let ASTFX=[];
function isAsta(){return SHOP.equip==='asta'&&!G.contrast}
function astAdd(type,extra){if(!isAsta())return;ASTFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(ASTFX.length>16)ASTFX.shift()}
function astSkill(id){
 if(id==='stop')astAdd('wings');
 else if(id==='blast'){astAdd('wave',{f:1});astAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')astAdd('ghost',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')astAdd('flame');
 else astAdd('swirl');
}
function astCres(x,y,a,sc,al,glow){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sc,sc);ctx.globalAlpha=al;
 ctx.shadowColor='#dc2626';ctx.shadowBlur=glow===undefined?10:glow;
 ctx.fillStyle='#0a0a0f';ctx.strokeStyle='#b91c1c';ctx.lineWidth=1.6;
 ctx.beginPath();ctx.moveTo(-7,-17);ctx.quadraticCurveTo(20,0,-7,17);ctx.quadraticCurveTo(4,0,-7,-17);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
function astShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=7;j++){ctx.globalAlpha=.55*(1-j/8);ctx.fillStyle=j%3?'#18181b':'#7f1d1d';ctx.beginPath();ctx.arc(s.x-ux*j*6+Math.sin(G.t*22+j*2)*2,s.y-uy*j*6+Math.cos(G.t*22+j)*2,(3.8-j*.35)*sc,0,7);ctx.fill()}
 ctx.restore();
 astCres(s.x,s.y,a,1.05*sc,1,12);
 if(s.poi){ctx.save();ctx.globalAlpha=.4;ctx.fillStyle='#22c55e';ctx.beginPath();ctx.arc(s.x,s.y,5*sc,0,7);ctx.fill();ctx.restore()}
}
function astShotBurst(s){
 if(!isAsta()||s.sw||s.bomb)return;
 for(const c of['#0a0a0f','#7f1d1d','#dc2626','#27272a'])burstParts(s.x,s.y,c,3);
 astAdd('cut',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function astShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.74,n=Math.min(3,P.shield),N=4+n*2;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#450a0a';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.restore();
 for(let i=0;i<N;i++){const a=G.t*2.2+i*6.2832/N;astCres(cx+Math.cos(a)*R,cy+Math.sin(a)*R,a+1.5708,.8,.95,8)}
}
function astFxDraw(){
 if(!ASTFX.length)return;
 const now=G.t,dur=f=>({cut:.5,swirl:1.2,wave:1,ghost:1,wings:1.5,flame:1.5,aura:1.4,charge:1.6})[f.type]||1;
 ASTFX=ASTFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of ASTFX){const k=(now-f.t0)/dur(f);ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='cut'){ctx.lineCap='round';ctx.shadowColor='#dc2626';ctx.shadowBlur=8;
   for(const o of[-.7,.7]){const a=f.a+o,d=6+k*30;ctx.globalAlpha=(1-k);ctx.strokeStyle='#0a0a0f';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.moveTo(f.x-Math.cos(a)*18*(1-k*.3),f.y-Math.sin(a)*18*(1-k*.3));ctx.lineTo(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);ctx.stroke();ctx.strokeStyle='#dc2626';ctx.lineWidth=1.4;ctx.stroke()}
   for(let j=0;j<7;j++){const a=j*.9+f.a,d=k*34;ctx.globalAlpha=(1-k);ctx.fillStyle=j%2?'#0a0a0f':'#991b1b';ctx.fillRect(f.x+Math.cos(a)*d-2,f.y+Math.sin(a)*d-2+k*6,4,4)}}
  else if(f.type==='swirl'){const R=Math.max(ww,hh)*(.65+k*.5),e=1-k;
   for(let i=0;i<6;i++){const a=now*7+i*1.047;astCres(cx+Math.cos(a)*R,cy+Math.sin(a)*R*.85,a+1.5708,1.1,e,10)}
   ctx.globalAlpha=.5*e;ctx.strokeStyle='#7f1d1d';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,R,R*.85,0,now*5,now*5+4.2);ctx.stroke()}
  else if(f.type==='wave'){const e=Math.min(1,k*1.6),x=px+f.f*(30+k*430),al=1-k*k;astCres(x,cy,f.f>0?0:Math.PI,2.6+k*1.2,al,16);
   for(let j=1;j<=6;j++){ctx.globalAlpha=al*.4*(1-j/7);ctx.fillStyle=j%2?'#0a0a0f':'#7f1d1d';ctx.beginPath();ctx.ellipse(x-f.f*j*14,cy+Math.sin(j*2+now*9)*4,10-j,24-j*2.5,0,0,7);ctx.fill()}}
  else if(f.type==='ghost'){for(let i=1;i<=5;i++){const x=f.x-f.f*i*(14+k*22),al=(1-k)*(.55-i*.08);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#0a0a0f':'#450a0a';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.42,hh*.46,0,0,7);ctx.fill()}
   ctx.lineCap='round';ctx.strokeStyle='#dc2626';ctx.shadowColor='#dc2626';ctx.shadowBlur=6;for(let i=0;i<3;i++){ctx.globalAlpha=(1-k)*.8;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(f.x-f.f*10,py-hh*(.3+i*.2));ctx.lineTo(f.x-f.f*(60+k*60+i*10),py-hh*(.3+i*.2)+(i-1)*4);ctx.stroke()}}
  else if(f.type==='wings'){const e=k<.25?k/.25:k>.8?(1-k)/.2:1;ctx.globalAlpha=.16*e;ctx.fillStyle='#450a0a';ctx.fillRect(0,0,W,H);
   ctx.fillStyle='#050507';ctx.globalAlpha=.85*e;for(const sg of[-1,1]){ctx.save();ctx.translate(W/2+sg*40,40);ctx.scale(sg,1);ctx.beginPath();ctx.moveTo(0,0);
    for(let i=0;i<6;i++){const x=60+i*70,y=60+Math.sin(i*1.3)*30+i*34*e;ctx.quadraticCurveTo(x-20,y*.45,x,y)}ctx.lineTo(420,0);ctx.closePath();ctx.fill();ctx.restore()}
   ctx.strokeStyle='#dc2626';ctx.lineWidth=2;ctx.shadowColor='#dc2626';ctx.shadowBlur=8;ctx.lineCap='round';for(let i=0;i<5;i++){const x=W*(i+.5)/5;ctx.globalAlpha=.7*e;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+(fxH(i*3.1)-.5)*50,H*.35*e);ctx.lineTo(x+(fxH(i*7.7)-.5)*80,H*.6*e);ctx.stroke()}}
  else if(f.type==='flame'||f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),big=f.type==='charge'?1.35:1;
   for(let i=0;i<12;i++){const t=(k*1.4+i/12)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.75*big,y=py-t*hh*1.5*big,r=(7-t*5)*big;ctx.globalAlpha=(1-t)*e*.85;ctx.shadowColor='#dc2626';ctx.shadowBlur=8;ctx.fillStyle=i%3===0?'#0a0a0f':i%3===1?'#991b1b':'#ef4444';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.2,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   if(f.type==='charge'){ctx.fillStyle='#050507';ctx.strokeStyle='#7f1d1d';ctx.lineWidth=1.5;for(const sg of[-1,1]){ctx.save();ctx.translate(cx+sg*ww*.25,cy-hh*.1);ctx.scale(sg,1);ctx.globalAlpha=.85*e;ctx.beginPath();ctx.moveTo(0,0);for(let i=0;i<4;i++){const x=16+i*18*e*1.4,y=-26*e-i*4+Math.sin(now*9+i)*3;ctx.quadraticCurveTo(x-6,y*.4,x,y)}ctx.lineTo(10,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
    ctx.globalAlpha=.6*e;ctx.strokeStyle='#dc2626';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*.9),8+k*6,0,0,7);ctx.stroke()}}
  ctx.restore()}
}
function fxAsta(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(127,29,29,.2)');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 for(let i=0;i<6;i++){const t=(G.t*.45+i/6)%1,x=cx+Math.sin(i*2.9+G.t)*Wd*.7,y=gy-t*H*1.1;ctx.globalAlpha=Math.sin(t*3.14)*.8;ctx.fillStyle=i%2?'#0a0a0f':'#b91c1c';ctx.fillRect(x-1.5,y-1.5,3,3)}
 if(mv)for(let i=0;i<5;i++){const t=(G.t*1.8+i/5)%1;ctx.globalAlpha=(1-t)*.7;ctx.fillStyle='#27272a';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*40),gy-3-t*6,3+t*4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ HEO QUÁI THÚ SỐ 8 – hiệu ứng chiến đấu: ĐẤM SÓNG XUNG KÍCH ============
   Đòn đánh boss = cú đấm sóng xung kích: các vòng cung xanh lam đồng tâm lan ra (lõi trắng), trúng thì nổ vòng sóng + đá vụn.
   Khiên = giáp lửa xanh bao quanh người (ngọn lửa xanh bốc lên + vòng sóng); kỹ năng = bùng lửa xanh quanh người;
   Bộc Phá = hai sóng xung kích khổng lồ bay ra hai bên + đá vỡ; Lướt = vệt mờ xanh đen; Ngưng Đọng = gầm: sóng tròn + khói xanh;
   Tiểu Cường/Hồi/Thanh tẩy = lửa xanh & hồ quang bốc lên; Nhận lõi/cường hóa = Giải Phóng Quái Thú: sét xanh + khói + đá vụn bật lên. */
let KAIFX=[];
function isKai(){return SHOP.equip==='no8'&&!G.contrast}
function kaiAdd(type,extra){if(!isKai())return;KAIFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(KAIFX.length>16)KAIFX.shift()}
function kaiSkill(id){
 if(id==='stop')kaiAdd('roar');
 else if(id==='blast'){kaiAdd('wave',{f:1});kaiAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')kaiAdd('ghost',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')kaiAdd('flame');
 else kaiAdd('armor');
}
function kaiArcs(x,y,a,sc,al,n){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round';ctx.shadowColor='#22d3ee';ctx.shadowBlur=10;
 for(let i=0;i<(n||3);i++){const r=(7+i*7)*sc,sp=.95-i*.12;ctx.globalAlpha=al*(1-i*.18);ctx.strokeStyle=i?'#22d3ee':'#a5f3fc';ctx.lineWidth=(3.4-i*.7)*sc;ctx.beginPath();ctx.arc(-r*.5,0,r,-sp,sp);ctx.stroke()}
 ctx.restore();
}
function kaiShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=5;j++){ctx.globalAlpha=.5*(1-j/6);ctx.strokeStyle='#67e8f9';ctx.lineWidth=2;ctx.beginPath();const r=(6+j*3)*sc;ctx.arc(s.x-ux*j*9-ux*r*.5,s.y-uy*j*9-uy*r*.5,r,a-.9,a+.9);ctx.stroke()}
 ctx.restore();
 kaiArcs(s.x,s.y,a,1.15*sc,1,3);
 ctx.save();ctx.shadowColor=s.poi?'#22c55e':'#22d3ee';ctx.shadowBlur=14;ctx.fillStyle=s.poi?'#bbf7d0':'#ecfeff';ctx.beginPath();ctx.arc(s.x,s.y,3*sc,0,7);ctx.fill();ctx.restore();
}
function kaiShotBurst(s){
 if(!isKai()||s.sw||s.bomb)return;
 for(const c of['#0f172a','#22d3ee','#a5f3fc','#334155'])burstParts(s.x,s.y,c,3);
 kaiAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function kaiShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield),N=7+n*2,t=G.t;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#22d3ee';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 ctx.shadowColor='#22d3ee';ctx.shadowBlur=10;
 for(let i=0;i<N;i++){const a=i*6.2832/N+t*.7,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=9+5*Math.sin(t*9+i*2);ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.85;ctx.fillStyle=i%2?'#22d3ee':'#a5f3fc';ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(2,-h*.5,4,0);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.globalAlpha=.55;ctx.strokeStyle='#67e8f9';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.restore();
}
function kaiFxDraw(){
 if(!KAIFX.length)return;
 const now=G.t,dur=f=>({hit:.5,armor:1.2,wave:1,ghost:1,roar:1.4,flame:1.5,charge:1.6})[f.type]||1;
 KAIFX=KAIFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of KAIFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='hit'){ctx.shadowColor='#22d3ee';ctx.shadowBlur=10;ctx.lineCap='round';
   ctx.globalAlpha=(1-k);ctx.strokeStyle='#a5f3fc';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*30,0,7);ctx.stroke();
   ctx.strokeStyle='#22d3ee';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*18,0,7);ctx.stroke();
   for(let j=0;j<6;j++){const a=j*1.05+f.a,d=k*36;ctx.save();ctx.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+k*14);ctx.rotate(a+k*4);ctx.globalAlpha=(1-k);ctx.fillStyle=j%2?'#1e293b':'#334155';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-3,-3);ctx.lineTo(-2,3);ctx.closePath();ctx.fill();ctx.restore()}}
  else if(f.type==='armor'){const R=Math.max(ww,hh)*(.7+k*.4),e=1-k;ctx.shadowColor='#22d3ee';ctx.shadowBlur=12;
   for(let i=0;i<12;i++){const a=i*.5236+now*2,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=(12+8*fxH(sd+i))*e;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.9*e;ctx.fillStyle=i%2?'#22d3ee':'#a5f3fc';ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(3,-h*.5,5,0);ctx.closePath();ctx.fill();ctx.restore()}
   ctx.globalAlpha=.7*e;ctx.strokeStyle='#a5f3fc';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke()}
  else if(f.type==='wave'){const x=px+f.f*(30+k*430),al=1-k*k,a=f.f>0?0:Math.PI;kaiArcs(x,cy,a,3+k*1.6,al,3);
   for(let j=0;j<5;j++){const gx=px+f.f*(40+k*430*(.5+j*.12)),gy=py;ctx.globalAlpha=al*.8;ctx.fillStyle=j%2?'#1e293b':'#334155';ctx.beginPath();ctx.moveTo(gx-5,gy);ctx.lineTo(gx,gy-8-6*fxH(j+sd));ctx.lineTo(gx+5,gy);ctx.closePath();ctx.fill()}}
  else if(f.type==='ghost'){for(let i=1;i<=6;i++){const x=f.x-f.f*i*(12+k*20),al=(1-k)*(.5-i*.065);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#0f172a':'#164e63';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.44,hh*.46,0,0,7);ctx.fill()}
   ctx.fillStyle='#22d3ee';for(let i=0;i<8;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(14+i*9+k*40),py-hh*(.15+.1*i%1+.1*(i%5)),9,2)}}
  else if(f.type==='roar'){const r=300*k,e=1-k;ctx.shadowColor='#22d3ee';ctx.shadowBlur=14;ctx.globalAlpha=e*.9;ctx.strokeStyle='#a5f3fc';ctx.lineWidth=8*e+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#22d3ee';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,r*.78,0,7);ctx.stroke();
   ctx.fillStyle='#475569';for(let i=0;i<9;i++){const t=(k*1.1+i/9)%1,x=cx+Math.sin(i*2.7)*ww*1.2,y=py-t*hh*.9;ctx.globalAlpha=(1-t)*.5*e;ctx.beginPath();ctx.arc(x,y,8+t*10,0,7);ctx.fill()}
   ctx.globalAlpha=.08*e;ctx.fillStyle='#22d3ee';ctx.fillRect(0,0,W,H)}
  else if(f.type==='flame'||f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),big=f.type==='charge'?1.3:1;ctx.shadowColor='#22d3ee';ctx.shadowBlur=10;
   for(let i=0;i<14;i++){const t=(k*1.4+i/14)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.8*big,y=py-t*hh*1.5*big,r=(7-t*5)*big;ctx.globalAlpha=(1-t)*e*.9;ctx.fillStyle=i%3===0?'#a5f3fc':i%3===1?'#22d3ee':'#0891b2';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.2,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   if(f.type==='charge'){for(let i=0;i<8;i++){const a=i*.785+now*3,r0=Math.max(ww,hh)*.4,r1=Math.max(ww,hh)*(.9+.3*fxH(sd+i));fxBolt(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,sd+i*6,'#22d3ee',2.2,.9*e)}
    ctx.fillStyle='#334155';for(let i=0;i<7;i++){const t=(k*1.2+i/7)%1,x=px+(i-3)*ww*.35,y=py-Math.sin(t*3.14)*hh*.9;ctx.globalAlpha=(1-t)*e;ctx.fillRect(x-2.5,y-2.5,5,5)}
    ctx.globalAlpha=.6*e;ctx.strokeStyle='#67e8f9';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*1.1),8+k*6,0,0,7);ctx.stroke()}}
  ctx.restore()}
}
/* ============ HEO MILEY – hiệu ứng chiến đấu: CÚ ĐÁ (cước sóng bán nguyệt vàng) ============
   Đòn đánh boss = cú đá phóng sóng: các vòng cung vàng–kem đồng tâm bay ra (như khung đá tung cước), trúng thì nổ vòng sóng + bụi.
   Khiên = vòng hào quang cước vàng xoay quanh người; kỹ năng = vòng cước xoáy quanh người; Bộc Phá = hai cú đá sóng khổng lồ bay ra hai bên + bụi;
   Lướt = ảo ảnh mờ + vệt gió; Ngưng Đọng = cú đá giậm: sóng tròn + bụi; Tiểu Cường/Hồi/Thanh tẩy = lửa vàng bốc lên (hào quang Miley);
   Nhận lõi/cường hóa = hào quang lửa vàng bùng quanh người + vòng cước xoay. */
let MILFX=[];
function isMil(){return SHOP.equip==='miley'&&!G.contrast}
function milAdd(type,extra){if(!isMil())return;MILFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(MILFX.length>16)MILFX.shift()}
function milSkill(id){
 if(id==='stop')milAdd('roar');
 else if(id==='blast'){milAdd('wave',{f:1});milAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')milAdd('ghost',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')milAdd('flame');
 else milAdd('armor');
}
function milArcs(x,y,a,sc,al,n){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round';ctx.shadowColor='#fbbf24';ctx.shadowBlur=10;
 for(let i=0;i<(n||3);i++){const r=(7+i*7)*sc,sp=.95-i*.12;ctx.globalAlpha=al*(1-i*.18);ctx.strokeStyle=i?'#fbbf24':'#fef3c7';ctx.lineWidth=(3.4-i*.7)*sc;ctx.beginPath();ctx.arc(-r*.5,0,r,-sp,sp);ctx.stroke()}
 ctx.restore();
}
function milShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=5;j++){ctx.globalAlpha=.5*(1-j/6);ctx.strokeStyle='#fde68a';ctx.lineWidth=2;ctx.beginPath();const r=(6+j*3)*sc;ctx.arc(s.x-ux*j*9-ux*r*.5,s.y-uy*j*9-uy*r*.5,r,a-.9,a+.9);ctx.stroke()}
 ctx.restore();
 milArcs(s.x,s.y,a,1.15*sc,1,3);
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);ctx.strokeStyle='#fffbeb';ctx.shadowColor='#fbbf24';ctx.shadowBlur=8;ctx.lineWidth=3*sc;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-16*sc,0);ctx.lineTo(4*sc,0);ctx.stroke();ctx.restore();
 ctx.save();ctx.shadowColor=s.poi?'#22c55e':'#fbbf24';ctx.shadowBlur=14;ctx.fillStyle=s.poi?'#bbf7d0':'#fffbeb';ctx.beginPath();ctx.arc(s.x,s.y,3*sc,0,7);ctx.fill();ctx.restore();
}
function milShotBurst(s){
 if(!isMil()||s.sw||s.bomb)return;
 for(const c of['#44403c','#fbbf24','#fef3c7','#78716c'])burstParts(s.x,s.y,c,3);
 milAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function milShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield),N=7+n*2,t=G.t;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 ctx.shadowColor='#fbbf24';ctx.shadowBlur=10;
 for(let i=0;i<N;i++){const a=i*6.2832/N+t*.7,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=9+5*Math.sin(t*9+i*2);ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.85;ctx.fillStyle=i%2?'#fbbf24':'#fef3c7';ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(2,-h*.5,4,0);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.globalAlpha=.55;ctx.strokeStyle='#fde68a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.restore();
}
function milFxDraw(){
 if(!MILFX.length)return;
 const now=G.t,dur=f=>({hit:.5,armor:1.2,wave:1,ghost:1,roar:1.4,flame:1.5,charge:1.6})[f.type]||1;
 MILFX=MILFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of MILFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='hit'){ctx.shadowColor='#fbbf24';ctx.shadowBlur=10;ctx.lineCap='round';
   ctx.globalAlpha=(1-k);ctx.strokeStyle='#fef3c7';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*30,0,7);ctx.stroke();
   ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*18,0,7);ctx.stroke();
   for(let j=0;j<6;j++){const a=j*1.05+f.a,d=k*36;ctx.save();ctx.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+k*14);ctx.rotate(a+k*4);ctx.globalAlpha=(1-k);ctx.fillStyle=j%2?'#57534e':'#78716c';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-3,-3);ctx.lineTo(-2,3);ctx.closePath();ctx.fill();ctx.restore()}}
  else if(f.type==='armor'){const R=Math.max(ww,hh)*(.7+k*.4),e=1-k;ctx.shadowColor='#fbbf24';ctx.shadowBlur=12;
   for(let i=0;i<12;i++){const a=i*.5236+now*2,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=(12+8*fxH(sd+i))*e;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.9*e;ctx.fillStyle=i%2?'#fbbf24':'#fef3c7';ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(3,-h*.5,5,0);ctx.closePath();ctx.fill();ctx.restore()}
   ctx.globalAlpha=.7*e;ctx.strokeStyle='#fef3c7';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke()}
  else if(f.type==='wave'){const x=px+f.f*(30+k*430),al=1-k*k,a=f.f>0?0:Math.PI;milArcs(x,cy,a,3+k*1.6,al,3);
   for(let j=0;j<5;j++){const gx=px+f.f*(40+k*430*(.5+j*.12)),gy=py;ctx.globalAlpha=al*.8;ctx.fillStyle=j%2?'#57534e':'#78716c';ctx.beginPath();ctx.moveTo(gx-5,gy);ctx.lineTo(gx,gy-8-6*fxH(j+sd));ctx.lineTo(gx+5,gy);ctx.closePath();ctx.fill()}}
  else if(f.type==='ghost'){for(let i=1;i<=6;i++){const x=f.x-f.f*i*(12+k*20),al=(1-k)*(.5-i*.065);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#44403c':'#a16207';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.44,hh*.46,0,0,7);ctx.fill()}
   ctx.fillStyle='#fbbf24';for(let i=0;i<8;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(14+i*9+k*40),py-hh*(.15+.1*i%1+.1*(i%5)),9,2)}}
  else if(f.type==='roar'){const r=300*k,e=1-k;ctx.shadowColor='#fbbf24';ctx.shadowBlur=14;ctx.globalAlpha=e*.9;ctx.strokeStyle='#fef3c7';ctx.lineWidth=8*e+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#fbbf24';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,r*.78,0,7);ctx.stroke();
   ctx.fillStyle='#a8a29e';for(let i=0;i<9;i++){const t=(k*1.1+i/9)%1,x=cx+Math.sin(i*2.7)*ww*1.2,y=py-t*hh*.9;ctx.globalAlpha=(1-t)*.5*e;ctx.beginPath();ctx.arc(x,y,8+t*10,0,7);ctx.fill()}
   ctx.globalAlpha=.08*e;ctx.fillStyle='#fbbf24';ctx.fillRect(0,0,W,H)}
  else if(f.type==='flame'||f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),big=f.type==='charge'?1.3:1;ctx.shadowColor='#fbbf24';ctx.shadowBlur=10;
   for(let i=0;i<14;i++){const t=(k*1.4+i/14)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.8*big,y=py-t*hh*1.5*big,r=(7-t*5)*big;ctx.globalAlpha=(1-t)*e*.9;ctx.fillStyle=i%3===0?'#fef3c7':i%3===1?'#fbbf24':'#d97706';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.2,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   if(f.type==='charge'){for(let i=0;i<8;i++){const a=i*.785+now*3,r0=Math.max(ww,hh)*.4,r1=Math.max(ww,hh)*(.9+.3*fxH(sd+i));fxBolt(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,sd+i*6,'#fbbf24',2.2,.9*e)}
    ctx.fillStyle='#78716c';for(let i=0;i<7;i++){const t=(k*1.2+i/7)%1,x=px+(i-3)*ww*.35,y=py-Math.sin(t*3.14)*hh*.9;ctx.globalAlpha=(1-t)*e;ctx.fillRect(x-2.5,y-2.5,5,5)}
    ctx.globalAlpha=.6*e;ctx.strokeStyle='#fde68a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*1.1),8+k*6,0,0,7);ctx.stroke()}}
  ctx.restore()}
}
function fxNo8(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(34,211,238,.2)');g.addColorStop(1,'rgba(34,211,238,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 for(let i=0;i<6;i++){const t=(G.t*.6+i/6)%1,x=cx+Math.sin(i*2.9+G.t*.7)*Wd*.7,y=gy-t*H*1.1,h=7*(1-t);ctx.globalAlpha=Math.sin(t*3.14)*.8;ctx.fillStyle=i%2?'#22d3ee':'#a5f3fc';ctx.beginPath();ctx.moveTo(x-2.5,y);ctx.quadraticCurveTo(x,y-h*.4,x+(fxH(i+Math.floor(G.t*8))-.5)*3,y-h*1.6);ctx.quadraticCurveTo(x+1,y-h*.3,x+2.5,y);ctx.fill()}
 if(mv)for(let i=0;i<5;i++){const t=(G.t*1.8+i/5)%1;ctx.globalAlpha=(1-t)*.7;ctx.fillStyle='#475569';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*40),gy-3-t*6,3+t*4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ HEO ADAM – hiệu ứng chiến đấu: ĐẤM SÓNG XUNG KÍCH VÀNG (xích cổ tay) ============
   Đòn đánh boss = cú đấm phóng sóng: vòng cung vàng đồng tâm + lõi sáng; trúng thì nổ vòng sóng + mắt xích vàng bắn ra.
   Khiên = vòng mắt xích vàng xoay quanh người; kỹ năng = hào quang vàng + vòng xích; Bộc Phá = hai sóng đấm bay ra hai bên;
   Lướt = ảo ảnh mờ + vệt gió; Ngưng Đọng = gầm: sóng tròn; Tiểu Cường/Hồi/Thanh tẩy = lửa vàng bốc lên;
   Nhận lõi/cường hóa = bùng hào quang vàng + tia sét vàng. */
let ADMFX=[];
function isAdm(){return SHOP.equip==='adam'&&!G.contrast}
function admAdd(type,extra){if(!isAdm())return;ADMFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(ADMFX.length>16)ADMFX.shift()}
function admSkill(id){
 if(id==='stop')admAdd('roar');
 else if(id==='blast'){admAdd('wave',{f:1});admAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')admAdd('ghost',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')admAdd('flame');
 else admAdd('armor');
}
function admArcs(x,y,a,sc,al,n){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round';ctx.shadowColor='#facc15';ctx.shadowBlur=10;
 for(let i=0;i<(n||3);i++){const r=(7+i*7)*sc,sp=.95-i*.12;ctx.globalAlpha=al*(1-i*.18);ctx.strokeStyle=i?'#facc15':'#fef08a';ctx.lineWidth=(3.4-i*.7)*sc;ctx.beginPath();ctx.arc(-r*.5,0,r,-sp,sp);ctx.stroke()}
 ctx.restore();
}
function admShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=5;j++){ctx.globalAlpha=.5*(1-j/6);ctx.strokeStyle='#fde68a';ctx.lineWidth=2;ctx.beginPath();const r=(6+j*3)*sc;ctx.arc(s.x-ux*j*9-ux*r*.5,s.y-uy*j*9-uy*r*.5,r,a-.9,a+.9);ctx.stroke()}
 ctx.restore();
 admArcs(s.x,s.y,a,1.15*sc,1,3);
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);ctx.strokeStyle='#fffbeb';ctx.globalAlpha=.75;ctx.lineWidth=1.6*sc;ctx.shadowColor='#facc15';ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(4*sc,0,3.4*sc,7.5*sc,0,0,7);ctx.stroke();ctx.restore();
 ctx.save();ctx.shadowColor=s.poi?'#22c55e':'#facc15';ctx.shadowBlur=14;ctx.fillStyle=s.poi?'#bbf7d0':'#fffbeb';ctx.beginPath();ctx.arc(s.x,s.y,3*sc,0,7);ctx.fill();ctx.restore();
}
function admShotBurst(s){
 if(!isAdm()||s.sw||s.bomb)return;
 for(const c of['#422006','#facc15','#fef08a','#a16207'])burstParts(s.x,s.y,c,3);
 admAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function admShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield),N=8+n*2,t=G.t;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 ctx.shadowColor='#facc15';ctx.shadowBlur=9;ctx.lineWidth=2;
 for(let i=0;i<N;i++){const a=i*6.2832/N+t*.8,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;ctx.save();ctx.translate(x,y);ctx.rotate(a+(i%2?1.5708:0));ctx.globalAlpha=.9;ctx.strokeStyle=i%2?'#fde68a':'#fffbeb';ctx.beginPath();ctx.ellipse(0,0,5.5,3,0,0,7);ctx.stroke();ctx.restore()}
 ctx.globalAlpha=.45;ctx.strokeStyle='#fde68a';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.restore();
}
function admFxDraw(){
 if(!ADMFX.length)return;
 const now=G.t,dur=f=>({hit:.5,armor:1.2,wave:1,ghost:1,roar:1.4,flame:1.5,charge:1.6})[f.type]||1;
 ADMFX=ADMFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of ADMFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='hit'){ctx.shadowColor='#facc15';ctx.shadowBlur=10;ctx.lineCap='round';
   ctx.globalAlpha=(1-k);ctx.strokeStyle='#fffbeb';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*30,0,7);ctx.stroke();
   ctx.strokeStyle='#facc15';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*18,0,7);ctx.stroke();
   for(let j=0;j<6;j++){const a=j*1.05+f.a,d=k*36;ctx.save();ctx.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);ctx.rotate(a+k*5);ctx.globalAlpha=(1-k);ctx.strokeStyle=j%2?'#fde68a':'#e5e7eb';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,0,4.5,2.6,0,0,7);ctx.stroke();ctx.restore()}}
  else if(f.type==='armor'){const R=Math.max(ww,hh)*(.7+k*.4),e=1-k;ctx.shadowColor='#facc15';ctx.shadowBlur=12;
   for(let i=0;i<12;i++){const a=i*.5236+now*2,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=(12+8*fxH(sd+i))*e;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.9*e;ctx.fillStyle=i%2?'#facc15':'#fef08a';ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(3,-h*.5,5,0);ctx.closePath();ctx.fill();ctx.restore()}
   ctx.globalAlpha=.7*e;ctx.strokeStyle='#fef08a';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke()}
  else if(f.type==='wave'){const x=px+f.f*(30+k*430),al=1-k*k,a=f.f>0?0:Math.PI;admArcs(x,cy,a,3+k*1.6,al,3);
   for(let j=0;j<5;j++){const gx=px+f.f*(40+k*430*(.5+j*.12)),gy=py;ctx.globalAlpha=al*.8;ctx.fillStyle=j%2?'#78350f':'#a16207';ctx.beginPath();ctx.moveTo(gx-5,gy);ctx.lineTo(gx,gy-8-6*fxH(j+sd));ctx.lineTo(gx+5,gy);ctx.closePath();ctx.fill()}}
  else if(f.type==='ghost'){for(let i=1;i<=6;i++){const x=f.x-f.f*i*(12+k*20),al=(1-k)*(.5-i*.065);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#422006':'#854d0e';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.44,hh*.46,0,0,7);ctx.fill()}
   ctx.fillStyle='#facc15';for(let i=0;i<8;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(14+i*9+k*40),py-hh*(.15+.1*i%1+.1*(i%5)),9,2)}}
  else if(f.type==='roar'){const r=300*k,e=1-k;ctx.shadowColor='#facc15';ctx.shadowBlur=14;ctx.globalAlpha=e*.9;ctx.strokeStyle='#fef08a';ctx.lineWidth=8*e+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#facc15';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,r*.78,0,7);ctx.stroke();
   ctx.fillStyle='#a16207';for(let i=0;i<9;i++){const t=(k*1.1+i/9)%1,x=cx+Math.sin(i*2.7)*ww*1.2,y=py-t*hh*.9;ctx.globalAlpha=(1-t)*.5*e;ctx.beginPath();ctx.arc(x,y,8+t*10,0,7);ctx.fill()}
   ctx.globalAlpha=.08*e;ctx.fillStyle='#facc15';ctx.fillRect(0,0,W,H)}
  else if(f.type==='flame'||f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),big=f.type==='charge'?1.3:1;ctx.shadowColor='#facc15';ctx.shadowBlur=10;
   for(let i=0;i<14;i++){const t=(k*1.4+i/14)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.8*big,y=py-t*hh*1.5*big,r=(7-t*5)*big;ctx.globalAlpha=(1-t)*e*.9;ctx.fillStyle=i%3===0?'#fef08a':i%3===1?'#facc15':'#ca8a04';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.2,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   if(f.type==='charge'){for(let i=0;i<8;i++){const a=i*.785+now*3,r0=Math.max(ww,hh)*.4,r1=Math.max(ww,hh)*(.9+.3*fxH(sd+i));fxBolt(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,sd+i*6,'#facc15',2.2,.9*e)}
    ctx.fillStyle='#a16207';for(let i=0;i<7;i++){const t=(k*1.2+i/7)%1,x=px+(i-3)*ww*.35,y=py-Math.sin(t*3.14)*hh*.9;ctx.globalAlpha=(1-t)*e;ctx.fillRect(x-2.5,y-2.5,5,5)}
    ctx.globalAlpha=.6*e;ctx.strokeStyle='#fde68a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*1.1),8+k*6,0,0,7);ctx.stroke()}}
  ctx.restore()}
}
function fxAdam(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(250,204,21,.2)');g.addColorStop(1,'rgba(250,204,21,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 for(let i=0;i<6;i++){const t=(G.t*.6+i/6)%1,x=cx+Math.sin(i*2.9+G.t*.7)*Wd*.7,y=gy-t*H*1.1,h=7*(1-t);ctx.globalAlpha=Math.sin(t*3.14)*.8;ctx.fillStyle=i%2?'#facc15':'#fef08a';ctx.beginPath();ctx.moveTo(x-2.5,y);ctx.quadraticCurveTo(x,y-h*.4,x+(fxH(i+Math.floor(G.t*8))-.5)*3,y-h*1.6);ctx.quadraticCurveTo(x+1,y-h*.3,x+2.5,y);ctx.fill()}
 if(mv)for(let i=0;i<5;i++){const t=(G.t*1.8+i/5)%1;ctx.globalAlpha=(1-t)*.7;ctx.fillStyle='#a16207';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*40),gy-3-t*6,3+t*4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ HEO DŨNG GIẢ – hiệu ứng chiến đấu: KIẾM HOA BĂNG LAM ============
   Đòn đánh boss = sóng kiếm cung lam đồng tâm + lõi sáng; trúng thì nổ vòng sóng + cánh hoa lam bắn ra.
   Khiên = vòng cánh hoa xanh xoay quanh người; kỹ năng = hào quang lam + vòng hoa; Bộc Phá = hai sóng kiếm bay ra hai bên;
   Lướt = ảo ảnh lam mờ + vệt gió; Ngưng Đọng = sóng tròn lam lan ra; Hồi/Thanh tẩy = ngọn sáng lam bốc lên;
   Nhận lõi/cường hóa = bùng hào quang lam + tia sét xanh. Ambient: cánh hoa lam rơi nhẹ quanh người. */
let DGIFX=[];
function isDgi(){return SHOP.equip==='dungia'&&!G.contrast}
function dgiAdd(type,extra){if(!isDgi())return;DGIFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(DGIFX.length>16)DGIFX.shift()}
function dgiSkill(id){
 if(id==='stop')dgiAdd('roar');
 else if(id==='blast'){dgiAdd('wave',{f:1});dgiAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')dgiAdd('ghost',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')dgiAdd('flame');
 else dgiAdd('armor');
}
function dgiArcs(x,y,a,sc,al,n){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round';ctx.shadowColor='#60a5fa';ctx.shadowBlur=10;
 for(let i=0;i<(n||3);i++){const r=(7+i*7)*sc,sp=.95-i*.12;ctx.globalAlpha=al*(1-i*.18);ctx.strokeStyle=i?'#60a5fa':'#bfdbfe';ctx.lineWidth=(3.4-i*.7)*sc;ctx.beginPath();ctx.arc(-r*.5,0,r,-sp,sp);ctx.stroke()}
 ctx.restore();
}
function dgiShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=5;j++){ctx.globalAlpha=.5*(1-j/6);ctx.strokeStyle='#dbeafe';ctx.lineWidth=2;ctx.beginPath();const r=(6+j*3)*sc;ctx.arc(s.x-ux*j*9-ux*r*.5,s.y-uy*j*9-uy*r*.5,r,a-.9,a+.9);ctx.stroke()}
 ctx.restore();
 dgiArcs(s.x,s.y,a,1.15*sc,1,3);
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);ctx.strokeStyle='#f0f9ff';ctx.globalAlpha=.75;ctx.lineWidth=1.6*sc;ctx.shadowColor='#60a5fa';ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(4*sc,0,3.4*sc,7.5*sc,0,0,7);ctx.stroke();ctx.restore();
 ctx.save();ctx.shadowColor=s.poi?'#22c55e':'#60a5fa';ctx.shadowBlur=14;ctx.fillStyle=s.poi?'#bbf7d0':'#f0f9ff';ctx.beginPath();ctx.arc(s.x,s.y,3*sc,0,7);ctx.fill();ctx.restore();
}
function dgiShotBurst(s){
 if(!isDgi()||s.sw||s.bomb)return;
 for(const c of['#1e3a8a','#60a5fa','#bfdbfe','#1d4ed8'])burstParts(s.x,s.y,c,3);
 dgiAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function dgiShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield),N=8+n*2,t=G.t;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#60a5fa';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 ctx.shadowColor='#60a5fa';ctx.shadowBlur=9;ctx.lineWidth=2;
 for(let i=0;i<N;i++){const a=i*6.2832/N+t*.8,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;ctx.save();ctx.translate(x,y);ctx.rotate(a+(i%2?1.5708:0));ctx.globalAlpha=.9;ctx.strokeStyle=i%2?'#dbeafe':'#f0f9ff';ctx.beginPath();ctx.ellipse(0,0,5.5,3,0,0,7);ctx.stroke();ctx.restore()}
 ctx.globalAlpha=.45;ctx.strokeStyle='#dbeafe';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.restore();
}
function dgiFxDraw(){
 if(!DGIFX.length)return;
 const now=G.t,dur=f=>({hit:.5,armor:1.2,wave:1,ghost:1,roar:1.4,flame:1.5,charge:1.6})[f.type]||1;
 DGIFX=DGIFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of DGIFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='hit'){ctx.shadowColor='#60a5fa';ctx.shadowBlur=10;ctx.lineCap='round';
   ctx.globalAlpha=(1-k);ctx.strokeStyle='#f0f9ff';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*30,0,7);ctx.stroke();
   ctx.strokeStyle='#60a5fa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*18,0,7);ctx.stroke();
   for(let j=0;j<6;j++){const a=j*1.05+f.a,d=k*36;ctx.save();ctx.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);ctx.rotate(a+k*5);ctx.globalAlpha=(1-k);ctx.strokeStyle=j%2?'#dbeafe':'#f8fafc';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(0,0,4.5,2.6,0,0,7);ctx.stroke();ctx.restore()}}
  else if(f.type==='armor'){const R=Math.max(ww,hh)*(.7+k*.4),e=1-k;ctx.shadowColor='#60a5fa';ctx.shadowBlur=12;
   for(let i=0;i<12;i++){const a=i*.5236+now*2,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=(12+8*fxH(sd+i))*e;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.9*e;ctx.fillStyle=i%2?'#60a5fa':'#bfdbfe';ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(3,-h*.5,5,0);ctx.closePath();ctx.fill();ctx.restore()}
   ctx.globalAlpha=.7*e;ctx.strokeStyle='#bfdbfe';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke()}
  else if(f.type==='wave'){const x=px+f.f*(30+k*430),al=1-k*k,a=f.f>0?0:Math.PI;dgiArcs(x,cy,a,3+k*1.6,al,3);
   for(let j=0;j<5;j++){const gx=px+f.f*(40+k*430*(.5+j*.12)),gy=py;ctx.globalAlpha=al*.8;ctx.fillStyle=j%2?'#1e40af':'#1d4ed8';ctx.beginPath();ctx.moveTo(gx-5,gy);ctx.lineTo(gx,gy-8-6*fxH(j+sd));ctx.lineTo(gx+5,gy);ctx.closePath();ctx.fill()}}
  else if(f.type==='ghost'){for(let i=1;i<=6;i++){const x=f.x-f.f*i*(12+k*20),al=(1-k)*(.5-i*.065);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#1e3a8a':'#2563eb';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.44,hh*.46,0,0,7);ctx.fill()}
   ctx.fillStyle='#60a5fa';for(let i=0;i<8;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(14+i*9+k*40),py-hh*(.15+.1*i%1+.1*(i%5)),9,2)}}
  else if(f.type==='roar'){const r=300*k,e=1-k;ctx.shadowColor='#60a5fa';ctx.shadowBlur=14;ctx.globalAlpha=e*.9;ctx.strokeStyle='#bfdbfe';ctx.lineWidth=8*e+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#60a5fa';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,r*.78,0,7);ctx.stroke();
   ctx.fillStyle='#1d4ed8';for(let i=0;i<9;i++){const t=(k*1.1+i/9)%1,x=cx+Math.sin(i*2.7)*ww*1.2,y=py-t*hh*.9;ctx.globalAlpha=(1-t)*.5*e;ctx.beginPath();ctx.arc(x,y,8+t*10,0,7);ctx.fill()}
   ctx.globalAlpha=.08*e;ctx.fillStyle='#60a5fa';ctx.fillRect(0,0,W,H)}
  else if(f.type==='flame'||f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),big=f.type==='charge'?1.3:1;ctx.shadowColor='#60a5fa';ctx.shadowBlur=10;
   for(let i=0;i<14;i++){const t=(k*1.4+i/14)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.8*big,y=py-t*hh*1.5*big,r=(7-t*5)*big;ctx.globalAlpha=(1-t)*e*.9;ctx.fillStyle=i%3===0?'#bfdbfe':i%3===1?'#60a5fa':'#3b82f6';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.2,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   if(f.type==='charge'){for(let i=0;i<8;i++){const a=i*.785+now*3,r0=Math.max(ww,hh)*.4,r1=Math.max(ww,hh)*(.9+.3*fxH(sd+i));fxBolt(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,sd+i*6,'#60a5fa',2.2,.9*e)}
    ctx.fillStyle='#1d4ed8';for(let i=0;i<7;i++){const t=(k*1.2+i/7)%1,x=px+(i-3)*ww*.35,y=py-Math.sin(t*3.14)*hh*.9;ctx.globalAlpha=(1-t)*e;ctx.fillRect(x-2.5,y-2.5,5,5)}
    ctx.globalAlpha=.6*e;ctx.strokeStyle='#dbeafe';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*1.1),8+k*6,0,0,7);ctx.stroke()}}
  ctx.restore()}
}
function fxDgi(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(96,165,250,.2)');g.addColorStop(1,'rgba(96,165,250,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 for(let i=0;i<6;i++){const t=(G.t*.6+i/6)%1,x=cx+Math.sin(i*2.9+G.t*.7)*Wd*.7,y=gy-t*H*1.1,h=7*(1-t);ctx.globalAlpha=Math.sin(t*3.14)*.8;ctx.fillStyle=i%2?'#60a5fa':'#bfdbfe';ctx.beginPath();ctx.moveTo(x-2.5,y);ctx.quadraticCurveTo(x,y-h*.4,x+(fxH(i+Math.floor(G.t*8))-.5)*3,y-h*1.6);ctx.quadraticCurveTo(x+1,y-h*.3,x+2.5,y);ctx.fill()}
 if(mv)for(let i=0;i<5;i++){const t=(G.t*1.8+i/5)%1;ctx.globalAlpha=(1-t)*.7;ctx.fillStyle='#1d4ed8';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*40),gy-3-t*6,3+t*4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ HEO QUỶ CƯA – hiệu ứng chiến đấu: NHÁT CHÉM CƯA MÁY ============
   Đòn đánh boss = nhát chém cưa hình bán nguyệt đỏ–cam, mép có răng cưa, bắn máu; trúng thì máu tóe + vết chém chéo.
   Khiên = vòng lưỡi cưa xoay quanh người (như khung xoáy cưa); kỹ năng = xoáy cưa đỏ; Bộc Phá = hai sóng chém máu khổng lồ (như khung chém sóng máu);
   Lướt = ảo ảnh đỏ mờ + vệt máu; Ngưng Đọng = sương máu đỏ + gai cưa trồi lên; Tiểu Cường/Hồi/Thanh tẩy = lửa máu bốc lên;
   Nhận lõi/cường hóa = Quỷ Cưa Thức Tỉnh: lửa máu đỏ đen bao quanh, máu bắn, lưỡi cưa gầm rú. */
let CSMFX=[];
function isCsm(){return SHOP.equip==='quyca'&&!G.contrast}
function csmAdd(type,extra){if(!isCsm())return;CSMFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(CSMFX.length>16)CSMFX.shift()}
function csmSkill(id){
 if(id==='stop')csmAdd('mist');
 else if(id==='blast'){csmAdd('wave',{f:1});csmAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')csmAdd('ghost',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')csmAdd('flame');
 else csmAdd('spin');
}
function csmCres(x,y,a,sc,al,glow){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sc,sc);ctx.globalAlpha=al;
 ctx.shadowColor='#ef4444';ctx.shadowBlur=glow===undefined?10:glow;
 const g=ctx.createLinearGradient(-8,0,20,0);g.addColorStop(0,'#7f1d1d');g.addColorStop(.6,'#dc2626');g.addColorStop(1,'#fdba74');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-7,-17);ctx.quadraticCurveTo(20,0,-7,17);ctx.quadraticCurveTo(4,0,-7,-17);ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='#1c0a0a';
 for(let i=1;i<=5;i++){const u=i/6,x0=(1-u)*(1-u)*-7+2*u*(1-u)*4+u*u*-7,y0=(1-u)*(1-u)*-17+u*u*17;ctx.beginPath();ctx.moveTo(x0-2,y0-2.2);ctx.lineTo(x0+3.4,y0);ctx.lineTo(x0-2,y0+2.2);ctx.closePath();ctx.fill()}
 ctx.restore();
}
function csmShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=7;j++){ctx.globalAlpha=.6*(1-j/8);ctx.fillStyle=j%2?'#991b1b':'#f97316';ctx.beginPath();ctx.arc(s.x-ux*j*6+Math.sin(G.t*24+j*2)*2.2,s.y-uy*j*6+Math.cos(G.t*24+j)*2.2+j*.6,(3.6-j*.3)*sc,0,7);ctx.fill()}
 ctx.restore();
 csmCres(s.x,s.y,a,1.1*sc,1,12);
 if(s.poi){ctx.save();ctx.globalAlpha=.4;ctx.fillStyle='#22c55e';ctx.beginPath();ctx.arc(s.x,s.y,5*sc,0,7);ctx.fill();ctx.restore()}
}
function csmShotBurst(s){
 if(!isCsm()||s.sw||s.bomb)return;
 for(const c of['#7f1d1d','#dc2626','#fb923c','#450a0a'])burstParts(s.x,s.y,c,4);
 csmAdd('cut',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function csmShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.74,n=Math.min(3,P.shield),N=4+n*2;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#7f1d1d';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.restore();
 for(let i=0;i<N;i++){const a=G.t*3+i*6.2832/N;csmCres(cx+Math.cos(a)*R,cy+Math.sin(a)*R,a+1.5708,.8,.95,8)}
}
function csmFxDraw(){
 if(!CSMFX.length)return;
 const now=G.t,dur=f=>({cut:.5,spin:1.2,wave:1,ghost:1,mist:1.5,flame:1.5,charge:1.6})[f.type]||1;
 CSMFX=CSMFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of CSMFX){const k=(now-f.t0)/dur(f);ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='cut'){ctx.lineCap='round';ctx.shadowColor='#ef4444';ctx.shadowBlur=8;
   for(const o of[-.7,.7]){const a=f.a+o,d=6+k*30;ctx.globalAlpha=(1-k);ctx.strokeStyle='#7f1d1d';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.moveTo(f.x-Math.cos(a)*18*(1-k*.3),f.y-Math.sin(a)*18*(1-k*.3));ctx.lineTo(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);ctx.stroke();ctx.strokeStyle='#fdba74';ctx.lineWidth=1.3;ctx.stroke()}
   for(let j=0;j<9;j++){const a=j*.7+f.a,d=k*38,r=2.6*(1-k*.5);ctx.globalAlpha=(1-k);ctx.fillStyle=j%2?'#b91c1c':'#ef4444';ctx.beginPath();ctx.arc(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+k*k*16,r,0,7);ctx.fill()}}
  else if(f.type==='spin'){const R=Math.max(ww,hh)*(.65+k*.5),e=1-k;
   for(let i=0;i<6;i++){const a=now*8+i*1.047;csmCres(cx+Math.cos(a)*R,cy+Math.sin(a)*R*.85,a+1.5708,1.1,e,10)}
   ctx.globalAlpha=.5*e;ctx.strokeStyle='#b91c1c';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,R,R*.85,0,now*5,now*5+4.2);ctx.stroke()}
  else if(f.type==='wave'){const x=px+f.f*(30+k*430),al=1-k*k;csmCres(x,cy,f.f>0?0:Math.PI,2.8+k*1.2,al,16);
   for(let j=1;j<=7;j++){ctx.globalAlpha=al*.5*(1-j/8);ctx.fillStyle=j%2?'#7f1d1d':'#ef4444';ctx.beginPath();ctx.ellipse(x-f.f*j*14,cy+Math.sin(j*2+now*9)*5,10-j,26-j*2.5,0,0,7);ctx.fill()}
   ctx.fillStyle='#b91c1c';for(let j=0;j<8;j++){const gx=x-f.f*(10+j*24),gy=py-Math.abs(Math.sin(j*2.1+now*7))*26;ctx.globalAlpha=al*.8;ctx.beginPath();ctx.arc(gx,gy,2.5,0,7);ctx.fill()}}
  else if(f.type==='ghost'){for(let i=1;i<=5;i++){const x=f.x-f.f*i*(14+k*22),al=(1-k)*(.55-i*.08);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#7f1d1d':'#450a0a';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.42,hh*.46,0,0,7);ctx.fill()}
   ctx.lineCap='round';ctx.strokeStyle='#ef4444';ctx.shadowColor='#ef4444';ctx.shadowBlur=6;for(let i=0;i<3;i++){ctx.globalAlpha=(1-k)*.8;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(f.x-f.f*10,py-hh*(.3+i*.2));ctx.lineTo(f.x-f.f*(60+k*60+i*10),py-hh*(.3+i*.2)+(i-1)*4);ctx.stroke()}}
  else if(f.type==='mist'){const e=k<.2?k/.2:k>.8?(1-k)/.2:1;ctx.globalAlpha=.2*e;ctx.fillStyle='#7f1d1d';ctx.fillRect(0,0,W,H);
   ctx.fillStyle='#1c0a0a';ctx.strokeStyle='#ef4444';ctx.lineWidth=1.5;ctx.globalAlpha=.85*e;
   for(let i=0;i<9;i++){const x=W*(i+.5)/9,h=(50+60*fxH(i*3.1))*e;ctx.beginPath();ctx.moveTo(x-14,H);ctx.lineTo(x,H-h);ctx.lineTo(x+14,H);ctx.closePath();ctx.fill();ctx.stroke()}
   ctx.fillStyle='#b91c1c';for(let i=0;i<20;i++){const t=(now*.6+i*.05)%1;ctx.globalAlpha=.6*e*(1-t);ctx.fillRect((i*83+now*30)%W,t*H,3,7)}}
  else if(f.type==='flame'||f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),big=f.type==='charge'?1.35:1;ctx.shadowColor='#ef4444';ctx.shadowBlur=8;
   for(let i=0;i<13;i++){const t=(k*1.4+i/13)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.78*big,y=py-t*hh*1.5*big,r=(7-t*5)*big;ctx.globalAlpha=(1-t)*e*.9;ctx.fillStyle=i%3===0?'#450a0a':i%3===1?'#b91c1c':'#f97316';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.2,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   if(f.type==='charge'){ctx.fillStyle='#b91c1c';for(let i=0;i<14;i++){const t=(k*1.3+i/14)%1,a=i*.9;ctx.globalAlpha=(1-t)*e;ctx.beginPath();ctx.arc(cx+Math.cos(a)*(20+t*70),cy+Math.sin(a)*(20+t*50)+t*t*30,2.8*(1-t*.5),0,7);ctx.fill()}
    for(let i=0;i<8;i++){const a=i*.785+now*5;csmCres(cx+Math.cos(a)*(Math.max(ww,hh)*.9),cy+Math.sin(a)*(Math.max(ww,hh)*.8),a+1.5708,.9,.9*e,8)}
    ctx.globalAlpha=.6*e;ctx.strokeStyle='#ef4444';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*.9),8+k*6,0,0,7);ctx.stroke()}}
  ctx.restore()}
}
function fxQuyCa(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(220,38,38,.2)');g.addColorStop(1,'rgba(220,38,38,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 for(let i=0;i<5;i++){const t=(G.t*.7+i/5)%1,x=cx+Math.sin(i*2.9+G.t)*Wd*.6,y=cy-H*.3+t*H*.9;ctx.globalAlpha=Math.sin(t*3.14)*.85;ctx.fillStyle=i%2?'#991b1b':'#ef4444';ctx.beginPath();ctx.ellipse(x,y,1.6,2.8,0,0,7);ctx.fill()}
 if(mv)for(let i=0;i<5;i++){const t=(G.t*1.8+i/5)%1;ctx.globalAlpha=(1-t)*.75;ctx.fillStyle='#7f1d1d';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*40),gy-3-t*6,2.5+t*3,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ NGỘ KHÔNG VÔ TƯỚNG – hiệu ứng chiến đấu: KIM CÔ BỔNG & PHẬT QUANG ============
   Đòn đánh boss = mũi giáo kim quang bắn từ Kim Cô Bổng (vệt lửa vàng–trắng, sao 4 cánh), trúng thì nổ vòng hào quang + liềm sáng + tia gậy.
   Khiên = vầng hào quang vàng + gậy xoay hộ thân + cánh sen; kỹ năng = sen nở + vòng hào quang trên đầu;
   Bộc Phá = Kim Cô Bổng đập đất: hai liềm sáng khổng lồ + lửa vàng trồi dưới đất; Lướt = Cân Đẩu Vân (mây vàng) + ảo ảnh mờ;
   Ngưng Đọng = tọa thiền: đài sen + sóng hào quang lan rộng + cột sáng; Tiểu Cường/Hồi/Thanh tẩy = cánh sen rơi + đốm sáng bay lên;
   Nhận lõi/cường hóa = gậy xoay vòng + hào quang bùng nở + tia phật quang. */
let WKFX=[];
function isWk(){return SHOP.equip==='ngokhong'&&!G.contrast}
function wkAdd(type,extra){if(!isWk())return;WKFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(WKFX.length>16)WKFX.shift()}
function wkSkill(id){
 if(id==='stop')wkAdd('zen');
 else if(id==='blast'){wkAdd('wave',{f:1});wkAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')wkAdd('cloud',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')wkAdd('bloom');
 else wkAdd('armor');
}
function wkStar(x,y,r,al,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.globalAlpha=al;ctx.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.26:r,a=i*.7854;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fill();ctx.restore()}
function wkStaff(x,y,a,len,w,al){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=al;ctx.lineCap='butt';ctx.shadowColor='#fde047';ctx.shadowBlur=8;
 ctx.strokeStyle='#e5e7eb';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-len/2,0);ctx.lineTo(len/2,0);ctx.stroke();
 ctx.strokeStyle='#f59e0b';ctx.lineWidth=w+1.6;for(const sd of[-1,1]){ctx.beginPath();ctx.moveTo(sd*len/2,0);ctx.lineTo(sd*(len/2-len*.2),0);ctx.stroke()}
 ctx.restore();
}
function wkPetal(x,y,rot,h,w,col,al){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=al;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-w,0);ctx.quadraticCurveTo(-w*.9,-h*.6,0,-h);ctx.quadraticCurveTo(w*.9,-h*.6,w,0);ctx.closePath();ctx.fill();ctx.restore()}
function wkCres(x,y,a,sc,al,n){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round';ctx.shadowColor='#f59e0b';ctx.shadowBlur=10;
 for(let i=0;i<(n||3);i++){const r=(7+i*7)*sc,sp=.95-i*.12;ctx.globalAlpha=al*(1-i*.18);ctx.strokeStyle=i?'#facc15':'#fffbeb';ctx.lineWidth=(3.4-i*.7)*sc;ctx.beginPath();ctx.arc(-r*.5,0,r,-sp,sp);ctx.stroke()}
 ctx.restore();
}
function wkShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);
 const g=ctx.createLinearGradient(-46*sc,0,6*sc,0);g.addColorStop(0,'rgba(245,158,11,0)');g.addColorStop(.6,'rgba(250,204,21,.65)');g.addColorStop(1,'rgba(255,251,235,.95)');
 ctx.fillStyle=g;ctx.shadowColor=s.poi?'#22c55e':'#f59e0b';ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(-46*sc,0);ctx.lineTo(-4*sc,-5.5*sc);ctx.lineTo(13*sc,0);ctx.lineTo(-4*sc,5.5*sc);ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-2*sc,0,10*sc,2.1*sc,0,0,7);ctx.fill();
 ctx.restore();
 ctx.save();ctx.fillStyle=s.poi?'#bbf7d0':'#fef3c7';ctx.shadowColor='#f59e0b';ctx.shadowBlur=10;wkStar(s.x+ux*5*sc,s.y+uy*5*sc,6.5*sc,1,G.t*6);
 for(let j=1;j<=4;j++){ctx.fillStyle='#fde047';wkStar(s.x-ux*j*13+Math.sin(G.t*25+j)*3,s.y-uy*j*13+Math.cos(G.t*25+j*2)*3,(3.6-j*.6)*sc,.8-j*.16,G.t*4+j)}
 ctx.restore();
}
function wkShotBurst(s){
 if(!isWk()||s.sw||s.bomb)return;
 for(const c of['#fef3c7','#facc15','#f59e0b','#ffffff'])burstParts(s.x,s.y,c,3);
 wkAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function wkShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.74,n=Math.min(3,P.shield),t=G.t;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 ctx.shadowColor='#f59e0b';ctx.shadowBlur=10;ctx.strokeStyle='#fde047';ctx.lineWidth=2.4;ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
 ctx.globalAlpha=.45;ctx.strokeStyle='#fffbeb';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,R*.86,0,7);ctx.stroke();
 for(let i=0;i<n;i++)wkStaff(cx,cy,t*(3+i*.7)+i*1.05,R*2.15,3.4,.9);
 for(let i=0;i<8;i++){const a=i*.7854+t*.5;wkPetal(cx+Math.cos(a)*R,cy+Math.sin(a)*R,a+1.5708,8+3*Math.sin(t*6+i),3.6,i%2?'#fde047':'#fffbeb',.8)}
 ctx.restore();
}
function wkFxDraw(){
 if(!WKFX.length)return;
 const now=G.t,dur=f=>({hit:.5,armor:1.2,wave:1,cloud:1,zen:1.7,bloom:1.5,charge:1.6})[f.type]||1;
 WKFX=WKFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of WKFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1,e=1-k;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;ctx.shadowColor='#f59e0b';ctx.shadowBlur=10;ctx.lineCap='round';
  if(f.type==='hit'){
   ctx.globalAlpha=e;ctx.strokeStyle='#fffbeb';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*32,0,7);ctx.stroke();
   ctx.strokeStyle='#facc15';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*20,0,7);ctx.stroke();
   wkCres(f.x,f.y,f.a+Math.PI,1.6+k,e*.9,2);
   for(let j=0;j<8;j++){const a=j*.7854+f.a,d0=8+k*10,d1=d0+10+k*26;ctx.globalAlpha=e;ctx.strokeStyle=j%2?'#fde047':'#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x+Math.cos(a)*d0,f.y+Math.sin(a)*d0);ctx.lineTo(f.x+Math.cos(a)*d1,f.y+Math.sin(a)*d1);ctx.stroke()}
   ctx.fillStyle='#fef3c7';for(let j=0;j<4;j++){const a=j*1.57+f.a+.4,d=k*34;wkStar(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+k*10,3.5*e+1,e,k*6+j)}}
  else if(f.type==='armor'){
   const R=Math.max(ww,hh)*(.7+k*.35);
   for(let i=0;i<10;i++){const a=i*.6283+now*1.6,h=(12+8*fxH(sd+i))*e;wkPetal(cx+Math.cos(a)*R,cy+Math.sin(a)*R,a+1.5708,h,5,i%2?'#facc15':'#fffbeb',.9*e)}
   ctx.globalAlpha=.8*e;ctx.strokeStyle='#fde047';ctx.lineWidth=3*e+1;ctx.beginPath();ctx.ellipse(px,py-hh-8-k*14,ww*.55,4,0,0,7);ctx.stroke();    /* vòng hào quang bay lên trên đầu */
   ctx.strokeStyle='#fffbeb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke()}
  else if(f.type==='wave'){
   const x=px+f.f*(30+k*430),al=1-k*k,a=f.f>0?0:Math.PI;wkCres(x,cy,a,3.2+k*1.6,al,3);
   wkStaff(px+f.f*18,py-hh*.55+k*hh*.5,f.f*(-1.2+k*2.3),hh*2.1,4,Math.min(1,e*2));        /* Kim Cô Bổng đập xuống */
   for(let j=0;j<6;j++){const gx=px+f.f*(30+k*430*(.4+j*.13)),h=(12+10*fxH(j+sd))*al;ctx.globalAlpha=al*.85;ctx.fillStyle=j%2?'#facc15':'#fffbeb';ctx.beginPath();ctx.moveTo(gx-6,py);ctx.quadraticCurveTo(gx-2,py-h*.7,gx+(fxH(j+Math.floor(now*14))-.5)*6,py-h);ctx.quadraticCurveTo(gx+3,py-h*.4,gx+6,py);ctx.fill()}
   ctx.globalAlpha=.12*e;ctx.fillStyle='#fde047';ctx.fillRect(0,0,W,H)}
  else if(f.type==='cloud'){
   for(let i=1;i<=6;i++){const x=f.x-f.f*i*(12+k*18),al=(1-k)*(.55-i*.07);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#fef3c7':'#fde68a';ctx.beginPath();ctx.arc(x,py-3+Math.sin(i*2+now*8)*3,9+i*1.6,0,7);ctx.arc(x-f.f*8,py-9,7+i,0,7);ctx.fill()}
   ctx.fillStyle='#fbbf24';for(let i=0;i<7;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(14+i*9+k*40),py-hh*(.12+.12*(i%5)),10,2)}
   ctx.fillStyle='#fffbeb';for(let i=0;i<5;i++){wkStar(f.x-f.f*(10+i*16+k*30),py-hh*(.2+.15*(i%4)),3.4,(1-k)*.9,now*5+i)}}
  else if(f.type==='zen'){
   const r=320*k;ctx.globalAlpha=e*.9;ctx.strokeStyle='#fffbeb';ctx.lineWidth=7*e+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#facc15';ctx.lineWidth=3*e+1;ctx.beginPath();ctx.arc(cx,cy,r*.8,0,7);ctx.stroke();
   ctx.globalAlpha=e*.5;ctx.setLineDash([6,8]);ctx.strokeStyle='#fde047';ctx.beginPath();ctx.arc(cx,cy,r*.6,now,now+6.3);ctx.stroke();ctx.setLineDash([]);
   const bl=Math.min(1,k*3)*Math.min(1,(1-k)*3);for(let i=0;i<9;i++){const a=-3.1416+i*.3927;wkPetal(px+Math.cos(a)*ww*1.1,py+3+Math.sin(a)*8,a+1.5708+.0,16*bl,7,i%2?'#f59e0b':'#fbbf24',.9*bl)}   /* đài sen dưới chân */
   const g=ctx.createLinearGradient(0,py-hh*3,0,py);g.addColorStop(0,'rgba(253,224,71,0)');g.addColorStop(1,'rgba(253,224,71,.55)');ctx.globalAlpha=bl*.7;ctx.fillStyle=g;ctx.fillRect(px-ww*.7,py-hh*3,ww*1.4,hh*3);
   ctx.fillStyle='#fff';for(let i=0;i<8;i++){const t=(k*1.3+i/8)%1;wkStar(px+Math.sin(i*2.1)*ww*.8,py-t*hh*2.6,3.2,(1-t)*bl,now*4+i)}
   ctx.globalAlpha=.1*e;ctx.fillStyle='#fde047';ctx.fillRect(0,0,W,H)}
  else if(f.type==='bloom'){
   const a=Math.sin(Math.min(1,k)*Math.PI);
   for(let i=0;i<10;i++){const t=(k*1.4+i/10)%1,x=cx+Math.sin(i*2.4+now*2)*ww*.9,y=py-t*hh*1.5;ctx.globalAlpha=(1-t)*a;ctx.fillStyle=i%2?'#fde047':'#fff';wkStar(x,y,3.6-t*2,(1-t)*a,now*3+i)}
   for(let i=0;i<6;i++){const t=(k*.9+i/6)%1,x=cx+Math.sin(i*3.3)*ww*.9+Math.sin(now*3+i)*6,y=py-hh*1.4+t*hh*1.4;wkPetal(x,y,now*2+i,7,3.2,i%2?'#facc15':'#fef3c7',(1-Math.abs(t-.5)*2)*a)}
   ctx.globalAlpha=.45*a;ctx.strokeStyle='#fde047';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(px,py-hh-6-k*6,ww*.5,3.5,0,0,7);ctx.stroke()}
  else if(f.type==='charge'){
   const a=Math.sin(Math.min(1,k)*Math.PI),R=Math.max(ww,hh);
   wkStaff(cx,cy,now*8,R*2.3,4,a);wkStaff(cx,cy,now*8+1.5708,R*2.3,4,a*.7);
   ctx.globalAlpha=a;ctx.strokeStyle='#fffbeb';ctx.lineWidth=3*e+1;ctx.beginPath();ctx.arc(cx,cy-hh*.35,R*(.6+k*.9),0,7);ctx.stroke();
   for(let i=0;i<12;i++){const an=i*.5236+now*.8,r0=R*.55,r1=R*(1.05+.45*fxH(sd+i));ctx.globalAlpha=a*.8;ctx.strokeStyle=i%2?'#fde047':'#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);ctx.lineTo(cx+Math.cos(an)*r1,cy+Math.sin(an)*r1);ctx.stroke()}
   ctx.fillStyle='#fef3c7';for(let i=0;i<8;i++){const t=(k*1.2+i/8)%1;wkStar(px+(i-3.5)*ww*.3,py-Math.sin(t*3.14)*hh*1.1,3.4,(1-t)*a,now*5+i)}
   for(let i=0;i<8;i++)wkPetal(px+Math.cos(i*.785)*ww*(.9+k*.8),py+2+Math.sin(i*.785)*7,i*.785+1.57,12*a,5,i%2?'#f59e0b':'#fbbf24',.85*a)}
  ctx.restore()}
}
function fxNgoKhong(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(253,224,71,.22)');g.addColorStop(1,'rgba(253,224,71,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 ctx.fillStyle='#fef3c7';for(let i=0;i<5;i++){const t=(G.t*.6+i/5)%1,x=cx+Math.sin(i*2.9+G.t)*Wd*.65,y=cy+H*.35-t*H*.95;wkStar(x,y,2.8+Math.sin(G.t*6+i),Math.sin(t*3.14)*.9,G.t*2+i)}
 if(mv)for(let i=0;i<4;i++){const t=(G.t*1.7+i/4)%1;ctx.globalAlpha=(1-t)*.7;ctx.fillStyle=i%2?'#fef3c7':'#fde68a';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*38),gy-3-t*5,3+t*4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ ANYA – hiệu ứng chiến đấu: GẤU BÔNG · MÂY · ĐỌC TÂM ============
   Đòn đánh boss = ném gấu bông xoay tròn (vệt lửa hồng–vàng), trúng thì nổ sao, tim và bông gòn. Lúc bắn nhân vật vào tư thế ném.
   Khiên = đám mây xám bao quanh người (mỗi lớp khiên thêm một cụm mây); Giác Quan Thứ 6 = nhân vật đọc tâm (vòng cung cầu vồng) khi có đạn sắp tới,
   đường dự đoán đổi sang hồng; Nhận lõi/buff = ngọn lửa tím bùng lên + tư thế buff; Hồi/Thanh tẩy/Tiểu Cường = ăn đậu phộng, nốt nhạc và sao;
   Bộc Phá = hai cú đấm sóng lửa hồng–vàng kèm gấu bông; Lướt = bụi chạy; Ngưng Đọng = sóng đọc tâm cầu vồng; skill khác = tụ mây. */
let ANYFX=[],SKPOSE=null;
function isAny(){return SHOP.equip==='anya'&&!G.contrast}
function anyAdd(type,extra){if(!isAny())return;ANYFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(ANYFX.length>16)ANYFX.shift()}
function anyPose(f,dur,fps){if(isAny())SKPOSE={f,until:G.t+dur,fps:fps||6}}
function anySkill(id){
 if(id==='stop'){anyAdd('psy');anyPose([7,8],1.4,4)}
 else if(id==='blast'){anyAdd('wave',{f:1});anyAdd('wave',{f:-1});anyPose([10,11],.6,8)}
 else if(id==='dash'||id==='sprint'||id==='batdao')anyAdd('dust',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify'){anyAdd('nuts');anyPose([19,20],1.4,4)}
 else{anyAdd('armor');anyPose([18],1,1)}
}
function anyCard(b){
 if(!isAny())return;anyAdd('charge');
 if(b&&b.t==='Giác Quan Thứ 6')anyPose([7,8],1.8,4);else anyPose([14,15,16],1.8,5);
}
function anyCloud(x,y,r,al,seed){
 ctx.save();ctx.globalAlpha=al;
 const pts=[[-.9,.15,.62],[-.35,-.25,.78],[.3,-.2,.8],[.85,.12,.6],[0,.3,.7]];
 for(const pass of[0,1]){ctx.fillStyle=pass?'#e5e7eb':'#9ca3af';for(const p of pts){ctx.beginPath();ctx.arc(x+p[0]*r+Math.sin(seed+p[0]*5)*1.2,y+p[1]*r*.7+(pass?-r*.06:r*.05),p[2]*r*.55,0,7);ctx.fill()}}
 ctx.restore();
}
function anyBear(x,y,rot,sc,al){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);ctx.globalAlpha=al;
 ctx.fillStyle='#2f7f74';for(const sd of[-1,1]){ctx.beginPath();ctx.arc(sd*6.2,-8.5,3.3,0,7);ctx.fill();ctx.beginPath();ctx.arc(sd*9,3,2.8,0,7);ctx.fill();ctx.beginPath();ctx.arc(sd*4.5,10,3.2,0,7);ctx.fill()}
 ctx.fillStyle='#5ec4b3';ctx.beginPath();ctx.ellipse(0,5,6,6.4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,-3,7.4,0,7);ctx.fill();
 ctx.fillStyle='#f9a8d4';for(const sd of[-1,1]){ctx.beginPath();ctx.arc(sd*6.2,-8.5,1.6,0,7);ctx.fill();ctx.beginPath();ctx.arc(sd*4.2,-1,1.5,0,7);ctx.fill()}
 ctx.beginPath();ctx.ellipse(0,5,3,3.4,0,0,7);ctx.fill();
 ctx.fillStyle='#1f2937';ctx.beginPath();ctx.arc(-2.7,-4,.9,0,7);ctx.arc(2.7,-4,.9,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(0,-1.4,1.4,1,0,0,7);ctx.fill();
 ctx.restore();
}
function anyShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);
 const g=ctx.createLinearGradient(-58*sc,0,-6*sc,0);g.addColorStop(0,'rgba(244,114,182,0)');g.addColorStop(.55,'rgba(249,168,212,.7)');g.addColorStop(1,'rgba(253,224,71,.95)');
 ctx.fillStyle=g;ctx.shadowColor=s.poi?'#22c55e':'#f472b6';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(-58*sc,0);ctx.lineTo(-6*sc,-5*sc);ctx.lineTo(0,0);ctx.lineTo(-6*sc,5*sc);ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='#fff7ed';ctx.beginPath();ctx.ellipse(-12*sc,0,14*sc,1.6*sc,0,0,7);ctx.fill();ctx.restore();
 ctx.save();ctx.shadowColor=s.poi?'#22c55e':'#f472b6';ctx.shadowBlur=8;anyBear(s.x,s.y,G.t*9+s.x*.03,1.12*sc,1);ctx.restore();
 ctx.save();ctx.fillStyle='#fde68a';for(let j=1;j<=3;j++)wkStar(s.x-ux*j*15+Math.sin(G.t*22+j)*3,s.y-uy*j*15+Math.cos(G.t*22+j*2)*3,(3.4-j*.6)*sc,.85-j*.2,G.t*4+j);ctx.restore();
}
function anyShotBurst(s){
 if(!isAny()||s.sw||s.bomb)return;
 for(const c of['#f9a8d4','#fde68a','#ffffff','#5ec4b3'])burstParts(s.x,s.y,c,3);
 anyAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function anyShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield),N=5+n*2,t=G.t;
 ctx.save();ctx.globalAlpha=.1;ctx.fillStyle='#e5e7eb';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.restore();
 for(let i=0;i<N;i++){const a=i*6.2832/N+t*.5;anyCloud(cx+Math.cos(a)*R,cy+Math.sin(a)*R*.95+Math.sin(t*3+i)*1.5,11+2*Math.sin(t*2+i),.92,i)}
 ctx.save();ctx.fillStyle='#fef3c7';for(let i=0;i<4;i++)wkStar(cx+Math.cos(t*1.3+i*1.6)*R*.8,cy+Math.sin(t*1.3+i*1.6)*R*.8,2.6,.5+.5*Math.sin(t*5+i),t*3+i);ctx.restore();
}
function anyFxDraw(){
 if(!ANYFX.length)return;
 const now=G.t,dur=f=>({hit:.5,armor:1.2,wave:1,dust:.9,psy:1.7,nuts:1.5,charge:1.6})[f.type]||1;
 ANYFX=ANYFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of ANYFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1,e=1-k;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;ctx.lineCap='round';
  if(f.type==='hit'){
   ctx.shadowColor='#f472b6';ctx.shadowBlur=10;ctx.globalAlpha=e;ctx.strokeStyle='#fff7ed';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*30,0,7);ctx.stroke();ctx.strokeStyle='#f9a8d4';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*18,0,7);ctx.stroke();
   ctx.fillStyle='#fde68a';for(let j=0;j<5;j++){const a=j*1.256+f.a,d=k*36;wkStar(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+k*8,4*e+1,e,k*6+j)}
   for(let j=0;j<3;j++){const a=j*2.1+f.a+.7,d=k*30,x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d-k*16;ctx.globalAlpha=e;ctx.fillStyle='#fb7185';ctx.beginPath();ctx.arc(x-1.8,y,2.2,0,7);ctx.arc(x+1.8,y,2.2,0,7);ctx.moveTo(x-4,y+.6);ctx.lineTo(x,y+5);ctx.lineTo(x+4,y+.6);ctx.fill()}
   ctx.fillStyle='#fff';for(let j=0;j<5;j++){const a=j*1.26+2,d=6+k*26;ctx.globalAlpha=e*.8;ctx.beginPath();ctx.arc(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,2.6*e+.6,0,7);ctx.fill()}}
  else if(f.type==='armor'){
   for(let i=0;i<7;i++){const a=i*.8976+now*1.4,R=Math.max(ww,hh)*(.55+k*.5);anyCloud(cx+Math.cos(a)*R,cy+Math.sin(a)*R*.9,12+4*e,.95*e,i)}
   ctx.fillStyle='#fef3c7';for(let i=0;i<5;i++)wkStar(cx+Math.cos(i*1.26+now*2)*ww*1.1,cy+Math.sin(i*1.26+now*2)*hh*.7,3,e,now*3+i)}
  else if(f.type==='wave'){
   const x=px+f.f*(30+k*430),al=1-k*k,a=f.f>0?0:Math.PI;
   ctx.shadowColor='#f472b6';ctx.shadowBlur=10;for(let i=0;i<3;i++){const r=(22+i*14)*(2.6+k*1.5),sp=.95-i*.12;ctx.globalAlpha=al*(1-i*.18);ctx.strokeStyle=['#fff7ed','#fde047','#f472b6'][i];ctx.lineWidth=(10-i*2.5);ctx.beginPath();ctx.arc(x-f.f*r*.5,cy,r,a-sp,a+sp);ctx.stroke()}
   for(let j=0;j<4;j++){const bx=px+f.f*(40+k*400*(.35+j*.18)),by=cy-hh*.5+Math.sin(k*8+j*2)*hh*.5;anyBear(bx,by,now*10+j,1.4,al)}
   ctx.globalAlpha=.1*e;ctx.fillStyle='#f9a8d4';ctx.fillRect(0,0,W,H)}
  else if(f.type==='dust'){
   for(let i=1;i<=6;i++){const x=f.x-f.f*i*(11+k*16),al=(1-k)*(.6-i*.08);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#d1d5db':'#9ca3af';ctx.beginPath();ctx.arc(x,py-4+Math.sin(i*2+now*9)*2,5+i*1.5,0,7);ctx.fill()}
   ctx.fillStyle='#f9a8d4';for(let i=0;i<6;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(14+i*9+k*38),py-hh*(.1+.13*(i%5)),9,2)}}
  else if(f.type==='psy'){
   const cols=['#f9a8d4','#fde68a','#a5f3fc'];ctx.shadowColor='#f472b6';ctx.shadowBlur=12;
   for(let i=0;i<3;i++){const r=Math.max(0,300*k-i*34);if(r<=0)continue;ctx.globalAlpha=e*.9;ctx.strokeStyle=cols[i];ctx.lineWidth=7*e+1;ctx.beginPath();ctx.arc(cx,cy-hh*.2,r,3.1416,6.2832);ctx.stroke()}
   ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.globalAlpha=e*.8;ctx.beginPath();for(let i=0;i<=40;i++){const x=cx-170+i*8.5,y=cy-hh*.2-Math.abs(Math.sin(i*.5+now*8))*(18+k*30)*(i%2?1:-.6);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
   ctx.fillStyle='#fef3c7';for(let i=0;i<8;i++){const t=(k*1.2+i/8)%1;wkStar(cx+Math.sin(i*2.3)*ww*1.4,cy-t*hh*1.6,3.2,(1-t)*e,now*4+i)}
   ctx.globalAlpha=.1*e;ctx.fillStyle='#f9a8d4';ctx.fillRect(0,0,W,H)}
  else if(f.type==='nuts'){
   const a=Math.sin(Math.min(1,k)*Math.PI);
   for(let i=0;i<5;i++){const t=(k*1.2+i/5)%1,x=cx+Math.sin(i*2.7)*ww*.9,y=py-t*hh*1.5;ctx.globalAlpha=(1-t)*a;ctx.fillStyle=['#fb923c','#fbbf24','#f472b6','#a5f3fc','#86efac'][i];ctx.font='bold '+(13+i%2*3)+'px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText(i%2?'♪':'♫',x,y)}
   ctx.fillStyle='#fde047';for(let i=0;i<5;i++){const t=(k*1.1+i/5)%1;wkStar(cx+Math.cos(i*1.8)*ww*1.1,py-t*hh*1.3,4,(1-t)*a,now*3+i)}
   ctx.fillStyle='#b45309';for(let i=0;i<4;i++){const t=(k*.9+i/4)%1;ctx.globalAlpha=(1-t)*a;ctx.beginPath();ctx.ellipse(cx+Math.sin(i*3.1+now*2)*ww*.8,py-hh*.2-t*hh*1.2,3.2,2.3,i,0,7);ctx.fill()}}
  else if(f.type==='charge'){
   const a=Math.sin(Math.min(1,k)*Math.PI),R=Math.max(ww,hh);ctx.shadowColor='#a855f7';ctx.shadowBlur=14;
   for(let i=0;i<16;i++){const t=(k*1.5+i/16)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.85,y=py-t*hh*1.4,r=(8-t*5.5);ctx.globalAlpha=(1-t)*a*.95;ctx.fillStyle=i%3===0?'#f5d0fe':i%3===1?'#a855f7':'#7e22ce';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.4,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3.2);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   ctx.globalAlpha=a*.7;ctx.strokeStyle='#e879f9';ctx.lineWidth=3*e+1;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*1.2),8+k*6,0,0,7);ctx.stroke();
   ctx.fillStyle='#f5d0fe';for(let i=0;i<8;i++){const t=(k*1.2+i/8)%1;wkStar(px+(i-3.5)*ww*.3,py-Math.sin(t*3.14)*hh*1.1,3.4,(1-t)*a,now*5+i)}}
  ctx.restore()}
}
function fxAnya(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(249,168,212,.2)');g.addColorStop(1,'rgba(249,168,212,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 ctx.fillStyle='#fda4af';for(let i=0;i<3;i++){const t=(G.t*.5+i/3)%1,x=cx+Math.sin(i*2.9+G.t)*Wd*.7,y=cy+H*.3-t*H*.9;ctx.globalAlpha=Math.sin(t*3.14)*.85;ctx.beginPath();ctx.arc(x-1.6,y,2,0,7);ctx.arc(x+1.6,y,2,0,7);ctx.moveTo(x-3.6,y+.6);ctx.lineTo(x,y+4.6);ctx.lineTo(x+3.6,y+.6);ctx.fill()}
 ctx.fillStyle='#fef3c7';for(let i=0;i<3;i++){const t=(G.t*.7+i/3+.2)%1;wkStar(cx+Math.sin(i*4.1+G.t*.8)*Wd*.6,cy-H*.35+t*H*.7,2.4,Math.sin(t*3.14)*.8,G.t*2+i)}
 if(mv)for(let i=0;i<4;i++){const t=(G.t*1.7+i/4)%1;ctx.globalAlpha=(1-t)*.6;ctx.fillStyle='#d1d5db';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*34),gy-3-t*5,2.4+t*3.4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ HANAKO – hiệu ứng chiến đấu: HITODAMA · NGỌN LỬA MA · PHONG ẤN ============
   Đòn đánh boss = ngọn lửa ma xanh ngọc (lõi trắng vàng, đuôi lửa, tia lửa), trúng thì nổ lửa xanh và hồn lửa nhỏ. Lúc bắn: tư thế phóng lửa.
   Tàng Hình = hóa thành bóng ma xám mờ (khung bóng ma), bụi khói và cánh hoa nâu xoáy quanh; Khiên = vòng hồn lửa (hitodama) quay quanh người;
   Bộc Phá = hai nhát chém đỏ thẫm; Ngưng Đọng = trận ấn 封 cam dưới chân, chữ 封 bay lên; Lướt = khói xanh nhạt + vệt áo choàng;
   Hồi/Thanh tẩy/Tiểu Cường = đốm sáng vàng + hồn lửa bay lên; skill khác = xoáy gió xanh lá quanh người;
   Nhận lõi/cường hóa = trận ấn cam bùng cháy + hồn lửa cam + tư thế reo hò. */
let HANFX=[];
/* ===== Skin Tiến Sĩ Đá + Ngạo Vương: chỉ đổi hình đạn ===== */
function isSen(){return SHOP.equip==='tiensida'&&!G.contrast}
function isNgao(){return SHOP.equip==='ngaovuong'&&!G.contrast}
function senShotDraw(s){   /* bình hóa chất xanh lục: lõi đá xám + hào quang thuốc hồi sinh + bong bóng */
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,t=G.t,pc=s.poi?'#22c55e':'#34d399';
 for(let j=1;j<=5;j++){const u=(t*3+j*.37)%1;ctx.save();ctx.globalAlpha=.7*(1-j/6);ctx.strokeStyle='#a7f3d0';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s.x-ux*j*11+Math.sin(t*14+j*2)*3,s.y-uy*j*11+Math.cos(t*12+j)*3-u*3,(3.4-j*.4)*sc,0,7);ctx.stroke();ctx.restore()}
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(t*7);
 ctx.shadowColor=pc;ctx.shadowBlur=16;ctx.fillStyle='rgba(52,211,153,.35)';ctx.beginPath();ctx.arc(0,0,9.5*sc,0,7);ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='#78716c';ctx.beginPath();ctx.moveTo(-5.5*sc,-2*sc);ctx.lineTo(-2*sc,-5.5*sc);ctx.lineTo(3.5*sc,-5*sc);ctx.lineTo(6*sc,-.5*sc);ctx.lineTo(4*sc,4.5*sc);ctx.lineTo(-1.5*sc,5.8*sc);ctx.lineTo(-5.5*sc,3*sc);ctx.closePath();ctx.fill();
 ctx.fillStyle='#a8a29e';ctx.beginPath();ctx.moveTo(-2*sc,-5.5*sc);ctx.lineTo(3.5*sc,-5*sc);ctx.lineTo(1*sc,-1*sc);ctx.lineTo(-4*sc,-1.5*sc);ctx.closePath();ctx.fill();
 ctx.strokeStyle=pc;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-3*sc,1*sc);ctx.lineTo(0,-1*sc);ctx.lineTo(2*sc,2.5*sc);ctx.stroke();
 ctx.restore();
 ctx.save();ctx.fillStyle='#ecfdf5';ctx.shadowColor=pc;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(s.x+ux*3*sc,s.y+uy*3*sc,1.8*sc,0,7);ctx.fill();ctx.restore();
}
function senShotBurst(s){
 if(!isSen()||s.sw||s.bomb)return;
 for(const c of['#a8a29e','#78716c','#34d399','#a7f3d0'])burstParts(s.x,s.y,c,3);
}
function ngaoShotDraw(s){   /* sóng rìu lửa: lưỡi liềm vàng + đuôi lửa + tàn lửa */
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx),t=G.t;
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);
 const g=ctx.createLinearGradient(-50*sc,0,6*sc,0);g.addColorStop(0,'rgba(220,38,38,0)');g.addColorStop(.45,'rgba(249,115,22,.7)');g.addColorStop(1,'rgba(253,224,71,.95)');
 ctx.fillStyle=g;ctx.shadowColor=s.poi?'#22c55e':'#f97316';ctx.shadowBlur=16;
 ctx.beginPath();ctx.moveTo(-50*sc,0);ctx.quadraticCurveTo(-24*sc,-7*sc+Math.sin(t*30)*2,-2*sc,-8*sc);ctx.lineTo(10*sc,0);ctx.lineTo(-2*sc,8*sc);ctx.quadraticCurveTo(-24*sc,7*sc+Math.cos(t*28)*2,-50*sc,0);ctx.closePath();ctx.fill();
 ctx.shadowBlur=10;ctx.shadowColor='#facc15';ctx.strokeStyle=s.poi?'#bbf7d0':'#fef3c7';ctx.lineWidth=3*sc;ctx.lineCap='round';
 ctx.beginPath();ctx.arc(-5*sc,0,11*sc,-1.15,1.15);ctx.stroke();
 ctx.strokeStyle='#f59e0b';ctx.lineWidth=1.4*sc;ctx.beginPath();ctx.arc(-5*sc,0,14*sc,-.95,.95);ctx.stroke();
 ctx.restore();
 ctx.save();for(let j=1;j<=4;j++){const w=Math.sin(t*20+j*2.3);ctx.globalAlpha=.85-j*.18;ctx.fillStyle=j%2?'#fde047':'#fb923c';ctx.beginPath();ctx.arc(s.x-ux*j*13+w*3,s.y-uy*j*13+Math.cos(t*18+j)*3,(3.2-j*.5)*sc,0,7);ctx.fill()}ctx.restore();
}
function ngaoShotBurst(s){
 if(!isNgao()||s.sw||s.bomb)return;
 for(const c of['#7f1d1d','#f97316','#fde047','#fef3c7'])burstParts(s.x,s.y,c,3);
}
/* ===== Skin Titan: đạn tia sét hơi nước + hiệu ứng Bộc Phá ===== */
let TITFX=[];
function isTit(){return SHOP.equip==='titan'&&!G.contrast}
function titAdd(type,extra){if(!isTit())return;TITFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(TITFX.length>16)TITFX.shift()}
function titPose(f,dur,fps){if(isTit())SKPOSE={f,until:G.t+dur,fps:fps||6}}
function titSkill(id){
 if(id==='blast'){titAdd('wave',{f:1});titAdd('wave',{f:-1});titAdd('bolt');titPose([10,11],.6,8)}
}
function titBolt(x0,y0,x1,y1,seg,amp,col,w){
 ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);
 for(let i=1;i<seg;i++){const u=i/seg;ctx.lineTo(x0+(x1-x0)*u+(Math.random()-.5)*amp,y0+(y1-y0)*u+(Math.random()-.5)*amp)}
 ctx.lineTo(x1,y1);ctx.stroke();
}
function titShotDraw(s){   /* cầu năng lượng Titan: lõi cam-vàng, tia sét đỏ xoay quanh, đuôi hơi nước */
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,t=G.t,core=s.poi?'#86efac':'#fde047',edge=s.poi?'#22c55e':'#ef4444';
 ctx.save();
 for(let j=1;j<=5;j++){ctx.globalAlpha=.5*(1-j/6);ctx.fillStyle=j%2?'#e5e7eb':'#d6d3d1';ctx.beginPath();ctx.arc(s.x-ux*j*12+Math.sin(t*11+j*2)*4,s.y-uy*j*12+Math.cos(t*9+j)*4-j*1.2,(3+j*1.6)*sc,0,7);ctx.fill()}
 ctx.restore();
 ctx.save();ctx.translate(s.x,s.y);ctx.lineCap='round';
 ctx.shadowColor=edge;ctx.shadowBlur=16;
 const g=ctx.createRadialGradient(0,0,1,0,0,11*sc);g.addColorStop(0,'#ffffff');g.addColorStop(.35,core);g.addColorStop(1,'rgba(239,68,68,.15)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,11*sc,0,7);ctx.fill();
 ctx.shadowBlur=6;
 for(let i=0;i<3;i++){const a=t*9+i*2.094,r=13*sc;titBolt(Math.cos(a)*5*sc,Math.sin(a)*5*sc,Math.cos(a+.5)*r,Math.sin(a+.5)*r,4,5*sc,i%2?'#fde047':edge,1.6)}
 ctx.restore();
}
function titShotBurst(s){
 if(!isTit()||s.sw||s.bomb)return;
 for(const c of['#e5e7eb','#ef4444','#fde047','#7f1d1d'])burstParts(s.x,s.y,c,3);
}
function titFxDraw(){
 if(!TITFX.length)return;
 const now=G.t,dur=f=>({wave:1,bolt:.5})[f.type]||1;
 TITFX=TITFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of TITFX){const k=(now-f.t0)/dur(f),px=P.x,py=P.y,hh=ph(),gy=py;ctx.save();ctx.lineCap='round';
  if(f.type==='wave'){
   const x=px+f.f*(30+k*430),al=1-k*k,h=hh*(.55+.5*Math.sin(k*3.14)),dir=f.f;
   ctx.globalAlpha=al;ctx.shadowColor='#f97316';ctx.shadowBlur=16;
   const g=ctx.createLinearGradient(x-dir*90,0,x+dir*20,0);g.addColorStop(0,'rgba(127,29,29,0)');g.addColorStop(.5,'rgba(249,115,22,.75)');g.addColorStop(1,'rgba(253,224,71,.95)');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x+dir*22,gy-h*.5);ctx.quadraticCurveTo(x-dir*10,gy-h*1.02,x-dir*90,gy-h*.5);ctx.quadraticCurveTo(x-dir*10,gy-h*.1,x+dir*22,gy-h*.5);ctx.fill();
   ctx.shadowBlur=0;
   for(let i=0;i<7;i++){const u=(k*1.6+i*.15)%1;ctx.globalAlpha=al*(1-u)*.8;ctx.fillStyle=i%2?'#e5e7eb':'#a8a29e';ctx.beginPath();ctx.arc(x-dir*(u*110)+Math.sin(i*3)*6,gy-4-u*h*.8,4+u*9,0,7);ctx.fill()}
   ctx.globalAlpha=al;titBolt(x-dir*60,gy-h*.9,x+dir*10,gy-h*.5,5,12,'#fde047',2);
   ctx.globalAlpha=al*.8;ctx.strokeStyle='#7f1d1d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,gy-1);ctx.lineTo(x-dir*50,gy-3);ctx.stroke();
  }else if(f.type==='bolt'){
   const e=1-k;ctx.shadowColor='#fde047';ctx.shadowBlur=14;ctx.globalAlpha=e;
   for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.5;titBolt(px,py-hh*.55,px+Math.cos(a)*(60+k*60),py-hh*.55+Math.sin(a)*(60+k*60),5,14,i%2?'#fde047':'#fb923c',2.2)}
   ctx.lineWidth=3*e+1;ctx.strokeStyle='rgba(239,68,68,'+e+')';ctx.beginPath();ctx.ellipse(px,gy-3,20+k*150,6+k*14,0,0,7);ctx.stroke();
  }
  ctx.restore()}
}
/* ===== Skin Hoàng Đế Bóng Tối (đạn hư không + sóng chém bóng) & Byakuya (đạn cánh hoa + bão hoa anh đào) ===== */
let EMPFX=[],BYAFX=[];
function isEmp(){return SHOP.equip==='hoangde'&&!G.contrast}
function isBya(){return SHOP.equip==='byakuya'&&!G.contrast}
function empAdd(type,extra){if(!isEmp())return;EMPFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(EMPFX.length>16)EMPFX.shift()}
function byaAdd(type,extra){if(!isBya())return;BYAFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(BYAFX.length>16)BYAFX.shift()}
function empSkill(id){if(id==='blast'){empAdd('wave',{f:1});empAdd('wave',{f:-1});empAdd('burst');SKPOSE={f:[19,20],until:G.t+.6,fps:8}}}
function byaSkill(id){if(id==='blast'){byaAdd('wave',{f:1});byaAdd('wave',{f:-1});byaAdd('ring');SKPOSE={f:[17,18],until:G.t+.6,fps:8}}}
function byaPetal(x,y,r,a,col){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.9,-r*.2,0,r);ctx.quadraticCurveTo(-r*.9,-r*.2,0,-r);ctx.fill();ctx.restore()}
function empShotDraw(s){   /* quả cầu hư không: lõi đen, viền tím điện, lưỡi liềm bóng kéo đuôi */
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx),t=G.t,pc=s.poi?'#22c55e':'#a855f7';
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);
 const g=ctx.createLinearGradient(-44*sc,0,0,0);g.addColorStop(0,'rgba(88,28,135,0)');g.addColorStop(.6,'rgba(126,34,206,.6)');g.addColorStop(1,'rgba(192,132,252,.85)');
 ctx.fillStyle=g;ctx.shadowColor=pc;ctx.shadowBlur=14;
 ctx.beginPath();ctx.moveTo(-44*sc,0);ctx.quadraticCurveTo(-18*sc,-12*sc,2*sc,-11*sc);ctx.quadraticCurveTo(-8*sc,0,2*sc,11*sc);ctx.quadraticCurveTo(-18*sc,12*sc,-44*sc,0);ctx.fill();
 ctx.restore();
 ctx.save();ctx.translate(s.x,s.y);ctx.shadowColor=pc;ctx.shadowBlur=16;
 ctx.fillStyle='#0b0614';ctx.beginPath();ctx.arc(0,0,8*sc,0,7);ctx.fill();
 ctx.shadowBlur=6;ctx.lineCap='round';ctx.strokeStyle='#d8b4fe';ctx.lineWidth=1.6;
 for(let i=0;i<3;i++){const b=t*8+i*2.094;ctx.beginPath();ctx.arc(0,0,9.5*sc,b,b+1.1);ctx.stroke()}
 ctx.restore();
 ctx.save();for(let j=1;j<=4;j++){ctx.globalAlpha=.6-j*.12;ctx.fillStyle=j%2?'#7e22ce':'#1e1b4b';ctx.beginPath();ctx.arc(s.x-ux*j*12+Math.sin(t*16+j)*3,s.y-uy*j*12+Math.cos(t*14+j*2)*3,(4-j*.6)*sc,0,7);ctx.fill()}ctx.restore();
}
function empShotBurst(s){if(!isEmp()||s.sw||s.bomb)return;for(const c of['#0b0614','#7e22ce','#c084fc','#e9d5ff'])burstParts(s.x,s.y,c,3)}
function byaShotDraw(s){   /* Senbonzakura: dải cánh hoa anh đào quanh lưỡi sáng */
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx),t=G.t,pk=s.poi?'#86efac':'#f9a8d4';
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);
 const g=ctx.createLinearGradient(-40*sc,0,10*sc,0);g.addColorStop(0,'rgba(244,114,182,0)');g.addColorStop(.7,'rgba(249,168,212,.55)');g.addColorStop(1,'rgba(255,255,255,.95)');
 ctx.fillStyle=g;ctx.shadowColor=s.poi?'#22c55e':'#f472b6';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(-40*sc,0);ctx.lineTo(-2*sc,-3.2*sc);ctx.lineTo(12*sc,0);ctx.lineTo(-2*sc,3.2*sc);ctx.closePath();ctx.fill();
 ctx.restore();
 ctx.save();ctx.shadowColor='#f472b6';ctx.shadowBlur=6;
 for(let j=0;j<7;j++){const d=j*8+Math.sin(t*9+j)*2,off=Math.sin(t*10+j*1.7)*(5+j*.7);byaPetal(s.x-ux*d-uy*off,s.y-uy*d+ux*off,(4.6-j*.4)*sc,t*6+j,j%2?pk:'#fbcfe8')}
 byaPetal(s.x+ux*3*sc,s.y+uy*3*sc,5.5*sc,t*7,'#fdf2f8');
 ctx.restore();
}
function byaShotBurst(s){
 if(!isBya()||s.sw||s.bomb)return;
 for(const c of['#f9a8d4','#fbcfe8','#f472b6','#ffffff'])burstParts(s.x,s.y,c,3);
}
function empFxDraw(){
 if(!EMPFX.length)return;
 const now=G.t,dur=f=>({wave:1,burst:.8})[f.type]||1;
 EMPFX=EMPFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of EMPFX){const k=(now-f.t0)/dur(f),px=P.x,py=P.y,hh=ph(),gy=py,e=1-k;ctx.save();ctx.lineCap='round';
  if(f.type==='wave'){
   const d=f.f,x=px+d*(34+k*440),R=hh*(.7+.5*Math.sin(k*3.14));
   ctx.globalAlpha=e;ctx.shadowColor='#a855f7';ctx.shadowBlur=18;
   for(let i=0;i<3;i++){ctx.strokeStyle=['#1e1b4b','#7e22ce','#e9d5ff'][i];ctx.lineWidth=[16,8,2.5][i]*(.6+.4*e);ctx.beginPath();ctx.arc(x-d*R*.6,gy-hh*.5,R,d>0?-1.05:Math.PI-1.05,d>0?1.05:Math.PI+1.05);ctx.stroke()}
   ctx.shadowBlur=0;for(let i=0;i<6;i++){const u=(k*1.5+i*.17)%1;ctx.globalAlpha=e*(1-u)*.8;ctx.fillStyle=i%2?'#581c87':'#0b0614';ctx.beginPath();ctx.arc(x-d*u*90,gy-6-((i*37)%60),3+u*7,0,7);ctx.fill()}
  }else if(f.type==='burst'){
   ctx.globalAlpha=e*.9;ctx.shadowColor='#a855f7';ctx.shadowBlur=14;
   for(let i=0;i<9;i++){const a=i*.698+k*.6,r=20+k*120,x=px+Math.cos(a)*r,y=py-hh*.5+Math.sin(a)*r*.6;ctx.strokeStyle=i%2?'#c084fc':'#6b21a8';ctx.lineWidth=3*e+1;ctx.beginPath();ctx.moveTo(px+Math.cos(a)*r*.4,py-hh*.5+Math.sin(a)*r*.24);ctx.quadraticCurveTo(x+Math.sin(a)*14,y-Math.cos(a)*14,x,y);ctx.stroke()}
  }
  ctx.restore()}
}
function byaFxDraw(){
 if(!BYAFX.length)return;
 const now=G.t,dur=f=>({wave:1,ring:.9})[f.type]||1;
 BYAFX=BYAFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of BYAFX){const k=(now-f.t0)/dur(f),px=P.x,py=P.y,hh=ph(),gy=py,e=1-k;ctx.save();ctx.lineCap='round';
  if(f.type==='wave'){
   const d=f.f,x=px+d*(34+k*440),R=hh*(.7+.4*Math.sin(k*3.14));
   ctx.globalAlpha=e;ctx.shadowColor='#f472b6';ctx.shadowBlur=16;
   ctx.strokeStyle='rgba(244,114,182,.5)';ctx.lineWidth=14*(.5+.5*e);ctx.beginPath();ctx.arc(x-d*R*.6,gy-hh*.5,R,d>0?-1:Math.PI-1,d>0?1:Math.PI+1);ctx.stroke();
   ctx.strokeStyle='#fdf2f8';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(x-d*R*.6,gy-hh*.5,R,d>0?-1:Math.PI-1,d>0?1:Math.PI+1);ctx.stroke();
   ctx.shadowBlur=0;for(let i=0;i<16;i++){const u=(k*1.4+i*.071)%1,yy=gy-hh*.5+Math.sin(i*2.3)*hh*.5;ctx.globalAlpha=e*(1-u*.6);byaPetal(x-d*u*130+Math.sin(now*9+i)*6,yy+Math.cos(now*7+i)*6,4+(i%3),now*5+i,i%2?'#f9a8d4':'#fbcfe8')}
  }else if(f.type==='ring'){
   ctx.globalAlpha=e;ctx.strokeStyle='rgba(249,168,212,'+e+')';ctx.lineWidth=3*e+1;ctx.shadowColor='#f472b6';ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(px,gy-3,20+k*150,5+k*14,0,0,7);ctx.stroke();
   for(let i=0;i<10;i++){const a=i*.628+k*2,r=26+k*100;byaPetal(px+Math.cos(a)*r,py-hh*.5+Math.sin(a)*r*.55,4,a*2,'#fbcfe8')}
  }
  ctx.restore()}
}
/* ===== Skin Sesshomaru: đạn lưỡi độc lục quang (Dokkasou) + Bộc Phá sóng chém xanh lục ===== */
let SESFX=[];
function isSes(){return SHOP.equip==='sesshomaru'&&!G.contrast}
function sesAdd(type,extra){if(!isSes())return;SESFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(SESFX.length>16)SESFX.shift()}
function sesSkill(id){if(id==='blast'){sesAdd('wave',{f:1});sesAdd('wave',{f:-1});sesAdd('ring');SKPOSE={f:[17,18],until:G.t+.6,fps:8}}}
function sesShotDraw(s){   /* lưỡi liềm xanh lục - vàng chanh + giọt độc */
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx),t=G.t,gc=s.poi?'#22c55e':'#84cc16';
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);
 const g=ctx.createLinearGradient(-46*sc,0,8*sc,0);g.addColorStop(0,'rgba(34,197,94,0)');g.addColorStop(.6,'rgba(132,204,22,.6)');g.addColorStop(1,'rgba(254,249,195,.95)');
 ctx.fillStyle=g;ctx.shadowColor=gc;ctx.shadowBlur=16;
 ctx.beginPath();ctx.moveTo(-46*sc,0);ctx.quadraticCurveTo(-20*sc,-13*sc,6*sc,-12*sc);ctx.quadraticCurveTo(-5*sc,0,6*sc,12*sc);ctx.quadraticCurveTo(-20*sc,13*sc,-46*sc,0);ctx.fill();
 ctx.shadowBlur=8;ctx.strokeStyle='#fefce8';ctx.lineWidth=2.2*sc;ctx.lineCap='round';ctx.beginPath();ctx.arc(-6*sc,0,12*sc,-1.1,1.1);ctx.stroke();
 ctx.strokeStyle='#bef264';ctx.lineWidth=1.2*sc;ctx.beginPath();ctx.arc(-6*sc,0,16*sc,-.9,.9);ctx.stroke();
 ctx.restore();
 ctx.save();for(let j=1;j<=4;j++){ctx.globalAlpha=.8-j*.17;ctx.fillStyle=j%2?'#a3e635':'#4ade80';ctx.beginPath();ctx.ellipse(s.x-ux*j*14+Math.sin(t*14+j)*3,s.y-uy*j*14+Math.cos(t*12+j*2)*3+j*1.5,(2.6-j*.4)*sc,(3.8-j*.5)*sc,0,0,7);ctx.fill()}ctx.restore();
}
function sesShotBurst(s){if(!isSes()||s.sw||s.bomb)return;for(const c of['#65a30d','#a3e635','#fef9c3','#4ade80'])burstParts(s.x,s.y,c,3)}
function sesFxDraw(){
 if(!SESFX.length)return;
 const now=G.t,dur=f=>({wave:1,ring:.9})[f.type]||1;
 SESFX=SESFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of SESFX){const k=(now-f.t0)/dur(f),px=P.x,py=P.y,hh=ph(),gy=py,e=1-k;ctx.save();ctx.lineCap='round';
  if(f.type==='wave'){
   const d=f.f,x=px+d*(34+k*450),R=hh*(.75+.5*Math.sin(k*3.14)),a0=d>0?-1.1:Math.PI-1.1,a1=d>0?1.1:Math.PI+1.1;
   ctx.globalAlpha=e;ctx.shadowColor='#84cc16';ctx.shadowBlur=18;
   for(let i=0;i<3;i++){ctx.strokeStyle=['rgba(34,197,94,.6)','#a3e635','#fefce8'][i];ctx.lineWidth=[16,8,2.6][i]*(.6+.4*e);ctx.beginPath();ctx.arc(x-d*R*.6-d*i*8,gy-hh*.5,R+i*6,a0,a1);ctx.stroke()}
   ctx.shadowBlur=0;for(let i=0;i<7;i++){const u=(k*1.5+i*.15)%1;ctx.globalAlpha=e*(1-u);ctx.fillStyle=i%2?'#a3e635':'#4ade80';ctx.beginPath();ctx.ellipse(x-d*(u*100)+Math.sin(i*4)*5,gy-8-((i*41)%70)+u*14,2.4,3.8,0,0,7);ctx.fill()}
  }else if(f.type==='ring'){
   ctx.globalAlpha=e;ctx.strokeStyle='rgba(163,230,53,'+e+')';ctx.lineWidth=3*e+1;ctx.shadowColor='#84cc16';ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(px,gy-3,20+k*150,5+k*14,0,0,7);ctx.stroke();
   for(let i=0;i<8;i++){const a=i*.785+k*1.6,r=24+k*90,x=px+Math.cos(a)*r,y=py-hh*.5+Math.sin(a)*r*.55;ctx.fillStyle=i%2?'#bef264':'#4ade80';ctx.beginPath();ctx.moveTo(x,y-5);ctx.quadraticCurveTo(x+4,y,x,y+5);ctx.quadraticCurveTo(x-4,y,x,y-5);ctx.fill()}
  }
  ctx.restore()}
}
function isHan(){return SHOP.equip==='hanako'&&!G.contrast}
function hanAdd(type,extra){if(!isHan())return;HANFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(HANFX.length>16)HANFX.shift()}
function hanPose(f,dur,fps){if(isHan())SKPOSE={f,until:G.t+dur,fps:fps||6}}
function hanSkill(id){
 if(id==='stop'){hanAdd('seal');hanPose([15,16],1.5,4)}
 else if(id==='blast'){hanAdd('slash',{f:1});hanAdd('slash',{f:-1});hanPose([8,9],.6,8)}
 else if(id==='ghost'){hanAdd('ghost');hanPose([14],1,1)}
 else if(id==='dash'||id==='sprint'||id==='batdao')hanAdd('smoke',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify'){hanAdd('glow');hanPose([18,17],1.3,4)}
 else{hanAdd('wind');hanPose([10,11],1,6)}
}
function hanCard(){if(!isHan())return;hanAdd('charge');hanPose([15,16],1.8,4)}
function hanFlame(x,y,r,rot,al,col){   /* hồn lửa hình giọt: lõi sáng + viền màu */
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=al;
 const c=col||['#22d3ee','#a5f3fc','#ecfeff'];
 for(let i=0;i<3;i++){const k=1-i*.3;ctx.fillStyle=c[i];ctx.beginPath();ctx.moveTo(-r*k*1.9,0);ctx.quadraticCurveTo(-r*k*.6,-r*k*.9,r*k*.2,-r*k*.75);ctx.arc(r*k*.1,0,r*k*.75,-1.1,1.1);ctx.quadraticCurveTo(-r*k*.6,r*k*.9,-r*k*1.9,0);ctx.fill()}
 ctx.restore();
}
function hanShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx),t=G.t;
 ctx.save();ctx.shadowColor=s.poi?'#22c55e':'#22d3ee';ctx.shadowBlur=14;
 for(let j=5;j>=1;j--){ctx.globalAlpha=.5*(1-j/6);ctx.fillStyle=j%2?'#22d3ee':'#67e8f9';ctx.beginPath();ctx.arc(s.x-ux*j*8+Math.sin(t*28+j*2)*2.2,s.y-uy*j*8+Math.cos(t*28+j)*2.2,(5.4-j*.7)*sc,0,7);ctx.fill()}
 hanFlame(s.x,s.y,7.5*sc,a+Math.sin(t*30)*.12,1,s.poi?['#22c55e','#bbf7d0','#f0fdf4']:null);
 ctx.shadowBlur=0;ctx.fillStyle='#fef9c3';ctx.beginPath();ctx.arc(s.x+ux*2*sc,s.y+uy*2*sc,2.4*sc,0,7);ctx.fill();
 ctx.fillStyle='#a5f3fc';for(let j=0;j<3;j++){const d=10+((t*40+j*9)%22);ctx.globalAlpha=.8-d/40;ctx.fillRect(s.x-ux*d+Math.sin(j*5+t*9)*5-1,s.y-uy*d+Math.cos(j*5+t*9)*5-1,2.2,2.2)}
 ctx.restore();
}
function hanShotBurst(s){
 if(!isHan()||s.sw||s.bomb)return;
 for(const c of['#22d3ee','#a5f3fc','#ecfeff','#fef9c3'])burstParts(s.x,s.y,c,3);
 hanAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function hanShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.74,n=Math.min(3,P.shield),N=3+n*2,t=G.t,cols=[['#2dd4bf','#99f6e4','#f0fdfa'],['#f9a8d4','#fbcfe8','#fff1f2'],['#e5e7eb','#f3f4f6','#ffffff']];
 ctx.save();ctx.globalAlpha=.1;ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.globalAlpha=.4;ctx.strokeStyle='#a5f3fc';ctx.lineWidth=1.6;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(cx,cy,R,t,t+6.3);ctx.stroke();ctx.setLineDash([]);
 ctx.shadowColor='#67e8f9';ctx.shadowBlur=8;
 for(let i=0;i<N;i++){const a=i*6.2832/N+t*.9,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R*.95;hanFlame(x,y,6+1.2*Math.sin(t*8+i),a+1.5708+3.14,.95,cols[i%3])}
 ctx.restore();
}
function hanFxDraw(){
 if(!HANFX.length)return;
 const now=G.t,dur=f=>({hit:.5,seal:1.6,slash:.8,ghost:1.1,smoke:.9,glow:1.5,wind:1.1,charge:1.7})[f.type]||1;
 HANFX=HANFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of HANFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1,e=1-k;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;ctx.lineCap='round';
  if(f.type==='hit'){
   ctx.shadowColor='#22d3ee';ctx.shadowBlur=10;ctx.globalAlpha=e;ctx.strokeStyle='#ecfeff';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*30,0,7);ctx.stroke();ctx.strokeStyle='#22d3ee';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*18,0,7);ctx.stroke();
   for(let j=0;j<6;j++){const a=j*1.047+f.a,d=k*34;hanFlame(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-k*8,4.5*e+1,a+3.14,e)}
   ctx.fillStyle='#fef9c3';for(let j=0;j<4;j++){const a=j*1.57+f.a+.5,d=k*26;wkStar(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,3*e+1,e,k*5)}}
  else if(f.type==='seal'||f.type==='charge'){
   const big=f.type==='charge'?1:1.7,a=Math.sin(Math.min(1,k)*Math.PI),R=ww*1.5*big;ctx.shadowColor='#f97316';ctx.shadowBlur=12;
   ctx.save();ctx.translate(px,py);ctx.scale(1,.28);ctx.globalAlpha=a;ctx.strokeStyle='#fb923c';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();ctx.strokeStyle='#fde68a';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,R*.78,0,7);ctx.stroke();
   ctx.setLineDash([8,8]);ctx.lineDashOffset=-now*40;ctx.beginPath();ctx.arc(0,0,R*.55,0,7);ctx.stroke();ctx.setLineDash([]);
   ctx.beginPath();for(let i=0;i<5;i++){const an=i*1.2566-1.5708;ctx.lineTo(Math.cos(an*2.0)*R*.78,Math.sin(an*2.0)*R*.78)}ctx.closePath();ctx.globalAlpha=a*.7;ctx.stroke();ctx.restore();
   ctx.font='bold 20px serif';ctx.textAlign='center';ctx.fillStyle='#fdba74';for(let i=0;i<4;i++){const t=(k*1.1+i/4)%1,x=px+(i-1.5)*ww*.9,y=py-6-t*hh*1.7;ctx.globalAlpha=(1-t)*a;ctx.fillText('封',x,y)}
   for(let i=0;i<4;i++){const an=i*1.5708+now*1.4;hanFlame(px+Math.cos(an)*R*.8,py-hh*.55+Math.sin(an)*hh*.45,6,an+3.14,a,['#f97316','#fdba74','#fef3c7'])}
   if(f.type==='seal'){const r=300*k;ctx.globalAlpha=e*.85;ctx.strokeStyle='#fed7aa';ctx.lineWidth=6*e+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.globalAlpha=.09*e;ctx.fillStyle='#fb923c';ctx.fillRect(0,0,W,H)}}
  else if(f.type==='slash'){
   const x=px+f.f*(30+k*400),al=1-k*k,a=f.f>0?0:Math.PI;ctx.shadowColor='#be123c';ctx.shadowBlur=10;
   for(let i=0;i<3;i++){const r=(24+i*13)*(2.6+k*1.3),sp=1.0-i*.14;ctx.globalAlpha=al*(1-i*.2);ctx.strokeStyle=['#fff1f2','#e11d48','#7f1d1d'][i];ctx.lineWidth=11-i*3;ctx.beginPath();ctx.arc(x-f.f*r*.45,cy-hh*.1,r,a-sp,a+sp);ctx.stroke()}
   ctx.fillStyle='#be123c';for(let j=0;j<6;j++){const d=px+f.f*(40+k*380*(.4+j*.12));ctx.globalAlpha=al*.8;ctx.beginPath();ctx.moveTo(d,cy-6+j*3);ctx.lineTo(d-f.f*16,cy+j*3);ctx.lineTo(d,cy+3+j*3);ctx.fill()}
   ctx.globalAlpha=.1*e;ctx.fillStyle='#e11d48';ctx.fillRect(0,0,W,H)}
  else if(f.type==='ghost'){
   const a=Math.sin(Math.min(1,k)*Math.PI);
   for(let i=0;i<10;i++){const t=(k*1.1+i/10)%1,an=i*.628+now*3*(1-t),r=ww*(.4+t*1.1);ctx.globalAlpha=(1-t)*a*.6;ctx.fillStyle=i%2?'#9ca3af':'#6b7280';ctx.beginPath();ctx.arc(cx+Math.cos(an)*r,cy+Math.sin(an)*r*.9-t*hh*.3,5+t*7,0,7);ctx.fill()}
   for(let i=0;i<7;i++){const t=(k*.9+i/7)%1,an=i*.9+now*2.4,r=ww*(.6+t*.9);ctx.save();ctx.translate(cx+Math.cos(an)*r,cy+Math.sin(an)*r*.8+t*hh*.5);ctx.rotate(an*2);ctx.globalAlpha=(1-t)*a;ctx.fillStyle=i%2?'#7c2d12':'#431407';ctx.beginPath();ctx.ellipse(0,0,5,2.2,0,0,7);ctx.fill();ctx.restore()}}
  else if(f.type==='smoke'){
   for(let i=1;i<=6;i++){const x=f.x-f.f*i*(12+k*16),al=(1-k)*(.6-i*.08);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#cffafe':'#a5f3fc';ctx.beginPath();ctx.arc(x,py-4+Math.sin(i*2+now*9)*2,6+i*1.6,0,7);ctx.fill()}
   ctx.fillStyle='#7f1d1d';for(let i=0;i<4;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(12+i*11+k*34),py-hh*(.2+.15*i),12,2.4)}}
  else if(f.type==='glow'){
   const a=Math.sin(Math.min(1,k)*Math.PI);
   ctx.fillStyle='#fde047';for(let i=0;i<7;i++){const t=(k*1.2+i/7)%1;wkStar(cx+Math.sin(i*2.5+now*2)*ww*.9,py-t*hh*1.5,3.8-t*2,(1-t)*a,now*3+i)}
   for(let i=0;i<4;i++){const t=(k*1+i/4)%1;hanFlame(cx+Math.sin(i*3.3)*ww*.9,py-t*hh*1.4,5,-1.57,(1-t)*a,i%2?['#f9a8d4','#fbcfe8','#fff1f2']:['#2dd4bf','#99f6e4','#f0fdfa'])}}
  else if(f.type==='wind'){
   const a=Math.sin(Math.min(1,k)*Math.PI),R=Math.max(ww,hh)*(.7+k*.4);ctx.shadowColor='#4ade80';ctx.shadowBlur=10;
   for(let i=0;i<3;i++){ctx.globalAlpha=a*(.9-i*.2);ctx.strokeStyle=['#ecfccb','#86efac','#22c55e'][i];ctx.lineWidth=5-i;ctx.beginPath();ctx.ellipse(cx,cy+(i-1)*hh*.22,R,R*.32,now*4+i,i*1.2,i*1.2+4.3);ctx.stroke()}}
  ctx.restore()}
}
function fxHanako(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(103,232,249,.16)');g.addColorStop(1,'rgba(103,232,249,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 if(P.ghostT>0){ctx.fillStyle='#9ca3af';for(let i=0;i<6;i++){const t=(G.t*.8+i/6)%1;ctx.globalAlpha=(1-t)*.5;ctx.beginPath();ctx.arc(cx+Math.sin(i*2.7+G.t*2)*Wd*.7,cy+H*.3-t*H*.9,3+t*4,0,7);ctx.fill()}
  ctx.fillStyle='#7c2d12';for(let i=0;i<4;i++){const t=(G.t*.6+i/4)%1;ctx.save();ctx.translate(cx+Math.sin(i*3.1+G.t*2)*Wd*.9,cy-H*.4+t*H*.9);ctx.rotate(G.t*3+i);ctx.globalAlpha=Math.sin(t*3.14)*.8;ctx.beginPath();ctx.ellipse(0,0,4.5,2,0,0,7);ctx.fill();ctx.restore()}}
 else{for(let i=0;i<2;i++){const t=(G.t*.5+i/2)%1;ctx.globalAlpha=Math.sin(t*3.14)*.8;hanFlame(cx+Math.sin(i*4+G.t)*Wd*.8,cy+H*.3-t*H*.8,3.4,-1.57,Math.sin(t*3.14)*.8,i?['#f9a8d4','#fbcfe8','#fff1f2']:null)}}
 if(mv)for(let i=0;i<4;i++){const t=(G.t*1.7+i/4)%1;ctx.globalAlpha=(1-t)*.55;ctx.fillStyle='#cffafe';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*34),gy-3-t*5,2.8+t*3.6,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ HEO OKARUN – hiệu ứng chiến đấu: CÚ ĐÁ (cước sóng bán nguyệt đỏ, Turbo Granny) ============
   Đòn đánh boss = cú đá phóng sóng: vòng cung đỏ thẫm–hồng đồng tâm bay ra kèm vệt chân sáng, trúng thì nổ vòng sóng + bụi máu.
   Khiên = vòng cước đỏ xoay quanh người; kỹ năng = vòng cước xoáy; Bộc Phá = hai cú đá sóng khổng lồ hai bên; Lướt = ảo ảnh đỏ mờ + vệt tốc độ;
   Ngưng Đọng = giậm chân: sóng tròn + bụi; Tiểu Cường/Hồi/Thanh tẩy = lửa đỏ ma bốc lên; Nhận lõi/cường hóa = lửa đỏ thức tỉnh + vòng cước. */
let OKRFX=[];
function isOkr(){return SHOP.equip==='okarun'&&!G.contrast}
function okrAdd(type,extra){if(!isOkr())return;OKRFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(OKRFX.length>16)OKRFX.shift()}
function okrSkill(id){
 if(id==='stop')okrAdd('roar');
 else if(id==='blast'){okrAdd('wave',{f:1});okrAdd('wave',{f:-1})}
 else if(id==='dash'||id==='sprint'||id==='batdao')okrAdd('ghost',{f:P.face});
 else if(id==='rage'||id==='heal'||id==='purify')okrAdd('flame');
 else okrAdd('armor');
}
function okrArcs(x,y,a,sc,al,n){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round';ctx.shadowColor='#e11d48';ctx.shadowBlur=10;
 for(let i=0;i<(n||3);i++){const r=(7+i*7)*sc,sp=.95-i*.12;ctx.globalAlpha=al*(1-i*.18);ctx.strokeStyle=i?'#e11d48':'#fecdd3';ctx.lineWidth=(3.4-i*.7)*sc;ctx.beginPath();ctx.arc(-r*.5,0,r,-sp,sp);ctx.stroke()}
 ctx.restore();
}
function okrShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=5;j++){ctx.globalAlpha=.5*(1-j/6);ctx.strokeStyle='#fb7185';ctx.lineWidth=2;ctx.beginPath();const r=(6+j*3)*sc;ctx.arc(s.x-ux*j*9-ux*r*.5,s.y-uy*j*9-uy*r*.5,r,a-.9,a+.9);ctx.stroke()}
 ctx.restore();
 okrArcs(s.x,s.y,a,1.15*sc,1,3);
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(a);ctx.strokeStyle='#fff1f2';ctx.shadowColor='#e11d48';ctx.shadowBlur=8;ctx.lineWidth=3*sc;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-16*sc,0);ctx.lineTo(4*sc,0);ctx.stroke();ctx.restore();
 ctx.save();ctx.shadowColor=s.poi?'#22c55e':'#e11d48';ctx.shadowBlur=14;ctx.fillStyle=s.poi?'#bbf7d0':'#fff1f2';ctx.beginPath();ctx.arc(s.x,s.y,3*sc,0,7);ctx.fill();ctx.restore();
}
function okrShotBurst(s){
 if(!isOkr()||s.sw||s.bomb)return;
 for(const c of['#2a0a14','#e11d48','#fecdd3','#881337'])burstParts(s.x,s.y,c,3);
 okrAdd('hit',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function okrShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield),N=7+n*2,t=G.t;
 ctx.save();ctx.globalAlpha=.12;ctx.fillStyle='#e11d48';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 ctx.shadowColor='#e11d48';ctx.shadowBlur=10;
 for(let i=0;i<N;i++){const a=i*6.2832/N+t*.7,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=9+5*Math.sin(t*9+i*2);ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.85;ctx.fillStyle=i%2?'#e11d48':'#fecdd3';ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(2,-h*.5,4,0);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.globalAlpha=.55;ctx.strokeStyle='#fb7185';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.restore();
}
function okrFxDraw(){
 if(!OKRFX.length)return;
 const now=G.t,dur=f=>({hit:.5,armor:1.2,wave:1,ghost:1,roar:1.4,flame:1.5,charge:1.6})[f.type]||1;
 OKRFX=OKRFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of OKRFX){const k=(now-f.t0)/dur(f),sd=Math.floor(now*22)*5.1;ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='hit'){ctx.shadowColor='#e11d48';ctx.shadowBlur=10;ctx.lineCap='round';
   ctx.globalAlpha=(1-k);ctx.strokeStyle='#fecdd3';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,6+k*30,0,7);ctx.stroke();
   ctx.strokeStyle='#e11d48';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,3+k*18,0,7);ctx.stroke();
   for(let j=0;j<6;j++){const a=j*1.05+f.a,d=k*36;ctx.save();ctx.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+k*14);ctx.rotate(a+k*4);ctx.globalAlpha=(1-k);ctx.fillStyle=j%2?'#4c0519':'#881337';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-3,-3);ctx.lineTo(-2,3);ctx.closePath();ctx.fill();ctx.restore()}}
  else if(f.type==='armor'){const R=Math.max(ww,hh)*(.7+k*.4),e=1-k;ctx.shadowColor='#e11d48';ctx.shadowBlur=12;
   for(let i=0;i<12;i++){const a=i*.5236+now*2,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,h=(12+8*fxH(sd+i))*e;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.5708);ctx.globalAlpha=.9*e;ctx.fillStyle=i%2?'#e11d48':'#fecdd3';ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-2,-h*.6,0,-h);ctx.quadraticCurveTo(3,-h*.5,5,0);ctx.closePath();ctx.fill();ctx.restore()}
   ctx.globalAlpha=.7*e;ctx.strokeStyle='#fecdd3';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke()}
  else if(f.type==='wave'){const x=px+f.f*(30+k*430),al=1-k*k,a=f.f>0?0:Math.PI;okrArcs(x,cy,a,3+k*1.6,al,3);
   for(let j=0;j<5;j++){const gx=px+f.f*(40+k*430*(.5+j*.12)),gy=py;ctx.globalAlpha=al*.8;ctx.fillStyle=j%2?'#4c0519':'#881337';ctx.beginPath();ctx.moveTo(gx-5,gy);ctx.lineTo(gx,gy-8-6*fxH(j+sd));ctx.lineTo(gx+5,gy);ctx.closePath();ctx.fill()}}
  else if(f.type==='ghost'){for(let i=1;i<=6;i++){const x=f.x-f.f*i*(12+k*20),al=(1-k)*(.5-i*.065);if(al<=0)continue;ctx.globalAlpha=al;ctx.fillStyle=i%2?'#2a0a14':'#7f1d1d';ctx.beginPath();ctx.ellipse(x,py-hh*.5,ww*.44,hh*.46,0,0,7);ctx.fill()}
   ctx.fillStyle='#e11d48';for(let i=0;i<8;i++){ctx.globalAlpha=(1-k)*.7;ctx.fillRect(f.x-f.f*(14+i*9+k*40),py-hh*(.15+.1*i%1+.1*(i%5)),9,2)}}
  else if(f.type==='roar'){const r=300*k,e=1-k;ctx.shadowColor='#e11d48';ctx.shadowBlur=14;ctx.globalAlpha=e*.9;ctx.strokeStyle='#fecdd3';ctx.lineWidth=8*e+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#e11d48';ctx.lineWidth=4*e+1;ctx.beginPath();ctx.arc(cx,cy,r*.78,0,7);ctx.stroke();
   ctx.fillStyle='#9f7a85';for(let i=0;i<9;i++){const t=(k*1.1+i/9)%1,x=cx+Math.sin(i*2.7)*ww*1.2,y=py-t*hh*.9;ctx.globalAlpha=(1-t)*.5*e;ctx.beginPath();ctx.arc(x,y,8+t*10,0,7);ctx.fill()}
   ctx.globalAlpha=.08*e;ctx.fillStyle='#e11d48';ctx.fillRect(0,0,W,H)}
  else if(f.type==='flame'||f.type==='charge'){const e=Math.sin(Math.min(1,k)*Math.PI),big=f.type==='charge'?1.3:1;ctx.shadowColor='#e11d48';ctx.shadowBlur=10;
   for(let i=0;i<14;i++){const t=(k*1.4+i/14)%1,x=cx+Math.sin(i*2.4+now*3)*ww*.8*big,y=py-t*hh*1.5*big,r=(7-t*5)*big;ctx.globalAlpha=(1-t)*e*.9;ctx.fillStyle=i%3===0?'#fecdd3':i%3===1?'#e11d48':'#9f1239';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-r*.4,y-r*2.2,x+(fxH(i+Math.floor(now*14))-.5)*r,y-r*3);ctx.quadraticCurveTo(x+r*.5,y-r,x+r,y);ctx.fill()}
   if(f.type==='charge'){for(let i=0;i<8;i++){const a=i*.785+now*3,r0=Math.max(ww,hh)*.4,r1=Math.max(ww,hh)*(.9+.3*fxH(sd+i));fxBolt(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,sd+i*6,'#e11d48',2.2,.9*e)}
    ctx.fillStyle='#881337';for(let i=0;i<7;i++){const t=(k*1.2+i/7)%1,x=px+(i-3)*ww*.35,y=py-Math.sin(t*3.14)*hh*.9;ctx.globalAlpha=(1-t)*e;ctx.fillRect(x-2.5,y-2.5,5,5)}
    ctx.globalAlpha=.6*e;ctx.strokeStyle='#fb7185';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py,ww*(.8+k*1.1),8+k*6,0,0,7);ctx.stroke()}}
  ctx.restore()}
}
function fxOkarun(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(225,29,72,.2)');g.addColorStop(1,'rgba(225,29,72,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 for(let i=0;i<5;i++){const t=(G.t*.7+i/5)%1,x=cx+Math.sin(i*2.9+G.t)*Wd*.6,y=cy-H*.3+t*H*.9;ctx.globalAlpha=Math.sin(t*3.14)*.85;ctx.fillStyle=i%2?'#991b1b':'#f43f5e';ctx.beginPath();ctx.ellipse(x,y,1.6,2.8,0,0,7);ctx.fill()}
 if(mv)for(let i=0;i<5;i++){const t=(G.t*1.8+i/5)%1;ctx.globalAlpha=(1-t)*.75;ctx.fillStyle='#881337';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*40),gy-3-t*6,2.5+t*3,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ HEO PHÁP SƯ – hiệu ứng chiến đấu: LIỀM SÁNG VÀNG ============
   Đòn đánh boss = sóng liềm vàng (vệt sao lấp lánh), trúng thì nở gợn sóng và mảnh liềm vàng.
   Khiên = hai vòng hào quang vàng đồng tâm xoay; mọi kỹ năng = vòng hào quang đôi dưới chân; Bộc Phá = liềm sóng tỏa tròn;
   Ngưng Đọng = sóng vòng vàng lan rộng; Lướt = ảo ảnh vàng mờ; Hồi/Thanh tẩy = tia sáng vàng tỏa; Tiểu Cường = lửa vàng;
   Nhận lõi/cường hóa = xoáy sáng vàng quanh người. */
let MAGEFX=[];
function isMage(){return SHOP.equip==='phapsu'&&!G.contrast}
function mageAdd(type,extra){if(!isMage())return;MAGEFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(MAGEFX.length>14)MAGEFX.shift()}
function mageSkill(id){
 mageAdd('rings');
 if(id==='stop')mageAdd('time');
 else if(id==='blast')mageAdd('nova');
 else if(id==='dash'||id==='sprint'||id==='batdao')mageAdd('ghost');
 else if(id==='rage')mageAdd('flame');
 else if(id==='heal'||id==='purify')mageAdd('aura');
}
function mageCrescent(x,y,a,sc,al){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sc,sc);ctx.globalAlpha=al;
 const g=ctx.createLinearGradient(-8,0,18,0);g.addColorStop(0,'rgba(253,224,71,.25)');g.addColorStop(.6,'#fde68a');g.addColorStop(1,'#fffbeb');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-6,-16);ctx.quadraticCurveTo(22,0,-6,16);ctx.quadraticCurveTo(7,0,-6,-16);ctx.fill();
 ctx.strokeStyle='#fbbf24';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();
}
function mageShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1,a=Math.atan2(s.vy,s.vx);
 ctx.save();
 for(let j=1;j<=7;j++){ctx.globalAlpha=.55*(1-j/8);ctx.fillStyle=j%2?'#fef9c3':'#fde047';ctx.beginPath();ctx.arc(s.x-ux*j*7+Math.sin(G.t*25+j*2)*1.6,s.y-uy*j*7+Math.cos(G.t*25+j)*1.6,(3.4-j*.3)*sc,0,7);ctx.fill()}
 ctx.shadowColor=s.poi?'#22c55e':'#fbbf24';ctx.shadowBlur=14;mageCrescent(s.x,s.y,a,1.05*sc,1);
 ctx.restore();
}
function mageShotBurst(s){
 if(!isMage()||s.sw||s.bomb)return;
 for(const c of['#fef9c3','#fde047','#fbbf24','#ffffff'])burstParts(s.x,s.y,c,3);
 mageAdd('glint',{x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});
}
function mageShieldRing(){
 const cx=P.x,cy=P.y-ph()/2,R=Math.max(pw(),ph())*.72,n=Math.min(3,P.shield);
 ctx.save();ctx.shadowColor='#fbbf24';ctx.shadowBlur=10;
 ctx.globalAlpha=.14;ctx.fillStyle='#fef08a';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 for(let k=0;k<2;k++){ctx.globalAlpha=.85-k*.2;ctx.strokeStyle=k?'#fde68a':'#fffbeb';ctx.lineWidth=2.2-k*.5;ctx.setLineDash(k?[10,6]:[]);ctx.lineDashOffset=-G.t*(k?30:-20);ctx.beginPath();ctx.arc(cx,cy,R*(k?1:.82),0,7);ctx.stroke()}
 ctx.setLineDash([]);const N=4+n*2;ctx.fillStyle='#fde047';
 for(let i=0;i<N;i++){const a=G.t*1.1+i*6.2832/N;ctx.globalAlpha=.6+.4*Math.sin(G.t*6+i);ctx.beginPath();ctx.arc(cx+Math.cos(a)*R,cy+Math.sin(a)*R,2.4,0,7);ctx.fill()}
 ctx.restore();
}
function mageFxDraw(){
 if(!MAGEFX.length)return;
 const now=G.t,DUR={time:1.8,ghost:.9,glint:.5,flame:1.4,swirl:1.5,aura:1.0},dur=f=>DUR[f.type]||1.2;
 MAGEFX=MAGEFX.filter(f=>now-f.t0>=0&&now-f.t0<dur(f));
 for(const f of MAGEFX){const k=(now-f.t0)/dur(f);ctx.save();ctx.shadowColor='#fbbf24';ctx.shadowBlur=10;
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='glint'){ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle='#fffbeb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,6+k*24,0,7);ctx.stroke();
   for(let j=0;j<5;j++){const a=f.a+j*1.256+k;mageCrescent(f.x+Math.cos(a)*k*30,f.y+Math.sin(a)*k*30,a,.35*(1-k*.4),(1-k)*.9)}}
  else if(f.type==='rings'){
   for(let m=0;m<2;m++){const e=Math.max(0,k-m*.15),rx=ww*(.8+e*1.4),ry=rx*.28;ctx.globalAlpha=(1-e)*.9;ctx.strokeStyle=m?'#fde047':'#fffbeb';ctx.lineWidth=3-m;ctx.beginPath();ctx.ellipse(px,py-4,rx,ry,0,0,7);ctx.stroke()}
   for(let i=0;i<8;i++){const t=(k*1.2+i/8)%1;fxStar(px+Math.sin(i*2.3)*ww*.9,py-t*hh*1.1,2+1.5*(1-t),'#fef9c3',(1-k)*(1-t))}}
  else if(f.type==='nova'){const r=250*k;ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle='#fffbeb';ctx.lineWidth=7*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
   ctx.strokeStyle='#fbbf24';ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,r*.8,0,7);ctx.stroke();
   for(let i=0;i<12;i++){const a=i*.5236+now*.4;mageCrescent(cx+Math.cos(a)*r,cy+Math.sin(a)*r,a,.9*(.6+.4*k),(1-k)*.95)}}
  else if(f.type==='time'){ctx.globalAlpha=.1*Math.sin(Math.min(1,k)*3.14);ctx.fillStyle='#fde68a';ctx.fillRect(0,0,W,H);
   for(let m=0;m<3;m++){const e=k*1.4-m*.22;if(e<0||e>1)continue;ctx.globalAlpha=(1-e)*.7;ctx.strokeStyle=m%2?'#fde047':'#fffbeb';ctx.lineWidth=5*(1-e)+1;ctx.beginPath();ctx.arc(W/2,H*.45,e*W*.6,0,7);ctx.stroke()}}
  else if(f.type==='ghost'){for(let i=1;i<=5;i++){const t=Math.min(1,k*1.15);ctx.globalAlpha=Math.max(0,(.4-i*.06)*(1-k));ctx.fillStyle='#fde68a';ctx.beginPath();ctx.ellipse(f.x-P.face*i*15*(.5+t),f.y-hh*.5,ww*.55,hh*.5,0,0,7);ctx.fill()}}
  else if(f.type==='flame'){const e=Math.sin(Math.min(1,k)*Math.PI);
   for(let i=0;i<9;i++){const t=(k*1.7+i/9)%1,x=cx+Math.sin(i*2.1)*ww*.75,y=py-t*hh*1.2;ctx.globalAlpha=e*(1-t);const g=ctx.createRadialGradient(x,y,0,x,y,8);g.addColorStop(0,'#fffbeb');g.addColorStop(.5,'#fbbf24');g.addColorStop(1,'rgba(245,158,11,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,6*(1-t*.5),10*(1-t*.3),0,0,7);ctx.fill()}}
  else if(f.type==='aura'){const e=Math.sin(Math.min(1,k)*Math.PI);ctx.lineCap='round';ctx.strokeStyle='#fde047';ctx.lineWidth=2;
   for(let i=0;i<14;i++){const a=i*.449+now*.5,r0=ww*.55,r1=ww*(.9+.7*((i*37)%10)/10)*(.6+.4*e);ctx.globalAlpha=e*.9;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*1.2);ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*1.2);ctx.stroke()}}
  else if(f.type==='swirl'){const e=Math.sin(Math.min(1,k)*Math.PI);ctx.lineCap='round';
   for(let r=0;r<4;r++){const rr=ww*(.7+r*.28),ph0=now*7+r*1.5;ctx.globalAlpha=.9*e;ctx.strokeStyle=r%2?'#fffbeb':'#fbbf24';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy+(r-1.5)*hh*.16-k*6,rr,rr*.3,0,ph0,ph0+4.2);ctx.stroke()}
   for(let i=0;i<10;i++){const t=(k*1.4+i/10)%1;fxStar(cx+Math.cos(i*1.1+now*3)*ww*(.6+t*.7),cy-t*hh*.7+Math.sin(i+now*4)*3,2+2*t,'#fef9c3',e*(1-t))}}
  ctx.restore()}
}
function fxPhapSu(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(253,224,71,.2)');g.addColorStop(1,'rgba(253,224,71,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 ctx.save();ctx.globalAlpha=.55+.2*Math.sin(G.t*3);ctx.strokeStyle='#fde68a';ctx.lineWidth=1.6;ctx.shadowColor='#fbbf24';ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(cx,cy+H*.05,Wd*.85,Wd*.22,0,G.t*2,G.t*2+4.6);ctx.stroke();ctx.restore();
 for(let i=0;i<7;i++){const t=(G.t*.4+i/7)%1,x=cx+Math.sin(i*2.7+G.t*.9)*Wd*.9,y=cy-H*.5+t*H*1.2,al=Math.sin(t*3.14);fxStar(x,y,1.5+1.6*al,'#fef9c3',.85*al)}
 if(mv)for(let i=0;i<6;i++){const t=(G.t*1.8+i/6)%1;ctx.globalAlpha=(1-t)*.8;ctx.fillStyle='#fde68a';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*42),gy-3-t*8,2.6+t*3,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
/* ============ THE FOOL – hiệu ứng chiến đấu: ĐẠN BÀI TAROT + KỸ NĂNG CHỦ ĐỘNG ============
   Đạn người chơi bắn boss = lá bài Tarot xoay (vệt lửa vàng–tím), trúng thì vỡ thành đom đóm/tơ chỉ.
   Kỹ năng chủ động: khiên → "khiên can thiệp" sương + xúc tu + dải giấy Tarot; mọi kỹ năng → vòng hào quang bàn cờ sao;
   Ngưng Đọng → cự thủ sương mù Hư Vô từ trên cao + bụi thời gian; Bộc Phá → nổ tinh vân tím–đỏ; Lướt → hình nhân giấy bay tụ lại. */
let FOOLFX=[];
function isFool(){return SHOP.equip==='thefool'&&!G.contrast}
function foolAdd(type,extra){if(!isFool())return;FOOLFX.push(Object.assign({type,t0:G.t,x:P.x,y:P.y},extra||{}));if(FOOLFX.length>14)FOOLFX.shift()}
function foolSkill(id){
 if(isBear()){bearSkill(id);return}
 if(isMil()){milSkill(id);return}
 if(isOkr()){okrSkill(id);return}
 if(isWk()){wkSkill(id);return}
 if(isAny()){anySkill(id);return}
 if(isHan()){hanSkill(id);return}
 if(isCsm()){csmSkill(id);return}
 if(isAdm()){admSkill(id);return}
 if(isDgi()){dgiSkill(id);return}
 if(isSes()){sesSkill(id);return}
 if(isEmp()){empSkill(id);return}
 if(isBya()){byaSkill(id);return}
 if(isTit()){titSkill(id);return}
 if(isKai()){kaiSkill(id);return}
 if(isAsta()){astSkill(id);return}
 if(isKil()){kilSkill(id);return}
 if(isMage()){mageSkill(id);return}
 if(!isFool())return;
 foolAdd('halo');
 if(id==='stop')foolAdd('hand',{x:W/2,y:0});
 else if(id==='blast')foolAdd('nova');
 else if(id==='dash'||id==='sprint'||id==='batdao')foolAdd('paper');
 else if(id==='heal'||id==='purify'||id==='rage')foolAdd('glow');
 else foolAdd('shield');
}
function foolShotBurst(s){
 if(!isFool()||s.sw||s.bomb)return;
 const cs=['#fde047','#a855f7','#f0abfc','#fbbf24','#b91c1c'];for(const c of cs)burstParts(s.x,s.y,c,3);
 FOOLFX.push({type:'card',t0:G.t,x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx)});if(FOOLFX.length>14)FOOLFX.shift();
}
function foolCard(x,y,rot,sc,al){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);ctx.globalAlpha=al;ctx.fillStyle='#f3e8ff';ctx.fillRect(-5,-8,10,16);ctx.strokeStyle='#a855f7';ctx.lineWidth=1.4;ctx.strokeRect(-5,-8,10,16);ctx.strokeStyle='#f5c542';ctx.lineWidth=1;ctx.strokeRect(-3.2,-6.2,6.4,12.4);ctx.fillStyle='#7c3aed';ctx.fillRect(-1.2,-3.5,2.4,2.4);ctx.fillStyle='#f5c542';ctx.fillRect(-2.4,1,4.8,1.6);ctx.restore()}
function foolShotDraw(s){
 const v=Math.hypot(s.vx,s.vy)||1,ux=s.vx/v,uy=s.vy/v,sc=s.sz||1;
 ctx.save();ctx.shadowColor='#f5c542';ctx.shadowBlur=8;
 for(let j=8;j>=1;j--){const d=j*7;ctx.globalAlpha=.5*(1-j/9);ctx.fillStyle=j%2?'#a855f7':'#fbbf24';ctx.beginPath();ctx.arc(s.x-ux*d+Math.sin(G.t*30+j)*1.5,s.y-uy*d+Math.cos(G.t*30+j)*1.5,(4.6-j*.4)*sc,0,7);ctx.fill()}
 if(s.poi){ctx.shadowColor='#22c55e';}
 foolCard(s.x,s.y,G.t*14+s.x*.02,1.15*sc,1);
 ctx.restore();
}
function foolFxDraw(){
 if(!FOOLFX.length)return;
 const now=G.t;FOOLFX=FOOLFX.filter(f=>now-f.t0>=0&&now-f.t0<(f.type==='hand'?1.8:f.type==='card'?.5:1.4));
 for(const f of FOOLFX){const k=(now-f.t0)/(f.type==='hand'?1.8:f.type==='card'?.5:1.4);ctx.save();
  const px=P.x,py=P.y,hh=ph(),ww=pw(),cx=px,cy=py-hh/2;
  if(f.type==='card'){for(let j=0;j<8;j++){const a=j*.8+f.a,d=k*34;ctx.globalAlpha=(1-k)*.9;ctx.fillStyle=j%2?'#fde047':'#d8b4fe';ctx.shadowColor='#f5c542';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-k*12,2.4*(1-k*.6),0,7);ctx.fill()}
   ctx.strokeStyle='#fbbf24';ctx.lineWidth=1;ctx.globalAlpha=(1-k)*.6;for(let j=0;j<4;j++){const a=f.a+Math.PI+j*1.57;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.quadraticCurveTo(f.x+Math.cos(a)*14,f.y+Math.sin(a)*14-6,f.x+Math.cos(a+.6)*26*k+4,f.y+Math.sin(a+.6)*26*k)}ctx.stroke()}
  else if(f.type==='halo'){const hy=py-hh-4,r=ww*(.5+k*1.1),al=1-k;ctx.translate(px,hy);
   ctx.globalAlpha=al;ctx.shadowColor='#f5c542';ctx.shadowBlur=14;ctx.save();ctx.scale(1,.34);ctx.strokeStyle='#fde68a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();ctx.restore();
   ctx.rotate(now*(k<.5?2.4:1));ctx.strokeStyle='#e9d5ff';ctx.lineWidth=1.6;const R=ww*.95;for(let m=0;m<2;m++){ctx.beginPath();for(let i=0;i<3;i++){const a=m*Math.PI/3+i*2.094-1.57;const x=Math.cos(a)*R,y=Math.sin(a)*R*.6;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.stroke()}
   ctx.fillStyle='#fde047';for(let i=0;i<8;i++){const a=i*.785+now*3;ctx.globalAlpha=al*(.5+.5*Math.sin(now*20+i));ctx.fillRect(Math.cos(a)*R*1.15-1.5,Math.sin(a)*R*.7-1.5,3,3)}}
  else if(f.type==='shield'){const ry=hh*.62,rx=ww*.95+10*Math.sin(k*3.14);ctx.globalAlpha=.3*(1-k*.6);ctx.fillStyle='#c4b5fd';ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.fill();ctx.globalAlpha=.9*(1-k*.5);ctx.strokeStyle='#ddd6fe';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.stroke();
   for(let i=0;i<8;i++){const a=now*1.4*(i%2?-1:1)+i*.785,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.57);ctx.fillStyle='#f3e8ff';ctx.fillRect(-2.6,-8,5.2,16);ctx.fillStyle='#f5c542';ctx.fillRect(-2.6,-8,5.2,2.4);ctx.restore()}
   ctx.lineCap='round';ctx.strokeStyle='#fbbf24';ctx.shadowColor='#f59e0b';ctx.shadowBlur=6;ctx.lineWidth=3;for(let i=0;i<6;i++){const a=i*1.047+now*.8,x0=cx+Math.cos(a)*rx,y0=cy+Math.sin(a)*ry,e=Math.min(1,k*3);ctx.globalAlpha=.7*(1-k*.5);ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x0+Math.cos(a)*18*e+Math.sin(now*4+i)*7,y0+Math.sin(a)*18*e,x0+Math.cos(a+.7)*30*e,y0+Math.sin(a+.7)*30*e);ctx.stroke()}}
  else if(f.type==='hand'){const e=k<.35?k/.35:k>.75?1-(k-.75)/.25:1,tx=f.x,ty=70+e*150;ctx.globalAlpha=.55*e;ctx.shadowColor='#7c3aed';ctx.shadowBlur=24;const g=ctx.createRadialGradient(tx,ty,10,tx,ty,150);g.addColorStop(0,'rgba(24,10,48,.9)');g.addColorStop(1,'rgba(88,28,135,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(tx,ty,150,0,7);ctx.fill();
   ctx.globalAlpha=.85*e;ctx.fillStyle='#1e1033';ctx.strokeStyle='#a78bfa';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(tx,ty,52,40,0,0,7);ctx.fill();ctx.stroke();
   ctx.lineCap='round';for(let i=0;i<5;i++){const a=-2.55+i*.52,cur=Math.sin(now*3+i)*.18+(1-e)*.6,x1=tx+Math.cos(a)*40,y1=ty+Math.sin(a)*32,x2=tx+Math.cos(a+cur)*100,y2=ty+Math.sin(a+cur)*86+30;ctx.strokeStyle='#1e1033';ctx.lineWidth=16-i%2*3;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='#a78bfa';ctx.lineWidth=2;ctx.stroke()}
   for(let i=0;i<24;i++){const ph=(now*.7+i*.043)%1,x=tx+Math.sin(i*5.3)*130,y=ty+ph*190;ctx.globalAlpha=.8*e*(1-ph);ctx.fillStyle=i%2?'#fde047':'#d8b4fe';ctx.fillRect(x,y,2.4,2.4)}
   for(let i=0;i<4;i++){const ph=(now*.5+i*.25)%1;foolCard(tx-140+i*93,60+ph*300,now*3+i,1.2,.8*e*(1-ph))}}
  else if(f.type==='nova'){const r=260*k;ctx.globalAlpha=(1-k)*.9;ctx.shadowColor='#c084fc';ctx.shadowBlur=18;ctx.strokeStyle='#e9d5ff';ctx.lineWidth=8*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.strokeStyle='#b91c1c';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,r*.8,0,7);ctx.stroke();
   for(let i=0;i<28;i++){const a=i*.224+now,rr=r*(.4+.6*((i*37)%10)/10);ctx.globalAlpha=(1-k);ctx.fillStyle=i%3?'#a855f7':i%2?'#fde047':'#ef4444';ctx.fillRect(cx+Math.cos(a)*rr-2,cy+Math.sin(a)*rr-2,4,4)}}
  else if(f.type==='paper'){for(let i=0;i<7;i++){const ph=Math.min(1,k*1.3),x=f.x-P.face*(10+i*17)+P.face*ph*i*10,y=f.y-hh*.5+Math.sin(i*2+now*6)*(14-ph*10);ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(i+now*5)*(1-ph)*2.2);ctx.globalAlpha=.8*(1-k);ctx.fillStyle='#ede9fe';ctx.strokeStyle='#a855f7';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3.5,-9);ctx.lineTo(3.5,-9);ctx.lineTo(5,0);ctx.lineTo(2,9);ctx.lineTo(-2,9);ctx.lineTo(-5,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
  else if(f.type==='glow'){for(let i=0;i<16;i++){const ph=(k*1.2+i/16)%1,a=i*.4+now,x=cx+Math.cos(a)*ww*.8,y=py-ph*hh*1.3;ctx.globalAlpha=(1-k)*(1-ph);ctx.fillStyle=i%2?'#fde047':'#f0abfc';ctx.shadowColor='#f5c542';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill()}}
  ctx.restore()}
}
function weaponish(){return !!(P.lo_sword||P.lo_bomb||P.lo_pierce||P.lo_wind||P.lo_post||P.lo_link||P.skills.includes('batdao')||P.skills.includes('khaithien'))}
const ATTR_B=new Set(['chain','bolt','venom','frost','freeze','icicle','blackhole','yukibloom','yukishard','yukiicicle']);
function useSkill(id){
 if(G.jesterRule==='noskill'&&G.mode==='playing'){popText('🎪 Cấm kỹ năng!',P.x,P.y-80,'#fbbf24');return}
 if(P.mute>0&&G.mode==='playing'){popText('🤐 Câm lặng',P.x,P.y-80,'#c084fc');return}
 if(id==='blast'){useBlast();foolSkill('blast');if(P.lo_skheal){healRaw(1);popText('+1',P.x,P.y-ph()-14,'#86efac')}return}
 if(id==='anchor'&&P.skills.includes('anchor')&&G.mode==='playing'&&G.anchor&&G.anchor.t>0){anchorBack();return}
 if(!SKDEF[id]||!P.skills.includes(id)||G.mode!=='playing'||(P.skCD[id]||0)>0)return;
 if(id==='khaithien'&&(!G.boss||G.boss.dead)){popText('⚔️ Cần có Boss để triệu hồi',P.x,P.y-80,'#7dd3fc');return}
 if(id==='thunder'&&(!G.boss||G.boss.dead)){popText('⚡ Cần có Boss để gọi sét',P.x,P.y-80,'#7dd3fc');return}
 if(id==='tubao'&&G.hp<20){popText('💥 Máu quá thấp để tự bạo',P.x,P.y-80,'#fca5a5');return}
 if(id==='reset'&&!G.lastPend)return;
 P.skCD[id]=SKDEF[id].cd;
 if(id==='wheel'&&P.lo_dice&&Math.random()<.25){P.skCD[id]=0;popText('🎲 Quay lại miễn phí!',P.x,P.y-125,'#fde047')}
 if(P.lo_skheal){healRaw(1);popText('+1',P.x,P.y-ph()-14,'#86efac')}
 if(id==='batdao'&&P.lo_tt){if(P.bdWin>0){P.bdWin=0}else{P.bdWin=4;P.skCD[id]=0;popText('🌀 Còn 1 lần chém nữa!',P.x,P.y-100,'#c4b5fd')}}
 const cap=P.hpCap||300;
 if(id==='purify'){P.frozen=0;P.para=0;P.slow=0;P.poison=[];popText('🧹 Thanh tẩy!',P.x,P.y-80,'#a7f3d0')}
 if(id==='doll'){P.inv=Math.max(P.inv,5);popText('🎭 Bất tử 5 giây!',P.x,P.y-80,'#fde68a')}
 if(id==='heal'){const lim=Math.max(G.hp,G.roundStartHP||cap);G.hp=Math.min(lim,G.hp+30);popText('💗 +30 HP',P.x,P.y-80,'#f472b6')}
 if(id==='rage'){P.regenOn=true;popText('🔥 Tiểu cường: hồi 10 HP/giây',P.x,P.y-80,'#f97316')}
 if(id==='bulwark'){const n=Math.max(0,Math.floor((G.hp-10)/10));G.hp=Math.min(G.hp,10);P.shield=Math.min(10,(P.shield||0)+n);popText('🧱 +'+n+' lá chắn',P.x,P.y-80,'#94a3b8')}
 if(id==='accel'){G.hp=Math.max(1,Math.floor(G.hp/2));for(const k in P.skCD)P.skCD[k]=0;popText('⏩ Gia tốc: hồi toàn bộ kỹ năng',P.x,P.y-80,'#fde047')}
 if(SKDEF[id].once)P.skills=P.skills.filter(x=>x!==id);
 if(id==='holy'){P.shield=Math.min(3,P.shield+1);popText('✨ Khiên Thánh Quang',P.x,P.y-80,'#fde68a')}
 if(id==='stop'){if(P.lo_tempo){G.timeStop=4.5;G.tempoPend=true;banner('⏸️ NGƯNG ĐỌNG 4,5 GIÂY')}else{G.timeStop=3;banner('⏸️ NGƯNG ĐỌNG 3 GIÂY')}}
 if(id==='sprint'){P.sprintT=5;popText('⚡ Siêu tốc!',P.x,P.y-80,'#fde047')}
 if(id==='frost'){P.frozen=2;P.inv=2;popText('❄️ Băng sương',P.x,P.y-80,'#67e8f9')}
 if(id==='ghost'){P.ghostT=3;popText('👻 Tàng hình',P.x,P.y-80,'#e2e8f0')}
 if(id==='armhv'){P.arm={hp:4+(P.lo_shell?2:0),t:12+(P.lo_shell?4:0),ref:false,c:'#16a34a'};popText('🐢 Giáp Huyền Vũ (chặn '+(4+(P.lo_shell?2:0))+' đòn)',P.x,P.y-80,'#4ade80')}
 if(id==='thorn'){P.arm={hp:3,t:10,ref:true,c:'#f97316'};popText('🌵 Giáp Gai (phản sát thương)',P.x,P.y-80,'#fb923c')}
 if(id==='batdao'){P.bdT=.28;P.bdHit=false;P.inv=Math.max(P.inv,.3);popText('⚔️ Bạt Đao!',P.x,P.y-80,'#e2e8f0')}
 if(id==='tele'){
  const sp=[];for(let i=0;i<3;i++)sp.push({x:rnd(WL+40,WR-40),y:FLOOR});
  for(const[px,py,pwid]of G.map.plat)sp.push({x:px+pwid/2+rnd(-pwid/3,pwid/3),y:py});
  let c=sp.filter(s=>Math.abs(s.x-P.x)>160||Math.abs(s.y-P.y)>80);if(!c.length)c=sp;const s=pick(c);
  burstParts(P.x,P.y-ph()/2,'#a78bfa',18);P.x=s.x;P.y=s.y-1;P.vx=0;P.vy=0;P.gnd=false;P.inv=Math.max(P.inv,.4);
  P.dcP=true;burstParts(P.x,P.y-ph()/2,'#c4b5fd',18);beep(900,.12,.06,'sine');popText('🌀 Thuấn Di!',P.x,P.y-80,'#c4b5fd');eyeGain()}
 if(id==='devour'){
  const cx=P.x,cy=P.y-ph()/2;let n=0,heal=0;
  for(const b of G.bullets){if(b.dead||b.type==='heart'||b.noHit||b.type==='laser'||b.type==='spike')continue;
   if(Math.hypot(b.x-cx,b.y-cy)<280){b.dead=true;n++;heal+=dmgOf(G.round);burstParts(b.x,b.y,BT[b.type].c,6)}}
  const lim=Math.max(G.hp,G.roundStartHP||(P.hpCap||300));const before=G.hp;gainHP(heal);G.hp=Math.min(G.hp,lim);
  G.shake=.3;burstParts(cx,cy,'#7c3aed',26);beep(140,.3,.08,'sawtooth');
  popText('🕳️ Nuốt '+n+' đạn'+(G.hp>before?' · +'+Math.round(G.hp-before)+' HP':''),cx,cy-60,'#c4b5fd')}
 if(id==='bachao'){
  if(G.hp<=20||(P.bhStore||0)>=100){popText('🔖 Không thể tích thêm',P.x,P.y-80,'#94a3b8');return}
  G.hp-=10;P.bhStore=(P.bhStore||0)+10;beep(500,.08,.05,'triangle');popText('🔖 Đã tích '+P.bhStore+' máu (hoàn x2 vòng sau)',P.x,P.y-80,'#fbbf24')}
 if(id==='wheel')spinWheel();
 if(id==='khaithien')useKhaiThien();
 if(id==='tubao')useTuBao();
 if(id==='reset')doReset();
 if(id==='anchor')anchorSet();
 if(id==='cyclone')useCyclone();
 if(id==='clone')useClone();
 if(id==='wrath')useWrath();
 if(id==='abyss')useAbyss();
 if(id==='thunder')useThunder();

 foolSkill(id);
 beep(700,.12,.05,'triangle');
}
function spinWheel(){
 const r=Math.random(),m=P.lo_redluck?1.5:1;
 if(r<.2){G.luckShield=Math.min(1,(G.luckShield||0)+1);popText('🎰 🍀 Khiên May Mắn',P.x,P.y-95,'#fbbf24')}
 else if(r<.4){gainHP(3);popText('🎰 💗 +30 HP',P.x,P.y-95,'#f472b6')}
 else if(r<.55){P.inv=Math.max(P.inv,3*m);popText('🎰 ⭐ Bất tử '+3*m+' giây',P.x,P.y-95,'#fde68a')}
 else if(r<.7){P.sprintT=5*m;popText('🎰 ⚡ Siêu tốc '+5*m+' giây',P.x,P.y-95,'#fde047')}
 else if(r<.8){G.timeStop=2*m;banner('🎰 NGƯNG ĐỌNG '+2*m+' GIÂY')}
 else if(r<.9){for(const k in P.skCD)P.skCD[k]=0;popText('🎰 🔄 Hồi toàn bộ kỹ năng',P.x,P.y-95,'#67e8f9')}
 else{const l=P.lo_redluck?5:10;G.hp=Math.max(1,G.hp-l);popText('🎰 💀 Xui rồi! -'+l+' HP',P.x,P.y-95,'#ef4444')}
}
function bdSlash(){
 const cx=P.x,cy=P.y-ph()/2;
 for(const q of G.bullets){if(q.dead||q.type==='heart'||q.noHit&&!q.hp)continue;if(Math.hypot(q.x-cx,q.y-cy)<60+(q.r||8)){if(q.hp){q.hp-=2;if(q.hp<=0)q.dead=true}else q.dead=true;burstParts(q.x,q.y,'#e2e8f0',4)}}
 const b=G.boss;if(b&&!b.dead&&!P.bdHit&&Math.hypot(b.x-cx,b.y-cy)<(b.hr||50)+55){P.bdHit=true;if(!b.shield)b.hp-=Math.max(80,b.max*.03)*(P.lo_master?1.4:1);b.hit=.15;burstParts(b.x,b.y,'#e2e8f0',14)}
 burstParts(cx,cy,'#e2e8f0',2);
}
let SKBAR_KEY=null;
function updSkBar(){
 const bar=$('skbar');if(!bar)return;
 const want=P.skills.filter(id=>id!=='dash'&&id!=='blast');
 const key=want.map(id=>id+slotOf(id)).join(',');
 if(SKBAR_KEY!==key){
   SKBAR_KEY=key;bar.innerHTML='';
   want.forEach(id=>{const b=document.createElement('button');b.className='tb';b.id='sk_'+id;
     b.addEventListener('pointerdown',e=>{e.preventDefault();useSkill(id)});bar.appendChild(b)});
 }
 want.forEach(id=>{const b=$('sk_'+id);if(b)b.textContent='['+keyOf(id).toUpperCase()+'] '+SKDEF[id].n+((P.skCD[id]||0)>0?' '+Math.ceil(P.skCD[id]):'')});
 bar.style.display=want.length?'':'none';
}
function coinGain(n){
 if(G.jack&&G.jack.left>0){G.jack.pool+=n;popText('🎰 +'+n+' (dồn)',P.x,P.y-95,'#fde047')}
 else addCoin(n);
}
function bet2Track(ok){
 const b=G.bet2;if(!b||b.state!=='run')return;
 if(ok){b.streak++;if(b.streak>=10){b.state='win';G.dmgAdd=(G.dmgAdd||0)-1;G.speedAdj*=.8;banner('🎯 Đánh Cược II thắng: đạn yếu hơn')}}
 else{b.state='lose';G.dmgAdd=(G.dmgAdd||0)+1;G.speedAdj*=1.2;G.sizeAdj*=1.2;banner('🎯 Đánh Cược II thua: đạn mạnh hơn')}
}
function hurt(dmg){
 if(P.inv>0||G.mode!=='playing'||P.ghostT>0)return;
 if(P.lo_limit&&Math.random()<.15+(P.lo_eye?(P.eyeB||0):0)){P.inv=.5;popText('♾️ Vô Hạ Hạn!',P.x,P.y-ph()-12,'#a5f3fc');beep(1000,.08,.05,'sine');return}
 if(P.arm&&P.arm.hp>0){P.arm.hp--;P.inv=.6;popText(P.arm.ref?'🌵 Phản đòn!':'🐢 Giáp chặn',P.x,P.y-ph()-12,P.arm.c);beep(420,.1,.06,'triangle');
  if(P.arm.ref&&G.boss&&!G.boss.dead){if(!G.boss.shield)G.boss.hp-=Math.max(60,G.boss.max*.02);G.boss.hit=.15;burstParts(G.boss.x,G.boss.y,'#fb923c',12)}
  if(P.arm.hp<=0){if(P.lo_tide&&!P.arm.ref)tideBurst();P.arm=null}return}
 if(P.shield>0){P.shield--;P.inv=P.delay?2:1;popText('🛡️ Chặn',P.x,P.y-ph()-12,'#38bdf8');beep(600,.1);return}
 if(G.luckShield>0){G.luckShield--;P.inv=P.delay?2:1;popText('🍀 Khiên May Mắn',P.x,P.y-ph()-12,'#fbbf24');beep(700,.1);return}
 if(P.lo_super&&G.curB)dmg*=ATTR_B.has(G.curB)?1.6:.5;
 if(P.lo_adapt&&G.curB){P.adaptSeen=P.adaptSeen||{};if(P.adaptSeen[G.curB]){dmg*=.5;popText('🧬 Thích nghi -50%',P.x,P.y-ph()-44,'#a7f3d0')}else P.adaptSeen[G.curB]=1}
 if(P.cr&&P.lo_crouch)dmg=Math.max(1,Math.round(dmg*.65));
 if(P.furyT>0)dmg*=1.5;
 if(P.fat&&Math.random()<.5){dmg=Math.ceil(dmg/2);popText('🥩 giảm',P.x,P.y-ph()-30,'#a3e635')}
 if(G.easyRound)dmg=Math.max(1,dmg-1);if(G.dmgAdd)dmg=Math.max(1,dmg+G.dmgAdd);if(P.pact)dmg+=2;if(P.lo_bloodarmor)dmg*=1-Math.min(.25,G.hp/1000);if(G.halfBoss)dmg*=.5;G.hp-=dmg*10;P.eyeB=0;P.calmT=0;if(P.lo_punish)P.punish=true;if(P.lo_beast){P.beastT=2;popText('🐺 Bản năng dã thú!',P.x,P.y-ph()-44,'#fb923c')}if(P.lo_tough&&!P.toughUsed&&G.jesterRule!=='noeffect'&&G.hp<=(P.hpCap||300)*.3){P.toughUsed=true;G.hp=Math.min(P.hpCap||9999,G.hp+20);P.shield=Math.min(3,(P.shield||0)+1);popText('🛡️ Kiên Cường!',P.x,P.y-ph()-30,'#fbbf24')}
 if(G.boss&&G.boss.d.ai==='cube'&&!G.boss.dead)G.dark=1.1;P.inv=P.delay?2:1;G.flash=.25;G.shake=.3;beep(150,.2,.08,'sawtooth');
 popText('-'+dmg*10,P.x,P.y-ph()-12,'#ef4444');
 if(G.hp<=0)handleZero();
}
function damageHP(n){G.hp-=n*10;if(G.hp<=0)handleZero()}
function handleZero(){
 G.hp=0;G.zeroF=true;
 if(P.decoy){P.decoy=false;P.decoyUsed=true;G.hp=10;P.inv=1.5;popText('👼 Thế Thân',P.x,P.y-80,'#fde68a');beep(660,.3,.06,'triangle');return}
 if(P.lo_rebirth){
  const hadSand=P.lo_sand;
  for(const k of Object.keys(P)){if(k.startsWith('lo_'))delete P[k]}
  P.immP={};delete P.clownT;
  for(const k in (P.exp||{}))P[k]=false;P.exp={};
  P.skills=P.skills.filter(x=>x==='dash'||x==='blast');syncSkills();P.arm=null;if(hadSand)G.sandW={t:8,a:0};P.sky=false;P.mom=0;
  G.hp=150;P.inv=2.5;G.flash=.5;P.regenOn=false;
  popText('🔥 Trùng Sinh! +150 HP (mất hiệu ứng lõi)',P.x,P.y-90,'#fbbf24');banner('🔥 NGHI THỨC TRÙNG SINH');beep(300,.5,.1,'sine');return}
 if(mpDeath()||onDeath())return;
 startRevive();
}

function explodeAt(x,y,rad,kind){
 burstParts(x,y,kind==='elec'?'#38bdf8':'#f97316',kind==='elec'?18:30);
  G.shake=.4;
  if(kind==='bomb')G.bullets.push({type:'firezone',x:x,y:FLOOR,vx:0,vy:0,r:0,age:0,noHit:true});
  const cx=P.x,cy=P.y-ph()/2,d=Math.hypot(cx-x,cy-y);
 if(d>=rad)return;
 if(kind==='elec'&&G.imm.elec)return;
 if(kind==='bomb'&&!G.imm.gravity){P.vx=Math.sign(cx-x||1)*900;P.vy=-380;P.gnd=false}
 hurt(dmgOf(G.round));
}

/* Phản Chấn Xung Kích: phá đạn quanh người khi tiếp đất sau cú nhảy cao */
function loShock(air){
 const R=(P.lo_shockPlus?150:110)*(air>.6?1.15:1);
 let n=0;for(const q of G.bullets){if(q.type==='heart'||q.dead||q.noHit&&!q.hp)continue;if(Math.hypot(q.x-P.x,q.y-(P.y-ph()/2))<R+(q.r||8)){if(P.lo_shockPlus&&q.vx!==undefined){q.vx*=.5;q.vy=(q.vy||0)*.5;if(q.hp)continue}q.dead=true;n++;burstParts(q.x,q.y,'#38bdf8',4)}}
 if(G.boss&&!G.boss.dead&&Math.hypot(G.boss.x-P.x,G.boss.y-P.y)<R+G.boss.hr){burstParts(P.x,P.y,'#38bdf8',10);if(P.lo_shockPlus){G.boss.stunT=Math.max(G.boss.stunT||0,1.2);G.boss.hp-=G.boss.max*.015}}
 if(n||P.lo_shockPlus){popText('🌀 Chấn động',P.x,P.y-ph()-18,'#38bdf8');beep(260,.1,.05,'triangle')}
}
function circRect(b){
 const k=(P.cr&&P.lo_crouch)?.8:1;const w=pw()*k,h=ph()*k;
 const cx=clamp(b.x,P.x-w/2,P.x+w/2),cy=clamp(b.y,P.y-h,P.y);
 return Math.hypot(b.x-cx,b.y-cy)<b.r;
}

function onBulletHit(b){
 if(P.ghostT>0&&b.type!=='heart')return;
 if(b.type==='heart'){gainHP(1);popText('+10 HP',b.x,b.y,'#f472b6');b.dead=true;return}
 if(b.type==='yukibloom'||b.type==='yukishard'){frostHit(1,yWeak());return}
 if(b.type==='yukiicicle'){hurt(yStrong());return}
 const d=dmgOf(G.round);
 if(b.type==='venom'){if(!G.imm.poison){P.poison.push(7.5);if(P.lo_super)P.poison.push(7.5);popText('☠️ Trúng độc',P.x,P.y-ph()-22,'#22c55e')}else if(P.lo_antipoi){healRaw(1);popText('🐍 +1',P.x,P.y-ph()-22,'#86efac')}return}
 if(b.type==='frost'&&!G.imm.ice){P.slow=3.5}
 if(b.type==='freeze'&&!G.imm.ice){P.frozen=1.5}
 hurt(d);
}

/* ============ SPAWNING ============ */
function pickType(){
  const m=G.map;let list=[];
  for(const[k,v]of Object.entries(BT)){
    if(!(v.wt>0))continue;if(v.maps&&!v.maps.includes(m.id))continue;if(G.envPool&&!G.envPool.includes(k))continue;
    const at=v.at!==undefined?v.at:unlockOf(v.min);if(at>G.round)continue;
    let w=v.wt;if(m.fav&&m.fav.includes(k))w*=3;if(m.no&&m.no.includes(k))w=0;
    if(w>0)list.push([k,w]);
  }
  const fN=Math.max(G.filtN||0,G.halfRound?Math.floor(list.length/2):0);
  if(fN&&list.length>fN+1){
    if(!G.filtSet){const nm=list.map(x=>x[0]);G.filtSet=[];for(let i=0;i<fN&&nm.length>2;i++)G.filtSet.push(nm.splice(Math.floor(Math.random()*nm.length),1)[0]);banner('🔍 Bộ lọc: loại bỏ '+G.filtSet.length+' loại đạn')}
    list=list.filter(x=>!G.filtSet.includes(x[0]));
  }
  if(!list.length)return 'rain';
  let r=Math.random()*list.reduce((s,x)=>s+x[1],0);
  for(const[k,w]of list){r-=w;if(r<=0)return k}
  return 'rain';
}
function makeBullet(type){
 const b=BT[type].mk();b.type=type;if(BT[type].noHit)b.noHit=true;
 const sm=speedOf(G.round)*G.bulletM*DIFF.speed;const k2=sm*(G.bulletSlowR||1)*(G.speedAdj||1)*(G.quickRound?1.25:1)*((G.wh&&G.wh.k==='jackpot')?1.3:1);b.vx*=k2;b.vy*=k2;if(G.sizeAdj)b.r*=G.sizeAdj;if(P.lamp)b.r*=.8;
 return b;
}
function spawnType(type){
   if(type==='card'){const L=Math.random()<.5,y0=rnd(200,300),vy=rnd(-50,50);for(let i=0;i<3;i++){const b=makeBullet('card');b.x=L?WL:WR;b.vx=Math.abs(b.vx)*(L?1:-1);b.y=y0+i*64;b.vy=vy;G.bullets.push(b)}return}
   if(type==='coin'){const cx=rnd(140,760);for(let i=0;i<8;i++){const b=makeBullet('coin');b.x=cx+rnd(-34,34);b.y=-10-i*36;G.bullets.push(b)}return}
  if(type==='shock'){const a=makeBullet('shock'),c=makeBullet('shock');c.x=a.x===WL?WR:WL;c.vx=-a.vx;G.bullets.push(a,c);return}
  if(type==='meteor'){
    const dir=Math.random()<.5?1:-1,n=5+Math.min(3,Math.floor(G.round/6)),sm=speedOf(G.round)*G.bulletM*(G.quickRound?1.25:1);
    for(let i=0;i<n;i++)G.bullets.push({type:'meteor',x:WL+(i+rnd(.1,.9))*(WR-WL)/n-dir*50,y:-20-rnd(0,170),vx:dir*190*sm,vy:330*sm,r:8*(P.lamp?.8:1)});
    return;
  }
  G.bullets.push(makeBullet(type));
}
function spawnTick(dt){
 if(G.timeStop>0)return;
 if(G.challengeRound&&!(G.boss&&!G.boss.dead)&&Math.random()<.25)G.bullets.push(makeBullet('bomb'));
 if(G.breed){G.heartT-=dt;if(G.heartT<=0){G.heartT=3.5;const L=Math.random()<.5;G.bullets.push({type:'heart',x:L?WL:WR,y:rnd(200,400),vx:L?120:-120,vy:0,r:11})}}
 if(G.boss&&!G.boss.dead)return;   /* vòng có boss: không sinh đạn thường */
 G.spawnT-=dt;if(G.spawnT>0)return;
 const storm=G.storm>0;
  if(G.ev&&G.ev.k==='disaster'){G.spawnT=G.ev.d.iv*(1.25-Math.min(.35,G.round*.03))/(storm?1.5:1);spawnType(G.ev.d.type);return}
 G.spawnT=Math.max(.32,1.6-G.round*.06)*(G.halfRound?2:1)/(storm?1.8:1)/DIFF.spawn*((G.boss&&!G.boss.dead&&G.boss.d.ai==='cube')?(G.round<=2?1.5:G.round===3?1.3:1.2):1)*((G.boss&&!G.boss.dead&&(G.boss.d.ai==='thunder'||G.boss.d.ai==='overload'||G.boss.d.ai==='void'))?(G.round<=3?2.2:1.8):1)*((G.boss&&!G.boss.dead&&(G.boss.d.ai==='blade'||G.boss.d.ai==='sword'||G.boss.d.ai==='pharaoh'||G.boss.d.ai==='ngu'))?(G.round<=3?1.7:1.35):1)*((G.boss&&!G.boss.dead&&G.boss.d.ai==='spirit')?(G.round<=3?1.7:1.35):1);
  if(G.nextB){G.bullets.push(G.nextB);G.nextB=null}else spawnType(pickType());
 { const nt=pickType(); G.nextB=(nt==='shock'||nt==='meteor')?null:makeBullet(nt); if(!G.nextB)G.nextType=nt; }
 if(G.round>=9&&Math.random()<.25)G.bullets.push(makeBullet('rain'));
}

/* ============ UPDATE ============ */
function tpK(b){let k=1;for(const z of G.tp){if(z.t>=z.tel&&Math.hypot(b.x-z.x,b.y-z.y)<z.r)k*=(z.k==='blue'?.5:2)}return k}
function updBullets(dt){
 const out=[];
 for(const b of G.bullets){
   if(b.dead)continue;G.curB=b.type;
   if(BT[b.type].trail){b.tr=(b.tr||[]);b.tr.push([b.x,b.y]);if(b.tr.length>10)b.tr.shift()}
   const up=BT[b.type].up;
   let dtb=(G.tp&&G.tp.length&&G.map.id==='thoikhong'&&b.type!=='laser'&&b.type!=='spike')?dt*tpK(b):dt;
   if(G.slowT>0)dtb*=.8;
   if(G.timeStop<=0){if(up){const lz=((G.clone||(G.echo&&G.echo.length))&&trkBullet(b.type))?lureTrk(b):null;let sx0,sy0;if(lz){sx0=P.x;sy0=P.y;P.x=lz[0];P.y=lz[1]}up(b,dtb,out);if(lz){P.x=sx0;P.y=sy0}}else{b.x+=b.vx*dtb;b.y+=b.vy*dtb}}
   if(b.x<-60||b.x>W+60||b.y>H+60||b.y<-120){b.dead=true;if(b.type!=='heart'&&!b.noHit){P.dodge++;eyeGain();if(P.lo_perf){for(const k in P.skCD)P.skCD[k]=Math.max(0,P.skCD[k]-.25);P.blastCD=Math.max(0,P.blastCD-.25)}if(P.absorb&&P.dodge>=10){P.dodge=0;gainHP(1);popText('🕸️ +10 HP',P.x,P.y-80,'#a78bfa')}}}
   if(b.dead)continue;
   if(b.type==='laser'){
     if(Math.abs(P.x-b.x)<pw()/2+7){const top=P.y-ph();const inGap=top>=b.gap&&P.y<=b.gap+130;if(!inGap)hurt(dmgOf(G.round))}
   }else if(b.type==='spike'){
     const h=spikeH(b);
     if(h>0&&Math.abs(P.x-b.x)<pw()/2+12&&P.y>FLOOR-h)hurt(dmgOf(G.round));
   }else if(!b.noHit&&circRect(b)){
     onBulletHit(b);b.dead=true;
   }
 }
 G.curB=null;G.bullets.push(...out);
 G.bullets=G.bullets.filter(b=>!b.dead);
}

function updPlayer(dt){
 const frozen=P.frozen>0||P.para>0||P.ngT>0;
 if(P.charge&&!P.hasDash){P.chargeT+=dt;if(P.chargeT>=10){P.chargeT=0;P.shield=Math.min(1,P.shield+1);popText('🏃 Lá chắn',P.x,P.y-80,'#38bdf8')}}
 P.blastCD=Math.max(0,P.blastCD-dt);
 for(const k in P.skCD)P.skCD[k]=Math.max(0,P.skCD[k]-dt);
 P.beastT=Math.max(0,(P.beastT||0)-dt);if(P.bdWin>0){P.bdWin-=dt;if(P.bdWin<=0){P.bdWin=0;P.skCD.batdao=SKDEF.batdao.cd}}P.sprintT=Math.max(0,(P.sprintT||0)-dt);P.ghostT=Math.max(0,(P.ghostT||0)-dt);
 if(P.regen&&G.mode==='playing'){P.regenT+=dt;if(P.regenT>=3/DIFF.heal){P.regenT=0;gainHP(1)}}
 if(P.frozen>0&&(jumpPressed||dashPressed)){P.frozen=Math.max(0,P.frozen-.3);burstParts(P.x,P.y-ph()/2,'#bae6fd',5)}
 P.calmT=(P.calmT||0)+dt;P.para=Math.max(0,(P.para||0)-dt);P.frozen=Math.max(0,P.frozen-dt);P.slow=Math.max(0,P.slow-dt);P.inv=Math.max(0,P.inv-dt);P.root=Math.max(0,(P.root||0)-dt);P.ngT=Math.max(0,(P.ngT||0)-dt);P.mute=Math.max(0,(P.mute||0)-dt);if(P.lo_mind)P.mute=0;if(P.arm){P.arm.t-=dt;if(P.arm.t<=0)P.arm=null}if(jumpPressed&&P.lo_sky)P.airJ=true;if(P.burn>0&&G.mode==='playing'){P.burn-=dt;P.bt=(P.bt||0)+dt;if(P.bt>=1){P.bt=0;G.hp-=(P.burnD||3);burstParts(P.x,P.y-ph()/2,'#fb923c',6);if(G.hp<=0)handleZero()}}else if(!(P.burn>0)){P.burn=0;P.bt=0}
 if(P.lo_dash&&P.dash>0&&P.dash-dt<=0){P.sprintT=Math.max(P.sprintT||0,1.5);P.postDash=true}
 if(P.lo_echo&&P.dash>0&&P.dash-dt<=0&&P.dX0!==undefined){G.echo=G.echo||[];G.echo.push({x:P.dX0,y:P.dY0,t:1})}
 P.dashCD=Math.max(0,P.dashCD-dt*(P.tpGold?2:1));P.dash=Math.max(0,P.dash-dt);
 if(P.lo_warm){P.frozen=Math.max(0,(P.frozen||0)-dt*.5);P.para=Math.max(0,(P.para||0)-dt*.5);P.slow=0}
 if(P.gnd){if(P.lo_shock&&!P.wasG&&(P.lastAir||0)>.25)loShock(P.lastAir);P.lastAir=0}else P.lastAir=(P.lastAir||0)+dt;P.wasG=P.gnd;
 P.lowBoost=!!P.lo_low&&G.hp<=(P.hpCap||300)*.3;if(P.regenOn&&G.mode==='playing')G.hp=Math.min(P.hpCap||300,G.hp+10*dt);
 P.imuRev=Math.max(0,(P.imuRev||0)-dt);const rv=P.imuRev>0&&!!G.boss&&!G.boss.dead;let jpE=jumpPressed;if(rv){const dn=K.d||K.jd;jpE=dn&&!P.rvD;P.rvD=dn}else P.rvD=false;
 P.cr=(rv?(K.u||K.ju):K.d)&&P.gnd&&!frozen&&!P.wings;if(P.cr&&!P.wasCr&&P.lo_hide&&Math.random()<.2)P.ghostT=Math.max(P.ghostT||0,2);P.wasCr=P.cr;
 let ax=((rv?K.l:K.r)?1:0)-((rv?K.r:K.l)?1:0);
 P.mhT=Math.max(0,(P.mhT||0)-dt);if(P.mhT>0&&G.boss&&!G.boss.dead){P.mq=P.mq||[];P.mq.push({t:0,a:ax,j:jpE});for(const q of P.mq)q.t+=dt;let ad=P.mad||0,jd=false;while(P.mq.length&&P.mq[0].t>=.32){const o=P.mq.shift();ad=o.a;if(o.j)jd=true}P.mad=ad;ax=ad;jpE=jd}else{P.mq=null;P.mad=0}
 if(P.ptT>0&&G.mode==='playing'){if(!G.boss){P.ptT=0}else{P.ptT-=dt;if(P.ptT<=0||G.boss.dead){P.ptT=0;if(G.hp>0){G.hp=Math.min(P.hpCap||300,G.hp+P.ptHold);popText('⏳ Phán Tử trả +'+P.ptHold,P.x,P.y-ph()-30,'#d8b4fe');beep(660,.2,.06,'triangle')}}}}
 if(P.lo_mom)P.mom=(ax&&!frozen)?Math.min(1,(P.mom||0)+dt*.6):Math.max(0,(P.mom||0)-dt*3);else P.mom=0;
 const sp=260*P.speedM*(P.speedRound||1)*(P.sprintT>0?1.2:1)*(P.beastT>0?1.35:1)*(P.slow>0?.55:1)*(P.psT>0?1.2:1)*((P.frost||0)>=2?.75:(P.frost||0)>=1?.88:1)*(P.cr?.5:1)*(P.lowBoost?1.25:1)*(P.lo_light&&P.gnd&&P.y<FLOOR-3?1.2:1)*(1+(P.lo_mom?.3*(P.mom||0):0));
 if(!frozen&&!(P.root>0)){if(ax)P.face=ax;P.vx=ax*sp}else P.vx=0;
 if(P.dash>0)P.vx=P.face*900*(P.tpDashSlow>0?.6:1);
 if(P.bdT>0){P.bdT-=dt;P.vx=P.face*1500;bdSlash();if(P.lo_domain){G.bdTrail=G.bdTrail||[];G.bdTrail.push({x:P.x,y:P.y-ph()/2,t:2})}}
  if(G.map.id==='ice'&&P.dash<=0&&!frozen){P.iv=P.iv||0;P.iv+=(P.vx-P.iv)*Math.min(1,(P.gnd?(ax?7:1.8):4)*dt);P.vx=P.iv}else P.iv=P.vx;
 if(dashPressed&&P.hasDash&&P.dashCD<=0&&!frozen&&!(P.root>0)){P.dash=.3;P.dcP=true;foolSkill('dash');if(P.lo_skheal){healRaw(1);popText('+1',P.x,P.y-ph()-14,'#86efac')}P.dX0=P.x;P.dY0=P.y;P.dashCD=3*(P.lo_dash?.75:1);P.inv=Math.max(P.inv,.3);if(P.charge)P.shield=Math.min(1,P.shield+1)}
 if(jpE&&!frozen&&!P.wings&&G.jesterRule!=='nojump'){
   if(P.gnd){P.vy=-640*(P.lo_spring?1.15:1)*(G.tideHigh?1.12:1)*(vFlip()?-1:1)*P.jumpM*(1+(P.lo_mom?.3*(P.mom||0):0))*(P.slow>0?.8:1)*(P.pjT>0?.894:1);P.gnd=false;P.jumps=P.maxJ-1}
   else if(P.jumps>0&&!P.sky){P.vy=-600*(vFlip()?-1:1)*P.jumpM*(1+(P.lo_mom?.3*(P.mom||0):0))*(P.pjT>0?.894:1);P.jumps--;if(P.lo_voidj)P.vjT=.8}
 }
 if(P.wings&&!frozen){const ay=((K.u||K.ju)?-1:0)+((K.d||K.jd)?1:0);P.vy=ay*240}else if(P.sky)P.vy=0;else P.vy+=1800*dt*(vFlip()?-1:1)*((G.gf&&G.gf.k==='low')?.45:1)*(G.tideHigh?.8:1)*((G.boss&&!G.boss.dead&&G.boss.d.ai==='sv0')?.8:1);
 const px0=P.x;P.x+=P.vx*dt;
 const w=pw();if(P.inf){if(P.x<-w/2)P.x=W+w/2;else if(P.x>W+w/2)P.x=-w/2}else if(G.sgWrap){if(P.x<WL-w/2)P.x=WR+w/2;else if(P.x>WR+w/2)P.x=WL-w/2}else P.x=clamp(P.x,WL+w/2,WR-w/2);
 for(const k of G.blocks||[]){if(k.st!=='land')continue;if(P.y>FLOOR-k.h+3&&P.x+w/2>k.x-k.w/2&&P.x-w/2<k.x+k.w/2){P.x=clamp(px0<k.x?k.x-k.w/2-w/2:k.x+k.w/2+w/2,WL+w/2,WR-w/2)}}
 if(G.poly&&!P.inf){const hw=Math.min(430,polyHW(P.y-ph()/2));P.x=clamp(P.x,450-hw+w/2,450+hw-w/2)}
 const prev=P.y;P.y+=P.vy*dt;P.gnd=false;
 if(!P.lo_sky)P.sky=false;
 if(P.lo_sky&&!frozen&&!vFlip()&&!P.wings){
  if(!P.sky&&P.airJ&&P.vy>=0&&P.y<FLOOR-8){P.sky=true;P.skyT=P.y;popText('☁️ Đạp Thiên',P.x,P.y-ph()-14,'#e0f2fe')}
  if(P.sky){if(jumpPressed)P.skyT=Math.max(ph()+10,P.skyT-110);if(K.d||K.jd)P.skyT=Math.min(FLOOR+40,P.skyT+300*dt);P.y+=(P.skyT-P.y)*Math.min(1,12*dt);P.vy=0}
 }else P.sky=false;
 if(vFlip()&&!P.wings){   /* trọng lực đảo: trần nhà thành 'sàn' */
   if(P.y<=ph()){P.y=ph();P.vy=0;P.gnd=true}else if(P.y>=FLOOR){P.y=FLOOR;P.vy=0}
 }else{
 if(P.y>=FLOOR){P.y=FLOOR;P.vy=0;P.gnd=true}
 if(P.wings&&P.y<ph()+6){P.y=ph()+6;if(P.vy<0)P.vy=0}
 if(P.vy>=0&&!P.wings){
   for(const[px,py,pwid]of G.map.pads||[]){if(prev<=py+1&&P.y>=py&&P.x+w/2>px&&P.x-w/2<px+pwid){P.y=py;P.vy=-640*1.3*P.jumpM;P.gnd=false;P.jumps=P.maxJ-1;P.padT=.35;beep(520,.14,.05,'triangle');popText('🍄',P.x,P.y-ph()-8,'#5eead4');break}}
   for(const k of G.blocks||[]){if(k.st!=='land')continue;const top=FLOOR-k.h;if(prev<=top+1&&P.y>=top&&P.x+w/2>k.x-k.w/2&&P.x-w/2<k.x+k.w/2){P.y=top;P.vy=0;P.gnd=true;break}}
   for(const[px,py,pwid]of G.map.plat){
     if(prev<=py+1&&P.y>=py&&P.x+w/2>px&&P.x-w/2<px+pwid){P.y=py;P.vy=0;P.gnd=true;break}
   }
 }
 }
 if(P.gnd){P.jumps=P.maxJ;P.sky=false;P.airJ=false}
 if(P.gnd&&Math.abs(P.vx)>10)P.walk+=dt*12;
 if(P.lo_step&&P.gnd&&Math.abs(P.vx)>10){P.stepA=(P.stepA||0)+Math.abs(P.vx)*dt;if(P.stepA>=700){P.stepA=0;P.ghostT=Math.max(P.ghostT||0,1);popText('👻 Vô ảnh',P.x,P.y-ph()-14,'#e2e8f0')}}
 // độc đốt: mỗi 2.5s gây 1 HP cho mỗi tầng
 if(P.poison.length){
   P.poison=P.poison.map(t=>t-dt).filter(t=>t>0);
   P.pt+=dt;
   if(P.pt>=2.5){P.pt=0;if(P.poison.length)damageHP(P.poison.length)}
 }else P.pt=0;
}

function step(dt){
 G.zeroF=false;const hp0=G.hp;step0(dt);if((P.lo_deal||P.lo_noble)&&G.mode==='playing'&&!G.zeroF&&G.hp>hp0)G.hp=hp0;
}
function step0(dt){
 {const was=G.timeStop>0;G.timeStop=Math.max(0,(G.timeStop||0)-dt);if(was&&G.timeStop<=0&&G.tempoPend){G.tempoPend=false;G.slowT=3;popText('⏳ Nhịp Chậm: đạn chậm 20%',P.x,P.y-90,'#93c5fd')}G.slowT=Math.max(0,(G.slowT||0)-dt)}
 G.t+=dt;G.timeLeft-=dt;
 if(G.timeLeft<=0&&G.boss&&G.boss.fight&&!G.boss.dead){G.timeLeft=0;if(!G.boss.enr){G.boss.enr=true;banner('🔥 BOSS NỔI GIẬN!')}}else if(G.timeLeft<=0){G.timeLeft=0;if(G.boss&&!G.boss.dead)bossWin();if(G.jack&&G.jack.left>0){G.jack.left--;if(G.jack.left===0){const w=G.jack.pool*2;SHOP.coins+=w;saveShop();updateCoinUI();banner('🎰 Nổ hũ: +'+w+' xu');G.jack=null}}if(G.betPrev!==undefined){const back=G.betPrev;G.betPrev=undefined;gainHP(back);banner('🎲 Đánh cược thắng: hoàn trả máu')}if(G.challengeRound){G.challengeRound=false;gainHP(10);banner('🏆 Thử thách thành công: +10 HP')}roundWinHook();mpWin();onWin();return openBonus()}
 if(G.round>=5){G.stormCD-=dt;if(G.stormCD<=0){G.storm=4;G.stormCD=rnd(12,18);banner('⚠️ BÃO ĐẠN!')}}
 G.storm=Math.max(0,G.storm-dt);G.flash=Math.max(0,G.flash-dt);G.glitch=Math.max(0,(G.glitch||0)-dt);G.shake=Math.max(0,G.shake-dt);
 G.bannerT=Math.max(0,G.bannerT-dt);
  evTick(dt);envHazardTick(dt);mapTick(dt);if(bossTick(dt))return;
 updPlayer(dt);
 spawnTick(dt);
 updBullets(dt);
 for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.life-=dt}
 G.parts=G.parts.filter(p=>p.life>0);
 for(const t of G.texts){t.y-=40*dt;t.life-=dt}
 G.texts=G.texts.filter(t=>t.life>0);
}

/* ============ DRAW ============ */
function drawBullet(b){
 const T=BT[b.type],c=T.c,x=b.x,y=b.y,r=b.r,t=G.t,al=T.alpha||1;
 const ang=Math.atan2(b.vy||0,b.vx||1);
 ctx.save();
 if(G.contrast)ctx.filter='brightness(0)';
 ctx.globalAlpha=al;
 if(b.tr){b.tr.forEach((p,i)=>{const k=i/b.tr.length;ctx.globalAlpha=k*.35*al;ctx.fillStyle=c;ctx.beginPath();ctx.arc(p[0],p[1],r*k*.8,0,7);ctx.fill()});ctx.globalAlpha=al}
 ctx.translate(x,y);
 const glow=(col,bl)=>{ctx.shadowColor=col;ctx.shadowBlur=bl};
 const dot=(rad,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,rad,0,7);ctx.fill()};
 switch(b.type){
  case 'vanlong':{   /* Vạn Long: rồng ma khí đỏ đen viền vàng uốn lượn */
   const d=Math.sign(b.vx)||1,hist=(b.th=b.th||[]);if(!b.tl||G.t-b.tl>.03){b.tl=G.t;hist.push([b.x,b.y]);if(hist.length>16)hist.shift()}
   ctx.restore();ctx.save();if(G.contrast)ctx.filter='brightness(0)';
   const n=hist.length;ctx.lineCap='round';ctx.lineJoin='round';
   if(n>1){for(let pass=0;pass<2;pass++){ctx.strokeStyle=pass?'#450a0a':'#fbbf24';ctx.shadowColor=pass?'transparent':'#f59e0b';ctx.shadowBlur=pass?0:8;for(let i=1;i<n;i++){const k=i/n;ctx.lineWidth=(pass?(3+k*13):(5+k*15));ctx.globalAlpha=.25+.75*k;ctx.beginPath();ctx.moveTo(hist[i-1][0],hist[i-1][1]);ctx.lineTo(hist[i][0],hist[i][1]);ctx.stroke()}}
    ctx.shadowBlur=0;ctx.fillStyle='#fbbf24';for(let i=2;i<n;i+=2){const k=i/n;ctx.globalAlpha=.9*k;ctx.beginPath();ctx.moveTo(hist[i][0]-2,hist[i][1]-7-k*6);ctx.lineTo(hist[i][0]+3,hist[i][1]-1);ctx.lineTo(hist[i][0]-5,hist[i][1]-2);ctx.fill()}}
   ctx.globalAlpha=1;ctx.translate(x,y);ctx.scale(d,1);ctx.shadowColor='#ef4444';ctx.shadowBlur=14;ctx.fillStyle='#450a0a';ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(-10,-11);ctx.quadraticCurveTo(10,-16,26,-4);ctx.lineTo(28,2);ctx.lineTo(14,3);ctx.lineTo(26,8);ctx.quadraticCurveTo(8,14,-10,11);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.shadowBlur=0;ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.moveTo(-4,-11);ctx.lineTo(-16,-24);ctx.lineTo(2,-13);ctx.fill();ctx.beginPath();ctx.moveTo(4,-12);ctx.lineTo(-6,-28);ctx.lineTo(10,-13);ctx.fill();
   ctx.fillStyle='#fef08a';ctx.shadowColor='#fde047';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(11,-4,2.8,0,7);ctx.fill();
   ctx.shadowBlur=0;ctx.fillStyle='#fecaca';ctx.beginPath();ctx.moveTo(22,1);ctx.lineTo(27,5);ctx.lineTo(20,4);ctx.fill();
   ctx.globalAlpha=.6;ctx.fillStyle='#ef4444';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(30+i*7+Math.sin(G.t*20+i)*2,Math.sin(G.t*16+i*2)*3,3-i*.7,0,7);ctx.fill()}
   break}
  case 'thienthu':{   /* bàn tay xương + ma khí lao tới */
   ctx.restore();ctx.save();if(G.contrast)ctx.filter='brightness(0)';
   const sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp;
   for(let i=7;i>=1;i--){ctx.globalAlpha=.28*(1-i/8);ctx.fillStyle=i%2?'#4c1d95':'#7f1d1d';ctx.beginPath();ctx.arc(x-ux*i*9,y-uy*i*9,r*(1-i*.08),0,7);ctx.fill()}
   ctx.globalAlpha=1;ctx.translate(x,y);ctx.rotate(ang);ctx.shadowColor='#8b5cf6';ctx.shadowBlur=12;ctx.fillStyle='#14081f';ctx.strokeStyle='#c4b5fd';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.ellipse(-2,0,r*.75,r*.62,0,0,7);ctx.fill();ctx.stroke();
   ctx.lineCap='round';for(let i=-2;i<=2;i++){const a=i*.34,w=Math.sin(G.t*14+i+b.age*5)*.12,L=r*(i===0?1.7:1.45);ctx.strokeStyle='#14081f';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(r*.45,i*3);ctx.lineTo(r*.45+Math.cos(a+w)*L,i*3+Math.sin(a+w)*L);ctx.stroke();ctx.strokeStyle='#e7e5e4';ctx.lineWidth=1.3;ctx.stroke()}
   ctx.shadowBlur=0;ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(-r*.2,0,2.2,0,7);ctx.fill();
   break}
  case 'vmine':{const v=b.vis===undefined?1:b.vis,p=1+.12*Math.sin(t*10+b.age*8);
   ctx.globalAlpha=v;glow('#a855f7',14*v);ctx.fillStyle='#4c1d95';ctx.beginPath();ctx.arc(0,0,r*p,0,7);ctx.fill();glow('transparent',0);
   ctx.strokeStyle='#d8b4fe';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*p,0,7);ctx.stroke();
   ctx.fillStyle='#f0abfc';ctx.beginPath();ctx.arc(0,0,r*.28,0,7);ctx.fill();
   if(v<.5){ctx.globalAlpha=.16+.08*Math.sin(t*25+b.x);ctx.strokeStyle='#c084fc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r*1.3,0);ctx.lineTo(r*1.3,0);ctx.moveTo(0,-r*1.3);ctx.lineTo(0,r*1.3);ctx.stroke()}   /* gợn nhiễu nhạt */
   if(b.life-b.age<=.3&&Math.floor(t*30)%2){ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r*1.35,0,7);ctx.stroke()}   /* lóe sáng 0.3s cuối */
   break}
  case 'vwarp':{glow('#e879f9',14);ctx.fillStyle='#f5d0fe';ctx.beginPath();ctx.ellipse(0,0,r*1.5,r*.8,0,0,7);ctx.fill();glow('transparent',0);ctx.strokeStyle='#a21caf';ctx.lineWidth=2;ctx.stroke();break}
  case 'vwell':{const on=b.age>.6,k=on?1:b.age/.6,rr=34*k,col=b.sg>0?'#a78bfa':'#f9a8d4';
   glow(col,18);ctx.fillStyle='#09040f';ctx.beginPath();ctx.arc(0,0,rr*.55,0,7);ctx.fill();glow('transparent',0);
   ctx.strokeStyle=col;ctx.lineWidth=2;for(let i=0;i<3;i++){const a0=t*(b.sg>0?-4:4)+i*2.094;ctx.beginPath();ctx.arc(0,0,rr*(.7+.1*i),a0,a0+1.6);ctx.stroke()}
   if(on){ctx.globalAlpha=.12;ctx.setLineDash([4,8]);ctx.beginPath();ctx.arc(0,0,260,0,7);ctx.stroke();ctx.setLineDash([])}
   break}
  case 'vslit':{const tl=b.age<b.tel,k=tl?b.age/b.tel:1,x1=b.x1-x,y1=b.y1-y,x2=b.x2-x,y2=b.y2-y;ctx.lineCap='round';
   if(tl){ctx.globalAlpha=.3+.35*k+.15*Math.sin(t*30*k);ctx.strokeStyle='#c084fc';ctx.lineWidth=2+k*3;glow('#a855f7',12);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    ctx.globalAlpha=.07+.12*k;ctx.lineWidth=b.hw*2;ctx.stroke()}
   else{const f=Math.max(0,1-(b.age-b.tel)/.4);ctx.globalAlpha=f;glow('#e879f9',24);ctx.strokeStyle='#e879f9';ctx.lineWidth=b.hw*2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    ctx.strokeStyle='#fdf4ff';ctx.lineWidth=b.hw*.7;ctx.stroke()}
   break}
  case 'rain': // giọt nước xanh
   glow(c,12);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(7,0,0,7);ctx.quadraticCurveTo(-7,0,0,-14);ctx.fill();
   ctx.fillStyle='#e0f7ff';ctx.beginPath();ctx.arc(-2,1,2,0,7);ctx.fill();break;
  case 'high': // đạn laser đỏ có tia lửa
   glow('#ef4444',14);ctx.rotate(ang);ctx.fillStyle='#fecaca';ctx.fillRect(-22,-2,44,4);
   ctx.fillStyle=c;ctx.fillRect(-14,-4,28,8);ctx.fillStyle='#fff';ctx.fillRect(4,-2,12,4);break;
  case 'roller': // quả gai sắt lăn
   glow('#fb923c',8);ctx.fillStyle='#3f3f46';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
   ctx.strokeStyle='#52525b';ctx.lineWidth=3;
   for(let i=0;i<8;i++){const a=i*Math.PI/4+t*6;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);ctx.lineTo(Math.cos(a)*(r+5),Math.sin(a)*(r+5));ctx.stroke()}
   dot(2.5,'#a1a1aa');break;
  case 'sine': // ruy băng năng lượng tím
   glow('#c084fc',14);dot(r*.8,c);ctx.globalAlpha=al*.5;dot(r*1.5,'#e9d5ff');break;
  case 'orb': // quả cầu vàng xoáy
   glow('#fde047',18);const gr=ctx.createRadialGradient(0,0,2,0,0,r*1.6);
   gr.addColorStop(0,'#fff7ad');gr.addColorStop(.5,'#facc15');gr.addColorStop(1,'rgba(250,204,21,0)');
   ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r*1.6,0,7);ctx.fill();
   glow('transparent',0);ctx.strokeStyle='#fef08a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.75,t*4,t*4+4.5);ctx.stroke();break;
  case 'homing': // ma trơi xanh có đầu lâu
   glow('#2dd4bf',16);ctx.fillStyle='#2dd4bf';ctx.beginPath();ctx.moveTo(0,-r*1.6);ctx.quadraticCurveTo(r*1.1,-r*.2,r*.6,r*.7);ctx.quadraticCurveTo(0,r*1.2,-r*.6,r*.7);ctx.quadraticCurveTo(-r*1.1,-r*.2,0,-r*1.6);ctx.fill();
   glow('transparent',0);ctx.fillStyle='#ecfeff';ctx.beginPath();ctx.arc(0,0,r*.55,0,7);ctx.fill();
   ctx.fillStyle='#0f766e';ctx.fillRect(-3,-2,2,2);ctx.fillRect(2,-2,2,2);break;
  case 'burst': // thiên thạch lửa
   glow('#f97316',14);ctx.rotate(ang);ctx.fillStyle='#f97316';ctx.beginPath();ctx.moveTo(-r*1.8,0);ctx.lineTo(-r*.5,-r*.9);ctx.lineTo(r*.5,-r*.9);ctx.lineTo(r*.9,0);ctx.lineTo(r*.5,r*.9);ctx.lineTo(-r*.5,r*.9);ctx.fill();
   glow('transparent',0);ctx.fillStyle='#7c2d12';dot(r*.35,'#7c2d12');break;
  case 'ray': // tia lửa tỏa ra từ thiên thạch
   glow('#fca5a5',8);ctx.rotate(ang);ctx.fillStyle='#fca5a5';ctx.fillRect(-10,-2,20,4);break;
  case 'splitter': // bong bóng pha lê nứt
   glow('#a78bfa',12);ctx.fillStyle='rgba(196,181,253,.7)';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
   glow('transparent',0);ctx.strokeStyle='#ede9fe';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
   ctx.beginPath();ctx.moveTo(-r*.6,-r*.2);ctx.lineTo(0,r*.2);ctx.lineTo(r*.5,-r*.4);ctx.stroke();break;
  case 'frag': // mảnh pha lê nhỏ
   glow('#a78bfa',8);ctx.rotate(t*5);ctx.fillStyle='#c4b5fd';ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.7,0);ctx.lineTo(0,r);ctx.lineTo(-r*.7,0);ctx.fill();break;
  case 'gravity': // khối kim loại có mũi tên xuống
   glow('#60a5fa',8);ctx.fillStyle='#64748b';ctx.fillRect(-r,-r,r*2,r*2);ctx.strokeStyle='#cbd5e1';ctx.lineWidth=2;ctx.strokeRect(-r,-r,r*2,r*2);
   glow('transparent',0);ctx.fillStyle='#e2e8f0';ctx.beginPath();ctx.moveTo(0,r*.6);ctx.lineTo(-r*.5,0);ctx.lineTo(r*.5,0);ctx.fill();ctx.fillRect(-r*.2,-r*.6,r*.4,r*.6);break;
  case 'accel': // mũi tên vàng tăng tốc
   glow('#facc15',12);ctx.rotate(ang);ctx.fillStyle='#facc15';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-6,-8);ctx.lineTo(-2,0);ctx.lineTo(-6,8);ctx.fill();
   ctx.globalAlpha=al*.5;ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(-18,0);ctx.lineTo(-6,4);ctx.fill();break;
  case 'boomerang': // lưỡi liềm xanh xoay
   glow('#38bdf8',16);ctx.rotate(t*10);ctx.strokeStyle='#38bdf8';ctx.lineWidth=5;ctx.lineCap='round';
   ctx.beginPath();ctx.arc(0,0,r*1.2,-1.2,1.2);ctx.stroke();ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*1.2,-1.1,1.1);ctx.stroke();break;
  case 'portal': // cổng xoáy xanh ngọc
   glow('#2dd4bf',16);ctx.rotate(t*6);ctx.strokeStyle='#2dd4bf';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r,0,4.8);ctx.stroke();
   ctx.strokeStyle='#ccfbf1';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.5,3,6.5);ctx.stroke();break;
  case 'ground_spike': break;
  case 'bomb': // quả bom đỏ có ngòi
   glow('#ef4444',6);ctx.fillStyle='#b91c1c';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
   glow('transparent',0);ctx.fillStyle='#fca5a5';ctx.fillRect(-r*.7,-2,r*1.4,3);
   ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(5,-r-6);ctx.stroke();
   ctx.fillStyle='#fbbf24';dot(2,'#fbbf24');break;
  case 'chain': // cầu sấm sét xanh
   glow('#38bdf8',18);dot(r,'#1d4ed8');glow('transparent',0);ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(-r*.5,-r*.2);ctx.lineTo(0,0);ctx.lineTo(-2,r*.4);ctx.lineTo(r*.4,r*.2);ctx.stroke();break;
  case 'frost': // bông hoa băng
   glow('#bae6fd',10);ctx.rotate(t*2);ctx.strokeStyle='#bae6fd';ctx.lineWidth=2;
   for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r*1.3);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-r*.7);ctx.lineTo(3,-r*.9);ctx.stroke()}
   glow('transparent',0);dot(r*.35,'#e0f2fe');break;
  case 'freeze': // tinh thể băng nhọn
   glow('#67e8f9',12);ctx.rotate(ang);ctx.fillStyle='#22d3ee';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-4,-6);ctx.lineTo(-10,0);ctx.lineTo(-4,6);ctx.fill();
   glow('transparent',0);ctx.fillStyle='#cffafe';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-2,-2);ctx.lineTo(-2,2);ctx.fill();break;
  case 'venom': // giọt độc xanh lá
   glow('#22c55e',12);ctx.fillStyle='#16a34a';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
   glow('transparent',0);ctx.fillStyle='#bbf7d0';ctx.beginPath();ctx.arc(-3,-3,2.5,0,7);ctx.fill();break;
  case 'blackhole': // xoáy tím đen
   glow('#7c3aed',20);const hg=ctx.createRadialGradient(0,0,4,0,0,40);hg.addColorStop(0,'#000');hg.addColorStop(.45,'#4c1d95');hg.addColorStop(1,'rgba(124,58,237,0)');
   ctx.fillStyle=hg;ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.fill();
   glow('transparent',0);ctx.strokeStyle='#a855f7';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,22,t*5,t*5+4);ctx.stroke();break;
  case 'phantom': // hồn ma mờ
   glow('#e2e8f0',10);ctx.fillStyle='#e2e8f0';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();break;
  case 'expanding': // cầu lửa đỏ có vòng lửa
   glow('#f97316',16);ctx.fillStyle='#dc2626';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
   glow('transparent',0);ctx.strokeStyle='#fb923c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r*1.25,0,7);ctx.stroke();
   ctx.fillStyle='#fde047';dot(r*.4,'#fde047');break;
  case 'laser':{ // tia dọc có khe hở
    glow('#ef4444',14);const g=b.gap,g2=Math.min(FLOOR,g+130);
    ctx.fillStyle='rgba(239,68,68,.85)';ctx.fillRect(-3,0,6,g);ctx.fillRect(-3,g2,6,FLOOR-g2);
    ctx.fillStyle='#fff';ctx.fillRect(-1,0,2,g);ctx.fillRect(-1,g2,2,FLOOR-g2);
    ctx.fillStyle='#fecaca';ctx.fillRect(-9,g-4,18,4);ctx.fillRect(-9,g2,18,4);break}
   case 'spike':{ // gai sàn trồi lên
    const h=spikeH(b);
    if(b.t<.45){ctx.fillStyle='rgba(239,68,68,.55)';ctx.fillRect(-16,-3,32,3)}
    if(h>0){glow('#e5e7eb',8);ctx.fillStyle='#e5e7eb';
      for(const k of[-10,0,10]){ctx.beginPath();ctx.moveTo(k-6,0);ctx.lineTo(k,-h*(k?.8:1));ctx.lineTo(k+6,0);ctx.fill()}}
    break}
   case 'bouncer':{glow('#a3e635',12);dot(r,c);glow('transparent',0);ctx.strokeStyle='#ecfccb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.6,t*8,t*8+3);ctx.stroke();break}
   case 'shock':{const sd=Math.sign(b.vx)||1;ctx.scale(sd,1);glow('#fbbf24',14);ctx.lineCap='round';
    ctx.strokeStyle='#f59e0b';ctx.lineWidth=7;ctx.beginPath();ctx.arc(-10,0,22,-1.15,1.15);ctx.stroke();
    ctx.strokeStyle='#fef3c7';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-10,0,22,-1.1,1.1);ctx.stroke();break}
   case 'meteor':{ctx.rotate(ang);glow('#7dd3fc',14);ctx.globalAlpha=.4;ctx.fillStyle='#7dd3fc';
    ctx.beginPath();ctx.moveTo(0,-r*.9);ctx.lineTo(-r*7,0);ctx.lineTo(0,r*.9);ctx.fill();ctx.globalAlpha=1;
    dot(r,'#e0f2fe');glow('transparent',0);dot(r*.5,'#fff');break}
   case 'stalac':{
    if(b.tel>0){ctx.translate(Math.sin(t*60)*1.5,0);ctx.globalAlpha=.3+.25*Math.sin(t*20);ctx.strokeStyle='#f87171';ctx.setLineDash([4,8]);ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(0,FLOOR-y);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1}
    ctx.fillStyle='#a1a1aa';ctx.beginPath();ctx.moveTo(-10,-30);ctx.lineTo(10,-30);ctx.lineTo(0,14);ctx.fill();
    ctx.fillStyle='#e4e4e7';ctx.beginPath();ctx.moveTo(-3,-30);ctx.lineTo(3,-30);ctx.lineTo(0,8);ctx.fill();break}
   case 'boulder':{ctx.rotate(b.rot);ctx.fillStyle='#78716c';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
    ctx.strokeStyle='#44403c';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#a8a29e';
    ctx.beginPath();ctx.arc(-9,-10,6,0,7);ctx.fill();ctx.beginPath();ctx.arc(10,7,8,0,7);ctx.fill();
    ctx.strokeStyle='#292524';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-4,4);ctx.lineTo(4,12);ctx.lineTo(0,r-2);ctx.moveTo(6,-14);ctx.lineTo(14,-6);ctx.stroke();break}
   case 'beam':{const a=b.age,L=-W/2+WL,R=W/2-(W-WR);
    if(a<1.2){ctx.globalAlpha=.25+.25*Math.sin(a*18);ctx.fillStyle=c;ctx.fillRect(L,-2,R-L,4);
      ctx.globalAlpha=.9;ctx.fillRect(L,-9,10,18);ctx.fillRect(R-10,-9,10,18)}
    else{ctx.globalAlpha=a<1.75?1:Math.max(0,(1.9-a)/.15);glow('#f43f5e',20);ctx.fillStyle=c;ctx.fillRect(L,-8,R-L,16);
      glow('transparent',0);ctx.fillStyle='#fff';ctx.fillRect(L,-3,R-L,6)}
    break}
   case 'pendulum':{ctx.strokeStyle='#64748b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.px-x,b.py-y);ctx.lineTo(0,0);ctx.stroke();
    ctx.fillStyle='#475569';ctx.beginPath();ctx.arc(b.px-x,b.py-y,6,0,7);ctx.fill();
    glow('#94a3b8',8);dot(r,'#334155');glow('transparent',0);ctx.strokeStyle='#94a3b8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
    for(let i=0;i<8;i++){const a=i*Math.PI/4+t;ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+6),Math.sin(a)*(r+6));ctx.stroke()}break}
   case 'mine':{const fast=b.fuse!==undefined;
    ctx.fillStyle='#374151';ctx.beginPath();ctx.arc(0,6,13,Math.PI,0);ctx.fill();ctx.fillStyle='#1f2937';ctx.fillRect(-13,6,26,4);
    ctx.fillStyle=Math.floor(t*(fast?14:3))%2?'#ef4444':'#7f1d1d';ctx.beginPath();ctx.arc(0,-3,3.5,0,7);ctx.fill();
    if(fast){ctx.strokeStyle='rgba(239,68,68,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,90,0,7);ctx.stroke()}break}
   case 'firezone':{const life=3-b.age;ctx.globalAlpha=Math.min(1,life*1.5)*(b.age<.15?b.age/.15:1);glow('#f97316',16);
    const g=ctx.createRadialGradient(0,0,4,0,0,80);g.addColorStop(0,'rgba(253,224,71,.55)');g.addColorStop(1,'rgba(239,68,68,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,80,24,0,Math.PI,2*Math.PI);ctx.fill();
    for(let i=-3;i<=3;i++){const h=24+12*Math.sin(t*14+i*1.7)+(3-Math.abs(i))*6;ctx.fillStyle=i%2?'#f97316':'#fb923c';
      ctx.beginPath();ctx.moveTo(i*20-9,0);ctx.quadraticCurveTo(i*20-3,-h*.6,i*20,-h);ctx.quadraticCurveTo(i*20+3,-h*.6,i*20+9,0);ctx.fill()}break}
   case 'sniper':{const a=b.age;
    if(a<1.6){ctx.strokeStyle=c;ctx.lineWidth=2;ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(0,-2,26,9,0,0,7);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-34,-2);ctx.lineTo(34,-2);ctx.moveTo(0,-14);ctx.lineTo(0,8);ctx.stroke();
      if(a>1.1){ctx.globalAlpha=.25+.2*Math.sin(a*40);ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-FLOOR);ctx.stroke();ctx.setLineDash([])}}
    else if(a<2.1){ctx.globalAlpha=Math.max(0,1-(a-1.6)/.5);glow('#f87171',22);ctx.fillStyle='#fecaca';ctx.fillRect(-22,-FLOOR,44,FLOOR);glow('transparent',0);ctx.fillStyle='#fff';ctx.fillRect(-8,-FLOOR,16,FLOOR)}
    break}
   case 'bolt':{ctx.translate(-x,-y);const a=b.age,st=a>1.1&&a<1.4,pts=b.pts;ctx.lineJoin='round';
    const path=()=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]))};
    if(a<1.1){ctx.globalAlpha=.15+.25*(Math.sin(a*30)>0?1:.3);ctx.strokeStyle='#fde68a';ctx.lineWidth=2;ctx.setLineDash([8,10]);path();ctx.stroke();ctx.setLineDash([]);
      const e=pts[pts.length-1];ctx.beginPath();ctx.ellipse(e[0],FLOOR-2,24,7,0,0,7);ctx.stroke()}
    else{ctx.globalAlpha=Math.max(0,Math.min(1,(1.5-a)/.1));glow('#fde047',24);ctx.strokeStyle='#fde047';ctx.lineWidth=st?10:4;path();ctx.stroke();
      glow('transparent',0);ctx.strokeStyle='#fff';ctx.lineWidth=st?4:2;path();ctx.stroke()}
    break}
   case 'nova':{const p=Math.max(0,b.next-b.age),pulse=1+.15*Math.sin(t*18);
    glow(c,20);dot(r*pulse,c);glow('transparent',0);dot(r*.5,'#fff1f2');
    ctx.strokeStyle=c;ctx.lineWidth=2;ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(0,0,r+6+p*60,0,7);ctx.stroke();
    ctx.globalAlpha=.8;for(let i=0;i<8;i++){const a2=b.rot+i*Math.PI/4+t*2;ctx.beginPath();ctx.moveTo(Math.cos(a2)*(r+2),Math.sin(a2)*(r+2));ctx.lineTo(Math.cos(a2)*(r+10),Math.sin(a2)*(r+10));ctx.stroke()}break}
   case 'doom':{glow('#fb923c',10);ctx.fillStyle='#fdba74';ctx.fillRect(-3,-90,6,90);glow('transparent',0);ctx.fillStyle='#fff';ctx.fillRect(-1,-90,2,90);break}
   case 'tstrike':{ctx.translate(-x,-y);const a=b.age,pts=b.pts,col=b.col;ctx.lineJoin='round';ctx.lineCap='round';
    const path=()=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]))};
    if(a<b.tel){const k=a/b.tel;ctx.globalAlpha=.25+.35*k+.1*Math.sin(a*40);ctx.strokeStyle=col;ctx.lineWidth=1.5+2*k;ctx.setLineDash([10,8]);
      ctx.beginPath();ctx.moveTo(b.x,0);ctx.lineTo(b.x,FLOOR);ctx.stroke();ctx.setLineDash([]);
      ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(b.x,FLOOR-2,12+34*k,5+6*k,0,0,7);ctx.stroke()}
    else{const f=Math.max(0,1-(a-b.tel)/.35);ctx.globalAlpha=f;glow(col,26);ctx.strokeStyle=col;ctx.lineWidth=14*f+4;path();ctx.stroke();
      glow('transparent',0);ctx.strokeStyle='#fff';ctx.lineWidth=5*f+1;path();ctx.stroke();ctx.fillStyle=col;ctx.globalAlpha=.3*f;ctx.fillRect(b.x-24,0,48,FLOOR)}
    break}
   case 'tpulse':{glow(b.col,14);ctx.fillStyle=b.col;ctx.beginPath();ctx.ellipse(0,0,18,9,0,0,7);ctx.fill();glow('transparent',0);
    ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,9,4,0,0,7);ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=1.5;for(let i=0;i<3;i++){const s=Math.sign(b.vx)||1;ctx.beginPath();ctx.moveTo(-s*(12+i*7),rnd(-6,6));ctx.lineTo(-s*(20+i*7),rnd(-8,8));ctx.stroke()}break}
   case 'tsnake':{glow('#fde047',16);dot(r,'#fde047');glow('transparent',0);dot(r*.45,'#fff');break}
   case 'lbeam':{const y1=b.by,y2=b.y2===undefined?b.by:b.y2;
    if(b.age<b.tel){ctx.globalAlpha=.25+.4*Math.pow(Math.sin(b.age*(14+30*b.age/b.tel)),2);ctx.strokeStyle='#f87171';ctx.lineWidth=1.5;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(WL,y1);ctx.lineTo(WR,y2);ctx.stroke();ctx.setLineDash([])}
    else if(b.age<b.tel+b.hold){glow('#ef4444',18);ctx.strokeStyle='#ef4444';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(WL,y1);ctx.lineTo(WR,y2);ctx.stroke();glow('transparent',0);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(WL,y1);ctx.lineTo(WR,y2);ctx.stroke()}
    break}
   case 'apulse':{const fl=b.ph===1&&Math.floor(b.t*14)%2===0;
    if(b.ph===2){ctx.strokeStyle='rgba(251,146,60,.5)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-Math.min(120,b.vy*.08));ctx.stroke()}
    if(b.ph===1){ctx.strokeStyle='rgba(248,113,113,.35)';ctx.lineWidth=1;ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,FLOOR-b.y);ctx.stroke();ctx.setLineDash([])}
    glow(fl?'#ef4444':'#fb923c',14);dot(r,fl?'#fecaca':'#fb923c');glow('transparent',0);dot(r*.45,fl?'#ef4444':'#fff7ed');break}
   case 'esph':{const k=b.age/b.life;glow('#38bdf8',18);dot(r+Math.sin(t*12)*1.5,'rgba(56,189,248,.55)');glow('transparent',0);dot(r*.55,'#e0f2fe');
    ctx.strokeStyle=`rgba(125,211,252,${.3+.5*k})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r+5+k*6,0,7);ctx.stroke();break}
   case 'espk':{glow('#7dd3fc',10);dot(r,'#7dd3fc');glow('transparent',0);dot(r*.45,'#fff');break}
   case 'pdrop':{glow('#a3e635',10);ctx.fillStyle='#a3e635';ctx.beginPath();ctx.moveTo(0,-r*2.2);ctx.quadraticCurveTo(r*1.1,-r*.2,0,r);ctx.quadraticCurveTo(-r*1.1,-r*.2,0,-r*2.2);ctx.fill();break}
   case 'bwave':{const d=Math.sign(b.vx)||1,hh=b.hh*1.15;ctx.scale(d,1);
    ctx.strokeStyle='rgba(17,17,17,.35)';ctx.lineWidth=2;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(-14,i*hh*.6);ctx.lineTo(-50-i*i*10,i*hh*.6);ctx.stroke()}
    glow('#b91c1c',12);ctx.fillStyle='#111';ctx.strokeStyle='#dc2626';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,-hh);ctx.quadraticCurveTo(40,0,-10,hh);ctx.quadraticCurveTo(12,0,-10,-hh);ctx.fill();ctx.stroke();break}
   case 'bfish':{ctx.rotate(Math.atan2(b.vy,b.vx));glow('#b91c1c',8);ctx.fillStyle='#111';ctx.strokeStyle='#dc2626';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(0,-6);ctx.lineTo(15,0);ctx.lineTo(0,6);ctx.closePath();ctx.fill();ctx.stroke();break}
   case 'bleaf':{const on=b.age>=b.tel,x0=-b.w/2;
    if(!on){ctx.globalAlpha=.25+.2*Math.sin(b.age*20);ctx.strokeStyle='#dc2626';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.strokeRect(x0,2,b.w,FLOOR-2);ctx.setLineDash([])}
    else{ctx.fillStyle='rgba(185,28,28,.10)';ctx.fillRect(x0,0,b.w,FLOOR);ctx.fillStyle='#b91c1c';
     for(let i=0;i<30;i++){const lx=x0+((i*53+b.age*(40+i%5*18))%b.w),ly=(i*97+b.age*(230+i%4*40))%FLOOR;ctx.save();ctx.translate(lx,ly);ctx.rotate(b.age*5+i);ctx.beginPath();ctx.ellipse(0,0,7,2.6,0,0,7);ctx.fill();ctx.restore()}}
    break}
   case 'bdust':{glow('#000',10);ctx.fillStyle='#1c1917';ctx.beginPath();ctx.ellipse(0,0,20,8,0,0,7);ctx.fill();ctx.fillStyle='#b91c1c';ctx.fillRect(-14,-3,28,2);
    for(let i=0;i<3;i++){ctx.fillStyle='#292524';ctx.beginPath();ctx.moveTo(-10+i*10,2);ctx.lineTo(-6+i*10,-12-i%2*5);ctx.lineTo(-2+i*10,2);ctx.fill()}break}
   case 'bfx':{const k=b.age/b.life;
    if(b.k==='tg'){ctx.globalAlpha=.35+.35*Math.sin(b.age*40);ctx.strokeStyle='#ef4444';ctx.lineWidth=2;ctx.setLineDash([12,9]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(b.dir*(b.dir>0?WR-b.x:b.x-WL),0);ctx.stroke();ctx.setLineDash([])}
    else if(b.k==='arc'){ctx.scale(b.dir,1);ctx.globalAlpha=1-k;glow('#dc2626',16);ctx.strokeStyle='#111';ctx.lineWidth=14*(1-k)+3;ctx.beginPath();ctx.arc(-10,0,64,-1.1,1.1);ctx.stroke();ctx.strokeStyle='#ef4444';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-10,0,68,-1.1,1.1);ctx.stroke()}
    else if(b.k==='ring'){ctx.globalAlpha=1-k;glow('#dc2626',14);ctx.strokeStyle='#111';ctx.lineWidth=9*(1-k)+2;ctx.beginPath();ctx.ellipse(0,0,40+70*k,9+7*k,0,0,7);ctx.stroke();ctx.strokeStyle='#ef4444';ctx.lineWidth=2;ctx.stroke()}
    else if(b.k==='zr'){ctx.fillStyle=`rgba(239,68,68,${.12+.2*Math.sin(b.age*50)**2})`;ctx.fillRect(-b.w/2,-b.h/2,b.w,b.h)}
    else if(b.k==='rl'){ctx.globalAlpha=.3+.3*Math.sin(b.age*40);ctx.strokeStyle='#ef4444';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(b.x0-b.x,0);ctx.lineTo(b.x1-b.x,0);ctx.stroke()}
    break}
   case 'eshot':{const col={ice:'#38bdf8',poison:'#22c55e',spore:'#bef264',fire:'#fb923c',void:'#c084fc',light:'#fde047'}[b.el]||'#fff';
    if(b.el==='ice'){ctx.rotate(Math.atan2(b.vy,b.vx));glow(col,12);ctx.fillStyle='#e0f2fe';ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r*1.6,0);ctx.lineTo(0,-r*.8);ctx.lineTo(r*1.8,0);ctx.lineTo(0,r*.8);ctx.closePath();ctx.fill();ctx.stroke()}
    else if(b.el==='light'){ctx.rotate(Math.atan2(b.vy,b.vx));glow(col,16);ctx.strokeStyle='rgba(253,224,71,.4)';ctx.lineWidth=r*1.4;ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(0,0);ctx.stroke();dot(r,col);glow('transparent',0);dot(r*.5,'#fff')}
    else if(b.el==='spore'){ctx.globalAlpha=.55+.15*Math.sin(b.age*5);glow(col,14);dot(r,col);glow('transparent',0);ctx.globalAlpha=.9;dot(r*.4,'#f7fee7');ctx.strokeStyle='#d9f99d';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r+3+Math.sin(b.age*6)*2,0,7);ctx.stroke()}
    else if(b.el==='fire'){const hue=(b.age*260)%360;glow(`hsl(${hue},95%,60%)`,16);dot(r,`hsl(${hue},95%,60%)`);glow('transparent',0);dot(r*.5,'#fff7ed')}
    else if(b.el==='void'){glow(col,14);dot(r,'#7e22ce');glow('transparent',0);ctx.strokeStyle='#e9d5ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.65,b.age*8,b.age*8+4);ctx.stroke()}
    else{glow(col,10);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,-r*2);ctx.quadraticCurveTo(r*1.1,-r*.2,0,r);ctx.quadraticCurveTo(-r*1.1,-r*.2,0,-r*2);ctx.fill();glow('transparent',0);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(-1,-r,2,r*.8)}
    break}
   case 'efx':{ctx.globalAlpha=.35+.5*Math.abs(Math.sin(b.age*45));ctx.strokeStyle='#facc15';ctx.lineWidth=1.8;ctx.setLineDash([8,7]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(b.x1-b.x,b.y1-b.y);ctx.stroke();ctx.setLineDash([]);break}
   case 'swb':case 'swr':{const a=b.ang!==undefined?b.ang:1.5708,L=r*3.4;ctx.rotate(a);if(b.hold>0)ctx.globalAlpha=.55+.35*Math.sin(b.age*20);
    glow(b.col,12);ctx.fillStyle=b.col;ctx.beginPath();ctx.moveTo(L,0);ctx.lineTo(-L*.15,-r*.5);ctx.lineTo(-L*.65,0);ctx.lineTo(-L*.15,r*.5);ctx.closePath();ctx.fill();
    glow('transparent',0);ctx.fillStyle='#fff';ctx.fillRect(-L*.15,-1,L*.95,2);ctx.fillStyle='#f59e0b';ctx.fillRect(-L*.72,-r*.8,3,r*1.6);break}
   case 'swm':{const u=Math.min(1,b.age/b.life);ctx.globalAlpha=.3+.5*u*Math.abs(Math.sin(b.age*(14+20*u)));
    if(b.k==='col'){ctx.fillStyle='rgba(239,68,68,.28)';ctx.fillRect(-b.w/2,0,b.w,b.len);ctx.strokeStyle='#fca5a5';ctx.lineWidth=2;ctx.setLineDash([12,8]);ctx.strokeRect(-b.w/2,0,b.w,b.len);ctx.setLineDash([]);ctx.fillStyle='rgba(239,68,68,.55)';ctx.beginPath();ctx.ellipse(0,FLOOR,b.w/2,9,0,0,7);ctx.fill()}
    else if(b.k==='row'){ctx.strokeStyle='#f87171';ctx.lineWidth=3;ctx.setLineDash([14,10]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(b.len,0);ctx.stroke();ctx.setLineDash([])}
    else{ctx.strokeStyle='#f87171';ctx.lineWidth=2;ctx.setLineDash([6,9]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,b.len);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(239,68,68,.5)';ctx.beginPath();ctx.ellipse(0,b.len,22,5,0,0,7);ctx.fill()}break}
   case 'pbl':{const bn=b.burn;ctx.rotate(Math.atan2(b.vy,b.vx));glow(bn?'#f97316':'#fbbf24',12);ctx.fillStyle=bn?'rgba(249,115,22,.45)':'rgba(253,224,71,.4)';ctx.beginPath();ctx.moveTo(-r*3.2,0);ctx.lineTo(0,-r*.9);ctx.lineTo(0,r*.9);ctx.closePath();ctx.fill();dot(r,bn?'#ea580c':'#f59e0b');glow('transparent',0);dot(r*.5,bn?'#fef3c7':'#fffbeb');break}
   case 'pps':{const bn=b.burn;glow(bn?'#f97316':'#fbbf24',12);dot(r,bn?'#ea580c':'#d97706');glow('transparent',0);ctx.strokeStyle=bn?'#fed7aa':'#fde68a';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(0,0,r*.7,b.age*9,b.age*9+4);ctx.stroke();dot(r*.3,'#fff7ed');break}
   case 'pbo':{const pu=1+.08*Math.sin(b.age*20),g=ctx.createRadialGradient(0,0,2,0,0,r*pu);g.addColorStop(0,'#fff7ed');g.addColorStop(.45,b.sun?'#fb923c':'#fcd34d');g.addColorStop(1,b.sun?'#b91c1c':'#b45309');glow(b.sun?'#ef4444':'#fbbf24',22);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*pu,0,7);ctx.fill();glow('transparent',0);ctx.strokeStyle='#22d3ee';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,r*.85,b.age*6+i*2.1,b.age*6+i*2.1+1.2);ctx.stroke()}break}
   case 'pwv':{const col=b.burn?'#fb923c':'#a78bfa',col2=b.burn?'#fde68a':'#67e8f9';ctx.scale(b.d,1);glow(col,14);ctx.lineWidth=3.5;for(let i=0;i<3;i++){ctx.strokeStyle=i%2?col2:col;ctx.globalAlpha=1-i*.22;ctx.beginPath();ctx.ellipse(-i*11,0,12+i*2,r+2-i*3,0,-1.45,1.45);ctx.stroke()}break}
   case 'pmk':{const u=Math.min(1,b.age/b.life);ctx.globalAlpha=.35+.5*u*Math.abs(Math.sin(b.age*(12+16*u)));
    if(b.k==='aim'){ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.setLineDash([8,7]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(b.x1-b.x,b.y1-b.y);ctx.stroke();ctx.setLineDash([])}
    else{ctx.strokeStyle='#67e8f9';ctx.fillStyle='rgba(167,139,250,.3)';ctx.lineWidth=3;for(let i=1;i<=2;i++){ctx.beginPath();ctx.ellipse(0,0,24*i*(.5+u*.5),6*i,0,0,7);i===1?ctx.fill():ctx.stroke()}}break}
   case 'ngpill':{const col=NG_COL[b.kind]||'#fff',k=b.age;glow(col,16);ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,11+Math.sin(k*6),0,7);ctx.fill();glow('transparent',0);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,11,k*3,k*3+4.2);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(-3,-4,3,0,7);ctx.fill();ctx.font='11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(NG_ICO[b.kind]||'',0,1);break}
   case 'ntg':{ctx.save();ctx.lineCap='round';ctx.shadowColor='#fb7185';ctx.shadowBlur=10;ctx.strokeStyle='#9f1239';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(b.ox-b.x,b.oy-b.y);ctx.lineTo(0,0);ctx.stroke();ctx.strokeStyle='#fb7185';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(b.ox-b.x,b.oy-b.y);ctx.lineTo(0,0);ctx.stroke();ctx.strokeStyle='#fecdd3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.ox-b.x,b.oy-b.y-2);ctx.lineTo(0,-2);ctx.stroke();ctx.fillStyle='#e11d48';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.fillStyle='#fecdd3';ctx.beginPath();ctx.arc(-3,-3,3,0,7);ctx.fill();ctx.restore();break}
   case 'nwb':{ctx.rotate(b.age*2.2);const R=r;glow('#c4b5fd',14);ctx.fillStyle='rgba(192,132,252,.22)';ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.strokeStyle='#f5f3ff';ctx.lineWidth=1.8;for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R);ctx.stroke()}for(const k of[.35,.65,1]){ctx.beginPath();for(let i=0;i<=8;i++){const a=i*Math.PI/4,rr=R*k*(i%2?.88:1);i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.stroke()}break}
   case 'nsn':{const col=NG_COL[b.kind]||'#2dd4bf',a=Math.atan2(b.vy,b.vx);ctx.rotate(a);glow(col,16);ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.moveTo(-r*5,0);ctx.lineTo(0,-r*.8);ctx.lineTo(0,r*.8);ctx.closePath();ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(r*1.8,0);ctx.quadraticCurveTo(0,-r*1.1,-r*1.6,0);ctx.quadraticCurveTo(0,r*1.1,r*1.8,0);ctx.fill();glow('transparent',0);ctx.fillStyle='#ecfeff';ctx.beginPath();ctx.ellipse(r*.4,0,r*.8,r*.3,0,0,7);ctx.fill();break}
   case 'nmk':{const u=Math.min(1,b.age/b.life);ctx.globalAlpha=.4+.5*Math.abs(Math.sin(b.age*(14+18*u)));ctx.strokeStyle=b.col||'#fff';
    if(b.k==='ring'){ctx.fillStyle=b.col;ctx.globalAlpha*=.35;ctx.lineWidth=3;for(let i=1;i<=2;i++){ctx.beginPath();ctx.ellipse(0,0,30*i*(.5+u*.5),7*i,0,0,7);i===1?ctx.fill():ctx.stroke()}}
    else{ctx.lineWidth=2.5;ctx.setLineDash([9,7]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(b.x1-b.x,b.y1-b.y);ctx.stroke();ctx.setLineDash([])}break}
   case 'nshot':{glow('#fb7185',10);dot(r,'#fb7185');glow('transparent',0);dot(r*.45,'#fff1f2');break}
  case 'heart':glow('#f472b6',14);ctx.fillStyle='#f472b6';ctx.beginPath();ctx.moveTo(0,r*.9);ctx.bezierCurveTo(-r*1.6,-r*.2,-r*.6,-r*1.4,0,-r*.4);ctx.bezierCurveTo(r*.6,-r*1.4,r*1.6,-r*.2,0,r*.9);ctx.fill();glow('transparent',0);break;
     case 'bghost':{ctx.globalAlpha=b.age<.4?.8-(b.age/.4)*.5:.32+.08*Math.sin(b.age*9);ctx.rotate(b.age*3);ctx.strokeStyle=b.sp?'#67e8f9':(G.round>=8&&b.age>.9?'#fda4af':'#e5e7eb');ctx.lineWidth=2;ctx.beginPath();
    if(b.s===0){ctx.moveTo(0,-r);ctx.lineTo(r,r);ctx.lineTo(-r,r);ctx.closePath()}else if(b.s===1)ctx.rect(-r*.8,-r*.8,r*1.6,r*1.6);else{ctx.moveTo(0,-r*1.2);ctx.lineTo(r,0);ctx.lineTo(0,r*1.2);ctx.lineTo(-r,0);ctx.closePath()}ctx.stroke();break}
   case 'bswell':{const tel=b.tel||.9;
    if(b.age<tel){ctx.globalAlpha=.4+.3*Math.sin(b.age*16);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(0,0,b.mx,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.9;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill()}
    else{ctx.fillStyle='rgba(226,232,240,.35)';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke()}break}
   case 'bbounce':glow('#22d3ee',16);dot(r,'#a5f3fc');break;
   case 'zegg':case 'zdreg':case 'ztank':case 'zbounce':case 'zgol':case 'gsweep':case 'brood':drawZSprite(b);break;
   case 'jclone':drawJClone(b);break;
    case 'dfire':{const fl=1+.12*Math.sin(t*30+x);ctx.globalAlpha=al;const g=ctx.createRadialGradient(0,0,1,0,0,r*2.2*fl);g.addColorStop(0,'rgba(254,249,195,1)');g.addColorStop(.35,'rgba(251,146,60,.95)');g.addColorStop(1,'rgba(220,38,38,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*2.2*fl,0,7);ctx.fill();ctx.fillStyle='#fef9c3';ctx.beginPath();ctx.arc(0,0,r*.45,0,7);ctx.fill();ctx.globalAlpha=1;break}
   case 'ink':{const pu=1+.1*Math.sin(t*5+y);ctx.globalAlpha=al;ctx.fillStyle='#1e1b4b';ctx.beginPath();ctx.arc(0,0,r*pu,0,7);ctx.fill();ctx.strokeStyle='#22d3ee';ctx.lineWidth=2.5;ctx.shadowColor='#22d3ee';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(0,0,r*pu,0,7);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(-r*.3,-r*.3,r*.22,0,7);ctx.fill();ctx.globalAlpha=1;break}
   case 'blood':{ctx.globalAlpha=al;const g=ctx.createRadialGradient(-r*.3,-r*.3,1,0,0,r*1.4);g.addColorStop(0,'#fca5a5');g.addColorStop(.5,'#b91c1c');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.4,0,7);ctx.fill();ctx.fillStyle='#7f1d1d';ctx.beginPath();ctx.moveTo(0,-r*1.6);ctx.quadraticCurveTo(r*.6,-r*.4,0,-r*.1);ctx.quadraticCurveTo(-r*.6,-r*.4,0,-r*1.6);ctx.fill();ctx.globalAlpha=1;break}
   case 'cardlaser':glow('#22d3ee',10);ctx.rotate(b.rot||0);ctx.fillStyle='#ecfeff';ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(9,0);ctx.lineTo(0,14);ctx.lineTo(-9,0);ctx.closePath();ctx.fill();glow('transparent',0);break;
   case 'boomerang':glow('#fde047',12);ctx.rotate(b.rot||0);ctx.fillStyle='#fefce8';ctx.fillRect(-16,-22,32,44);ctx.fillStyle='#111827';ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillText('\u2660',0,8);glow('transparent',0);break;
   case 'diceray':glow('#f87171',10);ctx.strokeStyle='#fca5a5';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-(b.vx||0)*.05,-(b.vy||0)*.05);ctx.lineTo((b.vx||0)*.05,(b.vy||0)*.05);ctx.stroke();glow('transparent',0);break;
   case 'card':ctx.rotate(b.rot||0);glow('#fff',8);ctx.fillStyle='#f8fafc';ctx.fillRect(-7,-10,14,20);glow('transparent',0);ctx.fillStyle=b.red?'#dc2626':'#111827';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.red?'♥':'♠',0,1);break;
   case 'dice':{ctx.rotate(b.rot||0);glow('#fff',6);ctx.fillStyle='#f1f5f9';ctx.fillRect(-r,-r,2*r,2*r);glow('transparent',0);ctx.fillStyle='#b91c1c';
    const PIP={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
    for(const[a,d2]of PIP[b.v||1]){ctx.beginPath();ctx.arc(a*r*.55,d2*r*.55,r*.17,0,7);ctx.fill()}break}
   case 'coin':ctx.scale(Math.max(.15,Math.abs(Math.cos(t*8+(b.ph||0)))),1);glow('#fde047',10);ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();glow('transparent',0);ctx.strokeStyle='#a16207';ctx.lineWidth=2;ctx.stroke();break;
   case 'icicle':{if(!b.fall)ctx.translate(Math.sin(t*50)*(Math.abs(b.x-P.x)<90?2:0),0);glow('#7dd3fc',10);ctx.fillStyle='#bae6fd';ctx.strokeStyle='#38bdf8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r,-r*1.8);ctx.lineTo(r,-r*1.8);ctx.lineTo(0,r*1.5);ctx.closePath();ctx.fill();ctx.stroke();break}
   case 'sinspike':ctx.rotate(Math.atan2(b.vy,b.vx));glow('#22c55e',10);ctx.fillStyle='#14532d';ctx.strokeStyle='#4ade80';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-10,-6);ctx.lineTo(-6,0);ctx.lineTo(-10,6);ctx.closePath();ctx.fill();ctx.stroke();break;
   case 'sinshard':ctx.rotate((b.age||0)*4);glow('#fbbf24',8);ctx.fillStyle='#fcd34d';ctx.beginPath();ctx.moveTo(0,-r*1.6);ctx.lineTo(r,0);ctx.lineTo(0,r*1.6);ctx.lineTo(-r,0);ctx.closePath();ctx.fill();break;
   case 'sinfire':glow('#d946ef',14);dot(r,'#f0abfc');break;
   case 'sinorb':glow('#64748b',16);ctx.fillStyle='#0b0b12';ctx.strokeStyle='#64748b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();break;
   case 'sinshade':glow('#22c55e',14);dot(r,'#14532d');break;
   case 'yukibloom':{ctx.rotate(b.age*.6);glow('#bae6fd',14);ctx.strokeStyle='#e0f2fe';ctx.lineWidth=3;ctx.lineCap='round';for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r);ctx.moveTo(0,-r*.6);ctx.lineTo(-r*.25,-r*.85);ctx.moveTo(0,-r*.6);ctx.lineTo(r*.25,-r*.85);ctx.stroke()}break}
   case 'yukiicicle':{if(!b.fall){ctx.translate(Math.sin(t*50)*2,0);ctx.strokeStyle='rgba(186,230,253,.35)';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(0,r);ctx.lineTo(0,FLOOR-b.y);ctx.stroke();ctx.setLineDash([])}
    glow('#7dd3fc',10);ctx.fillStyle='#e0f2fe';ctx.strokeStyle='#38bdf8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r,-r*1.8);ctx.lineTo(r,-r*1.8);ctx.lineTo(0,r*1.6);ctx.closePath();ctx.fill();ctx.stroke();break}
   case 'yukishard':glow('#7dd3fc',8);ctx.fillStyle='#bae6fd';ctx.beginPath();ctx.moveTo(-r*1.3,r*.6);ctx.lineTo(0,-r);ctx.lineTo(r*1.3,r*.6);ctx.closePath();ctx.fill();break;
   case 'svacid':{glow('#84cc16',16);ctx.fillStyle='#65a30d';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();glow('transparent',0);ctx.fillStyle='#bef264';ctx.beginPath();ctx.arc(-r*.3,-r*.3,r*.45,0,7);ctx.fill();ctx.fillStyle='#ecfccb';ctx.beginPath();ctx.arc(-r*.4,-r*.4,r*.18,0,7);ctx.fill();break}
   case 'svpod':{const open=b.age>b.life-.55,sk=open?Math.sin(t*70)*2.5:0;ctx.translate(sk,0);ctx.rotate(Math.sin(b.age*2+b.ph)*.15);glow(open?'#ef4444':'#a3e635',open?16:8);
    ctx.fillStyle='#cbd5e1';ctx.strokeStyle='#64748b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,12,19,0,0,7);ctx.fill();ctx.stroke();glow('transparent',0);
    ctx.fillStyle=open&&Math.floor(t*14)%2?'#ef4444':'#4ade80';ctx.beginPath();ctx.arc(0,-2,6,0,7);ctx.fill();ctx.strokeStyle='#475569';ctx.beginPath();ctx.moveTo(-12,6);ctx.lineTo(12,6);ctx.stroke();break}
   case 'svlarva':{const dr=Math.sign(b.vx)||1;glow('#4ade80',8);ctx.fillStyle='#0f172a';ctx.strokeStyle='#22c55e';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,12,7,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#4ade80';ctx.beginPath();ctx.arc(dr*7,-2,2.5,0,7);ctx.fill();ctx.lineWidth=1.5;for(let i=-1;i<=1;i++){const l=Math.sin(t*40+i*2)*3;ctx.beginPath();ctx.moveTo(i*5,5);ctx.lineTo(i*5+l,10);ctx.stroke()}break}
   case 'bkwave':{const d=b.vx>0?1:-1;ctx.scale(d,1);glow('#fb923c',14);ctx.fillStyle='rgba(251,146,60,.85)';ctx.beginPath();ctx.arc(-14,0,40,-1,1);ctx.arc(-4,0,32,1,-1,true);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(254,240,138,.9)';ctx.beginPath();ctx.arc(-10,0,36,-.6,.6);ctx.arc(-4,0,31,.6,-.6,true);ctx.closePath();ctx.fill();break}
  case 'bkthorn':{ctx.rotate(ang);glow('#fca5a5',8);ctx.fillStyle='#fecaca';ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-7,-5);ctx.lineTo(-3,0);ctx.lineTo(-7,5);ctx.closePath();ctx.fill();break}
  case 'svring':{ctx.translate(0,0);const gw=b.gw,a0=b.gap+gw,a1=b.gap-gw+Math.PI*2,fa=clamp(1.2-b.rad/640,.35,1);
    ctx.globalAlpha=fa;glow('#4ade80',18);ctx.strokeStyle='#86efac';ctx.lineWidth=9;ctx.beginPath();ctx.arc(0,0,b.rad,a0,a1);ctx.stroke();
    glow('transparent',0);ctx.strokeStyle='#fb923c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,b.rad,a0,a1);ctx.stroke();break}
   case 'vorb':{glow('#ef4444',16);dot(r,'#991b1b');glow('transparent',0);ctx.fillStyle='#fecaca';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(-r*.3,-r*.3,r*.3,0,7);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle='#ef4444';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r+3+Math.sin(t*14)*1.5,0,7);ctx.stroke();break}
    case 'sgacc':{const gold=b.k==='gold',col=gold?'#fbbf24':'#38bdf8',len=gold?(b.go?70:0):(b.br?0:46);
   if(gold&&!b.go){const k=b.age/.4;ctx.strokeStyle='rgba(253,224,71,'+(.3+.5*k)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r+3+12*(1-k),0,7);ctx.stroke()}
   if(b.fl>0){ctx.strokeStyle='rgba(255,251,235,'+(b.fl*3)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r+26*(.25-b.fl)*4,0,7);ctx.stroke()}
   if(!gold&&b.br){for(let i=0;i<3;i++){const rr=r+((t*26+i*10)%30);ctx.strokeStyle='rgba(125,211,252,'+(1-(rr-r)/30)*.7+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,rr,0,7);ctx.stroke()}}
   ctx.rotate(ang);if(len){const g=ctx.createLinearGradient(-len,0,0,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,col);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(0,-r*.55);ctx.lineTo(0,r*.55);ctx.fill()}
   glow(col,14);ctx.fillStyle=gold?'#fde68a':'#e0f2fe';ctx.beginPath();ctx.ellipse(0,0,r*1.35,r*.72,0,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(r*.2,0,r*.7,r*.36,0,0,7);ctx.fill();break}
  case 'sgbomb':{const R=105,left=Math.max(0,b.fuse),k=1-left/3;ctx.save();ctx.globalAlpha=.1+(k>.66?.12*(1+Math.sin(t*18)):.05);ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle=k>.66?'#fecaca':'#fbbf24';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,R-8,-1.5708,-1.5708+6.283*k);ctx.stroke();ctx.restore();
   glow('#f59e0b',12);dot(17,'#fde68a');glow('transparent',0);dot(13,'#1c1917');ctx.fillStyle='#fbbf24';ctx.fillRect(-3,-24,6,7);ctx.fillStyle='#fde68a';ctx.font='bold 15px Segoe UI,Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.age<.5?'':Math.ceil(left),0,1);break}
   default: dot(r,c);
 }
 ctx.restore();
 // trạng thái nổ của bom/điện
 if(b.boom>0){ctx.save();ctx.globalAlpha=Math.min(1,b.boom*2);ctx.strokeStyle=b.type==='chain'?'#38bdf8':'#f97316';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,110*(1-b.boom/.35*.4),0,7);ctx.stroke();ctx.restore()}
}

const SKINS=CONTENT.skins.map(s=>{const im=new Image();im.src=s.img;return Object.assign({},s,{img:()=>im})});
const SPR=SKINS[0].img();
const MAPIMG={};
MAPS.forEach(m=>{if(m.bg){const im=new Image();im.src=m.bg;MAPIMG[m.id]=im}});
// Mapping 23 frame (đánh số từ 1, đọc theo hàng)
const ANIM={idle:[1,2],run:[5,6,7,8,9,10,11,12,13],jump:[15],fall:[17],land:[14],crouch:[18,19,20],dash:[21],hurt:[22],stun:[23]};
function animState(){
 if(P.inv>(P.delay?1.85:0.85))return 'hurt';
 if(P.frozen>0||P.para>0||P.ngT>0)return 'stun';
 if(P.dash>0)return 'dash';
 if(P.cr)return 'crouch';
 if(!P.gnd)return P.vy<0?'jump':'fall';
 if(Math.abs(P.vx)>10)return 'run';
 return 'idle';
}
/* ============ HIỆU ỨNG SKIN (fx) ============
   Không lưu trạng thái: mọi hạt đều tính từ G.t nên không tốn bộ nhớ, không rò rỉ.
   moon = Thủy Thủ Mặt Trăng · puddle = Heo Peppa · cards = Thủ Lĩnh Thẻ Bài · beach = Tiệc Bãi Biển
   'back' vẽ trước sprite, 'front' vẽ sau sprite. Khi trọng lực bị đảo, hiệu ứng tự lật theo (up). */
const fxH=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function fxStar(x,y,r,col,al){ctx.save();ctx.globalAlpha=al;ctx.fillStyle=col;ctx.beginPath();
 ctx.moveTo(x,y-r);ctx.lineTo(x+r*.28,y-r*.28);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.28,y+r*.28);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.28,y+r*.28);ctx.lineTo(x-r,y);ctx.lineTo(x-r*.28,y-r*.28);ctx.closePath();ctx.fill();ctx.restore()}
function fxDrops(cols,st,gy,up){   /* giọt bắn phía sau khi chạy, rơi từ chân khi ở trên không */
 const cx=P.x,n=7;ctx.save();
 if(st==='run'||st==='dash'){
  for(let i=0;i<n;i++){const t=(G.t*2.2+i/n)%1,x=cx-P.face*(8+t*58)+(fxH(i)-.5)*8,y=gy+up*Math.sin(t*Math.PI)*(9+15*fxH(i+3));
   ctx.globalAlpha=(1-t*.75);ctx.fillStyle=cols[i%cols.length];ctx.beginPath();ctx.arc(x,y,2.4-t*1.1,0,7);ctx.fill()}
 }else if(!P.gnd){
  for(let i=0;i<5;i++){const t=(G.t*1.7+i/5)%1,x=cx+(fxH(i+7)-.5)*pw()*.8,y=gy-up*(2+t*26);
   ctx.globalAlpha=(1-t);ctx.fillStyle=cols[i%cols.length];ctx.beginPath();ctx.arc(x,y,2.1,0,7);ctx.fill()}
 }
 ctx.restore()}
function fxFall(items,cols,up,gy,kind){   /* vật rơi nhẹ quanh nhân vật (cánh hoa, hoa giấy) */
 const cx=P.x,H=ph();
 for(let i=0;i<items;i++){const t=(G.t*(kind==='petal'?.42:.33)+i/items)%1,x=cx+(fxH(i+9)-.5)*pw()*2.6+Math.sin(G.t*2.3+i)*7,y=gy+up*H*1.15*(1-t);
  ctx.save();ctx.translate(x,y);ctx.rotate(G.t*(2+fxH(i))+i);ctx.globalAlpha=Math.min(1,(1-t)*1.6)*.9;ctx.fillStyle=cols[i%cols.length];
  if(kind==='petal'){ctx.beginPath();ctx.ellipse(0,0,3.6,2,0,0,7);ctx.fill()}else ctx.fillRect(-2.2,-1.2,4.4,2.4);
  ctx.restore()}}
/* Cổ tự: ký tự phù văn nét thẳng tự sinh (không phụ thuộc font) */
function fxRune(x,y,s,seed,col,al){ctx.save();ctx.translate(x,y);ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();
 const n=3+Math.floor(fxH(seed)*3);for(let k=0;k<n;k++){const a=Math.floor(fxH(seed*13+k*5)*4)*Math.PI/4,ox=(fxH(seed*3+k)-.5)*s*.7,oy=(fxH(seed*5+k)-.5)*s*.7,l=s*(.35+.4*fxH(seed+k*9));
  ctx.moveTo(ox-Math.cos(a)*l/2,oy-Math.sin(a)*l/2);ctx.lineTo(ox+Math.cos(a)*l/2,oy+Math.sin(a)*l/2)}
 ctx.stroke();ctx.restore()}
/* Quạ đen: thân + cánh vỗ */
function fxCrow(x,y,s,flap,dir,al){ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.globalAlpha=al;ctx.fillStyle='#0b0b12';
 ctx.beginPath();ctx.ellipse(0,0,s,s*.42,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(s*.85,-s*.12,s*.3,0,7);ctx.fill();
 ctx.beginPath();ctx.moveTo(s*1.1,-s*.18);ctx.lineTo(s*1.55,-s*.06);ctx.lineTo(s*1.1,-s*.02);ctx.fill();
 ctx.beginPath();ctx.moveTo(-s*.9,0);ctx.lineTo(-s*1.7,s*.25);ctx.lineTo(-s*.9,s*.3);ctx.fill();
 ctx.beginPath();ctx.moveTo(-s*.35,-s*.2);ctx.lineTo(-s*.95,-s*(.3+flap*1.2));ctx.lineTo(s*.45,-s*.25);ctx.fill();
 ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(s*.95,-s*.17,s*.07,0,7);ctx.fill();ctx.restore()}
/* Hiệu ứng skin mới: Gojo (ánh xanh + 2 quả cầu chú lực), Rimuru (vũng nước + giọt nước), Natsu (ngọn lửa bay lên khi chạy) */
function skinFxExtra(kind,layer,cx,cy,H,Wd,mv,onG,gy,st){
 const t=G.t;
 if(kind==='gojo'){
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(125,211,252,.38)');g.addColorStop(1,'rgba(125,211,252,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill()}
  else{for(let i=0;i<2;i++){const a=t*2.4+i*Math.PI,x=cx+Math.cos(a)*Wd*.95,y=cy+Math.sin(a)*H*.36,c=i?'#c084fc':'#60a5fa';ctx.globalAlpha=.85;ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}ctx.shadowBlur=0;ctx.globalAlpha=1}
 }else if(kind==='rimuru'){
  if(layer==='back'){ctx.globalAlpha=.4+.1*Math.sin(t*3);ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.ellipse(cx,gy,Wd*.7+Math.sin(t*3)*3,6,0,0,7);ctx.fill();ctx.globalAlpha=1}
  else{for(let i=0;i<3;i++){const y=cy-H*.2+((t*70+i*33)%(H*.9)),x=cx+(i-1)*Wd*.45;ctx.globalAlpha=.75;ctx.fillStyle='#bae6fd';ctx.beginPath();ctx.ellipse(x,y,3,4.5,0,0,7);ctx.fill()}ctx.globalAlpha=1}
 }else if(kind==='natsu'){
  if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(251,146,60,.35)');g.addColorStop(1,'rgba(251,146,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill()}
  else if(mv||onG){for(let i=0;i<4;i++){const y=gy-((t*120+i*17)%26),x=cx+(Math.sin(t*9+i*2)*Wd*.4);ctx.globalAlpha=.8*(1-((y-gy)/-26));ctx.fillStyle=i%2?'#f97316':'#fde047';ctx.beginPath();ctx.arc(x,y,4+(i%2),0,7);ctx.fill()}ctx.globalAlpha=1}
 }else if(kind==='kaito'){
  if(layer==='back'){const r=Math.max(Wd,H)*.85,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(226,232,240,.32)');g.addColorStop(1,'rgba(226,232,240,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   for(let i=0;i<4;i++){const ph=(t*.55+i*.25)%1,x=cx+Math.sin(t*2+i*2.3)*Wd*.9,y=cy-H*.4+ph*H*1.1;ctx.globalAlpha=.7*(1-ph);ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.ellipse(x,y,2.5,5,Math.sin(t*3+i),0,7);ctx.fill()}ctx.globalAlpha=1}
  else{for(let i=0;i<3;i++){const a=t*3.2+i*2.0944,x=cx+Math.cos(a)*Wd*.95,y=cy+Math.sin(a)*H*.3-2;ctx.save();ctx.translate(x,y);ctx.rotate(a*1.7);ctx.globalAlpha=.92;ctx.fillStyle='#f8fafc';ctx.strokeStyle='#94a3b8';ctx.lineWidth=1;ctx.fillRect(-4,-6,8,12);ctx.strokeRect(-4,-6,8,12);ctx.fillStyle=i%2?'#dc2626':'#1e3a8a';ctx.fillRect(-1.5,-3,3,6);ctx.restore()}
   if(Math.sin(t*5)>.55){const hx=cx+Wd*.18,hy=P.y-H-4;ctx.globalAlpha=.9;ctx.fillStyle='#fde047';ctx.shadowColor='#fde047';ctx.shadowBlur=8;ctx.fillRect(hx-1,hy-5,2,10);ctx.fillRect(hx-5,hy-1,10,2);ctx.shadowBlur=0}ctx.globalAlpha=1}
 }else if(kind==='hiep'){
  if(layer==='back'){if(mv){for(let i=0;i<3;i++){const ph=(t*2.4+i*.33)%1,x=cx-P.face*(Wd*.5+ph*34),y=cy-H*.15+i*9-ph*6;ctx.globalAlpha=.4*(1-ph);ctx.strokeStyle='#bbf7d0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-P.face*14,y);ctx.stroke()}ctx.globalAlpha=1}}
  else{for(let i=0;i<5;i++){const a=t*2.6+i*1.2566,x=cx+Math.cos(a)*Wd*.9,y=cy+Math.sin(a*.8+i)*H*.42;ctx.save();ctx.translate(x,y);ctx.rotate(a*2);ctx.globalAlpha=.9;ctx.fillStyle=i%2?'#4ade80':'#16a34a';ctx.beginPath();ctx.ellipse(0,0,4.5,2,0,0,7);ctx.fill();ctx.restore()}ctx.globalAlpha=1}
 }else if(kind==='longvuong'){
  if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(34,211,238,.3)');g.addColorStop(1,'rgba(34,211,238,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG){ctx.globalAlpha=.45+.1*Math.sin(t*4);ctx.strokeStyle='#67e8f9';ctx.lineWidth=2;for(let i=0;i<2;i++){const k=(t*.9+i*.5)%1;ctx.globalAlpha=.5*(1-k);ctx.beginPath();ctx.ellipse(cx,gy-1,Wd*(.5+k*.7),4+k*3,0,0,7);ctx.stroke()}}ctx.globalAlpha=1}
  else{for(let i=0;i<5;i++){const ph=(t*.7+i*.2)%1,x=cx+Math.sin(t*2.4+i*1.9)*Wd*.8,y=gy-ph*H*1.25;ctx.globalAlpha=.8*(1-ph);ctx.strokeStyle='#a5f3fc';ctx.fillStyle='rgba(224,242,254,.35)';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,2.5+(i%3),0,7);ctx.fill();ctx.stroke()}ctx.globalAlpha=1}
 }else if(kind==='thienthan'){
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(253,230,138,.4)');g.addColorStop(1,'rgba(253,230,138,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill()}
  else{const hy=P.y-H-5;ctx.save();ctx.globalAlpha=.55+.25*Math.sin(t*4);ctx.shadowColor='#fde047';ctx.shadowBlur=14;ctx.strokeStyle='#fef08a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,hy,Wd*.38,3.5,0,0,7);ctx.stroke();ctx.restore();
   for(let i=0;i<4;i++){const ph=(t*.5+i*.25)%1,x=cx+Math.sin(t*1.8+i*2.1)*Wd*.9,y=cy-H*.45+ph*H*1.1;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*3+i)*1.2);ctx.globalAlpha=.85*(1-ph);ctx.fillStyle='#fffbeb';ctx.beginPath();ctx.ellipse(0,0,2.2,5,0,0,7);ctx.fill();ctx.restore()}
   if(Math.sin(t*4.3)>.6){ctx.globalAlpha=.9;ctx.fillStyle='#fde047';const x=cx+Math.sin(t*7)*Wd*.7,y=cy-H*.2;ctx.fillRect(x-1,y-4,2,8);ctx.fillRect(x-4,y-1,8,2)}ctx.globalAlpha=1}
 }else if(kind==='devil'){   /* Ác quỷ: hào quang địa ngục, than hồng bay lên, vệt lửa khi chạy, đôi mắt quỷ rực sáng */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(239,68,68,.38)');g.addColorStop(1,'rgba(239,68,68,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG){ctx.globalAlpha=.55+.15*Math.sin(t*6);ctx.fillStyle='#f97316';ctx.shadowColor='#ef4444';ctx.shadowBlur=12;ctx.beginPath();ctx.ellipse(cx,gy,Wd*.7+Math.sin(t*5)*2,5,0,0,7);ctx.fill();ctx.shadowBlur=0}ctx.globalAlpha=1}
  else{for(let i=0;i<7;i++){const ph=(t*.75+i*.143)%1,x=cx+Math.sin(t*2.2+i*1.7)*Wd*.7,y=gy-ph*H*1.15;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%3===0?'#fde047':i%3===1?'#f97316':'#ef4444';ctx.beginPath();ctx.arc(x,y,3-ph*1.6,0,7);ctx.fill()}
   if(mv)for(let i=0;i<4;i++){const ph=(t*2.6+i*.25)%1,x=cx-P.face*(Wd*.4+ph*40),y=gy-4-ph*12;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle=i%2?'#f97316':'#fde047';ctx.beginPath();ctx.arc(x,y,5-ph*3,0,7);ctx.fill()}
   const ex=cx+P.face*Wd*.2,ey=cy-H*.22;ctx.globalAlpha=.5+.4*Math.sin(t*5);ctx.fillStyle='#fde047';ctx.shadowColor='#fde047';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(ex,ey,2.2,0,7);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1}
 }else if(kind==='bajie'){   /* Trư Bát Giới: Phật quang vàng, 3 quả đào tiên xoay quanh, bụi đường khi chạy, "z z" khi đứng nghỉ */
  if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(250,204,21,.3)');g.addColorStop(1,'rgba(250,204,21,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(mv)for(let i=0;i<4;i++){const ph=(t*2+i*.25)%1,x=cx-P.face*(Wd*.45+ph*36),y=gy-3-ph*8;ctx.globalAlpha=.55*(1-ph);ctx.fillStyle='#d6c3a0';ctx.beginPath();ctx.arc(x,y,4+ph*5,0,7);ctx.fill()}ctx.globalAlpha=1}
  else{for(let i=0;i<3;i++){const a=t*1.9+i*2.0944,x=cx+Math.cos(a)*Wd*.95,y=cy+Math.sin(a)*H*.3-4;ctx.save();ctx.translate(x,y);ctx.globalAlpha=.95;ctx.fillStyle='#fb7185';ctx.beginPath();ctx.arc(0,0,4.2,0,7);ctx.fill();ctx.fillStyle='#fda4af';ctx.beginPath();ctx.arc(-1.2,-1.2,1.6,0,7);ctx.fill();ctx.fillStyle='#16a34a';ctx.beginPath();ctx.ellipse(2.4,-4,3,1.5,-.6,0,7);ctx.fill();ctx.restore()}
   if(Math.sin(t*4.7)>.55){ctx.globalAlpha=.9;ctx.fillStyle='#fde047';const x=cx+Math.sin(t*6)*Wd*.7,y=cy-H*.15;ctx.fillRect(x-1,y-4,2,8);ctx.fillRect(x-4,y-1,8,2)}
   if(!mv&&onG){const ph=(t*.5)%1;ctx.globalAlpha=Math.sin(ph*Math.PI)*.85;ctx.fillStyle='#e0e7ff';ctx.font='bold '+Math.round(9+ph*5)+'px sans-serif';ctx.textAlign='left';ctx.fillText('z',cx+P.face*Wd*.45+ph*8,P.y-H*.85-ph*16)}
   ctx.globalAlpha=1}
 }else if(kind==='tsunade'){   /* Tsunade: chakra xanh lục chữa lành, ấn trán Bách Hào phát sáng, thập tự hồi phục bay lên */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(52,211,153,.36)');g.addColorStop(1,'rgba(52,211,153,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG){ctx.globalAlpha=.4+.1*Math.sin(t*4);ctx.fillStyle='#6ee7b7';ctx.beginPath();ctx.ellipse(cx,gy,Wd*.65,5,0,0,7);ctx.fill()}ctx.globalAlpha=1}
  else{for(let i=0;i<4;i++){const ph=(t*.6+i*.25)%1,x=cx+Math.sin(t*2+i*2.1)*Wd*.8,y=gy-ph*H*1.2;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle='#a7f3d0';ctx.shadowColor='#34d399';ctx.shadowBlur=8;ctx.fillRect(x-1,y-4,2,8);ctx.fillRect(x-4,y-1,8,2)}ctx.shadowBlur=0;
   const fx0=cx+P.face*Wd*.12,fy0=P.y-H*.8,k=.5+.5*Math.sin(t*3.4);ctx.globalAlpha=.4+.5*k;ctx.fillStyle='#c084fc';ctx.shadowColor='#c084fc';ctx.shadowBlur=10;ctx.save();ctx.translate(fx0,fy0);ctx.rotate(Math.PI/4);ctx.fillRect(-2,-2,4,4);ctx.restore();ctx.shadowBlur=0;ctx.globalAlpha=1}
 }else if(kind==='sanji'){   /* Sanji: Diable Jambe - chân bốc lửa, khói thuốc bay lên, vệt lửa khi chạy */
  if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(249,115,22,.3)');g.addColorStop(1,'rgba(249,115,22,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(mv)for(let i=0;i<5;i++){const ph=(t*2.8+i*.2)%1,x=cx-P.face*(Wd*.4+ph*46),y=gy-4-ph*10;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle=i%2?'#f97316':'#fde047';ctx.shadowColor='#ef4444';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x,y,6-ph*4,0,7);ctx.fill()}ctx.shadowBlur=0;ctx.globalAlpha=1}
  else{for(let i=0;i<5;i++){const ph=(t*1.1+i*.2)%1,x=cx+Math.sin(t*5+i*1.9)*Wd*.35,y=gy-ph*22;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%3===0?'#fde047':i%3===1?'#f97316':'#ef4444';ctx.beginPath();ctx.moveTo(x-3,y);ctx.quadraticCurveTo(x,y-9-ph*4,x+3,y);ctx.fill()}
   for(let i=0;i<3;i++){const ph=(t*.55+i*.33)%1,x=cx+P.face*(Wd*.42+Math.sin(t*3+i)*4+ph*4),y=P.y-H*.62-ph*26;ctx.globalAlpha=.5*(1-ph);ctx.fillStyle='#e5e7eb';ctx.beginPath();ctx.arc(x,y,2+ph*4,0,7);ctx.fill()}ctx.globalAlpha=1}
 }else if(kind==='saitama'){   /* Saitama: hào quang vàng "nghiêm túc", vạch tốc độ khi chạy, sóng xung kích khi lướt, tia sáng lóe */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(253,224,71,.34)');g.addColorStop(1,'rgba(253,224,71,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(mv){ctx.strokeStyle='#fef9c3';ctx.lineWidth=2;for(let i=0;i<5;i++){const ph=(t*3+i*.2)%1,x=cx-P.face*(Wd*.5+ph*50),y=cy-H*.35+i*H*.17;ctx.globalAlpha=.7*(1-ph);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-P.face*16,y);ctx.stroke()}}
   if(st==='dash'){const k=(t*3)%1;ctx.globalAlpha=.7*(1-k);ctx.strokeStyle='#fde047';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,Wd*(.6+k*1.3),H*(.5+k*.4),0,0,7);ctx.stroke()}ctx.globalAlpha=1}
  else{for(let i=0;i<3;i++){const ph=(t*.9+i*.33)%1,x=cx+Math.sin(t*2+i*2.4)*Wd*.8,y=cy-H*.45+ph*H*.2;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle='#fffbeb';ctx.shadowColor='#fde047';ctx.shadowBlur=8;ctx.fillRect(x-1,y-4,2,8);ctx.fillRect(x-4,y-1,8,2)}ctx.shadowBlur=0;ctx.globalAlpha=1}
 }else if(kind==='nagi'){   /* Nagi: lưu quang xanh băng, quả bóng nhỏ xoay quanh, gió trắng khi chạy */
  if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(147,197,253,.32)');g.addColorStop(1,'rgba(147,197,253,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(mv){ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;for(let i=0;i<4;i++){const ph=(t*2.8+i*.25)%1,x=cx-P.face*(Wd*.4+ph*48),y=cy-H*.2+i*H*.14;ctx.globalAlpha=.65*(1-ph);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-P.face*12,y-4,x-P.face*24,y);ctx.stroke()}}ctx.globalAlpha=1}
  else{const a=t*3.2,bx=cx+Math.cos(a)*Wd*1.05,by=cy+Math.sin(a)*H*.3+H*.1;ctx.globalAlpha=.95;ctx.fillStyle='#f8fafc';ctx.strokeStyle='#0f172a';ctx.lineWidth=1.2;ctx.shadowColor='#93c5fd';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(bx,by,4.2,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#0f172a';ctx.beginPath();ctx.arc(bx,by,1.4,0,7);ctx.fill();ctx.shadowBlur=0;
   for(let i=0;i<3;i++){const ph=(t*.7+i*.33)%1,x=cx+Math.sin(t*2.1+i*2)*Wd*.8,y=gy-ph*H*1.1;ctx.globalAlpha=.7*(1-ph);ctx.fillStyle='#bfdbfe';ctx.beginPath();ctx.arc(x,y,1.8,0,7);ctx.fill()}ctx.globalAlpha=1}
 }else if(kind==='quynhan'){   /* Quỷ Nhãn: sương đỏ, 3 dấu ấn xoay quanh, mắt đỏ lóe, vệt máu khi chạy */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(185,28,28,.4)');g.addColorStop(1,'rgba(185,28,28,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG){ctx.globalAlpha=.45+.15*Math.sin(t*4);ctx.fillStyle='#7f1d1d';ctx.beginPath();ctx.ellipse(cx,gy,Wd*.75,5,0,0,7);ctx.fill()}
   if(mv)for(let i=0;i<4;i++){const ph=(t*2.6+i*.25)%1,x=cx-P.face*(Wd*.4+ph*42),y=gy-5-ph*10;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle='#dc2626';ctx.beginPath();ctx.arc(x,y,4-ph*2.5,0,7);ctx.fill()}ctx.globalAlpha=1}
  else{for(let i=0;i<3;i++){const a=t*2.6+i*2.094,x=cx+Math.cos(a)*Wd*.95,y=cy+Math.sin(a)*H*.3-H*.05;ctx.save();ctx.translate(x,y);ctx.rotate(a*2);ctx.globalAlpha=.9;ctx.fillStyle='#ef4444';ctx.shadowColor='#b91c1c';ctx.shadowBlur=8;for(let k=0;k<3;k++){ctx.rotate(2.094);ctx.beginPath();ctx.arc(3.4,0,1.7,0,7);ctx.fill()}ctx.restore()}
   const ex=cx+P.face*Wd*.2,ey=cy-H*.2;if(Math.sin(t*3.1)>.2){ctx.globalAlpha=.85;ctx.fillStyle='#fecaca';ctx.shadowColor='#ef4444';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(ex,ey,2,0,7);ctx.fill()}ctx.shadowBlur=0;ctx.globalAlpha=1}
 }else if(kind==='kaneki'){   /* Kaneki: Kagune đỏ thẫm vẫy sau lưng, giọt máu rơi, hào quang huyết */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(153,27,27,.38)');g.addColorStop(1,'rgba(153,27,27,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   const bx=cx-P.face*Wd*.35,by=cy-H*.1;ctx.lineWidth=3.5;ctx.strokeStyle='#991b1b';ctx.shadowColor='#ef4444';ctx.shadowBlur=10;
   for(let i=0;i<4;i++){const s=(mv?1.6:1)*Math.sin(t*3+i*1.3),ang=-P.face*(.5+i*.38),L=Wd*(.8+i*.08);ctx.globalAlpha=.9-.1*i;ctx.beginPath();ctx.moveTo(bx,by);
    ctx.quadraticCurveTo(bx-P.face*L*.5+Math.cos(ang)*8,by-L*.3*(.7+i*.2)+s*4,bx-P.face*L*(.85+.1*i),by-L*(.3+i*.1)+s*5);ctx.stroke()}ctx.shadowBlur=0;ctx.globalAlpha=1}
  else{for(let i=0;i<3;i++){const ph=(t*.8+i*.33)%1,x=cx+Math.sin(t*2+i*2.2)*Wd*.7,y=cy-H*.2+ph*H*.7;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle='#b91c1c';ctx.beginPath();ctx.ellipse(x,y,2,3.2,0,0,7);ctx.fill()}ctx.globalAlpha=1}
 }else if(kind==='karma'){   /* Karma: ánh lưỡi dao xanh lóe, vệt chém đỏ khi chạy, tia lửa đỏ */
  if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(239,68,68,.3)');g.addColorStop(1,'rgba(239,68,68,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(mv){ctx.lineWidth=3;ctx.strokeStyle='#f87171';for(let i=0;i<3;i++){const ph=(t*3+i*.33)%1,x=cx-P.face*(Wd*.3+ph*40),y=cy-H*.15+i*H*.15;ctx.globalAlpha=.7*(1-ph);ctx.beginPath();ctx.arc(x,y,12,P.face>0?2.2:-.9,P.face>0?3.9:.8);ctx.stroke()}}ctx.globalAlpha=1}
  else{const kx=cx+P.face*Wd*.6,ky=cy+H*.1;if(Math.sin(t*5)>.55){ctx.globalAlpha=.95;ctx.fillStyle='#bbf7d0';ctx.shadowColor='#4ade80';ctx.shadowBlur=12;ctx.fillRect(kx-1,ky-6,2,12);ctx.fillRect(kx-6,ky-1,12,2)}
   for(let i=0;i<3;i++){const ph=(t*.9+i*.33)%1,x=cx+Math.sin(t*2.7+i*2.1)*Wd*.7,y=cy-H*.1-ph*H*.5;ctx.globalAlpha=.8*(1-ph);ctx.shadowBlur=0;ctx.fillStyle='#fca5a5';ctx.fillRect(x-1,y-1,2.4,2.4)}ctx.globalAlpha=1;ctx.shadowBlur=0}
 }else if(kind==='kiemtien'){   /* Chí Tôn Kiếm Tiên: vòng kiếm khí lam trên đầu, phi kiếm xoay quanh, tuyết kiếm khí bay lên, vệt gió kiếm khi chạy */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(103,232,249,.34)');g.addColorStop(1,'rgba(103,232,249,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(mv){ctx.strokeStyle='#a5f3fc';ctx.lineWidth=2;for(let i=0;i<4;i++){const ph=(t*3+i*.25)%1,x=cx-P.face*(Wd*.4+ph*50),y=cy-H*.25+i*H*.17;ctx.globalAlpha=.7*(1-ph);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-P.face*20,y+2);ctx.stroke()}}
   if(onG){ctx.globalAlpha=.4+.1*Math.sin(t*4);ctx.strokeStyle='#67e8f9';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,gy,Wd*.8,4,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(cx,gy,Wd*.45,2.4,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
  else{const hy=P.y-H-6;ctx.save();ctx.globalAlpha=.7+.2*Math.sin(t*4);ctx.shadowColor='#22d3ee';ctx.shadowBlur=12;ctx.strokeStyle='#cffafe';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,hy,Wd*.45,3.6,0,0,7);ctx.stroke();ctx.restore();
   const a=t*3.4,bx=cx+Math.cos(a)*Wd*1.1,by=cy+Math.sin(a)*H*.32-H*.05,ang=a+Math.PI/2;ctx.save();ctx.translate(bx,by);ctx.rotate(ang);ctx.shadowColor='#22d3ee';ctx.shadowBlur=10;ctx.fillStyle='#e0f2fe';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(2.2,3);ctx.lineTo(0,5);ctx.lineTo(-2.2,3);ctx.closePath();ctx.fill();ctx.fillStyle='#38bdf8';ctx.fillRect(-3,4,6,1.6);ctx.restore();
   for(let i=0;i<4;i++){const ph=(t*.6+i*.25)%1,x=cx+Math.sin(t*1.9+i*2.2)*Wd*.9,y=gy-ph*H*1.2;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle='#e0f2fe';ctx.shadowColor='#67e8f9';ctx.shadowBlur=6;ctx.save();ctx.translate(x,y);ctx.rotate(t+i);ctx.fillRect(-1.2,-3,2.4,6);ctx.fillRect(-3,-1.2,6,2.4);ctx.restore()}ctx.shadowBlur=0;ctx.globalAlpha=1}
 }else if(kind==='amon'){   /* Amon: Mặt đồng hồ thời gian quanh người + kim quay, chữ số La Mã trôi, thỉnh thoảng "lỗi" (glitch RGB, mảnh vỡ thời gian) */
  const rr=k=>{const q=Math.sin(k*127.1+13.7)*43758.5453;return q-Math.floor(q)};
  const gl=(t%2.6)>2.3;   /* 0.3s glitch mỗi 2.6s */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(45,212,191,.3)');g.addColorStop(1,'rgba(45,212,191,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   const R=Math.max(Wd*1.05,H*.62);ctx.save();ctx.translate(cx,cy);ctx.globalAlpha=.5;ctx.strokeStyle='#5eead4';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();
   for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(Math.cos(a)*(R-(i%3?3:6)),Math.sin(a)*(R-(i%3?3:6)));ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R);ctx.stroke()}
   ctx.globalAlpha=.8;ctx.strokeStyle='#fde68a';ctx.lineWidth=2;const ma=t*(gl?-9:1.6)-Math.PI/2,ha=ma/12;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ma)*R*.92,Math.sin(ma)*R*.92);ctx.stroke();ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ha)*R*.55,Math.sin(ha)*R*.55);ctx.stroke();ctx.restore();
   if(mv){ctx.strokeStyle='#99f6e4';ctx.lineWidth=2;for(let i=0;i<4;i++){const ph=(t*3+i*.25)%1,x=cx-P.face*(Wd*.4+ph*46),y=cy-H*.25+i*H*.17;ctx.globalAlpha=.6*(1-ph);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-P.face*18,y);ctx.stroke()}}ctx.globalAlpha=1}
  else{ctx.font='bold 8px serif';ctx.textAlign='center';for(let i=0;i<3;i++){const ph=(t*.5+i*.33)%1,x=cx+Math.sin(t*1.5+i*2.4)*Wd*.9,y=cy-H*.1-ph*H*.8;ctx.globalAlpha=.8*Math.sin(ph*Math.PI);ctx.fillStyle='#fde68a';ctx.shadowColor='#fbbf24';ctx.shadowBlur=6;ctx.fillText(['XII','III','VI','IX'][(i+Math.floor(t*.5))%4],x,y)}ctx.shadowBlur=0;
   if(gl){const k=Math.floor(t*30);for(let i=0;i<5;i++){const y=cy-H*.6+rr(k+i)*H*1.2,w=Wd*(.6+rr(k+i*3)*1.2),x=cx+(rr(k+i*7)-.5)*Wd*1.6;ctx.globalAlpha=.4;ctx.fillStyle=i%2?'#22d3ee':'#e879f9';ctx.fillRect(x-w/2,y,w,1.5+rr(k+i*5)*1.5)}
}ctx.globalAlpha=1}
 }else if(kind==='bachtrach'){   /* Bạch Trạch: linh quang băng lam, tuyết bay, vòng gió xoáy, tia sáng trí tuệ nhấp nháy */
  if(layer==='back'){const r=Math.max(Wd,H)*.98,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(186,230,253,.4)');g.addColorStop(1,'rgba(186,230,253,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG){ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;for(let i=0;i<2;i++){const k=(t*.8+i*.5)%1;ctx.globalAlpha=.5*(1-k);ctx.beginPath();ctx.ellipse(cx,gy-1,Wd*(.45+k*.8),4+k*3,0,0,7);ctx.stroke()}}
   if(mv)for(let i=0;i<4;i++){const ph=(t*2.6+i*.25)%1,x=cx-P.face*(Wd*.45+ph*44),y=cy-H*.2+i*H*.14;ctx.globalAlpha=.5*(1-ph);ctx.strokeStyle='#bae6fd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-P.face*16,y);ctx.stroke()}ctx.globalAlpha=1}
  else{ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2;for(let i=0;i<2;i++){const a0=t*2.8+i*Math.PI;ctx.globalAlpha=.65;ctx.beginPath();ctx.ellipse(cx,cy,Wd*.98,H*.34,0,a0,a0+1.4);ctx.stroke()}
   for(let i=0;i<6;i++){const ph=(t*.55+i*.1667)%1,x=cx+Math.sin(t*1.7+i*2.3)*Wd*.9,y=cy-H*.55+ph*H*1.25;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle='#f0f9ff';ctx.beginPath();ctx.arc(x,y,1.6+(i%2),0,7);ctx.fill()}
   if(Math.sin(t*4.1)>.6){const x=cx+P.face*Wd*.1,y=P.y-H*.88;ctx.globalAlpha=.9;ctx.fillStyle='#fde68a';ctx.shadowColor='#fde047';ctx.shadowBlur=8;ctx.fillRect(x-1,y-5,2,10);ctx.fillRect(x-5,y-1,10,2);ctx.shadowBlur=0}
   ctx.globalAlpha=1}
 }else if(kind==='shoto'){   /* Shoto: nửa băng nửa lửa - hào quang hai màu, tia lửa bay lên bên phải, bông tuyết rơi bên trái, vệt lửa/băng khi chạy */
  if(layer==='back'){const r=Math.max(Wd,H)*.95;
   let g=ctx.createRadialGradient(cx-Wd*.3,cy,r*.05,cx-Wd*.3,cy,r);g.addColorStop(0,'rgba(125,211,252,.34)');g.addColorStop(1,'rgba(125,211,252,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx-Wd*.3,cy,r,0,7);ctx.fill();
   g=ctx.createRadialGradient(cx+Wd*.3,cy,r*.05,cx+Wd*.3,cy,r);g.addColorStop(0,'rgba(249,115,22,.34)');g.addColorStop(1,'rgba(249,115,22,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx+Wd*.3,cy,r,0,7);ctx.fill();
   if(mv)for(let i=0;i<5;i++){const ph=(t*2.8+i*.2)%1,x=cx-P.face*(Wd*.4+ph*44),y=gy-5-ph*10;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle=i%2?'#f97316':'#bae6fd';ctx.beginPath();ctx.arc(x,y,5-ph*3,0,7);ctx.fill()}ctx.globalAlpha=1}
  else{for(let i=0;i<4;i++){const ph=(t*.9+i*.25)%1,x=cx+Wd*(.25+Math.sin(t*4+i*2)*.25),y=cy+H*.1-ph*H*.7;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%2?'#fde047':'#f97316';ctx.beginPath();ctx.moveTo(x-3,y);ctx.quadraticCurveTo(x,y-9,x+3,y);ctx.fill()}
   for(let i=0;i<4;i++){const ph=(t*.5+i*.25)%1,x=cx-Wd*(.25+Math.sin(t*1.7+i*2.2)*.3),y=cy-H*.5+ph*H*1.1;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle='#e0f2fe';ctx.save();ctx.translate(x,y);ctx.rotate(t*2+i);ctx.fillRect(-1,-3.5,2,7);ctx.fillRect(-3.5,-1,7,2);ctx.restore()}
   ctx.globalAlpha=1}
 }else if(kind==='phuongnguyen'){   /* Phương Nguyên: cổ trùng bướm xanh bay quanh, khói hắc ám + lửa cổ xanh lục, đom đóm cổ trôi lên */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(52,211,153,.30)');g.addColorStop(1,'rgba(52,211,153,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   for(let i=0;i<4;i++){const ph=(t*.7+i*.25)%1,x=cx+Math.sin(t*1.6+i*2.2)*Wd*.55,y=gy-ph*H*.9;ctx.globalAlpha=.5*(1-ph);ctx.fillStyle='#111827';ctx.beginPath();ctx.arc(x,y,5+ph*7,0,7);ctx.fill()}
   if(mv)for(let i=0;i<4;i++){const ph=(t*2.6+i*.25)%1,x=cx-P.face*(Wd*.45+ph*44),y=gy-6-ph*10;ctx.globalAlpha=.7*(1-ph);ctx.fillStyle='#34d399';ctx.beginPath();ctx.arc(x,y,5-ph*3,0,7);ctx.fill()}ctx.globalAlpha=1}
  else{for(let i=0;i<5;i++){const ph=(t*.5+i*.2)%1,x=cx+Math.sin(t*2+i*2.4)*Wd*.9,y=gy-ph*H*1.2;ctx.globalAlpha=.9*(1-ph)*(.6+.4*Math.sin(t*9+i));ctx.fillStyle='#86efac';ctx.shadowColor='#22c55e';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x,y,1.8,0,7);ctx.fill()}ctx.shadowBlur=0;
   const a=t*2.1,bx=cx+Math.cos(a)*Wd*1.05,by=cy-H*.15+Math.sin(a*1.6)*H*.3,fl=Math.sin(t*22)*.6;ctx.save();ctx.translate(bx,by);ctx.globalAlpha=.95;ctx.fillStyle='#6ee7b7';ctx.shadowColor='#10b981';ctx.shadowBlur=10;
   ctx.beginPath();ctx.ellipse(-3.5,-1,4,5*(.5+Math.abs(fl)),-.5,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(3.5,-1,4,5*(.5+Math.abs(fl)),.5,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#064e3b';ctx.fillRect(-.6,-4,1.2,8);ctx.restore();ctx.globalAlpha=1}
 }else if(kind==='thefool'){   /* The Fool – Quỷ Bí Chi Chủ: vệt tinh tú · tàn ảnh giấy Tarot khi lướt · xúc tu vàng · bài Tarot vỡ thành đom đóm · bàn tay hư vô · tia đỏ thẫm/tím khi trúng đòn · quầng sáng xoay · khiên sương can thiệp */
  const f=P.face||1,dsh=st==='dash',hit=P.inv>.35,sh=P.shield>0;
  const tent=(bx,by,sx,ph,len,al,wd)=>{ctx.globalAlpha=al;ctx.lineWidth=wd;ctx.strokeStyle='#fbbf24';ctx.shadowColor='#f59e0b';ctx.shadowBlur=6;ctx.beginPath();ctx.moveTo(bx,by);for(let k=1;k<=10;k++){const q=k/10;ctx.lineTo(bx+sx*q*len*.7+Math.sin(ph+q*5)*9*q,by-q*len+Math.cos(ph*.8+q*4)*7*q)}ctx.stroke();ctx.shadowBlur=0};
  const card=(x,y,rot,sc,al)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);ctx.globalAlpha=al;ctx.fillStyle='#f3e8ff';ctx.fillRect(-5,-8,10,16);ctx.strokeStyle='#a855f7';ctx.lineWidth=1.4;ctx.strokeRect(-5,-8,10,16);ctx.strokeStyle='#f5c542';ctx.lineWidth=1;ctx.strokeRect(-3.4,-6.4,6.8,12.8);ctx.fillStyle='#7c3aed';ctx.beginPath();ctx.arc(0,0,2.2,0,7);ctx.fill();ctx.fillStyle='#fbbf24';ctx.fillRect(-.7,-5,1.4,3);ctx.restore()};
  if(layer==='back'){
   const r=Math.max(Wd,H)*1.05,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(124,58,237,.34)');g.addColorStop(.6,'rgba(76,29,149,.16)');g.addColorStop(1,'rgba(76,29,149,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* quầng sáng thiên thể xoay sau đầu, chập chờn */
   const hy=cy-H*.5,fl=.6+.4*Math.abs(Math.sin(t*9)*Math.sin(t*3.1)),hr=Wd*.46;
   ctx.save();ctx.translate(cx,hy);ctx.scale(1,.34);ctx.globalAlpha=fl;ctx.shadowColor='#f5c542';ctx.shadowBlur=12;ctx.strokeStyle='#fde68a';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,0,hr,0,7);ctx.stroke();ctx.shadowBlur=0;
   ctx.setLineDash([7,6]);ctx.lineDashOffset=-t*34;ctx.strokeStyle='#c4b5fd';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(0,0,hr*1.25,0,7);ctx.stroke();ctx.setLineDash([3,9]);ctx.lineDashOffset=t*22;ctx.strokeStyle='#f0abfc';ctx.beginPath();ctx.arc(0,0,hr*1.5,0,7);ctx.stroke();ctx.setLineDash([]);
   for(let i=0;i<8;i++){const a=t*1.4+i*.785;ctx.globalAlpha=fl*.9;ctx.fillStyle=i%2?'#fde047':'#e9d5ff';ctx.fillRect(Math.cos(a)*hr*1.25-1.5,Math.sin(a)*hr*1.25-1.5,3,3)}ctx.restore();
   /* xúc tu vàng trong suốt uốn éo (mạnh hơn khi đứng yên) */
   ctx.lineCap='round';const calm=mv?.55:1;for(let i=0;i<5;i++){const sg=i%2?1:-1,bx=cx+sg*Wd*(.18+.1*(i>>1)),w=t*2.1+i*1.3;tent(bx,cy+H*.28,sg,w,H*(.55+.12*(i%3)),.5*calm,3.2-(i%2))}
   /* bàn tay hư vô bằng sương đưa ra phía sau từng nhịp */
   {const ph=(t*.28)%1,k=Math.sin(Math.min(1,ph/.5)*3.14159);if(ph<.5){const hx=cx-f*(Wd*.5+k*26),hy2=cy+H*.05-k*10;ctx.globalAlpha=.55*k;ctx.fillStyle='#a78bfa';ctx.shadowColor='#7c3aed';ctx.shadowBlur=12;ctx.beginPath();ctx.ellipse(hx,hy2,9,7,0,0,7);ctx.fill();for(let j=0;j<4;j++){const aa=-1.9+j*.45;ctx.beginPath();ctx.ellipse(hx+Math.cos(aa)*-f*10-f*0,hy2-8-j%2*3,2.4,6,aa*f*.5,0,7);ctx.fill()}ctx.shadowBlur=0;ctx.globalAlpha=k*.4;ctx.strokeStyle='#ddd6fe';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx-f*Wd*.2,cy+H*.1);ctx.quadraticCurveTo(hx+f*10,hy2+16,hx,hy2);ctx.stroke()}}
   /* vệt tinh tú khi di chuyển / lướt */
   if(mv||dsh)for(let i=0;i<10;i++){const ph=(t*2.2+i*.1)%1,x=cx-f*(Wd*.35+ph*(dsh?110:70)),y=cy+Math.sin(i*2.1+t*2)*H*.32;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle=i%3==0?'#fde047':i%3==1?'#a78bfa':'#f0abfc';ctx.beginPath();ctx.arc(x,y,3.4-ph*2.4,0,7);ctx.fill();if(i%3==0){ctx.fillRect(x-.8,y-5*(1-ph),1.6,10*(1-ph))}}
   /* tàn ảnh: hình nhân giấy Tarot + mảnh vỡ khi lướt */
   if(dsh)for(let i=0;i<5;i++){const ph=(t*3.2+i*.2)%1,x=cx-f*(14+i*20+ph*12),y=cy+((i%2)?-10:8);ctx.save();ctx.translate(x,y);ctx.rotate((i%2?-1:1)*(.3+ph*2.4));ctx.globalAlpha=.7*(1-ph);ctx.fillStyle='#ede9fe';ctx.beginPath();ctx.moveTo(-4,-9);ctx.lineTo(4,-9);ctx.lineTo(6,-1);ctx.lineTo(3,10);ctx.lineTo(-3,10);ctx.lineTo(-6,-1);ctx.closePath();ctx.fill();ctx.strokeStyle='#f5c542';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#7c3aed';ctx.beginPath();ctx.arc(0,-3,2,0,7);ctx.fill();ctx.restore()}
   ctx.globalAlpha=1;ctx.lineCap='butt'}
  else{
   /* bài Tarot nhỏ xoay quanh */
   for(let i=0;i<3;i++){const a=t*1.6+i*2.09;card(cx+Math.cos(a)*Wd*.95,cy-H*.12+Math.sin(a*1.3)*H*.32,Math.sin(a)*.5,.7,.85)}
   /* tia lấp lánh đỏ thẫm–tím bay lên; bùng mạnh khi trúng đòn */
   const n=hit?18:5;for(let i=0;i<n;i++){const sp=hit?1.7:.6,ph=(t*sp+i/n)%1,x=cx+Math.sin(t*2.3+i*2.4)*Wd*(hit?1.1:.8),y=gy-ph*H*(hit?1.4:1.15);ctx.globalAlpha=.95*(1-ph)*(.6+.4*Math.sin(t*10+i));ctx.fillStyle=i%2?'#b91c1c':'#a855f7';ctx.shadowColor=i%2?'#ef4444':'#c084fc';ctx.shadowBlur=hit?9:4;const z=hit?3.6:2.8;ctx.save();ctx.translate(x,y);ctx.rotate(t*4+i);ctx.fillRect(-z/2,-z/2,z,z);ctx.restore()}ctx.shadowBlur=0;
   /* khiên can thiệp: sương + xúc tu + dải giấy Tarot (rõ nét khi đang có khiên) */
   const sa=sh?1:.35,ry=H*.58;ctx.globalAlpha=.22*sa;ctx.fillStyle='#c4b5fd';ctx.beginPath();ctx.ellipse(cx,cy,Wd*.9,ry,0,0,7);ctx.fill();
   ctx.globalAlpha=.7*sa;ctx.strokeStyle='#ddd6fe';ctx.lineWidth=sh?2.5:1.5;ctx.beginPath();ctx.ellipse(cx,cy,Wd*.9,ry,0,0,7);ctx.stroke();
   for(let i=0;i<(sh?6:3);i++){const a=t*(.9+i%2*.4)*(i%2?-1:1)+i*1.05,x=cx+Math.cos(a)*Wd*.9,y=cy+Math.sin(a)*ry;ctx.save();ctx.translate(x,y);ctx.rotate(a+1.57);ctx.globalAlpha=.85*sa;ctx.fillStyle='#f3e8ff';ctx.fillRect(-2.2,-7,4.4,14);ctx.fillStyle='#f5c542';ctx.fillRect(-2.2,-7,4.4,2);ctx.fillStyle='#7c3aed';ctx.fillRect(-2.2,3,4.4,1.6);ctx.restore()}
   if(sh){ctx.lineCap='round';for(let i=0;i<6;i++){const a=i*1.047+t*.6,x0=cx+Math.cos(a)*Wd*.9,y0=cy+Math.sin(a)*ry;ctx.globalAlpha=.6;ctx.strokeStyle='#fbbf24';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x0+Math.cos(a)*12+Math.sin(t*3+i)*6,y0+Math.sin(a)*12,x0+Math.cos(a+.5)*20,y0+Math.sin(a+.5)*20);ctx.stroke()}ctx.lineCap='butt'}
   ctx.globalAlpha=1}
 }else if(kind==='lihoavuong'){   /* Lý Hỏa Vượng: huyết hỏa, xúc tu đen, vũng máu, ma hỏa đỏ, khói đen */
  const f=P.face||1,dsh=st==='dash';
  if(layer==='back'){
   const r=Math.max(Wd,H)*1.05,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(185,28,28,.34)');g.addColorStop(.6,'rgba(69,10,10,.18)');g.addColorStop(1,'rgba(69,10,10,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* vũng máu dưới chân, gợn sóng */
   if(onG||true){const by=gy-1;for(let i=0;i<3;i++){const p=(t*.7+i/3)%1;ctx.globalAlpha=.5*(1-p);ctx.strokeStyle='#b91c1c';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,by,Wd*(.4+p*.7),5+p*6,0,0,7);ctx.stroke()}
    const gg=ctx.createRadialGradient(cx,by,2,cx,by,Wd*.8);gg.addColorStop(0,'rgba(127,29,29,.85)');gg.addColorStop(1,'rgba(127,29,29,0)');ctx.globalAlpha=.9;ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(cx,by,Wd*.8,8,0,0,7);ctx.fill()}
   /* xúc tu đen uốn lượn sau lưng */
   ctx.lineCap='round';ctx.lineJoin='round';for(let i=0;i<5;i++){const sg=i%2?1:-1,w=t*2.3+i*1.4,bx=cx+sg*Wd*.2,by=cy-H*.18,len=H*(.62+.1*(i%3));
    for(let pass=0;pass<2;pass++){ctx.globalAlpha=pass?.9:.55;ctx.strokeStyle=pass?'#0b0b10':'#b91c1c';ctx.lineWidth=pass?4.2-(i%2):6.4-(i%2);ctx.beginPath();ctx.moveTo(bx,by);for(let k=1;k<=10;k++){const q=k/10;ctx.lineTo(bx+sg*q*len*.8+Math.sin(w+q*5)*8*q-(mv?-f*q*10:0),by-q*len*.55+q*q*len*.5+Math.cos(w*.8+q*4)*6*q)}ctx.stroke()}}
   /* sương máu kéo theo khi di chuyển / lướt */
   if(mv||dsh)for(let i=0;i<10;i++){const ph=(t*2.4+i*.1)%1,x=cx-f*(Wd*.35+ph*(dsh?110:60)),y=cy+Math.sin(i*2.3+t*2)*H*.3;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle=i%3?'#991b1b':'#ef4444';ctx.beginPath();ctx.arc(x,y,3.4-ph*2.4,0,7);ctx.fill()}
   if(dsh)for(let i=0;i<6;i++){const y=cy-H*.3+i*H*.12;ctx.globalAlpha=.55;ctx.strokeStyle=i%2?'#7f1d1d':'#dc2626';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-f*12,y);ctx.lineTo(cx-f*(60+i*9),y);ctx.stroke()}
   ctx.globalAlpha=1;ctx.lineCap='butt'}
  else{
   /* ma hỏa đỏ thẫm xoay quanh người */
   for(let i=0;i<5;i++){const a=t*1.7+i*1.2566,x=cx+Math.cos(a)*Wd*.78,y=cy-H*.05+Math.sin(a*1.3)*H*.34,fl=1+.25*Math.sin(t*14+i*2);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=.9;const g=ctx.createRadialGradient(0,2,1,0,2,9*fl);g.addColorStop(0,'#fecaca');g.addColorStop(.45,'#ef4444');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-11*fl);ctx.quadraticCurveTo(8*fl,0,0,9);ctx.quadraticCurveTo(-8*fl,0,0,-11*fl);ctx.fill();ctx.restore()}
   /* giọt máu rơi + tia lửa bay lên */
   for(let i=0;i<8;i++){const ph=(t*.75+i/8)%1,x=cx+Math.sin(i*2.4+t)*Wd*.7;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%2?'#dc2626':'#fb923c';ctx.fillRect(x-1.2,gy-4-ph*H*1.1,2.4,2.4+i%3)}
   for(let i=0;i<4;i++){const ph=(t*.5+i/4)%1,x=cx+Math.sin(i*3+t*1.2)*Wd*.6;ctx.globalAlpha=.55*(1-ph);ctx.fillStyle='#e7e5e4';ctx.beginPath();ctx.arc(x,cy-H*.55-ph*30,3+ph*7,0,7);ctx.fill()}
   if(dsh)for(let i=0;i<7;i++){const a=i*.9+t*20,k=(t*5+i*.15)%1;ctx.globalAlpha=1-k;ctx.fillStyle='#b91c1c';ctx.save();ctx.translate(cx-f*(10+k*50)+Math.cos(a)*6,cy+Math.sin(a)*H*.3);ctx.rotate(a);ctx.fillRect(-4,-1.5,8,3);ctx.restore()}
   ctx.globalAlpha=1}
 }else if(kind==='inosuke'){   /* Inosuke: Thú chi hô hấp + thủy lực - xoáy nước xanh, nhát chém bắt chéo, gió xé, bụi bùn */
  const f=P.face||1,dsh=st==='dash';
  if(layer==='back'){
   const r=Math.max(Wd,H)*1.0,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(56,189,248,.2)');g.addColorStop(1,'rgba(56,189,248,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* vòng xoáy nước quanh thân */
   ctx.lineCap='round';for(let i=0;i<4;i++){const a0=t*(i%2?-2.6:2.6)+i*1.6,rx=Wd*(.85+.08*i),ry=H*(.5+.04*i);ctx.globalAlpha=.7;ctx.strokeStyle=i%2?'#e0f2fe':'#38bdf8';ctx.lineWidth=3-(i%2)*.8;ctx.shadowColor='#0ea5e9';ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,a0,a0+1.4);ctx.stroke()}ctx.shadowBlur=0;
   /* gió xé khi chạy */
   if(mv||dsh)for(let i=0;i<9;i++){const ph=(t*2.8+i*.11)%1,y=cy-H*.4+((i*37)%10)/10*H*.85,x=cx-f*(Wd*.3+ph*(dsh?130:70));ctx.globalAlpha=.7*(1-ph);ctx.strokeStyle=i%2?'#bae6fd':'#7dd3fc';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-f*(14+(dsh?20:0)),y);ctx.stroke()}
   /* sóng nước khi lướt (heo rừng húc) */
   if(dsh){for(let i=0;i<5;i++){const ph=(t*4+i*.2)%1,x=cx-f*(14+ph*80);ctx.globalAlpha=.55*(1-ph);ctx.fillStyle=i%2?'#38bdf8':'#e0f2fe';ctx.beginPath();ctx.ellipse(x,cy+H*.3-i*4,10+ph*10,5+i*3,0,0,7);ctx.fill()}}
   ctx.globalAlpha=1;ctx.lineCap='butt'}
  else{
   /* gợn nước + giọt nước dưới chân */
   for(let i=0;i<3;i++){const p=(t*.9+i/3)%1;ctx.globalAlpha=.6*(1-p);ctx.strokeStyle=i%2?'#e0f2fe':'#38bdf8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,gy-1,Wd*(.3+p*.8),3+p*5,0,0,7);ctx.stroke()}
   for(let i=0;i<7;i++){const ph=(t*1.1+i/7)%1,x=cx+(i-3)*Wd*.2,y=gy-Math.sin(ph*3.14159)*H*.4;ctx.globalAlpha=1-ph;ctx.fillStyle='#bae6fd';ctx.beginPath();ctx.arc(x,y,2.2,0,7);ctx.fill()}
   /* hai nhát chém song kiếm bắt chéo định kỳ */
   {const cyc=1.8,ph=(t%cyc)/cyc;if(ph<.3){const k=ph/.3,sx=cx+f*Wd*.3;ctx.save();ctx.translate(sx,cy-H*.05);ctx.scale(f,1);ctx.lineCap='round';ctx.shadowColor='#38bdf8';ctx.shadowBlur=12;
     for(let j=0;j<2;j++){const a0=j?-1.1:1.1,sw=k;ctx.globalAlpha=(1-k)*.95;ctx.strokeStyle=j?'#e0f2fe':'#7dd3fc';ctx.lineWidth=4-k*2;ctx.beginPath();ctx.arc(-6,0,Wd*1.0,a0-.7*(j?-1:1)*(1-sw)*0-.6,a0+.6,j);ctx.stroke()}
     ctx.restore()}}
   if(dsh)for(let i=0;i<8;i++){const k=(t*5+i*.13)%1;ctx.globalAlpha=1-k;ctx.fillStyle=i%2?'#7dd3fc':'#fff';ctx.fillRect(cx-f*(10+k*70),cy-H*.3+(i%4)*H*.18,3,3)}
   ctx.globalAlpha=1}
 }else if(kind==='hithan'){   /* Hí Thần: sân khấu kịch - đèn rọi đỏ, mặt nạ quỷ xoay quanh, dải lụa đỏ, mảnh ngọc lam & máu */
  const f=P.face||1,dsh=st==='dash';
  const mask=(x,y,sc,al,rot)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.scale(sc,sc);ctx.globalAlpha=al;ctx.shadowColor='#ef4444';ctx.shadowBlur=8;ctx.fillStyle='#0a0508';ctx.beginPath();ctx.ellipse(0,0,7,9,0,0,7);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#991b1b';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#ef4444';ctx.beginPath();ctx.moveTo(-5,-3);ctx.lineTo(-1.5,-1.2);ctx.lineTo(-5,0);ctx.fill();ctx.beginPath();ctx.moveTo(5,-3);ctx.lineTo(1.5,-1.2);ctx.lineTo(5,0);ctx.fill();ctx.strokeStyle='#ef4444';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-4,4);ctx.quadraticCurveTo(0,7,4,4);ctx.stroke();ctx.restore()};
  if(layer==='back'){
   /* đèn sân khấu rọi từ trên xuống */
   const g=ctx.createLinearGradient(0,cy-H*1.3,0,gy);g.addColorStop(0,'rgba(254,202,202,0)');g.addColorStop(.3,'rgba(220,38,38,.22)');g.addColorStop(1,'rgba(127,29,29,.34)');ctx.fillStyle=g;ctx.globalAlpha=.8+.2*Math.sin(t*3);ctx.beginPath();ctx.moveTo(cx-Wd*.3,cy-H*1.3);ctx.lineTo(cx+Wd*.3,cy-H*1.3);ctx.lineTo(cx+Wd*1.2,gy);ctx.lineTo(cx-Wd*1.2,gy);ctx.closePath();ctx.fill();
   ctx.globalAlpha=.55;const e=ctx.createRadialGradient(cx,gy-1,2,cx,gy-1,Wd*1.2);e.addColorStop(0,'rgba(220,38,38,.7)');e.addColorStop(1,'rgba(220,38,38,0)');ctx.fillStyle=e;ctx.beginPath();ctx.ellipse(cx,gy-1,Wd*1.2,9,0,0,7);ctx.fill();
   /* dải lụa đỏ tung bay sau lưng */
   ctx.lineCap='round';for(let i=0;i<3;i++){const sg=i%2?1:-1,w=t*2.6+i*1.9,bx=cx,by=cy-H*.28+i*6;ctx.globalAlpha=.85;ctx.strokeStyle=i?'#b91c1c':'#ef4444';ctx.lineWidth=4.5-i;ctx.beginPath();ctx.moveTo(bx,by);for(let k=1;k<=9;k++){const q=k/9;ctx.lineTo(bx-f*q*(Wd*1.1+(mv?20:0))+Math.sin(w+q*5)*7*q,by+Math.sin(w*.7+q*3+i)*10*q+q*8)}ctx.stroke()}
   /* mảnh lam ngọc + tàn máu khi chạy / lướt */
   if(mv||dsh)for(let i=0;i<9;i++){const ph=(t*2.5+i*.11)%1,x=cx-f*(Wd*.35+ph*(dsh?110:60)),y=cy+Math.sin(i*2.2+t*2)*H*.32;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle=i%3?'#991b1b':'#2dd4bf';ctx.fillRect(x-2,y-2,4-ph*2,4-ph*2)}
   if(dsh)for(let i=0;i<3;i++){const ph=(t*4+i*.33)%1;mask(cx-f*(24+i*30+ph*14),cy-H*.05+(i-1)*12,1.2-ph*.4,.75*(1-ph),f*ph*2)}
   ctx.globalAlpha=1;ctx.lineCap='butt'}
  else{
   /* ba mặt nạ hí kịch lơ lửng xoay quanh, nhấp nháy mắt đỏ */
   for(let i=0;i<3;i++){const a=t*1.5+i*2.094,x=cx+Math.cos(a)*Wd*.95,y=cy-H*.15+Math.sin(a*1.4)*H*.3,z=.8+.25*Math.sin(a);mask(x,y,z,.55+.45*Math.abs(Math.sin(t*2+i)),Math.sin(a)*.3)}
   /* cánh hoa máu & mảnh ngọc bay lên */
   for(let i=0;i<8;i++){const ph=(t*.7+i/8)%1,x=cx+Math.sin(i*2.5+t)*Wd*.75;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%3?'#dc2626':'#5eead4';ctx.save();ctx.translate(x,gy-4-ph*H*1.1);ctx.rotate(t*3+i);ctx.fillRect(-2,-1,4,2);ctx.restore()}
   ctx.globalAlpha=1}
  }else if(kind==='aocuoigiay'){   /* Áo Cưới Giấy: hoa bỉ ngạn đỏ nở dưới chân, bướm đỏ, tiền vàng mã bay, lửa đỏ, quạt giấy */
  const f=P.face||1,dsh=st==='dash';
  const lily=(x,y,sc,al,ph)=>{ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.globalAlpha=al;ctx.strokeStyle='#dc2626';ctx.lineWidth=1.6;ctx.shadowColor='#ef4444';ctx.shadowBlur=6;for(let j=0;j<7;j++){const a=-3.1+j*.52+Math.sin(ph+j)*.05;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.cos(a)*7,Math.sin(a)*12-5,Math.cos(a)*13,Math.sin(a)*16-4);ctx.stroke();ctx.fillStyle='#fecaca';ctx.fillRect(Math.cos(a)*13-.8,Math.sin(a)*16-4.8,1.6,1.6)}ctx.restore()};
  const bfly=(x,y,sc,al,ph)=>{ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.globalAlpha=al;const w=Math.abs(Math.sin(ph))*.8+.2;ctx.fillStyle='#dc2626';ctx.beginPath();ctx.ellipse(-4*w,0,4*w,5,-.4,0,7);ctx.ellipse(4*w,0,4*w,5,.4,0,7);ctx.fill();ctx.fillStyle='#450a0a';ctx.fillRect(-.6,-4,1.2,8);ctx.restore()};
  if(layer==='back'){
   const r=Math.max(Wd,H)*1.05,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(220,38,38,.3)');g.addColorStop(.6,'rgba(127,29,29,.16)');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* ngọn lửa đỏ quanh áo cưới */
   for(let i=0;i<7;i++){const a=i*.9+Math.sin(t*1.5+i)*.2,x=cx+Math.cos(a*2.2)*Wd*.7,fl=1+.3*Math.sin(t*9+i*1.7),y=gy-4-(i%3)*H*.22;ctx.globalAlpha=.55;const gg=ctx.createRadialGradient(x,y,1,x,y,12*fl);gg.addColorStop(0,'#fecaca');gg.addColorStop(.5,'#ef4444');gg.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.moveTo(x,y-14*fl);ctx.quadraticCurveTo(x+8*fl,y,x,y+6);ctx.quadraticCurveTo(x-8*fl,y,x,y-14*fl);ctx.fill()}
   /* bỉ ngạn nở dưới chân, nhấp nhô */
   for(let i=-2;i<=2;i++){lily(cx+i*Wd*.42,gy-2,.9-Math.abs(i)*.12,.9-Math.abs(i)*.12,t*2+i)}
   /* cánh hoa & tàn đỏ rơi theo khi chạy */
   if(mv||dsh)for(let i=0;i<9;i++){const ph=(t*2.4+i*.11)%1,x=cx-f*(Wd*.35+ph*(dsh?110:60)),y=cy+Math.sin(i*2.3+t*2)*H*.3;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle=i%3?'#dc2626':'#fde68a';ctx.save();ctx.translate(x,y);ctx.rotate(t*5+i);ctx.beginPath();ctx.ellipse(0,0,3.2-ph*2,1.6,0,0,7);ctx.fill();ctx.restore()}
   if(dsh)for(let i=0;i<6;i++){const y=cy-H*.3+i*H*.12;ctx.globalAlpha=.5;ctx.strokeStyle=i%2?'#7f1d1d':'#ef4444';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-f*12,y);ctx.lineTo(cx-f*(60+i*9),y);ctx.stroke()}
   ctx.globalAlpha=1}
  else{
   /* bướm đỏ lượn quanh */
   for(let i=0;i<3;i++){const a=t*1.2+i*2.094,x=cx+Math.cos(a)*Wd*.95,y=cy-H*.25+Math.sin(a*1.6)*H*.3;bfly(x,y,1,.9,t*12+i)}
   /* tiền giấy vàng mã bay lả tả */
   for(let i=0;i<6;i++){const ph=(t*.35+i/6)%1,x=cx+Math.sin(i*2.1+t*.9)*Wd*.9,y=cy-H*.6+ph*H*1.3;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*2+i)*.9);ctx.globalAlpha=.9*Math.sin(ph*3.14159);ctx.fillStyle='#fef3c7';ctx.fillRect(-3.5,-5,7,10);ctx.strokeStyle='#b91c1c';ctx.lineWidth=1;ctx.strokeRect(-3.5,-5,7,10);ctx.fillStyle='#b91c1c';ctx.fillRect(-1,-3,2,6);ctx.restore()}
   /* tàn lửa đỏ bay lên */
   for(let i=0;i<6;i++){const ph=(t*.7+i/6)%1,x=cx+Math.sin(i*2.6+t)*Wd*.7;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%2?'#ef4444':'#fb923c';ctx.fillRect(x-1.2,gy-4-ph*H*1.15,2.4,2.4)}
   ctx.globalAlpha=1}
 }else if(kind==='quyvuong'){   /* Quỷ Vương Cứu Rỗi: cánh đen, lông vũ rơi, vầng sáng đỏ vỡ, vũng máu, bài đỏ */
  const f=P.face||1,dsh=st==='dash';
  const feather=(x,y,rot,sc,al,col)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);ctx.globalAlpha=al;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,-8);ctx.quadraticCurveTo(4,-1,0,8);ctx.quadraticCurveTo(-4,-1,0,-8);ctx.fill();ctx.strokeStyle='rgba(120,20,30,.8)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(0,8);ctx.stroke();ctx.restore()};
  if(layer==='back'){
   const r=Math.max(Wd,H)*1.1,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(153,27,27,.32)');g.addColorStop(.6,'rgba(30,10,20,.2)');g.addColorStop(1,'rgba(30,10,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* vũng máu dưới chân */
   {const by=gy-1,gg=ctx.createRadialGradient(cx,by,2,cx,by,Wd*.95);gg.addColorStop(0,'rgba(127,29,29,.85)');gg.addColorStop(1,'rgba(127,29,29,0)');ctx.globalAlpha=.9;ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(cx,by,Wd*.95,8,0,0,7);ctx.fill();for(let i=0;i<2;i++){const p=(t*.8+i*.5)%1;ctx.globalAlpha=.5*(1-p);ctx.strokeStyle='#b91c1c';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,by,Wd*(.4+p*.7),4+p*6,0,0,7);ctx.stroke()}}
   /* cánh bóng tối vỗ nhẹ phía sau */
   ctx.globalAlpha=.35+.1*Math.sin(t*3);ctx.fillStyle='#0a0508';for(const sg of[-1,1]){ctx.beginPath();ctx.moveTo(cx+sg*Wd*.2,cy-H*.2);ctx.quadraticCurveTo(cx+sg*Wd*(1.5+.15*Math.sin(t*3)),cy-H*.7,cx+sg*Wd*1.3,cy+H*.05);ctx.quadraticCurveTo(cx+sg*Wd*.8,cy-H*.1,cx+sg*Wd*.2,cy+H*.1);ctx.fill()}
   /* vệt máu & lông vũ khi chạy / lướt */
   if(mv||dsh)for(let i=0;i<9;i++){const ph=(t*2.4+i*.11)%1,x=cx-f*(Wd*.35+ph*(dsh?120:60)),y=cy+Math.sin(i*2.3+t*2)*H*.3;ctx.globalAlpha=.85*(1-ph);if(i%2){ctx.fillStyle='#991b1b';ctx.beginPath();ctx.arc(x,y,3.2-ph*2.2,0,7);ctx.fill()}else feather(x,y,t*3+i,.7,.85*(1-ph),'#0b0b10')}
   if(dsh)for(let i=0;i<6;i++){const y=cy-H*.3+i*H*.12;ctx.globalAlpha=.5;ctx.strokeStyle=i%2?'#7f1d1d':'#ef4444';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-f*12,y);ctx.lineTo(cx-f*(60+i*9),y);ctx.stroke()}
   ctx.globalAlpha=1}
  else{
   /* vầng sáng đỏ bị vỡ trên đầu (cứu rỗi nghịch) */
   {const hy=cy-H*.58,fl=.7+.3*Math.sin(t*7),hr=Wd*.42;ctx.save();ctx.translate(cx,hy);ctx.scale(1,.3);ctx.globalAlpha=fl;ctx.shadowColor='#ef4444';ctx.shadowBlur=10;ctx.strokeStyle='#fca5a5';ctx.lineWidth=3;ctx.setLineDash([22,9,6,9]);ctx.lineDashOffset=-t*18;ctx.beginPath();ctx.arc(0,0,hr,0,7);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1.5;ctx.strokeStyle='#ef4444';ctx.beginPath();ctx.arc(0,0,hr*1.2,t,t+2.2);ctx.stroke();ctx.restore()}
   /* lông vũ đen rơi lả tả */
   for(let i=0;i<7;i++){const ph=(t*.4+i/7)%1,x=cx+Math.sin(i*2.1+t*1.1)*Wd*1.0;feather(x,cy-H*.7+ph*H*1.4,Math.sin(t*2+i)*.9,.9,.9*Math.sin(ph*3.14159),i%3?'#0b0b10':'#7f1d1d')}
   /* lá bài đỏ xoay nhẹ + giọt máu bay lên */
   for(let i=0;i<2;i++){const a=t*1.8+i*3.14,x=cx+Math.cos(a)*Wd*.95,y=cy-H*.1+Math.sin(a*1.4)*H*.25;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(a)*.6);ctx.globalAlpha=.9;ctx.fillStyle='#fef2f2';ctx.fillRect(-4,-6,8,12);ctx.strokeStyle='#b91c1c';ctx.lineWidth=1;ctx.strokeRect(-4,-6,8,12);ctx.fillStyle='#dc2626';ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(2.5,0);ctx.lineTo(0,3);ctx.lineTo(-2.5,0);ctx.fill();ctx.restore()}
   for(let i=0;i<7;i++){const ph=(t*.75+i/7)%1,x=cx+Math.sin(i*2.7+t)*Wd*.7;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%2?'#dc2626':'#fb923c';ctx.fillRect(x-1.2,gy-4-ph*H*1.1,2.4,2.4+i%3)}
   ctx.globalAlpha=1}
  }else if(kind==='tuxa'){   /* Tử Xà: rắn linh xanh quấn thân, rắn tím linh hồn, sóng nước lam-tím, sương mờ */
  const f=P.face||1,dsh=st==='dash';
  /* vẽ thân rắn xoắn quanh người: pass=0 phần ở sau, pass=1 phần ở trước */
  const coil=(ph,col,col2,pass,rad)=>{const N=26;let prev=null;for(let k=0;k<=N;k++){const u=k/N,a=ph+u*8.5,dep=Math.cos(a);const x=cx+Math.sin(a)*Wd*(.62+rad*.1)*(1-.25*u),y=gy-H*.1-u*H*.95+Math.sin(ph*2+u*6)*3;
     const front=dep>=0;if(prev&&front===(pass===1)){ctx.globalAlpha=.55+.4*(front?1:.5);ctx.strokeStyle=col2;ctx.lineWidth=(5-u*2.2)+1.6;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(x,y);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=5-u*2.2;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(x,y);ctx.stroke()}prev=[x,y]}
   if(pass===1){const a=ph+8.5,hx=cx+Math.sin(a)*Wd*.45,hy=gy-H*1.05;ctx.globalAlpha=.95;ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(hx,hy,5.5,4,Math.sin(t*3)*.3,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fca5a5';ctx.fillRect(hx+1,hy-1.5,2,2);ctx.strokeStyle='#f0abfc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx+5,hy);ctx.lineTo(hx+9,hy+(Math.sin(t*20)>0?-2:2));ctx.stroke()}};
  if(layer==='back'){
   const r=Math.max(Wd,H)*1.05,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(34,211,238,.22)');g.addColorStop(.6,'rgba(124,58,237,.14)');g.addColorStop(1,'rgba(124,58,237,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* sóng nước lam-tím dưới chân */
   for(let i=0;i<3;i++){const p=(t*.8+i/3)%1;ctx.globalAlpha=.6*(1-p);ctx.strokeStyle=i%2?'#a78bfa':'#22d3ee';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,gy-1,Wd*(.4+p*.8),4+p*6,0,0,7);ctx.stroke()}
   ctx.lineCap='round';coil(t*1.6,'#22d3ee','#0e7490',0,0);coil(t*1.3+3.1,'#a78bfa','#5b21b6',0,1);
   /* sương lam kéo theo khi chạy / lướt */
   if(mv||dsh)for(let i=0;i<9;i++){const ph=(t*2.4+i*.11)%1,x=cx-f*(Wd*.35+ph*(dsh?120:60)),y=cy+Math.sin(i*2.2+t*2)*H*.3;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle=i%3?'#22d3ee':'#a78bfa';ctx.beginPath();ctx.arc(x,y,3.4-ph*2.4,0,7);ctx.fill()}
   if(dsh)for(let i=0;i<4;i++){const ph=(t*3+i*.25)%1,y=cy-H*.25+i*H*.17;ctx.globalAlpha=.7*(1-ph);ctx.strokeStyle=i%2?'#67e8f9':'#c4b5fd';ctx.lineWidth=3;ctx.beginPath();for(let k=0;k<=8;k++){const q=k/8,x=cx-f*(10+q*(60+i*8)),yy=y+Math.sin(q*9+t*14+i)*4;k?ctx.lineTo(x,yy):ctx.moveTo(x,yy)}ctx.stroke()}
   ctx.globalAlpha=1;ctx.lineCap='butt'}
  else{
   ctx.lineCap='round';coil(t*1.6,'#22d3ee','#0e7490',1,0);coil(t*1.3+3.1,'#a78bfa','#5b21b6',1,1);ctx.lineCap='butt';
   /* rắn tím linh hồn nhỏ lượn quanh */
   for(let i=0;i<2;i++){const a=t*1.5+i*3.14,x=cx+Math.cos(a)*Wd*1.05,y=cy-H*.2+Math.sin(a*1.5)*H*.3;ctx.save();ctx.translate(x,y);ctx.globalAlpha=.85;ctx.fillStyle='#7c3aed';ctx.shadowColor='#a78bfa';ctx.shadowBlur=8;ctx.beginPath();ctx.ellipse(0,0,6,4.5,Math.sin(a)*.4,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fca5a5';ctx.fillRect(1,-1.5,2,2);ctx.globalAlpha=.5;ctx.strokeStyle='#7c3aed';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-10,Math.sin(t*6+i)*5,-16,0);ctx.stroke();ctx.restore()}
   /* bọt nước lam, đốm sáng bay lên */
   for(let i=0;i<8;i++){const ph=(t*.7+i/8)%1,x=cx+Math.sin(i*2.5+t)*Wd*.8;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%3?'#67e8f9':'#c4b5fd';ctx.beginPath();ctx.arc(x,gy-4-ph*H*1.1,1.6+(i%2),0,7);ctx.fill()}
   ctx.globalAlpha=1}
 }else if(kind==='tade'){   /* Tà Đế: pháp trận vàng-tím sau đầu, hỏa tím-cam, kiếm khí, ma ấn */
  const f=P.face||1,dsh=st==='dash';
  if(layer==='back'){
   const r=Math.max(Wd,H)*1.1,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(124,58,237,.34)');g.addColorStop(.6,'rgba(88,28,135,.18)');g.addColorStop(1,'rgba(88,28,135,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* pháp trận vàng-tím khổng lồ xoay sau lưng */
   {const hx=cx,hy=cy-H*.28,R=Wd*1.15,fl=.75+.25*Math.sin(t*5);ctx.save();ctx.translate(hx,hy);ctx.globalAlpha=.55*fl;
    ctx.strokeStyle='#fde68a';ctx.shadowColor='#f59e0b';ctx.shadowBlur=10;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle='#c4b5fd';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,R*.82,0,7);ctx.stroke();
    ctx.save();ctx.rotate(t*.6);ctx.strokeStyle='#e9d5ff';ctx.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3*2/1;ctx.lineTo(Math.cos(a*1)*R*.82,Math.sin(a)*R*.82)}ctx.stroke();ctx.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3+Math.PI/3;ctx.lineTo(Math.cos(a)*R*.82,Math.sin(a)*R*.82)}ctx.stroke();ctx.restore();
    ctx.save();ctx.rotate(-t*.9);ctx.fillStyle='#fde68a';for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.fillRect(Math.cos(a)*R*.91-1.5,Math.sin(a)*R*.91-1.5,3,3)}ctx.restore();
    ctx.globalAlpha=.4*fl;ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.arc(0,0,R*.45,0,7);ctx.fill();ctx.restore()}
   /* ngọn hỏa tím-cam dưới chân */
   for(let i=0;i<7;i++){const x=cx+(i-3)*Wd*.28,fl=1+.35*Math.sin(t*8+i*1.9),y=gy-2;ctx.globalAlpha=.7;const gg=ctx.createRadialGradient(x,y-6,1,x,y-6,14*fl);gg.addColorStop(0,'#fde68a');gg.addColorStop(.4,'#fb923c');gg.addColorStop(.75,'#9333ea');gg.addColorStop(1,'rgba(88,28,135,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.moveTo(x,y-26*fl);ctx.quadraticCurveTo(x+9*fl,y-8,x,y+1);ctx.quadraticCurveTo(x-9*fl,y-8,x,y-26*fl);ctx.fill()}
   /* vệt ma hỏa khi chạy / lướt */
   if(mv||dsh)for(let i=0;i<10;i++){const ph=(t*2.4+i*.1)%1,x=cx-f*(Wd*.35+ph*(dsh?120:60)),y=cy+Math.sin(i*2.3+t*2)*H*.3;ctx.globalAlpha=.85*(1-ph);ctx.fillStyle=i%3==0?'#fb923c':i%3==1?'#a855f7':'#fde68a';ctx.beginPath();ctx.arc(x,y,3.6-ph*2.6,0,7);ctx.fill()}
   if(dsh)for(let i=0;i<6;i++){const y=cy-H*.3+i*H*.12;ctx.globalAlpha=.55;ctx.strokeStyle=i%2?'#7e22ce':'#f43f5e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-f*12,y);ctx.lineTo(cx-f*(60+i*9),y);ctx.stroke()}
   ctx.globalAlpha=1}
  else{
   /* ba hỏa cầu tím-vàng xoay quanh */
   for(let i=0;i<3;i++){const a=t*1.7+i*2.094,x=cx+Math.cos(a)*Wd*.95,y=cy-H*.1+Math.sin(a*1.4)*H*.3,fl=1+.25*Math.sin(t*12+i);ctx.save();ctx.translate(x,y);ctx.globalAlpha=.92;const g=ctx.createRadialGradient(0,2,1,0,2,10*fl);g.addColorStop(0,'#fef3c7');g.addColorStop(.4,'#c084fc');g.addColorStop(1,'rgba(88,28,135,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-12*fl);ctx.quadraticCurveTo(8*fl,0,0,9);ctx.quadraticCurveTo(-8*fl,0,0,-12*fl);ctx.fill();ctx.restore()}
   /* kiếm khí bán nguyệt định kỳ */
   {const cyc=2,ph=(t%cyc)/cyc;if(ph<.28){const k=ph/.28;ctx.save();ctx.translate(cx+f*Wd*.4,cy);ctx.scale(f,1);ctx.lineCap='round';ctx.shadowColor='#a855f7';ctx.shadowBlur=12;ctx.globalAlpha=(1-k)*.95;ctx.strokeStyle='#e9d5ff';ctx.lineWidth=5-k*3;ctx.beginPath();ctx.arc(-14,0,Wd*(.9+k*.6),-1.1,1.1);ctx.stroke();ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-14,0,Wd*(.9+k*.6)-3,-1,1);ctx.stroke();ctx.restore()}}
   /* tàn lửa tím-cam bay lên */
   for(let i=0;i<8;i++){const ph=(t*.7+i/8)%1,x=cx+Math.sin(i*2.5+t)*Wd*.8;ctx.globalAlpha=.9*(1-ph);ctx.fillStyle=i%2?'#a855f7':'#fb923c';ctx.fillRect(x-1.3,gy-4-ph*H*1.15,2.6,2.6)}
   ctx.globalAlpha=1}
 }else if(kind==='giyu'){   /* Giyu: Thủy chi hô hấp - sóng nước dưới chân, vòng xoáy nước xoay quanh, giọt nước bắn */
  if(layer==='back'){const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(56,189,248,.34)');g.addColorStop(1,'rgba(56,189,248,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG){ctx.strokeStyle='#7dd3fc';ctx.lineWidth=2;for(let i=0;i<2;i++){const k=(t*.9+i*.5)%1;ctx.globalAlpha=.55*(1-k);ctx.beginPath();ctx.ellipse(cx,gy-1,Wd*(.45+k*.8),4+k*3,0,0,7);ctx.stroke()}}ctx.globalAlpha=1}
  else{ctx.strokeStyle='#bae6fd';ctx.lineWidth=2.2;for(let i=0;i<2;i++){const a0=t*3.4+i*Math.PI;ctx.globalAlpha=.7;ctx.beginPath();ctx.ellipse(cx,cy,Wd*.95,H*.3,0,a0,a0+1.6);ctx.stroke()}
   for(let i=0;i<4;i++){const ph=(t*.8+i*.25)%1,x=cx+Math.sin(t*2.3+i*1.7)*Wd*.8,y=gy-ph*H*1.1;ctx.globalAlpha=.8*(1-ph);ctx.fillStyle='#e0f2fe';ctx.beginPath();ctx.ellipse(x,y,2.4,3.8,0,0,7);ctx.fill()}ctx.globalAlpha=1}
 }
}
/* ============ HIỆU ỨNG CAO CẤP: LANG HỒN (langhon) · CỔ THẦN (cothan) ============
   Vẫn tính từ G.t như các skin khác; riêng cú nổ theo sự kiện (nhảy / chạm đất / lướt / bị thương) dùng bộ nhớ sự kiện FXE
   rất nhỏ (tối đa 10 mục, tự hết hạn, tự xóa khi G.t lùi lại) nên không tốn bộ nhớ hay rò rỉ.
   Lang Hồn: trận ma pháp máu + khói hắc ma + mảnh kính vỡ xoay quanh + máu nhỏ giọt, nứt kính khi bị thương, máu bắn khi chạm đất.
   Cổ Thần: tiên quang (tia sáng vàng quanh đầu) + đạo vận (vòng bát quái, thái cực dưới chân) + khe nứt hư không + sấm sét quanh người, thiên lôi giáng định kỳ. */
const FXE={a:[],g:true,vy:0,inv:0,st:''};
function fxTrack(st,H,gy,up){
 const t=G.t;FXE.a=FXE.a.filter(e=>e.t0<=t+.05&&t-e.t0<e.d);
 const g=!!P.gnd&&!P.wings,add=(k,d,o)=>{FXE.a.push(Object.assign({k,t0:t,d,x:P.x,gy,up,h:H,f:P.face},o||{}));if(FXE.a.length>10)FXE.a.shift()};
 if(FXE.g&&!g&&P.vy*(-up)>0)add('jump',.6);
 if(!FXE.g&&g&&Math.abs(FXE.vy)>180)add('land',.8,{s:clamp(Math.abs(FXE.vy)/800,.35,1.2)});
 if(st==='dash'&&FXE.st!=='dash')add('dash',.7);
 if(P.inv>FXE.inv+.3&&P.inv>.45)add('hurt',1.1);
 FXE.g=g;FXE.vy=P.vy;FXE.inv=P.inv;FXE.st=st}
function fxBolt(x0,y0,x1,y1,seed,col,w,al){   /* tia sét gấp khúc: viền màu + lõi trắng */
 const n=6,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;ctx.save();ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.shadowColor=col;ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(x0,y0);
 for(let i=1;i<n;i++){const k=i/n,o=(fxH(seed+i*7.3)-.5)*L*.3;ctx.lineTo(x0+dx*k+nx*o,y0+dy*k+ny*o)}
 ctx.lineTo(x1,y1);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(.8,w*.4);ctx.stroke();ctx.restore()}
function fxShard(x,y,s,rot,al,warm){   /* mảnh kính vỡ */
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=al;
 const g=ctx.createLinearGradient(-s,-s,s,s);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(186,230,253,.38)');g.addColorStop(1,warm?'rgba(248,113,113,.6)':'rgba(125,211,252,.45)');
 ctx.fillStyle=g;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-s*.2,-s);ctx.lineTo(s*.7,s*.2);ctx.lineTo(-s*.1,s*.9);ctx.lineTo(-s*.75,s*.1);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.moveTo(-s*.2,-s*.45);ctx.lineTo(s*.35,s*.25);ctx.stroke();ctx.restore()}
function fxBlood(x,y,s,col,al){   /* giọt máu */
 ctx.save();ctx.globalAlpha=al;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-s*1.7);ctx.quadraticCurveTo(x+s,y,x,y+s*.9);ctx.quadraticCurveTo(x-s,y,x,y-s*1.7);ctx.fill();
 ctx.fillStyle='rgba(255,200,200,.55)';ctx.beginPath();ctx.arc(x-s*.3,y-s*.1,s*.22,0,7);ctx.fill();ctx.restore()}
function fxCrack(x,y,len,ang,seed,open,col){   /* khe nứt hư không: thấu kính tối có sao bên trong, viền sáng */
 const n=8,c=Math.cos(ang),s=Math.sin(ang),pts=[];
 for(let i=0;i<=n;i++){const k=i/n,o=(fxH(seed+i*3.1)-.5)*len*.16*(i>0&&i<n?1:0),px=x+c*len*(k-.5)-s*o,py=y+s*len*(k-.5)+c*o,w=open*len*.085*Math.sin(Math.PI*k)**.8;pts.push([px,py,w])}
 ctx.save();ctx.beginPath();pts.forEach((p,i)=>{const X=p[0]-s*p[2],Y=p[1]+c*p[2];i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});
 for(let i=n;i>=0;i--){const p=pts[i];ctx.lineTo(p[0]+s*p[2],p[1]-c*p[2])}ctx.closePath();
 const g=ctx.createRadialGradient(x,y,1,x,y,len*.55);g.addColorStop(0,'rgba(60,20,110,.95)');g.addColorStop(1,'rgba(6,2,20,.97)');ctx.fillStyle=g;ctx.fill();
 ctx.shadowColor=col||'#a855f7';ctx.shadowBlur=10;ctx.strokeStyle=col||'#c084fc';ctx.lineWidth=1.4;ctx.globalAlpha=.9;ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='#fff';for(let i=0;i<4;i++){const k=.2+.6*fxH(seed+i*11),p=pts[Math.round(k*n)],tw=.5+.5*Math.sin(G.t*9+i*2);ctx.globalAlpha=.9*tw*Math.min(1,open*2);ctx.beginPath();ctx.arc(p[0]+(fxH(seed+i)-.5)*p[2],p[1]+(fxH(seed+i*5)-.5)*p[2],.9,0,7);ctx.fill()}
 ctx.restore()}
/* ---- LANG HỒN ---- */
function fxLangHon(layer,st,cx,cy,H,Wd,mv,onG,gy,up,fl){
 const t=G.t,back=layer==='back',R=Math.max(Wd*1.15,H*.62);
 if(back){fxTrack(st,H,gy,up);
  const pl=.8+.2*Math.sin(t*2.2),g=ctx.createRadialGradient(cx,cy,R*.1,cx,cy,R*1.4);   /* quầng hắc ma */
  g.addColorStop(0,'rgba(60,0,20,0)');g.addColorStop(.5,'rgba(110,10,35,.30)');g.addColorStop(1,'rgba(20,0,10,0)');ctx.globalAlpha=pl;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.4,0,7);ctx.fill();ctx.globalAlpha=1;
  if(onG&&!fl){   /* vũng máu + trận ma pháp ngũ giác xoay */
   ctx.globalAlpha=.6;ctx.fillStyle='#450a0a';ctx.beginPath();ctx.ellipse(cx,gy+2,Wd*1.0+Math.sin(t*2)*2,6.5,0,0,7);ctx.fill();
   ctx.globalAlpha=.4;ctx.fillStyle='#ef4444';ctx.beginPath();ctx.ellipse(cx-Wd*.25,gy+1,Wd*.3,2,0,0,7);ctx.fill();
   const rx=Wd*1.2;ctx.globalAlpha=.85;ctx.strokeStyle='#dc2626';ctx.lineWidth=1.5;ctx.shadowColor='#ef4444';ctx.shadowBlur=9;
   ctx.beginPath();ctx.ellipse(cx,gy+2,rx,6.8,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(cx,gy+2,rx*.72,4.9,0,0,7);ctx.stroke();
   ctx.beginPath();for(let i=0;i<5;i++){const a=t*.9+((i*2)%5)*Math.PI*.4-1.57,X=cx+Math.cos(a)*rx*.72,Y=gy+2+Math.sin(a)*4.9;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.closePath();ctx.stroke();ctx.shadowBlur=0}
  ctx.globalAlpha=1;
  for(let i=0;i<9;i++){const ph=(t*.5+i/9)%1,x=cx+(fxH(i+3)-.5)*Wd*1.5+Math.sin(t*1.6+i*1.9)*5,y=gy+up*H*(.05+1.25*ph),sz=Math.max(1.5,8*(1-ph*.65));   /* khói hắc ma bốc lên */
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*2+i)*.25);ctx.globalAlpha=Math.min(1,(1-ph)*1.7)*.8;ctx.shadowColor='#dc2626';ctx.shadowBlur=6;ctx.fillStyle=i%3?'rgba(14,2,22,.92)':'rgba(120,14,30,.8)';
   ctx.beginPath();ctx.moveTo(0,up*-sz*1.9);ctx.quadraticCurveTo(sz,0,0,up*sz);ctx.quadraticCurveTo(-sz,0,0,up*-sz*1.9);ctx.fill();ctx.restore()}}
 for(let i=0;i<7;i++){const a=t*(mv?1.8:.75)+i*Math.PI*2/7,z=Math.sin(a);if((z>0)!==!back)continue;   /* mảnh kính vỡ xoay quanh */
  const x=cx+Math.cos(a)*Wd*1.2,y=cy+up*H*.02+z*H*.17+Math.sin(t*1.6+i*2)*4;fxShard(x,y,4.2+2*z,a*1.4+i,.4+.35*Math.abs(z),i%3===0)}
 if(back){ctx.globalAlpha=1;return}
 /* ---- lớp trước ---- */
 for(let i=0;i<6;i++){const k=(t*.85+i/6)%1,x=cx+(fxH(i+30)-.5)*Wd*.95,y=gy+up*H*.62*(1-k*k);   /* máu nhỏ giọt từ áo choàng */
  fxBlood(x,y,2.2+fxH(i+6),i%2?'#b91c1c':'#7f1d1d',k<.95?1:0);
  if(onG&&k>.93){ctx.save();ctx.globalAlpha=(1-k)*10;ctx.strokeStyle='#ef4444';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,gy+1,(k-.93)*90,(k-.93)*22,0,0,7);ctx.stroke();ctx.restore()}}
 if(mv){for(let i=0;i<9;i++){const ph=(t*2.4+i/9)%1,x=cx-P.face*(Wd*.45+ph*70),y=cy+up*H*(.22-.46*fxH(i+9))+Math.sin(t*9+i)*2,r=3+ph*8;   /* sương máu + khói đen phía sau khi chạy */
   ctx.globalAlpha=(1-ph)*.6;ctx.fillStyle=i%2?'rgba(15,3,20,.9)':'rgba(185,28,28,.8)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
  for(let i=0;i<4;i++){const ph=(t*2+i/4)%1;fxBlood(cx-P.face*(Wd*.5+ph*55),cy+up*H*(.1-.3*fxH(i+14))+ph*ph*22,2,'#dc2626',1-ph)}ctx.globalAlpha=1}
 if(st==='dash'){ctx.save();ctx.lineCap='round';for(let i=0;i<5;i++){const y=cy+(i-2)*H*.16,L=40+fxH(i)*34,x=cx-P.face*(Wd*.5);ctx.globalAlpha=.85;ctx.strokeStyle='#b91c1c';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-P.face*L*.6,y+(i-2)*3,x-P.face*L,y+(i-2)*7);ctx.stroke();
   ctx.strokeStyle='#fecaca';ctx.lineWidth=1.1;ctx.stroke()}ctx.restore()}
 const tw=(t%3.1)/3.1;if(tw<.18){const k=Math.sin(tw/.18*Math.PI),i=Math.floor(t/3.1)%7,a=t*.75+i*Math.PI*2/7;fxStar(cx+Math.cos(a)*Wd*1.2,cy+up*H*.02+Math.sin(a)*H*.17,3+5*k,'#fff',k)}   /* ánh lóe trên mảnh kính */
 ctx.globalAlpha=1;
 for(const e of FXE.a){const u=(t-e.t0)/e.d,fu=1-u,ey=e.gy,bc=e.gy+e.up*e.h/2,eu=e.up;
  if(e.k==='hurt'){   /* kính vỡ: mạng nứt trên người + mảnh bay tung + sương máu */
   const rr=e.h*.62*(.55+.45*Math.min(1,u*5));ctx.save();ctx.globalAlpha=Math.pow(fu,.7);ctx.strokeStyle='#fff';ctx.shadowColor='#bae6fd';ctx.shadowBlur=6;ctx.lineWidth=1.2;
   for(let i=0;i<9;i++){const a=i*Math.PI*2/9+fxH(i+50)*.5,l=rr*(.55+.5*fxH(i+60));ctx.beginPath();ctx.moveTo(cx,bc);ctx.lineTo(cx+Math.cos(a)*l*.5+fxH(i)*3,bc+Math.sin(a)*l*.5);ctx.lineTo(cx+Math.cos(a)*l,bc+Math.sin(a)*l);ctx.stroke()}
   ctx.beginPath();for(let i=0;i<9;i++){const a=i*Math.PI*2/9+fxH(i+50)*.5,l=rr*.34;const X=cx+Math.cos(a)*l,Y=bc+Math.sin(a)*l;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.closePath();ctx.stroke();ctx.restore();
   for(let i=0;i<12;i++){const a=i*Math.PI*2/12+fxH(i+70)*.4,v=30+fxH(i+80)*55;fxShard(cx+Math.cos(a)*v*u,bc+Math.sin(a)*v*u+u*u*34,3.4+fxH(i+90)*3.4,u*(6+i%4)+i,fu,i%3===0)}
   for(let i=0;i<14;i++){const a=i*Math.PI*2/14+fxH(i+100)*.4,v=25+fxH(i+110)*50;fxBlood(cx+Math.cos(a)*v*u,bc+Math.sin(a)*v*u+u*u*46,2+fxH(i+120)*1.6,'#b91c1c',fu)}
  }else if(e.k==='land'){   /* máu bắn tung tóe */
   ctx.save();ctx.globalAlpha=fu*.9;ctx.strokeStyle='#ef4444';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(e.x,ey+1,Wd*(.6+u*2.4)*e.s,(4+u*10)*e.s,0,0,7);ctx.stroke();ctx.restore();
   for(let i=0;i<12;i++){const sd=i<6?-1:1,v=(40+fxH(i+130)*70)*e.s,vy=(60+fxH(i+140)*90)*e.s;fxBlood(e.x+sd*v*u*(.4+fxH(i)*.6),ey+eu*(vy*u-260*u*u*e.s),2+fxH(i+150)*1.8,i%2?'#dc2626':'#7f1d1d',Math.min(1,fu*1.6))}
   for(let i=0;i<4;i++){const sd=i%2?-1:1;fxShard(e.x+sd*(12+i*9)*u*3,ey+eu*(30*e.s*Math.sin(u*Math.PI)),3+i*.6,u*7+i,fu,i===0)}
  }else if(e.k==='jump'){   /* kính vỡ + khói đen bung ra dưới chân */
   for(let i=0;i<6;i++){const sd=i%2?-1:1,v=(16+fxH(i+160)*22);fxShard(e.x+sd*v*u*1.6,ey+eu*(10+u*(20+fxH(i+170)*26)),2.6+fxH(i+180)*2,u*6+i,fu,i%3===0)}
   ctx.save();ctx.globalAlpha=fu*.6;ctx.fillStyle='#14061e';ctx.beginPath();ctx.ellipse(e.x,ey,Wd*(.5+u*1.6),3+u*6,0,0,7);ctx.fill();ctx.restore();
  }else if(e.k==='dash'){   /* vệt chém máu */
   ctx.save();ctx.globalAlpha=fu;ctx.strokeStyle='#ef4444';ctx.shadowColor='#b91c1c';ctx.shadowBlur=8;ctx.lineWidth=3*fu+1;ctx.beginPath();ctx.arc(e.x,bc,e.h*.55+u*36,e.f>0?Math.PI-.9:-.9,e.f>0?Math.PI+.9:.9);ctx.stroke();ctx.restore()}}
 ctx.globalAlpha=1}
/* ---- CỔ THẦN ---- */
const FX_BG=[7,6,5,4,3,2,1,0];   /* mặt nạ vạch 3 hào của bát quái (1=hào liền, 0=hào đứt) */
function fxCoThan(layer,st,cx,cy,H,Wd,mv,onG,gy,up,fl){
 const t=G.t,back=layer==='back',R=Math.max(Wd*1.15,H*.64),hy=cy+up*H*.36,q=Math.floor(t*9);
 if(back){fxTrack(st,H,gy,up);
  const g=ctx.createRadialGradient(cx,cy,R*.1,cx,cy,R*1.5);   /* tiên quang: quầng vàng + tia sáng xoay quanh đầu */
  g.addColorStop(0,'rgba(255,251,235,.34)');g.addColorStop(.45,'rgba(253,230,138,.18)');g.addColorStop(1,'rgba(253,230,138,0)');ctx.globalAlpha=.8+.2*Math.sin(t*2.4);ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.5,0,7);ctx.fill();ctx.globalAlpha=1;
  ctx.save();ctx.fillStyle='rgba(253,230,138,.14)';for(let k=0;k<14;k++){const a=t*.16+k*Math.PI*2/14,len=H*(.78+.24*Math.sin(t*1.3+k*1.7));ctx.beginPath();ctx.moveTo(cx,hy);ctx.lineTo(cx+Math.cos(a-.055)*len,hy+Math.sin(a-.055)*len);ctx.lineTo(cx+Math.cos(a+.055)*len,hy+Math.sin(a+.055)*len);ctx.fill()}ctx.restore();
  ctx.save();ctx.translate(cx,cy);const rr=R*1.12;   /* đạo vận: vòng bát quái phía sau lưng */
  ctx.globalAlpha=.5;ctx.strokeStyle='#fde68a';ctx.lineWidth=1.2;ctx.shadowColor='#a78bfa';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(0,0,rr,0,7);ctx.stroke();ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(0,0,rr*.78,0,7);ctx.stroke();ctx.shadowBlur=0;
  for(let i=0;i<8;i++){const a=t*.32+i*Math.PI/4,m=FX_BG[i];ctx.save();ctx.translate(Math.cos(a)*rr*.89,Math.sin(a)*rr*.89);ctx.rotate(a+Math.PI/2);ctx.globalAlpha=.8;ctx.fillStyle=i%2?'#e9d5ff':'#fde68a';
   for(let k=0;k<3;k++){const y=-3.2+k*3.2;if((m>>k)&1)ctx.fillRect(-5.5,y-.6,11,1.3);else{ctx.fillRect(-5.5,y-.6,4.4,1.3);ctx.fillRect(1.1,y-.6,4.4,1.3)}}ctx.restore()}
  ctx.restore();
  if(onG&&!fl){   /* thái cực + trận đồ dưới chân */
   const rx=Wd*1.25;ctx.save();ctx.translate(cx,gy+2);ctx.scale(1,.2);ctx.rotate(t*.8);ctx.globalAlpha=.7;
   ctx.fillStyle='rgba(255,251,235,.9)';ctx.beginPath();ctx.arc(0,0,rx*.52,-Math.PI/2,Math.PI/2);ctx.fill();ctx.fillStyle='rgba(46,16,101,.9)';ctx.beginPath();ctx.arc(0,0,rx*.52,Math.PI/2,-Math.PI/2);ctx.fill();
   ctx.fillStyle='rgba(255,251,235,.9)';ctx.beginPath();ctx.arc(0,-rx*.26,rx*.26,0,7);ctx.fill();ctx.fillStyle='rgba(46,16,101,.9)';ctx.beginPath();ctx.arc(0,rx*.26,rx*.26,0,7);ctx.fill();ctx.restore();
   ctx.save();ctx.globalAlpha=.85;ctx.strokeStyle='#fde68a';ctx.lineWidth=1.5;ctx.shadowColor='#a78bfa';ctx.shadowBlur=9;ctx.beginPath();ctx.ellipse(cx,gy+2,rx,6.5,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(cx,gy+2,rx*.68,4.4,0,0,7);ctx.stroke();ctx.shadowBlur=0;
   for(let i=0;i<8;i++){const a=-t*.6+i*Math.PI/4;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*rx*.68,gy+2+Math.sin(a)*4.4);ctx.lineTo(cx+Math.cos(a)*rx,gy+2+Math.sin(a)*6.5);ctx.stroke()}ctx.restore()}
  for(let i=0;i<3;i++){const cyc=5.6+i*1.3,tt=t+i*1.9,ph=(tt%cyc)/cyc,op=Math.pow(Math.sin(ph*Math.PI),1.4);   /* phá vỡ hư không: khe nứt mở ra rồi khép lại */
   if(op>.08){const sx=[-1.15,1.2,-1.35][i],sy=[-.3,.12,.55][i];fxCrack(cx+sx*Wd*1.5,cy+up*H*sy,H*(.55+.12*i),[1.25,-1.05,.55][i],i+Math.floor(tt/cyc)*7,op,i===1?'#e879f9':'#c084fc')}}
  return}
 /* ---- lớp trước ---- */
 for(let i=0;i<8;i++){const ph=(t*.36+i/8)%1,x=cx+(fxH(i+40)-.5)*Wd*1.8+Math.sin(t*1.4+i)*6,y=gy+up*H*(.08+1.18*ph);fxStar(x,y,1.6+2.6*(1-ph),i%3?'#fde68a':'#fffbeb',Math.min(1,(1-ph)*1.5)*.95)}   /* tiên quang: hạt sáng bay lên */
 fxFall(4,['#fde68a','#fffbeb'],up,gy,'petal');
 for(let i=0;i<3;i++){if(fxH(q*3+i)<.38)continue;   /* khí tức sấm sét: hồ quang quanh người */
  const a0=fxH(q+i*5)*6.283,a1=a0+.9+fxH(q*2+i)*1.5;fxBolt(cx+Math.cos(a0)*Wd*1.0,cy+Math.sin(a0)*H*.5,cx+Math.cos(a1)*Wd*1.2,cy+Math.sin(a1)*H*.55,q*7+i,i===0?'#c4b5fd':'#a78bfa',1.5,.55+.4*fxH(q+i))}
 const cyc=3.8,ph=t%cyc;if(ph<.3){const k=1-ph/.3,sx=cx+(fxH(Math.floor(t/cyc))-.5)*30;   /* thiên lôi giáng xuống đỉnh đầu */
  fxBolt(sx,Math.max(0,hy-H*2.1)*(up<0?1:0)+(up<0?0:FLOOR),cx,hy,Math.floor(t*30),'#a78bfa',3,k);ctx.save();ctx.globalAlpha=k*.55;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,hy,10+14*(1-k),0,7);ctx.fill();ctx.restore()}
 if(mv){ctx.save();ctx.lineCap='round';for(let i=0;i<4;i++){const ph2=(t*3+i*.25)%1,x=cx-P.face*(Wd*.4+ph2*60),y=cy-H*.25+i*H*.17;ctx.globalAlpha=.7*(1-ph2);ctx.strokeStyle=i%2?'#fde68a':'#c4b5fd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-P.face*24,y+2);ctx.stroke()}ctx.restore();
  for(let i=0;i<2;i++)fxBolt(cx-P.face*Wd*.6,cy+(i?.18:-.18)*H,cx-P.face*(Wd*.6+34),cy+(i?.18:-.18)*H+(fxH(q+i)-.5)*10,q*5+i,'#c4b5fd',1.4,.75)}
 if(st==='dash'){fxCrack(cx-P.face*Wd*1.5,cy,H*1.5,Math.PI/2+.12*Math.sin(t*20),Math.floor(t*14),.9+.1*Math.sin(t*30),'#e879f9')}   /* xé rách hư không theo đường lướt */
 if(st==='stun'){for(let i=0;i<4;i++){const a=t*4+i*1.57;fxStar(cx+Math.cos(a)*Wd*.75,hy-up*H*.3+Math.sin(a)*4,3,'#fde68a',.9)}}
 for(const e of FXE.a){const u=(t-e.t0)/e.d,fu=1-u,ey=e.gy,bc=e.gy+e.up*e.h/2,eu=e.up;
  if(e.k==='jump'){   /* trụ tiên quang + khe nứt dưới chân */
   ctx.save();const g=ctx.createLinearGradient(0,ey,0,ey+eu*e.h*1.7);g.addColorStop(0,'rgba(255,251,235,.85)');g.addColorStop(1,'rgba(253,230,138,0)');ctx.globalAlpha=Math.pow(fu,1.5);ctx.fillStyle=g;
   const w=9*fu+3;ctx.beginPath();ctx.moveTo(e.x-w,ey);ctx.lineTo(e.x+w,ey);ctx.lineTo(e.x+w*.2,ey+eu*e.h*1.7);ctx.lineTo(e.x-w*.2,ey+eu*e.h*1.7);ctx.closePath();ctx.fill();ctx.restore();
   fxCrack(e.x,ey-1,Wd*2.4,0,Math.floor(e.t0*10),Math.sin(Math.min(1,u*1.3)*Math.PI),'#fde68a')
  }else if(e.k==='land'){   /* sóng chấn kim–tím + sấm chạy dọc đất + khe nứt hai bên */
   ctx.save();ctx.globalAlpha=fu;ctx.lineWidth=2.4;ctx.strokeStyle='#fde68a';ctx.shadowColor='#a78bfa';ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(e.x,ey,Wd*(1+u*3.4)*e.s,(5+u*12)*e.s,0,0,7);ctx.stroke();
   ctx.strokeStyle='#c4b5fd';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(e.x,ey,Wd*(.7+u*2.3)*e.s,(3.5+u*8)*e.s,0,0,7);ctx.stroke();ctx.restore();
   for(let i=0;i<4;i++){const sd=i%2?-1:1,L=(34+u*90+i*8)*e.s;fxBolt(e.x+sd*6,ey-2,e.x+sd*L,ey-3+eu*(fxH(Math.floor(t*14)+i)*12),Math.floor(t*14)*3+i,'#c4b5fd',1.6,fu)}
   for(const sd of[-1,1])fxCrack(e.x+sd*(26+30*e.s),ey-3,28*e.s,sd*.18,Math.floor(e.t0*7)+(sd>0?3:0),Math.sin(Math.min(1,u*1.4)*Math.PI),'#c084fc')
  }else if(e.k==='dash'){
   ctx.save();ctx.globalAlpha=fu*.8;ctx.strokeStyle='#fde68a';ctx.lineWidth=2;ctx.shadowColor='#a78bfa';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(e.x,bc,e.h*.55+u*40,e.f>0?Math.PI-.8:-.8,e.f>0?Math.PI+.8:.8);ctx.stroke();ctx.restore()
  }else if(e.k==='hurt'){   /* hư không vỡ nát: mảnh không gian tối bay tung + mạng nứt + sét nổ */
   const rr=e.h*.7*(.5+.5*Math.min(1,u*5));ctx.save();ctx.globalAlpha=Math.pow(fu,.7);ctx.strokeStyle='#e9d5ff';ctx.shadowColor='#a855f7';ctx.shadowBlur=8;ctx.lineWidth=1.3;
   for(let i=0;i<8;i++){const a=i*Math.PI/4+fxH(i+200)*.5,l=rr*(.7+.5*fxH(i+210));ctx.beginPath();ctx.moveTo(cx,bc);ctx.lineTo(cx+Math.cos(a)*l*.5+fxH(i)*3,bc+Math.sin(a)*l*.5);ctx.lineTo(cx+Math.cos(a)*l,bc+Math.sin(a)*l);ctx.stroke()}ctx.restore();
   for(let i=0;i<10;i++){const a=i*Math.PI*2/10+fxH(i+220)*.5,v=26+fxH(i+230)*52,s=5+fxH(i+240)*6,x=cx+Math.cos(a)*v*u,y=bc+Math.sin(a)*v*u+u*u*28;
    ctx.save();ctx.translate(x,y);ctx.rotate(u*(5+i%4)+i);ctx.globalAlpha=Math.min(1,fu*1.5);ctx.fillStyle='rgba(8,3,24,.95)';ctx.strokeStyle=i%2?'#c084fc':'#e879f9';ctx.lineWidth=1.2;ctx.shadowColor='#a855f7';ctx.shadowBlur=6;
    ctx.beginPath();ctx.moveTo(-s*.3,-s);ctx.lineTo(s*.8,-s*.1);ctx.lineTo(s*.1,s*.9);ctx.lineTo(-s*.8,s*.2);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-s*.1,0,.9,0,7);ctx.fill();ctx.restore()}
   for(let i=0;i<5;i++){const a=i*1.257+fxH(i+250);fxBolt(cx,bc,cx+Math.cos(a)*(20+u*60),bc+Math.sin(a)*(20+u*60),Math.floor(t*16)*5+i,'#a78bfa',2,fu*.9)}
  }}
 ctx.globalAlpha=1}
function fxGauTrang(layer,st,cx,cy,H,Wd,mv,gy){
 if(layer==='back'){const r=Math.max(Wd,H)*.9,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(186,230,253,.22)');g.addColorStop(1,'rgba(186,230,253,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();return}
 for(let i=0;i<7;i++){const t=(G.t*.35+i/7)%1,x=cx+Math.sin(i*2.7+G.t*.8)*Wd*.9,y=cy-H*.5+t*H*1.2,al=Math.sin(t*3.14);fxStar(x,y,1.5+1.6*al,'#f0f9ff',.85*al)}
 if(mv)for(let i=0;i<6;i++){const t=(G.t*1.8+i/6)%1;ctx.globalAlpha=1-t;ctx.fillStyle='#e0f2fe';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+t*40),gy-3-t*8,3+t*4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
function fxNika(layer,st,cx,cy,H,Wd,mv,gy){   /* Nika: mây trắng cao su + tia sáng vàng vui nhộn */
 const t=G.t;
 if(layer==='back'){
  const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(.6,'rgba(254,243,199,.14)');g.addColorStop(1,'rgba(254,243,199,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
  ctx.fillStyle='#fff';for(let i=0;i<5;i++){const a=t*1.1+i*1.257,x=cx+Math.cos(a)*Wd*.85,y=cy+Math.sin(a)*H*.38,r0=5+2*Math.sin(t*5+i);ctx.globalAlpha=.55;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(x+(j-1)*r0*.8,y+(j===1?-r0*.4:0),r0*(j===1?1.1:.8),0,7);ctx.fill()}}
  ctx.globalAlpha=1;return}
 for(let i=0;i<8;i++){const a=t*2.2+i*.785,tw=.5+.5*Math.sin(t*7+i*2);fxStar(cx+Math.cos(a)*Wd*.9,cy+Math.sin(a)*H*.5,2+3*tw,i%2?'#fde047':'#ffffff',.4+.6*tw)}
 if(mv)for(let i=0;i<6;i++){const u=(t*1.8+i/6)%1;ctx.globalAlpha=(1-u)*.85;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+u*46),gy-4-u*10,3.5+u*5,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
function fxMiley(layer,st,cx,cy,H,Wd,mv,gy){   /* Miley: hào quang vàng + vệt cước bán nguyệt */
 const t=G.t;
 if(layer==='back'){
  const r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,'rgba(253,224,71,.26)');g.addColorStop(.6,'rgba(250,204,21,.1)');g.addColorStop(1,'rgba(250,204,21,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
  for(let i=0;i<7;i++){const u=(t*.9+i/7)%1,x=cx+(i-3)*Wd*.2,h=(10+8*fxH(i+Math.floor(t*6)))*Math.sin(u*3.14);ctx.globalAlpha=.55*Math.sin(u*3.14);ctx.fillStyle='#fde047';ctx.beginPath();ctx.moveTo(x-3,gy);ctx.lineTo(x,gy-h-6);ctx.lineTo(x+3,gy);ctx.fill()}
  ctx.globalAlpha=1;return}
 for(let i=0;i<6;i++){const a=t*2+i*1.047,tw=.5+.5*Math.sin(t*8+i*2);fxStar(cx+Math.cos(a)*Wd*.85,cy+Math.sin(a)*H*.5,2+2.6*tw,i%2?'#fef08a':'#ffffff',.4+.6*tw)}
 ctx.lineCap='round';ctx.shadowColor='#facc15';ctx.shadowBlur=8;ctx.strokeStyle='#fde68a';
 const a0=t*5;ctx.globalAlpha=.55;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(cx,cy,Math.max(Wd,H)*.62,a0,a0+1.1);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,Math.max(Wd,H)*.62,a0+3.14,a0+4.2);ctx.stroke();
 if(mv)for(let i=0;i<6;i++){const u=(t*1.8+i/6)%1;ctx.globalAlpha=(1-u)*.8;ctx.fillStyle='#d6d3d1';ctx.beginPath();ctx.arc(cx-P.face*(Wd*.4+u*46),gy-3-u*8,3+u*4,0,7);ctx.fill()}
 ctx.globalAlpha=1;
}
function skinFx(kind,layer,st){
 const cx=P.x,H=ph(),Wd=pw(),fl=vFlip(),up=fl?1:-1,gy=fl?P.y-H:P.y,cy=P.y-H/2,onG=P.gnd&&!(P.wings),mv=st==='run'||st==='dash';
 ctx.save();ctx.lineCap='round';
 if(kind==='gautrang'){fxGauTrang(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='nika'){fxNika(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='miley'){fxMiley(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='okarun'){fxOkarun(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='hanako'){fxHanako(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='anya'){fxAnya(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='ngokhong'){fxNgoKhong(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='quyca'){fxQuyCa(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='no8'){fxNo8(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='adam'){fxAdam(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='dungia'){fxDgi(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='asta'){fxAsta(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='killua'){fxKillua(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
  if(kind==='phapsu'){fxPhapSu(layer,st,cx,cy,H,Wd,mv,gy);ctx.restore();return}
 if(kind==='langhon'){fxLangHon(layer,st,cx,cy,H,Wd,mv,onG,gy,up,fl);ctx.restore();return}
 if(kind==='cothan'){fxCoThan(layer,st,cx,cy,H,Wd,mv,onG,gy,up,fl);ctx.restore();return}
 if(kind==='gojo'||kind==='rimuru'||kind==='natsu'||kind==='kaito'||kind==='hiep'||kind==='longvuong'||kind==='thienthan'||kind==='devil'||kind==='bajie'||kind==='tsunade'||kind==='sanji'||kind==='giyu'||kind==='saitama'||kind==='nagi'||kind==='quynhan'||kind==='kaneki'||kind==='karma'||kind==='kiemtien'||kind==='amon'||kind==='bachtrach'||kind==='shoto'||kind==='phuongnguyen'||kind==='thefool'||kind==='lihoavuong'||kind==='inosuke'||kind==='hithan'||kind==='aocuoigiay'||kind==='quyvuong'||kind==='tuxa'||kind==='tade'){skinFxExtra(kind,layer,cx,cy,H,Wd,mv,onG,gy,st);ctx.restore();return}
 if(kind==='moon'){
  if(layer==='back'){
   const pl=.8+.2*Math.sin(G.t*4),r=Math.max(Wd,H)*.95,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);
   g.addColorStop(0,'rgba(255,244,170,.34)');g.addColorStop(.6,'rgba(255,226,140,.16)');g.addColorStop(1,'rgba(255,226,140,0)');
   ctx.globalAlpha=pl;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   /* trăng lưỡi liềm sau lưng */
   const mx=cx-P.face*Wd*.62,my=cy+up*H*.2+Math.sin(G.t*2)*3,mr=H*.34;
   ctx.save();ctx.translate(mx,my);ctx.scale(-P.face,1);ctx.globalAlpha=.85;ctx.shadowColor='#fde047';ctx.shadowBlur=14;
   ctx.beginPath();ctx.arc(0,0,mr,0,7);ctx.clip();ctx.fillStyle='#fde68a';ctx.beginPath();ctx.rect(-2*mr,-2*mr,4*mr,4*mr);ctx.arc(mr*.5,-mr*.12,mr*.82,0,7);ctx.fill('evenodd');ctx.restore();
  }else{
   for(let i=0;i<6;i++){const a=G.t*.9+i*1.047,tw=.5+.5*Math.sin(G.t*6+i*2);
    fxStar(cx+Math.cos(a)*Wd*.95,cy+Math.sin(a)*H*.46,2.5+3*tw,i%2?'#fbcfe8':'#fff7b0',.35+.65*tw)}
   if(mv)for(let i=0;i<9;i++){const t=(G.t*1.7+i/9)%1;fxStar(cx-P.face*(Wd*.4+t*74),cy+(fxH(i)-.5)*H*.9,2+3.2*(1-t),i%2?'#fbcfe8':'#fde047',1-t)}
   else if(!P.gnd)for(let i=0;i<5;i++){const t=(G.t*1.4+i/5)%1;fxStar(cx+(fxH(i+4)-.5)*Wd*.9,gy-up*(4+t*34),2+2*(1-t),'#fde68a',1-t)}
  }
 }else if(kind==='puddle'){
  if(layer==='back'&&onG&&!fl){
   const rx=Wd*.95;ctx.fillStyle='rgba(88,56,30,.6)';ctx.beginPath();ctx.ellipse(cx,gy+2,rx,6.5,0,0,7);ctx.fill();
   ctx.fillStyle='rgba(150,104,62,.45)';ctx.beginPath();ctx.ellipse(cx-3,gy+1,rx*.7,4,0,0,7);ctx.fill();
   ctx.lineWidth=1.5;for(let k=0;k<2;k++){const t=(G.t*.9+k*.5)%1;ctx.globalAlpha=(1-t)*.7;ctx.strokeStyle='#d8b184';ctx.beginPath();ctx.ellipse(cx,gy+2,rx*(.25+.75*t),6.5*(.25+.75*t),0,0,7);ctx.stroke()}
  }else if(layer==='front')fxDrops(['#7a4a22','#9a6a3a','#5b3719'],st,gy,up);
 }else if(kind==='cards'){
  if(layer==='back'&&onG&&!fl){
   const rx=Wd*1.05,ry=7;ctx.fillStyle='rgba(255,182,215,.28)';ctx.beginPath();ctx.ellipse(cx,gy+3,rx,ry,0,0,7);ctx.fill();
   ctx.strokeStyle='rgba(255,150,200,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,gy+3,rx,ry,0,0,7);ctx.stroke();
   ctx.strokeStyle='rgba(253,224,71,.8)';ctx.lineWidth=1.4;ctx.beginPath();
   for(let i=0;i<=6;i++){const a=G.t*.9+i*2.0944;const x=cx+Math.cos(a)*rx*.92,y=gy+3+Math.sin(a)*ry*.92;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
   ctx.beginPath();for(let i=0;i<=6;i++){const a=G.t*.9+Math.PI/3+i*2.0944;const x=cx+Math.cos(a)*rx*.92,y=gy+3+Math.sin(a)*ry*.92;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
  }
  for(let i=0;i<3;i++){const a=G.t*1.5+i*2.0944,z=Math.sin(a);
   if((z>0)!==(layer==='front'))continue;
   const x=cx+Math.cos(a)*Wd*.98,y=cy+z*H*.2-up*H*.06,sc=.85+.2*z,w=14*sc*(.35+.65*Math.abs(Math.cos(G.t*3+i))),h=20*sc;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(G.t*2+i)*.25);ctx.shadowColor='#f9a8d4';ctx.shadowBlur=8;
   ctx.fillStyle='#ffd1e6';ctx.strokeStyle='#e0508f';ctx.lineWidth=1.6;ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
   fxStar(0,0,Math.min(w,h)*.32,'#facc15',1);ctx.restore()}
  if(layer==='front')fxFall(8,['#ffb7d5','#ff8fbf','#ffd6e8'],up,gy,'petal');
 }else if(kind==='xianxia'){
  if(layer==='back'){
   const pl=.8+.2*Math.sin(G.t*3),r=Math.max(Wd,H)*1.05,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);
   g.addColorStop(0,'rgba(253,230,138,.3)');g.addColorStop(.6,'rgba(125,211,252,.13)');g.addColorStop(1,'rgba(253,230,138,0)');
   ctx.globalAlpha=pl;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG&&!fl){ /* trận pháp dưới chân: vòng sáng + vạch xoay */
    const rx=Wd*1.15;ctx.globalAlpha=.8;ctx.strokeStyle='#fde68a';ctx.lineWidth=1.6;ctx.shadowColor='#f59e0b';ctx.shadowBlur=8;
    ctx.beginPath();ctx.ellipse(cx,gy+2,rx,6,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(cx,gy+2,rx*.62,3.8,0,0,7);ctx.stroke();ctx.shadowBlur=0;
    for(let i=0;i<8;i++){const a=G.t*.7+i*.785;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*rx*.62,gy+2+Math.sin(a)*3.8);ctx.lineTo(cx+Math.cos(a)*rx,gy+2+Math.sin(a)*6);ctx.stroke()}}
  }
  for(let i=0;i<6;i++){const a=G.t*(mv?1.5:.8)+i*1.047,z=Math.sin(a);if((z>0)!==(layer==='front'))continue;
   const x=cx+Math.cos(a)*Wd*1.2,y=cy+z*H*.16+Math.sin(G.t*2+i)*4-up*H*.02,sz=8+2*z;
   ctx.shadowColor='#f59e0b';ctx.shadowBlur=6;fxRune(x,y,sz,i+3,i%2?'#fde68a':'#fef3c7',.35+.3*Math.abs(z))}
  if(layer==='front'){ctx.shadowBlur=0;
   for(let i=0;i<6;i++){const t=(G.t*.55+i/6)%1;fxStar(cx+(fxH(i+4)-.5)*Wd*1.5+Math.sin(G.t*2+i)*5,gy+up*H*(.1+1.1*t),1.8+2*(1-t),i%2?'#fde68a':'#bae6fd',(1-t)*.9)}
   fxFall(5,['#fbcfe8','#fff1f2'],up,gy,'petal')}
 }else if(kind==='sharingan'){
  if(layer==='back'){
   const pl=.75+.25*Math.sin(G.t*5),r=Math.max(Wd,H)*1.0,g=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);
   g.addColorStop(0,'rgba(220,38,38,.16)');g.addColorStop(.6,'rgba(127,29,29,.08)');g.addColorStop(1,'rgba(127,29,29,0)');
   ctx.globalAlpha=pl;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
   if(onG&&!fl){ctx.globalAlpha=.4;ctx.fillStyle='#450a0a';ctx.beginPath();ctx.ellipse(cx,gy+2,Wd*1.0,6,0,0,7);ctx.fill()}
  }
  for(let i=0;i<3;i++){const a=G.t*(mv?2.6:1.4)+i*2.094,z=Math.sin(a);if((z>0)!==(layer==='front'))continue;
   const x=cx+Math.cos(a)*Wd*1.25,y=cy-up*H*.0+z*H*.12-H*.32*up*-1+Math.sin(G.t*3+i)*5,dir=Math.cos(a+1.57)>0?1:-1;
   fxCrow(x,y,6+1.5*z,Math.sin(G.t*16+i*2),dir,.9)}
  if(layer==='front'){
   fxFall(8,['#111827','#1f2937','#7f1d1d'],up,gy,'petal');
   const ex=cx+P.face*Wd*.2,ey=cy+up*H*.2,rot=G.t*3,pl=.55+.45*Math.sin(G.t*6);
   ctx.save();ctx.translate(ex,ey);ctx.globalAlpha=pl;ctx.shadowColor='#ef4444';ctx.shadowBlur=10;ctx.fillStyle='#dc2626';ctx.beginPath();ctx.arc(0,0,3,0,7);ctx.fill();
   ctx.fillStyle='#0b0b12';for(let k=0;k<3;k++){const a=rot+k*2.094;ctx.beginPath();ctx.arc(Math.cos(a)*1.7,Math.sin(a)*1.7,.6,0,7);ctx.fill()}ctx.restore();
   if(mv)for(let i=0;i<5;i++){const t=(G.t*2+i/5)%1;ctx.globalAlpha=1-t;fxCrow(cx-P.face*(Wd*.6+t*70),cy+(fxH(i)-.5)*H*.9,4,Math.sin(G.t*18+i),P.face,1-t)}}
 }else if(kind==='beach'){
  if(layer==='back'){
   if(onG&&!fl){const rx=Wd*.95;ctx.fillStyle='rgba(125,211,252,.28)';ctx.beginPath();ctx.ellipse(cx,gy+2,rx,6,0,0,7);ctx.fill();
    ctx.lineWidth=1.5;for(let k=0;k<2;k++){const t=(G.t*.8+k*.5)%1;ctx.globalAlpha=(1-t)*.8;ctx.strokeStyle='#e0f2fe';ctx.beginPath();ctx.ellipse(cx,gy+2,rx*(.3+.7*t),6*(.3+.7*t),0,0,7);ctx.stroke()}}
  }else{
   for(let i=0;i<7;i++){const t=(G.t*.5+i/7)%1,x=cx+Math.sin(G.t*1.6+i*2)*Wd*.8+(fxH(i)-.5)*Wd*.5,y=gy+up*H*(.1+1.05*t),r=2+3*fxH(i+2);
    ctx.globalAlpha=Math.min(1,(1-t)*1.8)*.9;ctx.strokeStyle='#bae6fd';ctx.fillStyle='rgba(186,230,253,.2)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-r*.35,y-r*.35,r*.25,0,7);ctx.fill()}
   ctx.globalAlpha=1;fxFall(10,['#fb7185','#fde047','#38bdf8','#fb923c','#a3e635'],up,gy,'confetti');
   fxDrops(['#f5d79a','#7dd3fc','#e0f2fe'],st,gy,up);
   const tw=.5+.5*Math.sin(G.t*5);fxStar(cx+P.face*Wd*.55,cy+up*H*.42,2+3*tw,'#fef9c3',.4+.6*tw);
  }
 }
 ctx.restore()}
function drawPlayer(){
 const st=animState(),_sk0=SKINS.find(x=>x.id===SHOP.equip),AN=(_sk0&&_sk0.anim)?Object.assign({},ANIM,_sk0.anim):ANIM;
 let list=AN[st];if(AN.apex&&(st==='jump'||st==='fall')&&Math.abs(P.vy)<150)list=AN.apex;
 const fps={run:12,idle:2}[st]||0;
 let fr=list[fps?Math.floor(G.t*fps)%list.length:0];
 if(_sk0&&_sk0.id==='hanako'&&P.ghostT>0&&st!=='hurt'&&st!=='stun')fr=14;
 else if(SKPOSE&&_sk0&&(_sk0.id==='anya'||_sk0.id==='hanako'||_sk0.id==='titan'||_sk0.id==='sesshomaru'||_sk0.id==='hoangde'||_sk0.id==='byakuya')){if(SKPOSE.until>G.t&&st!=='hurt'&&st!=='stun')fr=SKPOSE.f[Math.floor(G.t*SKPOSE.fps)%SKPOSE.f.length];else if(SKPOSE.until<=G.t)SKPOSE=null}
 const CW=(curSpr().naturalWidth||576)/6,sx=((fr-1)%6)*CW,sy=Math.floor((fr-1)/6)*CW;
 const size=64*P.scale;
  if(P.wings){const fl=Math.sin(G.t*14)*.25,k=P.scale;ctx.save();ctx.translate(P.x,P.y-ph()*.62);ctx.globalAlpha=.85;ctx.fillStyle='#e0f2fe';ctx.strokeStyle='#7dd3fc';ctx.lineWidth=2;
    for(const sd of[-1,1]){ctx.save();ctx.scale(sd,1);ctx.rotate(-.5+fl);ctx.beginPath();ctx.moveTo(8*k,0);ctx.quadraticCurveTo(46*k,-26*k,40*k,10*k);ctx.quadraticCurveTo(26*k,2*k,8*k,8*k);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
    ctx.restore()}
  const _sk=SKINS.find(x=>x.id===SHOP.equip);
  if(_sk&&_sk.fx==='hero'&&!G.contrast){
    const cx=P.x,cy=P.y-ph()/2,r=Math.max(pw(),ph())*.85,pl=.75+.25*Math.sin(G.t*6);
    ctx.save();ctx.globalAlpha=pl;
    const gr=ctx.createRadialGradient(cx,cy,r*.1,cx,cy,r);
    gr.addColorStop(0,'rgba(250,204,21,.28)');gr.addColorStop(.55,'rgba(56,189,248,.16)');gr.addColorStop(1,'rgba(56,189,248,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
    if(st==='run'||st==='dash'||!P.gnd){
      ctx.strokeStyle=st==='dash'?'rgba(186,230,253,.9)':'rgba(186,230,253,.55)';ctx.lineWidth=2;ctx.lineCap='round';
      for(let k=0;k<4;k++){
        const ly=P.y-ph()*(.2+.2*k),ln=16+((G.t*90+k*23)%22),off=((G.t*140+k*37)%26);
        const x0=cx-P.face*(pw()*.55+off);
        ctx.beginPath();ctx.moveTo(x0,ly);ctx.lineTo(x0-P.face*ln,ly);ctx.stroke();
      }
    }
    ctx.restore();
  }
  if(_sk&&_sk.fx&&_sk.fx!=='hero'&&!G.contrast)skinFx(_sk.fx,'back',st);
  ctx.save();
 if(G.contrast)ctx.filter='brightness(0) invert(1)';
 if(P.inv>0&&Math.floor(P.inv*12)%2===0)ctx.globalAlpha=.35;
 if(vFlip()){ctx.translate(P.x,P.y-ph());ctx.scale(P.face,-1)}else{ctx.translate(P.x,P.y);ctx.scale(P.face,1)}
 if(curSpr().complete&&curSpr().naturalWidth)ctx.drawImage(curSpr(),sx,sy,CW,CW,-size/2,-size*.92,size,size);
 else{ctx.fillStyle='#f9a8d4';ctx.fillRect(-14*P.scale,-56*P.scale,28*P.scale,56*P.scale)}
 ctx.restore();
 if(_sk&&_sk.fx&&_sk.fx!=='hero'&&!G.contrast)skinFx(_sk.fx,'front',st);
 if(P.arm){ctx.save();ctx.strokeStyle=P.arm.c;ctx.lineWidth=4;ctx.globalAlpha=.5+.3*Math.sin(G.t*8);ctx.shadowColor=P.arm.c;ctx.shadowBlur=10;const R=Math.max(pw(),ph())*.78;ctx.beginPath();ctx.arc(P.x,P.y-ph()/2,R,0,7);ctx.stroke();if(P.arm.ref){ctx.fillStyle=P.arm.c;for(let i=0;i<10;i++){const a=i*.628+G.t;ctx.beginPath();ctx.moveTo(P.x+Math.cos(a-.1)*R,P.y-ph()/2+Math.sin(a-.1)*R);ctx.lineTo(P.x+Math.cos(a)*(R+9),P.y-ph()/2+Math.sin(a)*(R+9));ctx.lineTo(P.x+Math.cos(a+.1)*R,P.y-ph()/2+Math.sin(a+.1)*R);ctx.fill()}}else{ctx.fillStyle='rgba(22,163,74,.12)';ctx.fill()}ctx.restore()}
 if(P.shield>0){if(isBear())bearShieldRing();else if(isMage())mageShieldRing();else if(isKil())kilShieldRing();else if(isAsta())astShieldRing();else if(isAdm())admShieldRing();else if(isDgi())dgiShieldRing();else if(isKai())kaiShieldRing();else if(isCsm())csmShieldRing();else if(isOkr())okrShieldRing();else if(isWk())wkShieldRing();else if(isAny())anyShieldRing();else if(isHan())hanShieldRing();else if(isMil())milShieldRing();else{ctx.strokeStyle='#38bdf8';ctx.globalAlpha=.6;ctx.lineWidth=2;ctx.beginPath();ctx.arc(P.x,P.y-ph()/2,Math.max(pw(),ph())*.7,0,7);ctx.stroke();ctx.globalAlpha=1}}
 if(P.frozen>0){ctx.fillStyle='rgba(103,232,249,.35)';ctx.fillRect(P.x-pw()/2,P.y-ph(),pw(),ph())}
 if(P.para>0){ctx.fillStyle='rgba(250,204,21,.35)';ctx.fillRect(P.x-pw()/2,P.y-ph(),pw(),ph());ctx.strokeStyle='#fef08a';ctx.lineWidth=2;
  for(let i=0;i<3;i++){const sx=P.x+rnd(-pw()/2,pw()/2),sy=P.y-rnd(0,ph());ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+rnd(-9,9),sy+rnd(-9,9));ctx.stroke()}}
 if(P.dot){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(P.x,P.y-ph()/2,2.5,0,7);ctx.fill()}
}

function drawHUD(){
 $('hp').textContent=Math.ceil(G.hp);{const mx=Math.max(10,P.hpCap||300),unit=Math.max(10,Math.ceil(mx/30)),seg=Math.ceil(mx/unit),on=Math.ceil(G.hp/unit);$('hpbar').innerHTML=Array.from({length:seg},(_,i)=>`<i style="display:inline-block;width:6px;height:12px;margin-right:1px;border-radius:2px;background:${i<on?(G.hp/mx<.35?'#ef4444':'#22c55e'):'#374151'}"></i>`).join('')}$('rd').textContent=G.round;
 $('tm').textContent=G.timeLeft.toFixed(1);$('dm').textContent=dmgOf(G.round);
 $('mp').textContent=G.map.name+(MP.on?' · 👤 '+MP.ps[MP.cur].name:'')+(ON.on?' · 🌐 '+(ON.pt.hp===undefined?'':'Đồng đội ❤'+Math.round(ON.pt.hp)):'');
 const s=[];if(G.boss&&!G.boss.dead)s.push('🔫 J: bắn boss');
 if(G.wh&&G.wh.k)s.push(WHN[G.wh.k]);if(G.gf&&G.gf.k)s.push(G.gf.k==='low'?'🪐 Trọng lực yếu':'🌀 Bị kéo');
 if(P.shield)s.push('🛡️x'+P.shield);if(P.poison.length)s.push('☠️x'+P.poison.length);
 if(ngMarkN&&P.ngMarks&&ngMarkN())s.push('☠️Ấn '+ngMarkN()+'/5');if(P.root>0)s.push('🪢trói');if(P.mute>0)s.push('🤐câm');if(P.burn>0)s.push('🔥cháy');if(P.slow>0)s.push('🥶chậm');if(G.ev&&EVN[G.ev.k])s.push(EVN[G.ev.k]);if(G.ev&&G.ev.k==='disaster')s.push('🌪 '+G.ev.d.name);if(P.frozen>0)s.push('❄️băng');if(P.para>0)s.push('⚡tê liệt');if(P.psT>0)s.push('🌼nhanh');if(P.pjT>0)s.push('💜nhảy thấp');if(P.hasDash)s.push('💨Lướt');if(P.wings)s.push('🪽Cánh');if(P.inf)s.push('♾️Vô hạn');if(P.delay)s.push('⏳Trì hoãn');if(P.lamp)s.push('🔦Đèn pin');if(G.quickRound)s.push('⚡Nhanh gọn');
 $('hstat').textContent=s.join('  ');
 $('tsh').style.display=(G.boss&&!G.boss.dead)?'':'none';
 $('td').style.display=P.hasDash?'':'none';
 $('tbl').style.display=P.skills.includes('blast')?'':'none';
 $('tbl').textContent=P.blastCD>0?'💥'+Math.ceil(P.blastCD):'💥';
 updSkBar();
}

/* ============ FLOW ============ */
function hideAll(){['m-menu','m-quiz','m-buff','m-over'].forEach(id=>$(id).classList.add('hide'))}

function startRun(){
 G.jesterSaved=null;G.jesterRule=null;G.sgLost=null;G.sgWrap=false;G.sgCr=[];
 /* Xóa mọi hiệu ứng lõi (lo_*) của lượt cũ để không kéo sang lượt mới */
 for(const k of Object.keys(P)){if(k.startsWith('lo_'))delete P[k]}
 P.immP={};delete P.clownT;delete P.windN;G.surviveRound=false;G.ktS=null;G.fxR=[];G.sandW=null;G.abyss=null;G.abyssB=null;G.bdTrail=[];G.vTrail=[];G.echo=[];G.clone=null;G.anchor=null;G.cyc=null;G.thd=null;G.bolts=[];G.lastPend=null;G.pickN=1;
 delete P.arm;delete P.sky;delete P.airJ;delete P.mom;delete P.bdT;delete P.stepA;delete P.toughUsed;delete P.regenOn;delete P.postDash;delete P.wasCr;delete P.lowBoost;delete P.lastAir;delete P.wasG;
 P.skSlot={};SKBAR_KEY=null;
 Object.assign(P,{quick:false,wings:false,inf:false,lamp:false,delay:false,exp:{},tiny:false,smart:false,invest:false,sixth:false,skCD:{},pact:false,regen:false,regenT:0,hpCap:0,sprintT:0,ghostT:0,x:450,y:FLOOR,vx:0,vy:0,face:1,cr:false,gnd:true,jumps:1,maxJ:1,dash:0,dashCD:0,hasDash:false,skills:[],blastCD:0,inv:1,frozen:0,slow:0,poison:[],pt:0,scale:1,shrinks:0,speedM:1,speedRound:1,jumpM:1,shield:0,dot:false,walk:0,fat:false,charge:false,chargeT:0,decoy:false,decoyUsed:false,absorb:false,dodge:0});
 Object.assign(G,{luckShield:0,jack:null,contrast:false,easyRound:false,upgradeDraw:false,bet2:null,dmgAdd:0,speedAdj:1,sizeAdj:1,betPrev:undefined,calmRound:false,nextB:null,nextType:null,timeStop:0,challengeRound:false,hp:30,round:1,bulletM:1,bulletSlowR:1,healPerQ:1,imm:{},corrects:0,storm:0,stormCD:0,parts:[],texts:[],bullets:[],banner:null,bannerT:0,mode:'playing',map:MAPS[0],envPool:null,breed:false,heartT:1.5,pend:{immune:{},slow:1,speed:1,env:null,breed:false}});
 Qstate.used=[];
 if(MP.skip)return;
 setupRound();
}

function setupRound(){
 const pd=G.pend;
 if(P.bhStore>0){const n=P.bhStore*2;G.hp=P.hpCap?Math.min(P.hpCap,G.hp+n):G.hp+n;popText('🔖 Bách Hào Ấn hoàn '+n+' máu',P.x,P.y-110,'#fbbf24');P.bhStore=0}
 P.buoyUsed=false;if(P.lo_beg&&!G.rsDo){coinGain(10);popText('🪙 +10 xu',P.x,P.y-125,'#fde047')}
 if(!G.rsDo)G.lastPend=JSON.parse(JSON.stringify(pd));
 P.windN=0;G.vTrail=[];G.echo=[];G.clone=null;G.anchor=null;G.cyc=null;G.thd=null;G.bolts=[];P.chStart=null;P.vjT=0;G.sandW=null;G.abyss=null;G.abyssB=null;P.furyT=0;P.stillT=0;P.adaptSeen={};P.willUsed=false;P.willT=0;G.gambleM=1;G.slowT=0;G.tempoPend=false;G.bdTrail=[];
 if(P.lo_gamble&&!G.rsDo){if(Math.random()<.5){G.gambleM=1.25;popText('🎲 Canh Bạc: +25% sát thương!',P.x,P.y-110,'#fde047')}else{G.hp=Math.max(1,G.hp-3);popText('🎲 Canh Bạc: -3 máu',P.x,P.y-110,'#ef4444')}}
G.fxR=[];G.ktS=null;if(P.lo_clown)clownRoll();
 for(const k in P.exp){if(G.round>P.exp[k]){P[k]=false;delete P.exp[k]}}
 G.timeLeft=Math.min(45,20+(G.round-1)*3);G.spawnT=.6;G.heartT=1.5;G.bullets=[];
 G.imm=Object.assign({},pd.immune,P.immP||{});if(P.lo_antipoi)G.imm.poison=true;G.filtN=pd.filt||0;G.filtSet=null;G.bulletSlowR=pd.slow;P.speedRound=pd.speed;G.breed=pd.breed;
 G.pend={immune:{},slow:1,speed:1,env:null,breed:false};G.roundStartHP=G.hp;
 G.jesSac=0;G.ev=null;G.evCD=rnd(7,12);P.regenOn=false;G.sand=[];G.spot=[];G.dsStorm=null;G.nestT=0;G.nestPulse=null;G.nestCD=14;G.silk=[];G.vortex=null;G.vortCD=12;G.tideT=0;G.tideHigh=false;G.spotCD=6;G.sandCD=5;G.dsCD=14;sgRestore();G.sgWrap=false;G.sgCr=[];G.toxic=[];G.toxCD=8;G.tp=[];G.tpCD=4;P.tpB=0;P.tpDashSlow=0;P.tpGold=false;
 G.challengeRound=!!pd.challenge;if(G.challengeRound)G.timeLeft*=2;
 G.surviveRound=!!pd.survive;if(G.surviveRound)G.timeLeft=Math.round(G.timeLeft*1.4);
 G.quickRound=!!pd.quick;if(G.quickRound)G.timeLeft=Math.max(8,Math.round(G.timeLeft*.65));
 G.calmRound=!!pd.calm;G.contrast=!!pd.contrast;G.easyRound=!!pd.easy;if(P.tiny)gainHP(Math.max(1,Math.round(2*DIFF.heal)));if(P.lo_titan&&P.lo_big){gainHP((P.hpCap||300)*.01);popText('🦣 +10% máu',P.x,P.y-90,'#fbbf24')}
 if(pd.env){G.map=MAPS.find(m=>m.id===pd.env);G.envPool=ENV_POOL[pd.env];G.rsKeep=false}
 else{G.envPool=null;if(!G.rsKeep)G.map=pick(MAPS.filter(m=>m!==G.map));G.rsKeep=false}
 G.wh=null;G.gf=null;G.mp=null;G.blocks=[];P.psT=0;P.pjT=0;P.padT=0;P.iv=0;startBoss();G.hadBoss=!!G.boss;G.halfRound=!!pd.half&&!G.boss;G.halfBoss=!!pd.half&&!!G.boss;
 if(G.halfBoss){const b=G.boss;b.hp*=.5;b.max*=.5;b.barMax*=.5;popText('⚖️ Boss giảm 50% máu & sát thương',W/2,120,'#fbbf24')}
 if(G.halfRound){G.timeLeft=Math.max(6,Math.round(G.timeLeft*.5));popText('⚖️ Giảm 50% đạn, thời gian, loại đạn',W/2,120,'#fbbf24')}
P.inv=pd.invincible||1.2;G.mode='playing';
 hideAll();
 banner(G.boxNote?(G.boxNote+' · Vòng '+G.round):`Vòng ${G.round} — ${G.map.name}`);G.boxNote=null;if(G.boss)bossIntro();
 updateHUDStatic();
}
function updateHUDStatic(){drawHUD()}

function startRevive(){
 G.mode='quiz';Q.kind='revive';Q.n=0;
 $('qt').textContent='💔 Hồi sinh sinh tử';
 $('qs').textContent='Trả lời ĐÚNG câu này để hồi sinh. Sai ngay câu đầu = Game Over.';
 nextQ();
}
function openBonus(){
 G.mode='quiz';Q.kind='bonus';Q.n=0;
 $('qt').textContent='🎓 Câu hỏi thưởng';
 $('qs').textContent='Không bắt buộc. Trả lời đúng +10 HP, sai không bị phạt.';
 nextQ();
}

function nextQ(){
 const d=P.smart?3:(G.round<=4?1:G.round<=9?2:3);
 let pool=QUESTIONS.filter(q=>q.d===d&&!Qstate.used.includes(q));
 if(!pool.length)pool=QUESTIONS.filter(q=>!Qstate.used.includes(q));
 if(!pool.length){Qstate.used=[];pool=QUESTIONS}
 Q.cur=pick(pool);Qstate.used.push(Q.cur);
 renderQ();
}

function renderQ(){
 const q=Q.cur,box=$('qo');box.innerHTML='';Q.qt=(P.quick&&Q.kind!=='pop')?5:0;
 $('qx').textContent=q.q;
 const ord=q.o.map((_,k)=>k);
 for(let k=ord.length-1;k>0;k--){const r=Math.floor(Math.random()*(k+1));[ord[k],ord[r]]=[ord[r],ord[k]]}
 Q.ca=ord.indexOf(q.a);
 ord.forEach((src,i)=>{
   const b=document.createElement('button');b.className='opt';b.textContent=String.fromCharCode(65+i)+'. '+q.o[src];
   b.onclick=()=>answer(i);box.appendChild(b);
 });
 $('qexp').textContent='';$('qa').innerHTML='';
 if(Q.kind==='bonus')addBtn($('qa'),'Bỏ qua',showBuffs,'o');
 Q.wager=0;
 if(P.lo_buoy&&!P.buoyUsed&&Q.kind!=='pop'){
   const bb=document.createElement('button');bb.className='btn o';bb.textContent='🛟 Loại 2 đáp án sai';
   bb.onclick=()=>{P.buoyUsed=true;let n=0;[...box.children].forEach((o,j)=>{if(j!==Q.ca&&n<2){n++;o.disabled=true;o.style.opacity='.25'}});bb.remove();sk.remove()};
   const sk=document.createElement('button');sk.className='btn o';sk.textContent='🛟 Bỏ qua câu này';
   sk.onclick=()=>{P.buoyUsed=true;Qstate.used.push(q);nextQ()};
   $('qa').append(bb,sk);
 }
 if(P.lo_wager&&Q.kind!=='pop'&&Q.kind!=='popdone'&&Q.kind!=='revive'){
   const bet=Math.max(1,Math.round(G.hp*.2)),wb=document.createElement('button');wb.className='btn r';wb.textContent='🎲 Cược '+bet+' máu (×3 xu, hoàn máu nếu đúng)';
   if(G.hp-bet<1)wb.disabled=true;
   wb.onclick=()=>{if(G.hp-bet<1)return;G.hp-=bet;Q.wager=bet;wb.remove()};
   $('qa').appendChild(wb);
 }
 $('m-quiz').classList.remove('hide');
}

function addBtn(parent,label,fn,cls){
 const b=document.createElement('button');b.className='btn '+(cls||'');b.textContent=label;b.onclick=fn;parent.appendChild(b);
}

function answer(i){
 const q=Q.cur,ok=i===Q.ca;const qleft=Q.qt||0;Q.qt=0;bet2Track(ok);
 if(P.lo_wisdom){if(ok){P.wsN=(P.wsN||0)+1;if(P.wsN>=3){P.wsN=0;coinGain(30);popText('📚 +30 xu',P.x,P.y-110,'#fde047')}}else P.wsN=0}
 {const wg=Q.wager;Q.wager=0;if(wg){if(ok){G.hp=Math.min(P.hpCap||300,G.hp+wg);popText('🎲 Thắng cược! ×3 xu',P.x,P.y-110,'#fde047')}else popText('🎲 Thua cược: -'+wg+' máu',P.x,P.y-110,'#ef4444')}Q.wm=wg?3:1}
 if(P.lo_scholar){if(ok){P.shield=Math.min(3,(P.shield||0)+1);popText('🎓 +1 giáp',P.x,P.y-95,'#38bdf8')}else if(P.shield>0){P.shield--;popText('🎓 -1 giáp',P.x,P.y-95,'#ef4444')}}
 if(ok){coinGain((P.invest?2:1)*(Q.wm||1));if(P.pact)gainHP(1);if(P.smart)gainHP(3);if(P.quick&&Q.kind!=='pop')gainHP(Math.max(1,Math.ceil(qleft)))}
 [...$('qo').children].forEach((b,j)=>{
   b.disabled=true;
   if(j===Q.ca)b.classList.add('ok');else if(j===i&&!ok)b.classList.add('bad');
 });
 $('qexp').textContent=(ok?'✅ Chính xác! ':'❌ Chưa đúng. ')+(q.e||'');
 if(ok&&G.mode==='playing'&&G.boss&&!G.boss.dead&&G.boss.d.ai==='casino'){G.luckShield=Math.min(1,(G.luckShield||0)+1);popText('🍀 Khiên May Mắn sẵn sàng',P.x,P.y-110,'#fbbf24')}
 const act=$('qa');act.innerHTML='';
 if(Q.kind==='pop'){popResolve(ok,false)}else if(Q.kind==='revive'){
   if(ok){
     Q.n++;G.corrects++;learnHook();gainHP(G.healPerQ);popText(`+${G.healPerQ*10} HP`,P.x,P.y-80,'#10b981');
     addBtn(act,'⚔️ Vào chơi ngay',resumeGame,'g');
     addBtn(act,'➕ Trả lời tiếp để tích máu',nextQ,'');
   }else{
     if(Q.n===0)addBtn(act,'💀 Xem kết quả',()=>gameOver('Trả lời sai câu hỏi đầu tiên!'),'r');
     else addBtn(act,'⚔️ Vào chơi tiếp',resumeGame,'g');
   }
 }else{
   if(ok){gainHP(P.smart?0:1);G.corrects++;learnHook()}
   addBtn(act,'🎁 Chọn thẻ hiệu ứng',showBuffs,'g');
 }
}

function resumeGame(){
 hideAll();
 G.bullets=G.bullets.filter(b=>{const dx=b.x-P.x,dy=b.y-(P.y-ph()/2);return Math.hypot(dx,dy)>140});
 P.inv=1.5;G.mode='playing';
}

/* ============ BUFFS ============ */
const SKN={dash:'💨 Lướt Dash',blast:'💥 Bộc Phá'};
const ENVS=[{id:'lab',n:'Phòng Thí Nghiệm',ic:'🧪'},{id:'temple',n:'Độ Kiếp Trận Pháp',ic:'⛩️'},{id:'dungeon',n:'Hầm Ngục Cổ',ic:'🏚️'},{id:'minimal',n:'Tối Giản',ic:'⬛'},{id:'space',n:'Trạm Vũ Trụ',ic:'🪐'}];
const ENV_POOL={lab:['sine','orb','laser','boomerang','chain'],temple:['orb','accel','burst','homing','expanding'],dungeon:['roller','spike','bomb','venom','high'],minimal:['high','rain','splitter','phantom','accel'],space:['frost','freeze','blackhole','gravity','phantom'],casino:['card','dice','coin','bouncer','orb'],ice:['icicle','frost','freeze','rain','roller'],void:['blackhole','portal','phantom','gravity','accel'],woods:['homing','phantom','orb','sine','splitter'],cityz:['meteor','roller','high','mine','boulder'],bamboo:['boomerang','rain','sine','sniper','high'],castle:['homing','expanding','phantom','boomerang','burst'],deep:['blackhole','gravity','sine','venom','orb'],dragon:['meteor','bomb','burst','nova','expanding'],bonglai:['orb','sine','homing','laser','expanding'],circus:['bomb','bouncer','roller','boomerang','orb','gift'],desert:['sine','accel','burst','homing','expanding'],poison:['orb','sine','homing','venom','splitter','burst'],abyss:['orb','sine','homing','splitter','gravity','phantom'],nest:['homing','expanding','phantom','splitter','venom','sine']};
const BASE_BUFFS=[
 {ic:'🦘',t:'Nhảy Kép',d:'Thêm 1 lần nhảy trên không.',ok:()=>P.maxJ<2,apply:()=>{P.maxJ=2}},
 {ic:'💨',t:'Lướt Dash',d:'Kỹ năng chủ động: lướt 0.3s xuyên đạn, hồi 3s (Shift).',ok:()=>!P.skills.includes('dash'),skill:'dash'},
 {ic:'💥',t:'Bộc Phá',d:'Kỹ năng chủ động: làm nổ mọi đạn trong bán kính 260px, hồi 12s (Q).',ok:()=>!P.skills.includes('blast'),skill:'blast'},
 {ic:'🔽',t:'Thu Nhỏ',d:'-15% kích thước và hitbox (tối đa 3 lần).',ok:()=>P.shrinks<3,apply:()=>{P.shrinks++;P.scale*=.85}},
 {ic:'⚡',t:'Tăng Tốc & Bật Cao',d:'+15% tốc độ chạy và lực nhảy.',ok:()=>true,apply:()=>{P.speedM*=1.15;P.jumpM*=1.15}},
 {ic:'🛡️',t:'Giáp Năng Lượng',d:'Chặn miễn phí 1 đòn trúng.',ok:()=>true,apply:()=>{P.shield++}},
 {ic:'💚',t:'Hồi Phục & Thanh Tẩy',d:'+3 HP và xóa Độc, Băng, Tuyết.',ok:()=>true,apply:()=>{gainHP(3);P.poison=[];P.slow=0;P.frozen=0}},
 {ic:'🎯',t:'Tâm Điểm',d:'Hiện chấm sáng ở tâm hitbox.',ok:()=>!P.dot,apply:()=>{P.dot=true}},
 {ic:'🧊',t:'Kháng Băng',d:'Miễn nhiễm Băng và Tuyết trong vòng kế tiếp.',ok:()=>!(P.immP&&P.immP.ice),apply:()=>{P.immP=P.immP||{};P.immP.ice=true}},
 {ic:'🔌',t:'Kháng Điện',d:'Miễn nhiễm Đạn điện lan trong vòng kế tiếp.',ok:()=>!(P.immP&&P.immP.elec),apply:()=>{P.immP=P.immP||{};P.immP.elec=true}},
 {ic:'☠️',t:'Kháng Độc',d:'Miễn nhiễm Đạn độc trong vòng kế tiếp.',ok:()=>!(P.immP&&P.immP.poison),apply:()=>{P.immP=P.immP||{};P.immP.poison=true}},
 {ic:'🕳️',t:'Kháng Hố Đen',d:'Miễn nhiễm Hố đen và Bom đẩy lùi trong vòng kế tiếp.',ok:()=>!(P.immP&&P.immP.gravity),apply:()=>{P.immP=P.immP||{};P.immP.gravity=true}},
 {ic:'🧬',t:'Khổng Lồ Hóa',d:'Nhân đôi HP hiện tại, kích thước +45% vĩnh viễn.',risk:true,ok:()=>true,apply:()=>{G.hp*=2;P.scale*=1.45}},
 {ic:'📚',t:'Thỏa Ước Học Giả',d:'Đạn nhanh hơn 20%; mỗi câu đúng khi hồi sinh +20 HP.',risk:true,ok:()=>true,apply:()=>{G.bulletM*=1.2;G.healPerQ=2}},
 {ic:'👼',t:'Thế Thân',d:'Một lần duy nhất: khi về 0 HP tự hồi 1 HP, không cần trả lời câu hỏi.',ok:()=>!P.decoy&&!P.decoyUsed,apply:()=>{P.decoy=true}},
 {ic:'🕸️',t:'Hấp Thụ Đạn',d:'Cứ né được 10 viên đạn thì hồi 1 HP.',ok:()=>!P.absorb,apply:()=>{P.absorb=true}},
 {ic:'🧭',t:'Bậc Thầy Né Tránh',d:'Vòng kế tiếp: bạn nhanh hơn 20%, đạn chậm hơn 20%.',ok:()=>true,apply:()=>{G.pend.speed*=1.2;G.pend.slow*=.8}},
 {ic:'💗',t:'Sinh Sôi Nảy Nở',d:'Vòng kế tiếp xuất hiện đạn trái tim: chạm vào để hồi 1 HP.',ok:()=>!G.pend.breed,apply:()=>{G.pend.breed=true}},
 {ic:'🥩',t:'Da Dày Thịt Béo',d:'Mỗi lần trúng đạn có 50% cơ hội giảm một nửa sát thương.',ok:()=>!P.fat,apply:()=>{P.fat=true}},
 {ic:'🏃',t:'Xung Phong',d:'Cứ 10 giây có 1 lá chắn. Nếu có Lướt Dash, mỗi lần lướt tạo lá chắn.',ok:()=>!P.charge,apply:()=>{P.charge=true}}
];
const EXTRA_CARDS=[
 {ic:'😈',t:'Khế Ước Quỷ Dữ',d:'Đạn gây thêm 2 sát thương. Mỗi câu trả lời đúng cộng thêm 1 HP.',risk:true,ok:()=>!P.pact,apply:()=>{P.pact=true}},
 {ic:'🌱',t:'Tái Sinh',d:'Cứ 3 giây hồi 1 HP.',ok:()=>!P.regen,apply:()=>{P.regen=true}},
 {ic:'✨',t:'Khiên Thánh Quang',d:'Kỹ năng chủ động (E): tạo 1 lớp khiên, hồi 15 giây.',ok:()=>!P.skills.includes('holy'),skill:'holy'},
 {ic:'⏸️',t:'Ngưng Đọng Thời Gian',d:'Kỹ năng chủ động (R): đạn đứng yên 3 giây, hồi 25 giây.',ok:()=>!P.skills.includes('stop'),skill:'stop'},
 {ic:'⚡',t:'Siêu Tốc',d:'Kỹ năng chủ động (F): tăng 20% tốc độ trong 5 giây, hồi 14 giây.',ok:()=>!P.skills.includes('sprint'),skill:'sprint'},
 {ic:'🎲',t:'Thử Thách Mưa Bom',d:'Vòng sau gấp đôi thời gian và có mưa bom. Thắng thêm 10 HP.',risk:true,ok:()=>!G.pend.challenge,apply:()=>{G.pend.challenge=true}},
 {ic:'🌳',t:'Trưởng Thành',d:'Giới hạn HP tối đa 300 và ngay lập tức đầy 300 HP.',risk:true,ok:()=>!P.hpCap,apply:()=>{P.hpCap=300;G.hp=300}},
 {ic:'👻',t:'Tàng Hình',d:'Kỹ năng chủ động (G): đi xuyên qua đạn trong 3 giây, hồi 18 giây.',ok:()=>!P.skills.includes('ghost'),skill:'ghost'},
 ];
const NEW2=[
 {ic:'🐣',t:'Khổng Lồ Tí Hon',d:'Mỗi vòng bắt đầu cộng thêm 2 HP.',ok:()=>!P.tiny,apply:()=>{P.tiny=true}},
 {ic:'🧠',t:'Thử Thách Thông Minh',d:'Từ giờ toàn câu hỏi khó. Trả lời đúng +3 HP.',risk:true,ok:()=>!P.smart,apply:()=>{P.smart=true}},
 {ic:'🎲',t:'Đánh Cược',d:'Máu hiện tại về 10. Nếu thắng vòng tiếp theo, hoàn trả lại toàn bộ máu đã mất.',risk:true,ok:()=>G.betPrev===undefined,apply:()=>{G.betPrev=G.hp;G.hp=10}},
 {ic:'👁️',t:'Giác Quan Thứ 6',d:'Hiện đường đi dự kiến của viên đạn sắp xuất hiện.',ok:()=>!P.sixth,apply:()=>{P.sixth=true}},
 {ic:'🕊️',t:'Bình Yên',d:'Vòng sau không có thiên tai.',ok:()=>!G.pend.calm,apply:()=>{G.pend.calm=true}},
 {ic:'💰',t:'Đầu Tư',d:'Mỗi câu trả lời đúng nhận x2 xu.',ok:()=>!P.invest,apply:()=>{P.invest=true}},
 {ic:'💱',t:'Lấy Tiền Đổi Mạng',d:'Trừ 50% xu (tối đa 100 xu) và nhận lại HP bằng 1/2 số xu đã trừ.',risk:true,ok:()=>SHOP.coins>0,apply:()=>{const d=Math.min(100,Math.floor(SHOP.coins*.5));SHOP.coins-=d;saveShop();updateCoinUI();gainHP(Math.floor(d/2));popText('💱 +'+Math.floor(d/2)+' HP',P.x,P.y-80,'#fde047')}},
 {ic:'🛡️',t:'Không Thể Cản Phá',d:'Bất tử 5 giây đầu vòng sau.',ok:()=>!G.pend.invincible,apply:()=>{G.pend.invincible=5}}
];
const NEW3=[
 {ic:'🌙',t:'Tương Phản',d:'Map tiếp theo: nhân vật hóa trăng sáng, đạn đen.',ok:()=>!G.pend.contrast,apply:()=>{G.pend.contrast=true}},
 {ic:'🎰',t:'Nổ Hũ',d:'3 vòng tới: câu đúng không nhận xu ngay mà dồn lại. Sống hết 3 vòng nhận x2 số xu dồn; chết thì mất hết.',risk:true,ok:()=>!G.jack,apply:()=>{G.jack={left:3,pool:0}}},
 {ic:'💎',t:'Đầu Tư II',d:'Trả 100 xu: lượt rút thẻ sau có tỷ lệ Vàng và Kim cương cao hơn.',ok:()=>SHOP.coins>=100&&!G.upgradeDraw,apply:()=>{SHOP.coins-=100;saveShop();updateCoinUI();G.upgradeDraw=true}},
 {ic:'⏱️',t:'Kiểm Tra Nhanh',d:'Mỗi câu hỏi có 5 giây. Trả lời càng nhanh càng nhiều HP (5 giảm dần).',ok:()=>!P.quick,apply:()=>{P.quick=true}},
 {ic:'❄️',t:'Băng Sương',d:'Kỹ năng chủ động (H): đứng yên và miễn sát thương trong 2 giây, hồi 20 giây.',ok:()=>!P.skills.includes('frost'),skill:'frost'},
 {ic:'🕹️',t:'Chế Độ Dễ',d:'Vòng sau: đạn gây ít hơn 1 sát thương.',ok:()=>!G.pend.easy,apply:()=>{G.pend.easy=true}},
 {ic:'🎯',t:'Đánh Cược II',d:'Trả lời đúng 10 câu liên tiếp: đạn -1 sát thương và chậm hơn 20%. Nếu sai trước đó: đạn +1 sát thương, nhanh hơn 20%, to hơn 20%.',risk:true,ok:()=>!G.bet2,apply:()=>{G.bet2={state:'run',streak:0}}}
];
const NEW4=[
 {ic:'🪽',t:'Đôi Cánh Tự Do',d:'3 vòng tới: không còn bị trói vào mặt đất, bay tự do mọi hướng (Nhảy/↑ bay lên, Cúi/↓ hạ xuống). Không thể cúi.',ok:()=>!P.wings,apply:()=>{P.wings=true}},
 {ic:'🎁',t:'Hộp Mù',d:'Mở ngay 1 lõi ngẫu nhiên (không trúng lõi tiêu xu).',ok:()=>true,apply:()=>{
   const bad=['Hộp Mù','Đầu Tư II','Lấy Tiền Đổi Mạng'];
   let pool=BUFFS.filter(b=>!bad.includes(b.t)&&b.ok());
   if(P.skills.length>=3)pool=pool.filter(b=>!b.skill);
   if(!pool.length)return;
   const c=pick(pool);
   if(c.skill)addSkill(c.skill);else c.apply();
   G.boxNote='🎁 '+c.ic+' '+c.t;
   popText(c.ic+' '+c.t,P.x,P.y-90,'#fde68a');
 }},
 {ic:'🪙',t:'Bão Vàng I',d:'Nhận ngay 10 xu.',ok:()=>true,apply:()=>{addCoin(10);popText('🪙 +10 xu',P.x,P.y-90,'#fde047')}},
 {ic:'🟡',t:'Bão Vàng II',d:'Nhận ngay 20 xu.',ok:()=>true,apply:()=>{addCoin(20);popText('🪙 +20 xu',P.x,P.y-90,'#fde047')}},
 {ic:'🌕',t:'Bão Vàng III',d:'Nhận ngay 30 xu.',ok:()=>true,apply:()=>{addCoin(30);popText('🪙 +30 xu',P.x,P.y-90,'#fde047')}},
 {ic:'♾️',t:'Vô Hạn',d:'3 vòng tới: bỏ tường hai bên, đi hết mép này sẽ xuất hiện ở mép bên kia.',ok:()=>!P.inf,apply:()=>{P.inf=true}},
 {ic:'⚡',t:'Nhanh Gọn',d:'Vòng sau ngắn hơn 35% nhưng đạn nhanh hơn 25%.',risk:true,ok:()=>!G.pend.quick,apply:()=>{G.pend.quick=true}},
 {ic:'⏳',t:'Trì Hoãn',d:'3 vòng tới: thời gian bất tử sau khi dính đòn tăng từ 1 giây lên 2 giây.',ok:()=>!P.delay,apply:()=>{P.delay=true}},
 {ic:'🔦',t:'Đèn Pin Thu Nhỏ',d:'2 vòng tới: đạn nhỏ đi 20% (hitbox nhỏ theo).',ok:()=>!P.lamp,apply:()=>{P.lamp=true}},

 {ic:'🥾',t:'Bước Chân Vũng Bùn',d:'Giảm 25% hồi chiêu Dash; sau khi lướt xong, +20% tốc độ chạy trong 1.5 giây.',ok:()=>!P.lo_dash,apply:()=>{P.lo_dash=true}},
 {ic:'🧎',t:'Thế Thủ Thấp Trọng Tâm',d:'Khi cúi người: thu hẹp hitbox 20%, giảm 35% sát thương nhận vào.',ok:()=>!P.lo_crouch,apply:()=>{P.lo_crouch=true}},
 {ic:'🌀',t:'Phản Chấn Xung Kích',d:'Tiếp đất sau cú nhảy cao: sóng chấn động phá hủy đạn quanh người.',ok:()=>!P.lo_shock,apply:()=>{P.lo_shock=true}},
 {ic:'🔥',t:'Thân Nhiệt Sục Sôi',d:'Giảm 50% thời gian khống chế (đóng băng, choáng, hoảng loạn); miễn nhiễm làm chậm.',ok:()=>!P.lo_warm,apply:()=>{P.lo_warm=true}},
 {ic:'⚓',t:'Trọng Tâm Vững Chắc',d:'Giảm 70% lực đẩy lùi; miễn nhiễm gió và lực hút môi trường.',ok:()=>!P.lo_stable,apply:()=>{P.lo_stable=true}},
 {ic:'🐺',t:'Nanh Vuốt Sắc Bén',d:'+15% sát thương cơ bản cho mọi đòn đánh.',ok:()=>!P.lo_dmg,apply:()=>{P.lo_dmg=true}},
 {ic:'💪',t:'Thể Lực Dẻo Dai',d:'+20% máu tối đa và hồi ngay lượng máu tương ứng.',ok:()=>!P.lo_hpPct,apply:()=>{P.lo_hpPct=true;const m=P.hpCap||300,add=Math.round(m*.2);P.hpCap=Math.round(m*1.2);G.hp=Math.min(P.hpCap,G.hp+add)}},
 {ic:'⚔️',t:'Cuồng Nộ Cận Chiến',d:'+45% sát thương khi đứng gần Boss; -35% sát thương khi đánh từ xa.',ok:()=>!P.lo_close,apply:()=>{P.lo_close=true}},
 {ic:'🌟',t:'Linh Hồn Cường Hóa',d:'+12% sát thương, +12% máu tối đa, +10% tốc độ chạy.',ok:()=>!P.lo_soul,apply:()=>{P.lo_soul=true;P.speedM*=1.10;const m=P.hpCap||300;P.hpCap=Math.round(m*1.12)}},
 {ic:'🗡️',t:'Đột Kích Sau Lướt',d:'Phát bắn đầu tiên sau Dash: +40% sát thương, đạn bay xa hơn.',ok:()=>!P.lo_post,apply:()=>{P.lo_post=true}},
 {ic:'🌊',t:'Dư Chấn Nặng Nề',d:'Phản Chấn Xung Kích rộng thêm 35%, gây sát thương phá choáng Boss và làm chậm đạn bay qua.',ok:()=>P.lo_shock&&!P.lo_shockPlus,apply:()=>{P.lo_shockPlus=true}},
 {ic:'🩸',t:'Bản Năng Sinh Tồn',d:'Khi máu dưới 30%: +25% tốc độ chạy cho đến khi máu vượt 30%.',ok:()=>!P.lo_low,apply:()=>{P.lo_low=true}},

 {ic:'⚡',t:'Liên Kích',d:'Mỗi đòn đánh boss có 20% tung thêm 1 đòn mạnh hơn (1.5 lần sát thương).',ok:()=>!P.lo_link,apply:()=>{P.lo_link=true}},
 {ic:'🛡️',t:'Kiên Cường',d:'Lần đầu máu xuống dưới 30%: hồi 20 máu và nhận 1 lá chắn.',ok:()=>!P.lo_tough,apply:()=>{P.lo_tough=true}},
 {ic:'🩸',t:'Huyết Giáp',d:'Cứ 10 máu hiện có, giảm 1% sát thương nhận vào (tối đa 25%).',ok:()=>!P.lo_bloodarmor,apply:()=>{P.lo_bloodarmor=true}},
 {ic:'🗡️',t:'Xuyên Giáp',d:'Đòn đánh có 30% sát thương xuyên qua lớp giáp của boss.',ok:()=>!P.lo_pierce,apply:()=>{P.lo_pierce=true}},
 {ic:'🌫️',t:'Ẩn Nấp',d:'Mỗi lần cúi người có 20% kích hoạt tàng hình 2 giây.',ok:()=>!P.lo_hide,apply:()=>{P.lo_hide=true}},
 {ic:'🦘',t:'Lò Xo',d:'Tăng 15% độ cao bật nhảy.',ok:()=>!P.lo_spring,apply:()=>{P.lo_spring=true}},
 {ic:'🧹',t:'Thanh Tẩy',d:'Kỹ năng chủ động [U]: hóa giải mọi khống chế (đóng băng, tê liệt, chậm, độc).',ok:()=>!P.skills.includes('purify'),apply:()=>{P.skills.push('purify')}},
 {ic:'🎭',t:'Hình Nhân Thế Mạng',d:'Kỹ năng chủ động [I], dùng 1 lần: bất tử 5 giây.',ok:()=>!P.skills.includes('doll'),apply:()=>{P.skills.push('doll')}},
 {ic:'💗',t:'Hồi Huyết',d:'Kỹ năng chủ động [O]: hồi 30 máu, không vượt giới hạn máu.',ok:()=>!P.skills.includes('heal'),apply:()=>{P.skills.push('heal')}},
 {ic:'🔥',t:'Tiểu Cường',d:'Kỹ năng chủ động [P], dùng 1 lần: mỗi giây hồi 10 máu đến hết vòng.',ok:()=>!P.skills.includes('rage'),apply:()=>{P.skills.push('rage')}},
 {ic:'🧱',t:'Khiên Bảo Hộ',d:'Kỹ năng chủ động [Y], dùng 1 lần: đổi máu thành lá chắn (giữ lại 10 máu, 10 máu = 1 lá).',ok:()=>!P.skills.includes('bulwark'),apply:()=>{P.skills.push('bulwark')}},
 {ic:'⏩',t:'Thời Gian Gia Tốc',d:'Kỹ năng chủ động [L]: mất 50% máu hiện tại, hồi tất cả kỹ năng chủ động.',ok:()=>!P.skills.includes('accel'),apply:()=>{P.skills.push('accel')}},
];
const NEW5=[
 {ic:'💣',t:'Nghệ Thuật Bùng Nổ',d:'Đạn của bạn biến thành bom: nổ khi trúng, phá đạn xung quanh và gây thêm sát thương lan (+25% sát thương). 3 vòng.',ok:()=>!P.lo_bomb,apply:()=>{P.lo_bomb=true}},
 {ic:'👻',t:'Vô Ảnh Bộ',d:'Cứ mỗi 5 bước di chuyển trên mặt đất, tàng hình 1 giây. 3 vòng.',ok:()=>!P.lo_step,apply:()=>{P.lo_step=true}},
 {ic:'🔦',t:'Đèn Pin Phóng To',d:'Đạn của bạn to gấp 2 lần, dễ trúng boss hơn. 3 vòng.',ok:()=>!P.lo_big,apply:()=>{P.lo_big=true}},
 {ic:'🐢',t:'Huyền Vũ Thủ Hộ',d:'Kỹ năng chủ động [M]: tạo giáp Huyền Vũ chặn 4 đòn trong 12 giây (hồi chiêu 22s).',ok:()=>!P.skills.includes('armhv'),skill:'armhv'},
 {ic:'🌵',t:'Giáp Gai',d:'Kỹ năng chủ động [B]: tạo lớp giáp chặn 3 đòn trong 10 giây và phản sát thương lên boss (hồi chiêu 18s).',ok:()=>!P.skills.includes('thorn'),skill:'thorn'},
 {ic:'🔍',t:'Bộ Lọc I',d:'Vòng kế tiếp: loại bỏ ngẫu nhiên 1 loại đạn.',ok:()=>!G.pend.filt,apply:()=>{G.pend.filt=1}},
 {ic:'🔍',t:'Bộ Lọc II',d:'Vòng kế tiếp: loại bỏ ngẫu nhiên 2 loại đạn.',ok:()=>!G.pend.filt,apply:()=>{G.pend.filt=2}},
 {ic:'🔍',t:'Bộ Lọc III',d:'Vòng kế tiếp: loại bỏ ngẫu nhiên 3 loại đạn.',ok:()=>!G.pend.filt,apply:()=>{G.pend.filt=3}},
 {ic:'⚔️',t:'Bạt Đao Thuật',d:'Kỹ năng chủ động [K]: lướt kiểu Mặc Ảnh Đao Khách, bất tử khi lướt, chém nát đạn và gây sát thương cho boss trên đường đi (hồi chiêu 8s).',ok:()=>!P.skills.includes('batdao'),skill:'batdao'},
 {ic:'🔥',t:'Nghi Thức Trùng Sinh',d:'Bị động của Pharaoh: khi máu về 0, hồi 150 máu nhưng mất toàn bộ hiệu ứng lõi và kỹ năng đã nhận. Chỉ 1 lần.',ok:()=>!P.lo_rebirth,apply:()=>{P.lo_rebirth=true}},
 {ic:'🧠',t:'Bảo Hộ Tinh Thần',d:'Miễn nhiễm hiệu ứng Câm lặng trong suốt lượt chơi.',ok:()=>!P.lo_mind,apply:()=>{P.lo_mind=true}},
 {ic:'☁️',t:'Đạp Thiên Bộ',d:'Khi nhảy, đứng và di chuyển trên không như đi trên đất: nhấn nhảy để bay cao thêm, giữ cúi [S] để hạ thấp. 3 vòng.',ok:()=>!P.lo_sky,apply:()=>{P.lo_sky=true}},
 {ic:'🗡️',t:'Bồng Lai Kiếm Thuật',d:'Đòn đánh trở thành kiếm khí xuyên qua boss (+15% sát thương). 3 vòng.',ok:()=>!P.lo_sword,apply:()=>{P.lo_sword=true}},
 {ic:'🌬️',t:'Già Ảnh Bộ',d:'Di chuyển liên tục sẽ tăng tốc độ (tối đa +30%) và độ cao nhảy (tối đa +30%); dừng lại sẽ trở về bình thường.',ok:()=>!P.lo_mom,apply:()=>{P.lo_mom=true}},
 {ic:'☠️',t:'Ngũ Độc Tán',d:'Đòn đánh mang độc: boss trúng độc mất máu theo thời gian (4 giây, cộng dồn làm mới). 3 vòng.',ok:()=>!P.lo_poi,apply:()=>{P.lo_poi=true}},
 {ic:'💫',t:'Né Tránh Hoàn Hảo',d:'Mỗi viên đạn né thành công giảm 0,25 giây hồi chiêu của mọi kỹ năng.',ok:()=>!P.lo_perf,apply:()=>{P.lo_perf=true}},
 {ic:'🎰',t:'Bàn Xoay May Mắn',d:'Kỹ năng chủ động [N]: quay bàn xoay của sòng bạc, nhận ngẫu nhiên khiên may mắn, hồi máu, bất tử, siêu tốc, ngưng đọng... hoặc xui mất 10 máu (hồi chiêu 25s).',ok:()=>!P.skills.includes('wheel'),skill:'wheel'},
];
/* ============ LÕI MỚI (đợt 6) ============ */
const NEW6=[
 {ic:'🏕️',t:'Thử Thách Sinh Tồn',d:'Vòng sau khó hơn (+40% thời gian, đạn nhanh hơn 15%). Qua vòng nhận số xu bằng số máu hiện tại (tối đa 150 xu).',risk:true,ok:()=>!G.pend.survive,apply:()=>{G.pend.survive=true;G.pend.slow*=1.15}},
 {ic:'🔫',t:'Shotgun',d:'Mỗi phát bắn ra 3 viên đạn tỏa quạt, mỗi viên 50% sát thương (đứng gần boss rất mạnh); bắn chậm hơn 30%. Đến hết lượt chơi.',ok:()=>!P.lo_shotgun,apply:()=>{P.lo_shotgun=true}},
 {ic:'🤡',t:'Đạn Của Gã Hề',d:'Đạn của bạn biến thành 1 loại đạn ngẫu nhiên của game (đổi loại mỗi vòng): độc, nổ, xuyên, tự dẫn... Đến hết lượt chơi.',ok:()=>!P.lo_clown,apply:()=>{P.lo_clown=true;clownRoll()}},
 {ic:'📈',t:'Tôi Thăng Cấp Một Mình',d:'Mỗi vòng vượt qua: +5% sát thương (tối đa +60%), +2% tốc độ chạy, +10 máu tối đa và hồi 10 máu. Đến hết lượt chơi.',ok:()=>P.lo_solo===undefined,apply:()=>{P.lo_solo=0}},
 {ic:'⚔️',t:'Khai Thiên Kiếm Pháp',d:'Kỹ năng chủ động [V]: triệu hồi Khai Thiên Kiếm của Bồng Lai Kiếm Tiên bổ xuống Boss (9% máu Boss, xóa đạn quanh điểm chém). Hồi chiêu 20s.',ok:()=>!P.skills.includes('khaithien'),skill:'khaithien'},
 {ic:'💥',t:'Tự Bạo',d:'Kỹ năng chủ động [Z]: trừ 90% máu hiện tại, nổ tung: phạm vi (px) và sát thương lên Boss = máu đã trừ ×3 (tối đa 520px / 40% máu Boss), phá hủy đạn. Cần ≥ 20 máu. Hồi chiêu 25s.',risk:true,ok:()=>!P.skills.includes('tubao'),skill:'tubao'},
 {ic:'🎣',t:'Bắt Cá 2 Tay',d:'4 lượt rút thẻ tiếp theo: được chọn 2 lõi thay vì 1.',ok:()=>!P.lo_two,apply:()=>{P.lo_two=true}},
 {ic:'🔄',t:'Reset',d:'Kỹ năng chủ động [X], dùng 1 lần: chơi lại vòng hiện tại (cùng bản đồ, hồi máu về mức đầu vòng nếu đang thấp hơn).',ok:()=>!P.skills.includes('reset'),skill:'reset'},
 {ic:'🩸',t:'Hấp Huyết Thuật',d:'Cứ mỗi 5 đòn đánh hồi 1 điểm máu (1 điểm trên thanh HP). Đến hết lượt chơi.',ok:()=>!P.lo_drain,apply:()=>{P.lo_drain=true;P.drainN=0}},
 {ic:'🗡️',t:'Huyết Sát Thuật',d:'Mỗi đòn đánh mất 1 điểm máu (không xuống dưới 1) nhưng +200% sát thương (gấp 3). Đến hết lượt chơi.',risk:true,ok:()=>!P.lo_blood,apply:()=>{P.lo_blood=true}},
 {ic:'🍃',t:'Thanh Phong Kiếm',d:'Nếu có lõi Bồng Lai Kiếm Tiên (Bồng Lai Kiếm Thuật, Đạp Thiên Bộ, Khai Thiên Kiếm Pháp): mỗi đòn đánh +8% tốc đánh (tối đa +80%), reset khi hết vòng. Nếu không: +14% tốc đánh cố định.',ok:()=>!P.lo_wind,apply:()=>{P.lo_wind=true}}
];
const BUFFS=BASE_BUFFS.concat(EXTRA_CARDS).concat(NEW2).concat(NEW3).concat(NEW4).concat(NEW5).concat(NEW6).concat(ENVS.map(e=>({ic:e.ic,t:'Môi trường: '+e.n,d:'Vòng kế tiếp diễn ra ở '+e.n+', chỉ có đạn đặc trưng của bản đồ này.',ok:()=>!G.pend.env,apply:()=>{G.pend.env=e.id}})));

/* ============ LÕI ĐỢT 6: hàm hỗ trợ ============ */
const CLOWN_TYPES=['rain','high','roller','sine','orb','homing','burst','splitter','gravity','laser','spike','bomb','chain','frost','venom','freeze','blackhole','accel','phantom','expanding'];
const CLOWN_GRP={venom:'poi',bomb:'bomb',burst:'bomb',expanding:'bomb',blackhole:'bomb',splitter:'bomb',gravity:'bomb',laser:'pc',spike:'pc',chain:'pc',roller:'pc',high:'pc',sine:'pc',homing:'hm',phantom:'hm',accel:'hm'};
const CLOWN_NAME={rain:'Mưa',high:'Cao tốc',roller:'Lăn',sine:'Sóng',orb:'Cầu nảy',homing:'Tên lửa',burst:'Nổ chùm',splitter:'Phân tách',gravity:'Trọng lực',laser:'Laser',spike:'Gai',bomb:'Bom',chain:'Xích',frost:'Sương giá',venom:'Độc',freeze:'Đóng băng',blackhole:'Hố đen',accel:'Tăng tốc',phantom:'Bóng ma',expanding:'Phình to'};
function clownRoll(){const l=CLOWN_TYPES.filter(x=>BT[x]&&x!==P.clownT);P.clownT=pick(l);popText('🤡 Đạn '+(CLOWN_NAME[P.clownT]||P.clownT),P.x,P.y-ph()-40,(BT[P.clownT]||{}).c||'#fde047')}
function hasBL(){return !!(P.lo_sword||P.lo_sky||P.skills.includes('khaithien'))}
function shotCD(){let c=.35;if(P.lo_shotgun)c*=1.3;if(P.lo_wind){if(hasBL()){P.windN=Math.min(10,(P.windN||0)+1);c/=1+.08*P.windN}else c*=.88}if(P.furyT>0)c*=.5;return c}
function shotExtra(sh){
 if(P.lo_arsenal&&P.skills.length>=3)sh.dmg=Math.round(sh.dmg*1.15);
 if(P.chBig){P.chBig=false;sh.dmg=Math.round(sh.dmg*3);sh.sz=Math.max(sh.sz||1,2)}
 if(P.punish){P.punish=false;sh.dmg=Math.round(sh.dmg*1.6);popText('💢 +60%',P.x,P.y-ph()-30,'#f87171')}
 if(P.lo_rain){P.rainN=(P.rainN||0)+1;if(P.rainN>=8){P.rainN=0;rainSwords(sh.dmg)}}
 if(G.gambleM>1)sh.dmg=Math.round(sh.dmg*G.gambleM);
 if(P.lo_deal&&G.hp<(P.hpCap||300)*.5)sh.dmg=Math.round(sh.dmg*1.4);
 if(P.lo_giant){sh.pc=1;sh.sz=Math.max(sh.sz||1,2.5);const mx=P.hpCap||300,miss=Math.max(0,1-G.hp/mx);sh.dmg=Math.round(sh.dmg*(1+.05*Math.floor(miss*10+1e-6)))}
 if(P.lo_rich)sh.dmg=Math.round(sh.dmg*(1+Math.min(.1,Math.floor((SHOP.coins||0)/50)*.01)));
 if(P.lo_fury)sh.dmg=Math.round(sh.dmg*(1+Math.min(.3,.02*Math.floor(P.calmT||0))));
 if(P.lo_eagle&&(P.eagleN||0)>=5){P.eagleN=0;sh.eg=1;sh.dmg=Math.round(sh.dmg*1.8);popText('🦅 Chí mạng!',P.x,P.y-ph()-30,'#fbbf24')}
 if(P.lo_blood&&G.hp>1){G.hp-=1;sh.dmg=Math.round(sh.dmg*3);popText('-1',P.x,P.y-ph()-10,'#ef4444')}
 if(P.lo_drain){P.drainN=(P.drainN||0)+1;if(P.drainN>=5){P.drainN=0;if(G.jesterRule!=='noheal'&&!P.lo_deal){G.hp=P.hpCap?Math.min(P.hpCap,G.hp+1):G.hp+1}popText('🩸 +1',P.x,P.y-ph()-10,'#f472b6')}}
 if(P.lo_solo)sh.dmg=Math.round(sh.dmg*(1+.05*Math.min(12,P.lo_solo)));
 if(P.lo_clown&&P.clownT&&G.jesterRule!=='noeffect'){const g=CLOWN_GRP[P.clownT];sh.jk=P.clownT;
  if(g==='poi')sh.poi=1;else if(g==='bomb'){if(!sh.bomb){sh.bomb=1;sh.dmg=Math.round(sh.dmg*1.15)}}else if(g==='pc')sh.pc=1;else if(g==='hm')sh.hm=1;else sh.dmg=Math.round(sh.dmg*1.2)}
 if(P.lo_shotgun)sh.dmg=Math.max(1,Math.round(sh.dmg*.5));
}
function shotGun(sh){
 if(G.clone&&G.clone.t>0&&G.boss&&!G.boss.dead){const c=G.clone,bb=G.boss,a=Math.atan2(bb.y-(c.y-ph()/2),bb.x-c.x),sp=Math.hypot(sh.vx,sh.vy);G.shots.push({...sh,x:c.x,y:c.y-ph()/2,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg:Math.max(1,Math.round(sh.dmg*.5)),lk:undefined})}
 if(!P.lo_shotgun)return;
 for(const a of[-.24,.24]){const c=Math.cos(a),n=Math.sin(a);G.shots.push({...sh,vx:sh.vx*c-sh.vy*n,vy:sh.vx*n+sh.vy*c})}
}
function jkShotDraw(s){const c=(BT[s.jk]||{}).c||'#fde047',r=6*(s.sz||1);ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(s.x,s.y,r,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(s.x,s.y,r*.45,0,7);ctx.fill()}
function roundWinHook(){
 if(P.lo_loan>0){P.lo_loan--;const c=Math.max(1,Math.round(G.hp*.2));G.hp=Math.max(1,G.hp-c);popText('💸 Trả nợ -'+c+' máu',P.x,P.y-100,'#ef4444')}
 if(P.lo_interest){const g=Math.min(100,Math.floor((SHOP.coins||0)*.1));if(g>0){addCoin(g);popText('📈 Lãi +'+g+' xu',P.x,P.y-115,'#fde047')}}
 if(G.surviveRound){G.surviveRound=false;const g=Math.min(150,Math.max(0,Math.ceil(G.hp)));addCoin(g);popText('🏕️ Sinh tồn: +'+g+' xu',P.x,P.y-100,'#fde047');G.boxNote='🏕️ Thử Thách Sinh Tồn: +'+g+' xu'}
 if(P.lo_solo!==undefined){P.lo_solo++;if(P.lo_solo<=10)P.speedM*=1.02;if(P.hpCap)P.hpCap+=10;gainHP(1);popText('📈 Thăng cấp! Lv.'+P.lo_solo,P.x,P.y-120,'#a7f3d0')}
}
function useKhaiThien(){
 const b=G.boss;if(!b||b.dead)return;
 G.ktS={t:1,x:b.x,dmg:Math.max(70,Math.round(b.max*.09))};banner('⚔️ KHAI THIÊN KIẾM PHÁP!');G.bannerT=1.2;beep(300,.4,.08,'sine');
}
/* ===== LÕI ĐỢT 7 ===== */
function eyeGain(){if(P.lo_eye)P.eyeB=Math.min(.15,(P.eyeB||0)+.03)}
function domainTick(dt){
 const T=G.bdTrail;if(!T||!T.length)return;
 for(const p of T)p.t-=dt;
 for(const q of G.bullets){if(q.dead||q.type==='heart'||q.noHit&&!q.hp)continue;for(const p of T){if(Math.hypot(q.x-p.x,q.y-p.y)<34+(q.r||8)){if(q.hp){q.hp-=1;if(q.hp<=0)q.dead=true}else q.dead=true;break}}}
 const b=G.boss;G.bdTrailCD=Math.max(0,(G.bdTrailCD||0)-dt);
 if(b&&!b.dead&&G.bdTrailCD<=0&&T.some(p=>Math.hypot(b.x-p.x,b.y-p.y)<(b.hr||50)+30)){G.bdTrailCD=.3;let d=Math.max(30,b.max*.012)*(P.lo_master?1.4:1);if(b.shield)d*=.3;b.hp-=d;b.hit=.12;burstParts(b.x,b.y,'#7dd3fc',6)}
 G.bdTrail=T.filter(p=>p.t>0);
}
function rainSwords(base){
 const b=G.boss;if(!b||b.dead)return;
 for(let i=0;i<5;i++){const x=clamp(b.x+(i-2)*70,40,W-40),a=Math.atan2(b.y+rnd(-10,10)-(-20),b.x-x);
  G.shots.push({x,y:-20-i*14,vx:Math.cos(a)*620,vy:Math.sin(a)*620,dmg:Math.max(1,Math.round(base*.7)),sw:1})}
 popText('🗡️ Mưa Kiếm Khí!',P.x,P.y-ph()-44,'#7dd3fc');
}
function willTick(dt){
 if(!P.lo_will||G.mode!=='playing')return;
 if(!P.willUsed&&P.willT<=0&&G.hp<(P.hpCap||300)*.3){P.willUsed=true;P.willT=5;popText('🛡️ Ý Chí Sinh Tồn!',P.x,P.y-100,'#fbbf24')}
 if(P.willT>0){P.willT-=dt;if(G.jesterRule!=='noheal'&&!P.lo_deal){const add=3*dt;G.hp=P.hpCap?Math.min(P.hpCap,G.hp+add):G.hp+add}}
}
/* ===== LÕI ĐỢT 8: hàm hỗ trợ ===== */
let TRK=null;
function trkBullet(type){if(!TRK){TRK={};for(const k in BT){const u=BT[k].up;if(u&&/P\.x/.test(String(u)))TRK[k]=1}}return !!TRK[type]}
function lureTrk(b){
 let best=null,bd=1e9;const c=G.clone;
 if(c&&c.t>0){best=[c.x,c.y];bd=Math.hypot(c.x-b.x,c.y-b.y)}
 for(const e of G.echo||[]){if(e.t>0){const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<bd){bd=d;best=[e.x,e.y]}}}
 return best;
}
function lureOn(){G.lureSw=null;const c=G.clone;if(c&&c.t>0){G.lureSw=[P.x,P.y];P.x=c.x;P.y=c.y}}
function lureOff(){if(G.lureSw){P.x=G.lureSw[0];P.y=G.lureSw[1];G.lureSw=null}}
function chargeRelease(){
 const held=(performance.now()-P.chStart)/1000;P.chStart=null;
 if(G.mode!=='playing')return;
 if(held>=1.5){P.chBig=true;P.shCD=0}
 playerShoot();P.chBig=false;
}
function learnHook(){
 if(!P.lo_learn)return;
 P.learnN=(P.learnN||0)+1;
 if(P.learnN>=10){P.learnN=0;
  const bad=['Hộp Mù','Đầu Tư II','Lấy Tiền Đổi Mạng','Học Một Biết Mười'];
  const pool=BUFFS.filter(b=>b.tier==='bac'&&!b.skill&&!b.risk&&!bad.includes(b.t)&&b.ok());
  if(pool.length){const c=pick(pool);G.inCard=true;try{c.apply()}finally{G.inCard=false}G.boxNote='📘 Học Một Biết Mười: '+c.ic+' '+c.t;popText('📘 '+c.ic+' '+c.t,P.x,P.y-90,'#93c5fd')}
 }
}
function anchorSet(){G.anchor={x:P.x,y:P.y,t:6};popText('⌛ Đã đặt neo (bấm lại trong 6s)',P.x,P.y-90,'#7dd3fc');beep(520,.15,.06,'sine')}
function anchorBack(){
 const a=G.anchor;if(!a)return;G.anchor=null;
 burstParts(P.x,P.y-ph()/2,'#7dd3fc',16);P.x=a.x;P.y=a.y;P.vx=0;P.vy=0;P.inv=Math.max(P.inv,.4);
 burstParts(P.x,P.y-ph()/2,'#bae6fd',16);popText('⌛ Về điểm neo!',P.x,P.y-90,'#7dd3fc');beep(380,.2,.07,'triangle');
}
function useCyclone(){G.cyc={t:4,a:0};popText('🌪️ Bão Xoáy!',P.x,P.y-90,'#a5f3fc');beep(200,.4,.08,'sawtooth')}
function useClone(){G.clone={x:P.x,y:P.y,t:5};popText('👤 Phân Thân!',P.x,P.y-90,'#c4b5fd');beep(440,.2,.06,'triangle')}
/* ===== LÕI ĐỢT 9: hàm hỗ trợ ===== */
function healRaw(n){if(G.jesterRule==='noheal'||P.lo_deal||P.lo_noble)return;G.hp=P.hpCap?Math.min(P.hpCap,G.hp+n):G.hp+n}
function useWrath(){P.furyT=6;popText('😤 Cơn Thịnh Nộ! (6s)',P.x,P.y-90,'#f87171');beep(140,.4,.1,'sawtooth')}
function tideBurst(){
 const cx=P.x,cy=P.y-ph()/2;
 for(const q of G.bullets){
  if(q.dead||q.type==='heart')continue;
  const dx=q.x-cx,dy=q.y-cy,d=Math.hypot(dx,dy)||1;
  if(d<230+(q.r||8)){if(q.hp){q.hp-=3;if(q.hp<=0)q.dead=true}else q.dead=true}
  else if(d<430){const k=1-(d-230)/200;q.x+=dx/d*170*k;q.y+=dy/d*170*k}
 }
 G.fxR=G.fxR||[];G.fxR.push({x:cx,y:cy,r:260,t:0,c:'#38bdf8'});burstParts(cx,cy,'#38bdf8',36);burstParts(cx,cy,'#e0f2fe',16);
 G.shake=Math.max(G.shake||0,.6);beep(200,.35,.1,'sine');popText('🌊 Thủy Triều!',P.x,P.y-90,'#7dd3fc');
}
/* ===== LÕI ĐỢT 10: hàm hỗ trợ ===== */
function useThunder(){G.thd={n:5,t:0};banner('⚡ THIÊN LÔI GIÁNG THẾ!');G.bannerT=1.2;beep(120,.5,.1,'sawtooth')}
function thunderTick(dt){
 const T=G.thd;if(G.bolts)G.bolts=G.bolts.filter(q=>(q.t+=dt)<.35);
 if(!T)return;const b=G.boss;if(!b||b.dead){G.thd=null;return}
 T.t-=dt;if(T.t>0)return;T.t=.22;T.n--;
 let d=b.max*.04;if(b.shield)d*=.4;b.hp-=d;b.hit=.2;
 const x=b.x+rnd(-40,40);(G.bolts=G.bolts||[]).push({x,y:b.y,t:0});
 for(const q of G.bullets){if(q.dead||q.type==='heart'||q.noHit&&!q.hp)continue;if(Math.hypot(q.x-x,q.y-b.y)<90+(q.r||8)){if(q.hp){q.hp-=2;if(q.hp<=0)q.dead=true}else q.dead=true}}
 burstParts(x,b.y,'#bae6fd',16);burstParts(x,b.y,'#fde68a',8);G.shake=Math.max(G.shake,.3);G.flash=Math.max(G.flash||0,.12);beep(100+rnd(0,80),.12,.08,'sawtooth');
 if(T.n<=0)G.thd=null;
}
function shHealTick(){
 const prev=P._shPrev;P._shPrev=P.shield||0;
 if(G.mode!=='playing'||prev===undefined||!(P.lo_shheal||P.lo_hbeat))return;
 const lost=prev-(P.shield||0);if(lost<=0)return;
 healRaw(((P.lo_shheal?1:0)+(P.lo_hbeat?1:0))*lost);popText('💓 +'+((P.lo_shheal?1:0)+(P.lo_hbeat?1:0))*lost,P.x,P.y-ph()-30,'#f472b6');
}
function hhTick(){shHealTick();
 const prev=P._hpPrev;P._hpPrev=G.hp;
 if(!P.lo_hharmor||G.mode!=='playing'||prev===undefined)return;
 if(G.hp>prev)P.hhAcc=(P.hhAcc||0)+(G.hp-prev);
 while(P.hhAcc>=10){P.hhAcc-=10;if((P.shield||0)<3){P.shield=(P.shield||0)+1;popText('🩸 +1 giáp',P.x,P.y-ph()-30,'#38bdf8')}}
}
function useAbyss(){G.abyss={x:P.x,y:P.y-ph()/2-60,t:1,n:0,a:0};popText('🌑 Quy Khư Hấp Lực!',P.x,P.y-90,'#c4b5fd');beep(120,.6,.1,'sawtooth')}
function abyssTick(dt){
 const A=G.abyss;
 if(A){
  A.t-=dt;A.a+=dt*8;
  for(const q of G.bullets){
   if(q.dead||q.type==='heart')continue;
   const dx=A.x-q.x,dy=A.y-q.y,d=Math.hypot(dx,dy)||1;
   if(d<420){const v=(d<60?620:480)*dt;if(d<=v+14){q.dead=true;A.n++}else{q.x+=dx/d*v;q.y+=dy/d*v}}
  }
  if(A.t<=0){
   G.abyss=null;
   const b=G.boss,tx=b&&!b.dead?b.x:A.x,ty=b&&!b.dead?b.y:A.y-200,a=Math.atan2(ty-A.y,tx-A.x);
   const mx=b?b.max:600,dmg=Math.min(Math.max(80,40+A.n*18),mx*.22);
   G.abyssB={x:A.x,y:A.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,dmg,n:A.n,t:2.2,a:0};
   popText('🌑 Nén '+A.n+' đạn thành bom!',A.x,A.y-30,'#a78bfa');
  }
 }
 const B=G.abyssB;
 if(B){
  B.t-=dt;B.a+=dt*10;B.x+=B.vx*dt;B.y+=B.vy*dt;
  const b=G.boss,hit=b&&!b.dead&&Math.hypot(B.x-b.x,B.y-b.y)<(b.hr||50)+22;
  if(hit||B.t<=0||B.x<-30||B.x>W+30||B.y<-30||B.y>H+30){
   G.abyssB=null;
   if(hit){let d=B.dmg;if(b.shield)d*=.3;b.hp-=d;b.hit=.3}
   for(const q of G.bullets){if(q.dead||q.type==='heart')continue;if(Math.hypot(q.x-B.x,q.y-B.y)<130+(q.r||8))q.dead=true}
   G.fxR=G.fxR||[];G.fxR.push({x:B.x,y:B.y,r:130,t:0,c:'#a78bfa'});burstParts(B.x,B.y,'#a78bfa',30);burstParts(B.x,B.y,'#1e1b4b',16);G.shake=Math.max(G.shake||0,.7);beep(90,.4,.12,'sawtooth');
  }
 }
 const S=G.sandW;
 if(S){
  S.t-=dt;S.a+=dt*7;const cx=P.x,cy=P.y-ph()/2;
  for(const q of G.bullets){if(q.dead||q.type==='heart')continue;if(Math.hypot(q.x-cx,q.y-cy)<125+(q.r||8)){if(q.hp){q.hp-=dt*6;if(q.hp<=0)q.dead=true}else q.dead=true}}
  if(S.t<=0)G.sandW=null;
 }
}
function newTick(dt){
 abyssTick(dt);thunderTick(dt);hhTick();
 if(P.furyT>0)P.furyT-=dt;
 if(P.lo_still&&G.mode==='playing'){if(!K.l&&!K.r&&Math.abs(P.vx)<8){P.stillT=(P.stillT||0)+dt;if(P.stillT>=1){P.stillT=0;healRaw(1);popText('🧘 +1',P.x,P.y-ph()-14,'#86efac')}}else P.stillT=0}
 if(G.clone){G.clone.t-=dt;if(G.clone.t<=0)G.clone=null}
 if(G.echo&&G.echo.length){for(const e of G.echo)e.t-=dt;G.echo=G.echo.filter(e=>e.t>0)}
 if(G.anchor){G.anchor.t-=dt;if(G.anchor.t<=0){G.anchor=null;popText('⌛ Neo biến mất',P.x,P.y-80,'#94a3b8')}}
 if(P.vjT>0&&G.mode==='playing'){P.vjT-=dt;G.vTrail=G.vTrail||[];G.vTrail.push({x:P.x,y:P.y-ph()/2,t:1.5})}
 if(G.vTrail&&G.vTrail.length){
  for(const p of G.vTrail)p.t-=dt;
  for(const q of G.bullets){if(q.dead||q.type==='heart'||q.noHit&&!q.hp)continue;for(const p of G.vTrail){if(Math.hypot(q.x-p.x,q.y-p.y)<26+(q.r||8)){if(q.hp){q.hp-=1;if(q.hp<=0)q.dead=true}else q.dead=true;break}}}
  G.vTrail=G.vTrail.filter(p=>p.t>0);
 }
 const c=G.cyc;
 if(c){
  c.t-=dt;c.a+=dt*9;const cx=P.x,cy=P.y-ph()/2,R=110,R2=320;
  for(const q of G.bullets){
   if(q.dead||q.type==='heart')continue;
   const dx=q.x-cx,dy=q.y-cy,d=Math.hypot(dx,dy)||1;
   if(d<R+(q.r||8)){if(q.hp){q.hp-=dt*6;if(q.hp<=0)q.dead=true}else q.dead=true}
   else if(d<R2){const k=1-(d-R)/(R2-R);q.x+=dx/d*260*k*dt;q.y+=dy/d*260*k*dt}
  }
  if(c.t<=0)G.cyc=null;
 }
}
function ktTick(dt){
 newTick(dt);domainTick(dt);willTick(dt);
 if(G.fxR){for(const f of G.fxR)f.t+=dt;G.fxR=G.fxR.filter(f=>f.t<.6)}
 const k=G.ktS;if(!k)return;
 const b=G.boss;k.t-=dt;if(b&&!b.dead)k.x+=(b.x-k.x)*Math.min(1,6*dt);
 if(k.t>0)return;
 G.ktS=null;if(!b||b.dead)return;
 let d=k.dmg;if(P.lo_sword)d*=1.15;if(P.lo_master)d*=1.4;if(b.shield)d*=.4;b.hp-=d;b.hit=.3;
 for(const q of G.bullets){if(q.dead||q.type==='heart'||q.noHit&&!q.hp)continue;if(Math.hypot(q.x-k.x,q.y-b.y)<150+(q.r||8)){if(q.hp){q.hp-=3;if(q.hp<=0)q.dead=true}else q.dead=true}}
 G.fxR.push({x:k.x,y:b.y,r:150,t:0,c:'#7dd3fc'});burstParts(k.x,b.y,'#7dd3fc',40);burstParts(k.x,b.y,'#fde68a',20);G.shake=Math.max(G.shake,.8);G.flash=.25;beep(90,.4,.12,'sawtooth');
}
function useTuBao(){
 const lost=Math.floor(G.hp*.9);G.hp-=lost;
 const r=clamp(lost*3,90,520),cx=P.x,cy=P.y-ph()/2;
 for(const q of G.bullets){if(q.dead||q.type==='heart')continue;if(Math.hypot(q.x-cx,q.y-cy)<r+(q.r||8)){if(q.hp){q.hp-=Math.ceil(lost/10);if(q.hp<=0)q.dead=true}else q.dead=true}}
 const b=G.boss;if(b&&!b.dead&&Math.hypot(b.x-cx,b.y-cy)<r+(b.hr||50)){let d=Math.min(lost*3,b.max*.4);if(b.shield)d*=.3;b.hp-=d;b.hit=.3}
 G.fxR=G.fxR||[];G.fxR.push({x:cx,y:cy,r,t:0,c:'#f97316'});burstParts(cx,cy,'#f97316',50);burstParts(cx,cy,'#fde047',24);
 G.shake=Math.max(G.shake,.9);G.flash=.35;beep(80,.5,.14,'sawtooth');popText('💥 Tự bạo! -'+lost+' máu',P.x,P.y-90,'#fb923c');
}
function doReset(){
 if(!G.lastPend)return;
 G.pend=JSON.parse(JSON.stringify(G.lastPend));G.hp=Math.max(G.hp,G.roundStartHP||0);
 G.rsKeep=true;G.rsB=G.hadBoss?1:2;
 P.frozen=0;P.para=0;P.slow=0;P.poison=[];P.mute=0;P.root=0;P.x=450;P.y=FLOOR;P.vx=0;P.vy=0;P.gnd=true;P.arm=null;
 G.rsDo=true;setupRound();G.rsDo=false;
 popText('🔄 Chơi lại vòng '+G.round,P.x,P.y-100,'#67e8f9');
}
function ktFxDraw(){
 if(G.bolts)for(const q of G.bolts){const u=1-q.t/.35;ctx.save();ctx.globalAlpha=u;ctx.strokeStyle='#e0f2fe';ctx.shadowColor='#7dd3fc';ctx.shadowBlur=22;ctx.lineWidth=5;ctx.beginPath();let x=q.x,y=0;ctx.moveTo(x,y);const seg=7;for(let i=1;i<=seg;i++){x=q.x+(i<seg?Math.sin(i*7.3+q.x)*22:0);y=q.y*i/seg;ctx.lineTo(x,y)}ctx.stroke();ctx.restore()}
 if(G.abyss){const A=G.abyss;ctx.save();ctx.translate(A.x,A.y);ctx.shadowColor='#7c3aed';ctx.shadowBlur=24;ctx.fillStyle='#0b0620';ctx.beginPath();ctx.arc(0,0,16+8*(1-A.t),0,7);ctx.fill();ctx.lineCap='round';for(let i=0;i<3;i++){ctx.strokeStyle='rgba(167,139,250,'+(.8-i*.2)+')';ctx.lineWidth=4-i;ctx.beginPath();ctx.arc(0,0,30+i*22,A.a+i*2,A.a+i*2+2.2);ctx.stroke()}ctx.restore()}
 if(G.abyssB){const B=G.abyssB;ctx.save();ctx.translate(B.x,B.y);ctx.shadowColor='#8b5cf6';ctx.shadowBlur=22;ctx.fillStyle='#0b0620';ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.strokeStyle='#a78bfa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,18,B.a,B.a+4);ctx.stroke();ctx.restore()}
 if(G.sandW){const S=G.sandW,cx=P.x,cy=P.y-ph()/2;ctx.save();ctx.translate(cx,cy);ctx.lineCap='round';ctx.shadowColor='#f59e0b';ctx.shadowBlur=14;for(let i=0;i<4;i++){ctx.strokeStyle='rgba(251,191,36,'+(.7-i*.12)+')';ctx.lineWidth=5-i;ctx.beginPath();ctx.arc(0,0,50+i*20,S.a*(i%2?-1:1)+i*1.7,S.a*(i%2?-1:1)+i*1.7+2.3);ctx.stroke()}ctx.restore()}
 if(P.furyT>0){ctx.save();ctx.globalAlpha=.35+.25*Math.sin(performance.now()/90);ctx.strokeStyle='#ef4444';ctx.lineWidth=5;ctx.shadowColor='#ef4444';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(P.x,P.y-ph()/2,ph()/2+10,0,7);ctx.stroke();ctx.restore()}
 for(const p of G.vTrail||[]){ctx.save();ctx.globalAlpha=Math.min(1,p.t/.6)*.7;ctx.fillStyle='#c4b5fd';ctx.shadowColor='#a78bfa';ctx.shadowBlur=12;ctx.beginPath();ctx.ellipse(p.x,p.y,10,22,0,0,7);ctx.fill();ctx.restore()}
 for(const e of G.echo||[]){ctx.save();ctx.globalAlpha=.25+.45*e.t;ctx.fillStyle='#818cf8';ctx.shadowColor='#6366f1';ctx.shadowBlur=14;ctx.beginPath();ctx.ellipse(e.x,e.y-ph()/2,13,ph()/2,0,0,7);ctx.fill();ctx.restore()}
 if(G.clone){const c=G.clone;ctx.save();ctx.globalAlpha=.55;ctx.fillStyle='#a5f3fc';ctx.shadowColor='#22d3ee';ctx.shadowBlur=16;ctx.beginPath();ctx.ellipse(c.x,c.y-ph()/2,14,ph()/2,0,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.fillStyle='#0e7490';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText(Math.ceil(c.t)+'s',c.x,c.y-ph()-6);ctx.restore()}
 if(G.anchor){const a=G.anchor;ctx.save();ctx.globalAlpha=.6+.3*Math.sin(performance.now()/160);ctx.strokeStyle='#7dd3fc';ctx.lineWidth=3;ctx.shadowColor='#38bdf8';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(a.x,a.y-ph()/2,18,0,7);ctx.stroke();ctx.beginPath();ctx.arc(a.x,a.y-ph()/2,18*(a.t/6),0,7);ctx.stroke();ctx.fillStyle='#e0f2fe';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('⌛',a.x,a.y-ph()/2+5);ctx.restore()}
 if(G.cyc){const c=G.cyc,cx=P.x,cy=P.y-ph()/2;ctx.save();ctx.translate(cx,cy);ctx.lineCap='round';ctx.shadowColor='#67e8f9';ctx.shadowBlur=16;for(let i=0;i<3;i++){ctx.strokeStyle='rgba(165,243,252,'+(.7-i*.15)+')';ctx.lineWidth=5-i;ctx.beginPath();ctx.arc(0,0,60+i*25,c.a+i*2.1,c.a+i*2.1+2.4);ctx.stroke()}ctx.globalAlpha=.25;ctx.strokeStyle='#67e8f9';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,320,0,7);ctx.stroke();ctx.restore()}
 if(P.lo_charge&&P.chStart){const u=Math.min(1,(performance.now()-P.chStart)/1500);ctx.save();ctx.strokeStyle=u>=1?'#fde047':'#fb923c';ctx.lineWidth=4;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=u>=1?18:6;ctx.beginPath();ctx.arc(P.x,P.y-ph()/2,ph()/2+14,-Math.PI/2,-Math.PI/2+u*Math.PI*2);ctx.stroke();ctx.restore()}
 if(G.bdTrail&&G.bdTrail.length){ctx.save();for(const p of G.bdTrail){const a=Math.min(1,p.t/.5);ctx.globalAlpha=a*.8;ctx.fillStyle='#e0f2fe';ctx.shadowColor='#7dd3fc';ctx.shadowBlur=14;ctx.beginPath();ctx.ellipse(p.x,p.y,14,30,0,0,7);ctx.fill()}ctx.restore()}
 const k=G.ktS;
 if(k){const b=G.boss,by=b?b.y:200,u=1-Math.max(0,k.t),y=-260+(by+260)*u*u;
  ctx.save();ctx.globalAlpha=.25+.4*u;ctx.fillStyle='#bae6fd';ctx.fillRect(k.x-46,0,92,H);ctx.globalAlpha=1;
  ctx.translate(k.x,y);ctx.shadowColor='#7dd3fc';ctx.shadowBlur=26;ctx.fillStyle='#e0f2fe';
  ctx.beginPath();ctx.moveTo(0,150);ctx.lineTo(-26,-40);ctx.lineTo(-12,-120);ctx.lineTo(12,-120);ctx.lineTo(26,-40);ctx.closePath();ctx.fill();
  ctx.fillStyle='#fbbf24';ctx.fillRect(-46,-48,92,12);ctx.restore()}
 for(const f of G.fxR||[]){const u=f.t/.6;ctx.save();ctx.globalAlpha=1-u;ctx.strokeStyle=f.c;ctx.lineWidth=10*(1-u)+2;ctx.shadowColor=f.c;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.25+.75*u),0,7);ctx.stroke();ctx.restore()}
}

/* ============ 4 LÕI MỚI ============ */
BUFFS.push(
 {ic:'🦣',t:'Titan Huyết Mạch',d:'Chỉ xuất hiện khi bạn đang có lõi Đèn Pin Phóng To. Mỗi vòng hồi thêm 10% máu tối đa.',ok:()=>!!P.lo_big&&!P.lo_titan,apply:()=>{P.lo_titan=true;popText('🦣 Titan Huyết Mạch!',P.x,P.y-80,'#fbbf24')}},
 {ic:'🌀',t:'Trảm Thiên Bạt Kiếm Thuật',d:'Chỉ xuất hiện khi bạn có kỹ năng Bạt Đao Thuật. Bạt Đao có thể kích hoạt 2 lần liên tiếp (trong 4 giây) rồi mới tính hồi chiêu.',ok:()=>P.skills.includes('batdao')&&!P.lo_tt,apply:()=>{P.lo_tt=true;popText('🌀 Trảm Thiên Bạt Kiếm!',P.x,P.y-80,'#c4b5fd')}},
 {ic:'⚖️',t:'Chia 5/5',d:'Mất 50% máu hiện tại. Vòng sau: nếu là Boss, máu Boss và sát thương Boss giảm 50%; nếu là vòng thường, giảm 50% số đạn, thời gian và loại đạn.',risk:true,ok:()=>!G.pend.half&&G.hp>20,apply:()=>{G.hp=Math.max(10,Math.floor(G.hp/2));G.pend.half=true;popText('⚖️ Chia 5/5: -50% máu',P.x,P.y-80,'#f97316')}},
 {ic:'💪',t:'Thân Thể Siêu Nhân',d:'Giảm 50% sát thương từ các loại đạn thường, nhưng đạn có thuộc tính (điện, độc, băng, hố đen...) gây thêm 60% sát thương (đạn độc cộng thêm 1 tầng độc).',ok:()=>!P.lo_super,apply:()=>{P.lo_super=true;popText('💪 Thân Thể Siêu Nhân!',P.x,P.y-80,'#f97316')}},
 {ic:'🪙',t:'Ăn Xin',d:'Mỗi vòng mới nhận thêm 10 xu.',ok:()=>!P.lo_beg,apply:()=>{P.lo_beg=true;popText('🪙 Ăn Xin!',P.x,P.y-80,'#fde047')}},
 {ic:'🌀',t:'Thuấn Di',d:'Kỹ năng chủ động [C]: dịch chuyển ngẫu nhiên tới một vị trí khác (sàn hoặc bục), bất tử 0,4 giây (hồi chiêu 14s).',ok:()=>!P.skills.includes('tele'),skill:'tele'},
 {ic:'🕳️',t:'Thôn Phệ',d:'Kỹ năng chủ động [T]: hút và nuốt mọi đạn xung quanh (bán kính 280), hồi máu bằng đúng lượng sát thương của chúng (hồi chiêu 18s).',ok:()=>!P.skills.includes('devour'),skill:'devour'},
 {ic:'♾️',t:'Vô Hạ Hạn',d:'Mỗi lần bị trúng đòn có 15% tỉ lệ không nhận sát thương.',ok:()=>!P.lo_limit,apply:()=>{P.lo_limit=true;popText('♾️ Vô Hạ Hạn!',P.x,P.y-80,'#a5f3fc')}},
 {ic:'🥋',t:'Võ Đạo Tông Sư',d:'Chỉ xuất hiện khi bạn có lõi/kỹ năng liên quan vũ khí (Bồng Lai Kiếm, Xuyên Giáp, Bùng Nổ, Thanh Phong, Bạt Đao, Khai Thiên...). Đòn đánh vũ khí +30% sát thương; Bạt Đao và Khai Thiên Kiếm +40%.',ok:()=>!P.lo_master&&weaponish(),apply:()=>{P.lo_master=true;popText('🥋 Võ Đạo Tông Sư!',P.x,P.y-80,'#fbbf24')}},
 {ic:'🔖',t:'Bách Hào Ấn',d:'Kỹ năng chủ động [1] (không hồi chiêu): mỗi lần dùng tích lũy 10 máu của bạn (tối đa 100). Sang vòng mới nhận lại gấp đôi lượng đã tích và bắt đầu tích lại.',ok:()=>!P.skills.includes('bachao'),skill:'bachao'},
 {ic:'🗿',t:'Cự Nhân Hóa',d:'Chỉ xuất hiện khi có Đèn Pin Phóng To và Titan Huyết Mạch. Đạn phóng to hơn và xuyên qua Boss. Mỗi 10% máu bạn đang thiếu +5% sát thương.',ok:()=>!!P.lo_big&&!!P.lo_titan&&!P.lo_giant,apply:()=>{P.lo_giant=true;popText('🗿 Cự Nhân Hóa!',P.x,P.y-80,'#fbbf24')}},
 {ic:'🌌',t:'Kiếm Vực',d:'Chỉ xuất hiện khi có Bạt Đao Thuật và Võ Đạo Tông Sư. Đường Bạt Đao để lại vệt kiếm 2 giây: đạn chạm vào bị xóa, Boss chạm vào mất máu.',ok:()=>P.skills.includes('batdao')&&!!P.lo_master&&!P.lo_domain,apply:()=>{P.lo_domain=true;popText('🌌 Kiếm Vực!',P.x,P.y-80,'#7dd3fc')}},
 {ic:'👁️',t:'Lục Nhãn',d:'Chỉ xuất hiện khi có Vô Hạ Hạn. Mỗi lần Thuấn Di hoặc né thành công đạn: +3% tỉ lệ né (tối đa +15%), reset khi mất máu.',ok:()=>!!P.lo_limit&&!P.lo_eye,apply:()=>{P.lo_eye=true;P.eyeB=0;popText('👁️ Lục Nhãn!',P.x,P.y-80,'#a5f3fc')}},
 {ic:'💰',t:'Phú Hộ',d:'Chỉ xuất hiện khi có Ăn Xin. Mỗi 50 xu trong túi tăng 1% sát thương (tối đa +10%).',ok:()=>!!P.lo_beg&&!P.lo_rich,apply:()=>{P.lo_rich=true;popText('💰 Phú Hộ!',P.x,P.y-80,'#fde047')}},
 {ic:'🦅',t:'Mắt Ưng',d:'Đòn đánh trúng Boss liên tiếp 5 lần thì đòn thứ 6 chí mạng +80% sát thương. Bắn trượt thì đếm lại.',ok:()=>!P.lo_eagle,apply:()=>{P.lo_eagle=true;P.eagleN=0;popText('🦅 Mắt Ưng!',P.x,P.y-80,'#fbbf24')}},
 {ic:'😡',t:'Cuồng Nộ Tích Lũy',d:'Mỗi giây không bị trúng đòn, sát thương +2% (tối đa +30%). Bị trúng thì reset.',ok:()=>!P.lo_fury,apply:()=>{P.lo_fury=true;P.calmT=0;popText('😡 Cuồng Nộ Tích Lũy!',P.x,P.y-80,'#ef4444')}},
 {ic:'🌧️',t:'Mưa Kiếm Khí',d:'Chỉ xuất hiện khi có Bồng Lai Kiếm Thuật. Mỗi 8 đòn đánh, thả một loạt 5 kiếm khí rơi từ trên xuống Boss.',ok:()=>!!P.lo_sword&&!P.lo_rain,apply:()=>{P.lo_rain=true;P.rainN=0;popText('🌧️ Mưa Kiếm Khí!',P.x,P.y-80,'#7dd3fc')}},
 {ic:'🔨',t:'Phá Giáp',d:'Chỉ xuất hiện khi có Xuyên Giáp. Boss đang có khiên thì đòn đánh xuyên giáp gây gấp đôi sát thương.',ok:()=>!!P.lo_pierce&&!P.lo_breaker,apply:()=>{P.lo_breaker=true;popText('🔨 Phá Giáp!',P.x,P.y-80,'#fbbf24')}},
 {ic:'🧬',t:'Giáp Thích Nghi',d:'Bị trúng cùng một loại đạn lần hai trở đi trong vòng thì sát thương giảm 50%.',ok:()=>!P.lo_adapt,apply:()=>{P.lo_adapt=true;P.adaptSeen={};popText('🧬 Giáp Thích Nghi!',P.x,P.y-80,'#a7f3d0')}},
 {ic:'⏳',t:'Nhịp Chậm',d:'Chỉ xuất hiện khi có Ngưng Đọng Thời Gian. Ngưng Đọng kéo dài thêm 1,5 giây, và 3 giây sau đó đạn chậm hơn 20%.',ok:()=>P.skills.includes('stop')&&!P.lo_tempo,apply:()=>{P.lo_tempo=true;popText('⏳ Nhịp Chậm!',P.x,P.y-80,'#93c5fd')}},
 {ic:'🛡️',t:'Ý Chí Sinh Tồn',d:'Máu dưới 30% thì hồi 3 máu mỗi giây trong 5 giây (một lần mỗi vòng).',ok:()=>!P.lo_will,apply:()=>{P.lo_will=true;popText('🛡️ Ý Chí Sinh Tồn!',P.x,P.y-80,'#fbbf24')}},
 {ic:'🎲',t:'Canh Bạc Sinh Tử',d:'Đầu mỗi vòng tung xúc xắc: 50% nhận +25% sát thương cả vòng, 50% mất 3 máu.',risk:true,ok:()=>!P.lo_gamble,apply:()=>{P.lo_gamble=true;popText('🎲 Canh Bạc Sinh Tử!',P.x,P.y-80,'#fde047')}},
 {ic:'🩸',t:'Giao Kèo Máu',d:'Chỉ xuất hiện khi máu dưới 50%. Sát thương +40% khi máu dưới 50%, nhưng không thể hồi máu bằng lõi khác.',risk:true,ok:()=>!P.lo_deal&&G.hp<(P.hpCap||300)*.5,apply:()=>{P.lo_deal=true;popText('🩸 Giao Kèo Máu!',P.x,P.y-80,'#ef4444')}},
 {ic:'🐺',t:'Bản Năng Dã Thú',d:'Mỗi khi bị trừ máu, bạn chạy nhanh hơn 35% trong 2 giây.',ok:()=>!P.lo_beast,apply:()=>{P.lo_beast=true;popText('🐺 Bản năng dã thú!',P.x,P.y-80,'#fb923c')}},
 {ic:'🎓',t:'Học Giả',d:'Mỗi câu trả lời đúng +1 giáp. Trả lời sai thì mất 1 giáp.',ok:()=>!P.lo_scholar,apply:()=>{P.lo_scholar=true;popText('🎓 Học Giả!',P.x,P.y-80,'#38bdf8')}},
 {ic:'🛟',t:'Phao Cứu Sinh',d:'Cho 1 lần bỏ qua câu hỏi hoặc loại 2 đáp án sai mỗi vòng.',ok:()=>!P.lo_buoy,apply:()=>{P.lo_buoy=true;P.buoyUsed=false;popText('🛟 Phao Cứu Sinh!',P.x,P.y-80,'#38bdf8')}},
 {ic:'🎲',t:'Cược Trí Tuệ',d:'Trước câu hỏi, cược 20% máu. Đúng thì nhận ×3 vàng và hồi lại máu đã cược. Sai thì mất luôn máu cược.',risk:true,ok:()=>!P.lo_wager,apply:()=>{P.lo_wager=true;popText('🎲 Cược Trí Tuệ!',P.x,P.y-80,'#fbbf24')}},
 {ic:'💸',t:'Vay Nặng Lãi',d:'Nhận ngay 200 vàng. Mỗi vòng trả lại 20% máu (trong 3 vòng).',risk:true,ok:()=>!P.lo_loan,apply:()=>{P.lo_loan=3;addCoin(200);popText('💸 +200 xu — nợ 3 vòng',P.x,P.y-80,'#fde047')}},
 {ic:'🏹',t:'Thợ Săn Xu',d:'Hạ boss nhận thêm 50% xu. Chỉ xuất hiện khi bạn có lõi Ăn Xin hoặc Phú Hộ.',ok:()=>!P.lo_hunter&&!!(P.lo_beg||P.lo_rich),apply:()=>{P.lo_hunter=true;popText('🏹 Thợ Săn Xu!',P.x,P.y-80,'#fde047')}},
 {ic:'📈',t:'Lãi Kép',d:'Cuối mỗi vòng nhận lãi 10% số vàng đang có (tối đa 100).',ok:()=>!P.lo_interest,apply:()=>{P.lo_interest=true;popText('📈 Lãi Kép!',P.x,P.y-80,'#fde047')}}
);

/* ============ BẬC & THỜI HẠN CỦA LÕI ============ */
const TIERS={};
Object.assign(TIERS,{'Nghệ Thuật Bùng Nổ':['kim',3],'Vô Ảnh Bộ':['vang',3],'Đèn Pin Phóng To':['bac',3],'Huyền Vũ Thủ Hộ':['vang','vinh'],'Giáp Gai':['vang','vinh'],'Bộ Lọc I':['bac','tuc'],'Bộ Lọc II':['vang','tuc'],'Bộ Lọc III':['kim','tuc'],'Bạt Đao Thuật':['vang','vinh'],'Nghi Thức Trùng Sinh':['kim','vinh'],'Bảo Hộ Tinh Thần':['bac','vinh'],'Đạp Thiên Bộ':['kim',3],'Bồng Lai Kiếm Thuật':['vang',3],'Già Ảnh Bộ':['bac','vinh'],'Ngũ Độc Tán':['vang',3],'Né Tránh Hoàn Hảo':['vang','vinh'],'Bàn Xoay May Mắn':['vang','vinh']});
(CONTENT.cores||[]).forEach(c=>{
  TIERS[c.t]=[c.tier,c.dur];
  let b=BUFFS.find(x=>x.t===c.t);
  if(!b&&c.effect){
    const n=+c.amount||0;
    if(c.effect==='coins')b={t:c.t,ok:()=>true,apply:()=>{addCoin(n);popText('🪙 +'+n+' xu',P.x,P.y-90,'#fde047')}};
    else if(c.effect==='heal')b={t:c.t,ok:()=>true,apply:()=>{gainHP(n);popText('+'+n+' HP',P.x,P.y-90,'#34d399')}};
    if(b)BUFFS.push(b);
  }
  if(b){b.ic=c.ic;if(c.d)b.d=c.d;b.risk=!!c.risk}
});
/* Phân cấp lại + cho lõi đổi đạn / miễn nhiễm kéo dài đến hết lượt (đặt sau CONTENT.cores để không bị ghi đè) */
Object.assign(TIERS,{'Nghệ Thuật Bùng Nổ':['kim','vinh'],'Đèn Pin Phóng To':['vang','vinh'],'Bồng Lai Kiếm Thuật':['kim','vinh'],'Ngũ Độc Tán':['vang','vinh'],
 'Kháng Băng':['vang','vinh'],'Kháng Điện':['bac','vinh'],'Kháng Độc':['bac','vinh'],'Kháng Hố Đen':['vang','vinh'],'Thân Nhiệt Sục Sôi':['vang','vinh'],'Trọng Tâm Vững Chắc':['bac','vinh'],
 'Thử Thách Sinh Tồn':['vang','tuc'],'Shotgun':['vang','vinh'],'Đạn Của Gã Hề':['vang','vinh'],'Tôi Thăng Cấp Một Mình':['kim','vinh'],'Khai Thiên Kiếm Pháp':['kim','vinh'],'Tự Bạo':['vang','vinh'],'Bắt Cá 2 Tay':['kim',4],'Reset':['kim','vinh'],'Thanh Phong Kiếm':['bac','vinh'],'Hấp Huyết Thuật':['bac','vinh'],'Huyết Sát Thuật':['kim','vinh']});
Object.assign(TIERS,{'Thân Thể Siêu Nhân':['vang','vinh'],'Ăn Xin':['bac','vinh'],'Thuấn Di':['vang','vinh'],'Thôn Phệ':['kim','vinh'],'Vô Hạ Hạn':['kim','vinh'],'Võ Đạo Tông Sư':['kim','vinh'],'Bách Hào Ấn':['vang','vinh']});
Object.assign(TIERS,{'Titan Huyết Mạch':['kim','vinh'],'Học Giả':['bac','vinh'],'Phao Cứu Sinh':['bac','vinh'],'Cược Trí Tuệ':['kim','vinh'],'Vay Nặng Lãi':['kim',3],'Thợ Săn Xu':['bac','vinh'],'Lãi Kép':['kim','vinh'],'Trảm Thiên Bạt Kiếm Thuật':['kim','vinh'],'Chia 5/5':['vang','tuc'],'Bản Năng Dã Thú':['vang','vinh'],'Cự Nhân Hóa':['kim','vinh'],'Kiếm Vực':['kim','vinh'],'Lục Nhãn':['kim','vinh'],'Phú Hộ':['bac','vinh'],'Mắt Ưng':['bac','vinh'],'Cuồng Nộ Tích Lũy':['vang','vinh'],'Mưa Kiếm Khí':['kim','vinh'],'Phá Giáp':['vang','vinh'],'Giáp Thích Nghi':['bac','vinh'],'Nhịp Chậm':['kim','vinh'],'Ý Chí Sinh Tồn':['vang','vinh'],'Canh Bạc Sinh Tử':['vang','vinh'],'Giao Kèo Máu':['kim','vinh']});
const CORE_DESC={'Nghệ Thuật Bùng Nổ':'Đạn của bạn biến thành bom: nổ khi trúng, phá đạn xung quanh và gây thêm sát thương lan (+25% sát thương). Đến hết lượt chơi.',
 'Đèn Pin Phóng To':'Đạn của bạn to gấp 2 lần, dễ trúng boss hơn. Đến hết lượt chơi.',
 'Bồng Lai Kiếm Thuật':'Đòn đánh trở thành kiếm khí xuyên qua boss (+15% sát thương). Đến hết lượt chơi.',
 'Ngũ Độc Tán':'Đòn đánh mang độc: boss trúng độc mất máu theo thời gian (4 giây, cộng dồn làm mới). Đến hết lượt chơi.',
 'Kháng Băng':'Miễn nhiễm Băng và Tuyết đến hết lượt chơi.','Kháng Điện':'Miễn nhiễm Đạn điện lan đến hết lượt chơi.','Kháng Độc':'Miễn nhiễm Đạn độc đến hết lượt chơi.','Kháng Hố Đen':'Miễn nhiễm Hố đen và Bom đẩy lùi đến hết lượt chơi.',
 'Thân Nhiệt Sục Sôi':'Giảm 50% thời gian khống chế (đóng băng, choáng, hoảng loạn); miễn nhiễm làm chậm. Đến hết lượt chơi.'};
BUFFS.forEach(b=>{if(CORE_DESC[b.t])b.d=CORE_DESC[b.t]});
const FLAG={'Nghệ Thuật Bùng Nổ':'lo_bomb','Vô Ảnh Bộ':'lo_step','Đèn Pin Phóng To':'lo_big','Đạp Thiên Bộ':'lo_sky','Bồng Lai Kiếm Thuật':'lo_sword','Ngũ Độc Tán':'lo_poi','Tái Sinh':'regen','Giác Quan Thứ 6':'sixth','Đầu Tư':'invest','Thử Thách Thông Minh':'smart'};
Object.assign(FLAG,{'Bắt Cá 2 Tay':'lo_two','Đôi Cánh Tự Do':'wings','Vô Hạn':'inf','Trì Hoãn':'delay','Đèn Pin Thu Nhỏ':'lamp'});
const TIER_NAME={bac:'🥈 Bạc',vang:'🥇 Vàng',kim:'💎 Kim cương'};
const TIER_COL={bac:'#cbd5e1',vang:'#fbbf24',kim:'#c4b5fd'};
function durText(d){return d==='vinh'?'Vĩnh viễn':d==='tuc'?'Tức thì':d+' vòng'}
function tierOf(t){if(t.startsWith('Môi trường:'))return ['vang',1];return TIERS[t]||['bac','vinh']}
/* ============ LÕI ĐỢT 8 ============ */
const NEW8=[
 {ic:'🦋',t:'Bước Nhảy Hư Không',d:'Chỉ xuất hiện khi có Nhảy Kép. Nhảy lần 2 để lại vệt, đạn chạm vào vệt sẽ bị xóa.',ok:()=>P.maxJ>=2&&!P.lo_voidj,apply:()=>{P.lo_voidj=true;popText('🦋 Bước Nhảy Hư Không!',P.x,P.y-80,'#c4b5fd')}},
 {ic:'👥',t:'Dư Ảnh',d:'Sau khi lướt, để lại bóng mờ 1 giây hút các viên đạn tự dẫn.',ok:()=>!P.lo_echo,apply:()=>{P.lo_echo=true;popText('👥 Dư Ảnh!',P.x,P.y-80,'#a5b4fc')}},
 {ic:'🪶',t:'Chân Nhẹ',d:'Trên bục, tốc độ +20%. Trên mặt đất thì không đổi.',ok:()=>!P.lo_light,apply:()=>{P.lo_light=true}},
 {ic:'🔋',t:'Nạp Năng Lượng',d:'Giữ phím bắn 1,5 giây rồi thả để bắn 1 phát mạnh gấp 3 (bấm nhanh vẫn bắn thường khi thả).',ok:()=>!P.lo_charge,apply:()=>{P.lo_charge=true;popText('🔋 Nạp Năng Lượng!',P.x,P.y-80,'#fde047')}},
 {ic:'💢',t:'Trừng Phạt',d:'Sau mỗi lần bạn bị trúng, đòn đánh kế tiếp +60% sát thương.',ok:()=>!P.lo_punish,apply:()=>{P.lo_punish=true;P.punish=false}},
 {ic:'📘',t:'Học Một Biết Mười',d:'Trả lời đúng 10 câu thì nhận thêm 1 thẻ cường hóa Bạc miễn phí.',ok:()=>!P.lo_learn,apply:()=>{P.lo_learn=true;P.learnN=0}},
 {ic:'⌛',t:'Neo Thời Gian',d:'Kỹ năng chủ động: đặt một điểm neo. Bấm lại trong 6 giây để dịch chuyển về đó. Hồi chiêu 16s.',ok:()=>!P.skills.includes('anchor'),skill:'anchor'},
 {ic:'🌪️',t:'Bão Xoáy',d:'Kỹ năng chủ động: tạo lốc xoáy quanh bạn 4 giây, xóa đạn chạm vào và đẩy lùi đạn ở xa. Hồi chiêu 28s.',ok:()=>!P.skills.includes('cyclone'),skill:'cyclone'},
 {ic:'👤',t:'Phân Thân',d:'Kỹ năng chủ động: tạo 1 bản sao đứng yên 5 giây thu hút đạn tự dẫn và đạn nhắm người, cũng bắn boss với 50% sát thương. Hồi chiêu 24s.',ok:()=>!P.skills.includes('clone'),skill:'clone'}
];
Object.assign(TIERS,{'Nhịp Tim Thép':['bac','vinh'],'Giáp Hồi Phục':['bac','vinh'],'Quỹ Chiến Lợi':['bac','vinh'],'Tri Thức Là Vàng':['vang','vinh'],'Dư Chấn Lướt':['bac','vinh'],'Chí Mạng Ngẫu Nhiên':['bac','vinh'],'Đòn Kết Liễu':['vang','vinh'],'Xúc Xắc Nhà Cái':['vang','vinh'],'Vận Đỏ':['vang','vinh'],'Thiên Lôi Giáng Thế':['kim','vinh'],'Huyết Hóa Giáp':['vang','vinh'],'Năng Hóa Huyết':['vang','vinh'],'Bước Nhảy Hư Không':['vang','vinh'],'Dư Ảnh':['bac','vinh'],'Chân Nhẹ':['bac','vinh'],'Nạp Năng Lượng':['vang','vinh'],'Trừng Phạt':['vang','vinh'],'Học Một Biết Mười':['vang','vinh'],'Neo Thời Gian':['vang','vinh'],'Bão Xoáy':['kim','vinh'],'Phân Thân':['vang','vinh']});
BUFFS.push(...NEW8);
/* ============ LÕI ĐỢT 9 ============ */
const NEW9=[
 {ic:'😤',t:'Cơn Thịnh Nộ',d:'Kỹ năng chủ động: trong 6 giây, đòn đánh nhanh gấp đôi nhưng sát thương nhận vào tăng 50%. Hồi chiêu 40s.',risk:true,ok:()=>!P.skills.includes('wrath'),skill:'wrath'},
 {ic:'🧘',t:'Điểm Tựa',d:'Đứng yên 1 giây thì hồi 1 máu (lặp lại mỗi giây). Di chuyển thì dừng.',ok:()=>!P.lo_still,apply:()=>{P.lo_still=true;P.stillT=0}},
 {ic:'🗃️',t:'Kho Vũ Khí',d:'Sở hữu từ 3 skill chủ động trở lên thì sát thương +15%.',ok:()=>!P.lo_arsenal,apply:()=>{P.lo_arsenal=true}},
 {ic:'🐚',t:'Mai Rùa Cổ',d:'Chỉ xuất hiện khi có Huyền Vũ Thủ Hộ. Giáp Huyền Vũ chặn thêm 2 đòn và kéo dài thêm 4 giây.',ok:()=>P.skills.includes('armhv')&&!P.lo_shell,apply:()=>{P.lo_shell=true;popText('🐚 Mai Rùa Cổ!',P.x,P.y-80,'#4ade80')}},
 {ic:'🌊',t:'Thủy Triều Dâng',d:'Chỉ xuất hiện khi có Mai Rùa Cổ. Khi giáp Huyền Vũ vỡ, tạo sóng nước đẩy lùi và xóa đạn xung quanh.',ok:()=>!!P.lo_shell&&!P.lo_tide,apply:()=>{P.lo_tide=true;popText('🌊 Thủy Triều Dâng!',P.x,P.y-80,'#38bdf8')}}
];
Object.assign(TIERS,{'Cơn Thịnh Nộ':['kim','vinh'],'Điểm Tựa':['bac','vinh'],'Kho Vũ Khí':['vang','vinh'],'Mai Rùa Cổ':['vang','vinh'],'Thủy Triều Dâng':['kim','vinh']});
BUFFS.push(...NEW9);
/* ============ LÕI ĐỢT 10 ============ */
const NEW10=[
 {ic:'🎲',t:'Xúc Xắc Nhà Cái',d:'Chỉ xuất hiện khi có Bàn Xoay May Mắn. Mỗi lần quay, 25% được quay lại miễn phí và bỏ qua hồi chiêu.',ok:()=>P.skills.includes('wheel')&&!P.lo_dice,apply:()=>{P.lo_dice=true;popText('🎲 Xúc Xắc Nhà Cái!',P.x,P.y-80,'#fde047')}},
 {ic:'🍀',t:'Vận Đỏ',d:'Chỉ xuất hiện khi có Xúc Xắc Nhà Cái. Kết quả xui của bàn xoay giảm một nửa, kết quả tốt kéo dài thêm 50%.',ok:()=>!!P.lo_dice&&!P.lo_redluck,apply:()=>{P.lo_redluck=true;popText('🍀 Vận Đỏ!',P.x,P.y-80,'#4ade80')}},
 {ic:'⚡',t:'Thiên Lôi Giáng Thế',d:'Kỹ năng chủ động: gọi 5 đạo sét xuống Boss, mỗi đạo 4% máu Boss. Hồi chiêu 30s.',ok:()=>!P.skills.includes('thunder'),skill:'thunder'},
 {ic:'🩸',t:'Huyết Hóa Giáp',d:'Mỗi 10 máu hồi từ bất kỳ nguồn nào thì nhận 1 giáp (tối đa 3 giáp).',ok:()=>!P.lo_hharmor,apply:()=>{P.lo_hharmor=true;P.hhAcc=0;P._hpPrev=undefined;popText('🩸 Huyết Hóa Giáp!',P.x,P.y-80,'#38bdf8')}},
 {ic:'💞',t:'Năng Hóa Huyết',d:'Mỗi lần dùng kỹ năng chủ động hồi 1 máu.',ok:()=>!P.lo_skheal,apply:()=>{P.lo_skheal=true;popText('💞 Năng Hóa Huyết!',P.x,P.y-80,'#f472b6')}},
 {ic:'💓',t:'Nhịp Tim Thép',d:'Mỗi khi mất 1 giáp thì hồi thêm 1 máu.',ok:()=>!P.lo_hbeat,apply:()=>{P.lo_hbeat=true;popText('💓 Nhịp Tim Thép!',P.x,P.y-80,'#f472b6')}},
 {ic:'💗',t:'Giáp Hồi Phục',d:'Mỗi khi mất 1 giáp thì hồi 1 máu.',ok:()=>!P.lo_shheal,apply:()=>{P.lo_shheal=true;popText('💗 Giáp Hồi Phục!',P.x,P.y-80,'#f472b6')}},
 {ic:'🏆',t:'Quỹ Chiến Lợi',d:'Mỗi đòn trúng boss có 5% rơi 1 xu.',ok:()=>!P.lo_fund,apply:()=>{P.lo_fund=true;popText('🏆 Quỹ Chiến Lợi!',P.x,P.y-80,'#fde047')}},
 {ic:'📚',t:'Tri Thức Là Vàng',d:'Đúng 3 câu liên tiếp thì nhận 30 xu.',ok:()=>!P.lo_wisdom,apply:()=>{P.lo_wisdom=true;P.wsN=0;popText('📚 Tri Thức Là Vàng!',P.x,P.y-80,'#fde047')}},
 {ic:'🌀',t:'Dư Chấn Lướt',d:'Chỉ xuất hiện khi có Lướt Dash hoặc Thuấn Di. Sau khi lướt hoặc thuấn di, đòn đánh kế +20% sát thương.',ok:()=>!P.lo_dchan&&!!(P.hasDash||P.skills.includes('dash')||P.skills.includes('tele')),apply:()=>{P.lo_dchan=true;popText('🌀 Dư Chấn Lướt!',P.x,P.y-80,'#a5f3fc')}},
 {ic:'💥',t:'Chí Mạng Ngẫu Nhiên',d:'12% mỗi đòn gây gấp đôi sát thương.',ok:()=>!P.lo_crit2,apply:()=>{P.lo_crit2=true;popText('💥 Chí Mạng Ngẫu Nhiên!',P.x,P.y-80,'#f97316')}},
 {ic:'☠️',t:'Đòn Kết Liễu',d:'Khi boss dưới 25% máu, sát thương +35%.',ok:()=>!P.lo_exec,apply:()=>{P.lo_exec=true;popText('☠️ Đòn Kết Liễu!',P.x,P.y-80,'#fca5a5')}},
 {ic:'🌑',t:'Quy Khư Hấp Lực',d:'Chỉ xuất hiện khi có Thủy Triều Dâng. Kỹ năng chủ động: hút đạn xung quanh về một điểm rồi nén thành 1 viên bom nổ lên Boss. Hồi chiêu 26s.',ok:()=>!!P.lo_tide&&!P.skills.includes('abyss'),skill:'abyss'},
 {ic:'🧪',t:'Độc Lan Truyền',d:'Chỉ xuất hiện khi có Ngũ Độc Tán. Độc trên Boss cộng dồn tối đa 5 tầng, mỗi tầng tăng sát thương độc 20%.',ok:()=>!!P.lo_poi&&!P.lo_spread,apply:()=>{P.lo_spread=true;popText('🧪 Độc Lan Truyền!',P.x,P.y-80,'#4ade80')}},
 {ic:'🐍',t:'Bách Độc Bất Xâm',d:'Chỉ xuất hiện khi có Ngũ Độc Tán. Miễn độc và mỗi lần trúng đạn độc, hồi 1 máu.',ok:()=>!!P.lo_poi&&!P.lo_antipoi,apply:()=>{P.lo_antipoi=true;if(G.imm)G.imm.poison=true;P.poison=[];popText('🐍 Bách Độc Bất Xâm!',P.x,P.y-80,'#86efac')}},
 {ic:'🏜️',t:'Bão Cát Hộ Thân',d:'Chỉ xuất hiện khi có Nghi Thức Trùng Sinh. Sau khi trùng sinh, có 8 giây lốc cát quanh bạn xóa đạn.',ok:()=>!!P.lo_rebirth&&!P.lo_sand,apply:()=>{P.lo_sand=true;popText('🏜️ Bão Cát Hộ Thân!',P.x,P.y-80,'#fbbf24')}},
 {ic:'🧛',t:'Dòng Máu Quý Tộc',d:'Chỉ xuất hiện khi có Hấp Huyết Thuật. Máu tối đa +20%, nhưng bạn không thể hồi máu bằng thẻ hồi hay lõi khác, chỉ hồi bằng đòn đánh.',risk:true,ok:()=>!!P.lo_drain&&!P.lo_noble,apply:()=>{P.lo_noble=true;P.hpCap=Math.round((P.hpCap||300)*1.2);popText('🧛 Dòng Máu Quý Tộc!',P.x,P.y-80,'#dc2626')}}
];
Object.assign(TIERS,{'Quy Khư Hấp Lực':['kim','vinh'],'Độc Lan Truyền':['vang','vinh'],'Bách Độc Bất Xâm':['bac','vinh'],'Bão Cát Hộ Thân':['vang','vinh'],'Dòng Máu Quý Tộc':['kim','vinh']});
BUFFS.push(...NEW10);
BUFFS.forEach(b=>{
  if(!b.skill){const m=/^\(\)=>\{P\.skills\.push\('(\w+)'\)\}$/.exec(String(b.apply).replace(/\s+/g,''));if(m){b.skill=m[1]}}
  b.d=String(b.d).replace(/(Kỹ năng chủ động)\s*[\[(][A-Za-z0-9]+[\])]/,'$1').replace(/\s\(Q\)/,'');
  const [tier,dur]=tierOf(b.t);b.tier=tier;b.dur=dur;
  const f=FLAG[b.t];
  if(f&&typeof dur==='number'&&b.apply){const o=b.apply;b.apply=()=>{o();P.exp=P.exp||{};P.exp[f]=G.round+dur}}
});
// Rút 3 thẻ: 60% Bạc, 30% Vàng, 10% Kim cương (nếu hết loại thì lấy loại khác)
function drawCards(n){const up0=G.upgradeDraw;G.upgradeDraw=false;
  const avail=BUFFS.filter(b=>b.ok()),out=[];
  for(let i=0;i<n&&avail.length;i++){
    const r=Math.random()*100,tier=up0?(r<30?'bac':r<80?'vang':'kim'):(r<60?'bac':r<90?'vang':'kim');
    let pool=avail.filter(b=>b.tier===tier);if(!pool.length)pool=avail;
    const c=pick(pool);out.push(c);avail.splice(avail.indexOf(c),1);
  }
  return out;
}
function showBuffs(){G.pickN=P.lo_two?2:1;showCards()}
function afterPick(){if((G.pickN||1)>1){G.pickN--;showCards()}else finishPick()}
function rerollCard(i){
 if(!G.rr||G.rr[i]<=0||!G.curPool)return;
 const avail=BUFFS.filter(b=>b.ok()&&!G.curPool.includes(b));if(!avail.length)return;
 const r=Math.random()*100,tier=r<60?'bac':r<90?'vang':'kim';
 let pool=avail.filter(b=>b.tier===tier);if(!pool.length)pool=avail;
 G.curPool[i]=pick(pool);G.rr[i]--;beep(660,.08,.04,'triangle');showCards(true);
}
function showCards(keep){
 hideAll();
 if(!keep||!G.curPool){G.curPool=drawCards(3);G.rr=[2,2,2]}
 const pool=G.curPool;
 {const h=$('m-buff').querySelector('h2');if(h)h.textContent=(G.pickN||1)>1?'🎣 Bắt Cá 2 Tay — còn '+G.pickN+' lượt chọn':'🎁 Chọn 1 thẻ hiệu ứng'}
 const box=$('bc');box.innerHTML='';
 pool.forEach(b=>{
   const c=document.createElement('div');c.className='card tier-'+b.tier+(b.risk?' risk':'');
   c.innerHTML=`<div class="ic">${b.ic}</div><div class="t">${b.t}</div><div class="d">${b.d}</div><div class="tag" style="color:${TIER_COL[b.tier]}">${TIER_NAME[b.tier]} · ${durText(b.dur)}</div>`;
   c.onclick=()=>pickCard(b);
   const idx=pool.indexOf(b),left=(G.rr&&G.rr[idx])||0;
   const rb=document.createElement('button');rb.className='btn';rb.style.cssText='margin:8px 0 0;padding:6px 10px;font-size:12px'+(left?'':';opacity:.4');rb.textContent='🔄 Đổi lõi ('+left+')';rb.disabled=!left;
   rb.onclick=e=>{e.stopPropagation();rerollCard(idx)};c.appendChild(rb);
   box.appendChild(c);
 });
 $('m-buff').classList.remove('hide');
}
function pickCard(b){
 beep(880,.12,.05,'triangle');bearAdd('vortex');mageAdd('swirl');kilAdd('charge');astAdd('charge');kaiAdd('charge');admAdd('charge');dgiAdd('charge');csmAdd('charge');okrAdd('charge');wkAdd('charge');anyCard(b);hanCard();milAdd('charge');
 if(b.skill){
   if(!P.skills.includes(b.skill)&&P.skills.length>=3){openReplace(b.skill);return}
   addSkill(b.skill);
 }else{G.inCard=true;try{b.apply()}finally{G.inCard=false}}
 afterPick();
}
function finishPick(){
 $('m-buff').classList.add('hide');$('m-skill').classList.add('hide');
 if(mpFinish()||onFinish())return;
 G.round++;setupRound();
}
function openReplace(id){
 $('sk-p').textContent='Bạn đã có đủ 3 kỹ năng chủ động (3 phím Q/E/R). Chọn 1 để thay bằng '+SKN[id]+' – kỹ năng mới dùng phím của kỹ năng bị thay:';
 const box=$('sk-c');box.innerHTML='';
 P.skills.forEach((s,i)=>{
   const c=document.createElement('div');c.className='card';
   c.innerHTML=`<div class="t">[${keyOf(s).toUpperCase()}] ${SKN[s]}</div><div class="d">Thay bằng ${SKN[id]} (giữ phím ${keyOf(s).toUpperCase()})</div>`;
   c.onclick=()=>{const old=P.skills[i];const sl=slotOf(old);P.skills[i]=id;P.skSlot=P.skSlot||{};delete P.skSlot[old];P.skSlot[id]=sl;syncSkills();SKBAR_KEY=null;afterPick()};
   box.appendChild(c);
 });
 $('m-skill').classList.remove('hide');
}
for(const k in SKDEF)if(!SKN[k])SKN[k]=SKDEF[k].n;
const SLOT_KEYS=['q','e','r'];
function slotOf(id){
 P.skSlot=P.skSlot||{};
 for(const k of Object.keys(P.skSlot))if(!P.skills.includes(k))delete P.skSlot[k];
 if(P.skSlot[id]===undefined){const used=new Set(Object.values(P.skSlot));let i=0;while(used.has(i))i++;P.skSlot[id]=i}
 return P.skSlot[id];
}
function keyOf(id){return SLOT_KEYS[slotOf(id)]||'?'}
function addSkill(id){if(!P.skills.includes(id)&&P.skills.length<3){P.skills.push(id);slotOf(id)}syncSkills()}
function syncSkills(){P.hasDash=P.skills.includes('dash')}
function useBlast(){
 if(!P.skills.includes('blast')||G.mode!=='playing'||P.blastCD>0)return;
 P.blastCD=12;
 const cx=P.x,cy=P.y-ph()/2;let n=0;
 for(const b of G.bullets){
   if(b.type==='heart')continue;
   if(Math.hypot(b.x-cx,b.y-cy)<260){b.dead=true;n++;burstParts(b.x,b.y,BT[b.type].c,8)}
 }
 burstParts(cx,cy,'#f97316',30);G.shake=.5;beep(220,.3,.08,'sawtooth');
 popText('💥 '+n+' đạn',cx,cy-60,'#fbbf24');
}


$('tbl').addEventListener('pointerdown',e=>{e.preventDefault();useBlast()});
const DIS=[
 {type:'rain',name:'Mưa Bão',col:'103,232,249',iv:.3},
 {type:'meteor',name:'Mưa Sao Băng',col:'125,211,252',iv:1.6},
 {type:'stalac',name:'Sập Hang',col:'161,161,170',iv:.6},
 {type:'boulder',name:'Lũ Đá',col:'168,162,158',iv:2.2},
 {type:'bolt',name:'Giông Bão Sấm Sét',col:'253,224,71',iv:1.0},
 {type:'bomb',name:'Núi Lửa Phun Trào',col:'249,115,22',iv:1.1},
 {type:'frost',name:'Bão Tuyết',col:'224,242,254',iv:.4},
 {type:'venom',name:'Mưa Axit',col:'34,197,94',iv:.7},
 {type:'shock',name:'Sóng Thần',col:'251,191,36',iv:1.3},
 {type:'homing',name:'Bầy Ma Trơi',col:'45,212,191',iv:1.1},
 {type:'nova',name:'Bão Năng Lượng',col:'251,113,133',iv:2.2},
 {type:'accel',name:'Lốc Xoáy',col:'250,204,21',iv:.55},
 {type:'boomerang',name:'Bão Lưỡi Liềm',col:'56,189,248',iv:.9}
];
const EVN={quake:'🌋 Động đất',fog:'🌫️ Sương mù',doom:'☄️ Diệt thế'};
function startEvent(){
  const r=G.round;
  if(G.timeLeft<7){G.evCD=99;return}
  const ops=[['quake',3]];
  if(r>=3)ops.push(['fog',3],['pop',2]);
  if(r>=4&&!G.calmRound)ops.push(['disaster',3]);
  if(r>=6&&G.timeLeft>=10)ops.push(['doom',2]);
  let t=Math.random()*ops.reduce((s,o)=>s+o[1],0),k=ops[0][0];
  for(const o of ops){t-=o[1];if(t<=0){k=o[0];break}}
  if(k==='quake'){G.ev={k,t:5,dur:5,tr:.5,dust:0};banner('🌋 ĐỘNG ĐẤT!');beep(80,.5,.08,'sawtooth')}
  else if(k==='fog'){const w=rnd(240,320);G.ev={k,t:9,dur:9,w,x:rnd(w/2+40,W-w/2-40),vx:pick([-1,1])*rnd(18,40)};banner('🌫️ SƯƠNG MÙ DÀY ĐẶC!')}
  else if(k==='disaster'){const d=pick(DIS);G.ev={k,t:8,dur:8,d};G.spawnT=.3;banner('🌪 THIÊN TAI: '+d.name.toUpperCase());beep(220,.3,.06,'triangle')}
  else if(k==='doom'){const zw=170;G.ev={k,ph:0,t:Math.max(3.5,5-r*.1),zw,zx:rnd(zw/2+40,W-zw/2-40),t2:0};banner('☄️ DIỆT THẾ — CHẠY VÀO KHU AN TOÀN!')}
  else if(k==='pop'){G.evCD=rnd(14,20);startPop()}
}
function endEvent(){G.ev=null;G.evCD=rnd(10,16)}
/* ============ BOSS ============ */
const BOSS_CHANCE=.25;
var BOSS_ALWAYS=false;try{BOSS_ALWAYS=localStorage.getItem('ad_boss_always')==='1'}catch(e){}
function refreshBossBtn(){$('bBoss').textContent='👑 Boss: '+(BOSS_ALWAYS?'Mỗi vòng (thử)':'Ngẫu nhiên')}
$('bBoss').onclick=()=>{BOSS_ALWAYS=!BOSS_ALWAYS;try{localStorage.setItem('ad_boss_always',BOSS_ALWAYS?'1':'0')}catch(e){}refreshBossBtn()};
refreshBossBtn();
/* Thêm ảnh boss sau này: BOSSES.lab.img=new Image(); BOSSES.lab.img.src='...'; (ô vẽ 140x140) */
const BOSSES=CONTENT.bosses;
for(const k in BOSSES){const bi=BOSSES[k].img;if(bi){const im=new Image();im.src=bi;BOSSES[k].atlas=im}}
function startBoss(){
 G.cuts=[];G.poly=null;G.dark=0;G.vflip=0;G.vtel=0;P.kb=0;G.vdCorpse=null;G.bkFire=[];G.bkCorpse=null;G.jfx=[];G.sz=[];G.hist=[];G.snowP=[];G.firePatch=[];G.pull=null;G.jesterRule=null;G.jesterRuleT=0;G.ngPools=[];jesterRestoreCores();P.frost=0;P.frostT=0;G.gust=null;G.yFreeze=false;G.svA=0;P.root=0;P.mute=0;P.burn=0;P.ngT=0;P.ngMarks=null;G.ngPools=[];
 G.boss=null;G.shots=[];const d=BOSSES[G.map.id];
 const rs=G.rsB;G.rsB=0;if(!d||rs===2||(rs!==1&&!BOSS_ALWAYS&&(G.lastBoss||Math.random()>BOSS_CHANCE))){G.lastBoss=false;return}
 G.lastBoss=true;const r=G.round,fight=r>=4,bars=Math.min(15,Math.max(1,r)),total=fight?Math.round(1.5*(220+50*r)):Math.round(1.3*(260+20*r)),per=total/bars,hp=total;
 G.boss={d,fight,hp,max:hp,bars,barMax:per,dur:Math.max(5,G.timeLeft),x:W/2,y:-90,t:0,at:2.2,n:0,enr:false,dead:false,hit:0,camp:0};
 if(fight)G.timeLeft=Math.max(G.timeLeft,55);
}
function bossIntro(){banner('⚠️ BOSS: '+G.boss.d.n+(G.boss.fight?' — HẠ GỤC!':' — SỐNG SÓT!'));G.bannerT=3.5;G.flash=.5;beep(120,.6,.1,'sawtooth')}
function playerShoot(){
 const b=G.boss;if(G.mode!=='playing'||!b||b.dead||(P.shCD||0)>0)return;
 P.shCD=shotCD();anyPose([13],.3,1);hanPose([12],.3,1);const sx=P.x,sy=P.y-ph()/2;let tg=b;
 if(b.d.ai==='zombie'){let bd=1e9;for(const q of G.bullets){if(!ZOMBIE_HP[q.type]||q.dead)continue;const dd=Math.hypot(q.x-sx,q.y-sy);if(dd<bd){bd=dd;tg=q}}}   /* còn zombie -> tự nhắm zombie gần nhất */
 const a=Math.atan2(tg.y-sy,tg.x-sx);
 {let m=1,sp=1;const d=Math.abs(P.x-b.x);
  if(P.lo_dmg)m*=1.15;if(P.lo_soul)m*=1.12;
  if(P.lo_close)m*=d<220?1.45:.65;
  if(P.lo_dchan&&P.dcP){m*=1.2;P.dcP=false}
  if(P.lo_crit2&&Math.random()<.12){m*=2;popText('💥 Chí mạng x2!',P.x,P.y-ph()-30,'#f97316')}
  if(P.lo_exec&&b.hp<b.max*.25)m*=1.35;
  if(P.lo_post&&P.postDash){m*=1.4;sp=1.25;P.postDash=false;popText('🗡️ Chí mạng!',P.x,P.y-ph()-30,'#f97316')}
  const sh={x:sx,y:sy,vx:Math.cos(a)*720*sp,vy:Math.sin(a)*720*sp,dmg:Math.round((10+Math.floor(G.round/3)*2)*m)};if(P.lo_pierce)sh.pierce=1;if(P.vnDebuff>0)sh.dmg=Math.round(sh.dmg*.6);if(P.lo_bomb){sh.bomb=1;sh.dmg=Math.round(sh.dmg*1.25)}if(P.lo_sword){sh.sw=1;sh.dmg=Math.round(sh.dmg*1.15)}if(P.lo_big)sh.sz=2;if(P.lo_poi&&G.jesterRule!=='noeffect')sh.poi=1;if(P.lo_master&&(sh.sw||sh.bomb||sh.pierce))sh.dmg=Math.round(sh.dmg*1.3);shotExtra(sh);G.shots.push(sh);shotGun(sh);if(P.lo_link&&G.jesterRule!=='noeffect'&&Math.random()<.2){G.shots.push({...sh,dmg:Math.round(sh.dmg*1.5),lk:1})}}beep(700,.05,.04,'square');
}
function shotBomb(s){
 burstParts(s.x,s.y,'#f97316',16);beep(160,.1,.05,'sawtooth');
 for(const q of G.bullets){if(q.dead||q.type==='heart'||q.noHit&&!q.hp)continue;if(Math.hypot(q.x-s.x,q.y-s.y)<70+(q.r||8)){if(q.hp){q.hp-=2;if(q.hp<=0)q.dead=true}else q.dead=true}}
 const b=G.boss;if(b&&!b.dead&&Math.hypot(b.x-s.x,b.y-s.y)<90&&!b.shield)b.hp-=Math.round(s.dmg*.4);
}
function bossWin(){
 jesterRestoreCores();
 const b=G.boss;if(!b||b.dead)return;b.dead=true;sgRestore();G.sgWrap=false;G.sgCr=[];G.sz=[];G.svA=0;P.root=0;P.mute=0;P.burn=0;P.ngT=0;P.ngMarks=null;P.frost=0;G.gust=null;G.poly=null;G.cuts=[];G.dark=0;G.vflip=0;G.vtel=0;if(b.d.ai==='void')G.vdCorpse={x:b.x,y:b.y,t:1.4};if(b.d.ai==='bugking'){G.bkCorpse={x:b.x,y:b.fy||b.y,t:2.4};G.bkFire=[]}
 const r=G.round,gold=Math.round((b.fight?80+r*20:40+r*10)*(P.lo_hunter?1.5:1));
 addCoin(gold);gainHP(b.fight?5:3);P.shield=Math.max(P.shield,1);
 G.pend.slow=Math.min(G.pend.slow,.8);G.pend.invincible=Math.max(G.pend.invincible||0,3);
 G.bullets=[];G.shots=[];burstParts(b.x,b.y,b.d.c,60);beep(880,.3,.08,'triangle');
 G.boxNote='🏆 Hạ '+b.d.n+': +'+gold+' xu, +HP, giáp, đạn chậm 20%';
}
function bossTick(dt){
 ktTick(dt);
 if(G.vdCorpse){G.vdCorpse.t-=dt;if(G.vdCorpse.t<=0)G.vdCorpse=null}
 if(G.bkCorpse){G.bkCorpse.t-=dt;if(G.bkCorpse.t<=0)G.bkCorpse=null}
 const b=G.boss;P.shCD=Math.max(0,(P.shCD||0)-dt);G.dark=Math.max(0,(G.dark||0)-dt);
 if(G.poly){G.poly.t-=dt;if(G.poly.t<=0)G.poly=null}
 for(const c of G.cuts||[]){c.t-=dt;if(c.t<=0){if(!c.done){c.done=true;c.f=.25;const w=pw(),h=ph();if(b&&!b.dead&&P.x+w/2>c.x&&P.x-w/2<c.x+100&&P.y>c.y&&P.y-h<c.y+100)hurt(dmgOf(G.round));burstParts(c.x+50,c.y+50,'#fff',8)}else c.f-=dt}}
 G.cuts=(G.cuts||[]).filter(c=>!(c.done&&c.f<=0));
 for(const s of G.shots){if(s.hm&&b&&!b.dead){const a0=Math.atan2(s.vy,s.vx);let da=Math.atan2(b.y-s.y,b.x-s.x)-a0;da=Math.atan2(Math.sin(da),Math.cos(da));const a2=a0+clamp(da,-4*dt,4*dt),sp0=Math.hypot(s.vx,s.vy);s.vx=Math.cos(a2)*sp0;s.vy=Math.sin(a2)*sp0}
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(!s.dead){for(const q of G.bullets){if(ZOMBIE_HP[q.type]&&!q.dead&&Math.hypot(q.x-s.x,q.y-s.y)<(q.r||12)+8){s.dead=true;q.hp-=1;burstParts(q.x,q.y,'#84cc16',5);if(q.hp<=0){q.dead=true;burstParts(q.x,q.y,'#65a30d',16);if(q.type==='zgol')zGoliathDown(b)}break}}}
  if(s.dead){}
  else if(b&&!b.dead&&b.ts&&tsAbsorb(s))s.dead=true;
  else if(b&&!b.dead&&!((s.sw||s.pc)&&s.hb)&&Math.hypot(s.x-b.x,s.y-b.y)<(b.hr||50)+(s.sz>1?8:0)+(s.sw?10:0)){if(s.sw||s.pc)s.hb=1;else s.dead=true;s.hitB=1;if(P.lo_fund&&Math.random()<.05){coinGain(1);popText('🪙 +1',b.x,b.y-60,'#fde047')}if(P.lo_eagle&&!s.eg)P.eagleN=(P.eagleN||0)+1;if(s.poi){b.poi=4;if(P.lo_spread)b.pst=Math.min(5,(b.pst||0)+1)}if(s.bomb)shotBomb(s);if(b.d.ai==='tortoise')tortHit(b,s);else if(b.d.ai==='bugking')bkHit(b,s);else if(b.d.ai==='vanngathi')vnHit(b,s);else if(b.d.ai==='sugia')sgHit(b,s);else if(b.d.ai==='huyetky')hkHit(b,s);else if(b.d.ai==='hondon')hdHit(b,s);else if(b.d.ai==='onha')onHit(b,s);else if(b.d.ai==='hiemhoa')ohHit(b,s);else if(!b.shield)b.hp-=s.dmg;else if(s.pierce)b.hp-=s.dmg*.3*(P.lo_breaker?2:1);else if(b.ngRef){ngReflect(b)}else if(b.cs&&b.cs.armorHP!==undefined)b.cs.armorHP--;b.hit=.12;burstParts(s.x,s.y,b.d.c,6)}
  if(s.x<-20||s.x>W+20||s.y<-20||s.y>H+20){if(P.lo_eagle&&!s.hitB&&!s.eg)P.eagleN=0;if(s.bomb&&!s.dead&&s.x>0&&s.x<W)shotBomb(s);s.dead=true}}
 for(const s of G.shots)if(s.dead&&s.x>0&&s.x<W&&s.y>0&&s.y<H){foolShotBurst(s);bearShotBurst(s);mageShotBurst(s);kilShotBurst(s);astShotBurst(s);kaiShotBurst(s);admShotBurst(s);dgiShotBurst(s);csmShotBurst(s);okrShotBurst(s);wkShotBurst(s);anyShotBurst(s);hanShotBurst(s);sesShotBurst(s);empShotBurst(s);byaShotBurst(s);titShotBurst(s);senShotBurst(s);ngaoShotBurst(s);milShotBurst(s)}
 G.shots=G.shots.filter(s=>!s.dead);
 if(b&&!b.dead&&b.poi>0){b.poi-=dt;b.pz=(b.pz||0)+dt;if(b.poi<=0)b.pst=0;if(b.pz>=.5){b.pz=0;if(!b.shield)b.hp-=Math.max(3,b.max*.0025)*(1+.2*(b.pst||0));burstParts(b.x+rnd(-20,20),b.y+rnd(-20,20),'#22c55e',3)}}
 if(!b||b.dead)return false;
 b.t+=dt;b.hit=Math.max(0,b.hit-dt);
 if(b.stunT>0){b.stunT-=dt*(b.d.ai==='tanthan'&&(!b.cs||b.cs.ph===1)?5:1);return false}
 if(!b.enr&&b.hp/b.max<.4){b.enr=true;banner('🔥 BOSS NỔI GIẬN!');G.bannerT=2.5;beep(180,.3,.1,'sawtooth')}
 // Khóa góc: người chơi đứng sát mép quá 2.5 giây -> boss phóng đòn nhắm thẳng vào vị trí đó
 const edge=P.x<WL+90||P.x>WR-90;
 if(edge&&G.mode==='playing'&&!P.ghostT){b.camp+=dt;if(b.camp>=2.5){b.camp=0;const sx=P.x<W/2?WL+10:WR-10,a=Math.atan2(P.y-ph()/2-b.y,sx-b.x);for(let i=-1;i<=1;i++){const q=a+i*.12;G.bullets.push({type:'bshot',x:b.x,y:b.y,vx:Math.cos(q)*300,vy:Math.sin(q)*300,r:8})}banner('⚠️ Khóa góc!');G.bannerT=1.2}}
 else b.camp=Math.max(0,b.camp-dt*2);
 lureOn();
 if(b.d.ai==='cube'){const pc=b.hp/b.max,mx=b.fight?3:G.round>=3?2:1,np=Math.min(mx,pc<=.33?3:pc<=.66?2:1);if(np>(b.pz||1))bossPhase(b,np);cubeAI(b,dt)}else if(b.d.ai==='thunder'){thunderAI(b,dt)}else if(b.d.ai==='overload'){overloadAI(b,dt)}else if(b.d.ai==='blade'){bladeAI(b,dt)}else if(b.d.ai==='ngu'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;nguAI(b,dt)}else if(b.d.ai==='jester'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;jesterAI(b,dt)}else if(b.d.ai==='sword'){swordAI(b,dt)}else if(b.d.ai==='pharaoh'){pharaohAI(b,dt)}else if(b.d.ai==='spirit'){spiritAI(b,dt)}else if(b.d.ai==='void'){voidAI(b,dt)}else if(b.d.ai==='sins'){sinAI(b,dt)}else if(b.d.ai==='yuki'){yukiAI(b,dt)}else if(b.d.ai==='sv0'){sv0AI(b,dt)}else if(b.d.ai==='tortoise'){tortoiseAI(b,dt)}else if(b.d.ai==='sugia'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;sugiaAI(b,dt)}else if(b.d.ai==='vanngathi'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;vanngathiAI(b,dt)}else if(b.d.ai==='nguyenvuong'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;nguyenvuongAI(b,dt)}else if(b.d.ai==='huyetky'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;huyetkyAI(b,dt)}else if(b.d.ai==='onha'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;onhaAI(b,dt)}else if(b.d.ai==='hiemhoa'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;hiemhoaAI(b,dt)}else if(b.d.ai==='bugking'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;bugkingAI(b,dt)}else if(b.d.ai==='hondon'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;hondonAI(b,dt)}else if(b.d.ai==='tanthan'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;tanthanAI(b,dt)}else if(b.d.ai==='kdtt'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;kdAI(b,dt)}else if(b.d.ai==='tuthan'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;tzuAI(b,dt)}else if(b.d.ai==='pnguyet'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;pnuAI(b,dt)}else if(b.d.ai==='imu'){const dr=b.fight?0:b.max/b.dur*dt*.9;b.hp-=dr;imuAI(b,dt,dr)}else if(b.d.ai==='zombie'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;zombieAI(b,dt)}else if(b.d.ai==='cthulhu'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;cthulhuAI(b,dt)}else if(b.d.ai==='vampire'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;vampireAI(b,dt)}else if(b.d.ai==='dragon'){if(!b.fight)b.hp-=b.max/b.dur*dt*.9;dragonAI(b,dt)}else if(b.d.ai==='casino'){casinoAI(b,dt)}else{b.y=Math.min(110,b.y+160*dt);b.x=W/2+Math.sin(b.t*(.6+G.round*.02)*(b.enr?1.5:1))*300}
 lureOff();
 if(!b.fight)b.hp-=b.max/b.dur*dt*.9;
 if(b.t>2&&b.d.ai!=='sugia'&&b.d.ai!=='vanngathi'&&b.d.ai!=='nguyenvuong'&&b.d.ai!=='huyetky'&&b.d.ai!=='onha'&&b.d.ai!=='hiemhoa'&&b.d.ai!=='bugking'&&b.d.ai!=='hondon'&&b.d.ai!=='tanthan'&&b.d.ai!=='kdtt'&&b.d.ai!=='imu'&&b.d.ai!=='pnguyet'&&b.d.ai!=='tuthan'&&b.d.ai!=='tortoise'&&b.d.ai!=='ngu'&&b.d.ai!=='jester'&&b.d.ai!=='cube'&&b.d.ai!=='thunder'&&b.d.ai!=='overload'&&b.d.ai!=='blade'&&b.d.ai!=='sword'&&b.d.ai!=='pharaoh'&&b.d.ai!=='spirit'&&b.d.ai!=='void'&&b.d.ai!=='sins'&&b.d.ai!=='yuki'&&b.d.ai!=='sv0'&&b.d.ai!=='casino'&&b.d.ai!=='zombie'&&b.d.ai!=='cthulhu'&&b.d.ai!=='vampire'&&b.d.ai!=='dragon'){b.at-=dt;if(b.at<=0){
  b.at=(b.d.ai==='thunder'?Math.max(1.8,2.9-G.round*.05):Math.max(.7,2.1-G.round*.06))*(b.enr?.6:1);b.n++;
  const m=b.n%3,sp=(240+G.round*7)*(b.enr?1.2:1);
  if(m===1)spawnType(pick(b.d.pool));
  else if(m===2){const a=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);for(let i=-1;i<=(G.round>=8?1:0);i++){const q=a+i*.22;G.bullets.push({type:'bshot',x:b.x,y:b.y,vx:Math.cos(q)*sp,vy:Math.sin(q)*sp,r:8})}}
  else{const n=8+Math.floor(G.round/4),o=rnd(0,6.28);for(let i=0;i<n;i++){const q=o+i*6.283/n;G.bullets.push({type:'bshot',x:b.x,y:b.y,vx:Math.cos(q)*sp*.8,vy:Math.sin(q)*sp*.8,r:7})}}
  beep(200,.08,.05,'square')}}
 if(b.hp<=0){b.hp=0;bossWin();roundWinHook();openBonus();return true}
 return false;
}
/* ============ TRUY PHONG ĐAO KHÁCH (boss map Mặc Trúc Lâm, ai: "blade") ============
   Đao khách lãng tử, đánh công thủ toàn diện, chuyển liên tục giữa tầm xa và cận chiến.
   Chiêu: Phong Kính Trảm (đao khí cao ép cúi / thấp ép nhảy) · Truy Phong Đoạt Mệnh (tụ lực 0.65s, lướt vồ, chém chéo rồi quét 360° sát đất)
          Mặc Trúc Loạn Đao (mưa đao khí vảy cá + bão lá trúc đỏ) · Ngự Đao Trảm Trúc (nhảy lên bệ trúc, bổ chéo xuống, hất văng)
          Cuồng Phong Mặc Đao (dưới 40% máu): lướt xuyên màn hình 3 lần, mỗi lần kèm đao khí phản chấn.
   Combo: Khóa tầm xa + Vồ cận chiến · Mưa đao khí + Bạt đất. Sau đòn nặng có 0.9–1.1 giây sơ hở (khung "suy yếu"). */
function blTel(){const b=G.boss;return Math.max(.4,.7-.02*G.round)*(b&&b.enr?.85:1)}
function blAt(bl,t,fn){bl.q.push([bl.c+t,fn]);bl.q.sort((a,c)=>a[0]-c[0])}
function bladeInit(b){b.hr=50;b.bl={m:'in',c:0,q:[],endT:0,rest:1.3,face:-1,fy:-80,vy:0,fr:8,dash:null,jmp:null,dive:null,tr:[],perch:0,dcd:5,last:'',chg:0,aim:null,aimT:0,lock:false,tl:null,fade:0,was:false}}
function blStrike(b,kind,dm){
 const bl=b.bl,d=bl.face,fy=b.fy||bl.fy;let hit;
 if(kind==='mid'){const x0=b.x+(d>0?-15:-95);hit=P.x+pw()/2>x0&&P.x-pw()/2<x0+110&&P.y>fy-100&&P.y-ph()<fy-34;
  G.bullets.push({type:'bfx',k:'arc',x:b.x,y:fy-66,dir:d,age:0,life:.22,vx:0,vy:0,r:0})}
 else{hit=Math.abs(P.x-b.x)<100+pw()/2&&P.y>fy-26;
  G.bullets.push({type:'bfx',k:'ring',x:b.x,y:fy-8,age:0,life:.3,vx:0,vy:0,r:0})}
 G.shake=Math.max(G.shake,.18);beep(kind==='mid'?220:140,.12,.07,'sawtooth');
 if(hit)hurt(dm);
}
function blZone(b,kind){const bl=b.bl,fy=bl.fy,d=bl.face;
 G.bullets.push(kind==='mid'?{type:'bfx',k:'zr',x:b.x+d*40,y:fy-67,w:110,h:66,age:0,life:.18,vx:0,vy:0,r:0}:{type:'bfx',k:'zr',x:b.x,y:fy-13,w:200,h:26,age:0,life:.18,vx:0,vy:0,r:0})}
/* Phong Kính Trảm: kinds = ['H','L',...] (H: tầm cao ép cúi, L: sát đất ép nhảy), cách nhau 0.45 giây */
function blWave(b,kinds,t0){
 const bl=b.bl,tel=blTel(),r=G.round,dm=dmgOf(r),gap=.45*(b.enr?.9:1),sp=Math.min(780,540+10*r)*(b.enr?1.12:1);
 blAt(bl,t0,()=>{bl.face=P.x>=b.x?1:-1;bl.fr=3});
 kinds.forEach((k,i)=>{const tf=t0+tel+i*gap,y=k==='H'?46:12;
  blAt(bl,Math.max(t0,tf-.4),()=>G.bullets.push({type:'bfx',k:'tg',x:b.x+bl.face*30,y:bl.fy-y,dir:bl.face,age:0,life:.4,vx:0,vy:0,r:0}));
  blAt(bl,tf,()=>{bl.fr=i%2?5:4;const d=bl.face;G.bullets.push({type:'bwave',x:b.x+d*40,y:bl.fy-y,vx:d*sp,vy:0,r:0,hw:24,hh:k==='H'?15:12,dmg:dm,age:0});G.shake=Math.max(G.shake,.12);beep(260,.08,.05,'sawtooth')})});
 const e=t0+tel+(kinds.length-1)*gap;blAt(bl,e+.3,()=>{bl.fr=0});return e+.55;
}
/* Truy Phong Đoạt Mệnh: tụ lực → lướt vồ → chém chéo tầm trung (cúi / dash) → quét 360° sát đất (nhảy / dash) */
function blDash(b,t0){
 const bl=b.bl,r=G.round,dm=dmgOf(r),ct=.65*(b.enr?.85:1),sp=Math.min(1700,1150+25*r);
 blAt(bl,t0,()=>{bl.face=P.x>=b.x?1:-1;bl.fr=3;bl.chg=ct});
 blAt(bl,t0+ct,()=>{const tx=clamp(P.x+bl.face*30,60,840);bl.face=tx>=b.x?1:-1;const dur=Math.max(.12,Math.abs(tx-b.x)/sp);
  bl.fr=2;bl.chg=0;bl.dash={x:tx,sp,hit:false,dm};beep(150,.18,.06,'sawtooth');
  blAt(bl,dur+.03,()=>{bl.dash=null;bl.face=P.x>=b.x?1:-1;bl.fr=3});
  const s1=dur+.25,s2=s1+.5;
  blAt(bl,s1-.18,()=>blZone(b,'mid'));
  blAt(bl,s1,()=>{bl.fr=4;blStrike(b,'mid',dm)});
  blAt(bl,s2-.18,()=>blZone(b,'sweep'));
  blAt(bl,s2,()=>{bl.fr=6;blStrike(b,'sweep',dm)});
  blAt(bl,s2+.4,()=>{bl.fr=0})});
 return t0+ct+1.95;
}
/* Mặc Trúc Loạn Đao: mưa đao khí vảy cá + vùng bão lá trúc đỏ gây sát thương liên tục */
function blRain(b,t0){
 const bl=b.bl,r=G.round,dm=dmgOf(r),tel=blTel()+.1,n=Math.min(11,7+(r/3|0)),fd=Math.max(1,Math.ceil(dm*.6));
 blAt(bl,t0,()=>{bl.face=P.x>=b.x?1:-1;bl.fr=7;bl.chg=tel;
  const zx=clamp(P.x+rnd(-80,80),130,770);
  G.bullets.push({type:'bleaf',x:zx,y:0,vx:0,vy:0,r:0,w:260,age:0,tel:tel+.2,life:4.2,cd:0,dmg:Math.max(1,fd)});
  if(b.enr)G.bullets.push({type:'bleaf',x:zx>450?zx-320:zx+320,y:0,vx:0,vy:0,r:0,w:200,age:0,tel:tel+.2,life:4.2,cd:.3,dmg:Math.max(1,fd)})});
 for(let i=0;i<n;i++)blAt(bl,t0+tel+i*.07,()=>{const d=bl.face;
  G.bullets.push({type:'bfish',x:b.x+d*30,y:bl.fy-100,vx:d*rnd(60,470)+rnd(-90,90),vy:-rnd(520,720),r:9,dmg:fd});if(i===0){G.shake=Math.max(G.shake,.2);beep(200,.2,.06,'sawtooth')}});
 blAt(bl,t0+tel+.9,()=>{bl.fr=0});return t0+tel+1.0;
}
/* Ngự Đao Trảm Trúc: nhảy lên bệ trúc gần nhất, ngắm, rồi bổ chéo xuống chỗ người chơi, bụi mực hất văng */
function blDive(b,t0){
 const bl=b.bl,pl=G.map.plat;if(!pl.length)return t0;
 const r=G.round,dm=dmgOf(r),tel=Math.max(.45,.65-.02*r)*(b.enr?.85:1);
 const pp=pl.reduce((a,c)=>Math.abs(c[0]+c[2]/2-b.x)<Math.abs(a[0]+a[2]/2-b.x)?c:a),px=pp[0]+pp[2]/2,py=pp[1];
 blAt(bl,t0,()=>{bl.face=px>=b.x?1:-1;bl.fr=2;bl.jmp={t:0,dur:.45,x0:b.x,y0:bl.fy,x1:px,y1:py}});
 blAt(bl,t0+.45,()=>{bl.jmp=null;b.x=px;bl.fy=py;bl.fr=3;bl.aim=P.x;bl.aimT=tel;bl.lock=false;bl.chg=tel});
 blAt(bl,t0+.45+tel-.2,()=>{bl.lock=true});
 blAt(bl,t0+.45+tel,()=>{const tx=clamp(bl.aim,60,840),dist=Math.hypot(tx-b.x,FLOOR-bl.fy),dur=Math.max(.18,dist/1500);
  bl.aimT=0;bl.chg=0;bl.face=tx>=b.x?1:-1;bl.fr=8;bl.dive={x0:b.x,y0:bl.fy,x1:tx,y1:FLOOR,t:0,dur,hit:false,dm};beep(120,.2,.07,'sawtooth');
  blAt(bl,dur+.01,()=>blLand(b,dm));
  blAt(bl,dur+1.0,()=>{bl.fr=0})});
 return t0+.45+tel+1.6;
}
function blLand(b,dm){
 const bl=b.bl,r=G.round;bl.dive=null;bl.fy=FLOOR;bl.fr=11;
 G.shake=Math.max(G.shake,.55);burstParts(b.x,FLOOR,'#292524',26);beep(70,.3,.1,'sawtooth');
 G.bullets.push({type:'bfx',k:'ring',x:b.x,y:FLOOR-8,age:0,life:.35,vx:0,vy:0,r:0});
 if(Math.abs(P.x-b.x)<80+pw()/2&&P.y>FLOOR-70){const h=G.hp;hurt(dm);if(G.hp<h){P.vy=-400;P.gnd=false;P.x=clamp(P.x+(P.x>=b.x?1:-1)*70,WL+pw()/2,WR-pw()/2)}}
 const sp=380+8*r,fd=Math.max(1,Math.ceil(dm*.6));
 for(const d of[-1,1])G.bullets.push({type:'bdust',x:b.x+d*30,y:FLOOR-12,vx:d*sp,vy:0,r:0,age:0,dmg:fd});
}
/* Cuồng Phong Mặc Đao (nổi giận): 3 lần lướt xuyên màn hình, mỗi lần kèm đao khí phản chấn */
function blRush(b,t0){
 const bl=b.bl,r=G.round,dm=dmgOf(r),sp=Math.min(1800,1350+25*r),wsp=Math.min(800,580+10*r)*1.1;let t=t0;
 const from0=P.x<450?830:70;
 for(let i=0;i<3;i++){
  const from=i===0?from0:(i%2?(from0===830?70:830):from0),to=from===830?70:830,dir=to>from?1:-1,tel=i===0?.6:.42,dur=Math.abs(to-from)/sp;
  blAt(bl,t,()=>{if(i===0){bl.fade=.25;b.x=from;burstParts(from,FLOOR-30,'#111',14)}bl.face=dir;bl.fr=3;bl.chg=tel;
   G.bullets.push({type:'bfx',k:'rl',x:from,x0:from,x1:to,y:bl.fy-6,age:0,life:tel,vx:0,vy:0,r:0})});
  blAt(bl,t+tel,()=>{bl.fr=2;bl.chg=0;bl.dash={x:to,sp,hit:false,dm};beep(130,.25,.07,'sawtooth')});
  blAt(bl,t+tel+dur+.02,()=>{bl.dash=null;bl.fr=4;const kinds=i===2?['H','L']:[i%2?'L':'H'];
   kinds.forEach((k,j)=>blAt(bl,j*.3,()=>{G.bullets.push({type:'bwave',x:to,y:bl.fy-(k==='H'?46:12),vx:-dir*wsp,vy:0,r:0,hw:24,hh:k==='H'?15:12,dmg:dm,age:0});G.shake=Math.max(G.shake,.15);beep(240,.1,.05,'sawtooth')}))});
  t+=tel+dur+.02+(i===2?.7:.3);
 }
 blAt(bl,t,()=>{bl.fr=11});blAt(bl,t+1.0,()=>{bl.fr=0});
 return t+1.0;
}
function blChoose(b){
 const bl=b.bl,r=G.round,pl=G.map.plat.length>0,E=!!b.enr,W=[];
 const add=(n,w)=>{if(w>0&&n!==bl.last)W.push([n,w])};
 add('wave',r<2?4:2);add('waveHL',r>=2?3:0);add('wave3',r>=5||E?2:0);add('dash',3);
 add('c1',r>=2?3:0);add('rain',r>=3?3:r>=2?1:0);add('c2',pl&&r>=4?3:0);add('rush',E&&r>=3?3:0);add('c3',r>=4?3:0);
 let tot=0;W.forEach(x=>tot+=x[1]);let k=Math.random()*tot,n=W[0][0];for(const x of W){k-=x[1];if(k<=0){n=x[0];break}}
 bl.last=n;let end=0;
 if(n==='wave'){end=blWave(b,[Math.random()<.5?'H':'L'],0)}
 else if(n==='waveHL'){end=blWave(b,Math.random()<.5?['H','L']:['L','H'],0)}
 else if(n==='wave3'){end=blWave(b,['H','L','H'],0)}
 else if(n==='dash'){end=blDash(b,0)}
 else if(n==='c1'){const e1=blWave(b,['H'],0);end=Math.max(e1,blDash(b,Math.max(.45,blTel()-.2)))}
 else if(n==='rain'){end=blRain(b,0)}
 else if(n==='c2'){const e1=blRain(b,0);end=blDive(b,Math.max(.9,blTel()+.35))}
 else if(n==='rush'){end=blRush(b,0)}
 else if(n==='c3'){const e1=blWave(b,['L'],0);end=Math.max(e1,blRush(b,Math.max(.5,blTel()-.2)))}
 bl.endT=bl.c+end;
}
function bladeAI(b,dt){
 if(G.timeStop>0)return;
 if(!b.bl)bladeInit(b);const bl=b.bl,r=G.round;b.vis=1;
 if(bl.m==='in'){bl.vy+=2200*dt;bl.fy+=bl.vy*dt;if(bl.fy>=FLOOR){bl.fy=FLOOR;bl.m='go';bl.fr=11;G.shake=.5;burstParts(b.x,FLOOR,'#292524',22);beep(80,.3,.09,'sawtooth')}b.y=bl.fy-70;return}
 bl.c+=dt;bl.fade=Math.max(0,bl.fade-dt);bl.dcd-=dt;
 while(bl.q.length&&bl.q[0][0]<=bl.c)bl.q.shift()[1]();
 if(bl.aimT>0){bl.aimT-=dt;if(!bl.lock)bl.aim=clamp(bl.aim+clamp(P.x-bl.aim,-520*dt,520*dt),60,840)}
 if(bl.dash){const d=bl.dash,dx=d.x-b.x,st=d.sp*dt;if(Math.abs(dx)<=st)b.x=d.x;else b.x+=Math.sign(dx)*st;
  bl.tr.push({x:b.x,fy:bl.fy,f:bl.face,t:.22});
  if(!d.hit&&Math.abs(P.x-b.x)<30+pw()/2&&P.y>bl.fy-72&&G.mode==='playing'){d.hit=true;hurt(d.dm)}}
 bl.tr.forEach(q=>q.t-=dt);bl.tr=bl.tr.filter(q=>q.t>0);
 if(bl.jmp){const j=bl.jmp;j.t+=dt;const u=Math.min(1,j.t/j.dur);b.x=j.x0+(j.x1-j.x0)*u;bl.fy=j.y0+(j.y1-j.y0)*u-Math.sin(u*Math.PI)*110}
 if(bl.dive){const v=bl.dive;v.t+=dt;const u=Math.min(1,v.t/v.dur);b.x=v.x0+(v.x1-v.x0)*u;bl.fy=v.y0+(v.y1-v.y0)*u;
  bl.tr.push({x:b.x,fy:bl.fy,f:bl.face,t:.2});
  if(!v.hit&&Math.hypot(P.x-b.x,P.y-ph()/2-(bl.fy-60))<48&&G.mode==='playing'){v.hit=true;hurt(v.dm)}}
 const busy=bl.q.length>0||bl.dash||bl.jmp||bl.dive||bl.c<bl.endT;
 if(bl.was&&!busy)bl.rest=Math.max(.5,1.25-.04*r)*(b.enr?.7:1);
 bl.was=busy;
 if(P.gnd&&P.y<FLOOR-20&&G.mode==='playing')bl.perch+=dt;else bl.perch=Math.max(0,bl.perch-dt*2);
 if(!busy){
  bl.face=P.x>=b.x?1:-1;bl.chg=0;
  const dx=P.x-b.x,ad=Math.abs(dx),mv=(110+3*r)*(b.enr?1.3:1);
  let v=0;if(ad>340)v=bl.face;else if(ad<190)v=-bl.face;
  if((b.x<110&&v<0)||(b.x>790&&v>0))v=-v*0+(b.x<450?1:-1);
  b.x=clamp(b.x+v*mv*dt,60,840);bl.fy=FLOOR;
  bl.fr=Math.floor(G.t*2.5)%2?(b.enr?9:1):0;
  bl.rest-=dt;
  if(bl.rest<=0){
   if(bl.perch>1.8&&bl.dcd<=0&&G.map.plat.length){bl.dcd=8;bl.perch=0;bl.last='dive';bl.endT=bl.c+blDive(b,0)}
   else blChoose(b);
  }
 }
 b.y=bl.fy-70;
}
function drawBlade(b){
 const bl=b.bl,at=b.d.atlas;if(!bl)return;
 const D=150,k=D/192;
 const sprite=(x,fy,f,face,a)=>{if(!(at&&at.complete&&at.naturalWidth))return;ctx.save();ctx.translate(x,fy+4*k);ctx.scale(face,1);ctx.globalAlpha=a;ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-D,D,D);ctx.restore()};
 /* dấu hiệu ngắm Ngự Đao */
 if(bl.aimT>0&&bl.aim!==null){ctx.save();ctx.globalAlpha=.4+.3*Math.sin(G.t*30);ctx.strokeStyle='#ef4444';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(b.x,bl.fy-70);ctx.lineTo(bl.aim,FLOOR);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(bl.aim,FLOOR-2,34,7,0,0,7);ctx.stroke();ctx.restore()}
 /* bóng mực khi lướt */
 for(const q of bl.tr)sprite(q.x,q.fy,2,q.f,Math.max(0,q.t)*1.1);
 /* tụ lực: cát bụi thủy mặc xoáy dưới chân + mắt lóe đỏ */
 if(bl.chg>0){ctx.save();for(let i=0;i<9;i++){const a=G.t*7+i*.7,rr=22+(i%3)*14;ctx.globalAlpha=.7;ctx.fillStyle=i%3?'#111':'#b91c1c';ctx.beginPath();ctx.ellipse(b.x+Math.cos(a)*rr,bl.fy-4+Math.sin(a)*5,5,2,0,0,7);ctx.fill()}
  ctx.globalAlpha=.4+.5*Math.abs(Math.sin(G.t*18));ctx.shadowColor='#ef4444';ctx.shadowBlur=18;ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(b.x+bl.face*6,bl.fy-100,5,0,7);ctx.fill();ctx.restore()}
 ctx.save();
 if(b.enr){ctx.shadowColor='#ef4444';ctx.shadowBlur=26}
 if(b.hit>0)ctx.filter='brightness(2.2)';
 sprite(b.x,bl.fy,bl.fr,bl.face,bl.fade>0?1-bl.fade/.25:1);
 ctx.restore();
}
/* ============ BỒNG LAI KIẾM TIÊN (boss map Bồng Lai Tiên Đảo, ai: "sword") ============
   Kiếm tiên áo trắng lơ lửng, bắn mưa kiếm khí tốc độ cao. Nhịp: bão kiếm -> ngừng ~0.5s ngưng tụ kiếm khí (tụ khí sáng tím/vàng quanh người) -> bão kế.
   Chiêu: Vạn Kiếm Quy Tông (kiếm lơ lửng trên cao, vạch đỏ cảnh báo, rồi rơi từng đợt; chừa 2 làn an toàn)
          Phi Kiếm Liên Hoàn (loạt quạt xen loạt song song nhắm người chơi) · Kiếm Trận Xoay Quét (vòng kiếm xoay mở rộng có khe hở + quét ngang sát đất, nhảy/Lướt xuyên)
          Ngự Kiếm Tiêu Dao (lướt ngang qua sân, rải kiếm xuống dọc đường, cuối đường bắn quạt) · Khai Thiên Nhất Kiếm (tụ lực, cột đỏ khóa vị trí 1.05s, giáng đại kiếm -> sóng đất 2 phía; sau đó kiệt sức ~1.6s).
   Combo: Tiêu Dao -> Khai Thiên · Liên Hoàn <-> Tiêu Dao · Vạn Kiếm/Xoay Quét -> Liên Hoàn/Tiêu Dao. Dưới 40% máu: luôn đánh combo, nhanh hơn, Khai Thiên giáng 2 nhát liên tiếp. */
function swAt(sw,t,fn){sw.q.push([sw.c+t,fn]);sw.q.sort((a,c)=>a[0]-c[0])}
function swTel(b){return Math.max(.52,.78-.02*G.round)*(b.enr?.88:1)}
function swSm(b){return(1+.02*Math.min(G.round,10))*(b.enr?1.06:1)*.9}
function swInit(b){b.hr=50;b.sw={m:'in',t:0,c:0,q:[],endT:0,rest:1.2,fr:3,tx:450,ty:150,wT:0,face:1,last:'',cd:6,was:false,gl:null,big:null,crack:null,fx:null,tr:[],chg:0}}
function swBlade(x,y,vx,vy,o){G.bullets.push(Object.assign({type:'swb',x,y,vx,vy,r:9,age:0,hold:0,dmg:dmgOf(G.round),col:'#c4b5fd'},o||{}))}
function swMark(o){G.bullets.push(Object.assign({type:'swm',vx:0,vy:0,r:0,age:0,life:.8,k:'lane',len:300,w:90},o))}
function swFan(b,n,spread,sp,col,dm){const a=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);for(let i=0;i<n;i++){const q=a+(n>1?(i-(n-1)/2)*(spread/(n-1)):0);swBlade(b.x,b.y+30,Math.cos(q)*sp,Math.sin(q)*sp,{col,dmg:dm})}}
/* Vạn Kiếm Quy Tông */
function swKv(b,t0){
 const sw=b.sw,r=G.round,E=b.enr,tel=swTel(b)+.2,sm=swSm(b),waves=(r>=5||E)?3:2,step=tel+.6;
 swAt(sw,t0,()=>{sw.tx=450;sw.ty=115;sw.fr=13;sw.chg=.6;beep(500,.2,.06,'sine')});
 for(let w=0;w<waves;w++)swAt(sw,t0+.55+w*step,()=>{
  sw.fr=w%2?10:9;const N=14,xs=[];for(let i=0;i<N;i++)xs.push(36+i*58.5);
  let s0=0,bd=1e9;xs.forEach((x,i)=>{const d=Math.abs(x-(P.x+rnd(-160,160)));if(d<bd){bd=d;s0=i}});s0=clamp(s0,0,N-2);
  const safe=r<3?[s0-1,s0,s0+1]:[s0,s0+1];
  xs.forEach((x,i)=>{if(safe.includes(i))return;const h=tel+rnd(0,.18);
   swBlade(x,80+rnd(-8,14),0,0,{r:9,hold:h,ang:1.5708,rvx:rnd(-20,20),rvy:640*sm,col:i%2?'#c4b5fd':'#fde68a'});
   swMark({x,y:98,life:h,k:'lane',len:FLOOR-98})});
  beep(880,.08,.05,'triangle')});
 return t0+.55+waves*step+.35;
}
/* Phi Kiếm Liên Hoàn */
function swFl(b,t0){
 const sw=b.sw,r=G.round,E=b.enr,tel=swTel(b),sm=swSm(b),nB=3+(r>=5?1:0)+(E?1:0),gap=.56*(E?.9:1),dm=dmgOf(r);
 swAt(sw,t0,()=>{sw.tx=clamp(P.x+rnd(-260,260),120,780);sw.ty=rnd(120,170);sw.fr=6;sw.chg=tel});
 for(let i=0;i<nB;i++)swAt(sw,t0+tel+i*gap,()=>{
  sw.fr=7+(i%2);sw.chg=0;beep(1000,.05,.05,'triangle');
  const a=Math.atan2(P.y-ph()/2-b.y,P.x-(b.x)+0);
  if(i%2===0)swFan(b,5+Math.min(3,r/3|0),.95,440*sm,'#a5b4fc',dm);
  else{const sp=520*sm,px=-Math.sin(a),py=Math.cos(a);for(let k=-2;k<=2;k++)swBlade(b.x+px*k*36,b.y+30+py*k*36,Math.cos(a)*sp,Math.sin(a)*sp,{col:'#fcd34d',dmg:dm,r:8})}
 });
 return t0+tel+nB*gap+.25;
}
/* Kiếm Trận Xoay Quét */
function swRing(b,w,vr,ph0,col){
 const n=24+Math.min(8,G.round/2|0),arc=1.05,dm=dmgOf(G.round),sm=swSm(b),cx=b.x,cy=b.y+20;
 for(let i=0;i<n;i++)G.bullets.push({type:'swr',x:cx,y:cy,cx,cy,a:ph0+arc+i*(6.2832-arc)/(n-1),w,rad:50,vr:vr*sm,r:8,age:0,life:2.9,dmg:dm,col,vx:0,vy:0});
}
function swKr(b,t0){
 const sw=b.sw,r=G.round,E=b.enr,tel=swTel(b),dm=dmgOf(r),sm=swSm(b);
 swAt(sw,t0,()=>{sw.tx=450;sw.ty=165;sw.fr=9;sw.chg=tel+.2;beep(400,.3,.06,'sine')});
 swAt(sw,t0+tel,()=>{sw.fr=10;sw.chg=0;swRing(b,1.25,175,rnd(0,6.28),'#fbbf24');beep(300,.15,.07,'sawtooth')});
 let t=t0+tel+.75;
 if(r>=3||E)swAt(sw,t,()=>{sw.fr=11;swRing(b,-1.6,185,rnd(0,6.28),'#93c5fd');beep(340,.15,.07,'sawtooth')});
 if(E&&r>=5)swAt(sw,t+.75,()=>{sw.fr=9;swRing(b,1.9,195,rnd(0,6.28),'#f87171')});
 const ts=t+(E&&r>=5?1.3:.95);
 swAt(sw,ts,()=>{const side=Math.random()<.5?1:-1,y=FLOOR-14,x0=side>0?-20:W+20;
  swMark({x:side>0?0:W,y,k:'row',len:side*W,life:tel*.8});
  swAt(sw,tel*.8,()=>{sw.fr=7;beep(220,.2,.07,'sawtooth');for(let k=0;k<5;k++)swBlade(x0-side*k*18,y-(k%2?6:0),side*400*sm,0,{r:11,col:'#fca5a5',dmg:dm,ang:side>0?0:Math.PI})})});
 return ts+tel*.8+1.8;
}
/* Ngự Kiếm Tiêu Dao */
function swKg(b,t0){
 const sw=b.sw,r=G.round,E=b.enr,tel=swTel(b)*.8,dm=dmgOf(r),sm=swSm(b),passes=E?2:1;
 for(let p=0;p<passes;p++){const tp=t0+p*(tel+1.2);
  swAt(sw,tp,()=>{const dir=b.x<450?1:-1;sw.dir=dir;sw.tx=b.x;sw.ty=320;sw.fr=14;sw.chg=tel;beep(700,.2,.05,'triangle')});
  swAt(sw,tp+tel,()=>{const dir=sw.dir,tx=dir>0?830:70,sp=(1050+30*r)*(E?1.1:1);sw.chg=0;sw.face=dir;
   sw.gl={x:tx,sp,trail:0,hit:false,dm,sm,done:()=>{sw.fr=6;swFan(b,7,.85,470*sm,'#a5b4fc',dm);beep(900,.1,.06,'triangle')}};beep(180,.25,.08,'sawtooth')});
 }
 return t0+(passes-1)*(tel+1.2)+tel+1.4;
}
/* Khai Thiên Nhất Kiếm */
function swKk(b,t0){
 const sw=b.sw,r=G.round,E=b.enr,cond=1.75*(E?.85:1),lock=cond-1.05,dm=dmgOf(r)+1,n=E?2:1,per=cond+.55;
 for(let k=0;k<n;k++){const tk=t0+k*per;
  swAt(sw,tk,()=>{sw.tx=450;sw.ty=100;sw.fr=13;sw.chg=cond;sw.big={x:b.x,y:b.y-125,s:.1,m:'form',X:null,vy:0};beep(220,.5,.08,'sine')});
  swAt(sw,tk+(k?lock*.5:lock),()=>{const X=clamp(P.x+P.vx*.12,90,810);sw.big.X=X;swMark({x:X,y:0,k:'col',w:150,len:FLOOR,life:cond-(k?lock*.5:lock)});sw.fr=11;beep(140,.3,.1,'sawtooth');banner('⚠️ KHAI THIÊN NHẤT KIẾM!');G.bannerT=1});
  swAt(sw,tk+cond,()=>{sw.big.m='drop';sw.big.x=sw.big.X;sw.big.y=-130;sw.big.vy=900;sw.chg=0;sw.fr=7;sw.drop={dm,X:sw.big.X}});
 }
 const te=t0+(n-1)*per+cond;
 swAt(sw,te+.3,()=>{sw.fr=17;sw.ty=215;sw.tx=sw.drop?sw.drop.X:450});
 swAt(sw,te+.55,()=>{sw.fr=18;sw.stun=true});
 swAt(sw,te+1.3,()=>{sw.fr=19});
 swAt(sw,te+2.0,()=>{sw.fr=0;sw.stun=false;sw.ty=150});
 sw.cd=E?11:15;
 return te+2.1;
}
function swImpact(b,X,dm){
 const sw=b.sw;G.shake=Math.max(G.shake,.9);G.flash=.3;beep(70,.5,.14,'sawtooth');burstParts(X,FLOOR,'#fbbf24',34);burstParts(X,FLOOR,'#a78bfa',26);
 sw.fx={x:X,t:.55};sw.crack={x:X,t:1.1,j:Array.from({length:14},()=>rnd(-9,9))};sw.big=null;
 if(G.mode==='playing'&&Math.abs(P.x-X)<75+pw()/2)hurt(dm);
 const sm=swSm(b);
 for(const d of[-1,1])swBlade(X+d*40,FLOOR-14,d*(400+20*Math.min(G.round,8))*sm,0,{r:12,col:'#fcd34d',dmg:Math.max(1,dm-1),ang:d>0?0:Math.PI});
 for(let i=0;i<(b.enr?7:5);i++)swBlade(X+rnd(-40,40),FLOOR-30,rnd(-210,210),-rnd(430,620),{r:8,g:900,col:'#fde68a',dmg:Math.max(1,dm-1),ang:-1.5708});
}
function swChoose(b){
 const sw=b.sw,r=G.round,E=b.enr,SK=['kv','fl','kr','kg'],B={kv:swKv,fl:swFl,kr:swKr,kg:swKg,kk:swKk};
 const bad=(a,c)=>(a==='kv'&&c==='kr')||(a==='kr'&&c==='kv');
 let seq;const kkOk=sw.cd<=0&&r>=2&&sw.last!=='kk';
 if(kkOk&&Math.random()<(E?.42:.3))seq=Math.random()<.5?['kg','kk']:['kk'];
 else{const a=pick(SK.filter(s=>s!==sw.last));seq=[a];
  if(r>=3&&(E||Math.random()<.38)){const c=pick(SK.filter(s=>s!==a&&!bad(a,s)));seq.push(c);
   if(E&&r>=6&&Math.random()<.3)seq.push(pick(SK.filter(s=>s!==c&&!bad(c,s)&&s!==a)))}}
 let t=0,end=0;
 seq.forEach((s,i)=>{const e=B[s](b,t);end=Math.max(end,e);const nx=seq[i+1];t=(s==='kk'||nx==='kk')?e:t+(e-t)*(E?.68:.8)});
 sw.last=seq[seq.length-1];sw.endT=sw.c+end;
}
function swordAI(b,dt){
 if(G.timeStop>0)return;
 if(!b.sw)swInit(b);const sw=b.sw,r=G.round;b.vis=1;
 if(sw.m==='in'){sw.t+=dt;const u=Math.min(1,sw.t/1.2);b.x=450;b.y=-90+240*(1-Math.pow(1-u,3));sw.fr=3;
  if(u>=1){sw.m='go';G.shake=.3;burstParts(450,b.y+60,'#e0f2fe',20);beep(520,.2,.07,'triangle')}return}
 sw.c+=dt;sw.cd-=dt;
 while(sw.q.length&&sw.q[0][0]<=sw.c)sw.q.shift()[1]();
 sw.fx&&(sw.fx.t-=dt,sw.fx.t<=0&&(sw.fx=null));sw.crack&&(sw.crack.t-=dt,sw.crack.t<=0&&(sw.crack=null));
 const g=sw.big;
 if(g){if(g.m==='form'){g.s=Math.min(1,g.s+dt/1.5);const tx=g.X!==null?g.X:b.x;g.x+=(tx-g.x)*Math.min(1,9*dt);g.y=b.y-125-(g.X!==null?10:0)}
  else{g.vy=Math.min(2800,g.vy+6500*dt);g.y+=g.vy*dt;if(g.y+150>=FLOOR&&sw.drop){const d=sw.drop;sw.drop=null;swImpact(b,d.X,d.dm)}}}
 if(sw.gl){const q=sw.gl,dx=q.x-b.x,st=q.sp*dt;sw.fr=14;
  if(Math.abs(dx)<=st){b.x=q.x;sw.gl=null;q.done()}else b.x+=Math.sign(dx)*st;
  b.y+=(sw.ty-b.y)*Math.min(1,12*dt);
  sw.tr.push({x:b.x,y:b.y,f:sw.face,t:.25});
  q.trail-=dt;if(sw.gl&&q.trail<=0){q.trail=.085;swBlade(b.x+rnd(-8,8),b.y+40,rnd(-25,25),0,{r:8,hold:.12,ang:1.5708,rvx:rnd(-25,25),rvy:(300+rnd(0,70))*q.sm,dmg:q.dm,col:'#c4b5fd'})}
  if(sw.gl&&!q.hit&&G.mode==='playing'&&Math.hypot(P.x-b.x,P.y-ph()/2-b.y)<46){q.hit=true;hurt(q.dm)}}
 sw.tr.forEach(q=>q.t-=dt);sw.tr=sw.tr.filter(q=>q.t>0);
 const busy=sw.q.length>0||sw.gl||sw.drop||sw.c<sw.endT;
 if(sw.was&&!busy){sw.rest=Math.max(.8,1.45-.04*r)*(b.enr?.8:1);sw.ty=rnd(120,185);sw.tx=clamp(b.x+rnd(-180,180),130,770)}
 sw.was=busy;
 if(!busy){sw.chg=0;sw.face=P.x>=b.x?1:-1;sw.rest-=dt;
  sw.fr=sw.rest>.45?[0,1,2][Math.floor(G.t*4)%3]:(Math.floor(G.t*8)%2?12:13);sw.cond=sw.rest<=.45;
  if(sw.rest<=0)swChoose(b)}
 else sw.cond=false;
 if(!sw.gl){b.x+=clamp(sw.tx-b.x,-330*dt,330*dt);b.y+=(sw.ty-b.y)*Math.min(1,4*dt);if(busy&&!sw.stun&&!sw.big)sw.face=P.x>=b.x?1:-1}
}
function drawSword(b){
 const sw=b.sw,at=b.d.atlas;if(!sw)return;
 const k=150/192;
 const sprite=(x,y,f,face,a,D)=>{if(!(at&&at.complete&&at.naturalWidth))return;D=D||150;ctx.save();ctx.translate(x,y+4*D/192);ctx.scale(face,1);ctx.globalAlpha=a;ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-D,D,D);ctx.restore()};
 /* vết nứt đất */
 if(sw.crack){const c=sw.crack,u=Math.min(1,(1.1-c.t)/.25),al=Math.min(1,c.t/.5);ctx.save();ctx.globalAlpha=al;
  for(const d of[-1,1]){ctx.strokeStyle='#fbbf24';ctx.lineWidth=4;ctx.shadowColor='#a855f7';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(c.x,FLOOR);
   for(let i=0;i<14;i++)ctx.lineTo(c.x+d*(i+1)*34*u,FLOOR+c.j[i]*.6+((i%2)?3:-1));ctx.stroke()}
  ctx.fillStyle='rgba(20,5,40,.7)';ctx.beginPath();ctx.moveTo(c.x-14,FLOOR);ctx.lineTo(c.x,FLOOR+40);ctx.lineTo(c.x+14,FLOOR);ctx.fill();ctx.restore()}
 if(sw.fx){const D=250,a=Math.min(1,sw.fx.t/.35);if(at&&at.complete&&at.naturalWidth){ctx.save();ctx.globalAlpha=a;ctx.drawImage(at,4*192,2*192,192,192,sw.fx.x-D/2,FLOOR+10-D*.92,D,D);ctx.restore()}}
 for(const q of sw.tr)sprite(q.x,q.y+70,14,q.f,Math.max(0,q.t)*1.4);
 /* tụ khí: tia sáng tím/vàng xoáy vào người */
 if(sw.cond||sw.chg>0){ctx.save();const n=10;for(let i=0;i<n;i++){const ph=(G.t*1.6+i/n)%1,a=i*2.4+G.t*3,rr=70*(1-ph)+8;ctx.globalAlpha=.8*ph;ctx.fillStyle=i%2?'#c4b5fd':'#fde047';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(b.x+Math.cos(a)*rr,b.y+20+Math.sin(a)*rr*.7,3,0,7);ctx.fill()}ctx.restore()}
 ctx.save();
 if(b.enr){ctx.shadowColor='#ef4444';ctx.shadowBlur=24}else{ctx.shadowColor='rgba(165,180,252,.6)';ctx.shadowBlur=14}
 if(b.hit>0)ctx.filter='brightness(2.2)';
 sprite(b.x,b.y+70+(sw.stun||sw.gl?0:Math.sin(G.t*2.6)*5),sw.fr,sw.face,1);
 ctx.restore();
 /* đại kiếm */
 const g=sw.big;if(g){const L=300*g.s,w=18*g.s+4;ctx.save();ctx.translate(g.x,g.y);ctx.globalAlpha=.55+.45*g.s;ctx.shadowColor='#a855f7';ctx.shadowBlur=26;
  const gr=ctx.createLinearGradient(-w,0,w,0);gr.addColorStop(0,'#6d28d9');gr.addColorStop(.5,'#f5f3ff');gr.addColorStop(1,'#7c3aed');ctx.fillStyle=gr;
  ctx.beginPath();ctx.moveTo(-w,-L/2+L*.12);ctx.lineTo(w,-L/2+L*.12);ctx.lineTo(w*.85,L/2-L*.14);ctx.lineTo(0,L/2);ctx.lineTo(-w*.85,L/2-L*.14);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#fbbf24';ctx.lineWidth=2.5;ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#fbbf24';ctx.fillRect(-w*1.8,-L/2+L*.1,w*3.6,L*.04);ctx.fillStyle='#b91c1c';ctx.fillRect(-w*.35,-L/2-L*.1,w*.7,L*.2);ctx.restore()}
}
/* ============ PHARAOH CỔ ĐẠI (boss map Sa Mạc Bí Ẩn, ai: "pharaoh") ============
   Nội tại Nghi Thức Đăng Thần: mỗi 20s cộng dồn 1 tầng -> sát thương +~0.5 mức/tầng (tối đa +4), đạn nhanh thêm 3%/tầng.
   Bão Cát Phán Quyết: vòng đạn 360° (2 lớp; pha 2: 3 lớp) tỏa ra ~1s, rồi bị hút ngược về tâm như cơn lốc, gộp thành quả cầu lớn, có vạch ngắm rồi bắn thẳng vào người chơi.
   Trói Buộc Linh Hồn: các đợt sóng âm chạy dọc sàn từ điểm có vòng cảnh báo; trúng -> Trói chân 1.4s (không đi/lướt) + Câm lặng 3.5s (không dùng kỹ năng); nhảy qua sóng để né.
   Nghi Thức Tế Thần Mặt Trời: ~8s mọi đạn/sóng của boss kèm Thiêu đốt (3 nhịp, mỗi giây). Hồi chiêu 22s (pha 2: 15s).
   Nghi Thức Trùng Sinh: lần đầu cạn máu (khi có thể bắn boss) -> gục, hồi sinh với 50% máu, pha 2 nhanh hơn, hồi chiêu giảm.
   Nhịp: bão đạn -> nghỉ ngắn. Combo: Phóng Trượng/Bão Cát/Trói Buộc nối đuôi; sau Bão Cát có ~1s sơ hở (khung "suy yếu"). */
function prAt(pr,t,fn){pr.q.push([pr.c+t,fn]);pr.q.sort((a,c)=>a[0]-c[0])}
function prDm(b){return dmgOf(G.round)+Math.min(4,Math.round(b.pr.ra*.5))}
function prSm(b){return(1+.02*Math.min(G.round,10)+.03*b.pr.ra)*(b.pr.p2?1.08:1)}
function prTel(b){return Math.max(.45,.7-.02*G.round)*(b.pr.p2?.88:1)}
function prInit(b){b.hr=50;b.pr={m:'in',t:0,c:0,q:[],endT:0,rest:1.3,fr:2,tx:450,ty:150,face:1,last:'',ra:0,rt:0,sun:0,sunCD:14,p2:false,revived:false,was:false,chg:0,k:0,rb:0}}
function prHurt(dm,burn,bind){
 const h=G.hp;hurt(dm);if(G.hp>=h)return;
 if(burn){P.burn=3;P.bt=0;P.burnD=3+(G.round>>2);popText('🔥 Thiêu đốt',P.x,P.y-ph()-14,'#fb923c')}
 if(bind){P.root=1.4;P.mute=3.5;popText('🪢 Trói chân · 🤐 Câm lặng',P.x,P.y-ph()-30,'#a78bfa')}
}
function prBolt(b,x,y,vx,vy,o){G.bullets.push(Object.assign({type:'pbl',x,y,vx,vy,r:8,age:0,dmg:prDm(b),burn:b.pr.sun>0},o||{}))}
function prMark(o){G.bullets.push(Object.assign({type:'pmk',vx:0,vy:0,r:0,age:0,life:.7,k:'ring'},o))}
/* Sa Thạch Phóng Trượng: loạt đạn cát quạt nhắm người chơi */
function prSa(b,t0){
 const pr=b.pr,r=G.round,tel=prTel(b),sm=prSm(b),n=pr.p2?7:5,V=3+(pr.p2?1:0);
 prAt(pr,t0,()=>{pr.tx=clamp(P.x+rnd(-240,240),120,780);pr.ty=rnd(125,175);pr.fr=3;pr.chg=tel});
 for(let i=0;i<V;i++)prAt(pr,t0+tel+i*.42,()=>{pr.fr=i%2?3:8;pr.chg=0;beep(520,.06,.05,'triangle');
  const a=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);for(let k=0;k<n;k++){const q=a+(k-(n-1)/2)*(.9/(n-1));prBolt(b,b.x,b.y+25,Math.cos(q)*390*sm,Math.sin(q)*390*sm)}});
 return t0+tel+V*.42+.2;
}
/* Bão Cát Phán Quyết */
function prPs(b,t0){
 const pr=b.pr,r=G.round,tel=prTel(b),sm=prSm(b),L=pr.p2?3:2,n=22+(r/3|0),tout=1.05,tin=.8;
 prAt(pr,t0,()=>{pr.tx=450;pr.ty=165;pr.fr=6;pr.chg=tel;beep(200,.4,.07,'sine')});
 for(let l=0;l<L;l++)prAt(pr,t0+tel+l*.2,()=>{pr.fr=6;beep(260-l*40,.1,.06,'sawtooth');
  for(let i=0;i<n;i++){const a=i*6.2832/n+l*3.1416/n,sp=(240-l*25)*sm;
   G.bullets.push({type:'pps',x:b.x,y:b.y+20,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:7,age:0,tout,sp:150,m:'out',dmg:prDm(b),burn:pr.sun>0})}});
 const tr=t0+tel+(L-1)*.2+tout+tin;
 prAt(pr,t0+tel+tout,()=>{pr.fr=5;beep(150,.5,.08,'sawtooth')});
 prAt(pr,tr,()=>{pr.fr=5;pr.chg=.9;G.bullets.push({type:'pbo',x:b.x,y:b.y+15,vx:0,vy:0,r:10,age:0,hold:.9,dmg:prDm(b)+1,burn:pr.sun>0,sun:pr.sun>0,rmax:27});beep(120,.6,.09,'sine')});
 prAt(pr,tr+.6,()=>{const g=[P.x+P.vx*.12,P.y-ph()/2];G.bullets.push({type:'pmk',x:b.x,y:b.y+15,x1:g[0],y1:g[1],vx:0,vy:0,r:0,age:0,life:.3,k:'aim'});
  prAt(pr,.3,()=>{pr.fr=pr.sun>0?7:8;pr.chg=0;const o=G.bullets.find(q=>q.type==='pbo'&&!q.go);if(o){const a=Math.atan2(g[1]-o.y,g[0]-o.x),sp=470*sm;o.go=true;o.vx=Math.cos(a)*sp;o.vy=Math.sin(a)*sp;beep(300,.2,.1,'sawtooth')}})});
 return tr+.95;
}
/* Trói Buộc Linh Hồn */
function prPt(b,t0){
 const pr=b.pr,r=G.round,tel=prTel(b),sm=prSm(b),nW=3+(pr.p2?1:0),gap=.75*(pr.p2?.9:1),dm=prDm(b);
 prAt(pr,t0,()=>{pr.tx=clamp(b.x,200,700);pr.ty=140;pr.fr=1;pr.chg=tel;beep(330,.4,.06,'sine')});
 for(let i=0;i<nW;i++){const T=t0+tel*.6+i*gap;
  prAt(pr,T-tel*.6+ (i?0:0),()=>{});
  prAt(pr,T,()=>{pr.fr=1;const ox=i===0?clamp(P.x+rnd(-170,170),90,810):(i%2?clamp(P.x+rnd(-260,-120),60,840):clamp(P.x+rnd(120,260),60,840));
   prMark({x:ox,y:FLOOR,life:tel*.75,k:'ring'});
   prAt(pr,tel*.75,()=>{beep(260,.2,.08,'square');for(const d of[-1,1])G.bullets.push({type:'pwv',x:ox,y:FLOOR-17,vx:d*290*sm,vy:0,r:17,d,age:0,dmg:dm,burn:pr.sun>0})})})}
 return t0+tel*.6+nW*gap+tel*.75+.8;
}
/* Nghi Thức Tế Thần Mặt Trời */
function prSun(b,t0){
 const pr=b.pr;
 prAt(pr,t0,()=>{pr.fr=4;pr.chg=1;pr.tx=450;pr.ty=135;beep(180,.8,.08,'sine')});
 prAt(pr,t0+1,()=>{pr.sun=pr.p2?9:8;pr.sunCD=pr.p2?15:22;pr.chg=0;G.flash=.3;banner('☀️ TẾ THẦN MẶT TRỜI: đạn thiêu đốt!');G.bannerT=2;burstParts(b.x,b.y,'#fb923c',30)});
 return t0+1.25;
}
function prChoose(b){
 const pr=b.pr,r=G.round,P2=pr.p2,SK=['sa','ps','pt'],B={sa:prSa,ps:prPs,pt:prPt};
 let seq=[];
 if(pr.sunCD<=0&&r>=2&&pr.sun<=0)seq.push('sun');
 const a=pick(SK.filter(s=>s!==pr.last));seq.push(a);
 if(r>=3&&(P2||Math.random()<.45)){seq.push(pick(SK.filter(s=>s!==a)));
  if(P2&&r>=5&&Math.random()<.4)seq.push(pick(SK.filter(s=>s!==seq[seq.length-1])))}
 let t=0,end=0;
 seq.forEach((s,i)=>{const e=s==='sun'?prSun(b,t):B[s](b,t);end=Math.max(end,e);t=s==='sun'?e:t+(e-t)*(s==='ps'?.9:P2?.62:.72)});
 const L=seq[seq.length-1];pr.last=L==='sun'?pr.last:L;
 if(L==='ps'){prAt(pr,end,()=>{pr.fr=9;pr.ty=215});end+=.95}
 pr.endT=pr.c+end;
}
function pharaohAI(b,dt){
 if(G.timeStop>0)return;
 if(!b.pr)prInit(b);const pr=b.pr,r=G.round;b.vis=1;
 if(pr.m==='in'){pr.t+=dt;const u=Math.min(1,pr.t/1.2);b.x=450;b.y=-90+240*(1-Math.pow(1-u,3));pr.fr=2;
  if(u>=1){pr.m='go';G.shake=.3;burstParts(450,b.y+70,'#fde68a',22);beep(140,.3,.08,'sawtooth')}return}
 /* Trùng Sinh */
 if(pr.m==='die'||pr.m==='rise'){pr.rb+=dt;b.hit=0;
  if(pr.m==='die'){b.hp=1;pr.fr=10;pr.ty=300;b.y+=(pr.ty-b.y)*Math.min(1,4*dt);if(pr.rb>=1.5){pr.m='rise';pr.rb=0;pr.fr=11;pr.ty=150;G.shake=.4;burstParts(b.x,b.y,'#7dd3fc',40);beep(260,.6,.1,'sine')}}
  else{const u=Math.min(1,pr.rb/1.6);b.hp=1+(b.max*.5-1)*u;pr.fr=11;b.y+=(pr.ty-b.y)*Math.min(1,3*dt);
   if(u>=1){pr.m='go';pr.p2=true;b.enr=true;pr.rest=.7;pr.sun=0;pr.sunCD=4;pr.q=[];pr.endT=0;pr.was=false;P.inv=Math.max(P.inv,1);G.flash=.5;G.shake=.5;banner('🔥 TRÙNG SINH! Pharaoh vào giai đoạn 2');G.bannerT=3;beep(180,.5,.12,'sawtooth')}}
  return}
 if(b.fight&&!pr.revived&&b.hp<=0){pr.revived=true;pr.m='die';pr.rb=0;b.hp=1;pr.q=[];pr.sun=0;pr.chg=0;
  G.bullets=G.bullets.filter(q=>!/^p(bl|ps|wv|bo|mk)$/.test(q.type));G.shake=.5;banner('💀 NGHI THỨC TRÙNG SINH...');G.bannerT=2.5;beep(90,.8,.12,'sawtooth');return}
 pr.c+=dt;pr.sunCD-=dt;if(pr.sun>0)pr.sun-=dt;
 pr.rt+=dt;if(pr.rt>=20){pr.rt=0;pr.ra=Math.min(6,pr.ra+1);banner('☀️ NGHI THỨC ĐĂNG THẦN: sát thương tăng (tầng '+pr.ra+')');G.bannerT=2;beep(200,.4,.08,'sawtooth');burstParts(b.x,b.y,'#fde047',24)}
 while(pr.q.length&&pr.q[0][0]<=pr.c)pr.q.shift()[1]();
 const busy=pr.q.length>0||pr.c<pr.endT;
 if(pr.was&&!busy){pr.rest=Math.max(.6,1.35-.045*r)*(pr.p2?.7:1);pr.ty=rnd(120,185);pr.tx=clamp(b.x+rnd(-200,200),130,770)}
 pr.was=busy;
 if(!busy){pr.chg=0;pr.rest-=dt;pr.fr=[0,2][Math.floor(G.t*2)%2];if(pr.rest<=0)prChoose(b)}
 pr.face=P.x>=b.x?1:-1;
 b.x+=clamp(pr.tx-b.x,-300*dt,300*dt);b.y+=(pr.ty-b.y)*Math.min(1,4*dt);
}
function drawPharaoh(b){
 const pr=b.pr,at=b.d.atlas;if(!pr)return;
 const D=150;
 const sprite=(x,y,f,face,a)=>{if(!(at&&at.complete&&at.naturalWidth))return;ctx.save();ctx.translate(x,y+4*D/192);ctx.scale(face,1);ctx.globalAlpha=a;ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-D,D,D);ctx.restore()};
 if(pr.chg>0||pr.m==='rise'){ctx.save();for(let i=0;i<10;i++){const ph=(G.t*1.5+i/10)%1,a=i*2.4+G.t*3,rr=70*(1-ph)+8;ctx.globalAlpha=.8*ph;ctx.fillStyle=pr.sun>0||i%2?'#fbbf24':'#22d3ee';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(b.x+Math.cos(a)*rr,b.y+20+Math.sin(a)*rr*.7,3,0,7);ctx.fill()}ctx.restore()}
 ctx.save();
 if(pr.sun>0){ctx.shadowColor='#f97316';ctx.shadowBlur=30}else if(b.enr||pr.p2){ctx.shadowColor='#7dd3fc';ctx.shadowBlur=22}else{ctx.shadowColor='rgba(250,204,21,.5)';ctx.shadowBlur=12}
 if(b.hit>0)ctx.filter='brightness(2.2)';
 sprite(b.x,b.y+70+(pr.m==='die'||pr.fr===9?0:Math.sin(G.t*2.4)*5),pr.fr,pr.face,1);
 ctx.restore();
 if(pr.sun>0){ctx.save();ctx.globalAlpha=.5+.3*Math.sin(G.t*8);ctx.strokeStyle='#fb923c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y+10,70+Math.sin(G.t*6)*4,0,7);ctx.stroke();ctx.restore()}
 if(pr.ra>0){ctx.save();ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('☀️'.repeat(pr.ra),b.x,b.y-72);ctx.restore()}
}
/* ============ TINH LINH VƯƠNG (boss map Rừng Tinh Linh, ai: "spirit") ============
   Đại tinh linh lơ lửng, đổi màu ngọc trên vương miện 0.65s trước mỗi loạt đạn nguyên tố:
   Băng (xanh lam: quạt / bắn đơn nhanh, tích Sương Giá) · Độc (xanh lục: mưa đạn + bào tử làm nhảy thấp)
   Lửa (cam: đạn cầu vồng nảy sàn) · Hư Không (tím: đạn xoắn ốc uốn cong) · Lôi (vàng: 3 phát bắn thẳng nhắm theo người chơi).
   Gối đầu: loạt sau nối đuôi khi loạt trước đi được ~60%; pha 2 (dưới 40% máu) bắn cặp 2 nguyên tố chồng nhau.
   Rừng Tinh Linh Chúc Phúc: mỗi khi mất ~25% máu, hạ xuống giữa sân niệm 3.5s (pha 2: 2.8s), hồi tổng ~14% máu.
   Vòng 4 viên đạn nguyên tố quay quanh chặn đạn của người chơi; gây đủ sát thương trong lúc niệm sẽ phá vỡ -> Boss choáng 1.5s
   (pha 2: còn mất thêm 7% máu). Chỉ niệm khi người chơi có thể bắn (vòng 4 trở lên). */
const TS_EL={ice:'#38bdf8',poison:'#22c55e',fire:'#f97316',void:'#a855f7',light:'#facc15'};
function tsAt(ts,t,fn){ts.q.push([ts.c+t,fn]);ts.q.sort((a,c)=>a[0]-c[0])}
function tsSm(b){return(1+.02*Math.min(G.round,10))*(b.enr?1.12:1)}
function tsTel(b){return Math.max(.45,.65-.015*G.round)*(b.enr?.9:1)}
function tsHit(b){
 const h=G.hp;hurt(b.dmg);if(G.hp>=h)return;
 if(b.el==='ice')addFrost(1);
 else if(b.el==='spore'){P.pjT=2;popText('💚 nhảy thấp',P.x,P.y-ph()-14,'#bef264')}
}
function tsInit(b){b.hr=52;b.ts={m:'in',c:0,q:[],endT:0,rest:1.3,fr:2,gem:'#86efac',gemT:0,tx:450,ty:150,pos:1,last:'',nextB:b.max*.75,st:0,bc:0,pre:.6,cast:3.5,orbs:[],acc:0,tickT:0,dropT:0,was:false,hpPrev:b.hp,face:1}}
function tsAbsorb(s){const ts=G.boss.ts;if(!ts||ts.m!=='bless'||ts.bc<ts.pre)return false;
 for(const o of ts.orbs)if(Math.hypot(s.x-o.x,s.y-o.y)<16){burstParts(o.x,o.y,TS_EL[o.el],5);return true}return false}
function tsVolley(b,el,t0){
 const ts=b.ts,r=G.round,dm=dmgOf(r),tel=tsTel(b),sm=tsSm(b),F=t0+tel;
 tsAt(ts,t0,()=>{ts.gem=TS_EL[el];ts.gemT=tel;ts.fr=3});
 const shot=(x,y,vx,vy,o)=>G.bullets.push(Object.assign({type:'eshot',x,y,vx,vy,r:8,el,age:0,dmg:dm},o||{}));
 const aimA=()=>Math.atan2(P.y-ph()/2-b.y,P.x-b.x);
 if(el==='ice'){
  if(Math.random()<.6){const n=Math.min(8,5+(r/4|0));
   tsAt(ts,F,()=>{ts.fr=6;const a=aimA();for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*(.95/(n-1));shot(b.x,b.y,Math.cos(q)*320*sm,Math.sin(q)*320*sm)}beep(700,.1,.05,'triangle')});return F+.6}
  for(let i=0;i<2;i++)tsAt(ts,F+i*.28,()=>{ts.fr=4;const a=aimA();shot(b.x,b.y,Math.cos(a)*700*sm,Math.sin(a)*700*sm,{r:9});beep(900,.06,.05,'triangle')});return F+.7}
 if(el==='poison'){const n=Math.min(22,14+r);
  tsAt(ts,F,()=>{ts.fr=5;for(let i=0;i<4;i++)G.bullets.push({type:'eshot',x:rnd(80,820),y:rnd(260,400),vx:rnd(-30,30),vy:rnd(-12,12),r:11,el:'spore',age:0,dmg:Math.max(1,dm>>1),life:6,sway:36,ph:rnd(0,6)})});
  for(let i=0;i<n;i++)tsAt(ts,F+i*.1,()=>{const x=i%3===0?clamp(P.x+rnd(-90,90),40,860):rnd(40,860);G.bullets.push({type:'eshot',x,y:-10,vx:0,vy:rnd(250,330)*sm,r:7,el:'poison',age:0,dmg:dm})});
  return F+n*.1+.5}
 if(el==='fire'){
  for(let i=0;i<3;i++)tsAt(ts,F+i*.25,()=>{ts.fr=5;const d=P.x>=b.x?1:-1;shot(b.x,b.y,d*(200+r*6+i*45)*sm,-120,{r:11,g:900,bn:3});beep(300,.1,.05,'triangle')});return F+.9}
 if(el==='void'){
  for(let i=0;i<14;i++)tsAt(ts,F+i*.09,()=>{ts.fr=6;const a=aimA()+(i%2?.55:-.55);shot(b.x,b.y,Math.cos(a)*250*sm,Math.sin(a)*250*sm,{r:7,om:(i%2?-1.5:1.5),life:3.2})});return F+14*.09+.6}
 /* light: 3 phát bắn thẳng, mỗi phát có vạch ngắm 0.28s */
 for(let i=0;i<3;i++){const t=F+i*.4,g=[0,0];
  tsAt(ts,t-.28,()=>{g[0]=P.x+P.vx*.12;g[1]=P.y-ph()/2;G.bullets.push({type:'efx',x:b.x,y:b.y,x1:g[0],y1:g[1],vx:0,vy:0,r:0,age:0,life:.28})});
  tsAt(ts,t,()=>{ts.fr=4;const a=Math.atan2(g[1]-b.y,g[0]-b.x);shot(b.x,b.y,Math.cos(a)*660*sm,Math.sin(a)*660*sm,{r:6});beep(1100,.05,.05,'square')})}
 return F+2*.4+.5;
}
function tsChoose(b){
 const ts=b.ts,r=G.round,E=!!b.enr,pc=b.hp/b.max,EL=['ice','poison','fire','void','light'];
 const one=ex=>pick(EL.filter(e=>e!==ts.last&&e!==ex));
 ts.pos=pick([0,1,2].filter(i=>i!==ts.pos));ts.tx=[170,450,730][ts.pos]+rnd(-30,30);ts.ty=rnd(125,195);
 let end=0;
 if(E){const pr=pick([['poison','light'],['ice','void'],['fire','ice'],['void','light'],['poison','fire']].filter(p=>!p.includes(ts.last)));
  end=Math.max(tsVolley(b,pr[0],0),tsVolley(b,pr[1],.12));ts.last=pr[1];
  if(r>=6&&Math.random()<.45){const e3=one(pr[0]);end=Math.max(end,tsVolley(b,e3,end*.6));ts.last=e3}}
 else if((r>=2&&Math.random()<.25)||(r>=3&&pc<.8&&Math.random()<.55)){const e1=one(),e2=one(e1),e1end=tsVolley(b,e1,0);end=Math.max(e1end,tsVolley(b,e2,Math.max(.5,e1end*.6)));ts.last=e2}
 else{const e=one();end=tsVolley(b,e,0);ts.last=e}
 ts.endT=ts.c+end;
}
function tsBless(b){
 const ts=b.ts;ts.m='bless';ts.bc=0;ts.cast=b.enr?2.8:3.5;ts.acc=0;ts.tickT=0;ts.dropT=.4;ts.tx=450;ts.ty=285;ts.gem='#fde047';ts.gemT=0;
 ts.orbs=['ice','poison','fire','light'].map((el,i)=>({a:i*1.5708,x:b.x,y:b.y,el,cd:0}));
 banner('🌿 CHÚC PHÚC: bắn dồn để phá vòng hồi máu!');G.bannerT=2.2;beep(520,.3,.06,'sine');
}
function tsBlessEnd(b,broken){
 const ts=b.ts;ts.orbs=[];ts.nextB=b.hp-b.max*.25;
 if(broken){ts.m='stun';ts.st=1.5;ts.fr=11;G.shake=Math.max(G.shake,.4);burstParts(b.x,b.y,'#fde047',40);beep(110,.4,.1,'sawtooth');
  banner('💥 PHÁ VỠ CHÚC PHÚC! Boss choáng');G.bannerT=2;
  if(b.enr){const d=b.max*.07;b.hp-=d;popText('-'+Math.round(d),b.x,b.y-70,'#fde047')}}
 else{ts.m='float';ts.rest=.9;ts.fr=0}
}
function spiritAI(b,dt){
 if(G.timeStop>0)return;
 if(!b.ts)tsInit(b);const ts=b.ts,r=G.round;b.vis=1;
 const dmg=ts.hpPrev-b.hp;
 if(ts.m==='in'){b.y=Math.min(150,b.y+160*dt);if(b.y>=150){ts.m='float';ts.rest=1.2;ts.fr=0}ts.hpPrev=b.hp;return}
 ts.face=P.x>=b.x?1:-1;ts.gemT=Math.max(0,ts.gemT-dt);
 const sp=(b.enr?420:320),dx=ts.tx-b.x;
 b.x+=clamp(dx,-sp*dt,sp*dt);b.y+=(ts.ty+(ts.m==='bless'?0:Math.sin(G.t*2.4)*8)-b.y)*Math.min(1,3*dt);
 if(ts.m==='stun'){ts.st-=dt;ts.fr=11;if(ts.st<=0){ts.m='float';ts.rest=.7;ts.fr=0}}
 else if(ts.m==='bless'){
  ts.bc+=dt;
  if(ts.bc<ts.pre)ts.fr=3;
  else{
   ts.fr=Math.floor(G.t*4)%2?8:7;
   if(dmg>0)ts.acc+=dmg;
   ts.tickT+=dt;
   if(ts.tickT>=.5){ts.tickT-=.5;const h=b.max*.14*(.5/ts.cast);b.hp=Math.min(b.max,b.hp+h);popText('+'+Math.round(h),b.x+rnd(-20,20),b.y-70,'#86efac');burstParts(b.x,b.y,'#86efac',6)}
   const dm=dmgOf(r),w=b.enr?2.8:2.2;
   ts.orbs.forEach((o,i)=>{o.a+=w*dt;o.x=b.x+Math.cos(o.a)*88;o.y=b.y+Math.sin(o.a)*72;o.cd-=dt;
    if(o.cd<=0&&G.mode==='playing'&&Math.hypot(P.x-o.x,P.y-ph()/2-o.y)<ph()/2+8){o.cd=.8;hurt(dm)}});
   ts.dropT-=dt;if(ts.dropT<=0){ts.dropT=.55*(b.enr?.8:1);const el=pick(['ice','poison','fire']);G.bullets.push({type:'eshot',x:clamp(P.x+rnd(-170,170),40,860),y:-10,vx:0,vy:230,r:7,el,age:0,dmg:dm})}
   if(ts.acc>=b.max*.085*(b.enr?.9:1))tsBlessEnd(b,true);
   else if(ts.bc-ts.pre>=ts.cast)tsBlessEnd(b,false);
  }
 }else{
  ts.c+=dt;while(ts.q.length&&ts.q[0][0]<=ts.c)ts.q.shift()[1]();
  const busy=ts.q.length>0||ts.c<ts.endT;
  if(ts.was&&!busy)ts.rest=Math.max(.5,1.15-.04*r)*(b.enr?.75:1);
  ts.was=busy;
  if(!busy){
   ts.fr=Math.abs(dx)>50?2:(Math.floor(G.t*2.5)%2?(b.enr?9:1):0);
   ts.rest-=dt;
   if(ts.rest<=0){if(b.fight&&b.hp<=ts.nextB&&b.hp>0)tsBless(b);else tsChoose(b)}
  }
 }
 ts.hpPrev=b.hp;
}
function drawSpirit(b){
 const ts=b.ts,at=b.d.atlas;if(!ts)return;
 const D=150,k=D/192,bob=ts.m==='bless'?0:Math.sin(G.t*2.4)*4;
 if(ts.m==='bless'){const on=ts.bc>=ts.pre,pu=.5+.5*Math.sin(G.t*6);ctx.save();
  ctx.globalAlpha=on?.28+.12*pu:.12;ctx.fillStyle='#fde68a';ctx.beginPath();ctx.arc(b.x,b.y,108,0,7);ctx.fill();
  ctx.globalAlpha=on?.9:.4;ctx.strokeStyle='#5eead4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y,100+pu*5,0,7);ctx.stroke();ctx.strokeStyle='#fde047';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,108+pu*4,0,7);ctx.stroke();
  if(on){ctx.fillStyle='#fef08a';for(let i=0;i<14;i++){const a=i*.45+G.t*1.3,rr=40+((i*37+G.t*60)%70);ctx.globalAlpha=.8;ctx.fillRect(b.x+Math.cos(a)*rr,b.y+Math.sin(a)*rr*.8-((G.t*40+i*9)%30),3,3)}
   const pr=clamp(ts.acc/(b.max*.085*(b.enr?.9:1)),0,1);ctx.globalAlpha=1;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(b.x-40,b.y+88,80,7);ctx.fillStyle=pr>.7?'#f87171':'#fde047';ctx.fillRect(b.x-39,b.y+89,78*pr,5);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(b.x-40.5,b.y+87.5,81,8)}
  ctx.restore();
  for(const o of ts.orbs){ctx.save();ctx.shadowColor=TS_EL[o.el];ctx.shadowBlur=16;ctx.fillStyle=TS_EL[o.el];ctx.beginPath();ctx.arc(o.x,o.y,11,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(o.x-3,o.y-3,3.5,0,7);ctx.fill();ctx.restore()}}
 /* báo trước: ngọc vương miện đổi màu + vòng sáng thu nhỏ */
 if(ts.gemT>0&&ts.m==='float'){const tl=tsTel(b),u=ts.gemT/tl;ctx.save();ctx.globalAlpha=.8;ctx.strokeStyle=ts.gem;ctx.shadowColor=ts.gem;ctx.shadowBlur=14;ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y-40,16+60*u,0,7);ctx.stroke();ctx.restore()}
 ctx.save();ctx.translate(b.x,b.y+bob);
 if(b.enr){ctx.shadowColor='#34d399';ctx.shadowBlur=26}
 else if(ts.gemT>0){ctx.shadowColor=ts.gem;ctx.shadowBlur=18}
 if(b.hit>0)ctx.filter='brightness(2.2)';
 if(at&&at.complete&&at.naturalWidth){ctx.scale(ts.face,1);ctx.drawImage(at,(ts.fr%6)*192,Math.floor(ts.fr/6)*192,192,192,-D/2,-D*.58,D,D)}
 ctx.restore();
 ctx.save();ctx.shadowColor=ts.gem;ctx.shadowBlur=16;ctx.fillStyle=ts.gem;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(b.x,b.y-44+bob,5,0,7);ctx.fill();ctx.restore();
}
/* ============ LÕI TRÍ TUỆ QUÁ TẢI (boss map Phòng Thí Nghiệm) ============
   Treo trên ray trần, trượt ngang. 3 chu kỳ lặp lại, nghỉ 1.5–2 giây giữa các chu kỳ:
   1 Nhịp nhẹ (đạn gia tốc nối tiếp + laser tầm cao) · 2 Nhịp dồn (laser tầm thấp + cầu điện từ + đạn bám trục X)
   3 Quá Tải (lõi đỏ: laser chéo/kép, mưa plasma, đạn trần khựng ngắn). Trúng đòn gây nhiễu sóng (glitch). */
function ovTel(){return Math.max(.5,1-.04*G.round)*((G.boss&&G.boss.enr)?.85:1)}
function ovHold(c){return Math.max(.22,.5-.02*G.round)*(c===2?.8:1)}
function ovHit(d){const h=G.hp;hurt(d);if(G.hp<h)G.glitch=1.3}
function esphBoom(b,out){burstParts(b.x,b.y,'#38bdf8',14);beep(500,.12,.05,'triangle');
 const n=8,sp=190+G.round*4,o=Math.random()*6.28;
 for(let i=0;i<n;i++){const a=o+i*6.2832/n;out.push({type:'espk',x:b.x,y:b.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:5,dmg:b.dmg})}}
function ovInit(b){b.ov={cyc:0,mode:'rest',t:1.6,wt:0,len:0,evs:[],heat:0,tx:b.x,arm:0,side:1}}
function ovPick(b){const o=b.ov;let x;do{x=rnd(110,790)}while(Math.abs(x-b.x)<220);o.tx=x}
function overloadAI(b,dt){
 if(G.timeStop>0)return;
 if(!b.ov)ovInit(b);const o=b.ov;
 b.vis=1;
 if(b.t<1.2){b.y=Math.min(110,b.y+150*dt);return}
 b.y+=(110-b.y)*Math.min(1,4*dt);
 const sp=Math.min(700,300+G.round*12)*(o.cyc===2&&o.mode==='wave'?1.5:1)*(o.mode==='rest'?.6:1);
 if(Math.abs(o.tx-b.x)<4)ovPick(b);
 b.x+=clamp(o.tx-b.x,-sp*dt,sp*dt);
 o.arm=Math.max(0,o.arm-dt);
 o.heat+=((o.mode==='wave'?[0,.35,1][o.cyc]:0)-o.heat)*Math.min(1,2.5*dt);
 if(o.mode==='rest'){o.t-=dt;if(o.t<=0)ovStart(b)}else ovWave(b,dt);
}
function ovStart(b){
 const o=b.ov,c=o.cyc,r=G.round,tel=ovTel(),hd=ovHold(c),E=o.evs=[],B=tel+.3,dm=dmgOf(r);
 o.mode='wave';o.wt=0;
 const lb=(t,k,by,y2)=>E.push({t,k:'beam',by,y2,tel:B});
 const pu=(t,x,trk)=>E.push({t,k:'pulse',x,trk,hold:hd});
 const HI=FLOOR-42,LO=FLOOR-8;
 if(c===0){
  /* Chu kỳ 1: đạn gia tốc rơi nối tiếp như phím đàn + 1 laser tầm cao (ép cúi) */
  const n=r<=3?5:6,rev=Math.random()<.5,gap=n===5?170:150;
  for(let i=0;i<n;i++)pu(.9+i*.22,80+(rev?n-1-i:i)*gap);
  lb(1.1,0,HI);
  o.len=3.9;
 }else if(c===1){
  /* Chu kỳ 2: laser tầm thấp (ép nhảy) + cầu điện từ + đạn bám trục X */
  lb(.9,0,LO);
  E.push({t:.5,k:'esph',x:60,vx:90,y:230},{t:.5,k:'esph',x:840,vx:-90,y:290});
  for(let i=0;i<3;i++)pu(1.5+i*.8,0,true);
  if(r>=6)lb(3.0,0,HI);
  o.len=r>=6?4.9:4.4;
 }else{
  /* Chu kỳ 3: quá tải — nổ cầu, laser chéo đan nhau, laser kép lệch nhịp, mưa plasma, đạn trần nhanh */
  E.push({t:.15,k:'boom'});
  lb(.9,0,150,LO);lb(.9,0,LO,150);
  lb(2.7,0,HI);lb(3.2,0,LO);
  const pn=r<=3?3:5;for(let i=0;i<pn;i++)pu(3.4+i*.16,100+i*(700/(pn-1)));
  for(let t=1.0;t<3.4;t+=Math.max(.14,.26-.01*r))E.push({t,k:'drop'});
  o.len=5.6;
 }
 E.sort((a,b)=>a.t-b.t);
}
function ovFire(b,e){
 const o=b.ov,dm=dmgOf(G.round);o.arm=.4;
 if(e.k==='beam'){G.bullets.push({type:'lbeam',x:0,y:0,vx:0,vy:0,r:0,age:0,tel:e.tel,hold:.55,by:e.by,y2:e.y2,dmg:dm});beep(900,.1,.04,'square')}
 else if(e.k==='pulse'){const dr=.3,vx=e.trk?0:(Math.random()<.5?-40:40),x=e.trk?clamp(P.x+rnd(-60,60),60,840):e.x-vx*dr;
  G.bullets.push({type:'apulse',x,y:34,vx,vy:0,r:11,age:0,drift:e.trk?.7:dr,ph:0,t:0,bp:-1,hold:e.hold,trk:!!e.trk,dmg:dm})}
 else if(e.k==='esph')G.bullets.push({type:'esph',x:e.x,y:e.y,vx:e.vx,vy:0,r:15,age:0,life:2.3,dmg:dm});
 else if(e.k==='drop')G.bullets.push({type:'pdrop',x:rnd(50,850),y:30,vx:0,vy:rnd(120,220),r:6,dmg:dm});
 else if(e.k==='boom'){for(const q of G.bullets)if(q.type==='esph')q.age=q.life;G.shake=Math.max(G.shake,.3);beep(120,.4,.08,'sawtooth')}
}
function ovWave(b,dt){
 const o=b.ov;o.wt+=dt;
 while(o.evs.length&&o.evs[0].t<=o.wt)ovFire(b,o.evs.shift());
 if(o.wt>=o.len&&!o.evs.length){o.mode='rest';o.cyc=(o.cyc+1)%3;o.t=clamp(2-.03*G.round,1.5,2);ovPick(b)}
}
function drawOverload(b){
 const o=b.ov;if(!o)return;
 const h=o.heat,ov=o.cyc===0&&o.mode==='wave'?0:h,col=[34+h*205,211-h*143,238-h*170].map(Math.round).join(','),t=G.t;
 const jit=h>.6?rnd(-1.5,1.5):0;
 /* ray trần */
 ctx.save();ctx.fillStyle='#1f2937';ctx.fillRect(0,10,W,10);ctx.fillStyle='#4b5563';ctx.fillRect(0,10,W,3);
 ctx.fillStyle='#374151';for(let x=20;x<W;x+=60)ctx.fillRect(x,8,4,14);
 const bx=b.x+jit,by=b.y;
 if(b.hit>0)ctx.filter='brightness(2.2)';
 /* móc + cáp thủy lực */
 ctx.fillStyle='#111827';ctx.fillRect(bx-26,6,52,18);ctx.fillStyle='#6b7280';ctx.fillRect(bx-22,8,44,4);
 ctx.strokeStyle='#374151';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(bx,22);ctx.lineTo(bx,by-36);ctx.stroke();
 ctx.strokeStyle='#9ca3af';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx-3,22);ctx.lineTo(bx-3,by-36);ctx.stroke();
 /* hai cánh tay pháo laser */
 const ext=o.arm>0?10:0;
 for(const s of[-1,1]){ctx.fillStyle='#1f2937';ctx.fillRect(bx+s*50-(s<0?18+ext:0),by-8,18+ext,16);ctx.fillStyle='#4b5563';ctx.fillRect(bx+s*50-(s<0?18+ext:0),by-8,18+ext,4);
  if(o.arm>0){ctx.fillStyle='#ef4444';ctx.shadowColor='#ef4444';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(bx+s*(68+ext),by,4,0,7);ctx.fill();ctx.shadowBlur=0}}
 /* thân cầu cơ khí */
 const g=ctx.createRadialGradient(bx-14,by-16,6,bx,by,46);g.addColorStop(0,'#9ca3af');g.addColorStop(.5,'#4b5563');g.addColorStop(1,'#111827');
 ctx.shadowColor=`rgb(${col})`;ctx.shadowBlur=14+h*14;ctx.fillStyle=g;ctx.beginPath();ctx.arc(bx,by,44,0,7);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle='#1f2937';ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,44,0,7);ctx.stroke();
 ctx.beginPath();ctx.moveTo(bx-40,by-14);ctx.quadraticCurveTo(bx,by-34,bx+40,by-14);ctx.moveTo(bx-30,by+26);ctx.quadraticCurveTo(bx,by+40,bx+30,by+26);ctx.stroke();
 ctx.fillStyle='#6b7280';ctx.fillRect(bx-10,by-44,20,8);
 /* mắt lõi */
 const pl=.75+.25*Math.sin(t*(4+h*14));
 ctx.fillStyle='#0b1220';ctx.beginPath();ctx.arc(bx,by,22,0,7);ctx.fill();
 ctx.shadowColor=`rgb(${col})`;ctx.shadowBlur=22;ctx.fillStyle=`rgba(${col},${pl})`;ctx.beginPath();ctx.arc(bx,by,15,0,7);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bx-4,by-4,4,0,7);ctx.fill();
 /* ống cáp thõng bên dưới */
 ctx.strokeStyle='#1f2937';ctx.lineWidth=4;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(bx+i*14,by+38);ctx.quadraticCurveTo(bx+i*22+Math.sin(t*(2+h*10)+i)*(3+h*6),by+62,bx+i*8,by+60);ctx.stroke()}
 ctx.filter='none';
 /* hơi nước + tia lửa khi quá nhiệt */
 if(h>.3){ctx.fillStyle=`rgba(229,231,235,${.25*h})`;for(let i=0;i<5;i++){const ph=(t*.9+i*.37)%1;ctx.beginPath();ctx.arc(bx+(i-2)*22+Math.sin(t*3+i)*6,by-40-ph*50,8+ph*12,0,7);ctx.fill()}}
 if(h>.6){ctx.strokeStyle='#fde047';ctx.lineWidth=1.5;for(let i=0;i<4;i++){const a=rnd(0,6.28),r0=44;ctx.beginPath();ctx.moveTo(bx+Math.cos(a)*r0,by+Math.sin(a)*r0);ctx.lineTo(bx+Math.cos(a)*(r0+rnd(8,20)),by+Math.sin(a)*(r0+rnd(8,20))+rnd(-6,6));ctx.stroke()}}
 ctx.restore();
}
/* ============ THIÊN KIẾP THƯỢNG NHÂN (boss map Độ Kiếp Trận Pháp) ============
   Chu kỳ lôi kiếp 3 → 6 → 9 đạo sét, xen khoảng nghỉ "mắt bão" 1.5–2 giây rồi lặp lại.
   Không có chữ cảnh báo: 3 Lôi Cầu tự đổi màu/tốc độ xoay để báo từng đợt
   (xanh lam = Khởi Kiếp · tím = Chuyển Kiếp · vàng kim = Tuyệt Kiếp).
   Càng lên vòng cao: tia định vị ngắn dần (còn 0.45s), mỗi đạo sét đau hơn (theo dmgOf). */
const TH_POS=[170,450,730];
const TH_HEX=['#38bdf8','#a855f7','#facc15'];
const TH_COL={rest:[147,197,253],w0:[56,189,248],w1:[168,85,247],w2:[250,204,21]};
const TH_SPIN={rest:1.2,w0:2.4,w1:4.8,w2:7.5};
function thTel(){return Math.max(.45,1-.04*G.round)*((G.boss&&G.boss.enr)?.8:1)}
function thDmg(){return dmgOf(G.round)}
function thZig(x){const n=9,pts=[];for(let i=0;i<=n;i++)pts.push([x+(i&&i<n?rnd(-24,24):0),FLOOR*i/n]);return pts}
/* Trúng điện: mất máu rồi khựng (Tê Liệt) một tích tắc; Kháng Điện thì không bị khựng */
function thHit(d,para){const h=G.hp;hurt(d);if(G.hp<h&&para&&!G.imm.elec)P.para=Math.max(P.para||0,para)}
function thInit(b){b.th={mode:'rest',k:0,wave:0,t:1.6,wt:0,len:0,evs:[],ang:0,spin:1.2,cl:0,cast:0,pos:1,gx:b.x,tp:0,moved:true,snT:0,wire:null,
  col:TH_COL.rest.slice(),orbs:[0,1,2].map(()=>({x:b.x,y:b.y}))}}
function thMove(b){const th=b.th,i=pick([0,1,2].filter(j=>j!==th.pos));th.pos=i;th.gx=TH_POS[i]+rnd(-30,30);
 if(Math.abs(th.gx-b.x)>300&&Math.random()<.7){th.tp=.5;th.moved=false}}   /* xa thì thuấn di, gần thì ngự phong lướt */
function thunderAI(b,dt){
 if(G.timeStop>0)return;
 G.paraCD=Math.max(0,(G.paraCD||0)-dt);
 if(!b.th)thInit(b);const th=b.th;
 if(b.t<1.4){b.y=Math.min(120,b.y+160*dt);b.vis=1;thOrbs(b,dt);return}
 if(th.tp>0){th.tp-=dt;b.vis=th.tp>.25?(th.tp-.25)*4:(.25-th.tp)*4;
  if(th.tp<=.25&&!th.moved){th.moved=true;b.x=th.gx}
  if(th.tp<=0){th.tp=0;b.vis=1}}
 else{b.vis=1;b.x+=clamp(th.gx-b.x,-420*dt,420*dt)}
 b.y+=(120-b.y)*Math.min(1,3*dt);th.cast=Math.max(0,th.cast-dt);
 if(th.mode==='rest'){th.t-=dt;if(th.t<=0)thStartWave(b)}else thWave(b,dt);
 thOrbs(b,dt);
}
function thStartWave(b){
 const th=b.th,k=th.wave,r=G.round,tel=thTel(),E=th.evs=[];
 th.mode='wave';th.k=k;th.wt=0;th.cast=.7;th.wire=null;th.snT=1.4;
 if(k===0){
  /* Đợt 1 · Khởi Kiếp: 3 đạo, nhịp giãn vừa phải, mỗi đạo tỏa xung điện sát sàn */
  const gap=Math.max(.5,1.15-.03*r);let t=.9;
  for(let i=0;i<3;i++){E.push({t,k:'strike',tel,aim:i?rnd(-80,80):0,pulse:true});t+=tel+gap}
  th.len=t-gap+.8;
 }else if(k===1){
  /* Đợt 2 · Chuyển Kiếp: 6 đạo liên tiếp (tia báo đạo sau hiện ngay khi đạo trước đánh xuống) + dây điện ngang giữa 2 Lôi Cầu */
  const t2=Math.max(.4,tel*.85);
  th.wire={hi:Math.random()<.5,state:'tel',t:.9+t2};
  for(let i=0;i<6;i++)E.push({t:.9+i*t2,k:'strike',tel:t2,aim:i?pick([-1,1])*rnd(30,130):0});
  th.len=.9+6*t2+.9;
 }else if(Math.random()<.5){
  /* Đợt 3 · Tuyệt Kiếp (kiểu quét ngang): 9 đạo lần lượt từ một đầu phòng, phải lướt đúng nhịp */
  const dir=Math.random()<.5?1:-1,gs=Math.max(.26,tel*.4);
  for(let i=0;i<9;i++)E.push({t:.9+i*gs,k:'strike',tel,x:(dir>0?i:8-i)*100+50});
  th.len=.9+8*gs+tel+.9;
 }else{
  /* Đợt 3 · Tuyệt Kiếp (kiểu gọng kìm): 4 cặp từ hai rìa dồn vào giữa, rồi 1 đạo đánh thẳng vào tâm */
  const sp=Math.max(.38,tel*.75+.1);
  for(let i=0;i<4;i++)E.push({t:.9+i*sp,k:'strike',tel,x:60+i*100},{t:.9+i*sp,k:'strike',tel,x:840-i*100});
  E.push({t:.9+4*sp,k:'strike',tel:tel*1.1,aim:0,pulse:true});
  th.len=.9+4*sp+tel*1.1+.9;
 }
 E.sort((a,c)=>a.t-c.t);
}
function thFire(b,e){
 const th=b.th;th.cast=.35;
 const x=e.x!==undefined?e.x:clamp(P.x+(e.aim||0),50,850);
 G.bullets.push({type:'tstrike',x,y:0,vx:0,vy:0,r:0,age:0,tel:e.tel,dmg:thDmg(),pulse:!!e.pulse,col:TH_HEX[th.k],pts:thZig(x)});
 beep(300+th.k*80,.06,.04,'square');
}
function thSnake(){
 const L=Math.random()<.5,sp=(220+G.round*6)*((G.boss&&G.boss.enr)?1.2:1);
 G.bullets.push({type:'tsnake',x:L?WL:WR,y:rnd(250,FLOOR-30),vx:L?sp:-sp,vy:0,r:9,age:0,zt:0,sa:rnd(150,230),dmg:Math.max(1,thDmg()>>1)});
}
function thWave(b,dt){
 const th=b.th,k=th.k;th.wt+=dt;
 while(th.evs.length&&th.evs[0].t<=th.wt)thFire(b,th.evs.shift());
 const w=th.wire;
 if(w){
  w.t-=dt;
  if(w.state==='tel'&&w.t<=0){w.state='live';w.t=1.5}
  else if(w.state==='live'&&w.t<=0){w.hi=!w.hi;w.state='tel';w.t=Math.max(.6,thTel()*.85)}
  /* Lôi Châu Liên Kết: dây điện ngang tầm đầu (phải cúi) hoặc sát sàn (phải nhảy) */
  if(w.state==='live'){const o=th.orbs[0],o2=th.orbs[1],wy=w.hi?FLOOR-48:FLOOR-16;
   if(Math.abs(o.y-wy)<4&&Math.abs(o2.y-wy)<4&&o.x<WL+30&&o2.x>WR-30&&P.y-ph()<wy+8&&P.y>wy-8&&P.inv<=0&&G.mode==='playing'){thHit(Math.max(1,thDmg()>>1),.3);P.inv=Math.min(P.inv,.6)}}
 }
 if(k===2){th.snT-=dt;if(th.wt>1&&th.wt<th.len-.9&&th.snT<=0){th.snT=Math.max(.8,1.5-.04*G.round)*(b.enr?.8:1);thSnake()}}
 if(th.wt>=th.len&&!th.evs.length){th.mode='rest';th.wave=(th.wave+1)%3;th.wire=null;th.t=clamp(2-.03*G.round,1.5,2);thMove(b)}
}
function thOrbs(b,dt){
 const th=b.th,key=th.mode==='rest'?'rest':'w'+th.k,tc=TH_COL[key];
 for(let i=0;i<3;i++)th.col[i]+=(tc[i]-th.col[i])*Math.min(1,4*dt);
 th.spin+=(TH_SPIN[key]-th.spin)*Math.min(1,3*dt);th.ang+=th.spin*dt;
 th.cl+=((th.mode==='wave'?1:0)-th.cl)*Math.min(1,3*dt);
 for(let i=0;i<3;i++){
  const o=th.orbs[i],a=th.ang+i*2.0944;let tx,ty,sp=900;
  if(th.wire&&i<2){tx=i?WR-14:WL+14;ty=th.wire.hi?FLOOR-48:FLOOR-16;sp=700}
  else if(th.mode==='wave'&&th.k===2){tx=b.x+Math.cos(a)*46;ty=b.y-78+Math.sin(a)*14}   /* vòng lôi ấn trên đỉnh đầu */
  else{tx=b.x+Math.cos(a)*62;ty=b.y+Math.sin(a)*22-4}
  const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy)||1,st=Math.min(d,sp*dt);o.x+=dx/d*st;o.y+=dy/d*st;
 }
}
function thArc(p,q,w,jit){ctx.beginPath();ctx.moveTo(p.x,p.y);const n=10;
 for(let i=1;i<n;i++){const t=i/n;ctx.lineTo(p.x+(q.x-p.x)*t+rnd(-jit,jit),p.y+(q.y-p.y)*t+rnd(-jit,jit))}
 ctx.lineTo(q.x,q.y);ctx.lineWidth=w;ctx.stroke()}
function drawThunder(b){
 const th=b.th;if(!th)return;
 const vis=b.vis===undefined?1:clamp(b.vis,0,1),bob=Math.sin(b.t*3)*6,col='rgb('+th.col.map(Math.round).join(',')+')';
 /* mây đen trên trần khi đang gieo kiếp */
 if(th.cl>.02){ctx.save();ctx.globalAlpha=.6*th.cl;ctx.fillStyle='#0b0f1a';
  for(let i=0;i<9;i++){ctx.beginPath();ctx.ellipse(i*110-10+Math.sin(G.t*.6+i)*14,16+(i%2)*10,72,30,0,0,7);ctx.fill()}
  ctx.globalAlpha=.1*th.cl;ctx.fillStyle=col;ctx.fillRect(0,0,W,46);ctx.restore()}
 /* thân */
 ctx.save();ctx.translate(b.x,b.y+bob);
 const weak=b.hp/b.max<.25;ctx.globalAlpha=vis*(weak?.85+.15*Math.sin(G.t*30):1);
 if(b.hit>0)ctx.filter='brightness(2.2)';
 const g=ctx.createRadialGradient(0,0,6,0,0,80);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,80,0,7);ctx.fill();
 const at=b.d.atlas;
 if(at&&at.complete&&at.naturalWidth){  /* sprite Thiên Kiếp Thượng Nhân (img/bosses/temple.png: 6 cột × 2 hàng, ô 192px) */
  const k=th.k,f=b.hit>0?10:weak?11:th.tp>0?3:th.cast>0?(b.enr?9:k===0?6:7):th.mode==='wave'?2:(Math.floor(G.t*1.6)%2?1:0),D=170;
  ctx.shadowColor=b.enr?'#ef4444':col;ctx.shadowBlur=b.enr?30:14;
  ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-D/2-6,D,D);ctx.shadowBlur=0;
 }else{
 ctx.shadowColor=col;ctx.shadowBlur=b.enr?34:20;
 ctx.fillStyle='#e5e7eb';ctx.beginPath();ctx.ellipse(0,-20,25,36,0,0,7);ctx.fill();                      /* tóc bạc dài phía sau */
 ctx.shadowBlur=0;
 ctx.fillStyle='#111218';ctx.strokeStyle='#fbbf24';ctx.lineWidth=3;ctx.beginPath();                          /* đạo bào đen viền vàng kim */
 ctx.moveTo(-18,-12);ctx.lineTo(18,-12);ctx.lineTo(36,40);ctx.quadraticCurveTo(22,58,12,46);ctx.quadraticCurveTo(0,60,-12,46);ctx.quadraticCurveTo(-22,58,-36,40);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(-14,-12);ctx.lineTo(0,14);ctx.lineTo(14,-12);ctx.stroke();
 ctx.fillStyle='#f59e0b';ctx.fillRect(-20,24,40,6);
 const up=th.cast>0;ctx.lineCap='round';
 for(const s of[-1,1]){                                                                                         /* tay áo: kết ấn / giơ cao gọi sét */
  ctx.strokeStyle='#0b0b10';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(s*17,-6);ctx.lineTo(up?s*28:s*6,up?-34:12);ctx.stroke();
  ctx.strokeStyle='#fbbf24';ctx.lineWidth=3;ctx.beginPath();ctx.arc(up?s*28:s*6,up?-34:12,7,0,7);ctx.stroke();
  ctx.fillStyle='#e8c4a0';ctx.beginPath();ctx.arc(up?s*28:s*6,up?-34:12,4,0,7);ctx.fill()}
 ctx.fillStyle='#e8c4a0';ctx.beginPath();ctx.arc(0,-27,14,0,7);ctx.fill();                                      /* mặt */
 ctx.fillStyle='#f3f4f6';ctx.beginPath();ctx.arc(0,-29,15,Math.PI,0);ctx.fill();                                /* tóc mái */
 ctx.beginPath();ctx.arc(0,-47,6,0,7);ctx.fill();ctx.fillStyle='#fbbf24';ctx.fillRect(-10,-45,20,5);ctx.fillRect(-1.5,-50,3,10);   /* búi tóc + đạo quan vàng */
 ctx.fillStyle='#f9fafb';ctx.beginPath();ctx.moveTo(-10,-21);ctx.quadraticCurveTo(-15,12,0,36);ctx.quadraticCurveTo(15,12,10,-21);ctx.quadraticCurveTo(0,-14,-10,-21);ctx.fill();   /* râu bạc */
 ctx.fillStyle=b.enr?'#ef4444':col;ctx.shadowColor=b.enr?'#ef4444':col;ctx.shadowBlur=8;ctx.fillRect(-9,-31,7,2.6);ctx.fillRect(2,-31,7,2.6);ctx.shadowBlur=0;   /* mắt phát sáng */
 ctx.fillStyle='#f3f4f6';ctx.fillRect(-10,-35,8,2);ctx.fillRect(2,-35,8,2);                                    /* lông mày */
 }
 ctx.restore();
 /* Lôi Cầu + dây điện */
 ctx.save();ctx.globalAlpha=vis;ctx.lineCap='round';ctx.lineJoin='round';
 const o=th.orbs;
 if(th.mode==='wave'&&th.k===2){ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;for(let i=0;i<3;i++)thArc(o[i],o[(i+1)%3],2.5,3)}
 else if(th.mode==='rest'){ctx.globalAlpha=vis*.45;ctx.strokeStyle=col;ctx.lineWidth=1;for(let i=0;i<3;i++)if(Math.sin(G.t*9+i*2)>.6)thArc(o[i],o[(i+1)%3],1,4)}
 const w=th.wire;
 if(w&&Math.abs(o[0].y-(w.hi?FLOOR-48:FLOOR-16))<4){
  if(w.state==='tel'){ctx.globalAlpha=vis*(.3+.2*Math.sin(G.t*30));ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.setLineDash([8,10]);ctx.beginPath();ctx.moveTo(o[0].x,o[0].y);ctx.lineTo(o[1].x,o[1].y);ctx.stroke();ctx.setLineDash([])}
  else{ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=18;thArc(o[0],o[1],5,5);ctx.shadowBlur=0;ctx.strokeStyle='#fff';thArc(o[0],o[1],2,3)}}
 ctx.shadowBlur=0;ctx.globalAlpha=vis;
 for(let i=0;i<3;i++){const q=o[i];
  ctx.shadowColor=col;ctx.shadowBlur=20;ctx.fillStyle=col;ctx.beginPath();ctx.arc(q.x,q.y,11,0,7);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(q.x,q.y,5,0,7);ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.globalAlpha=vis*.8;
  for(let j=0;j<3;j++){const a=rnd(0,6.28);ctx.beginPath();ctx.moveTo(q.x+Math.cos(a)*11,q.y+Math.sin(a)*11);ctx.lineTo(q.x+Math.cos(a)*(17+rnd(0,6)),q.y+Math.sin(a)*(17+rnd(0,6)));ctx.stroke()}
  ctx.globalAlpha=vis}
 ctx.restore();
}

/* ============ THẤT DIỆN QUỶ VƯƠNG (boss map Hầm Ngục Tối, ai: "sins") ============
   7 mặt nạ = 7 đại tội = 7 kỹ năng. Báo bằng vòng sáng + tên đúng màu mặt nạ ~1 giây rồi mới ra đòn.
   Vòng 1–5: 1 mặt nạ mỗi lượt · vòng 6+: 2 mặt nạ hợp kích (SIN_PAIRS). Giữa các lượt boss đổi chỗ: độn thổ hoặc lướt chém (từ vòng 3).
   Sprite img/bosses/dungeon.png (6 cột × 2 hàng, ô 192px): 0-1 đứng · 2 lướt · 3 Kiêu Ngạo · 4 Phẫn Nộ · 5 Tham Lam · 6 Đố Kỵ · 7 Dục Vọng · 8 Phàm Ăn · 9 Lười Biếng · 10 trúng đòn · 11 độn thổ */
const SINS={pride:{n:'Kiêu Ngạo',c:'#facc15',f:3},wrath:{n:'Phẫn Nộ',c:'#ef4444',f:4},greed:{n:'Tham Lam',c:'#d97706',f:5},envy:{n:'Đố Kỵ',c:'#22c55e',f:6},lust:{n:'Dục Vọng',c:'#d946ef',f:7},glut:{n:'Phàm Ăn',c:'#f97316',f:8},sloth:{n:'Lười Biếng',c:'#cbd5e1',f:9}};
const SIN_PAIRS=[['sloth','wrath'],['glut','pride'],['greed','lust'],['envy','sloth'],['wrath','glut']];
const SIN_Y=FLOOR-76;
function sinZ(z){G.sz.push(Object.assign({t0:.6,t1:.4,hit:true},z))}
function sinZones(dt){
 const pl=P.x-pw()/2,pr=P.x+pw()/2,pt=P.y-ph(),pb=P.y;
 for(const z of G.sz){
  if(z.t0>0){z.t0-=dt;continue}
  z.t1-=dt;if(z.vx)z.x+=z.vx*dt;
  if(pr>z.x&&pl<z.x+z.w&&pb>z.y&&pt<z.y+z.h){if(z.fn)z.fn(z,dt);else if(z.slow){P.slow=Math.max(P.slow,.3)}else if(z.hit)hurt(dmgOf(G.round))}}
 G.sz=G.sz.filter(z=>z.t1>0);
}
function sinPick(sn){
 const r=G.round;let c;
 do{c=r>=6?pick(SIN_PAIRS).slice():[pick(Object.keys(SINS))];if(c.length>1&&Math.random()<.5)c.reverse()}while(c[0]===sn.last);
 sn.last=c[0];return c;
}
/* Khóa góc: xích từ mép tường gần người chơi nhất */
function sinChain(){const left=P.x<450;sinZ({k:'chain',x:left?WL:WR-64,y:FLOOR-260,w:64,h:260,t0:.5,t1:.35,hit:true,c:'#d97706'});}
/* Sàn lửa: Phẫn Nộ đốt sàn ở nửa xa người chơi */
function sinFire(){const far=P.x<450?WR-200:WL;sinZ({k:'fire',x:far,y:FLOOR-22,w:200,h:22,t0:.4,t1:1.4,hit:true,c:'#ef4444'});}
const SK={
 pride(b,a,dt,r){
  b.x+=(450-b.x)*Math.min(1,3*dt);b.y+=(96-b.y)*Math.min(1,3*dt);
  const n=r>=8?3:2;a.s=a.s||0;
  while(a.s<n&&a.t>.8+a.s*1.3){const d=a.s%2?-1:1;a.s++;
   sinZ({k:'band',x:d>0?-240:W,y:FLOOR-50,w:240,h:18,tx:0,tw:W,t0:.55,t1:2.3,vx:d*520,c:'#facc15'})}
  a.cd=(a.cd||0)-dt;
  if(a.t>.8&&a.cd<=0&&P.y<FLOOR-34){a.cd=1.3;sinZ({k:'pillar',x:P.x-28,y:0,w:56,h:FLOOR,t0:.5,t1:.3,c:'#fde047'})}
  return a.t>.8+(n-1)*1.3+3;
 },
 wrath(b,a,dt,r){
  b.y+=(SIN_Y-b.y)*Math.min(1,8*dt);
  if(!a.s&&a.t>.5){a.s=1;a.N=7+Math.min(3,Math.floor(r/4));G.shake=.5;beep(90,.3,.1,'sawtooth');
   for(const d of[-1,1])for(let i=1;i<=a.N;i++){const x=b.x+d*i*62;if(x<WL||x>WR||i%4===0)continue;
    sinZ({k:'fire',x:x-24,y:FLOOR-92,w:48,h:92,t0:.45+i*.16,t1:.55,c:'#ef4444'})}}
  return a.s&&a.t>.5+a.N*.16+1.1;
 },
 greed(b,a,dt,r){
  const sn=b.sn;b.y+=(SIN_Y-b.y)*Math.min(1,8*dt);
  if(!a.s&&a.t>.6){a.s=1;a.pull=1.7;sn.ch={x:P.x,y:FLOOR-6};beep(200,.15,.06,'square')}
  if(a.pull>0){a.pull-=dt;sn.ch.y=FLOOR-6;const d=Math.sign(b.x-P.x);
   if(P.dash>0){a.pull=0;popText('Thoát!',P.x,P.y-70,'#fbbf24')}
   else if(Math.abs(b.x-P.x)<56){a.pull=0;hurt(dmgOf(r))}
   else if(P.frozen<=0&&P.para<=0)P.x=clamp(P.x+d*230*dt,WL+pw()/2,WR-pw()/2);
   sn.ch.x=P.x}else sn.ch=null;
  a.sh=(a.sh||0)-dt;
  if(a.t>.3&&a.t<2.9&&a.sh<=0){a.sh=.34;const x=a.k=!a.k?rnd(WL+20,WR-20):clamp(P.x+rnd(-90,90),WL+20,WR-20);G.bullets.push({type:'sinshard',x,y:-10,vx:0,vy:260+r*6,r:8})}
  return a.t>3.2;
 },
 envy(b,a,dt,r){
  const sn=b.sn;
  if(a.t<.4){b.vis=1-a.t/.4;sn.fr=11}
  else if(a.t<.8){if(!a.m){a.m=1;b.x=clamp(P.x-P.face*150,70,830);b.y=SIN_Y}b.vis=(a.t-.4)/.4;sn.fr=11}
  else{const tx=clamp(P.x-P.face*150,70,830);b.x+=clamp(tx-b.x,-200*dt,200*dt);b.y+=(SIN_Y-b.y)*Math.min(1,8*dt)}
  a.v=(a.v||0);
  if(a.t>.9+a.v*.5&&a.v<5){a.v++;const sp=380+r*8,ang=Math.atan2(P.y-ph()/2-(b.y-20),P.x-b.x),m=r>=7?1:0;
   for(let i=-m;i<=m;i++){const q=ang+i*.2;G.bullets.push({type:'sinspike',x:b.x,y:b.y-20,vx:Math.cos(q)*sp,vy:Math.sin(q)*sp,r:7})}
   if(a.v===1||(r>=7&&a.v===3))G.bullets.push({type:'sinshade',x:P.x,y:P.y-26,vx:0,vy:0,r:15,lag:1.1,life:2.6})}
  return a.t>3.7;
 },
 lust(b,a,dt,r){
  b.x+=(450-b.x)*Math.min(1,4*dt);b.y+=(SIN_Y-b.y)*Math.min(1,8*dt);
  a.th=(a.th||0)+dt*2.4;a.e=(a.e||0)-dt;
  if(a.t>.6&&a.t<3.2&&a.e<=0){a.e=.11;a.n=(a.n||0)+1;const arms=2+(r>=5?1:0)+(r>=9?1:0),sp=150+(a.n%2)*40;
   for(let k=0;k<arms;k++){const q=a.th+k*6.283/arms;G.bullets.push({type:'sinfire',x:b.x,y:b.y-24,vx:Math.cos(q)*sp,vy:Math.sin(q)*sp,r:7})}}
  return a.t>3.4;
 },
 glut(b,a,dt,r){
  b.y+=(SIN_Y-b.y)*Math.min(1,8*dt);
  if(!a.s){a.s=1;a.x=pick([130,450,770]);sinZ({k:'maw',x:a.x-80,y:FLOOR-130,w:160,h:130,t0:.9,t1:.3,c:'#f97316'})}
  if(!a.p&&a.t>1.3){a.p=1;for(let i=-1;i<=1;i++){const x=a.x+i*100;if(x<WL||x>WR)continue;sinZ({k:'acid',x:x-45,y:FLOOR-16,w:90,h:16,t0:.2,t1:3.4,c:'#84cc16'})}}
  return a.t>1.6;
 },
 sloth(b,a,dt,r){
  b.y+=(SIN_Y-b.y)*Math.min(1,8*dt);
  if(!a.s){a.s=1;const L=P.x<450;sinZ({k:'slow',x:L?0:450,y:0,w:450,h:FLOOR,t0:.6,t1:4,hit:false,slow:true,c:'#94a3b8'});
   const n=r>=6?3:2;for(let i=0;i<n;i++)G.bullets.push({type:'sinorb',x:(i+.5)*W/n+rnd(-60,60),y:-40-i*90,vx:rnd(-18,18),vy:62,r:34})}
  return a.t>1.6;
 }
};
function sinAI(b,dt){
 if(G.timeStop>0)return;
 /* Cầu hắc ám (Lười Biếng): hút nhẹ người chơi về phía boss */
 if(G.pull&&P.lo_stable){G.pull=null}
 if(G.pull){if(G.pull.w>0)G.pull.w-=dt;else G.pull.t-=dt;if(G.pull.t<=0)G.pull=null;else if(G.pull.w<=0&&G.mode==='playing'&&!P.frozen){P.x+=clamp(G.pull.x-P.x,-130*dt,130*dt);P.x=clamp(P.x,WL+pw()/2,WR-pw()/2)}}
 const r=G.round,sn=b.sn||(b.sn={m:'in',t:0,cur:[],act:{},last:'',ht:0,fr:0});
 b.hr=64;sinZones(dt);
 sn.ht-=dt;if(sn.ht<=0){sn.ht=.05;G.hist.push({t:G.t,x:P.x,y:P.y});if(G.hist.length>60)G.hist.shift()}
 sn.t-=dt;b.vis=1;sn.fr=Math.floor(G.t*1.6)%2;
 if(sn.m==='in'){b.y=Math.min(SIN_Y,b.y+300*dt);if(b.t>1.6){sn.m='wait';sn.t=.8}}
 else if(sn.m==='wait'){b.y+=(SIN_Y-b.y)*Math.min(1,6*dt);if(sn.t<=0){sn.cur=sinPick(sn);sn.m='tel';sn.t=(r>=6?.9:1.1)*(b.enr?.75:1)}}
 else if(sn.m==='tel'){if(sn.t<=0){sn.m='cast';sn.act={};for(const k of sn.cur)sn.act[k]={t:0};if(sn.cur.includes('greed'))sinChain();if(sn.cur.includes('wrath'))sinFire();if(sn.cur.includes('sloth'))G.pull={x:b.x,t:1.2,w:.5}}}
 else if(sn.m==='cast'){
  let done=true;
  for(const k of sn.cur){const a=sn.act[k];if(a.done)continue;a.t+=dt;if(SK[k](b,a,dt,r))a.done=true;else done=false}
  if(sn.fr<11)sn.fr=SINS[sn.cur[0]].f;
  if(done){sn.m='mv';sn.mv=null;sn.ch=null}
 }else if(sn.m==='mv')sinMove(b,sn,dt,r);
 b.fr=b.hit>0?10:sn.fr;
}
function sinMove(b,sn,dt,r){
 const end=()=>{sn.m='wait';sn.t=Math.max(.9,2-.07*r)*(b.enr?.75:1)};
 if(sn.mv===null){sn.mv=(r>=3&&Math.random()<.5)?'dash':'sink';sn.ph=0;sn.t=sn.mv==='dash'?.7:.45;
  sn.dest=P.x<450?pick([620,780]):pick([120,280]);
  if(sn.mv==='dash')sinZ({k:'dashtel',x:Math.min(b.x,sn.dest)-30,y:FLOOR-70,w:Math.abs(sn.dest-b.x)+60,h:70,t0:.7,t1:.01,hit:false,c:'#ef4444'})}
 b.y+=(SIN_Y-b.y)*Math.min(1,8*dt);
 if(sn.mv==='sink'){
  sn.fr=11;
  if(sn.ph===0){b.vis=Math.max(0,sn.t/.45);if(sn.t<=0){sn.ph=1;sn.t=.4;b.x=sn.dest}}
  else{b.vis=1-Math.max(0,sn.t/.4);if(sn.t<=0){b.vis=1;end()}}
 }else{
  sn.fr=2;
  if(sn.ph===0){if(sn.t<=0)sn.ph=1}
  else{const d=Math.sign(sn.dest-b.x)||1;b.x+=d*820*dt;if(Math.abs(P.x-b.x)<50&&P.y>FLOOR-72)hurt(dmgOf(G.round));if((sn.dest-b.x)*d<=0){b.x=sn.dest;end()}}
 }
}
function drawSinZ(){
 for(const z of G.sz||[]){
  ctx.save();const tel=z.t0>0;
  if(tel){const x=z.tx!==undefined?z.tx:z.x,w=z.tw!==undefined?z.tw:z.w;
   ctx.globalAlpha=.14+.1*Math.sin(G.t*20);ctx.fillStyle=z.c;
   if(z.k==='maw'){ctx.beginPath();ctx.ellipse(z.x+z.w/2,z.y+z.h/2,z.w/2*(1-z.t0/1.2),z.h/2*(1-z.t0/1.2),0,0,7);ctx.fill()}else ctx.fillRect(x,z.y,w,z.h);
   ctx.globalAlpha=.7;ctx.strokeStyle=z.c;ctx.lineWidth=2;if(z.k!=='maw')ctx.strokeRect(x,z.y,w,z.h)}
  else if(z.slow){ctx.globalAlpha=.22;ctx.fillStyle='#64748b';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.globalAlpha=.5;ctx.strokeStyle='#cbd5e1';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(z.x+z.w/2,FLOOR,60+((G.t*90+i*70)%210),Math.PI,0);ctx.stroke()}}
  else if(z.k==='maw'){ctx.globalAlpha=.9;ctx.fillStyle='#7c2d12';ctx.beginPath();ctx.ellipse(z.x+z.w/2,z.y+z.h/2,z.w/2,z.h/2,0,0,7);ctx.fill();ctx.fillStyle='#fff';for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(z.x+z.w/2+i*20-8,z.y+8);ctx.lineTo(z.x+z.w/2+i*20+8,z.y+8);ctx.lineTo(z.x+z.w/2+i*20,z.y+34);ctx.fill();ctx.beginPath();ctx.moveTo(z.x+z.w/2+i*20-8,z.y+z.h-8);ctx.lineTo(z.x+z.w/2+i*20+8,z.y+z.h-8);ctx.lineTo(z.x+z.w/2+i*20,z.y+z.h-34);ctx.fill()}}
  else if(z.k==='fire'){const g=ctx.createLinearGradient(0,z.y+z.h,0,z.y);g.addColorStop(0,'#fde047');g.addColorStop(.5,'#f97316');g.addColorStop(1,'rgba(239,68,68,0)');ctx.fillStyle=g;ctx.fillRect(z.x,z.y,z.w,z.h)}
  else if(z.k==='acid'){ctx.globalAlpha=.8+.15*Math.sin(G.t*6);ctx.fillStyle='#84cc16';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.fillStyle='#d9f99d';ctx.fillRect(z.x,z.y,z.w,3)}
  else{ctx.globalAlpha=.8;ctx.shadowColor=z.c;ctx.shadowBlur=16;ctx.fillStyle=z.c;ctx.fillRect(z.x,z.y,z.w,z.h);ctx.fillStyle='#fff';ctx.globalAlpha=.5;ctx.fillRect(z.x+z.w*.3,z.y,z.w*.4,z.h)}
  ctx.restore();
 }
}
function drawSin(b){
 drawSinZ();const sn=b.sn;if(!sn)return;
 if(sn.ch){ctx.save();ctx.strokeStyle='#92400e';ctx.lineWidth=4;ctx.setLineDash([10,6]);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(sn.ch.x,sn.ch.y);ctx.stroke();ctx.restore()}
 const at=b.d.atlas;ctx.save();ctx.translate(b.x,b.y);
 if(sn.m==='tel'||sn.m==='cast'){
  sn.cur.forEach((k,i)=>{const s=SINS[k],a=sn.m==='tel'?.3+.15*Math.sin(G.t*14):.14;
   ctx.globalAlpha=a;ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(0,-8,98+i*10,0,7);ctx.fill();
   if(sn.m==='tel'){ctx.globalAlpha=1;ctx.font='bold 15px Segoe UI,Arial';ctx.textAlign='center';ctx.shadowColor=s.c;ctx.shadowBlur=10;ctx.fillStyle=s.c;ctx.fillText('👺 '+s.n,0,-112-i*20)}});
 }
 ctx.globalAlpha=clamp(b.vis===undefined?1:b.vis,0,1);ctx.shadowBlur=b.enr?24:0;ctx.shadowColor='#ef4444';
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0,D=170;ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-D/2,D,D)}
 else{ctx.fillStyle='#7f1d1d';ctx.beginPath();ctx.arc(0,0,50,0,7);ctx.fill()}
 ctx.restore();
}

/* ============ TUYẾT NỮ (boss map Bão Tuyết Đỉnh Băng, ai: "yuki") ============
   Boss yếu nhất, ít chiêu nhất, thiên về khống chế. Tích tầng Sương Giá (0→5): mỗi tầng -6% tốc độ chạy, đủ 5 tầng thì đóng băng 1.8s
   (bấm nhảy/lướt liên tục để phá sớm), né sạch 3.8s thì tan dần -1 tầng/giây. Gió bão tuyết 10–12s/lần: trên không bị đẩy mạnh hơn dưới sàn.
   3 chiêu: Hơi Thở Hàn Sương (quét tầm cao → cúi, tầm thấp → nhảy) · Hoa Tuyết Trôi Gió (trôi theo gió) · Nhũ Băng Vỡ Mảnh (ưu tiên tung khi vừa bị đóng băng).
   Sprite img/bosses/ice.png (6 cột × 2 hàng, ô 192px): 0-1 lơ lửng · 2 lướt · 3 tan thành lốc · 4 gió bão · 5 phất quạt · 6 hơi thở · 7 hoa tuyết · 8 nhũ băng · 9 trừng phạt · 10 trúng đòn · 11 suy yếu */
function yWeak(){return Math.max(1,Math.ceil(dmgOf(G.round)/2))}
function yStrong(){return Math.max(1,dmgOf(G.round)-1)+(P.frozen>0?1:0)}
function addFrost(n){
 if(G.imm.ice)return;
 P.frostT=0;P.frost=(P.frost||0)+n;popText('❄️'+Math.min(3,P.frost),P.x,P.y-ph()-24,'#a5f3fc');
 if(P.frost>=3){P.frost=0;P.frozen=Math.max(P.frozen,1.6);G.yFreeze=true;burstParts(P.x,P.y-ph()/2,'#bae6fd',16);beep(300,.25,.08,'triangle');
  if(G.boss&&!G.boss.dead){const a=Math.atan2(P.y-ph()/2-G.boss.y,P.x-G.boss.x);for(let i=-1;i<=1;i++){const q=a+i*.2;G.bullets.push({type:'bshot',x:G.boss.x,y:G.boss.y,vx:Math.cos(q)*320,vy:Math.sin(q)*320,r:8})}}}
}
function frostHit(n,d){
 if(P.inv>0||G.mode!=='playing'||P.ghostT>0)return;
 const sh=P.shield;if(d>0)hurt(d);if(P.shield<sh)return;addFrost(n);
}
function breathFn(z,dt){
 z.in=(z.in||0)+dt;
 if(!z.h1){z.h1=1;frostHit(1,yWeak())}else if(z.in>.6&&!z.h2){z.h2=1;addFrost(1)}
 P.x=clamp(P.x+Math.sign(z.vx)*120*dt,WL+pw()/2,WR-pw()/2);
}
const YK={
 breath(b,a,dt,r){
  if(!a.s){a.s=1;a.hi=Math.random()<.5;a.side=P.x<450?1:-1;a.bx=a.side>0?840:60}
  b.x+=(a.bx-b.x)*Math.min(1,6*dt);b.y+=((a.hi?372:410)-b.y)*Math.min(1,6*dt);
  if(a.s===1&&a.t>.5){a.s=2;sinZ({k:'mist',x:a.side>0?W:-300,y:a.hi?FLOOR-52:FLOOR-24,w:300,h:a.hi?22:24,tx:0,tw:W,t0:.8,t1:2.3,vx:-a.side*560,c:'#a5f3fc',fn:breathFn})}
  return a.s===2&&a.t>3.6;
 },
 bloom(b,a,dt,r){
  b.x+=(450-b.x)*Math.min(1,2*dt);b.y+=(250-b.y)*Math.min(1,3*dt);
  if(!a.s&&a.t>.4){a.s=1;const n=2+(r>=5?1:0);for(let i=0;i<n;i++)G.bullets.push({type:'yukibloom',x:b.x,y:b.y,vx:0,vy:0,r:22,age:0,ph:rnd(0,6),life:7,tx:rnd(140,760),ty:rnd(350,415)})}
  return a.t>1;
 },
 icicle(b,a,dt,r){
  const d0=a.punish?.05:.5;
  b.x+=(450-b.x)*Math.min(1,2*dt);b.y+=(150-b.y)*Math.min(1,4*dt);
  if(!a.s&&a.t>d0){a.s=1;const n=a.punish?3:3+Math.min(3,Math.floor(r/4));
   for(let i=0;i<n;i++){const x=clamp(a.punish?P.x+(i-1)*70:(i?rnd(WL+30,WR-30):P.x),WL+20,WR-20);G.bullets.push({type:'yukiicicle',x,y:26,vx:0,vy:0,r:11,age:0,tel:a.punish?.5:.8,fall:false})}}
  return a.s&&a.t>d0+1.8;
 }
};
function yukiGust(b,sn,dt){
 let g=G.gust;if(!g)g=G.gust={k:null,t:0,dir:1,cd:sn.gt};
 if(g.k===null){g.cd-=dt;if(g.cd<=0){g.k='warn';g.t=1.6;g.dir=pick([-1,1]);banner('🌬️ BÃO TUYẾT '+(g.dir>0?'→':'←'))}}
 else if(g.k==='warn'){g.t-=dt;if(g.t<=0){g.k='blow';g.t=3.2}}
 else{g.t-=dt;P.x=clamp(P.x+(P.gnd?60:150)*g.dir*dt,WL+pw()/2,WR-pw()/2);if(g.t<=0){g.k=null;g.cd=rnd(10,12)*(b.enr?.75:1)}}
}
function yukiAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,sn=b.sn||(b.sn={m:'in',t:0,cur:[],act:{},last:'',fr:0,gt:rnd(7,9),pt:rnd(5,7)});
 /* Vệt sương: tồn tại 2 giây, dẫm vào thì cộng +1 tầng Sương Giá (tối đa 1 lần / 0.5 giây) */
 G.snowP=G.snowP||[];sn.pt-=dt;if(sn.pt<=0){sn.pt=rnd(5,7);G.snowP.push({x:P.x,w:120,t:2,cd:0})}
 for(const p of G.snowP){p.t-=dt;if(Math.abs(P.x-p.x)<p.w/2&&P.gnd&&G.mode==='playing'){p.cd-=dt;if(p.cd<=0){p.cd=.5;addFrost(1)}}}
 G.snowP=G.snowP.filter(p=>p.t>0);
 b.hr=58;sinZones(dt);
 P.frostT=(P.frostT||0)+dt;
 if(P.frost>0&&P.frostT>3.8){P.frostD=(P.frostD||0)+dt;if(P.frostD>=1){P.frostD=0;P.frost--;popText('❄️'+P.frost,P.x,P.y-ph()-24,'#7dd3fc')}}else P.frostD=0;
 yukiGust(b,sn,dt);
 if(G.yFreeze){G.yFreeze=false;if(sn.m!=='in'){sn.m='cast';sn.cur=['icicle'];sn.act={icicle:{t:0,punish:1}}}}
 sn.t-=dt;b.vis=1;sn.fr=Math.floor(G.t*1.6)%2;
 const g=G.gust,hov=()=>{b.y+=((300+Math.sin(G.t*1.5)*14)-b.y)*Math.min(1,4*dt)};
 if(sn.m==='in'){b.y=Math.min(300,b.y+260*dt);if(b.t>1.5){sn.m='wait';sn.t=.8}}
 else if(sn.m==='wait'){hov();if(g&&g.k)sn.fr=4;else if(b.hp/b.max<.25)sn.fr=11;
  if(sn.t<=0){let k;do{k=pick(['breath','bloom','icicle'])}while(k===sn.last);sn.last=k;sn.cur=[k];sn.m='tel';sn.t=(r>=6?.8:1)*(b.enr?.75:1)}}
 else if(sn.m==='tel'){sn.fr=({breath:6,bloom:7,icicle:8})[sn.cur[0]];if(sn.t<=0){sn.m='cast';sn.act={};for(const k of sn.cur)sn.act[k]={t:0}}}
 else if(sn.m==='cast'){
  let done=true;for(const k of sn.cur){const a=sn.act[k];if(!a||a.done)continue;a.t+=dt;if(YK[k](b,a,dt,r))a.done=true;else done=false}
  sn.fr=sn.act.icicle&&sn.act.icicle.punish?9:({breath:6,bloom:7,icicle:8})[sn.cur[0]];
  if(done){sn.m='mv';sn.mv=null}
 }else if(sn.m==='mv'){
  const end=()=>{sn.m='wait';sn.t=Math.max(1.1,2.3-.08*r)*(b.enr?.75:1)};
  if(sn.mv===null){sn.mv=Math.random()<.5?'vanish':'glide';sn.ph=0;sn.t=sn.mv==='vanish'?.4:.9;sn.dest=P.x<450?pick([620,740]):pick([160,280])}
  if(sn.mv==='vanish'){sn.fr=3;
   if(sn.ph===0){b.vis=Math.max(0,sn.t/.4);if(sn.t<=0){sn.ph=1;sn.t=.4;b.x=sn.dest;b.y=300}}
   else{b.vis=1-Math.max(0,sn.t/.4);if(sn.t<=0){b.vis=1;end()}}}
  else{sn.fr=2;b.x+=(sn.dest-b.x)*Math.min(1,4*dt);b.y+=((300-Math.sin((sn.t/.9)*3.14)*70)-b.y)*Math.min(1,6*dt);if(sn.t<=0)end()}
 }
 b.fr=b.hit>0?10:sn.fr;
}
function drawYuki(b){
 drawSinZ();const sn=b.sn;if(!sn)return;const g=G.gust;
 if(g&&g.k){ctx.save();ctx.strokeStyle='#e0f2fe';ctx.lineWidth=1.5;const w=g.k==='blow';ctx.globalAlpha=w?.5:.28;
  for(let i=0;i<46;i++){const x=(((i*97+G.t*(140+(i%5)*40)*g.dir*(w?1.6:.5))%W)+W)%W,y=(i*53+G.t*(w?30:90)*(1+i%3))%FLOOR,l=w?26:10;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-g.dir*l,y+(w?3:l));ctx.stroke()}ctx.restore()}
 if(P.frost>0){ctx.save();for(let i=0;i<5;i++){ctx.fillStyle=i<P.frost?'#7dd3fc':'rgba(148,163,184,.35)';ctx.fillRect(P.x-27+i*11,P.y-ph()-18,9,6)}ctx.restore()}
 const at=b.d.atlas;ctx.save();ctx.translate(b.x,b.y);
 if(sn.m==='tel'){ctx.globalAlpha=.22+.1*Math.sin(G.t*14);ctx.fillStyle='#a5f3fc';ctx.beginPath();ctx.arc(0,0,92,0,7);ctx.fill()}
 ctx.globalAlpha=clamp(b.vis===undefined?1:b.vis,0,1);ctx.shadowColor=b.enr?'#f87171':'#7dd3fc';ctx.shadowBlur=b.enr?22:14;
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0,D=170;ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-D/2,D,D)}
 else{ctx.fillStyle='#a5f3fc';ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill()}
 ctx.restore();
}
/* ============ SINH VẬT 000 (boss map Trạm Vũ Trụ, ai: "sv0") ============
   Mẫu vật thí nghiệm lai sinh học – cơ khí. Trọng lực thấp 80% suốt trận (nhảy cao/rơi chậm hơn).
   4 chiêu, nghỉ 1.1–2.3s giữa các lần, chỉ ghép combo từ vòng 5:
   • Cầu Axit Nảy (acid)   : 2–3 cầu nảy vòng cung giữa sàn, 2–3 nhịp rồi vỡ → luồn dưới hoặc né chỗ chạm sàn.
   • Khóa Laser Trần (laser): bám trần, tia đỏ đuổi theo bạn 0.6–0.75s, khóa 0.2s, lao chéo xuống rồi chém đuôi sát sàn (báo trước 0.4s) → nhảy.
   • Kén Ký Sinh (pods)    : 2 kén lơ lửng (vô hại), sau 2s nứt ra thả 2 ấu trùng chạy sát sàn mỗi kén → nhảy.
   • Xung Điện Đột Biến (emp, từ vòng 3): còi báo động 1s rồi 2–3 vòng sóng nở rộng có khe hở, đồng thời kích nổ sớm các kén (mỗi kén chỉ ra 1 ấu trùng).
   Combo (vòng 5+): Cầu Axit→Laser · Kén→Cầu Axit · (vòng 8+) Kén→Xung Điện.
   Sprite img/bosses/space.png (6×2, ô 192px): 0-1 lơ lửng · 2 lướt phản lực · 3 bám trần+laser · 4 vồ · 5 giương pháo · 6 bắn · 7 kén · 8 xung điện · 9 chém đuôi · 10 trúng đòn · 11 choáng */
const SV_FR={acid:5,laser:2,pods:7,emp:8,claw:6},SV_N={acid:'Cầu Axit Nảy',laser:'Khóa Laser Trần',pods:'Kén Ký Sinh',emp:'⚡ XUNG ĐIỆN ĐỘT BIẾN',claw:'Vuốt & Đuôi'},SV_C={acid:'#84cc16',laser:'#ef4444',pods:'#a3e635',emp:'#fb923c',claw:'#f97316'};
const SV={
 /* Vuốt & Đuôi: lao tới người chơi, quét vuốt lưỡi liềm tầm đầu (cúi), rồi quất đuôi sát sàn (nhảy/dash) */
 claw(b,a,dt,r){
  a.lj=a.lj||0;if(a.lj<3&&a.t>=.3+a.lj*.32){a.lj++;a.lx=P.x;}
  if(a.lj>0&&a.lj<=3&&a.lx!==undefined&&a.t<.3+3*.32){b.x+=(a.lx-b.x)*Math.min(1,12*dt);a.fr=2}
  if(a.t<.3){a.fr=2;return false}
  if(!a.c1){a.c1=1;const base=Math.atan2(P.y-ph()/2-b.y,P.x-b.x),sp=260+r*6;for(let i=-2;i<=2;i++){const q=base+i*.16;G.bullets.push({type:'bshot',x:b.x,y:b.y,vx:Math.cos(q)*sp,vy:Math.sin(q)*sp,r:8})}beep(300,.1,.05,'square')}
  if(a.t>=.75&&!a.c2){a.c2=1;const d=P.x<b.x?-1:1;G.bullets.push({type:'bshot',x:b.x,y:FLOOR-14,vx:d*(320+r*8),vy:0,r:9});beep(220,.1,.05,'square')}
  a.fr=a.t<.75?6:5;
  return a.t>1.3;
 },
 acid(b,a,dt,r){
  if(!a.s){a.s=1;a.side=P.x<450?1:-1;a.bx=a.side>0?790:110;a.n=0;a.cnt=r>=5?4:r>=3?3:2;a.fl=0}
  b.x+=(a.bx-b.x)*Math.min(1,5*dt);b.y+=(300-b.y)*Math.min(1,5*dt);
  a.fl-=dt;a.fr=a.fl>0?6:5;
  if(a.n<a.cnt&&a.t>.5+a.n*.4){const k=a.n++,dir=-a.side;a.fl=.25;
   /* nhắm cú chạm sàn đầu tiên vào chỗ người chơi đang đứng (các cầu sau lệch ±60 để chặn đường chạy) */
   const x0=b.x+dir*40,y0=b.y-10,vy0=-140,c=y0-(FLOOR-15),tt=(-vy0+Math.sqrt(vy0*vy0-1800*c))/900,
    tx=clamp(P.x+(k===0?0:(k%2?60:-60)),WL+20,WR-20);
   G.bullets.push({type:'svacid',x:x0,y:y0,vx:clamp((tx-x0)/tt,-470,470),vy:vy0,r:15,age:0,bn:0,mx:r<3?2:3});beep(340,.07,.05,'square')}
  return a.n>=a.cnt&&a.t>.5+a.cnt*.4+.4;
 },
 laser(b,a,dt,r){
  const lk=r<4?.55:.45;
  if(!a.s){a.s=1;a.bx=P.x<450?780:120;a.fr=2}
  if(a.s===1){b.x+=(a.bx-b.x)*Math.min(1,7*dt);b.y+=(84-b.y)*Math.min(1,7*dt);if(a.t>.55){a.s=2;a.t2=0;a.fr=3}}
  else if(a.s===2){a.t2+=dt;b.lz={x:b.x,y:b.y,tx:P.x,ty:P.y-ph()/2,k:a.t2/lk,lock:0};if(a.t2>=lk){a.s=3;a.t3=0;beep(900,.08,.06,'square')}}
  else if(a.s===3){a.t3+=dt;b.lz.lock=1;
   if(a.t3>=.15){a.s=4;let dx=b.lz.tx-b.x,dy=b.lz.ty-b.y,L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;if(dy<.3){dy=.3;const q=Math.hypot(dx,dy);dx/=q;dy/=q}a.ux=dx;a.uy=dy;a.fr=4;beep(160,.2,.08,'sawtooth')}}
  else if(a.s===4){const sp=1100+r*20;b.x+=a.ux*sp*dt;b.y+=a.uy*sp*dt;
   if(!a.hit&&Math.hypot(b.x-P.x,b.y-(P.y-ph()/2))<44+pw()/2){a.hit=1;hurt(dmgOf(G.round))}
   if(b.y>=FLOOR-48||b.x<WL+40||b.x>WR-40){b.x=clamp(b.x,WL+40,WR-40);b.y=Math.min(b.y,FLOOR-48);a.s=5;a.lt=a.t;a.fr=9;b.lz=null;
    sinZ({k:'slash',x:clamp(b.x-190,WL,WR-380),y:FLOOR-64,w:380,h:64,t0:.35,t1:.24,c:'#a3e635'});burstParts(b.x,FLOOR,'#a3e635',10)}}
  else if(a.s===5&&r>=3&&!a.s2&&a.t>a.lt+.5){a.s2=1;a.fr=4;sinZ({k:'slash',x:clamp(P.x-130,WL,WR-260),y:FLOOR-64,w:260,h:64,t0:.4,t1:.22,c:'#a3e635'})}
  return a.s===5&&a.t>a.lt+(r>=3?1.3:.9);
 },
 pods(b,a,dt,r){
  b.x+=(450-b.x)*Math.min(1,3*dt);b.y+=(230-b.y)*Math.min(1,4*dt);a.fr=7;
  if(!a.s&&a.t>.4){a.s=1;const xs=[clamp(P.x+rnd(-90,90),120,780),rnd(120,780)];if(r>=4)xs.push(P.x<450?rnd(520,780):rnd(120,380));
   for(const x of xs)G.bullets.push({type:'svpod',x:b.x,y:b.y,vx:0,vy:0,r:16,age:0,ph:rnd(0,6),life:1.7,tx:x,ty:rnd(190,280)});beep(300,.1,.05,'triangle')}
  return a.t>.9;
 },
 emp(b,a,dt,r){
  b.x+=(450-b.x)*Math.min(1,3*dt);b.y+=(240-b.y)*Math.min(1,4*dt);a.fr=8;
  if(!a.s){a.s=1;a.n=0;a.ring=r>=4?3:2;a.bp=0}
  if(a.t<.9){G.svA=Math.max(G.svA,.2);a.bp-=dt;if(a.bp<=0){a.bp=.33;a.al=!a.al;beep(a.al?880:660,.12,.06,'square')}}
  if(a.n<a.ring&&a.t>=.9+a.n*.65){const k=a.n++;
   if(k===0)for(const q of G.bullets)if(q.type==='svpod'){q.one=true;q.life=q.age}
   let gap;
   if(k===0){const th=Math.atan2(P.y-ph()/2-b.y,P.x-b.x),off=rnd(1,1.35);gap=th+(P.x<450?-1:P.x>450?1:pick([-1,1]))*off}
   else gap=a.gp+rnd(-.3,.3);
   gap=clamp(gap,.45,2.7);a.gp=gap;
   G.bullets.push({type:'svring',x:b.x,y:b.y,vx:0,vy:0,r:0,noHit:true,age:0,rad:40,sp:235,gap,gw:r>=6?.4:.45});beep(180,.18,.07,'sawtooth');G.shake=Math.max(G.shake||0,.12)}
  return a.n>=a.ring&&a.t>.9+(a.ring-1)*.65+.5;
 }
};
/* ============ NHÀ CÁI BÓNG ĐÊM (boss map Sòng Bạc Ánh Đèn, ai: "casino") ============
   Ẩn mình trên không, luân phiên 3 chiêu: Phi Bài (card) · Xúc Xắc Gian Lận (dice) · Mưa Jackpot (coin).
   Sau mỗi chiêu dịch sang vị trí khác và nghỉ 1.2–2.6 giây tùy vòng.
   Khung sprite (img/bosses/casino.png, ô 128px, 6 cột × 2 hàng):
   0 lơ lửng · 2 lướt ngang · 4 chuẩn bị chiêu · 5 phóng bài · 7 thả xúc xắc · 8 mưa xu · 10 trúng đòn */
const CS_WHEEL=[{k:'cyan',w:3,n:'⚡ Ô Tốc Độ: Nhà Cái nhanh hơn 7 giây'},{k:'gold',w:3,n:'💰 Ô Nhân Đôi x2: chiêu kế tiếp gấp đôi'},{k:'red',w:2,n:'🔥 ALL-IN: chiêu kế tiếp gấp đôi'},{k:'grey',w:1,n:'🎡 Kẹt máy: Nhà Cái khựng lại 1.5 giây'}];
function casinoPickWheel(){let s=CS_WHEEL.reduce((a,x)=>a+x.w,0),p=Math.random()*s;for(const x of CS_WHEEL){p-=x.w;if(p<0)return x}return CS_WHEEL[0]}
/* Quạt Bài Laze: 3–5 lá bài xòe nan quạt nhắm vào người chơi */
function casinoFan(b,n){const base=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*.17;G.bullets.push({type:'cardlaser',x:b.x,y:b.y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,r:8,rot:0})}}
/* Bài Át Boomerang: bay ngang đầu (ép cúi), chạm tường thì hạ thấp và quay lại sát sàn (ép nhảy) */
function casinoBoom(b,n){const left=b.x<W/2;for(let i=0;i<n;i++)setTimeout(()=>{if(G.boss&&!G.boss.dead&&G.mode==='playing')G.bullets.push({type:'boomerang',x:(i%2===0)===left?WL+18:WR-18,y:190,vx:(i%2===0)===left?380:-380,vy:0,r:18,rot:0,bounced:false})},i*700)}
/* Mưa Jackpot: mỗi hàng xu có một khe trống để luồn lách */
function casinoRain(n){for(let row=0;row<n;row++)setTimeout(()=>{if(!G.boss||G.boss.dead||G.mode!=='playing')return;const gap=Math.floor(rnd(0,(WR-WL)/40-3));for(let x=WL+20,i=0;x<=WR-20;x+=40,i++){if(i===gap||i===gap+1)continue;const c=makeBullet('coin');c.x=x;c.y=-10-row*18;G.bullets.push(c)}},row*650)}
/* Xúc Xắc Gian Lận: mặt ngửa khi dừng quyết định hướng tia */
function diceFire(b,out){G.firePatch=G.firePatch||[];G.firePatch.push({x:b.x,w:70,t:1.5,cd:0});const add=a=>out.push({type:'diceray',x:b.x,y:b.y-b.r,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:6});
 if(b.v===2){add(0);add(Math.PI)}
 else if(b.v===4){for(const a of[-Math.PI/4,-3*Math.PI/4,Math.PI/4,3*Math.PI/4])add(a)}
 else if(b.v===6){for(let i=0;i<6;i++)add(i*Math.PI/3)}}
function casinoCast(b,k,r,cnt){
 const rep=(n,f)=>{for(let i=0;i<n;i++)setTimeout(()=>{if(G.boss&&!G.boss.dead&&G.mode==='playing')f()},i*260)};
 if(k==='cards')casinoFan(b,Math.min(7,cnt));
 else if(k==='dice')rep(Math.min(4,cnt),()=>spawnType('dice'));
 else if(k==='coin')casinoRain(Math.min(4,cnt));
 else casinoBoom(b,Math.min(4,cnt));
}

/* ============ NỮ HOÀNG SÀO ZOMBIE (boss map Thành Phố Z, ai: "zombie") ============
   Không di chuyển, không đánh trực tiếp. Chu kỳ: phát sáng báo hiệu -> thả 3-4 bọc trứng (nở thành Zombie sau 1.4s)
   -> mỗi 3 chu kỳ phun bào tử (chạm = nhiễm độc chậm; chạm zombie = tiến hóa thành Giáp) -> mỗi 4 chu kỳ Tiến Hóa toàn sân.
   Lớp Giáp Sinh Thể: boss miễn sát thương, chỉ lộ điểm yếu 1.6 giây ngay sau khi thả trứng. */
function zombieAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,z=b.zm||(b.zm={m:'in',t:0,cool:3.5,cyc:0,weak:0,fr:0});
 b.hr=60;b.vis=1;
 if(z.m==='in'){b.y=Math.min(112,b.y+180*dt);if(b.t>1.2)z.m='run'}
 else b.y+=((112+Math.sin(G.t*1.4)*6)-b.y)*Math.min(1,4*dt);
 let mine=0,alive=0;for(const x of G.bullets){if(x.dead)continue;if(x.type==='zdreg'||x.type==='ztank'||x.type==='zbounce')mine++;if(ZOMBIE_HP[x.type])alive++}
 /* Lớp Giáp Sinh Thể: còn bất kỳ zombie/trứng/túi sào nào thì Nữ Hoàng miễn sát thương; diệt sạch mới lộ điểm yếu */
 b.shield=alive>0||z.m==='in';
 if(z.prevAlive>0&&alive===0&&z.m!=='in'){z.cool=Math.max(z.cool,3.2);banner('💥 Hết zombie! Bắn Nữ Hoàng!');G.bannerT=1.6;beep(700,.12,.07,'triangle')}
 z.prevAlive=alive;
 if(z.m==='run'){z.cool-=dt;z.fr=b.shield?0:10;z.weak=b.shield?0:1;if(z.cool<=0){z.m='tel';z.t=.8;z.fr=2}}
 else if(z.m==='tel'){z.t-=dt;z.fr=2;if(z.t<=0){z.m='run';z.cyc++;z.cool=(b.enr?.65:1)*rnd(4.6,5.6);
   const n=(r>=6?4:3)+(b.enr?1:0),xs=[WL+50,WR-50,rnd(WL+150,WR-150),rnd(WL+150,WR-150)];
   if(mine<10)for(let i=0;i<n;i++)G.bullets.push({type:'zegg',x:xs[i%4],y:FLOOR-14,vx:0,vy:0,r:14,age:0,hatch:Math.random()<.6?'zdreg':'zbounce'});
   z.weak=1.6;z.fr=3;beep(180,.12,.06,'sawtooth');banner('🥚 Nữ Hoàng thả bọc trứng!');G.bannerT=1.5;
   if(z.cyc%3===0)for(let i=0;i<4;i++)G.bullets.push({type:'spore',x:b.x+(i-1.5)*60,y:b.y+30,vx:0,vy:0,r:8,age:0});
   if(z.cyc%4===0)zombieSurge(b,r);
   if(z.cyc%6===0&&G.bullets.filter(x=>x.type==='brood').length<2)G.bullets.push({type:'brood',x:rnd(WL+120,WR-120),y:FLOOR-22,vx:0,vy:0,r:22,age:0,hp:6});
   if(b.enr&&!z.gol&&z.cyc>=2){z.gol=1;G.bullets.push({type:'zgol',x:b.x<W/2?WR-60:WL+60,y:FLOOR-26,vx:0,vy:0,r:26,age:0,hp:12,sp:30,sweepT:3.5})}
   if(z.cyc%3===0)banner('☣️ Phun Bào Tử!');
 }}
 /* Người chơi chạm vào bọc trứng để phá trước khi nở (không mất máu) */
 for(const q of G.bullets){if(q.type==='zegg'&&!q.dead&&Math.abs(q.x-P.x)<pw()/2+16&&Math.abs((FLOOR-14)-(P.y-ph()/2))<ph()/2+16){q.dead=true;popText('🥚 Phá trứng!',q.x,FLOOR-40,'#bef264');burstParts(q.x,FLOOR-14,'#84cc16',10);beep(500,.08,.04,'square')}}
 for(const s of G.bullets){if(s.type!=='spore'||s.dead)continue;
   if(!P.ghostT&&Math.abs(s.x-P.x)<26&&Math.abs(s.y-(P.y-ph()/2))<ph()/2+8){s.dead=true;P.slow=Math.max(P.slow||0,2.5);popText('☣️ Nhiễm độc',P.x,P.y-ph()-30,'#a3e635')}
   for(const q of G.bullets){if((q.type==='zdreg'||q.type==='zbounce')&&!q.dead&&Math.hypot(q.x-s.x,q.y-s.y)<22){s.dead=true;if(q.type==='zdreg'){q.type='ztank';q.sp=40;q.r=20;q.life=16;q.hp=4}else{q.evo=1}popText('🧟 Tiến hóa',q.x,q.y-30,'#84cc16');burstParts(q.x,q.y,'#84cc16',8);break}}}
}
/* Số đạn cần bắn trúng để hạ gục từng loại (đạn người chơi) */
const ZOMBIE_HP={zegg:1,zdreg:2,zbounce:1,ztank:4,zgol:12,brood:6,jclone:6,larva:2};
function zGoliathDown(b){
 /* Lõi năng lượng độc ném ngược: Nữ Hoàng mất 15% máu */
 if(b&&!b.dead){b.hp=Math.max(1,b.hp-b.max*.15);banner('💥 Lõi Độc phản đòn: Nữ Hoàng mất 15% máu!');G.bannerT=2.5;beep(90,.4,.1,'sawtooth')}
}
function zombieSurge(b,r){
 for(const q of G.bullets){if(q.type==='zdreg'){q.type='ztank';q.sp=40;q.r=20;q.life=16;q.hp=4}else if(q.type==='zbounce'){q.evo=1}}
 banner('🧬 TIẾN HÓA TOÀN SÂN!');G.bannerT=2.5;beep(120,.5,.1,'sawtooth');burstParts(b.x,b.y,'#a3e635',24);
}
/* Sprite zombie: img/zombies.png, ô 64px, 6 cột × 4 hàng (0 trứng, 2–5 Thường, 6–11 Nhảy/Nổ, 12–17 Giáp, 18–23 Goliath) */
const ZS=new Image();ZS.src='img/zombies.png';
function drawZSprite(b){
 if(!ZS.complete||!ZS.naturalWidth){ctx.fillStyle='#4d7c0f';ctx.beginPath();ctx.arc(0,0,b.r||12,0,7);ctx.fill();return}
 const a=b.age||0;let f=0,s=64;
 if(b.type==='zegg'){f=a<.9?0:1;s=56}
 else if(b.type==='brood'){f=0;s=84}
 else if(b.type==='zdreg'){f=3+(Math.floor(a*5)%2)}
 else if(b.type==='ztank'){f=13+(Math.floor(a*3)%2);s=84}
 else if(b.type==='zbounce'){f=(b.y<FLOOR-b.r-3)?8:6}
 else if(b.type==='zgol'){f=19+(Math.floor(a*2)%2);s=104}
 else if(b.type==='gsweep'){f=21;s=96}
 ctx.save();
 if(P.x<b.x&&b.type!=='brood'&&b.type!=='zegg')ctx.scale(-1,1);
 ctx.drawImage(ZS,(f%6)*64,Math.floor(f/6)*64,64,64,-s/2,-s+10,s,s);
 ctx.restore();
}
function drawZombie(b){
 const at=b.d.atlas,z=b.zm||{};
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*3)*4);
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;ctx.drawImage(at,(f%6)*128,Math.floor(f/6)*128,128,128,-80,-80,160,160)}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill()}
 if(z.m==='tel'){const k=1-z.t/.8;ctx.globalAlpha=.6*k;ctx.strokeStyle='#fde047';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,40+k*90,0,7);ctx.stroke()}
 if(b.shield&&z.m!=='in'){ctx.globalAlpha=.35+.15*Math.sin(G.t*6);ctx.strokeStyle='#bef264';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,64,0,7);ctx.stroke()}
 ctx.restore();
}

/* ============ CTHULHU (boss map Vô Quang Hải Vực, ai: "cthulhu") ============
   Trấn thủ trên bệ đá. Phase 1: Đập Xúc Tu → Quét Xúc Tu (liên kết) · Đạn Hư Không → Xúc Tu Đất (liên kết) · Xúc Tu Đất.
   Phase 2 (dưới 50% máu): Gầm Sóng Âm → Tia Hủy Diệt (liên kết). Sau mỗi đòn có khoảng nghỉ để phản công. */
const CTH_FR={idle:[0,1,2,1],hurt:3,slam:6,slamHit:9,sweep:13,charge:15,spray:16,burrow:17,roar:18,laser:19,down:20};
function cthAct(b,cs,name){cs.act=name;cs.at=0;cs.hit=false;cs.fire=false}
function cthulhuAI(b,dt){
 if(G.timeStop>0)return;
 sinZones(dt);
 const r=G.round,cs=b.cs||(b.cs={m:'in',t:0,cd:2.2,act:null,at:0,fire:false,ph:1,follow:null,last:''});
 b.hr=70;b.vis=1;b.x+=(450-b.x)*Math.min(1,3*dt);
 if(cs.m==='in'){b.y=Math.min(FLOOR-96,b.y+160*dt);if(b.t>1.2)cs.m='run'}
 else b.y+=((FLOOR-96+Math.sin(G.t*1.2)*4)-b.y)*Math.min(1,4*dt);
 if(cs.ph===1&&b.hp/b.max<.5){cs.ph=2;cs.act='roar';cs.at=0;cs.fire=false;banner('🌊 CỔ THẦN THỨC TỈNH!');G.bannerT=2.5;beep(90,.6,.12,'sawtooth')}
 const sp=(b.enr?1.15:1);
 if(cs.act){
  cs.at+=dt;const a=cs.act,t=cs.at;
  if(a==='slam'){
   if(t>=.6&&!cs.fire){cs.fire=true;for(const d of[-1,1])G.bullets.push({type:'ink',x:b.x+d*60,y:FLOOR-14,vx:d*(340+r*8),vy:0,r:10});burstParts(b.x,FLOOR-4,'#5eead4',14);beep(110,.2,.1,'square')}
   if(t>=.9){cs.act=null;cs.next=(cs.ph===2&&Math.random()<.5)?'slam':'sweep'}
  }else if(a==='sweep'){
   if(t>=.5&&!cs.fire){cs.fire=true;const d=P.x<b.x?-1:1;G.bullets.push({type:'gsweep',x:b.x,y:FLOOR-22,vx:d*(380+r*6),vy:0,r:16,age:0})}
   if(t>=.9){cs.act=null}
  }else if(a==='spray'){
   if(t>=.8&&!cs.fire){cs.fire=true;const base=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);const nn=cs.ph===2?7:5;for(let i=0;i<nn;i++){const q=base+(i-(nn-1)/2)*.2;G.bullets.push({type:'ink',x:b.x,y:b.y-30,vx:Math.cos(q)*(320+r*7),vy:Math.sin(q)*(320+r*7),r:10})}beep(520,.1,.05,'triangle')}
   if(t>=1.1){cs.act=null;cs.next='burrow'}
  }else if(a==='burrow'){
   if(!cs.fire){cs.fire=true;sinZ({k:'burrow',x:P.x-34,y:FLOOR-80,w:68,h:80,t0:.9,t1:.45,hit:true,c:'#a78bfa'})}
   if(t>=1.5){cs.act=null;if(cs.ph===2)cs.next='spray'}
  }else if(a==='roar'){
   if(t>=.6&&!cs.fire){cs.fire=true;for(let i=0;i<10;i++){const q=i*Math.PI/5;G.bullets.push({type:'ink',x:b.x,y:b.y,vx:Math.cos(q)*260,vy:Math.sin(q)*260,r:8})}burstParts(b.x,b.y,'#a78bfa',20)}
   if(t>=1){cs.act=null;cs.next='laser'}
  }else if(a==='laser'){
   if(t>=.8&&!cs.fire){cs.fire=true;sinZ({k:'laser',x:WL,y:P.y-14,w:WR-WL,h:26,t0:0,t1:.5,hit:true,c:'#c084fc'});beep(700,.4,.1,'sawtooth')}
   if(t>=1.6){cs.act=null}
  }
  if(!cs.act){
   const nx=cs.next;cs.next=null;
   if(nx){cthAct(b,cs,nx);cs.follow=null}
   else cs.cd=Math.max(1.1,2.4-.05*r)*(b.enr?.8:1)*sp;
  }
 }else{
  cs.cd-=dt;
  if(cs.cd<=0){
   const ks=cs.ph===1?['slam','spray','burrow']:['slam','spray','burrow','roar'];
   let k;do{k=pick(ks)}while(k===cs.last&&ks.length>1);cs.last=k;
   cthAct(b,cs,k);
  }
 }
 b.fr=b.hit>0?CTH_FR.hurt:(cs.act==='slam'?(cs.at<.6?CTH_FR.slam:CTH_FR.slamHit):cs.act==='sweep'?CTH_FR.sweep:cs.act==='spray'?(cs.at<.8?CTH_FR.charge:CTH_FR.spray):cs.act==='burrow'?CTH_FR.burrow:cs.act==='roar'?CTH_FR.roar:cs.act==='laser'?CTH_FR.laser:CTH_FR.idle[Math.floor(G.t*3)%4]);
}
function drawCth(b){
 const at=b.d.atlas;
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*2)*4);
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;{const _C=b.d.fw||128,_D=b.d.fw?208:192;ctx.drawImage(at,(f%6)*_C,Math.floor(f/6)*_C,_C,_C,-_D/2,-_D/2,_D,_D)}}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,60,0,7);ctx.fill()}
 ctx.restore();
}

/* ============ BÁ TƯỚC HUYẾT NGUYỆT (boss map Lâu Đài Huyết Nguyệt, ai: "vampire") ============
   Dịch chuyển bằng sương máu tới gần người chơi → Vuốt Máu (lao tới, quét 3 đạn, hút máu nếu trúng)
   → Đàn Dơi (dơi đuổi theo người chơi) → Lưỡi Máu (phóng dao máu nhắm vào người chơi).
   Dưới 50% máu: Huyết Bộc (vòng sóng máu toàn sân) và Kết Ấn Huyết Nguyệt (hồi máu khi không bị trúng đòn). */
const VAM_FR={idle:[0,2],cup:1,claw:3,sword:[7,8,9],mist:13,mistB:14,bats:15,proj:16,trap:17,orb:18,moon:19,hurt:4,defeat:20,cape:12};
/* Dây Hút Máu: nối boss với người chơi 3 giây; người chơi phải lướt ra xa (>260 px) để đứt dây.
   Mỗi giây rút 10 máu người chơi và hồi 1% máu cho boss. Bẫy hoa hồng: dẫm vào thì chậm và boss hồi 4% máu. */
function vamTether(b,cs,dt){
 if(cs.tether){
  cs.tether.t-=dt;cs.tether.tick-=dt;
  const d=Math.hypot(P.x-b.x,(P.y-ph()/2)-b.y);
  if(d>260){cs.tether=null;popText('💨 Đứt dây!',P.x,P.y-ph()-30,'#f87171');beep(600,.1,.05,'triangle');return}
  if(cs.tether.t<=0){cs.tether=null;return}
  if(cs.tether.tick<=0){cs.tether.tick=1;hurt(1);b.hp=Math.min(b.max,b.hp+b.max*.01);popText('🩸 -10',P.x,P.y-ph()-10,'#dc2626')}
 }
 for(const q of G.bullets){
  if(q.type!=='rose'||q.dead||q.hit)continue;
  if(Math.abs(q.x-P.x)<30&&Math.abs((FLOOR-10)-P.y)<40&&P.gnd){q.hit=1;q.dead=true;P.slow=Math.max(P.slow||0,2);b.hp=Math.min(b.max,b.hp+b.max*.04);popText('🌹 Hút máu!',P.x,P.y-ph()-30,'#f43f5e');burstParts(q.x,q.y,'#be123c',10)}
 }
}
function vamAct(b,cs,name){cs.act=name;cs.at=0;cs.fire=false;cs.done=false}
function vampireAI(b,dt){
 if(G.timeStop>0)return;
 const cs0=b.cs;if(cs0)vamTether(b,cs0,dt);
 const r=G.round,cs=b.cs||(b.cs={m:'in',t:0,cd:2.0,act:null,at:0,fire:false,ph:1,next:null,last:'',noHitT:0,mistX:b.x,mistA:0,hitP:false});
 b.hr=60;b.vis=1;
 if(cs.m==='in'){b.y=Math.min(FLOOR-112,b.y+160*dt);if(b.t>1.2){cs.m='run';b.y=FLOOR-112}}
 else b.y+=((FLOOR-112+Math.sin(G.t*1.6)*4)-b.y)*Math.min(1,4*dt);
 if(cs.ph===1&&b.hp/b.max<.5){cs.ph=2;banner('🌑 KẾT ẤN HUYẾT NGUYỆT!');G.bannerT=2.5;beep(120,.5,.1,'sawtooth');vamAct(b,cs,'blast')}
 /* Kết Ấn: khi không bị trúng đòn trong 3 giây, hồi máu chậm */
 if(cs.ph===2){cs.noHitT=(b.hit>0)?0:(cs.noHitT||0)+dt;if(cs.noHitT>3){b.hp=Math.min(b.max,b.hp+b.max*.02*dt);b.hitRegen=true}else b.hitRegen=false}
 const sp=b.enr?1.15:1;
 if(cs.act){
  cs.at+=dt;const a=cs.act,t=cs.at;
  if(a==='tele'){
   /* sương máu: biến mất rồi hiện ra gần người chơi */
   if(t<.35){cs.mistA=t/.35}
   else if(!cs.done){cs.done=true;const side=P.x<W/2?1:-1;b.x=clamp(P.x+side*150,WL+60,WR-60);cs.mistA=0}
   if(t>.35+.25)cs.mistA=0;
   if(t>=.6){cs.act=null;cs.next='claw'}
  }else if(a==='claw'){
   if(t<.45){}
   else if(!cs.fire){cs.fire=true;const d=P.x<b.x?-1:1;b.x=clamp(b.x+d*-60,WL+60,WR-60);
    for(let i=0;i<3;i++){const y=[P.y-ph()-6,P.y-ph()/2,FLOOR-22][i];G.bullets.push({type:'blood',x:b.x,y,vx:(P.x-b.x>0?1:-1)*(360+r*8),vy:0,r:9})}
    beep(360,.12,.06,'sawtooth');burstParts(b.x,b.y,'#dc2626',10);cs.hitP=false}
   if(t>=.9){cs.act=null;cs.next=cs.ph===2&&Math.random()<.5?'blast':(cs.ph===2?'bats':'bats')}
  }else if(a==='bats'){
   if(!cs.fire){cs.fire=true;for(let i=0;i<(cs.ph===2?6:4);i++)setTimeout(()=>{if(G.boss&&!G.boss.dead&&G.mode==='playing')G.bullets.push({type:'vbat',x:b.x+(Math.random()-.5)*60,y:b.y-40,vx:0,vy:0,r:9,age:0,life:4.5})},i*220);beep(260,.2,.05,'square')}
   if(t>=1.2){cs.act=null;cs.next='proj'}
  }else if(a==='proj'){
   if(t>=.5&&!cs.fire){cs.fire=true;const base=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);for(let i=-1;i<=1;i++){const q=base+i*.22;G.bullets.push({type:'blood',x:b.x,y:b.y-20,vx:Math.cos(q)*(340+r*6),vy:Math.sin(q)*(340+r*6),r:8})}beep(480,.1,.05,'triangle')}
   if(t>=.9){cs.act=null}
  }else if(a==='orbs'){
   /* Cầu Máu Chuỗi: 3 (pha 2: 5) huyết cầu uốn lượn tỏa ra như quạt; sau ~1.0 giây mỗi quả nổ thành 6 (pha 2: 8) đạn máu nhỏ */
   if(t>=.55&&!cs.fire){cs.fire=true;const n=cs.ph===2?5:3,base=Math.atan2(P.y-ph()/2-b.y,P.x-b.x),spd=250+r*5;
    for(let i=0;i<n;i++){const q=base+(i-(n-1)/2)*.34,ux=Math.cos(q),uy=Math.sin(q);
     G.bullets.push({type:'vorb',x:b.x,y:b.y-16,vx:ux*spd,vy:uy*spd,ux,uy,r:11,age:0,ph:i*1.3,wv:55,life:.95+i*.05,n:cs.ph===2?8:6,rot:Math.random()*6.28})}
    burstParts(b.x,b.y,'#dc2626',10);beep(300,.14,.06,'sawtooth')}
   if(t>=1.1){cs.act=null}
  }else if(a==='siphon'){
   if(t>=.5&&!cs.fire){cs.fire=true;cs.tether={t:3,tick:1};banner('🩸 Dây Hút Máu!');G.bannerT=1.5;beep(200,.3,.08,'sawtooth')}
   if(t>=.9){cs.act=null;cs.next='tele'}
  }else if(a==='roses'){
   if(t>=.5&&!cs.fire){cs.fire=true;for(let i=0;i<3;i++){G.bullets.push({type:'rose',x:clamp(P.x+(i-1)*70+(Math.random()-.5)*30,WL+30,WR-30),y:FLOOR-10,vx:0,vy:0,r:14,age:0,life:6})}beep(330,.15,.05,'triangle')}
   if(t>=1){cs.act=null}
  }else if(a==='blast'){
   if(t>=.7&&!cs.fire){cs.fire=true;const nb=cs.ph===2?16:12;for(let i=0;i<nb;i++){const q=i*Math.PI*2/nb;G.bullets.push({type:'blood',x:b.x,y:b.y,vx:Math.cos(q)*260,vy:Math.sin(q)*260,r:10})}burstParts(b.x,b.y,'#b91c1c',24);beep(90,.5,.12,'sawtooth')}
   if(t>=1.2){cs.act=null;cs.next='tele'}
  }
 }
 if(!cs.act){
  if(cs.next){const nx=cs.next;cs.next=null;vamAct(b,cs,nx)}
  else{cs.cd-=dt;if(cs.cd<=0){
   const ks=cs.ph===1?['tele','bats','proj','claw','siphon','roses','orbs']:['tele','claw','bats','blast','siphon','roses','orbs'];
   let k;do{k=pick(ks)}while(k===cs.last&&Math.random()<.6);cs.last=k;
   cs.cd=Math.max(1.0,2.1-.05*r)*(b.enr?.8:1)*sp;vamAct(b,cs,k);
  }}
 }
 b.mistA=cs.mistA||0;
 b.fr=b.hit>0?VAM_FR.hurt:(cs.act==='tele'?(cs.at<.35?VAM_FR.mist:VAM_FR.mistB):cs.act==='claw'?(cs.at<.45?VAM_FR.sword[0]:VAM_FR.claw):cs.act==='bats'?VAM_FR.bats:cs.act==='proj'?VAM_FR.proj:cs.act==='blast'?VAM_FR.cape:cs.act==='siphon'?VAM_FR.cape:cs.act==='roses'?VAM_FR.trap:cs.act==='orbs'?VAM_FR.orb:(cs.ph===2&&b.hitRegen?VAM_FR.moon:VAM_FR.idle[Math.floor(G.t*2)%2]));
}
function drawVamp(b){
 const at=b.d.atlas;
 if(b.cs&&b.cs.tether){ctx.save();ctx.strokeStyle='#dc2626';ctx.lineWidth=3;ctx.shadowColor='#dc2626';ctx.shadowBlur=10;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(b.x,b.y-20);ctx.lineTo(P.x,P.y-ph()/2);ctx.stroke();ctx.restore()}
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*2)*3);
 if(b.hitRegen||(b.cs&&b.cs.ph===2)){const g=ctx.createRadialGradient(0,-20,10,0,-20,110);g.addColorStop(0,'rgba(220,38,38,'+(.25+.1*Math.sin(G.t*4))+')');g.addColorStop(1,'rgba(220,38,38,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-20,110,0,7);ctx.fill()}
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;ctx.globalAlpha=1-(b.mistA||0)*.8;{const _C=b.d.fw||128,_D=b.d.fw?208:192;ctx.drawImage(at,(f%6)*_C,Math.floor(f/6)*_C,_C,_C,-_D/2,-_D/2,_D,_D)}}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,50,0,7);ctx.fill()}
 ctx.restore();
}

/* ============ TÀN THẦN (boss map Thần Vẫn Chi Địa, ai: "tanthan") ============
   Thần cổ đại tàn phế, 3 giai đoạn theo máu. Sprite img/bosses/tanthan.png (ô 288px, 6 cột):
   0-2 đứng · 3 sẵn sàng · 4 tụ lực · 5 chạy · 6 lao · 7 nhảy · 8 lôi nổ(FX) · 9 giơ búa · 10 đập búa · 11 rút kiếm · 12 kiếm+búa · 13 vung búa · 14 chém kiếm · 15 chém lớn
   · 16 mở tay · 17 phóng mâu · 18 mâu(FX) · 19 cầm mâu · 20 tia lôi(FX) · 21 cuồng nộ · 22 đập đá · 23 trúng đòn · 24 gục.
   P1 Thần Khu (100→60%): Búa. Nội tại: hiệu lực khống chế giảm 80%. Thần Phạt (dịch chuyển trước mặt, đập: trúng chính diện x2 sát thương, đứng gần bị lôi tê liệt).
        Thần Lực Gia Trì: mỗi đòn đánh thường +1 tầng (tối đa 3): đẩy lùi mạnh hơn, Thần Phạt nhanh hơn và rộng hơn.
   P2 Thần Kiếm (<60%): thêm Kiếm. Ấn Phán Xét: mỗi lần trúng đòn +1 ấn, đủ 5 ấn trừ 2% máu tối đa. Thần Kiếm: chuỗi 3 đòn quét (thấp → cao → rộng).
   P3 Phạt Thiên Mâu (<30%): thêm Mâu — duy nhất 1 ngọn, không thể phá hủy, xuyên vách ra vách khác rồi truy đuổi, càng lâu càng nhanh và đau.
   Combo: Thần Phạt Liên Hoàn (P1) · Phán Xét Thần Kiếm (P2) · Thiên Phạt Giáng Thế (P3). */
const TK_C=288,TK_Y=FLOOR-85;
const TK_FR={idle:[0,1,2],idle2:[11,12],ready:3,charge:4,run:5,dash:6,leap:7,over:9,smash:10,draw:11,up:12,swing:13,ssw:14,big:15,open:16,throw:17,carry:19,rage:21,rock:22,hurt:23,dead:24};
function tkInit(){return{t:0,ph:1,cd:1.6,comboCD:4.5,last:'',lastCombo:'',sk:[],combo:null,face:-1,pose:null,vis:1,fx:[],warn:[],stack:0,stackT:0,seal:0,sp:null,swordOn:false,forceLau:false}}
function tkFx(cs,k,x,y,dur,sc){cs.fx.push({k,x,y,t:0,dur,sc})}
function tkWarn(cs,w){w.t=0;cs.warn.push(w)}
function tkHurt(b,cs,d){
 const h0=G.hp;hurt(d);
 if(G.hp<h0){
  if(cs.ph>=2){cs.seal++;popText('☯ Ấn '+Math.min(5,cs.seal)+'/5',P.x,P.y-ph()-36,'#fbbf24');
   if(cs.seal>=5){cs.seal=0;const m=Math.max(1,Math.round((P.hpCap||300)*.02));G.hp=Math.max(1,G.hp-m);popText('⚖️ Phán Xét -'+m,P.x,P.y-ph()-58,'#f87171');G.flash=.3;G.shake=Math.max(G.shake,.35);beep(120,.3,.1,'sawtooth')}}
  return true}
 return false}
const TKS={
 basic(b,cs,a,dt,r){   /* đòn đánh thường: lao tới, giơ búa, đập — đẩy lùi, +1 tầng Thần Lực Gia Trì */
  const F=a.fast?.72:1;
  if(a.p===undefined){a.p=0;a.t=0}
  a.t+=dt;
  if(a.p===0){cs.pose='dash';const d=P.x-b.x;cs.face=d>=0?1:-1;
   if(Math.abs(d)>120&&a.t<.9){b.x=clamp(b.x+cs.face*470*dt,WL+50,WR-50);return false}
   a.p=1;a.t=0;a.R=100*(1+.1*cs.stack);tkWarn(cs,{type:'circle',x:b.x+cs.face*60,y:FLOOR,r:a.R,dur:(.5-.04*cs.stack)*F,c:'#f59e0b',k:'basic'});return false}
  if(a.p===1){cs.pose='over';cs.face=P.x>=b.x?1:-1;if(a.t>=(.5-.04*cs.stack)*F){a.p=2;a.t=0;
    const cx=b.x+cs.face*60;cs.pose='smash';G.shake=Math.max(G.shake,.3);beep(110,.25,.09,'sawtooth');tkFx(cs,'burst',cx,FLOOR,.4,.55);
    if(G.mode==='playing'&&!P.ghostT&&Math.abs(P.x-cx)<a.R&&P.y>FLOOR-110){if(tkHurt(b,cs,dmgOf(r)))ttKnock(Math.sign(P.x-b.x)||cs.face,420+170*cs.stack)}
    cs.stack=Math.min(3,cs.stack+1);cs.stackT=8;if(cs.stack>1)popText('⚡ Thần Lực Gia Trì x'+cs.stack,b.x,b.y-120,'#fde047')}
   return false}
  cs.pose='smash';return a.t>=.35*F},
 phat(b,cs,a,dt,r){   /* Thần Phạt: dịch chuyển tới trước mặt mục tiêu rồi đập 1 chùy */
  const F=a.fast?.75:1,S=1+.12*cs.stack;
  if(a.p===undefined){a.p=0;a.t=0}
  a.t+=dt;
  if(a.p===0){cs.pose='charge';cs.vis=Math.max(0,1-a.t/.28);
   if(a.t>=.28){const fx=P.face||1;let x=P.x+fx*90;if(x<WL+60||x>WR-60)x=P.x-fx*90;b.x=clamp(x,WL+60,WR-60);cs.face=P.x>=b.x?1:-1;a.cx=b.x+cs.face*55;burstParts(b.x,FLOOR-60,'#fde047',14);beep(520,.12,.08,'square');
    a.p=1;a.t=0;a.T=Math.max(.34,.66-.08*cs.stack)*F;
    tkWarn(cs,{type:'circle',x:a.cx,y:FLOOR,r:200*S,dur:a.T,c:'#a855f7',k:'phat'});tkWarn(cs,{type:'circle',x:a.cx,y:FLOOR,r:80*S,dur:a.T,c:'#ef4444',k:'phat'})}
   return false}
  if(a.p===1){cs.vis=Math.min(1,a.t/.15);cs.pose='over';if(a.t>=a.T){a.p=2;a.t=0;cs.pose='smash';cs.vis=1;
    G.shake=Math.max(G.shake,.55);G.flash=Math.max(G.flash||0,.2);beep(70,.4,.1,'sawtooth');tkFx(cs,'burst',a.cx,FLOOR,.55,1.1);tkFx(cs,'spark',a.cx,FLOOR-60,.5,1.0);
    if(G.mode==='playing'&&!P.ghostT&&P.y>FLOOR-80){
     const d=Math.abs(P.x-a.cx);
     if(d<80*S){tkHurt(b,cs,dmgOf(r)*2);popText('💥 x2',P.x,P.y-ph()-18,'#fbbf24')}
     else if(d<200*S){P.root=Math.max(P.root||0,.9);popText('⚡ Tê liệt',P.x,P.y-ph()-18,'#c084fc');burstParts(P.x,P.y-ph()/2,'#c084fc',10)}}}
   return false}
  cs.pose='smash';return a.t>=.45*F},
 kiem(b,cs,a,dt,r){   /* Thần Kiếm: phóng to kiếm, chuỗi 3 đòn quét (thấp → cao → rộng) */
  const F=a.fast?.75:1;
  if(a.p===undefined){a.p=0;a.t=0;a.i=0;a.seq=cs.ph>=3?['wide','low','high'].sort(()=>Math.random()-.5):['low','high','wide']}
  a.t+=dt;const T=(.66-.05*a.i)*F;
  if(a.p===0){cs.pose='up';cs.face=P.x>=b.x?1:-1;a.ty=a.seq[a.i];a.p=1;a.t=0;
   const x0=b.x,x1=b.x+cs.face*290;
   if(a.ty==='low')tkWarn(cs,{type:'rect',x0:Math.min(x0,x1),x1:Math.max(x0,x1),y0:FLOOR-42,y1:FLOOR,dur:T,c:'#ef4444',k:'kiem'});
   else if(a.ty==='high')tkWarn(cs,{type:'rect',x0:Math.min(x0,x1),x1:Math.max(x0,x1),y0:FLOOR-250,y1:FLOOR-60,dur:T,c:'#f59e0b',k:'kiem'});
   else tkWarn(cs,{type:'circle',x:b.x,y:FLOOR,r:310,dur:T,c:'#a855f7',k:'kiem',tall:true});
   popText(a.ty==='low'?'⬆️ NHẢY':a.ty==='high'?'⬇️ ĐỨNG THẤP':'💨 LƯỚT',b.x,b.y-130,'#fde68a');return false}
  if(a.p===1){cs.pose='up';if(a.t>=T){a.p=2;a.t=0;cs.pose=a.ty==='low'?'ssw':a.ty==='high'?'swing':'big';
    G.shake=Math.max(G.shake,.4);beep(a.ty==='wide'?90:200,.2,.09,'sawtooth');cs.slash={ty:a.ty,x:b.x,f:cs.face,t:0};
    const x0=b.x,x1=b.x+cs.face*290,lo=Math.min(x0,x1),hi=Math.max(x0,x1),px=P.x;
    if(G.mode==='playing'&&!P.ghostT){let hit=false;
     if(a.ty==='low')hit=px>lo&&px<hi&&P.y>FLOOR-42;
     else if(a.ty==='high')hit=px>lo&&px<hi&&P.y<FLOOR-55&&P.y>FLOOR-260;
     else hit=Math.abs(px-b.x)<310&&P.y>FLOOR-210&&!(P.dash>0);
     if(hit)tkHurt(b,cs,dmgOf(r))}
    b.x=clamp(b.x+cs.face*70,WL+50,WR-50)}
   return false}
  cs.pose=a.ty==='low'?'ssw':a.ty==='high'?'swing':'big';
  if(a.t>=.22*F){a.i++;if(a.i>=3)return true;a.p=0;a.t=0}
  return false},
 lau(b,cs,a,dt,r){   /* Phạt Thiên Mâu: phóng ngọn mâu duy nhất (nếu chưa có) */
  if(cs.sp)return true;
  a.t+=dt;cs.pose='throw';cs.face=P.x>=b.x?1:-1;
  if(a.t>=.6){const sx=b.x+cs.face*70,sy=b.y-30;cs.sp={x:sx,y:sy,ang:Math.atan2(P.y-ph()/2-sy,P.x-sx),age:0,hitCD:.8,warn:null,trail:[]};cs.pose='open';beep(300,.3,.1,'sawtooth');banner('🔱 Phạt Thiên Mâu xuất thế — không thể phá hủy!');G.bannerT=2.4;return true}
  return false}
};
const TK_COMBOS=[
 {n:'Thần Phạt Liên Hoàn',ph:1,steps:[{k:'phat'},{k:'basic',a:{fast:true}}]},
 {n:'Phán Xét Thần Kiếm',ph:2,steps:[{k:'phat'},{k:'kiem',a:{fast:true}}]},
 {n:'Thiên Phạt Giáng Thế',ph:3,steps:[{k:'kiem'},{k:'phat',a:{fast:true}},{k:'basic',a:{fast:true}}]}
];
function tkTick(b,cs,dt,r){
 for(const w of cs.warn)w.t+=dt;cs.warn=cs.warn.filter(w=>w.t<w.dur+.12);
 for(const f of cs.fx)f.t+=dt;cs.fx=cs.fx.filter(f=>f.t<f.dur);
 if(cs.slash){cs.slash.t+=dt;if(cs.slash.t>.3)cs.slash=null}
 if(cs.stack>0){cs.stackT-=dt;if(cs.stackT<=0)cs.stack=0}
 /* Phạt Thiên Mâu: duy nhất 1 ngọn, tăng tốc theo thời gian, xuyên vách */
 const S=cs.sp;if(!S)return;
 S.age+=dt;S.hitCD=Math.max(0,S.hitCD-dt);
 if(S.warn){S.warn.t-=dt;if(S.warn.t<=0){S.x=S.warn.x;S.y=S.warn.y;S.ang=Math.atan2(P.y-ph()/2-S.y,P.x-S.x);S.warn=null;S.trail=[];beep(560,.12,.07,'sawtooth');burstParts(S.x,S.y,'#fde047',10)}return}
 const sp=Math.min(740,330+S.age*8);
 const want=Math.atan2(P.y-ph()/2-S.y,P.x-S.x);let da=want-S.ang;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;const tr=.7*dt;S.ang+=Math.max(-tr,Math.min(tr,da));
 S.x+=Math.cos(S.ang)*sp*dt;S.y+=Math.sin(S.ang)*sp*dt;S.sp=sp;
 S.trail.push({x:S.x,y:S.y});if(S.trail.length>9)S.trail.shift();
 if(S.x<WL||S.x>WR||S.y<26||S.y>FLOOR){
  const w=S.x<WL?'L':S.x>WR?'R':S.y<26?'T':'B',w2=pick(['L','R','T','B'].filter(q=>q!==w));let nx,ny;
  if(w2==='L'){nx=WL+2;ny=rnd(90,FLOOR-40)}else if(w2==='R'){nx=WR-2;ny=rnd(90,FLOOR-40)}else if(w2==='T'){nx=rnd(WL+90,WR-90);ny=28}else{nx=rnd(WL+90,WR-90);ny=FLOOR-4}
  burstParts(clamp(S.x,WL,WR),clamp(S.y,26,FLOOR),'#a855f7',8);S.warn={x:nx,y:ny,t:.6};S.x=-999;S.y=-999;return}
 if(G.mode==='playing'&&S.hitCD<=0&&!P.ghostT){
  const ux=Math.cos(S.ang),uy=Math.sin(S.ang),px=P.x,py=P.y-ph()/2;let q=0;
  for(const k of[-60,-30,0,30,60]){if(Math.hypot(S.x+ux*k-px,S.y+uy*k-py)<18+pw()*.4){q=1;break}}
  if(q){S.hitCD=1.1;tkHurt(b,cs,Math.min(5,dmgOf(r)+Math.min(2,Math.floor(S.age/22))));burstParts(px,py,'#fde047',10)}}
}
function tkStart(cs,k,a){cs.sk.push(Object.assign({k,t:0},a||{}))}
function tanthanAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.cs||(b.cs=tkInit());cs.t+=dt;b.hr=72;b.y=TK_Y;
 if(!cs.in){cs.in=true;b.x=P.x<W/2?WR-180:WL+180;cs.face=P.x>=b.x?1:-1}
 const pc=b.hp/b.max;
 if(cs.ph<2&&pc<.6){cs.ph=2;cs.swordOn=true;cs.sk=[];cs.combo=null;cs.cd=1.1;cs.pose=null;banner('⚔️ THẦN KIẾM — Phase 2: Tàn Thần rút kiếm!');G.bannerT=2.6;G.flash=.35;G.shake=Math.max(G.shake,.5);beep(110,.5,.1,'sawtooth');burstParts(b.x,b.y,'#a855f7',30)}
 if(cs.ph<3&&pc<.3){cs.ph=3;cs.sk=[];cs.combo=null;cs.cd=.7;cs.forceLau=true;banner('🔱 PHẠT THIÊN MÂU — Phase 3!');G.bannerT=2.6;G.flash=.4;G.shake=Math.max(G.shake,.6);beep(90,.6,.12,'sawtooth');burstParts(b.x,b.y,'#fde047',34)}
 tkTick(b,cs,dt,r);
 if(b.t<1.2){cs.vis=Math.min(1,b.t/1.2);b.fr=TK_FR.idle[0];return}
 cs.pose=null;
 if(cs.sk.length===0&&!cs.combo){cs.face=P.x>=b.x?1:-1}
 for(const a of cs.sk)a.done=TKS[a.k](b,cs,a,dt,r);
 cs.sk=cs.sk.filter(a=>!a.done);
 const K=cs.ph===3?.8:1,gap=Math.max(.85,2.1-.07*r)*K;
 if(cs.combo){const C=cs.combo;
  if(cs.sk.length===0){C.gap-=dt;if(C.gap<=0){if(C.i>=C.def.steps.length){cs.combo=null;cs.cd=gap}else{const st=C.def.steps[C.i++];tkStart(cs,st.k,st.a);C.gap=.2}}}}
 else if(cs.sk.length===0){
  cs.comboCD-=dt;cs.cd-=dt;
  /* di chuyển bám theo người chơi khi chờ */
  if(Math.abs(P.x-b.x)>220){b.x=clamp(b.x+cs.face*85*dt,WL+50,WR-50);cs.pose='run'}
  if(cs.cd<=0){
   if(cs.forceLau&&!cs.sp){cs.forceLau=false;tkStart(cs,'lau');cs.cd=gap}
   else{
    const el=TK_COMBOS.filter(c=>c.ph<=cs.ph&&c.n!==cs.lastCombo);
    if(cs.comboCD<=0&&el.length&&Math.random()<.7){const c=pick(el.filter(q=>q.ph===cs.ph).length?el.filter(q=>q.ph===cs.ph):el);cs.combo={def:c,i:0,gap:.05};cs.lastCombo=c.n;cs.comboCD=rnd(6,8);banner('✦ Combo: '+c.n);G.bannerT=2.2}
    else{
     const ks=cs.ph===1?['basic','basic','phat']:cs.ph===2?['basic','phat','kiem','phat','kiem']:['basic','phat','kiem','kiem'];
     let k;do{k=pick(ks)}while(k===cs.last&&ks.length>1&&Math.random()<.7);cs.last=k;tkStart(cs,k);cs.cd=gap}}}}
 /* khung hình */
 const pz=cs.pose;
 b.fr=b.hit>0?TK_FR.hurt:pz?TK_FR[pz]:(cs.ph>=2?TK_FR.idle2[Math.floor(G.t*2.5)%2]:TK_FR.idle[Math.floor(G.t*3)%3]);
 if(b.fr===undefined)b.fr=0;
}
function tkCell(at,i,x,fy,s,flip,a){const cx=(i%6)*TK_C,cy=Math.floor(i/6)*TK_C;ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.translate(x,fy);if(flip)ctx.scale(-1,1);ctx.drawImage(at,cx,cy,TK_C,TK_C,-TK_C/2*s,-(TK_C-22)*s,TK_C*s,TK_C*s);ctx.restore()}
function drawTanThan(b){
 const cs=b.cs,at=b.d.atlas;if(!cs||!(at&&at.complete&&at.naturalWidth))return;
 ctx.save();
 /* vùng báo hiệu */
 for(const w of cs.warn){const u=Math.min(1,w.t/w.dur),al=(.1+.28*u)*(w.t>=w.dur?.4:1);ctx.save();ctx.globalAlpha=al;ctx.fillStyle=w.c;ctx.strokeStyle=w.c;ctx.lineWidth=2;
  if(w.type==='circle'){ctx.beginPath();if(w.tall)ctx.arc(w.x,w.y,w.r,Math.PI,0);else ctx.ellipse(w.x,w.y-4,w.r,Math.min(34,w.r*.28),0,0,7);ctx.fill();ctx.globalAlpha=Math.min(1,al*2.2);ctx.stroke()}
  else{ctx.fillRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0);ctx.globalAlpha=Math.min(1,al*2.2);ctx.strokeRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0)}
  ctx.restore()}
 /* Phạt Thiên Mâu */
 const S=cs.sp;
 if(S){
  if(S.warn){ctx.save();const k=1-S.warn.t/.6;ctx.globalAlpha=.4+.4*Math.sin(G.t*30);ctx.strokeStyle='#fde047';ctx.shadowColor='#a855f7';ctx.shadowBlur=16;ctx.lineWidth=3;ctx.beginPath();ctx.arc(S.warn.x,S.warn.y,16+30*k,0,7);ctx.stroke();ctx.beginPath();ctx.arc(S.warn.x,S.warn.y,8,0,7);ctx.stroke();ctx.restore()}
  else{
   ctx.save();for(let i=0;i<S.trail.length;i++){ctx.globalAlpha=(i+1)/S.trail.length*.35;ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(S.trail[i].x,S.trail[i].y,3+i*.4,0,7);ctx.fill()}ctx.restore();
   ctx.save();ctx.translate(S.x,S.y);ctx.rotate(S.ang);ctx.shadowColor='#fde047';ctx.shadowBlur=18;
   const cx=(18%6)*TK_C,cy=Math.floor(18/6)*TK_C,w=250,h=70,k=.62;ctx.drawImage(at,cx+16,cy+206,w,h,-w*k/2,-h*k/2,w*k,h*k);ctx.restore()}}
 /* boss */
 const fl=cs.face<0,fy=b.y+85;
 if(cs.ph>=3){ctx.save();ctx.globalAlpha=.25+.12*Math.sin(G.t*9);ctx.fillStyle='#fde047';ctx.shadowColor='#a855f7';ctx.shadowBlur=30;ctx.beginPath();ctx.ellipse(b.x,fy-6,70,12,0,0,7);ctx.fill();ctx.restore()}
 tkCell(at,b.fr||0,b.x,fy,.95,fl,clamp(cs.vis,0,1)*(b.shield?.7:1));
 /* nhát chém kiếm */
 if(cs.slash){const sl=cs.slash,u=sl.t/.3;ctx.save();ctx.globalAlpha=1-u;
  if(sl.ty==='wide'){ctx.strokeStyle='#e9d5ff';ctx.lineWidth=14*(1-u)+2;ctx.shadowColor='#a855f7';ctx.shadowBlur=20;ctx.beginPath();ctx.arc(sl.x,FLOOR-30,60+u*250,Math.PI,0);ctx.stroke()}
  else{const y=sl.ty==='low'?FLOOR-22:FLOOR-150,x0=sl.x,x1=sl.x+sl.f*290*(.4+u*.6);const g=ctx.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(168,85,247,0)');g.addColorStop(1,'rgba(253,224,71,.9)');ctx.strokeStyle=g;ctx.lineWidth=18*(1-u)+3;ctx.lineCap='round';ctx.shadowColor='#a855f7';ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y+(sl.ty==='low'?0:-20));ctx.stroke()}
  ctx.restore()}
 /* hiệu ứng nổ lôi */
 for(const f of cs.fx){const u=f.t/f.dur,cell=f.k==='burst'?8:20;ctx.save();ctx.globalAlpha=1-u*u;const cx=(cell%6)*TK_C,cy=Math.floor(cell/6)*TK_C,s=f.sc*(.6+.5*u);ctx.drawImage(at,cx,cy,TK_C,TK_C,f.x-TK_C*s/2,f.y-(TK_C-22)*s,TK_C*s,TK_C*s);ctx.restore()}
 /* Thần Lực Gia Trì + Ấn Phán Xét */
 if(cs.stack>0){ctx.save();ctx.globalAlpha=.7;ctx.fillStyle='#fde047';ctx.font='bold 13px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('⚡'.repeat(cs.stack),b.x,b.y-110);ctx.restore()}
 if(cs.ph>=2&&cs.seal>0&&G.mode==='playing'){ctx.save();for(let i=0;i<5;i++){ctx.globalAlpha=.9;ctx.fillStyle=i<cs.seal?'#fbbf24':'rgba(255,255,255,.2)';ctx.strokeStyle='#92400e';ctx.beginPath();ctx.arc(P.x-28+i*14,P.y-ph()-12,5,0,7);ctx.fill();ctx.stroke()}ctx.restore()}
 ctx.restore();
}
/* ============ KẺ ĐÓI KHÁT TRI THỨC (Thư Viện Toàn Tri) — không chia phase ============ */
const KD_C=384;
const KD_FR={idle:[0,1,2],dash:3,slam:4,summon:5,cast:6,chargeA:7,chargeB:8,point:9,beam:10,boom:11,hurt:12,hurt2:13,kneel:14,dead:15,book:16,glyph:17};
const KD_SRC=[
 {k:'kiep',n:'Thiên Kiếp Thượng Nhân',c:'#facc15',e:'⚡'},
 {k:'dao',n:'Truy Phong Đao Khách',c:'#38bdf8',e:'🗡️'},
 {k:'doc',n:'Ngũ Độc Lão Nhân',c:'#84cc16',e:'☠️'},
 {k:'sa',n:'Pharaoh Cổ Đại',c:'#f59e0b',e:'🏺'},
 {k:'tinh',n:'Tinh Linh Vương',c:'#34d399',e:'🌿'},
 {k:'bong',n:'Bồng Lai Kiếm Tiên',c:'#e0e7ff',e:'🗡️'}];
function kdInit(){return{t:0,cd:1.8,comboCD:5,quizCD:16,sk:[],combo:null,face:-1,pose:null,books:[],fx:[],warn:[],zones:[],beam:null,last:'',lastCombo:'',qWait:false,in:false,orbit:0}}
function kdHurt(d){const h=G.hp;hurt(d);return G.hp<h}
function kdWarn(cs,w){w.t=0;cs.warn.push(w)}
function kdFx(cs,k,x,y,dur,sc){cs.fx.push({k,x,y,t:0,dur,sc})}
/* Một cuốn sách "Tri Thức Là Sức Mạnh": mượn chiêu của boss khác */
function kdFire(cs,bk,r){
 const s=bk.src,x=bk.x,y=bk.y;
 if(s.k==='kiep'){kdFx(cs,'bolt',bk.lx,0,.35,1);G.shake=Math.max(G.shake,.3);beep(160,.2,.08,'sawtooth');
  if(G.mode==='playing'&&!P.ghostT&&Math.abs(P.x-bk.lx)<38)kdHurt(dmgOf(r)+1)}
 else if(s.k==='dao'){kdFx(cs,'slashline',bk.dir,FLOOR-40,.3,1);beep(240,.12,.08,'square');
  if(G.mode==='playing'&&!P.ghostT&&P.y>FLOOR-66)kdHurt(dmgOf(r))}
 else if(s.k==='doc'){cs.zones.push({x,r:95,t:0,dur:2.4,tick:.0,c:'#84cc16'});kdFx(cs,'puff',x,FLOOR,.5,1);beep(200,.15,.07,'triangle');
  if(G.mode==='playing'&&!P.ghostT&&P.y>FLOOR-70&&Math.abs(P.x-x)<95)kdHurt(dmgOf(r))}
 else if(s.k==='sa'){for(let i=0;i<2;i++){const b=makeBullet('homing');b.x=x+(i?24:-24);b.y=y;b.vy=60;G.bullets.push(b)}beep(300,.1,.06,'triangle')}
 else if(s.k==='tinh'){for(let i=0;i<7;i++){const b=makeBullet('orb'),a=i/7*6.283+bk.t,sp=190;b.x=x;b.y=y;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.bounce=1;G.bullets.push(b)}beep(520,.12,.06,'sine')}
 else if(s.k==='bong'){for(let i=0;i<7;i++){const b=makeBullet('rain');b.x=clamp(x+(i-3)*30,WL+8,WR-8);b.y=y;b.vy=Math.max(b.vy,320);G.bullets.push(b)}beep(700,.1,.06,'sine')}
 burstParts(x,y,s.c,14)}
const KDS={
 sach(b,cs,a,dt,r){  /* Tri Thức Là Sức Mạnh: triệu hồi sách, mỗi cuốn bung 1 chiêu ngẫu nhiên của boss khác */
  if(a.p===undefined){a.p=0;a.t=0;a.n=r<=4?3:r<=9?4:5;a.F=a.fast?.75:1}
  a.t+=dt;
  if(a.p===0){cs.pose='summon';
   if(a.t>=.55*a.F){a.p=1;a.t=0;
    const pool=KD_SRC.slice().sort(()=>Math.random()-.5);
    for(let i=0;i<a.n;i++){const src=pool[i%pool.length],tx=WL+110+(i+.5)*(WR-WL-220)/a.n+rnd(-25,25);
     cs.books.push({src,x:b.x,y:b.y-70,tx:clamp(tx,WL+60,WR-60),ty:rnd(110,250),st:0,t:-i*.12,a:i/a.n*6.283,life:0,lx:0,dir:1,T:(.9-.015*Math.min(r,12))*a.F+i*.12})}
    beep(420,.2,.07,'triangle');popText('📚 Tri Thức Là Sức Mạnh',b.x,b.y-130,'#c4b5fd')}
   return false}
  const act=cs.books.some(q=>q.st<4);
  cs.pose='cast';return !act&&a.t>.5},
 slam(b,cs,a,dt,r){  /* lao tới, đập sách xuống đất */
  if(a.p===undefined){a.p=0;a.t=0}
  a.t+=dt;const F=a.fast?.75:1;
  if(a.p===0){cs.pose='dash';const d=P.x-b.x;cs.face=d>=0?1:-1;
   if(Math.abs(d)>140&&a.t<.9){b.x=clamp(b.x+cs.face*520*dt,WL+50,WR-50);return false}
   a.p=1;a.t=0;a.cx=b.x+cs.face*95;kdWarn(cs,{type:'circle',x:a.cx,y:FLOOR,r:125,dur:.55*F,c:'#f59e0b'});return false}
  if(a.p===1){cs.pose='dash';cs.face=P.x>=b.x?1:-1;if(a.t>=.55*F){a.p=2;a.t=0;cs.pose='slam';
    G.shake=Math.max(G.shake,.4);beep(100,.25,.1,'sawtooth');kdFx(cs,'boom',a.cx,FLOOR,.5,.8);
    if(G.mode==='playing'&&!P.ghostT&&P.y>FLOOR-90&&Math.abs(P.x-a.cx)<125)kdHurt(dmgOf(r))}
   return false}
  cs.pose='slam';return a.t>=.4*F},
 beam(b,cs,a,dt,r){  /* Tia Tri Thức: chỉ tay, vòng ma pháp, tia sét tím quét ngang */
  if(a.p===undefined){a.p=0;a.t=0;a.ty=Math.random()<.55?'low':'high'}
  a.t+=dt;const F=a.fast?.75:1,T=.8*F;
  if(a.p===0){cs.pose='point';cs.face=P.x>=b.x?1:-1;a.p=1;a.t=0;a.f=cs.face;
   const y0=a.ty==='low'?FLOOR-44:FLOOR-185,h=a.ty==='low'?44:56;
   kdWarn(cs,{type:'rect',x0:a.f>0?b.x:WL,x1:a.f>0?WR:b.x,y0:y0,y1:y0+h,dur:T,c:'#a855f7'});
   popText(a.ty==='low'?'⬆️ NHẢY':'⬇️ CÚI THẤP',b.x,b.y-130,'#ddd6fe');return false}
  if(a.p===1){cs.pose='point';if(a.t>=T){a.p=2;a.t=0;cs.pose='beam';
    const y0=a.ty==='low'?FLOOR-44:FLOOR-185,h=a.ty==='low'?44:56;
    cs.beam={x0:b.x,f:a.f,y:y0+h/2,h,t:0};G.shake=Math.max(G.shake,.35);beep(90,.35,.1,'sawtooth');
    const ex=a.f>0?WR-40:WL+40;kdFx(cs,'boom',ex,FLOOR,.5,.9);
    if(G.mode==='playing'&&!P.ghostT){const inx=a.f>0?P.x>b.x:P.x<b.x;
     const hit=a.ty==='low'?P.y>FLOOR-46:(P.y<FLOOR-58&&P.y>FLOOR-200);
     if(inx&&hit)kdHurt(dmgOf(r)+(r>=7?1:0))}}
   return false}
  cs.pose='beam';return a.t>=.4*F},
 quiz(b,cs,a,dt,r){  /* Tri Thức Ô Nhiễm: kiểm tra đột xuất — đúng không thưởng, sai mất máu */
  if(a.p===undefined){a.p=0;a.t=0;kdWarn(cs,{type:'glyph',dur:1.3,c:'#a78bfa'});popText('📖 Tri Thức Ô Nhiễm...',b.x,b.y-130,'#a78bfa');beep(220,.4,.08,'sine')}
  a.t+=dt;cs.pose=(Math.floor(a.t*8)%2)?'chargeA':'chargeB';
  if(a.t>=1.3){cs.qWait=true;cs.quizCD=rnd(22,28);startPop(true);return true}
  return false}
};
const KD_COMBOS=[
 {n:'Thư Viện Bạo Loạn',steps:[{k:'sach'},{k:'slam',a:{fast:true}}]},
 {n:'Tia Tri Thức Hủy Diệt',steps:[{k:'beam'},{k:'sach',a:{fast:true}}]},
 {n:'Ô Nhiễm Lan Tràn',steps:[{k:'quiz'},{k:'beam',a:{fast:true}},{k:'slam',a:{fast:true}}],q:true}
];
function kdTick(b,cs,dt,r){
 for(const w of cs.warn)w.t+=dt;cs.warn=cs.warn.filter(w=>w.t<w.dur+.12);
 for(const f of cs.fx)f.t+=dt;cs.fx=cs.fx.filter(f=>f.t<f.dur);
 if(cs.beam){cs.beam.t+=dt;if(cs.beam.t>.4)cs.beam=null}
 for(const z of cs.zones){z.t+=dt;z.tick-=dt;if(z.tick<=0){z.tick=.9;if(G.mode==='playing'&&!P.ghostT&&P.y>FLOOR-70&&Math.abs(P.x-z.x)<z.r&&z.t>.5)kdHurt(Math.max(1,dmgOf(r)-1))}}
 cs.zones=cs.zones.filter(z=>z.t<z.dur);
 cs.orbit+=dt;
 for(const q of cs.books){
  q.t+=dt;if(q.t<0)continue;
  if(q.st===0){q.a+=dt*5;q.x=b.x+Math.cos(q.a)*80;q.y=b.y-50+Math.sin(q.a)*50;if(q.t>=.7){q.st=1;q.t=0;q.sx=q.x;q.sy=q.y}}
  else if(q.st===1){const u=Math.min(1,q.t/.45),e=1-(1-u)*(1-u);q.x=q.sx+(q.tx-q.sx)*e;q.y=q.sy+(q.ty-q.sy)*e;
   if(u>=1){q.st=2;q.t=0;q.lx=clamp(P.x,WL+30,WR-30);q.dir=q.x<W/2?1:-1;
    const s=q.src.k;
    if(s==='kiep')kdWarn(cs,{type:'rect',x0:q.lx-38,x1:q.lx+38,y0:0,y1:FLOOR,dur:q.T,c:q.src.c});
    else if(s==='dao')kdWarn(cs,{type:'rect',x0:WL,x1:WR,y0:FLOOR-66,y1:FLOOR,dur:q.T,c:q.src.c});
    else if(s==='doc')kdWarn(cs,{type:'circle',x:q.x,y:FLOOR,r:95,dur:q.T,c:q.src.c});
    beep(380,.08,.05,'triangle')}}
  else if(q.st===2){if(q.t>=q.T){q.st=3;q.t=0;kdFire(cs,q,r)}}
  else if(q.st===3){if(q.t>=.35)q.st=4}
 }
 cs.books=cs.books.filter(q=>q.st<4||q.t<0)
}
function kdStart(cs,k,a){cs.sk.push(Object.assign({k,t:0},a||{}))}
function kdAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.cs||(b.cs=kdInit());cs.t+=dt;b.hr=70;b.y=FLOOR-85;
 if(!cs.in){cs.in=true;b.x=P.x<W/2?WR-170:WL+170;cs.face=P.x>=b.x?1:-1}
 kdTick(b,cs,dt,r);
 if(b.t<1.2){cs.vis=Math.min(1,b.t/1.2);b.fr=KD_FR.idle[0];return}
 cs.vis=1;
 if(cs.qWait){cs.qWait=false;cs.cd=1.7;cs.sk=[];if(cs.combo)cs.combo.gap=1.2}
 cs.pose=null;
 if(cs.sk.length===0&&!cs.combo)cs.face=P.x>=b.x?1:-1;
 for(const a of cs.sk)a.done=KDS[a.k](b,cs,a,dt,r);
 cs.sk=cs.sk.filter(a=>!a.done);
 const gap=Math.max(1.05,2.4-.07*r);
 cs.quizCD-=dt;
 if(cs.combo){const C=cs.combo;
  if(cs.sk.length===0){C.gap-=dt;if(C.gap<=0){if(C.i>=C.def.steps.length){cs.combo=null;cs.cd=gap}else{const st=C.def.steps[C.i++];kdStart(cs,st.k,st.a);C.gap=.25}}}}
 else if(cs.sk.length===0&&cs.books.length===0){
  cs.comboCD-=dt;cs.cd-=dt;
  if(Math.abs(P.x-b.x)>260){b.x=clamp(b.x+cs.face*70*dt,WL+50,WR-50)}
  if(cs.cd<=0){
   const canQ=cs.quizCD<=0;
   const el=KD_COMBOS.filter(c=>c.n!==cs.lastCombo&&(!c.q||canQ));
   if(cs.comboCD<=0&&el.length&&Math.random()<.7){const c=pick(el);cs.combo={def:c,i:0,gap:.05};cs.lastCombo=c.n;cs.comboCD=rnd(9,13);if(c.q)cs.quizCD=rnd(22,28);banner('✦ Combo: '+c.n);G.bannerT=2.2}
   else if(canQ&&Math.random()<.6){kdStart(cs,'quiz');cs.cd=gap}
   else{const ks=['sach','sach','slam','beam'];let k;do{k=pick(ks)}while(k===cs.last&&Math.random()<.7);cs.last=k;kdStart(cs,k);cs.cd=gap}}}
 const pz=cs.pose;
 b.fr=b.hit>0?KD_FR.hurt:pz?KD_FR[pz]:KD_FR.idle[Math.floor(G.t*3)%3];
 if(b.fr===undefined)b.fr=0;
}
function kdCell(at,i,x,fy,s,flip,a){const cx=(i%6)*KD_C,cy=Math.floor(i/6)*KD_C;ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.translate(x,fy);if(flip)ctx.scale(-1,1);ctx.drawImage(at,cx,cy,KD_C,KD_C,-KD_C/2*s,-(KD_C-22)*s,KD_C*s,KD_C*s);ctx.restore()}
function drawKd(b){
 const cs=b.cs,at=b.d.atlas;if(!cs||!(at&&at.complete&&at.naturalWidth))return;
 ctx.save();
 for(const z of cs.zones){const u=z.t/z.dur;ctx.save();ctx.globalAlpha=.35*(1-u*u);ctx.fillStyle=z.c;ctx.beginPath();ctx.ellipse(z.x,FLOOR-6,z.r,22,0,0,7);ctx.fill();ctx.restore()}
 for(const w of cs.warn){const u=Math.min(1,w.t/w.dur),al=(.1+.28*u)*(w.t>=w.dur?.4:1);ctx.save();ctx.globalAlpha=al;ctx.fillStyle=w.c;ctx.strokeStyle=w.c;ctx.lineWidth=2;
  if(w.type==='circle'){ctx.beginPath();ctx.ellipse(w.x,w.y-4,w.r,Math.min(34,w.r*.28),0,0,7);ctx.fill();ctx.globalAlpha=Math.min(1,al*2.2);ctx.stroke()}
  else if(w.type==='glyph'){ctx.globalAlpha=.5+.4*Math.sin(G.t*18);kdCell(at,KD_FR.glyph,P.x,P.y-ph()-6,.55,false,1)}
  else{ctx.fillRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0);ctx.globalAlpha=Math.min(1,al*2.2);ctx.strokeRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0)}
  ctx.restore()}
 const fl=cs.face<0,fy=b.y+85;
 /* vòng ma pháp dưới chân khi thi triển */
 if(cs.pose==='cast'||cs.pose==='summon'||cs.pose==='chargeA'||cs.pose==='chargeB'){ctx.save();ctx.globalAlpha=.3+.15*Math.sin(G.t*8);ctx.strokeStyle='#a78bfa';ctx.shadowColor='#7c3aed';ctx.shadowBlur=18;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(b.x,fy-4,90,14,0,0,7);ctx.stroke();ctx.restore()}
 kdCell(at,b.fr||0,b.x,fy,.9,fl,clamp(cs.vis,0,1)*(b.shield?.7:1));
 /* tia sét tím */
 if(cs.beam){const q=cs.beam,u=q.t/.4,x0=q.x0+q.f*40,x1=q.f>0?WR:WL;ctx.save();ctx.globalAlpha=1-u*u;
  const g=ctx.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(196,181,253,1)');g.addColorStop(1,'rgba(168,85,247,.7)');
  ctx.strokeStyle=g;ctx.shadowColor='#a855f7';ctx.shadowBlur=22;ctx.lineWidth=q.h*.5*(1-u*.6);ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(x0,q.y);
  for(let i=1;i<=14;i++){ctx.lineTo(x0+(x1-x0)*i/14,q.y+(i%2?-1:1)*rnd(4,14)*(1-u))}ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0,q.y);ctx.lineTo(x1,q.y);ctx.stroke();ctx.restore()}
 /* hiệu ứng */
 for(const f of cs.fx){const u=f.t/f.dur;ctx.save();ctx.globalAlpha=1-u*u;
  if(f.k==='boom'){const s=f.sc*(.6+.5*u);kdCell(at,KD_FR.boom,f.x,f.y,s*.8,false,1-u*u)}
  else if(f.k==='bolt'){ctx.strokeStyle='#fef08a';ctx.shadowColor='#facc15';ctx.shadowBlur=24;ctx.lineWidth=10*(1-u)+2;ctx.beginPath();let x=f.x,y=0;ctx.moveTo(x,y);while(y<FLOOR){y+=46;x=f.x+rnd(-18,18);ctx.lineTo(x,Math.min(y,FLOOR))}ctx.stroke()}
  else if(f.k==='slashline'){const dir=f.x;ctx.strokeStyle='#7dd3fc';ctx.shadowColor='#38bdf8';ctx.shadowBlur=18;ctx.lineWidth=14*(1-u)+2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(dir>0?WL:WR,f.y);ctx.lineTo(dir>0?WL+(WR-WL)*Math.min(1,u*3+.3):WR-(WR-WL)*Math.min(1,u*3+.3),f.y);ctx.stroke()}
  else if(f.k==='puff'){ctx.fillStyle='#84cc16';ctx.beginPath();ctx.ellipse(f.x,f.y-14,60+u*60,26+u*14,0,0,7);ctx.fill()}
  ctx.restore()}
 /* các cuốn sách */
 for(const q of cs.books){if(q.t<0||q.st>=4)continue;ctx.save();
  const fade=q.st===3?1-q.t/.35:1;ctx.globalAlpha=fade;
  ctx.shadowColor=q.src.c;ctx.shadowBlur=q.st>=2?22+8*Math.sin(G.t*14):12;
  const open=q.st>=2,sc=open?.34:.26;
  const bs=sc*(open?1.15:1)+(q.st===3?q.t*1.5:0);kdCell(at,KD_FR.book,q.x,q.y+70*bs,bs,false,1);
  ctx.shadowBlur=0;ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillStyle=q.src.c;ctx.fillText(q.src.e+' '+q.src.n,q.x,q.y-34);
  ctx.restore()}
 ctx.restore()
}
/* ============ IMU (Nguyệt Quang Giáo Đường) — Haki Vũ Trang / Quan Sát / Lục Thức / Bá Vương / Đánh Cắp Bản Ngã ============ */
const IM_C=400;
const IM_FR={idle:[0,1,2,3],dashA:4,dash:5,buff:6,buff2:7,ob:[8,9,10],cres:11,palm:12,up:13,xs:14,smash:15,dome:16,eye:17,hurt:18,kneel:19,dead:20};
function imInit(){return{t:0,cd:1.6,comboCD:7,sk:[],combo:null,face:-1,pose:null,vis:1,fx:[],warn:[],ghosts:[],armT:0,obsT:0,armCD:5,obsCD:9,revCD:14,bvCD:8,lcCD:6,dodgeCD:0,behindCD:3,last:'',lastCombo:'',in:false,dome:null}}
function imHurt(cs,d){   /* Haki Vũ Trang: đòn của Imu bỏ qua giáp */
 const ar=cs.armT>0,a=P.arm,sh=P.shield,ls=G.luckShield;
 if(ar&&(a||sh>0||ls>0)){P.arm=null;P.shield=0;G.luckShield=0;popText('🗡️ Xuyên giáp',P.x,P.y-ph()-40,'#c4b5fd')}
 const h=G.hp;hurt(d);
 if(ar){if(a)P.arm=a;if(sh)P.shield=sh;if(ls)G.luckShield=ls}
 return G.hp<h}
function imWarn(cs,w){w.t=0;cs.warn.push(w)}
function imFx(cs,k,x,y,dur,sc){cs.fx.push({k,x,y,t:0,dur,sc:sc||1})}
function imGhost(cs,b){cs.ghosts.push({x:b.x,fl:cs.face<0,fr:b.fr||0,t:0})}
function imTo(b,cs,tx){imGhost(cs,b);b.x=clamp(tx,WL+50,WR-50);burstParts(b.x,b.y,'#a855f7',14);beep(620,.1,.06,'square')}
const IMS={
 chem(b,cs,a,dt,r){  /* chém ngang thấp: lao tới rồi chém, nhảy để né */
  if(a.p===undefined){a.p=0;a.t=0}
  a.t+=dt;const F=a.fast?.75:1;
  if(a.p===0){cs.pose='dash';const d=P.x-b.x;cs.face=d>=0?1:-1;
   if(Math.abs(d)>140&&a.t<.9){b.x=clamp(b.x+cs.face*560*dt,WL+50,WR-50);return false}
   a.p=1;a.t=0;const x0=b.x,x1=b.x+cs.face*190;imWarn(cs,{type:'rect',x0:Math.min(x0,x1),x1:Math.max(x0,x1),y0:FLOOR-60,y1:FLOOR,dur:.48*F,c:'#a855f7'});popText('⬆️ NHẢY',b.x,b.y-120,'#ddd6fe');return false}
  if(a.p===1){cs.pose='dashA';cs.face=P.x>=b.x?1:-1;if(a.t>=.48*F){a.p=2;a.t=0;cs.pose='cres';
    const x0=b.x,x1=b.x+cs.face*190;imFx(cs,'arc',b.x+cs.face*60,FLOOR-70,.3,cs.face);G.shake=Math.max(G.shake,.25);beep(260,.15,.09,'sawtooth');
    if(G.mode==='playing'&&!P.ghostT&&P.x>Math.min(x0,x1)&&P.x<Math.max(x0,x1)&&P.y>FLOOR-60)imHurt(cs,dmgOf(r))}
   return false}
  cs.pose='cres';return a.t>=.3*F},
 luc(b,cs,a,dt,r){  /* Combo Lục Thức: đẩy lùi → hất tung → chém 3 nhát → đá xuống */
  if(a.s===undefined){a.s=a.behind?'push':'appr';a.t=0;a.n=0;a.F=a.fast?.8:1}
  a.t+=dt;const d=dmgOf(r),F=a.F,brk=()=>{a.s='rec';a.t=0;cs.pose='kneel';popText('💢 Hụt đòn!',b.x,b.y-110,'#fca5a5')};
  const lo=()=>Math.max(1,Math.ceil(d/2));
  if(a.s==='appr'){cs.pose='dash';const dx=P.x-b.x;cs.face=dx>=0?1:-1;
   if(Math.abs(dx)>150&&a.t<.9){b.x=clamp(b.x+cs.face*580*dt,WL+50,WR-50);return false}a.s='push';a.t=0;return false}
  if(a.s==='push'){
   if(!a.w){a.w=1;cs.face=P.x>=b.x?1:-1;a.fx=b.x+cs.face*0;imWarn(cs,{type:'rect',x0:cs.face>0?b.x:b.x-340,x1:cs.face>0?b.x+340:b.x,y0:FLOOR-140,y1:FLOOR,dur:.5*F,c:'#c084fc'});popText('① ĐẨY LÙI',b.x,b.y-120,'#ddd6fe')}
   cs.pose='palm';
   if(a.t>=.5*F){a.s='up';a.t=0;a.w=0;imFx(cs,'blast',b.x+cs.face*60,FLOOR-95,.35,cs.face);G.shake=Math.max(G.shake,.3);beep(150,.2,.1,'sawtooth');
    const inx=cs.face>0?(P.x>b.x&&P.x<b.x+340):(P.x<b.x&&P.x>b.x-340);
    if(G.mode==='playing'&&!P.ghostT&&inx&&P.y>FLOOR-140){a.hit=true;P.inv=0;imHurt(cs,lo());ttKnock(cs.face,620)}else{a.hit=false;brk()}}
   return false}
  if(a.s==='up'){
   if(!a.w){a.w=1;a.t=0;imTo(b,cs,P.x-cs.face*90);cs.face=P.x>=b.x?1:-1;imWarn(cs,{type:'circle',x:b.x+cs.face*70,y:FLOOR,r:110,dur:.35*F,c:'#a855f7'});popText('② HẤT TUNG',b.x,b.y-120,'#ddd6fe')}
   cs.pose='up';
   if(a.t>=.35*F){a.s='xs';a.t=0;a.w=0;a.n=0;imFx(cs,'arc',b.x+cs.face*70,FLOOR-110,.35,cs.face);beep(300,.15,.09,'sawtooth');
    if(G.mode==='playing'&&!P.ghostT&&Math.abs(P.x-(b.x+cs.face*70))<115&&P.y>FLOOR-110){P.inv=0;imHurt(cs,lo());P.vy=-780;P.gnd=false;a.hit2=true}else brk()}
   return false}
  if(a.s==='xs'){
   cs.pose='xs';
   if(!a.w){a.w=1;a.t=0;a.tx=P.x;a.ty=P.y-ph()/2;imWarn(cs,{type:'ring',x:a.tx,y:a.ty,r:62,dur:.34*F,c:'#e879f9'});if(a.n===0)popText('③ CHÉM x3',b.x,b.y-120,'#ddd6fe')}
   if(a.t>=.34*F){imFx(cs,'x',a.tx,a.ty,.28,1);beep(420,.08,.08,'square');
    if(G.mode==='playing'&&!P.ghostT&&Math.hypot(P.x-a.tx,P.y-ph()/2-a.ty)<68){P.inv=0;imHurt(cs,Math.max(1,Math.ceil(d/3)))}
    a.n++;a.w=0;a.t=0;if(a.n>=3){a.s='kick';a.t=0}}
   return false}
  if(a.s==='kick'){
   if(!a.w){a.w=1;a.t=0;a.kx=P.x;if(!P.gnd||P.y<FLOOR-5){P.vy=Math.max(P.vy,1000)}imWarn(cs,{type:'circle',x:a.kx,y:FLOOR,r:95,dur:.45*F,c:'#f59e0b'});imTo(b,cs,a.kx-cs.face*70);cs.face=a.kx>=b.x?1:-1;popText('④ ĐÁ XUỐNG',b.x,b.y-120,'#fde68a')}
   cs.pose='smash';
   if(a.t>=.45*F){a.s='rec';a.t=0;imFx(cs,'boom',a.kx,FLOOR,.5,1);G.shake=Math.max(G.shake,.5);beep(80,.35,.1,'sawtooth');
    if(G.mode==='playing'&&!P.ghostT&&P.y>FLOOR-70&&Math.abs(P.x-a.kx)<95){P.inv=0;imHurt(cs,d)}}
   return false}
  cs.pose=a.hit2?'smash':'kneel';return a.t>=.55},
 vutrang(b,cs,a,dt,r){  /* Haki Vũ Trang */
  a.t+=dt;cs.pose='buff';
  if(!a.s&&a.t>=.5){a.s=1;cs.armT=7;cs.armCD=13;imFx(cs,'ring',b.x,b.y,.6,1);banner('🗡️ HAKI VŨ TRANG — đòn xuyên giáp, Imu giảm 45% sát thương nhận');G.bannerT=2.2;beep(180,.4,.1,'sawtooth')}
  return a.t>=.9},
 quansat(b,cs,a,dt,r){  /* Haki Quan Sát */
  a.t+=dt;cs.pose='ob';
  if(!a.s&&a.t>=.4){a.s=1;cs.obsT=8;cs.obsCD=14;imFx(cs,'ring',b.x,b.y,.6,1);banner('👁️ HAKI QUAN SÁT — đạn bay tới gần sẽ bị né, có thể dịch chuyển ra sau lưng!');G.bannerT=2.2;beep(700,.2,.07,'sine')}
  return a.t>=.7},
 bavuong(b,cs,a,dt,r){  /* Haki Bá Vương: phải cúi */
  if(a.p===undefined){a.p=0;a.t=0;cs.dome={t:0};cs.bvCD=12;popText('👑 HAKI BÁ VƯƠNG',b.x,b.y-130,'#e9d5ff');beep(90,.6,.1,'sine')}
  a.t+=dt;cs.pose='dome';const T=1.35;if(cs.dome)cs.dome.t=a.t;
  if(a.p===0&&a.t>=T){a.p=1;a.t=0;cs.dome=null;imFx(cs,'wave',b.x,FLOOR-80,.6,1);G.shake=Math.max(G.shake,.5);G.flash=Math.max(G.flash||0,.25);beep(70,.5,.12,'sawtooth');
   if(G.mode==='playing'&&!P.ghostT){const d=dmgOf(r);
    if(P.cr){P.slow=Math.max(P.slow,3.2);imHurt(cs,Math.max(1,Math.ceil(d*.5)));popText('🐌 Cúi: chậm + giảm sát thương',P.x,P.y-ph()-30,'#a78bfa')}
    else imHurt(cs,d+1)}
   return false}
  if(a.p===1){cs.pose='dome';return a.t>=.5}
  return false},
 bannga(b,cs,a,dt,r){  /* Đánh Cắp Bản Ngã: đảo ngược điều khiển */
  if(a.p===undefined){a.p=0;a.t=0;cs.revCD=18;imWarn(cs,{type:'eye',dur:.95,c:'#d946ef'});popText('👁️ ĐÁNH CẮP BẢN NGÃ',b.x,b.y-130,'#f5d0fe');beep(240,.5,.08,'sine')}
  a.t+=dt;cs.pose='eye';
  if(!a.s&&a.t>=.95){a.s=1;P.imuRev=5+Math.min(2,r*.15);P.root=Math.max(P.root||0,0);imFx(cs,'ring',P.x,P.y-ph()/2,.6,1);banner('🔃 ĐIỀU KHIỂN BỊ ĐẢO NGƯỢC: Trái↔Phải, Nhảy↔Cúi');G.bannerT=2.4;beep(120,.4,.1,'sawtooth')}
  return a.t>=1.15}
};
const IM_COMBOS=[
 {n:'Vương Quyền Xuyên Giáp',steps:[{k:'vutrang'},{k:'luc',a:{fast:true}}]},
 {n:'Bá Vương Đảo Ngược',steps:[{k:'bannga'},{k:'bavuong'}]},
 {n:'Thiên Nhãn Truy Sát',steps:[{k:'quansat'},{k:'chem'},{k:'chem',a:{fast:true}}]}
];
function imTick(b,cs,dt,r){
 for(const w of cs.warn)w.t+=dt;cs.warn=cs.warn.filter(w=>w.t<w.dur+.12);
 for(const f of cs.fx)f.t+=dt;cs.fx=cs.fx.filter(f=>f.t<f.dur);
 for(const g of cs.ghosts)g.t+=dt;cs.ghosts=cs.ghosts.filter(g=>g.t<.4);
 cs.armT=Math.max(0,cs.armT-dt);cs.obsT=Math.max(0,cs.obsT-dt);cs.dodgeCD-=dt;cs.behindCD-=dt;
 cs.armCD-=dt;cs.obsCD-=dt;cs.revCD-=dt;cs.bvCD-=dt;cs.lcCD-=dt;
 /* Haki Quan Sát: né đạn của người chơi */
 if(cs.obsT>0&&G.mode==='playing'&&cs.dodgeCD<=0&&!cs.sk.some(a=>a.k==='luc'||a.k==='bavuong')){
  for(const s of G.shots){
   if(s.dead||s.imDg)continue;
   const dx=b.x-s.x,dy=(b.y)-s.y,dist=Math.hypot(dx,dy);
   if(dist<170&&(dx*s.vx+dy*s.vy)>0){
    s.imDg=1;cs.dodgeCD=.5;
    if(Math.random()<.35&&cs.behindCD<=0&&G.round>=1){
     cs.behindCD=7;let nx=P.x-(P.face||1)*105;if(nx<WL+60||nx>WR-60)nx=P.x+(P.face||1)*105;
     cs.sk=[];cs.combo=null;imTo(b,cs,nx);cs.face=P.x>=b.x?1:-1;popText('👁️ Ra sau lưng!',b.x,b.y-120,'#e9d5ff');
     cs.sk.push({k:'luc',t:0,behind:true,fast:true});cs.cd=gapOf(r)+1;cs.lcCD=9}
    else{const sg=dx>=0?1:-1;imTo(b,cs,b.x+sg*(100+rnd(0,40)));popText('👁️ Né!',b.x,b.y-110,'#c4b5fd')}
    break}}}
}
function gapOf(r){return Math.max(1.0,2.2-.06*r)}
function imuAI(b,dt,dr){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.cs||(b.cs=imInit());cs.t+=dt;b.hr=70;b.y=FLOOR-85;
 /* Vũ Trang: giảm 45% sát thương nhận */
 if(b.lastHp!==undefined&&cs.armT>0){const dm=b.lastHp-dr-b.hp;if(dm>.5)b.hp+=dm*.45}
 if(!cs.in){cs.in=true;b.x=P.x<W/2?WR-170:WL+170;cs.face=P.x>=b.x?1:-1}
 imTick(b,cs,dt,r);
 if(b.t<1.2){cs.vis=Math.min(1,b.t/1.2);b.fr=IM_FR.idle[0];b.lastHp=b.hp;return}
 cs.pose=null;
 if(cs.sk.length===0&&!cs.combo)cs.face=P.x>=b.x?1:-1;
 for(const a of cs.sk)a.done=IMS[a.k](b,cs,a,dt,r);
 cs.sk=cs.sk.filter(a=>!a.done);
 const gap=gapOf(r);
 if(cs.combo){const C=cs.combo;
  if(cs.sk.length===0){C.gap-=dt;if(C.gap<=0){if(C.i>=C.def.steps.length){cs.combo=null;cs.cd=gap}else{const st=C.def.steps[C.i++];cs.sk.push(Object.assign({k:st.k,t:0},st.a||{}));C.gap=.2}}}}
 else if(cs.sk.length===0){
  cs.comboCD-=dt;cs.cd-=dt;
  if(Math.abs(P.x-b.x)>240){b.x=clamp(b.x+cs.face*80*dt,WL+50,WR-50)}
  if(cs.cd<=0){
   if(cs.comboCD<=0&&Math.random()<.7){const el=IM_COMBOS.filter(c=>c.n!==cs.lastCombo);const c=pick(el);cs.combo={def:c,i:0,gap:.05};cs.lastCombo=c.n;cs.comboCD=rnd(12,16);cs.armCD=Math.max(cs.armCD,8);cs.obsCD=Math.max(cs.obsCD,8);cs.revCD=Math.max(cs.revCD,12);banner('✦ Combo: '+c.n);G.bannerT=2.2}
   else{
    const ks=['chem','chem'];
    if(cs.armT<=0&&cs.armCD<=0)ks.push('vutrang','vutrang');
    if(cs.obsT<=0&&cs.obsCD<=0)ks.push('quansat','quansat');
    if(cs.lcCD<=0)ks.push('luc','luc');
    if(cs.bvCD<=0)ks.push('bavuong','bavuong');
    if(cs.revCD<=0&&!(P.imuRev>0))ks.push('bannga','bannga');
    let k;do{k=pick(ks)}while(k===cs.last&&ks.length>2&&Math.random()<.8);
    cs.last=k;if(k==='luc')cs.lcCD=10;cs.sk.push({k,t:0});cs.cd=gap}}}
 const pz=cs.pose;let fr;
 if(b.hit>0)fr=IM_FR.hurt;
 else if(pz==='ob')fr=IM_FR.ob[Math.floor(G.t*10)%3];
 else if(pz)fr=IM_FR[pz];
 else if(cs.armT>0)fr=[IM_FR.buff,IM_FR.buff2][Math.floor(G.t*4)%2];
 else if(cs.obsT>0)fr=IM_FR.ob[Math.floor(G.t*6)%3];
 else fr=IM_FR.idle[Math.floor(G.t*3)%4];
 b.fr=fr===undefined?0:fr;b.lastHp=b.hp;
}
function imCell(at,i,x,fy,s,flip,a){const cx=(i%6)*IM_C,cy=Math.floor(i/6)*IM_C;ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.translate(x,fy);if(flip)ctx.scale(-1,1);ctx.drawImage(at,cx,cy,IM_C,IM_C,-IM_C/2*s,-(IM_C-22)*s,IM_C*s,IM_C*s);ctx.restore()}
function drawImu(b){
 const cs=b.cs,at=b.d.atlas;if(!cs||!(at&&at.complete&&at.naturalWidth))return;
 ctx.save();
 for(const w of cs.warn){const u=Math.min(1,w.t/w.dur),al=(.1+.28*u)*(w.t>=w.dur?.4:1);ctx.save();ctx.globalAlpha=al;ctx.fillStyle=w.c;ctx.strokeStyle=w.c;ctx.lineWidth=2;
  if(w.type==='circle'){ctx.beginPath();ctx.ellipse(w.x,w.y-4,w.r,Math.min(34,w.r*.28),0,0,7);ctx.fill();ctx.globalAlpha=Math.min(1,al*2.2);ctx.stroke()}
  else if(w.type==='ring'){ctx.beginPath();ctx.arc(w.x,w.y,w.r*(1.4-.4*u),0,7);ctx.stroke();ctx.beginPath();ctx.arc(w.x,w.y,w.r*.4,0,7);ctx.fill()}
  else if(w.type==='eye'){const ex=P.x,ey=P.y-ph()-26;ctx.globalAlpha=.4+.5*u;ctx.shadowColor=w.c;ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(ex-26,ey);ctx.quadraticCurveTo(ex,ey-20,ex+26,ey);ctx.quadraticCurveTo(ex,ey+20,ex-26,ey);ctx.stroke();ctx.beginPath();ctx.arc(ex,ey,7,0,7);ctx.fill();ctx.font='bold 13px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🔃',ex,ey-26)}
  else{ctx.fillRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0);ctx.globalAlpha=Math.min(1,al*2.2);ctx.strokeRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0)}
  ctx.restore()}
 /* Bá Vương: mái vòm áp lực */
 if(cs.dome){const u=Math.min(1,cs.dome.t/1.35);ctx.save();ctx.globalAlpha=.12+.3*u;const g=ctx.createRadialGradient(b.x,FLOOR,10,b.x,FLOOR,620*u+40);g.addColorStop(0,'rgba(192,132,252,.9)');g.addColorStop(1,'rgba(76,29,149,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,FLOOR+10);
  ctx.globalAlpha=.9;ctx.fillStyle='#f5d0fe';ctx.font='bold 26px Segoe UI,Arial';ctx.textAlign='center';ctx.shadowColor='#a855f7';ctx.shadowBlur=14;ctx.fillText(P.imuRev>0?'⬆ CÚI XUỐNG! (điều khiển đảo)':'⬇ CÚI XUỐNG!',W/2,150);ctx.restore()}
 /* dư ảnh */
 for(const g of cs.ghosts){imCell(at,IM_FR.ob[1],g.x,b.y+85,.95,g.fl,.5*(1-g.t/.4))}
 const fl=cs.face<0,fy=b.y+85;
 if(cs.armT>0){ctx.save();ctx.globalAlpha=.3+.12*Math.sin(G.t*10);ctx.fillStyle='#7c3aed';ctx.shadowColor='#a855f7';ctx.shadowBlur=30;ctx.beginPath();ctx.ellipse(b.x,fy-6,70,12,0,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.fillStyle='#ddd6fe';ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🗡️ Vũ Trang '+cs.armT.toFixed(0)+'s',b.x,b.y-118);ctx.restore()}
 if(cs.obsT>0){ctx.save();ctx.globalAlpha=.85;ctx.fillStyle='#f5d0fe';ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('👁️ Quan Sát '+cs.obsT.toFixed(0)+'s',b.x,b.y-(cs.armT>0?132:118));ctx.restore()}
 imCell(at,b.fr||0,b.x,fy,.95,fl,clamp(cs.vis,0,1)*(b.shield?.7:1));
 for(const f of cs.fx){const u=f.t/f.dur;ctx.save();ctx.globalAlpha=1-u*u;
  if(f.k==='arc'){ctx.strokeStyle='#e9d5ff';ctx.shadowColor='#a855f7';ctx.shadowBlur=18;ctx.lineWidth=14*(1-u)+2;ctx.lineCap='round';ctx.beginPath();ctx.arc(f.x,f.y+30,95+u*50,f.sc>0?-1.9:Math.PI-0.9+0.0,f.sc>0?-0.2:Math.PI+1.7,f.sc<0);ctx.stroke()}
  else if(f.k==='blast'){const x1=f.x+f.sc*340*(.3+u*.7);const g=ctx.createLinearGradient(f.x,0,x1,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(168,85,247,.5)');ctx.strokeStyle=g;ctx.shadowColor='#a855f7';ctx.shadowBlur=22;ctx.lineWidth=46*(1-u)+6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(x1,f.y);ctx.stroke()}
  else if(f.k==='x'){ctx.strokeStyle='#f0abfc';ctx.shadowColor='#d946ef';ctx.shadowBlur=18;ctx.lineWidth=7*(1-u)+2;ctx.lineCap='round';const s=58*(.7+u*.5);ctx.beginPath();ctx.moveTo(f.x-s,f.y-s);ctx.lineTo(f.x+s,f.y+s);ctx.moveTo(f.x+s,f.y-s);ctx.lineTo(f.x-s,f.y+s);ctx.stroke()}
  else if(f.k==='boom'){imCell(at,IM_FR.smash,f.x,f.y,.7*(.8+u*.5),false,1-u*u)}
  else if(f.k==='wave'){ctx.strokeStyle='#d8b4fe';ctx.shadowColor='#a855f7';ctx.shadowBlur=20;ctx.lineWidth=10*(1-u)+2;ctx.beginPath();ctx.ellipse(f.x,FLOOR-10,60+u*620,18+u*30,0,0,7);ctx.stroke()}
  else if(f.k==='ring'){ctx.strokeStyle='#c4b5fd';ctx.shadowColor='#a855f7';ctx.shadowBlur=16;ctx.lineWidth=5*(1-u)+1;ctx.beginPath();ctx.arc(f.x,f.y,20+u*90,0,7);ctx.stroke()}
  ctx.restore()}
 /* chỉ báo đảo ngược trên đầu người chơi */
 if(P.imuRev>0&&G.mode==='playing'){ctx.save();ctx.globalAlpha=.9;ctx.font='bold 14px Segoe UI,Arial';ctx.textAlign='center';ctx.fillStyle='#f0abfc';ctx.shadowColor='#a855f7';ctx.shadowBlur=8;ctx.fillText('🔃 '+P.imuRev.toFixed(1)+'s',P.x,P.y-ph()-18);ctx.restore()}
 ctx.restore()
}
/* ============ PHIÊU NGUYỆT (Dạ Lâu) — Xà Châm / Khổng Tước Vũ / Ẩn Tuyến / Thập Xà / Bách Xà ============ */
const PN_C=400;
const PN_FR={idle:[0,1,2],dash:3,up:4,throw3:5,throw1:6,pull:7,spin:8,fan:9,buff:10,hundred:11,hurt:12,kneel:13,dead:14,wall:15};
function pnInit(){return{t:0,cd:1.4,comboCD:8,sk:[],combo:null,face:-1,pose:null,vis:1,darts:[],warn:[],fx:[],qv:[],hidT:0,hidCD:7,kcCD:0,hundred:false,hundredCast:0,last:'',lastCombo:'',in:false,pullT:0}}
const pnN=b=>1+Math.min(4,Math.floor((1-b.hp/b.max)/.2+1e-6));   /* Thập Xà: mỗi 20% máu mất = +1 xà châm */
function pnHand(b,cs){return{x:b.x+cs.face*34,y:b.y-38}}
function pnHit(d){return Math.abs(P.x-d.x)<pw()/2+11&&Math.abs((P.y-ph()/2)-d.y)<ph()/2+11}
function pnSpd(r,cs){return Math.min(680,500+r*10)*(cs.hundred?1.35:1)}
function pnLaunch(b,cs,r,ang,org,spd){
 cs.darts.push({x:org.x,y:org.y,ox:org.x,oy:org.y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,spd,st:'out',walls:0,floors:0,hit1:false,t:0,pt:0,age:0});
 beep(900,.06,.05,'square')}
const PNS={
 cham(b,cs,a,dt,r){  /* Xà Châm */
  if(a.p===undefined){a.p=0;a.t=0;a.n=pnN(b);a.F=a.fast?.8:1;a.org=[]}
  a.t+=dt;
  if(a.p===0){cs.pose='up';cs.face=P.x>=b.x?1:-1;
   if(!a.set){a.set=1;const h=pnHand(b,cs);
    for(let i=0;i<a.n;i++){let o=h;if(cs.hundred&&i>0){const side=Math.floor(rnd(0,3));o=side===0?{x:rnd(WL+60,WR-60),y:24}:side===1?{x:WL+10,y:rnd(110,360)}:{x:WR-10,y:rnd(110,360)}}
     a.org.push(o);imWarnPn(cs,{type:'ring',x:o.x,y:o.y,r:20,dur:.6*a.F,c:'#fde047'})}}
   if(a.t>=.6*a.F){a.p=1;a.t=0;cs.pose=a.n>1?'throw3':'throw1';cs.face=P.x>=b.x?1:-1;
    const h=pnHand(b,cs);if(!cs.hundred||true)a.org[0]=h;
    const spd=pnSpd(r,cs);
    for(let i=0;i<a.n;i++){const o=a.org[i],base=Math.atan2((P.y-ph()/2)-o.y,P.x-o.x),sp=a.n>1?(i-(a.n-1)/2)*.2:0;pnLaunch(b,cs,r,base+sp,o,spd)}}
   return false}
  cs.pose=cs.pullT>0?'pull':(a.n>1?'throw3':'throw1');
  const live=cs.darts.some(d=>!d.fan);
  return (!live&&a.t>.4)||a.t>7.5},
 an(b,cs,a,dt,r){  /* Ẩn Tuyến */
  a.t+=dt;cs.pose='buff';
  if(!a.s&&a.t>=.5){a.s=1;cs.hidT=10;cs.hidCD=16;burstParts(b.x,b.y-40,'#60a5fa',16);banner('🕸️ ẨN TUYẾN — ti tuyến trong suốt, chỉ thấy phi tiêu!');G.bannerT=2.2;beep(300,.3,.07,'sine')}
  return a.t>=.9},
 hundred(b,cs,a,dt,r){  /* chuyển sang Bách Xà (cao trào) */
  a.t+=dt;cs.pose='hundred';
  if(!a.s&&a.t>=.7){a.s=1;cs.hundred=true;burstParts(b.x,b.y-60,'#e0f2fe',28);G.shake=Math.max(G.shake,.4);banner('🐍 BÁCH XÀ — xà châm phóng từ nhiều phía, bay nhanh hơn!');G.bannerT=2.6;beep(120,.5,.1,'sawtooth')}
  return a.t>=1.4}
};
function imWarnPn(cs,w){w.t=0;cs.warn.push(w)}
const PN_COMBOS=[
 {n:'Ám Tuyến Liên Hoàn',steps:[{k:'an'},{k:'cham'},{k:'cham',a:{fast:true}}]},
 {n:'Song Châm Thu Hồi',steps:[{k:'cham'},{k:'cham',a:{fast:true}}]},
 {n:'Thiên Châm Dạ Vũ',steps:[{k:'cham',a:{fast:true}},{k:'cham',a:{fast:true}},{k:'cham',a:{fast:true}}]}
];
function pnFan(cs,b,r){  /* Khổng Tước Vũ: 3 đợt phi tiêu hình quạt */
 cs.kcCD=6;cs.qv=[0,.45,.9].map((t,i)=>({t:-t,i}));popText('🦚 KHỔNG TƯỚC VŨ',b.x,b.y-110,'#bae6fd');beep(500,.2,.07,'triangle')}
function pnTick(b,cs,dt,r){
 for(const w of cs.warn)w.t+=dt;cs.warn=cs.warn.filter(w=>w.t<w.dur+.1);
 for(const f of cs.fx)f.t+=dt;cs.fx=cs.fx.filter(f=>f.t<f.dur);
 cs.hidT=Math.max(0,cs.hidT-dt);cs.hidCD-=dt;cs.kcCD-=dt;cs.pullT=Math.max(0,cs.pullT-dt);
 const d0=dmgOf(r),h=pnHand(b,cs);
 /* các đợt quạt */
 for(const q of cs.qv){if(q.t>=0)continue;q.t+=dt;if(q.t>=0&&!q.f){q.f=1;cs.pose='fan';cs.face=P.x>=b.x?1:-1;const o=pnHand(b,cs),base=Math.atan2((P.y-ph()/2)-o.y,P.x-o.x),off=q.i%2?.5:0;
   for(let k=0;k<7;k++){const ang=base+((k+off)-3)*.2;cs.darts.push({fan:true,x:o.x,y:o.y,vx:Math.cos(ang)*470,vy:Math.sin(ang)*470,age:0})}beep(700,.08,.06,'square')}}
 cs.qv=cs.qv.filter(q=>!q.f);
 for(const d of cs.darts){
  d.age+=dt;
  if(d.fan){d.x+=d.vx*dt;d.y+=d.vy*dt;
   if(G.mode==='playing'&&!P.ghostT&&P.inv<=0&&pnHit(d)){hurt(Math.max(1,Math.ceil(d0*.6)));d.dead=true}
   if(d.x<WL-10||d.x>WR+10||d.y>FLOOR||d.y<0)d.dead=true;continue}
  if(d.st==='out'){
   d.x+=d.vx*dt;d.y+=d.vy*dt;
   if(d.y>=FLOOR-6){d.y=FLOOR-6;d.vy=-Math.abs(d.vy)*.95;d.floors++;burstParts(d.x,d.y,'#fde047',4);if(d.floors>=3)d.st='back'}
   if(d.y<14){d.y=14;d.vy=Math.abs(d.vy)}
   if(d.x<=WL||d.x>=WR){d.x=clamp(d.x,WL,WR);d.vx=-d.vx;d.walls++;burstParts(d.x,d.y,'#e0f2fe',6);beep(800,.05,.05,'square');if(d.walls>=2)d.st='back'}
   if(G.mode==='playing'&&!P.ghostT&&P.inv<=0&&!d.hit1&&pnHit(d)){d.hit1=true;d.st='pull';d.pt=0;hurt(d0);popText('🐍 Xà Châm',P.x,P.y-ph()-30,'#fde047');beep(260,.12,.1,'sawtooth')}
  }
  else if(d.st==='pull'){d.pt+=dt;d.x=P.x;d.y=P.y-ph()/2;
   if(d.pt>=.35){
    P.inv=0;if(G.mode==='playing'&&!P.ghostT){hurt(Math.max(1,Math.ceil(d0/2)));ttKnock(d.ox>=P.x?1:-1,560);P.vy=-440;P.gnd=false;cs.pullT=.9;if(cs.kcCD<=0)pnFan(cs,b,r)}
    d.st='back';d.fast=true}}
  else if(d.st==='back'){
   const tx=d.ox,ty=d.oy,dx=tx-d.x,dy=ty-d.y,L=Math.hypot(dx,dy)||1,sp=(d.spd||520)*(d.fast?1.25:1.1)*dt;
   if(d.ox===d.ox&&L<=sp+8)d.dead=true;else{d.x+=dx/L*sp;d.y+=dy/L*sp}
   if(!d.hit1&&G.mode==='playing'&&!P.ghostT&&P.inv<=0&&pnHit(d)){d.hit1=true;d.st='pull';d.pt=0;hurt(d0);popText('🐍 Xà Châm',P.x,P.y-ph()-30,'#fde047')}}
  /* điểm neo của boss đi theo tay */
  if(d.ox!==undefined&&d.anch)d.ox=h.x
 }
 cs.darts=cs.darts.filter(d=>!d.dead);
}
function pnuAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.cs||(b.cs=pnInit());cs.t+=dt;b.hr=70;b.y=FLOOR-85;
 if(!cs.in){cs.in=true;b.x=P.x<W/2?WR-170:WL+170;cs.face=P.x>=b.x?1:-1}
 pnTick(b,cs,dt,r);
 if(b.t<1.2){cs.vis=Math.min(1,b.t/1.2);b.fr=PN_FR.idle[0];return}
 cs.pose=null;
 if(cs.sk.length===0&&!cs.combo)cs.face=P.x>=b.x?1:-1;
 for(const a of cs.sk)a.done=PNS[a.k](b,cs,a,dt,r);
 cs.sk=cs.sk.filter(a=>!a.done);
 const gap=Math.max(1.0,2.2-.06*r);
 /* cao trào: Bách Xà khi dưới 40% máu */
 if(!cs.hundred&&!cs.hundredCast&&b.hp/b.max<.4&&cs.sk.length===0){cs.hundredCast=1;cs.combo=null;cs.sk.push({k:'hundred',t:0});cs.cd=gap}
 else if(cs.combo){const C=cs.combo;
  if(cs.sk.length===0){C.gap-=dt;if(C.gap<=0){if(C.i>=C.def.steps.length){cs.combo=null;cs.cd=gap}else{const st=C.def.steps[C.i++];cs.sk.push(Object.assign({k:st.k,t:0},st.a||{}));C.gap=.25}}}}
 else if(cs.sk.length===0){
  cs.comboCD-=dt;cs.cd-=dt;
  const dd=Math.abs(P.x-b.x);if(dd<260)b.x=clamp(b.x-cs.face*90*dt,WL+50,WR-50);else if(dd>520)b.x=clamp(b.x+cs.face*90*dt,WL+50,WR-50);
  if(cs.cd<=0){
   if(cs.comboCD<=0&&Math.random()<.65){const c=pick(PN_COMBOS.filter(c=>c.n!==cs.lastCombo&&(c.steps[0].k!=='an'||cs.hidT<=0)));cs.combo={def:c,i:0,gap:.05};cs.lastCombo=c.n;cs.comboCD=rnd(11,15);banner('✦ Combo: '+c.n);G.bannerT=2.2}
   else if(cs.hidT<=0&&cs.hidCD<=0&&Math.random()<.5)cs.sk.push({k:'an',t:0}),cs.cd=gap;
   else cs.sk.push({k:'cham',t:0}),cs.cd=gap}}
 let fr;
 if(b.hit>0)fr=PN_FR.hurt;else if(cs.pose==='fan'||cs.qv.length&&false)fr=PN_FR.fan;else if(cs.pose)fr=PN_FR[cs.pose];else fr=PN_FR.idle[Math.floor(G.t*3)%3];
 if(!cs.pose&&cs.hidT>0)fr=PN_FR.idle[Math.floor(G.t*3)%3];
 b.fr=fr===undefined?0:fr;
}
function pnCell(at,i,x,fy,s,flip,a){const cx=(i%6)*PN_C,cy=Math.floor(i/6)*PN_C;ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.translate(x,fy);if(flip)ctx.scale(-1,1);ctx.drawImage(at,cx,cy,PN_C,PN_C,-PN_C/2*s,-(PN_C-22)*s,PN_C*s,PN_C*s);ctx.restore()}
function drawPnu(b){
 const cs=b.cs,at=b.d.atlas;if(!cs||!(at&&at.complete&&at.naturalWidth))return;
 ctx.save();
 for(const w of cs.warn){const u=Math.min(1,w.t/w.dur);ctx.save();ctx.globalAlpha=.25+.5*u;ctx.strokeStyle=w.c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(w.x,w.y,w.r*(1.5-.5*u),0,7);ctx.stroke();ctx.restore()}
 const hid=cs.hidT>0,h=pnHand(b,cs);
 /* ti tuyến (không gây sát thương) */
 for(const d of cs.darts){if(d.fan)continue;const ax=d.ox,ay=d.oy;ctx.save();ctx.globalAlpha=hid?.07:.8;ctx.strokeStyle='#facc15';ctx.lineWidth=1.3;
  for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(ax,ay+k*2);ctx.lineTo(d.x,d.y+k*1.5);ctx.stroke()}
  if(d.st==='pull'){ctx.globalAlpha=.9;ctx.strokeStyle='#fff7ae';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(d.x,d.y);ctx.stroke()}ctx.restore()}
 const fl=cs.face<0;
 pnCell(at,b.fr||0,b.x,b.y+85,1,fl,clamp(cs.vis,0,1)*(b.shield?.7:1));
 if(cs.hidT>0){ctx.save();ctx.globalAlpha=.8;ctx.fillStyle='#bae6fd';ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🕸️ Ẩn Tuyến '+cs.hidT.toFixed(0)+'s',b.x,b.y-118);ctx.restore()}
 if(cs.hundred){ctx.save();ctx.globalAlpha=.5;ctx.fillStyle='#e0f2fe';ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🐍 Bách Xà',b.x,b.y-(cs.hidT>0?132:118));ctx.restore()}
 /* phi tiêu */
 for(const d of cs.darts){ctx.save();const ang=d.fan?Math.atan2(d.vy,d.vx):(d.st==='back'?Math.atan2(d.oy-d.y,d.ox-d.x)+(d.hit1?0:0):Math.atan2(d.vy,d.vx));
  ctx.translate(d.x,d.y);ctx.rotate(ang);ctx.shadowColor='#60a5fa';ctx.shadowBlur=10;ctx.fillStyle=d.st==='pull'?'#fde047':'#bfdbfe';ctx.strokeStyle='#1e3a8a';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-4,-5);ctx.lineTo(-1,0);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 ctx.restore()
}
/* ============ TỬ THẦN (Minh Vực) — Vòng Xoay / Phán Tử / Mê Hồn / Linh Thể / Lồng Giam / Án Tử ============ */
const TZ_C=400;
const TZ_FR={idle:[0,1,2],dash:3,throw:4,swing:5,hg:6,skull:7,wall:8,low:9,ring:10,big:11,lantern:12,hurt:13,kneel:14,dead:15,fx:16};
function tzInit(){return{t:0,cd:1.5,comboCD:8,sk:[],combo:null,face:-1,pose:null,vis:1,hid:false,sc:[],sk2:[],warn:[],fx:[],phCD:6,mhCD:4,lnCD:9,lgCD:11,anCD:2,an:null,last:'',lastCombo:'',in:false,wallX:0}}
const tzHand=(b,cs)=>({x:b.x+cs.face*36,y:b.y-30});
const tzCage=()=>({l:WL+16,r:WR-16,t:16,bt:FLOOR-16});
function tzPerim(s,K){const L=K.r-K.l,H=K.bt-K.t,T=2*(L+H);s=((s%T)+T)%T;
 if(s<L)return{x:K.l+s,y:K.bt};s-=L;if(s<H)return{x:K.r,y:K.bt-s};s-=H;if(s<L)return{x:K.r-s,y:K.t};s-=L;return{x:K.l,y:K.t+s}}
function tzW(cs,w){w.t=0;cs.warn.push(w)}
const TZS={
 vong(b,cs,a,dt,r){  /* Vòng Xoay Tử Thần: lưỡi hái xoay, chạm vách/sàn xoay 2 vòng rồi quay về */
  if(a.p===undefined){a.p=0;a.t=0;a.F=a.fast?.8:1;a.n=b.hp/b.max<.5?2:1}
  a.t+=dt;
  if(a.p===0){cs.pose='throw';cs.face=P.x>=b.x?1:-1;
   if(!a.set){a.set=1;const h=tzHand(b,cs);tzW(cs,{type:'line',x:h.x,y:h.y,tx:P.x,ty:P.y-ph()/2,dur:.6*a.F,c:'#a78bfa'})}
   if(a.t>=.6*a.F){a.p=1;a.t=0;cs.pose='swing';const h=tzHand(b,cs),base=Math.atan2((P.y-ph()/2)-h.y,P.x-h.x);
    for(let i=0;i<a.n;i++){const ang=base+(a.n>1?(i?.3:-.3):0),sp=470+r*8;cs.sc.push({x:h.x,y:h.y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,st:'out',rot:0,t:0,hitCD:0,boom:true})}
    beep(200,.2,.08,'sawtooth')}
   return false}
  cs.pose=cs.sc.some(s=>s.boom)?'swing':'kneel';
  return (!cs.sc.some(s=>s.boom)&&a.t>.3)||a.t>9},
 phan(b,cs,a,dt,r){  /* Phán Tử: đồng hồ cát phóng tia, trừ tạm 50% máu */
  if(a.p===undefined){a.p=0;a.t=0;cs.phCD=15}
  a.t+=dt;cs.pose='hg';
  if(a.p===0){cs.face=P.x>=b.x?1:-1;const h=tzHand(b,cs);
   if(!a.set){a.set=1;a.ty=P.y-ph()/2;tzW(cs,{type:'rect',x0:cs.face>0?h.x:WL,x1:cs.face>0?WR:h.x,y0:a.ty-26,y1:a.ty+26,dur:.75,c:'#c084fc'});popText('⏳ PHÁN TỬ',b.x,b.y-115,'#e9d5ff')}
   if(a.t>=.75){a.p=1;a.t=0;const hx=h.x,inx=cs.face>0?P.x>hx:P.x<hx;cs.fx.push({k:'beam',x:hx,y:a.ty,f:cs.face,t:0,dur:.4});G.shake=Math.max(G.shake,.3);beep(130,.3,.1,'sawtooth');
    if(G.mode==='playing'&&!P.ghostT&&P.inv<=0&&inx&&Math.abs((P.y-ph()/2)-a.ty)<26+ph()/2){
     if(P.ptT>0)hurt(dmgOf(r));
     else{const hold=Math.floor(G.hp*.5);if(hold>0){G.hp=Math.max(1,G.hp-hold);P.ptHold=hold;P.ptT=8;P.inv=Math.max(P.inv,.6);G.flash=.3;popText('⏳ -'+hold+' (tạm trừ 8s)',P.x,P.y-ph()-30,'#c084fc');beep(90,.4,.1,'sine')}}}}
   return false}
  return a.t>=.6},
 mehon(b,cs,a,dt,r){  /* Mê Hồn: đầu lâu làm trễ nhịp di chuyển */
  if(a.p===undefined){a.p=0;a.t=0;cs.mhCD=13}
  a.t+=dt;cs.pose='skull';cs.face=P.x>=b.x?1:-1;
  if(a.p===0){const h=tzHand(b,cs);if(!a.set){a.set=1;tzW(cs,{type:'line',x:h.x,y:h.y,tx:P.x,ty:P.y-ph()/2,dur:.6,c:'#38bdf8'});popText('💀 MÊ HỒN',b.x,b.y-115,'#bae6fd')}
   if(a.t>=.6){a.p=1;a.t=0;const ang=Math.atan2((P.y-ph()/2)-h.y,P.x-h.x);cs.sk2.push({x:h.x,y:h.y,vx:Math.cos(ang)*380,vy:Math.sin(ang)*380,t:0});beep(500,.2,.07,'sine')}
   return false}
  return a.t>=.5},
 linh(b,cs,a,dt,r){  /* Linh Thể: chui vào vách ẩn thân rồi tập kích */
  if(a.p===undefined){a.p=0;a.t=0;cs.lnCD=14;a.side=P.x<W/2?1:-1;a.tx=a.side>0?WR-30:WL+30;a.band=Math.random()<.5?'low':'high'}
  a.t+=dt;
  if(a.p===0){cs.pose='dash';cs.face=a.tx>b.x?1:-1;if(Math.abs(a.tx-b.x)>20&&a.t<1.6){b.x+=cs.face*Math.min(900*dt,Math.abs(a.tx-b.x));return false}
   a.p=1;a.t=0;cs.hid=true;b.shield=true;cs.wallX=a.tx;popText('👻 LINH THỂ',a.tx,b.y-60,'#c4b5fd');beep(200,.4,.06,'sine');return false}
  if(a.p===1){cs.pose='wall';if(a.t>=1.2){a.p=2;a.t=0;const y0=a.band==='low'?FLOOR-44:FLOOR-125,y1=a.band==='low'?FLOOR:FLOOR-50;a.y0=y0;a.y1=y1;tzW(cs,{type:'rect',x0:WL,x1:WR,y0,y1,dur:.85,c:'#a855f7'});popText(a.band==='low'?'⬆️ NHẢY':'⬇️ CÚI',W/2,y0-10,'#ddd6fe')}return false}
  if(a.p===2){cs.pose='wall';if(a.t>=.85){a.p=3;a.t=0;cs.hid=false;b.shield=false;cs.face=-a.side;b.x=a.tx;a.hit=false;beep(100,.4,.1,'sawtooth');G.shake=Math.max(G.shake,.3)}return false}
  if(a.p===3){cs.pose='dash';const dir=-a.side;b.x+=dir*1150*dt;
   if(!a.hit&&G.mode==='playing'&&!P.ghostT&&P.inv<=0&&Math.abs(P.x-b.x)<58&&(P.y-ph())<a.y1&&P.y>a.y0){a.hit=true;hurt(dmgOf(r)+1)}
   if(b.x<=WL+40||b.x>=WR-40){b.x=clamp(b.x,WL+40,WR-40);a.p=4;a.t=0}return false}
  cs.pose='kneel';return a.t>.5},
 long(b,cs,a,dt,r){  /* Lồng Giam Tử Thần: lưỡi hái chạy men vách 1 vòng */
  if(a.p===undefined){a.p=0;a.t=0;cs.lgCD=16;cs.pose='ring';tzW(cs,{type:'perim',dur:.95,c:'#8b5cf6'});popText('⛓️ LỒNG GIAM',b.x,b.y-115,'#ddd6fe');beep(110,.5,.08,'sine')}
  a.t+=dt;
  if(a.p===0){cs.pose='ring';if(a.t>=.95){a.p=1;a.t=0;const K=tzCage(),L=K.r-K.l,sg=b.x>(WL+WR)/2?1:-1;
    cs.sc.push({cage:true,s:Math.max(0,Math.min(L,b.x-K.l)),dir:1,spd:560+r*10,rot:0,len:0,hitCD:0,x:b.x,y:K.bt});
    if(b.hp/b.max<.5)cs.sc.push({cage:true,s:Math.max(0,Math.min(L,b.x-K.l)),dir:-1,spd:560+r*10,rot:0,len:0,hitCD:0,x:b.x,y:K.bt});
    beep(300,.2,.08,'sawtooth')}return false}
  cs.pose='ring';return !cs.sc.some(s=>s.cage)&&a.t>.3}
};
const TZ_COMBOS=[
 {n:'Tử Lệnh Liên Hoàn',steps:[{k:'phan'},{k:'vong',a:{fast:true}}]},
 {n:'Mê Hồn Giam Lồng',steps:[{k:'mehon'},{k:'long'}]},
 {n:'Linh Thể Truy Hồn',steps:[{k:'linh'},{k:'vong',a:{fast:true}}]}
];
function tzTick(b,cs,dt,r){
 for(const w of cs.warn)w.t+=dt;cs.warn=cs.warn.filter(w=>w.t<w.dur+.1);
 for(const f of cs.fx)f.t+=dt;cs.fx=cs.fx.filter(f=>f.t<f.dur);
 cs.phCD-=dt;cs.mhCD-=dt;cs.lnCD-=dt;cs.lgCD-=dt;cs.anCD-=dt;
 const d0=dmgOf(r),h=tzHand(b,cs),hitP=(x,y,rad)=>Math.abs(P.x-x)<rad+pw()/2&&Math.abs((P.y-ph()/2)-y)<rad+ph()/2;
 for(const s of cs.sc){
  s.rot+=dt*(s.st==='spin'?11:14);s.hitCD-=dt;
  if(s.cage){const K=tzCage(),T=2*((K.r-K.l)+(K.bt-K.t));s.s+=s.dir*s.spd*dt;s.len+=s.spd*dt;const p=tzPerim(s.s,K);s.x=p.x;s.y=p.y;if(s.len>=T)s.dead=true}
  else if(s.st==='out'){s.x+=s.vx*dt;s.y+=s.vy*dt;
   if(s.x<=WL||s.x>=WR||s.y>=FLOOR-10||s.y<=10){s.x=clamp(s.x,WL,WR);s.y=clamp(s.y,10,FLOOR-10);s.st='spin';s.t=0;burstParts(s.x,s.y,'#a78bfa',10);beep(160,.15,.08,'square')}}
  else if(s.st==='spin'){s.t+=dt;if(s.t>=1.1)s.st='back'}
  else if(s.st==='back'){const dx=h.x-s.x,dy=h.y-s.y,L=Math.hypot(dx,dy)||1,sp=560*dt;if(L<=sp+14)s.dead=true;else{s.x+=dx/L*sp;s.y+=dy/L*sp}}
  if(!s.dead&&s.hitCD<=0&&G.mode==='playing'&&!P.ghostT&&P.inv<=0&&hitP(s.x,s.y,28)){s.hitCD=.8;hurt(d0)}
 }
 cs.sc=cs.sc.filter(s=>!s.dead);
 for(const k of cs.sk2){k.t+=dt;k.x+=k.vx*dt;k.y+=k.vy*dt;
  if(G.mode==='playing'&&!P.ghostT&&P.inv<=0&&hitP(k.x,k.y,18)){k.dead=true;P.mhT=4.5;P.mq=[];hurt(Math.max(1,Math.ceil(d0/2)));popText('🌀 Mê Hồn: trễ nhịp',P.x,P.y-ph()-30,'#7dd3fc')}
  if(k.x<WL-20||k.x>WR+20||k.y>FLOOR+10||k.y<-10)k.dead=true}
 cs.sk2=cs.sk2.filter(k=>!k.dead);
 /* Án Tử: HP còn ≤ 20 thì có tỉ lệ bị kết liễu */
 if(cs.an){const A=cs.an;A.t+=dt;if(A.t>=1.0){cs.an=null;cs.anCD=5;
   if(G.mode==='playing'&&!P.ghostT&&P.dash<=0&&G.hp<=20&&G.hp>0){popText('⚰️ ÁN TỬ',P.x,P.y-ph()-30,'#f87171');G.flash=.5;G.shake=.5;beep(60,.6,.14,'sawtooth');P.inv=0;damageHP(999)}else popText('Án Tử... trượt',P.x,P.y-ph()-30,'#a78bfa')}}
 else if(G.mode==='playing'&&G.hp>0&&G.hp<=20&&cs.anCD<=0){cs.anCD=3;
  if(Math.random()<.4){cs.an={t:0};tzW(cs,{type:'mark',dur:1.0,c:'#ef4444'});popText('⚰️ ÁN TỬ!',b.x,b.y-115,'#fca5a5');beep(80,.6,.1,'sine')}else popText('Án Tử... trượt',b.x,b.y-115,'#a78bfa')}
}
function tzuAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.cs||(b.cs=tzInit());cs.t+=dt;b.hr=cs.hid?0:70;b.y=FLOOR-85;
 if(!cs.in){cs.in=true;b.x=P.x<W/2?WR-170:WL+170;cs.face=P.x>=b.x?1:-1}
 tzTick(b,cs,dt,r);
 if(b.t<1.2){cs.vis=Math.min(1,b.t/1.2);b.fr=TZ_FR.idle[0];return}
 cs.pose=null;
 if(cs.sk.length===0&&!cs.combo&&!cs.hid)cs.face=P.x>=b.x?1:-1;
 for(const a of cs.sk)a.done=TZS[a.k](b,cs,a,dt,r);
 cs.sk=cs.sk.filter(a=>!a.done);
 const gap=Math.max(1.0,2.3-.06*r);
 if(cs.combo){const C=cs.combo;
  if(cs.sk.length===0){C.gap-=dt;if(C.gap<=0){if(C.i>=C.def.steps.length){cs.combo=null;cs.cd=gap}else{const st=C.def.steps[C.i++];cs.sk.push(Object.assign({k:st.k,t:0},st.a||{}));C.gap=.25}}}}
 else if(cs.sk.length===0){
  cs.comboCD-=dt;cs.cd-=dt;
  const dd=Math.abs(P.x-b.x);if(dd<240)b.x=clamp(b.x-cs.face*80*dt,WL+50,WR-50);else if(dd>520)b.x=clamp(b.x+cs.face*80*dt,WL+50,WR-50);
  if(cs.cd<=0){
   if(cs.comboCD<=0&&Math.random()<.65){const c=pick(TZ_COMBOS.filter(c=>c.n!==cs.lastCombo));cs.combo={def:c,i:0,gap:.05};cs.lastCombo=c.n;cs.comboCD=rnd(12,16);cs.phCD=Math.max(cs.phCD,6);cs.mhCD=Math.max(cs.mhCD,6);cs.lnCD=Math.max(cs.lnCD,6);cs.lgCD=Math.max(cs.lgCD,6);banner('✦ Combo: '+c.n);G.bannerT=2.2}
   else{const ks=['vong','vong'];if(cs.phCD<=0&&!(P.ptT>0))ks.push('phan','phan');if(cs.mhCD<=0&&!(P.mhT>0))ks.push('mehon','mehon');if(cs.lnCD<=0)ks.push('linh','linh');if(cs.lgCD<=0)ks.push('long','long');
    let k;do{k=pick(ks)}while(k===cs.last&&ks.length>2&&Math.random()<.8);cs.last=k;cs.sk.push({k,t:0});cs.cd=gap}}}
 let fr;
 if(b.hit>0&&!cs.hid)fr=TZ_FR.hurt;else if(cs.pose)fr=TZ_FR[cs.pose];else fr=TZ_FR.idle[Math.floor(G.t*3)%3];
 b.fr=fr===undefined?0:fr}
function tzCell(at,i,x,fy,s,flip,a){const cx=(i%6)*TZ_C,cy=Math.floor(i/6)*TZ_C;ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.translate(x,fy);if(flip)ctx.scale(-1,1);ctx.drawImage(at,cx,cy,TZ_C,TZ_C,-TZ_C/2*s,-(TZ_C-22)*s,TZ_C*s,TZ_C*s);ctx.restore()}
function tzScythe(x,y,rot,al){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=al===undefined?1:al;ctx.shadowColor='#8b5cf6';ctx.shadowBlur=14;
 ctx.strokeStyle='#4c1d95';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(18,0);ctx.stroke();
 ctx.strokeStyle='#a5b4fc';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.arc(8,-2,26,-2.4,.2);ctx.stroke();ctx.strokeStyle='#e0e7ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(8,-2,26,-2.2,0);ctx.stroke();ctx.restore()}
function drawTzu(b){
 const cs=b.cs,at=b.d.atlas;if(!cs||!(at&&at.complete&&at.naturalWidth))return;
 ctx.save();
 for(const w of cs.warn){const u=Math.min(1,w.t/w.dur),al=(.12+.3*u)*(w.t>=w.dur?.4:1);ctx.save();ctx.globalAlpha=al;ctx.fillStyle=w.c;ctx.strokeStyle=w.c;ctx.lineWidth=2;
  if(w.type==='line'){ctx.globalAlpha=.3+.4*u;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(w.x,w.y);const dx=w.tx-w.x,dy=w.ty-w.y,L=Math.hypot(dx,dy)||1;ctx.lineTo(w.x+dx/L*900,w.y+dy/L*900);ctx.stroke()}
  else if(w.type==='perim'){const K=tzCage();ctx.globalAlpha=.3+.5*u;ctx.lineWidth=6;ctx.shadowColor=w.c;ctx.shadowBlur=14;ctx.strokeRect(K.l,K.t,K.r-K.l,K.bt-K.t)}
  else if(w.type==='mark'){ctx.globalAlpha=.4+.5*Math.abs(Math.sin(G.t*14));ctx.font='bold 20px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('⚰️',P.x,P.y-ph()-18);ctx.beginPath();ctx.arc(P.x,P.y-ph()/2,40*(1.3-.3*u),0,7);ctx.stroke()}
  else{ctx.fillRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0);ctx.globalAlpha=Math.min(1,al*2.2);ctx.strokeRect(w.x0,w.y0,w.x1-w.x0,w.y1-w.y0)}
  ctx.restore()}
 if(cs.hid){ctx.save();ctx.globalAlpha=.7+.2*Math.sin(G.t*8);tzCell(at,TZ_FR.wall,cs.wallX,FLOOR+10,1,cs.wallX<W/2,1);ctx.restore()}
 else tzCell(at,b.fr||0,b.x,b.y+85,1,cs.face<0,clamp(cs.vis,0,1));
 for(const f of cs.fx){const u=f.t/f.dur;ctx.save();ctx.globalAlpha=1-u*u;
  if(f.k==='beam'){const x1=f.f>0?WR:WL;const g=ctx.createLinearGradient(f.x,0,x1,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(192,132,252,.6)');ctx.strokeStyle=g;ctx.shadowColor='#c084fc';ctx.shadowBlur=24;ctx.lineWidth=40*(1-u)+4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(x1,f.y);ctx.stroke()}
  ctx.restore()}
 for(const s of cs.sc)tzScythe(s.x,s.y,s.rot);
 for(const k of cs.sk2){ctx.save();ctx.shadowColor='#38bdf8';ctx.shadowBlur=14;ctx.font='22px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('💀',k.x,k.y+8);ctx.globalAlpha=.4;ctx.strokeStyle='#7dd3fc';ctx.lineWidth=2;for(let i=1;i<=2;i++){ctx.beginPath();ctx.arc(k.x-Math.sign(k.vx)*i*12,k.y,10+i*4,-1,1);ctx.stroke()}ctx.restore()}
 /* trạng thái trên người chơi */
 if(G.mode==='playing'){let y=P.y-ph()-16;ctx.save();ctx.font='bold 13px Segoe UI,Arial';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=4;
  if(P.ptT>0){ctx.fillStyle='#d8b4fe';ctx.fillText('⏳ +'+P.ptHold+' sau '+P.ptT.toFixed(1)+'s',P.x,y);y-=16}
  if(P.mhT>0){ctx.fillStyle='#7dd3fc';ctx.fillText('🌀 trễ nhịp '+P.mhT.toFixed(1)+'s',P.x,y)}
  ctx.restore()}
 ctx.restore()}
/* ============ HỖN ĐỘN CHI THẠCH (boss map Rìa Tinh Hà, ai: "hondon") ============
   Bậc thầy trọng lực & hố đen, dùng Chùy Hư Vô: có chùy mới dùng được Tinh Chùy và Phá Toái Hư Không (cs.hasMace).
   Tinh Chùy 3 đợt: ném (đợt 1) → cắm đất 2s, boss tay không và nhận +25% sát thương → phát nổ hố đen (đợt 2) → thu chùy về (đợt 3).
   Sao Băng (mưa thiên thạch có sẵn) · Phá Toái Hư Không (đập chùy tạo vết nứt lan 2 phía, tồn tại 3s, chừa khoảng trống an toàn) ·
   Hỗn Độn Bạo (hố đen hút nhẹ, phình to rồi nổ diện rộng; lướt để thoát hút) · Tay Hư Không (tay tinh vân bắt, quật vào tường: sát thương + trói 1.2s)
   · Tinh Trần Ẩn Tích (độn thân thành bụi sao để đổi chỗ) · Hỗn Độn Đồng Hóa (phase 2: khiên hấp thụ sát thương rồi phản công tỏa đạn).
   Phase 2 (dưới 50% máu): lộ lõi, nhanh hơn 25%, vết nứt +2, hố đen to hơn.
   Combo: 1 Trận Địa Không Chùy (≥60% máu) · 2 Hố Đen Giam Cầm & Xé Không Gian (<65%) · 3 Hư Vô Trảo & Đòn Kết Liễu (<40%) ·
          4 Hư Vô Lạc Ấn — Vạn Vật Quy Hỗn Độn (<50%, cần có chùy: Tay Hư Không → Hỗn Độn Bạo tại chỗ rơi → Sao Băng + Phá Toái → Tinh Chùy; Tay hụt thì hủy chuỗi).
   Sprite img/bosses/hondon.png (ô 288px, 6 cột): ô 0–18 là boss (0-2 lơ lửng · 3 sẵn sàng · 4 lướt · 5 tụ lực · 6 ném · 7 chùy chạm đất · 8 chùy cắm · 9 đập nứt · 10 hố đen · 11 tay nhỏ · 12 vươn tay · 13 bắt · 14 sao băng · 15 bụi sao · 16 trúng đòn · 17 tay không · 18 choáng), ô 19–29 là hiệu ứng chùy (HD_I). */
const HD_C=288,HD_FX=[[166,59],[280,78],[181,175],[243,147],[149,149],[157,174],[280,182],[280,123],[265,113],[121,102],[176,171]];
const HD_I={mace:0,fly:1,hole:2,hit:3,stuck:4,ring:5,boom:6,big:7,recall:8,burst:9,orbit:10};
const HD_FR={idle:[0,1,2],ready:3,dash:4,wind:5,throw:6,down:7,stuck:8,slam:9,hole:10,hand:11,reach:12,grab:13,meteor:14,smoke:15,hurt:16,bare:17,stun:18};
function hdFx(at,j,x,y,rot,k,a){const cell=19+j,cx=(cell%6)*HD_C,cy=Math.floor(cell/6)*HD_C,w=HD_FX[j][0],h=HD_FX[j][1];ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.globalAlpha=a===undefined?1:a;ctx.drawImage(at,cx+(HD_C-w)/2,cy+(HD_C-h)/2,w,h,-w*k/2,-h*k/2,w*k,h*k);ctx.restore()}
function hdInit(){return{t:0,m:'in',hasMace:true,mace:{st:'hand',x:0,y:0},cd:1.5,comboCD:3,last:'',lastCombo:'',sk:[],combo:null,holes:[],cracks:[],fx:[],arm:null,absorb:0,no:0,p2:false,face:1,pose:null,mv:null,vis:1,landX:null,armOK:null,armLand:null}}
function hdHand(b,cs){return{x:b.x+cs.face*34,y:b.y+16}}
function hdBoom(cs,k,x,y,dur,sc){cs.fx.push({k,x,y,t:0,dur,sc})}
function hdHit(b,s){const cs=b.cs;if(!cs){b.hp-=s.dmg;return}if(b.shield){cs.absorb+=s.dmg*(s.pierce?.3:1);if(s.pierce)b.hp-=s.dmg*.3;return}b.hp-=s.dmg*(cs.no>0?1.25:1)}
const HDS={
 chui(b,cs,a,dt,r){
  const K=cs.p2?1.25:1,M=cs.mace;
  if(a.p===undefined){if(!cs.hasMace||M.st!=='hand')return true;a.p=0;a.t=0}
  a.t+=dt;
  if(a.p===0){
   cs.pose='wind';if(a.t<(a.fast?.15:.4)){a.tx=P.x;a.ty=P.y-ph()/2}   /* khóa mục tiêu trước lúc ném */
   if(a.t>=(a.fast?.28:.56)){
    const h=hdHand(b,cs),dx=a.tx-h.x,dy=a.ty-h.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;let t2=1e9;
    if(uy>.05)t2=(FLOOR-6-h.y)/uy;if(ux>.01)t2=Math.min(t2,(WR-10-h.x)/ux);if(ux<-.01)t2=Math.min(t2,(WL+10-h.x)/ux);
    M.st='fly';M.x=h.x;M.y=h.y;M.ux=ux;M.uy=uy;M.end=Math.max(80,Math.min(t2,950));M.d=0;M.hit=false;cs.hasMace=false;a.p=1;a.t=0;cs.face=ux>=0?1:-1;beep(240,.15,.08,'sawtooth');
   }return false}
  if(a.p===1){
   cs.pose='throw';const sp=650*K*dt;M.x+=M.ux*sp;M.y+=M.uy*sp;M.d+=sp;
   if(!M.hit&&G.mode==='playing'&&!P.ghostT&&Math.hypot(P.x-M.x,P.y-ph()/2-M.y)<24+pw()*.4){M.hit=true;hurt(dmgOf(r));hdBoom(cs,'hit',P.x,P.y-ph()/2,.4,.5)}   /* đợt 1 */
   if(M.d>=M.end){M.st='stuck';M.y=Math.min(M.y,FLOOR-6);M.t=0;a.p=2;a.t=0;cs.no=1.7;G.shake=Math.max(G.shake,.25);burstParts(M.x,M.y,'#a78bfa',14);popText('Tay không!',b.x,b.y-90,'#fbbf24')}
   return false}
  if(a.p===2){
   cs.pose='bare';cs.no=Math.max(0,1.7-a.t);M.t=a.t;
   if(a.t>=1.7){const R=125;hdBoom(cs,'boom',M.x,M.y-20,.55,1.15);G.shake=Math.max(G.shake,.5);beep(90,.4,.1,'sawtooth');
    if(G.mode==='playing'&&!P.ghostT&&Math.hypot(P.x-M.x,P.y-ph()/2-(M.y-20))<R+pw()*.3)hurt(dmgOf(r));   /* đợt 2 */
    cs.no=0;a.p=3;a.t=0;M.st='stuck2'}
   return false}
  if(a.p===3){cs.pose='ready';if(a.t>=.3){M.st='recall';M.hit=false;a.p=4}return false}
  if(a.p===4){
   cs.pose='ready';const h=hdHand(b,cs),dx=h.x-M.x,dy=h.y-M.y,L=Math.hypot(dx,dy)||1,sp=880*K*dt;M.ux=dx/L;M.uy=dy/L;M.x+=M.ux*Math.min(sp,L);M.y+=M.uy*Math.min(sp,L);
   if(!M.hit&&G.mode==='playing'&&!P.ghostT&&Math.hypot(P.x-M.x,P.y-ph()/2-M.y)<24+pw()*.4){M.hit=true;hurt(dmgOf(r));hdBoom(cs,'hit',P.x,P.y-ph()/2,.4,.5)}   /* đợt 3 */
   if(L<=sp+10){cs.hasMace=true;M.st='hand';burstParts(h.x,h.y,'#c084fc',10);return true}
   return false}
  return false},
 meteor(b,cs,a,dt,r){a.t+=dt;cs.pose=cs.pose==='bare'?'bare':'meteor';const n=cs.p2?3:2;a.n=a.n||0;while(a.n<n&&a.t>a.n*.6){a.n++;spawnType('meteor');beep(420,.1,.05,'triangle')}return a.t>n*.6+.3},
 rift(b,cs,a,dt,r){
  if(a.p===undefined){if(!cs.hasMace||cs.mace.st!=='hand')return true;a.p=0}
  a.t+=dt;
  if(a.t<.7){cs.pose='down';cs.orbit=true;return false}
  if(!a.s){a.s=1;cs.orbit=false;cs.pose='slam';G.shake=Math.max(G.shake,.55);beep(70,.45,.1,'sawtooth');hdBoom(cs,'big',b.x,FLOOR-30,.6,1.0);
   const m=4+(cs.p2?2:0)+(r>=8?1:0);
   for(const sd of[-1,1])for(let k=0;k<m;k++){const x=b.x+sd*(80+k*118);if(x<WL+10||x>WR-10)continue;cs.cracks.push({x,t0:.25+k*.1,t1:3,w:30,sd:rnd(0,9)})}}
  cs.pose='slam';return a.t>1.05},
 hole(b,cs,a,dt,r){
  if(!a.s){a.s=1;const x=a.x!==undefined?a.x:clamp(P.x+rnd(-110,110),WL+90,WR-90);cs.holes.push({x:clamp(x,WL+90,WR-90),y:FLOOR-95,r:12,R:cs.p2?105:90,t:0,life:2.4});beep(150,.4,.07,'sine')}
  a.t+=dt;cs.pose=cs.pose==='bare'?'bare':'hole';return a.t>.7},
 arm(b,cs,a,dt,r){
  const K=cs.p2?1.2:1;
  if(a.p===undefined){a.p=0;a.t=0;cs.armOK=null;cs.armLand=null;cs.arm={x0:b.x,y0:b.y+8,tx:P.x,ty:P.y-ph()/2,ext:0,grab:false}}
  const A=cs.arm;a.t+=dt;A.x0=b.x;A.y0=b.y+8;
  if(a.p===0){cs.pose='reach';if(a.t<.4){A.tx=P.x;A.ty=P.y-ph()/2}
   if(a.t>=.58){a.p=1;a.t=0;const dx=A.tx-A.x0,dy=A.ty-A.y0,L=Math.hypot(dx,dy)||1;A.ux=dx/L;A.uy=dy/L;A.len=Math.min(640,L+120);A.ext=0;beep(180,.2,.08,'sawtooth')}
   return false}
  if(a.p===1){
   cs.pose='grab';A.ext=Math.min(A.len,A.ext+2300*K*dt);const vx=A.ux*A.ext,vy=A.uy*A.ext,px=P.x-A.x0,py=P.y-ph()/2-A.y0,L2=vx*vx+vy*vy||1,q=clamp((px*vx+py*vy)/L2,0,1),dd=Math.hypot(px-vx*q,py-vy*q);
   if(!A.grab&&dd<34&&!P.ghostT&&G.mode==='playing'){A.grab=true;a.p=2;a.t=0;A.wall=P.x<W/2?WL+16:WR-16;cs.armOK=true;popText('Bị tóm!',P.x,P.y-ph()-24,'#c084fc')}
   else if(A.ext>=A.len){cs.armOK=false;a.p=3;a.t=0}
   return false}
  if(a.p===2){
   cs.pose='grab';const d=Math.sign(A.wall-P.x)||1;P.x+=d*1100*dt;P.vx=0;P.vy=0;P.dash=0;
   if((A.wall-P.x)*d<=0){P.x=A.wall;hurt(dmgOf(r));P.root=Math.max(P.root||0,1.2);cs.armLand={x:P.x};cs.landX=P.x;hdBoom(cs,'big',P.x,P.y-ph()/2,.5,.6);G.shake=Math.max(G.shake,.5);beep(100,.3,.1,'square');a.p=3;a.t=0}
   return false}
  if(a.p===3){cs.pose='ready';A.ext=Math.max(0,A.ext-3000*dt);if(a.t>.3){cs.arm=null;return true}return false}
  return false},
 shield(b,cs,a,dt,r){
  if(!a.s){a.s=1;b.shield=true;cs.absorb=0;banner('🛡️ Hỗn Độn Đồng Hóa: khiên hấp thụ sát thương!');G.bannerT=2}
  a.t+=dt;cs.pose='ready';cs.shT=2.5-a.t;
  if(a.t>=2.5){b.shield=false;cs.shT=0;const n=clamp(Math.round(cs.absorb/10)+6,6,16),o=rnd(0,6.28);for(let i=0;i<n;i++){const q=o+i*6.283/n;G.bullets.push({type:'bshot',x:b.x,y:b.y,vx:Math.cos(q)*250,vy:Math.sin(q)*250,r:8})}hdBoom(cs,'big',b.x,b.y,.5,.7);beep(200,.3,.08,'sawtooth');return true}
  return false}
};
const HD_COMBOS=[
 {n:'Trận Địa Không Chùy',ok:(b,cs)=>b.hp/b.max>=.6&&cs.hasMace,steps:[{k:'chui',at:0},{k:'meteor',on:'stuck'}]},
 {n:'Hố Đen Giam Cầm & Xé Không Gian',ok:(b,cs)=>b.hp/b.max<.65&&cs.hasMace,steps:[{k:'hole',at:0},{k:'rift',at:1}]},
 {n:'Hư Vô Trảo & Đòn Kết Liễu',ok:(b,cs)=>b.hp/b.max<.4&&cs.hasMace,steps:[{k:'arm',at:0},{k:'chui',on:'land',needArm:true,a:{fast:true}}]},
 {n:'Hư Vô Lạc Ấn — Vạn Vật Quy Hỗn Độn',ok:(b,cs)=>b.hp/b.max<.5&&cs.hasMace,steps:[{k:'arm',at:0},{k:'hole',on:'land',needArm:true,a:{land:1}},{k:'meteor',on:'land',at:.5,needArm:true},{k:'rift',on:'land',at:.5,needArm:true},{k:'chui',on:'quiet',at:1.4,needArm:true}]}
];
function hdStartSkill(b,cs,k,a){const o=Object.assign({k,t:0},a||{});if(o.land&&cs.landX!==null)o.x=cs.landX;cs.sk.push(o)}
function hdTick(b,cs,dt,r){
 /* hố đen: hút nhẹ, phình to rồi nổ */
 for(const h of cs.holes){h.t+=dt;h.r=12+(h.R-12)*Math.min(1,h.t/h.life);
  const dx=h.x-P.x,dy=h.y-(P.y-ph()/2),d=Math.hypot(dx,dy);
  if(d<320&&!(P.dash>0)&&!P.ghostT&&G.mode==='playing')P.x=clamp(P.x+Math.sign(dx)*(40+100*h.r/h.R)*dt,WL+pw()/2,WR-pw()/2);
  if(h.t>=h.life){h.done=true;hdBoom(cs,'big',h.x,h.y,.6,1.15);G.shake=Math.max(G.shake,.55);beep(80,.5,.1,'sawtooth');if(G.mode==='playing'&&!P.ghostT&&d<h.R*1.45+pw()*.3)hurt(dmgOf(r))}}
 cs.holes=cs.holes.filter(h=>!h.done);
 /* vết nứt không gian: báo trước rồi gây sát thương suốt 3s */
 for(const c of cs.cracks){if(c.t0>0){c.t0-=dt;continue}c.t1-=dt;
  if(G.mode==='playing'&&!P.ghostT&&P.x+pw()/2>c.x-c.w/2&&P.x-pw()/2<c.x+c.w/2)hurt(dmgOf(r))}
 cs.cracks=cs.cracks.filter(c=>c.t1>0);
 for(const f of cs.fx)f.t+=dt;cs.fx=cs.fx.filter(f=>f.t<f.dur);
}
function hondonAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.cs||(b.cs=hdInit());cs.t+=dt;b.hr=70;
 if(!cs.p2&&b.hp/b.max<.5){cs.p2=true;banner('🌌 HỖN ĐỘN LỘ LÕI — Phase 2!');G.bannerT=2.6;G.flash=.35;G.shake=Math.max(G.shake,.5);beep(110,.5,.1,'sawtooth');burstParts(b.x,b.y,'#c084fc',30)}
 hdTick(b,cs,dt,r);
 const baseY=260+Math.sin(cs.t*1.6)*10;
 if(b.t<1.4){b.y=Math.min(baseY,b.y+260*dt);cs.pose=null;b.fr=HD_FR.idle[0];return}
 cs.face=P.x>=b.x?1:-1;
 /* bụi sao: biến mất → đổi chỗ → hiện lại */
 if(cs.mv){const m=cs.mv;m.t+=dt;
  if(m.t<.35)cs.vis=1-m.t/.35;else if(m.t<.7){if(!m.moved){m.moved=true;b.x=m.x}cs.vis=(m.t-.35)/.35}else{cs.vis=1;cs.mv=null}
  b.fr=HD_FR.smoke;return}
 /* di chuyển chậm bám theo người chơi */
 if(!cs.arm)b.x+=(clamp(P.x,220,680)-b.x)*.45*dt;
 b.y+=(baseY-b.y)*Math.min(1,4*dt);
 /* chạy các kỹ năng đang hoạt động */
 cs.pose=null;
 for(const a of cs.sk)a.done=HDS[a.k](b,cs,a,dt,r);
 cs.sk=cs.sk.filter(a=>!a.done);
 /* combo */
 if(cs.combo){const C=cs.combo;C.t+=dt;
  for(const st of C.def.steps){if(st.started)continue;
   if(st.needArm&&cs.armOK===false){C.cancel=true;break}
   const at=st.at||0,quiet=cs.sk.length===0;let go=false;
   if(st.on==='stuck')go=cs.mace.st==='stuck'||cs.mace.st==='stuck2';
   else if(st.on==='land')go=cs.armLand!==null&&C.t>=(C.landT=C.landT===undefined?C.t:C.landT)+at;
   else if(st.on==='quiet')go=quiet&&cs.armLand!==null&&C.t>=(C.landT||0)+at;
   else go=C.t>=at;
   if(go){st.started=true;hdStartSkill(b,cs,st.k,st.a)}else if(st.on==='quiet'||st.on==='land'||st.on==='stuck')break}
  if(C.cancel){popText('Chuỗi combo hụt!',b.x,b.y-100,'#94a3b8');cs.combo=null;cs.cd=1.2}
  else if(C.def.steps.every(s=>s.started)&&cs.sk.length===0){cs.combo=null;cs.cd=Math.max(1.0,2.1-.07*r)*(cs.p2?.75:1)}}
 /* chọn đòn kế tiếp */
 else if(cs.sk.length===0){
  cs.comboCD-=dt;cs.cd-=dt;
  if(cs.cd<=0){
   const el=HD_COMBOS.filter(c=>c.ok(b,cs)&&c.n!==cs.lastCombo);
   if(cs.comboCD<=0&&el.length&&Math.random()<.7){const c=pick(el);cs.combo={def:JSON.parse(JSON.stringify({steps:c.steps})),t:0,n:c.n};cs.combo.def.steps.forEach(s=>s.started=false);cs.lastCombo=c.n;cs.comboCD=rnd(5,7);cs.armOK=null;cs.armLand=null;cs.landX=null;banner('✦ Combo: '+c.n);G.bannerT=2.2}
   else{
    const ks=['meteor','hole','arm'];if(cs.hasMace&&cs.mace.st==='hand')ks.push('chui','rift','chui');if(cs.p2&&Math.random()<.35)ks.push('shield');if(Math.random()<.3)ks.push('smoke');
    let k;do{k=pick(ks)}while(k===cs.last&&ks.length>1&&Math.random()<.7);cs.last=k;
    if(k==='smoke'){cs.mv={t:0,x:b.x<450?rnd(560,760):rnd(140,340),moved:false};cs.cd=1.1}
    else{hdStartSkill(b,cs,k);cs.cd=Math.max(1.0,2.1-.07*r)*(cs.p2?.75:1)}}}}
 /* khung hình */
 const pz=cs.pose;
 b.fr=b.hit>0?HD_FR.hurt:pz?HD_FR[pz]:(cs.hasMace?HD_FR.idle[Math.floor(G.t*3)%3]:HD_FR.bare);
 if(b.fr===undefined)b.fr=HD_FR.idle[0];
}
function drawHonDon(b){
 const cs=b.cs,at=b.d.atlas;if(!cs||!(at&&at.complete&&at.naturalWidth))return;
 ctx.save();
 /* vết nứt không gian */
 for(const c of cs.cracks){ctx.save();
  if(c.t0>0){ctx.globalAlpha=.25+.2*Math.sin(G.t*20);ctx.strokeStyle='#c084fc';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(c.x,40);ctx.lineTo(c.x,FLOOR);ctx.stroke()}
  else{const g=ctx.createLinearGradient(c.x-c.w/2,0,c.x+c.w/2,0);g.addColorStop(0,'rgba(124,58,237,0)');g.addColorStop(.5,'rgba(10,6,24,.95)');g.addColorStop(1,'rgba(124,58,237,0)');ctx.fillStyle=g;ctx.fillRect(c.x-c.w/2,0,c.w,FLOOR);
   ctx.strokeStyle='#fde68a';ctx.lineWidth=2.5;ctx.shadowColor='#a855f7';ctx.shadowBlur=14;ctx.beginPath();let x=c.x;for(let y=0;y<=FLOOR;y+=22){x=c.x+Math.sin(y*.09+c.sd+G.t*8)*7;y?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
  ctx.restore()}
 /* hố đen Hỗn Độn Bạo */
 for(const h of cs.holes){const k=(h.r*2*1.2)/HD_FX[HD_I.hole][0];hdFx(at,HD_I.hole,h.x,h.y,G.t*2.2,k,.95);
  if(h.life-h.t<.8){ctx.save();ctx.globalAlpha=.35+.3*Math.sin(G.t*30);ctx.strokeStyle='#f87171';ctx.lineWidth=3;ctx.beginPath();ctx.arc(h.x,h.y,h.R*1.45,0,7);ctx.stroke();ctx.restore()}
  else{ctx.save();ctx.globalAlpha=.18;ctx.strokeStyle='#a78bfa';ctx.setLineDash([5,7]);ctx.beginPath();ctx.arc(h.x,h.y,h.R*1.45,0,7);ctx.stroke();ctx.restore()}}
 /* Chùy Hư Vô: bay / cắm đất / thu về, kèm xích nối với tay boss */
 const M=cs.mace,hp=hdHand(b,cs);
 if(M.st!=='hand'){
  ctx.save();ctx.strokeStyle='rgba(203,213,225,.55)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(hp.x,hp.y);ctx.lineTo(M.x,M.y);ctx.stroke();ctx.restore();
  if(M.st==='fly')hdFx(at,HD_I.fly,M.x,M.y,Math.atan2(M.uy,M.ux),.55);
  else if(M.st==='recall')hdFx(at,HD_I.recall,M.x,M.y,Math.atan2(M.uy,M.ux),.55);
  else{hdFx(at,HD_I.stuck,M.x,M.y-34,0,.9);
   if(M.st==='stuck'&&M.t>1.1){const a=(M.t-1.1)/.6;ctx.save();ctx.globalAlpha=.5+.3*Math.sin(G.t*24);ctx.strokeStyle='#f87171';ctx.lineWidth=3;ctx.beginPath();ctx.arc(M.x,M.y-20,125*Math.min(1,a+.2),0,7);ctx.stroke();ctx.restore();hdFx(at,HD_I.ring,M.x,M.y-34,0,.5+a*.6,.7)}}}
 /* Tay Hư Không */
 if(cs.arm){const A=cs.arm;let tx=A.x0+(A.ux||0)*A.ext,ty=A.y0+(A.uy||0)*A.ext;if(A.grab){tx=P.x;ty=P.y-ph()/2}
  ctx.save();
  if(A.ext===0){ctx.globalAlpha=.4+.2*Math.sin(G.t*26);ctx.strokeStyle='#c084fc';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(A.x0,A.y0);ctx.lineTo(A.tx,A.ty);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(A.tx,A.ty,26,0,7);ctx.stroke()}
  else{const g=ctx.createLinearGradient(A.x0,A.y0,tx,ty);g.addColorStop(0,'rgba(76,29,149,.95)');g.addColorStop(.6,'rgba(168,85,247,.9)');g.addColorStop(1,'rgba(253,230,138,.95)');ctx.strokeStyle=g;ctx.lineCap='round';ctx.shadowColor='#a855f7';ctx.shadowBlur=18;ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(A.x0,A.y0);ctx.lineTo(tx,ty);ctx.stroke();
   ctx.shadowBlur=0;ctx.fillStyle='#fef9c3';for(let i=0;i<7;i++){const q=(i/7+G.t*.8)%1;ctx.globalAlpha=.8;ctx.fillRect(A.x0+(tx-A.x0)*q-1,A.y0+(ty-A.y0)*q+Math.sin(q*18+G.t*10)*6-1,3,3)}
   ctx.globalAlpha=1;ctx.fillStyle='#a855f7';ctx.beginPath();ctx.arc(tx,ty,13,0,7);ctx.fill()}
  ctx.restore()}
 /* quầng Phase 2 + khiên Đồng Hóa */
 ctx.translate(b.x+(cs.p2?rnd(-1.2,1.2):0),b.y);
 if(cs.p2){const g=ctx.createRadialGradient(0,0,10,0,0,130);g.addColorStop(0,'rgba(248,113,113,'+(.28+.12*Math.sin(G.t*9))+')');g.addColorStop(1,'rgba(168,85,247,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,130,0,7);ctx.fill()}
 if(b.shield){ctx.save();ctx.globalAlpha=.4+.15*Math.sin(G.t*10);ctx.strokeStyle='#e9d5ff';ctx.fillStyle='rgba(124,58,237,.22)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,98,0,7);ctx.fill();ctx.stroke();ctx.restore()}
 if(cs.orbit)hdFx(at,HD_I.orbit,0,40,G.t*3,.9,.9);
 ctx.globalAlpha=clamp(cs.vis,0,1);ctx.shadowColor=cs.p2?'#ef4444':'#a855f7';ctx.shadowBlur=cs.p2?24:12;
 {const f=b.fr||0;ctx.drawImage(at,(f%6)*HD_C,Math.floor(f/6)*HD_C,HD_C,HD_C,-HD_C/2,-HD_C/2,HD_C,HD_C)}
 ctx.restore();
 /* nổ / va chạm */
 for(const f of cs.fx){const a=1-f.t/f.dur;hdFx(at,HD_I[f.k],f.x,f.y,0,f.sc*(.7+.5*(f.t/f.dur)),Math.min(1,a*1.6))}
}
/* ============ CỰ LONG CỔ ĐẠI (boss map Long Chủng, ai: "dragon") ============
   Chủ yếu đánh xa: Cầu Lửa Liên Thanh → Luồng Lửa Quét Sàn (liên kết). Mưa Lửa → Hỏa Cầu Dung Nham (liên kết).
   Giáp Vảy Rồng: bật định kỳ, chịu 8 phát trúng là vỡ → Choáng 3 giây (không phun lửa).
   Cận chiến chỉ khi người chơi áp sát: Dậm Chân (sóng xung kích) hoặc Cắn Xé Nhanh. Dưới 50% máu: nhịp nhanh hơn. */
const DRG_FR={idle:[0,6,7],armor:[1,2,3],stun:[5,11],hurt:8,volley:16,sweep:17,rain:18,magma:19,stomp:14,snap:13,defeat:21};
function dragonAI(b,dt){
 if(G.timeStop>0)return;
 sinZones(dt);
 const r=G.round,cs=b.cs||(b.cs={m:'in',t:0,cd:2.6,act:null,at:0,fire:false,next:null,last:'',armorT:8,armorHP:8,armorOn:false,stunT:0,ph:1});
 b.hr=70;b.vis=1;
 if(cs.m==='in'){b.y=Math.min(FLOOR-100,b.y+160*dt);if(b.t>1.2)cs.m='run'}
 else b.y+=((FLOOR-100+Math.sin(G.t*1.5)*3)-b.y)*Math.min(1,4*dt);
 if(cs.ph===1&&b.hp/b.max<.5){cs.ph=2;banner('🔥 CỰ LONG NỔI GIẬN!');G.bannerT=2.5;beep(80,.6,.12,'sawtooth')}
 /* giáp vảy */
 if(cs.stunT>0){cs.stunT-=dt;b.shield=false;if(cs.stunT<=0){cs.armorOn=false;cs.armorT=(cs.ph===2?7:9)}}
 else if(cs.armorOn){b.shield=cs.armorHP>0;if(cs.armorHP<=0){cs.armorOn=false;cs.stunT=3;cs.act=null;cs.next=null;b.shield=false;banner('💥 GIÁP VỠ! Cự Long choáng');G.bannerT=2;beep(150,.4,.1,'square');burstParts(b.x,b.y-30,'#fbbf24',24)}}
 else{cs.armorT-=dt;if(cs.armorT<=0){cs.armorOn=true;cs.armorHP=8;b.shield=true;banner('🛡️ Giáp Vảy Rồng!');G.bannerT=1.2;beep(200,.25,.06,'triangle')}}
 const sp=(b.enr?1.15:1)*(cs.ph===2?1.2:1);
 if(cs.stunT>0){b.fr=DRG_FR.stun[Math.floor(G.t*2)%2];return}
 if(cs.act){
  cs.at+=dt;const a=cs.act,t=cs.at;
  if(a==='volley'){
   if(t>=.6&&!cs.fire){cs.fire=true;const n=(r>=6?5:3)+(cs.ph===2?2:0);for(let i=0;i<n;i++){const q=Math.atan2(P.y-ph()/2-b.y,P.x-b.x)+(i-(n-1)/2)*.16;setTimeout(()=>{if(G.boss&&!G.boss.dead&&G.mode==='playing')G.bullets.push({type:'dfire',x:b.x+30,y:b.y-30,vx:Math.cos(q)*(330+r*6),vy:Math.sin(q)*(330+r*6),r:11})},i*120)}beep(180,.15,.05,'sawtooth')}
   if(t>=1.0){cs.act=null;cs.next='sweep'}
  }else if(a==='sweep'){
   if(t>=.5&&!cs.fire){cs.fire=true;const d=P.x<b.x?-1:1;sinZ({k:'flame',x:d>0?b.x+40:WL,y:FLOOR-40,w:Math.max(260,Math.abs(P.x-b.x)+200),h:40,t0:.2,t1:.9,hit:true,c:'#f97316'});beep(120,.6,.08,'sawtooth')}
   if(t>=1.4){cs.act=null}
  }else if(a==='rain'){
   if(t>=.5&&!cs.fire){cs.fire=true;for(let i=0;i<8;i++)setTimeout(()=>{if(G.boss&&!G.boss.dead&&G.mode==='playing')G.bullets.push({type:'dfire',x:rnd(WL+30,WR-30),y:-10,vx:0,vy:260+r*6,r:9})},i*160)}
   if(t>=1.6){cs.act=null;cs.next='magma'}
  }else if(a==='magma'){
   if(t>=.8&&!cs.fire){cs.fire=true;const base=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);G.bullets.push({type:'dfire',x:b.x,y:b.y-20,vx:Math.cos(base)*(240+r*4),vy:Math.sin(base)*(240+r*4),r:22});beep(70,.3,.1,'sawtooth')}
   if(t>=1.1){cs.act=null;if(cs.ph===2)cs.next='volley'}
  }else if(a==='stomp'){
   if(t>=.6&&!cs.fire){cs.fire=true;for(const d of[-1,1])G.bullets.push({type:'dfire',x:b.x+d*40,y:FLOOR-14,vx:d*(340+r*7),vy:0,r:14});burstParts(b.x,FLOOR-4,'#fbbf24',16);beep(60,.35,.12,'square');
    /* Dậm chân kích hoạt Động Đất của map (dùng hệ thống sự kiện có sẵn) */
    if(!G.ev){G.ev={k:'quake',t:4,dur:4,tr:.5,dust:0};banner('🌋 CỰ LONG DẬM CHÂN — ĐỘNG ĐẤT!');G.bannerT=2}}
   if(t>=.9){cs.act=null;if(cs.ph===2)cs.next='snap'}
  }else if(a==='snap'){
   if(t>=.4&&!cs.fire){cs.fire=true;sinZ({k:'bite',x:b.x-130,y:b.y-30,w:130,h:60,t0:0,t1:.25,hit:true,c:'#ef4444'})}
   if(t>=.7){cs.act=null}
  }
 }
 if(!cs.act){
  if(cs.next){const nx=cs.next;cs.next=null;cs.act=nx;cs.at=0;cs.fire=false}
  else{cs.cd-=dt;if(cs.cd<=0){
   const close=Math.abs(P.x-b.x)<160&&P.y>b.y-80;
   let ks=cs.ph===1?['volley','rain','volley']:['volley','rain','sweep','volley'];
   if(close)ks=['stomp','snap'];
   let k;do{k=pick(ks)}while(k===cs.last&&ks.length>1&&Math.random()<.6);cs.last=k;
   cs.act=k;cs.at=0;cs.fire=false;cs.cd=Math.max(1.0,2.4-.05*r)*(b.enr?.8:1)*(1/sp);
  }}
 }
 b.fr=b.hit>0?DRG_FR.hurt:(cs.act==='volley'?DRG_FR.volley:cs.act==='sweep'?DRG_FR.sweep:cs.act==='rain'?DRG_FR.rain:cs.act==='magma'?DRG_FR.magma:cs.act==='stomp'?DRG_FR.stomp[cs.at<.6?0:1]:cs.act==='snap'?DRG_FR.snap:DRG_FR.idle[Math.floor(G.t*3)%3]);
}
function drawDragon(b){
 const at=b.d.atlas;
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*1.5)*3);
 if(b.shield){ctx.globalAlpha=.4+.15*Math.sin(G.t*6);ctx.strokeStyle='#fbbf24';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,-10,88,70,0,0,7);ctx.stroke()}
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;ctx.globalAlpha=1;{const _C=b.d.fw||128,_D=b.d.fw?208:192;ctx.drawImage(at,(f%6)*_C,Math.floor(f/6)*_C,_C,_C,-_D/2,-_D/2,_D,_D)}}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,60,0,7);ctx.fill()}
 ctx.restore();
}

/* Thiên tai của map:
   Rạp Xiếc: đèn sân khấu tắt → vùng tối trên sàn; sau 1 giây trong vùng tối, 3 đạn rơi từ trên xuống.
   Sa Mạc: cát lún hút người chơi về tâm vùng và làm chậm; bão cát đẩy đạn lệch hướng trong 2.5 giây. */
function envHazardTick(dt){
 if(G.mode!=='playing'||!G.map)return;
 const id=G.map.id;
 if(id==='nest'){
  /* Nhịp Đập Tổ Mẫu: cảnh báo 1 giây, rồi tơ dính trên sàn và dịch ăn mòn rơi từ trần */
  G.silk=(G.silk||[]).filter(z=>(z.t-=dt)>0);
  G.nestCD-=dt;if(G.nestCD<=0&&!G.nestPulse){G.nestCD=rnd(15,20);G.nestPulse={warn:1,spots:[]};G.nestShakeT=1.2;for(let k=0;k<3;k++)G.nestPulse.spots.push(rnd(WL+60,WR-60))}
  G.nestShakeT=Math.max(0,(G.nestShakeT||0)-dt);
  if(G.nestPulse){const p=G.nestPulse;p.warn-=dt;if(p.warn<=0){for(const x of p.spots){G.silk.push({x,w:110,t:4});G.bullets.push({type:'acid',x,y:40,vx:0,vy:0,r:9})}G.nestPulse=null}}
  for(const z of G.silk){if(Math.abs(P.x-z.x)<z.w/2&&P.gnd&&G.mode==='playing'&&!P.lo_stable){P.slow=Math.max(P.slow||0,.3)}}
  /* Ấu trùng: 1–2 bọc nhỏ ven sàn nở và bò ngang */
  G.larvaCD=(G.larvaCD===undefined?6:G.larvaCD)-dt;if(G.larvaCD<=0&&G.mode==='playing'){G.larvaCD=rnd(7,10);const n=Math.random()<.5?1:2;for(let k=0;k<n;k++){const left=Math.random()<.5;G.bullets.push({type:'larva',x:left?WL+10:WR-10,y:FLOOR-9,vx:(left?1:-1)*(120+G.round*5),vy:0,r:8,age:0,hp:2})}}
 }else if(id==='thoikhong'){
  /* Time Pocket: mở 1-2 vòng xoáy (báo trước 0.6s). Lam = Trì Trệ (đạn chậm 50%, đứng lâu >1.1s làm Dash chậm); Vàng = Gia Tốc (đạn nhanh gấp đôi, hồi Dash nhanh gấp đôi) */
  G.tp=G.tp||[];G.tpCD=(G.tpCD===undefined?4:G.tpCD)-dt;
  if(G.tpCD<=0&&G.tp.length<2){G.tpCD=rnd(7,10);const n=G.tp.length?1:(Math.random()<.5?1:2),r=Math.round(ph()*1.5);for(let k=0;k<n;k++)G.tp.push({x:rnd(WL+r+10,WR-r-10),y:rnd(FLOOR-120,FLOOR-30),r,k:(k===0?Math.random()<.5:G.tp.length&&G.tp[0].k==='blue'?false:true)?'blue':'gold',t:0,tel:.6,life:6.5});banner('🌀 Vết nứt thời gian mở ra!');G.bannerT=1.5}
  let inB=false,inG=false;
  for(const z of G.tp){z.t+=dt;if(z.t<z.tel)continue;if(Math.hypot(P.x-z.x,(P.y-ph()/2)-z.y)<z.r+pw()/2){if(z.k==='blue')inB=true;else inG=true}}
  G.tp=G.tp.filter(z=>z.t<z.life);
  P.tpB=inB?(P.tpB||0)+dt:Math.max(0,(P.tpB||0)-dt*.5);
  if(P.tpB>1.1&&!(P.tpDashSlow>0)){P.tpDashSlow=3;popText('⏳ Dash chậm',P.x,P.y-ph()-24,'#7dd3fc')}
  P.tpDashSlow=Math.max(0,(P.tpDashSlow||0)-dt);
  if(inG&&!P.tpGold)popText('⚡ Gia tốc',P.x,P.y-ph()-24,'#fde68a');
  P.tpGold=inG;
 }else if(id==='abyss'){
  /* Thủy triều: 8 giây dâng (giảm trọng lực, tăng độ cao nhảy) rồi 8 giây rút (lộ khe lân tinh) */
  G.tideT+=dt;if(G.tideT>=16)G.tideT-=16;G.tideHigh=G.tideT<8;
  /* Lực Hút Quy Khư: cảnh báo 1.2 giây rồi hút người chơi về tâm xoáy trong ~4 giây */
  G.vortCD-=dt;if(!G.vortex&&G.vortCD<=0){G.vortCD=rnd(14,18);G.vortex={x:rnd(WL+120,WR-120),t:4.2,warn:1.2}}
  if(G.vortex){const v=G.vortex;v.t-=dt;if(v.warn>0)v.warn-=dt;else if(G.mode==='playing'&&!P.lo_stable&&!(P.dash>0)){const d=v.x-P.x;const away=(P.face||1)*Math.sign(d)<0;const k=away?.45:1;P.x+=clamp(d,-200,200)*.5*k*dt}
   if(v.t<=0)G.vortex=null}
 }else if(id==='poison'){
  /* Chướng khí: tổ kén rung cảnh báo 1.5 giây rồi đám độc lan từ một mép tường vào sân */
  G.toxic=(G.toxic||[]).filter(z=>(z.t-=dt)>0);
  G.toxCD-=dt;if(G.toxCD<=0&&G.toxic.length<2){G.toxCD=rnd(15,20);const side=Math.random()<.5?-1:1;G.toxic.push({side,reach:0,t:6,warn:1.5,dmgT:0})}
  for(const z of G.toxic){if(z.warn>0){z.warn-=dt}else{z.reach=Math.min(230,z.reach+140*dt)}
   const x0=z.side<0?WL:WR-z.reach,x1=z.side<0?WL+z.reach:WR;
   if(z.warn<=0&&P.x>=x0&&P.x<=x1&&G.mode==='playing'){z.dmgT-=dt;if(z.dmgT<=0){z.dmgT=.8;hurt(1);popText('☠️ -10',P.x,P.y-ph()-10,'#84cc16')}}
  }
 }else if(id==='circus'){
  G.spot=(G.spot||[]).filter(z=>(z.t-=dt)>0);
  G.spotCD-=dt;if(G.spotCD<=0&&G.spot.length<2){G.spotCD=rnd(5,7);const w=rnd(120,170),x=rnd(WL+w/2,WR-w/2);G.spot.push({x,w,t:4,arm:0})}
  for(const z of G.spot){z.arm+=dt;if(!z.dropped&&z.arm>=1){z.dropped=true;for(let i=0;i<3;i++)G.bullets.push({type:'bshot',x:z.x+(i-1)*z.w*.3,y:-10,vx:0,vy:340+G.round*6,r:9})}}
 }else if(id==='desert'){
  G.sand=(G.sand||[]).filter(z=>(z.t-=dt)>0);
  G.sandCD-=dt;if(G.sandCD<=0&&G.sand.length<2){G.sandCD=rnd(6,9);const w=rnd(130,170);G.sand.push({x:rnd(WL+w/2,WR-w/2),w,t:6})}
  for(const z of G.sand){if(Math.abs(P.x-z.x)<z.w/2&&P.gnd&&!(P.dash>0)&&!P.lo_stable){P.x+=clamp(z.x-P.x,-60*dt,60*dt);P.slow=Math.max(P.slow||0,.3)}}
  G.dsStormCD-=dt;
  if(G.dsStorm){G.dsStorm.t-=dt;for(const q of G.bullets){if(q.vx!==undefined&&!q.dead)q.vx+=G.dsStorm.dir*70*dt;}if(G.dsStorm.t<=0)G.dsStorm=null}
  else if(G.dsStormCD<=0){G.dsStormCD=rnd(12,16);G.dsStorm={t:2.5,dir:Math.random()<.5?-1:1};banner('🌪️ BÃO CÁT!');G.bannerT=1.5}
 }
}
function drawHazards(){
 if(!G.map||G.mode!=='playing')return;
 if(G.map.id==='nest'){
  for(const z of G.silk||[]){ctx.save();ctx.globalAlpha=.45;ctx.strokeStyle='#e5e7eb';ctx.lineWidth=1;for(let k=0;k<8;k++){const x=z.x-z.w/2+k*z.w/7;ctx.beginPath();ctx.moveTo(x,FLOOR-14);ctx.lineTo(x+(k%2?6:-6),FLOOR-2);ctx.stroke()}ctx.restore()}
  if(G.nestPulse){const p=G.nestPulse;for(const x of p.spots){ctx.save();ctx.globalAlpha=.4+.4*Math.sin(G.t*18);ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.ellipse(x,FLOOR-4,38,6,0,0,7);ctx.fill();ctx.restore()}}
 }
 if(G.map.id==='abyss'){
  if(G.tideHigh){ctx.save();ctx.globalAlpha=.22+.05*Math.sin(G.t*2);ctx.fillStyle='#0ea5e9';ctx.fillRect(WL,FLOOR-70,WR-WL,70);ctx.restore()}
  else{ctx.save();ctx.globalAlpha=.6+.3*Math.sin(G.t*6);ctx.strokeStyle='#67e8f9';ctx.shadowColor='#67e8f9';ctx.shadowBlur=8;ctx.lineWidth=2;for(let i=0;i<5;i++){const x=WL+60+i*170+Math.sin(i*3.1)*30;ctx.beginPath();ctx.moveTo(x,FLOOR-4);ctx.lineTo(x+18,FLOOR-14);ctx.lineTo(x+6,FLOOR-22);ctx.stroke()}ctx.restore()}
  const v=G.vortex;if(v){ctx.save();ctx.translate(v.x,FLOOR-60);if(v.warn>0){ctx.globalAlpha=.4+.4*Math.sin(G.t*16);ctx.strokeStyle='#a5f3fc';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,60,0,7);ctx.stroke()}else{ctx.rotate(G.t*6);ctx.globalAlpha=.7;ctx.strokeStyle='#0c4a6e';ctx.lineWidth=6;for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(0,0,20+k*16,0,4.2);ctx.stroke()}}ctx.restore()}
 }
 if(G.map.id==='poison'){for(const z of G.toxic||[]){const x0=z.side<0?WL:WR-z.reach;ctx.save();
   if(z.warn>0){ctx.globalAlpha=.35+.35*Math.sin(G.t*14);ctx.fillStyle='#84cc16';ctx.fillRect(z.side<0?WL:WR-6,FLOOR-180,6,180)}
   else{ctx.globalAlpha=.55+.1*Math.sin(G.t*3);const g=ctx.createLinearGradient(x0,0,x0+z.reach,0);g.addColorStop(0,'rgba(132,204,22,.55)');g.addColorStop(1,'rgba(132,204,22,.05)');ctx.fillStyle=g;ctx.fillRect(x0,0,z.reach,FLOOR)}
   ctx.restore()}}
 if(G.map.id==='circus'){for(const z of G.spot||[]){const k=Math.min(1,z.t/.5,(4-z.t)/.4);ctx.save();ctx.globalAlpha=.7*Math.max(0,k);ctx.fillStyle='#020617';ctx.fillRect(z.x-z.w/2,FLOOR-70,z.w,80);ctx.globalAlpha=Math.max(0,k)*.5;ctx.fillStyle=z.arm>=1?'#f43f5e':'#facc15';ctx.fillRect(z.x-z.w/2,FLOOR-70,z.w,4);ctx.restore()}}
 if(G.map.id==='thoikhong'){for(const z of G.tp||[]){const tl=z.t<z.tel,fade=Math.min(1,(z.life-z.t)/.6),col=z.k==='blue'?'56,189,248':'251,191,36',hex=z.k==='blue'?'#7dd3fc':'#fde68a',T=G.t;ctx.save();ctx.translate(z.x,z.y);
   if(tl){const p=z.t/z.tel;ctx.globalAlpha=.4+.4*Math.sin(T*30);ctx.strokeStyle=hex;ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(0,0,z.r*(.4+.6*p),0,7);ctx.stroke();ctx.setLineDash([])}
   else{ctx.globalAlpha=.9*fade;const g=ctx.createRadialGradient(0,0,2,0,0,z.r);g.addColorStop(0,`rgba(${col},.05)`);g.addColorStop(.7,`rgba(${col},.22)`);g.addColorStop(1,`rgba(${col},.5)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,z.r,0,7);ctx.fill();
    ctx.strokeStyle=hex;ctx.lineWidth=2.4;ctx.shadowColor=hex;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(0,0,z.r,0,7);ctx.stroke();ctx.shadowBlur=0;
    const dir=z.k==='blue'?-1:1;for(let i=0;i<3;i++){const a0=T*dir*(z.k==='blue'?1.2:3.4)+i*2.094;ctx.globalAlpha=.7*fade;ctx.lineWidth=2.4;ctx.beginPath();for(let q=0;q<=16;q++){const u=q/16,a=a0+u*1.6;ctx.lineTo(Math.cos(a)*z.r*(.15+.82*u),Math.sin(a)*z.r*(.15+.82*u))}ctx.stroke()}
    ctx.globalAlpha=.8*fade;ctx.lineWidth=2;const hs=T*dir*(z.k==='blue'?.9:4);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(hs)*z.r*.55,Math.sin(hs)*z.r*.55);ctx.moveTo(0,0);ctx.lineTo(Math.cos(hs*.083-1.57)*z.r*.35,Math.sin(hs*.083-1.57)*z.r*.35);ctx.stroke();
    for(let i=0;i<12;i++){const a=i*.5236;ctx.fillStyle=hex;ctx.fillRect(Math.cos(a)*z.r*.9-1,Math.sin(a)*z.r*.9-1,2,2)}
    ctx.fillStyle=hex;ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText(z.k==='blue'?'⏳ Trì Trệ':'⚡ Gia Tốc',0,-z.r-6)}
   ctx.restore()}}
 if(G.map.id==='desert'){for(const z of G.sand||[]){ctx.save();ctx.globalAlpha=.55+.1*Math.sin(G.t*4);const g=ctx.createRadialGradient(z.x,FLOOR-8,4,z.x,FLOOR-8,z.w/2);g.addColorStop(0,'rgba(120,80,30,.9)');g.addColorStop(1,'rgba(180,130,60,0)');ctx.fillStyle=g;ctx.fillRect(z.x-z.w/2,FLOOR-30,z.w,36);ctx.restore()}
  if(G.dsStorm){ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#fde68a';for(let i=0;i<24;i++){const x=((G.t*600+i*97)%(W+80))-40,y=(i*53)%H;ctx.fillRect(x*G.dsStorm.dir+(G.dsStorm.dir<0?W:0)*0,y,30,2)}ctx.restore()}}
}

/* ============ HỀ MA QUÁI (boss map Rạp Xiếc Ma Quái, ai: "jester") ============
   Điểm Vui Vẻ = (máu đã mất)/(máu tối đa) × 100. Điểm càng cao: đạn bất ngờ càng to, đoàn xiếc sinh thêm bản sao.
   Mỗi 10 giây có một Tiết Mục (cấm nhảy / cấm kỹ năng / cấm hồi máu / cấm hiệu ứng) kéo dài 6 giây.
   Đoàn xiếc: mỗi 30 điểm vui vẻ là một bản sao (tối đa 3); bản sao bắn đạn và có thể bị bắn hạ.
   Chết Thay: khi máu dưới 25%, hiến tế một bản sao để hồi 30% máu. */
const JES_FR={idle:[0,1],cards:3,juggle:4,orbs:5,stun:6,clone:7,hide:8,rise:9,hurt:10,spin:11};
const JES_RULES=['nojump','noskill','noheal','noeffect'];
const JES_RULE_N={nojump:'🎪 Tiết mục: CẤM NHẢY',noskill:'🎪 Tiết mục: CẤM KỸ NĂNG',noheal:'🎪 Tiết mục: CẤM HỒI MÁU',noeffect:'🎪 Tiết mục: CẤM HIỆU ỨNG'};
function jesterAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.js||(b.js={m:'in',t:0,cd:2.2,act:null,at:0,fire:false,next:null,last:'',rule:0,surT:3.5,clT:4,pos:450,tp:0,heal:0,joy:0});
 b.hr=64;b.vis=1;
 const joy=Math.max(0,Math.min(100,(1-b.hp/b.max)*100)); cs.joy=joy;cs.sac=Math.max(0,(cs.sac||0)-dt);cs.ruleF=Math.max(0,(cs.ruleF||0)-dt);G.jfx=(G.jfx||[]).filter(e=>(e.t-=dt)>0);
 const clones=G.bullets.filter(q=>q.type==='jclone'&&!q.dead);
 /* tiết mục mỗi 10 giây, kéo dài 6 giây */
 cs.ruleT=(cs.ruleT||0)-dt;
 if(cs.ruleT<=0){G.jesterRule=null;jesterRestoreCores()}
 cs.ruleCD=(cs.ruleCD===undefined?10:cs.ruleCD)-dt;
 if(cs.ruleCD<=0){cs.ruleCD=10;const k=pick(JES_RULES);G.jesterRule=k;cs.ruleT=6;cs.ruleF=.9;if(k==='noeffect')jesterSaveCores();banner(JES_RULE_N[k]);G.bannerT=2.2;beep(220,.3,.08,'square')}
 /* đoàn xiếc: bản sao theo mốc điểm vui vẻ */
 const want=Math.min(3,Math.floor(joy/30));
 if(clones.length<want&&G.mode==='playing'){cs.clT-=dt;if(cs.clT<=0){cs.clT=3;const used=clones.map(q=>q.slot);let slot=0;while(used.includes(slot))slot++;const x=clamp(W-b.x+(slot-1)*120,WL+60,WR-60);G.bullets.push({type:'jclone',x,y:FLOOR-120,vx:0,vy:0,r:34,age:0,ph:rnd(0,6),baseY:FLOOR-120,hp:6,slot});burstParts(x,FLOOR-120,'#a855f7',22);burstParts(x,FLOOR-120,'#fbbf24',8);beep(300,.2,.06,'triangle');banner('🃏 Đoàn xiếc: thêm 1 bản sao!');G.bannerT=1.2}}
 /* chết thay: hi sinh bản sao để hồi 30% máu */
 if(b.hp/b.max<.25&&clones.length>0&&cs.heal<=0&&(G.jesSac||0)<3){const c=clones[0];c.dead=true;G.jesSac=(G.jesSac||0)+1;cs.sacN=G.jesSac;b.hp=Math.min(b.max,b.hp+b.max*.3);cs.heal=5;cs.sac=1.4;(G.jfx=G.jfx||[]).push({x1:c.x,y1:c.y,t:.9});burstParts(c.x,c.y,'#facc15',24);burstParts(c.x,c.y,'#a855f7',14);G.shake=Math.max(G.shake,.25);banner('🎭 Chết Thay! Hồi 30% máu ('+cs.sacN+'/3)'+(cs.sacN>=3?' — hết lượt, không thể dùng nữa trong vòng này':''));G.bannerT=2.4}
 cs.heal-=dt;
 if(cs.m==='in'){b.y=Math.min(120,b.y+200*dt);if(b.t>1.2){cs.m='run';cs.pos=450}}
 else b.y+=((118+Math.sin(G.t*1.8)*8)-b.y)*Math.min(1,4*dt);
 b.x+=(cs.pos-b.x)*Math.min(1,4*dt);
 /* Đạn bất ngờ: ngẫu nhiên, to dần theo điểm vui vẻ */
 cs.surT-=dt;
 if(cs.surT<=0&&G.mode==='playing'){cs.surT=Math.max(2,4.2-joy/40);const n=joy>60?2:1;for(let i=0;i<n;i++){const t=pick(['orb','sine','homing','burst','bomb']);spawnType(t);const q=G.bullets[G.bullets.length-1];if(q)q.r=(q.r||10)*(1+joy/150)}}
 const sp=b.enr?1.15:1;
 if(cs.act){
  cs.at+=dt;const a=cs.act,t=cs.at;
  if(a==='confetti'){
   if(t>=.6&&!cs.fire){cs.fire=true;const n=(r>=6?7:5)+Math.floor(joy/35);for(let i=0;i<n;i++){const q=Math.atan2(P.y-ph()/2-b.y,P.x-b.x)+(i-(n-1)/2)*.2;G.bullets.push({type:'bshot',x:b.x,y:b.y,vx:Math.cos(q)*(300+r*6+joy),vy:Math.sin(q)*(300+r*6+joy),r:9})}beep(420,.1,.05,'triangle')}
   if(t>=1){cs.act=null;cs.next='juggle'}
  }else if(a==='juggle'){
   if(t>=.4&&!cs.fire){cs.fire=true;for(let i=0;i<3;i++){const d=i%2?1:-1;setTimeout(()=>{if(G.boss&&!G.boss.dead&&G.mode==='playing')G.bullets.push({type:'bshot',x:d>0?WL+10:WR-10,y:60+i*40,vx:d*(300+r*5),vy:200+joy*2,r:8})},i*180)}}
   if(t>=1.2){cs.act=null}
  }else if(a==='cloneshot'){
   if(t>=.5&&!cs.fire){cs.fire=true;for(const c of clones){const q=Math.atan2(P.y-ph()/2-c.y,P.x-c.x);G.bullets.push({type:'bshot',x:c.x,y:c.y,vx:Math.cos(q)*(320+r*6),vy:Math.sin(q)*(320+r*6),r:9})}}
   if(t>=.9){cs.act=null}
  }else if(a==='tp'){
   if(t>=.35&&!cs.fire){cs.fire=true;cs.pos=pick([240,450,660].filter(x=>Math.abs(x-b.x)>120))}
   if(t>=.8){cs.act=null}
  }
 }
 if(!cs.act){
  if(cs.next){const nx=cs.next;cs.next=null;cs.act=nx;cs.at=0;cs.fire=false}
  else{cs.cd-=dt;if(cs.cd<=0){
   let ks=['confetti','juggle','tp'];if(clones.length>0)ks.push('cloneshot');
   let k;do{k=pick(ks)}while(k===cs.last&&ks.length>1&&Math.random()<.6);cs.last=k;
   cs.act=k;cs.at=0;cs.fire=false;
   if(k==='tp'&&Math.random()<.5)cs.next='confetti';
   if(k==='confetti')cs.next=Math.random()<.4?'juggle':null;
   cs.cd=Math.max(1.1,2.5-.05*r-joy/120)*(b.enr?.8:1)*(1/sp);
  }}
 }
 const f=cs.act;
 if(f==='tp'){b.vis=cs.at<.35?1-cs.at/.35:Math.min(1,(cs.at-.35)/.45)}
  b.fr=b.hit>0?JES_FR.hurt:(cs.sac>0?JES_FR.spin:cs.ruleF>0?JES_FR.stun:f==='confetti'?(cs.at<.6?JES_FR.cards:JES_FR.orbs):f==='juggle'?JES_FR.juggle:f==='cloneshot'?JES_FR.clone:f==='tp'?(cs.at<.35?2:JES_FR.rise):(b.hp/b.max<.4?JES_FR.rise:JES_FR.idle[Math.floor(G.t*2)%2]));
}
/* Cấm hiệu ứng: cất tạm mọi cờ lõi (lo_*) để toàn bộ lõi bị vô hiệu, rồi khôi phục khi hết tiết mục */
function jesterSaveCores(){
 if(G.jesterSaved)return;
 G.jesterSaved={};for(const k of Object.keys(P)){if(k.startsWith('lo_')&&P[k]){G.jesterSaved[k]=P[k];delete P[k]}}
}
function jesterRestoreCores(){
 if(!G.jesterSaved)return;
 for(const k in G.jesterSaved)P[k]=G.jesterSaved[k];
 G.jesterSaved=null;
}
const JES_TMP=document.createElement('canvas');JES_TMP.width=JES_TMP.height=128;
/* Bản sao: dùng chính sprite của Hề, nhuộm tím bán trong suốt, hiện ra từ rèm sân khấu; bắn đạn thì đổi sang tư thế tung bài */
function drawJClone(b){
 const B=G.boss,at=B&&B.d&&B.d.atlas,age=b.age||0,fade=Math.min(1,age/.7);
 ctx.save();
 if(at&&at.complete&&at.naturalWidth){
  if(age<.7){ctx.globalAlpha=1-fade;ctx.drawImage(at,(JES_FR.hide%6)*128,Math.floor(JES_FR.hide/6)*128,128,128,-60,-72,120,120)}
  const shoot=B&&B.js&&B.js.act==='cloneshot'&&B.js.at>.15,f=shoot?JES_FR.cards:JES_FR.idle[Math.floor(G.t*2+(b.slot||0))%2];
  const tc=JES_TMP.getContext('2d');tc.globalCompositeOperation='source-over';tc.clearRect(0,0,128,128);
  tc.drawImage(at,(f%6)*128,Math.floor(f/6)*128,128,128,0,0,128,128);tc.globalCompositeOperation='source-atop';tc.fillStyle='rgba(88,28,135,.55)';tc.fillRect(0,0,128,128);
  ctx.globalAlpha=(.3+.4*fade)*(shoot?1.2:1);ctx.shadowColor='#a855f7';ctx.shadowBlur=shoot?26:16;if(P.x<b.x)ctx.scale(-1,1);ctx.drawImage(JES_TMP,-77,-90,154,154);
 }else{ctx.fillStyle='#a855f7';ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(0,0,26,0,7);ctx.fill()}
 ctx.restore();
 ctx.save();ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(-18,-102,36,5);ctx.fillStyle='#c084fc';ctx.fillRect(-18,-102,36*Math.max(0,(b.hp||0)/6),5);ctx.restore();
}
const JES_RICON={nojump:'⛓️',noskill:'🔇',noheal:'💔',noeffect:'🌀'};
function drawJester(b){
 const at=b.d.atlas,cs=b.js;
 if(cs){
  /* đường ngắm của các bản sao trước khi bắn */
  if(cs.act==='cloneshot'&&cs.at<.5){ctx.save();ctx.strokeStyle='rgba(192,132,252,.6)';ctx.lineWidth=2;ctx.setLineDash([6,6]);for(const c of G.bullets){if(c.type!=='jclone'||c.dead)continue;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(P.x,P.y-ph()/2);ctx.stroke()}ctx.restore()}
  /* tia Chết Thay: bản sao bị hiến tế truyền sinh lực về Hề */
  for(const e of G.jfx||[]){const k=1-e.t/.9;ctx.save();const g=ctx.createLinearGradient(e.x1,e.y1,b.x,b.y);g.addColorStop(0,'#a855f7');g.addColorStop(1,'#facc15');ctx.strokeStyle=g;ctx.lineWidth=2+7*(1-k);ctx.globalAlpha=.85;ctx.shadowColor='#facc15';ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(e.x1,e.y1);ctx.lineTo(b.x,b.y);ctx.stroke();
   ctx.fillStyle='#fef08a';for(let i=0;i<5;i++){const q=Math.min(1,k*1.4+i*.12)%1;ctx.beginPath();ctx.arc(e.x1+(b.x-e.x1)*q,e.y1+(b.y-e.y1)*q,3+2*Math.sin(i+G.t*20),0,7);ctx.fill()}ctx.restore()}
  /* Tiết mục: rèm sân khấu hai bên + biểu tượng trên đầu người chơi */
  if(G.jesterRule&&cs.ruleT>0){ctx.save();for(const sd of[0,1]){const x0=sd?W-38:0,g=ctx.createLinearGradient(x0,0,x0+38,0);g.addColorStop(sd?1:0,'rgba(127,29,29,.85)');g.addColorStop(sd?0:1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.fillRect(x0,0,38,FLOOR);ctx.fillStyle='rgba(250,204,21,.8)';ctx.fillRect(sd?W-4:0,0,4,FLOOR)}
   ctx.globalAlpha=.6+.3*Math.sin(G.t*8);ctx.font='22px serif';ctx.textAlign='center';ctx.fillText(JES_RICON[G.jesterRule]||'🎪',P.x,P.y-ph()-34);ctx.restore()}
  /* thanh Điểm Vui Vẻ (mốc 30/60/90 = thêm bản sao) và nhãn Tiết mục */
  {const y0=document.body.classList.contains('short')?52:14,x=200,w=500,joy=cs.joy||0,n=G.bullets.filter(q=>q.type==='jclone'&&!q.dead).length;
   ctx.save();ctx.textBaseline='alphabetic';ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-2,y0+22,w+4,10);const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#a855f7');g.addColorStop(1,'#ef4444');ctx.fillStyle=g;ctx.fillRect(x,y0+24,w*joy/100,6);
   ctx.fillStyle='rgba(255,255,255,.7)';for(const m of[30,60,90])ctx.fillRect(x+w*m/100-1,y0+22,2,10);
   ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillStyle='#e9d5ff';ctx.fillText('🎭 Vui vẻ '+Math.round(joy)+'/100 · 🃏 Đoàn xiếc '+n+'/3'+(b.hp/b.max<.25&&n>0?' · Chết Thay sẵn sàng':''),W/2,y0+46);
   if(G.jesterRule&&cs.ruleT>0){ctx.fillStyle='#fbbf24';ctx.fillText(JES_RULE_N[G.jesterRule]+' · '+cs.ruleT.toFixed(1)+'s',W/2,y0+62)}ctx.restore()}
 }
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*2)*3);
 const joy=cs?cs.joy:0;
 if(joy>30||(cs&&cs.sac>0)){const sac=cs&&cs.sac>0,g=ctx.createRadialGradient(0,-20,10,0,-20,sac?150:110);const c=sac?'250,204,21':(joy>60?'239,68,68':'168,85,247');g.addColorStop(0,'rgba('+c+','+(sac?.45:.15+joy/400)+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-20,sac?150:110,0,7);ctx.fill()}
 ctx.globalAlpha=clamp(b.vis===undefined?1:b.vis,0,1);
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;ctx.drawImage(at,(f%6)*128,Math.floor(f/6)*128,128,128,-96,-96,192,192)}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,50,0,7);ctx.fill()}
 ctx.restore();
}

/* ============ NGŨ ĐỘC LÃO NHÂN (boss map Vạn Độc Cốc, ai: "ngu") ============
   5 Ấn Ngũ Độc (Cóc/Bọ Cạp/Xà/Rết/Nhện) hiện thành 5 chấm màu trên đầu người chơi. Đủ 5 ấn khác nhau -> kích nổ x5 sát thương.
   Đan dược 5 màu rơi trên sàn (ưu tiên màu bạn đang dính): đi qua viên cùng màu để gỡ ấn đó.
   Chiêu: Cáp Mô (cóc phóng lưỡi dài, trúng thì bị kéo tới trước mặt và cắn) · Bò Cạp (đuôi mọc sau lưng đâm cận chiến, có vòng cảnh báo)
          Xà Độc (nọc bắn nhanh, trúng sàn để lại vũng độc) · Rết Độc (rết quấn thân thành khiên ~4s, bắn vào khiên bị phản đòn + Ấn Rết)
          Nhện Độc (lưới độc tầm trung, trúng thì choáng) · Ngũ Độc Tề Phát (dưới 50% máu: 5 nọc 5 màu, mỗi nọc gắn ấn riêng).
   Combo Bắt Chết (~12s/lần, từ vòng 2): Nhện (choáng) -> Cáp Mô tự trúng, kéo + cắn -> Đuôi Bò Cạp đâm -> thả xuống, Xà Độc kết thúc (4/5 ấn).
   Nếu lưới trượt thì combo hụt, boss lộ sơ hở ~1.1s. */
const NG_TYPES=['toad','scorp','snake','centi','spider'];
const NG_COL={toad:'#a3e635',scorp:'#fb923c',snake:'#2dd4bf',centi:'#f43f5e',spider:'#c084fc'};
const NG_NAME={toad:'Cóc',scorp:'Bọ Cạp',snake:'Xà',centi:'Rết',spider:'Nhện'};
const NG_ICO={toad:'🐸',scorp:'🦂',snake:'🐍',centi:'🐛',spider:'🕷️'};
const NG_FR={idle:[0,5,7],aura:1,toad:2,tongue:3,tail1:4,tail2:6,snake1:8,hit:9,spit:11,centi:12,web:13,stun:14,kneel:15,all:16};
function ngAt(cs,t,fn){cs.q.push([cs.c+t,fn]);cs.q.sort((a,c)=>a[0]-c[0])}
function ngDm(){return dmgOf(G.round)}
function ngTel(b){return Math.max(.45,.7-.02*G.round)*(b.enr?.85:1)}
function ngMarkN(){return P.ngMarks?NG_TYPES.filter(k=>P.ngMarks[k]).length:0}
function ngMark(k){
 P.ngMarks=P.ngMarks||{};P.ngMarks[k]=1;const n=ngMarkN();
 if(n>=5){P.ngMarks={};P.inv=0;burstParts(P.x,P.y-ph()/2,'#a3e635',36);G.shake=.5;beep(110,.5,.12,'sawtooth');popText('☠️ BÙNG ĐỘC x5!',P.x,P.y-ph()-34,'#bef264');hurt(ngDm()*5)}
 else{burstParts(P.x,P.y-ph()/2,NG_COL[k],10);popText(NG_ICO[k]+' Ấn '+NG_NAME[k]+' ('+n+'/5)',P.x,P.y-ph()-34,NG_COL[k])}
}
function ngHit(k,dm,force){
 if(G.mode!=='playing'||P.ghostT>0)return false;if(force)P.inv=0;
 const h=G.hp;hurt(dm);if(G.hp>=h)return false;ngMark(k);return true;
}
function ngMouth(b){return[b.x+b.ng.face*34,b.y-34]}
function ngMk(o){G.bullets.push(Object.assign({type:'nmk',vx:0,vy:0,r:0,age:0,life:.4,k:'aim'},o))}
/* Cáp Mô */
function ngToad(b,t0,o){
 o=o||{};const cs=b.ng,tel=o.tel||ngTel(b),lk=Math.max(0,tel-.32);
 ngAt(cs,t0,()=>{cs.face=P.x>=b.x?1:-1;cs.fr=NG_FR.toad;cs.toadT=tel+.7;beep(200,.2,.05,'sine')});
 ngAt(cs,t0+lk,()=>{const m=ngMouth(b);cs.lk=[P.x,P.y-ph()/2];ngMk({x:m[0],y:m[1],x1:cs.lk[0],y1:cs.lk[1],col:NG_COL.toad,life:tel-lk})});
 ngAt(cs,t0+tel,()=>{const m=ngMouth(b);cs.fr=NG_FR.tongue;const a=Math.atan2(cs.lk[1]-m[1],cs.lk[0]-m[0]);
  G.bullets.push({type:'ntg',x:m[0],y:m[1],ox:m[0],oy:m[1],ang:a,len:0,sp:o.sp||920,max:640,st:'out',vx:0,vy:0,r:10,age:0});beep(320,.15,.06,'square')});
 return t0+tel+.75;
}
function ngPullStart(b,tg){
 const cs=b.ng;if(cs.pull)return;P.ngT=Math.max(P.ngT||0,.7);
 cs.pull={t:0,dur:.28,x0:P.x,x1:clamp(b.x+cs.face*66,WL+pw()/2,WR-pw()/2),tg};popText('🐸 Cáp Mô kéo!',P.x,P.y-ph()-18,NG_COL.toad);beep(180,.2,.08,'sawtooth');
}
function ngPullEnd(b){
 const cs=b.ng,cb=!!cs.cb;cs.pull=null;if(cb)cs.cb.st='toad';
 ngAt(cs,.1,()=>{cs.fr=NG_FR.toad;G.shake=.25;burstParts(P.x,P.y-ph()/2,'#84cc16',14);popText('🐸 Cắn!',P.x,P.y-ph()-14,'#bef264');beep(140,.15,.1,'sawtooth');ngHit('toad',ngDm(),cb);if(!cb)P.ngT=0});
 if(cb){
  ngTail(b,.28,{tel:.34,force:true,combo:true});
  ngAt(cs,.98,()=>{P.ngT=0;cs.cocoon=false;P.vy=Math.max(P.vy,0);popText('⬇ Thả!',P.x,P.y-ph()-14,'#e5e7eb')});
  ngSnake(b,.98,{tel:.26,force:true});
  ngAt(cs,1.7,()=>{cs.cb=null});
  cs.endT=Math.max(cs.endT,cs.c+1.8);
 }
}
/* Bò Cạp */
function ngTail(b,t0,o){
 o=o||{};const cs=b.ng,tel=o.tel||ngTel(b)+.1;
 ngAt(cs,t0,()=>{cs.face=P.x>=b.x?1:-1;
  if(!o.force&&Math.abs(P.x-b.x)>210)cs.dash={x:clamp(P.x-cs.face*130,WL+50,WR-50),sp:700};
  cs.fr=NG_FR.tail1;cs.tail={st:'wind',t:0,sx:clamp(P.x,b.x-300,b.x+300),force:!!o.force};beep(250,.25,.05,'sawtooth')});
 ngAt(cs,t0+Math.min(.26,tel-.08),()=>{if(!cs.tail)return;cs.tail.sx=clamp(P.x,b.x-300,b.x+300);ngMk({x:cs.tail.sx,y:FLOOR,k:'ring',col:NG_COL.scorp,life:tel-Math.min(.26,tel-.08)})});
 ngAt(cs,t0+tel,()=>{if(!cs.tail)return;cs.tail.st='hit';cs.tail.t=0;cs.fr=NG_FR.tail2;G.shake=.3;const sx=cs.tail.sx;
  burstParts(sx,FLOOR-20,'#fb923c',14);beep(110,.15,.1,'sawtooth');
  if(G.mode==='playing'&&Math.abs(P.x-sx)<56&&P.y>FLOOR-170)ngHit('scorp',ngDm()+(o.force?0:0),!!o.force)});
 ngAt(cs,t0+tel+.42,()=>{cs.tail=null});
 return t0+tel+.6;
}
/* Xà Độc */
function ngSnake(b,t0,o){
 o=o||{};const cs=b.ng,tel=o.tel||ngTel(b)*.8,lk=Math.max(0,tel-.24);
 ngAt(cs,t0,()=>{cs.face=P.x>=b.x?1:-1;cs.fr=NG_FR.snake1});
 ngAt(cs,t0+lk,()=>{const m=ngMouth(b);cs.lk=[P.x,P.y-ph()/2];ngMk({x:m[0],y:m[1],x1:cs.lk[0],y1:cs.lk[1],col:NG_COL.snake,life:tel-lk})});
 ngAt(cs,t0+tel,()=>{const m=ngMouth(b),a=Math.atan2(cs.lk[1]-m[1],cs.lk[0]-m[0]),sp=1150*(1+.02*Math.min(G.round,10));cs.fr=NG_FR.spit;
  G.bullets.push({type:'nsn',x:m[0],y:m[1],vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:9,age:0,kind:'snake',force:!!o.force,dmg:ngDm()});beep(600,.12,.06,'triangle')});
 return t0+tel+.45;
}
/* Rết Độc */
function ngCenti(b,t0){
 const cs=b.ng;
 ngAt(cs,t0,()=>{cs.fr=NG_FR.centi;cs.shT=b.enr?4.6:3.8;b.shield=true;b.ngRef=true;banner('🐛 RẾT ĐỘC: khiên phản đòn — đừng bắn!');G.bannerT=1.8;beep(160,.4,.08,'sawtooth')});
 return t0+.8;
}
/* Nhện Độc */
function ngWeb(b,t0,o){
 o=o||{};const cs=b.ng,tel=o.tel||ngTel(b),lk=Math.max(0,tel-.3);
 ngAt(cs,t0,()=>{cs.face=P.x>=b.x?1:-1;cs.fr=NG_FR.web;beep(260,.3,.05,'sine')});
 ngAt(cs,t0+lk,()=>{const m=ngMouth(b);cs.lk=[P.x,P.y-ph()/2];ngMk({x:m[0],y:m[1],x1:cs.lk[0],y1:cs.lk[1],col:NG_COL.spider,life:tel-lk})});
 ngAt(cs,t0+tel,()=>{const m=ngMouth(b),a=Math.atan2(cs.lk[1]-m[1],cs.lk[0]-m[0]),sp=(o.combo?560:430)+G.round*8;
  G.bullets.push({type:'nwb',x:m[0],y:m[1],vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:28,age:0,life:1.5,combo:!!o.combo});beep(420,.15,.06,'triangle')});
 return t0+tel+.7;
}
function ngWebHit(b,w){
 const cs=b.ng,cb=!!cs.cb;
 if(!ngHit('spider',ngDm(),false)){if(cb)ngComboFail(b,'🛡 Chặn được lưới!');return}
 P.ngT=Math.max(P.ngT||0,cb?2.4:1.3);cs.cocoon=true;P.vx=0;popText('🕸️ Choáng!',P.x,P.y-ph()-18,'#c4b5fd');beep(200,.3,.08,'sawtooth');
 if(cb){cs.cb.st='web';ngAt(cs,.2,()=>ngToad(b,0,{tel:.1,sp:2000}))}
}
function ngComboFail(b,msg){
 const cs=b.ng;if(!cs.cb)return;cs.cb=null;cs.q=[];cs.tail=null;cs.pull=null;P.ngT=0;cs.cocoon=false;
 cs.stunT=1.1;cs.endT=cs.c+1.1;popText(msg||'Combo hụt!',b.x,b.y-110,'#fde68a');
}
/* Ngũ Độc Tề Phát */
function ngAll(b,t0){
 const cs=b.ng,tel=.9*(b.enr?.85:1),sm=1+.02*Math.min(G.round,10);
 ngAt(cs,t0,()=>{cs.face=P.x>=b.x?1:-1;cs.fr=NG_FR.all;cs.chg=tel;beep(120,.8,.08,'sine')});
 ngAt(cs,t0+tel,()=>{cs.chg=0;const m=ngMouth(b),a=Math.atan2(P.y-ph()/2-m[1],P.x-m[0]);G.shake=.3;
  NG_TYPES.forEach((k,i)=>{const q=a+(i-2)*.2;G.bullets.push({type:'nsn',x:m[0],y:m[1],vx:Math.cos(q)*560*sm,vy:Math.sin(q)*560*sm,r:10,age:0,kind:k,force:false,dmg:ngDm()})});beep(300,.2,.1,'sawtooth')});
 return t0+tel+.7;
}
function ngChoose(b){
 const cs=b.ng,r=G.round,close=Math.abs(P.x-b.x)<190,hp=b.hp/b.max;
 if(cs.cbCD<=0&&r>=2&&Math.random()<.75){
  cs.cb={st:'web',t:0};cs.cbCD=Math.max(7,13-r*.3)*(b.enr?.75:1);cs.last='combo';
  banner('☠️ COMBO BẮT CHẾT: Nhện → Cáp Mô → Bò Cạp → Xà Độc');G.bannerT=2.2;
  cs.endT=cs.c+ngWeb(b,0,{tel:.62,combo:true});return}
 let ks=close?['tail','tail','web','snake','centi']:['toad','snake','web','tail','centi'];
 if(!b.fight||cs.shT>0)ks=ks.filter(k=>k!=='centi');
 if(hp<.5)ks.push('all');
 let k;do{k=pick(ks)}while(k===cs.last&&Math.random()<.7);cs.last=k;
 const F={toad:ngToad,tail:ngTail,snake:ngSnake,web:ngWeb,centi:ngCenti,all:ngAll};
 let e=F[k](b,0,{});
 if(b.enr&&k!=='all'&&k!=='centi'&&Math.random()<.5){const k2=pick(['toad','snake','web','tail'].filter(x=>x!==k));e=Math.max(e,F[k2](b,e*.72,{}))}
 cs.endT=cs.c+e;
}
function nguAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.ng||(b.hr=64,b.ng={m:'in',c:0,q:[],endT:0,rest:1.4,fr:0,face:-1,last:'',pillCD:5,cbCD:8,shT:0,tail:null,pull:null,cb:null,dash:null,was:false,stunT:0,cocoon:false,lk:[450,400]});
 b.vis=1;
 if(cs.m==='in'){b.y=Math.min(FLOOR-96,b.y+200*dt);if(b.y>=FLOOR-96&&b.t>1)cs.m='go';return}
 b.y=FLOOR-96;cs.c+=dt;cs.cbCD-=dt;
 if(cs.shT>0){cs.shT-=dt;if(cs.shT<=0){b.shield=false;b.ngRef=false}}
 /* đan dược gỡ ấn */
 cs.pillCD-=dt;
 if(cs.pillCD<=0&&G.mode==='playing'){cs.pillCD=6.5;
  if(G.bullets.filter(q=>q.type==='ngpill'&&!q.dead).length<2){const have=NG_TYPES.filter(k=>P.ngMarks&&P.ngMarks[k]);const k=have.length&&Math.random()<.7?pick(have):pick(NG_TYPES);let x=rnd(WL+60,WR-60);if(Math.abs(x-b.x)<90)x=clamp(x+190,WL+60,WR-60);
   G.bullets.push({type:'ngpill',x,y:FLOOR-18,vx:0,vy:0,r:12,age:0,kind:k})}}
 for(const q of G.bullets){if(q.type==='ngpill'&&!q.dead&&P.ngMarks&&P.ngMarks[q.kind]&&Math.abs(q.x-P.x)<pw()/2+14&&P.y>FLOOR-70){q.dead=true;P.ngMarks[q.kind]=0;burstParts(q.x,q.y,NG_COL[q.kind],14);popText('💊 Giải Ấn '+NG_NAME[q.kind],P.x,P.y-ph()-34,NG_COL[q.kind]);beep(760,.1,.05,'triangle')}}
 /* vũng độc */
 G.ngPools=(G.ngPools||[]).filter(z=>(z.t-=dt)>0);
 for(const z of G.ngPools){if(G.mode==='playing'&&Math.abs(P.x-z.x)<z.w/2&&P.y>=FLOOR-30){z.dmg-=dt;if(z.dmg<=0){z.dmg=.7;hurt(Math.max(1,Math.ceil(ngDm()/2)));popText('☠️ Vũng độc',P.x,P.y-ph()-10,'#84cc16')}}}
 /* kéo bằng lưỡi */
 if(cs.pull){const p=cs.pull;p.t+=dt;const u=Math.min(1,p.t/p.dur),e=u*u*(3-2*u);P.x=p.x0+(p.x1-p.x0)*e;P.vx=0;P.ngT=Math.max(P.ngT||0,.3);if(u>=1){if(p.tg)p.tg.st='back';ngPullEnd(b)}}
 if(cs.cocoon&&!(P.ngT>0))cs.cocoon=false;
 /* lịch */
 while(cs.q.length&&cs.q[0][0]<=cs.c)cs.q.shift()[1]();
 if(cs.cb){cs.cb.t+=dt;if(cs.cb.t>7)ngComboFail(b,'Combo hụt!')}
 if(cs.stunT>0){cs.stunT-=dt;cs.fr=NG_FR.stun}
 if(cs.tail){cs.tail.t+=dt}
 if(cs.dash){const d=cs.dash,dx=d.x-b.x,st=d.sp*dt;if(Math.abs(dx)<=st){b.x=d.x;cs.dash=null}else b.x+=Math.sign(dx)*st}
 const busy=cs.q.length>0||cs.c<cs.endT||!!cs.cb||!!cs.pull||cs.stunT>0;
 if(cs.was&&!busy)cs.rest=Math.max(.9,2.0-.05*r)*(b.enr?.75:1);
 cs.was=busy;
 if(!busy){
  cs.face=P.x>=b.x?1:-1;const dx=P.x-b.x,ad=Math.abs(dx),mv=(b.enr?110:80);
  if(ad>430)b.x+=cs.face*mv*dt;else if(ad<110)b.x-=cs.face*mv*dt*.8;b.x=clamp(b.x,90,810);
  cs.fr=b.hit>0?NG_FR.hit:(b.enr&&Math.floor(G.t*.8)%4===0?NG_FR.aura:NG_FR.idle[Math.floor(G.t*2)%3]);
  cs.rest-=dt;if(cs.rest<=0)ngChoose(b);
 }
 b.fr=cs.fr;
}
/* Khiên Rết: bắn trúng sẽ bị phản đòn + Ấn Rết */
function ngReflect(b){const cs=b.ng;if(cs&&(cs.rfT||0)>G.t)return;if(cs)cs.rfT=G.t+.3;P.inv=0;burstParts(b.x,b.y-30,'#f43f5e',12);popText('🐛 Phản đòn!',b.x,b.y-110,'#fda4af');ngHit('centi',ngDm(),true)}
function ngBez(p0,p1,p2,p3,t){const u=1-t;return[u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]}
function drawNG(b){
 const cs=b.ng,at=b.d.atlas;if(!cs)return;const f=cs.face||1;
 /* vũng độc */
 for(const z of G.ngPools||[]){ctx.save();const a=Math.min(1,z.t/.8);ctx.globalAlpha=.7*a;const g=ctx.createRadialGradient(z.x,FLOOR-3,3,z.x,FLOOR-3,z.w/2);g.addColorStop(0,'rgba(190,242,100,.9)');g.addColorStop(.6,'rgba(34,197,94,.7)');g.addColorStop(1,'rgba(21,128,61,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(z.x,FLOOR-3,z.w/2,9,0,0,7);ctx.fill();
  for(let i=0;i<3;i++){const k=(G.t*.8+i*.33+z.x*.01)%1;ctx.globalAlpha=.8*a*(1-k);ctx.fillStyle='#d9f99d';ctx.beginPath();ctx.arc(z.x+Math.sin(i*2.7+z.x)*z.w*.3,FLOOR-6-k*26,2.5,0,7);ctx.fill()}ctx.restore()}
 /* khiên rết */
 if(cs.shT>0){ctx.save();const N=20;for(let i=N-1;i>=0;i--){const a=G.t*2.4-i*.26,rx=84,ry=78,x=b.x+Math.cos(a)*rx,y=b.y-14+Math.sin(a)*ry*.95,s=i===0?10:9-i*.22;
   ctx.globalAlpha=.95;ctx.fillStyle=i===0?'#7f1d1d':(i%2?'#9f1239':'#be123c');ctx.strokeStyle='#fecdd3';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,Math.max(3,s),0,7);ctx.fill();ctx.stroke();
   if(i>0&&i<N-1){const nx=Math.cos(a+Math.PI/2),ny=Math.sin(a+Math.PI/2);ctx.strokeStyle='#fda4af';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-nx*(s+4),y-ny*(s+4));ctx.lineTo(x+nx*(s+4),y+ny*(s+4));ctx.stroke()}
   if(i===0){ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(x+4,y-3,2,0,7);ctx.fill()}}
  ctx.globalAlpha=.25+.12*Math.sin(G.t*9);ctx.fillStyle='#f43f5e';ctx.beginPath();ctx.ellipse(b.x,b.y-14,80,76,0,0,7);ctx.fill();ctx.restore()}
 /* đuôi bọ cạp */
 if(cs.tail){const T=cs.tail,p0=[b.x-f*30,b.y+6];let tip,c1,c2;
  if(T.st==='wind'){tip=[b.x+f*(46+Math.sin(G.t*9)*4),b.y-150+Math.sin(G.t*12)*5];c1=[p0[0]-f*80,b.y-60];c2=[b.x-f*40,b.y-250]}
  else{const u=Math.min(1,T.t/.1),e=u*u;tip=[b.x+f*46+(T.sx-(b.x+f*46))*e,b.y-150+(FLOOR-26-(b.y-150))*e];c1=[p0[0]-f*70,b.y-120];c2=[(tip[0]+p0[0])/2,Math.min(tip[1],b.y-150)-60]}
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const pts=[];for(let i=0;i<=16;i++)pts.push(ngBez(p0,c1,c2,tip,i/16));
  for(const [w,col] of[[19,'#2e1065'],[13,'#6b21a8'],[5,'#c084fc']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke()}
  ctx.strokeStyle='#e9d5ff';ctx.lineWidth=2;for(let i=2;i<16;i+=3){const a=pts[i],c=pts[i+1],nx=-(c[1]-a[1]),ny=c[0]-a[0],l=Math.hypot(nx,ny)||1;ctx.beginPath();ctx.moveTo(a[0]-nx/l*8,a[1]-ny/l*8);ctx.lineTo(a[0]+nx/l*8,a[1]+ny/l*8);ctx.stroke()}
  const q1=pts[15],q2=pts[16],a=Math.atan2(q2[1]-q1[1],q2[0]-q1[0]);ctx.translate(tip[0],tip[1]);ctx.rotate(a);ctx.shadowColor='#f0abfc';ctx.shadowBlur=14;ctx.fillStyle='#f5d0fe';ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(-4,-9);ctx.lineTo(-4,9);ctx.closePath();ctx.fill();ctx.restore()}
 /* sprite */
 ctx.save();ctx.translate(b.x,b.y+Math.sin(G.t*2)*2);ctx.scale(f,1);
 if(b.enr){ctx.shadowColor='#84cc16';ctx.shadowBlur=22}else{ctx.shadowColor='rgba(168,85,247,.5)';ctx.shadowBlur=10}
 if(b.hit>0)ctx.filter='brightness(2)';
 if(at&&at.complete&&at.naturalWidth){const C=b.d.fw||128,fr=b.fr||0;ctx.drawImage(at,(fr%6)*C,Math.floor(fr/6)*C,C,C,-96,-96,192,192)}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,50,0,7);ctx.fill()}
 ctx.restore();
 if(cs.chg>0){ctx.save();for(let i=0;i<10;i++){const a=G.t*3+i*Math.PI/5,k=(G.t*1.4+i/10)%1,rr=90*(1-k)+10;ctx.globalAlpha=.8*k;ctx.fillStyle=NG_COL[NG_TYPES[i%5]];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(b.x+Math.cos(a)*rr,b.y-20+Math.sin(a)*rr*.8,4,0,7);ctx.fill()}ctx.restore()}
 /* Ấn Ngũ Độc trên đầu người chơi + kén tơ */
 const n=ngMarkN(),px=P.x,py=P.y-ph()-18;
 ctx.save();for(let i=0;i<5;i++){const k=NG_TYPES[i],has=P.ngMarks&&P.ngMarks[k],x=px+(i-2)*13;ctx.globalAlpha=has?1:.28;ctx.fillStyle=has?NG_COL[k]:'#475569';ctx.strokeStyle='#0f172a';ctx.lineWidth=2;if(has&&n>=4){ctx.shadowColor=NG_COL[k];ctx.shadowBlur=8+6*Math.sin(G.t*14)}ctx.beginPath();ctx.arc(x,py,5.5,0,7);ctx.fill();ctx.stroke();ctx.shadowBlur=0}ctx.restore();
 if(cs.cocoon){ctx.save();ctx.strokeStyle='rgba(233,213,255,.9)';ctx.lineWidth=1.5;const cx=P.x,cy=P.y-ph()/2,w=pw()/2+8,h=ph()/2+6;ctx.fillStyle='rgba(192,132,252,.22)';ctx.beginPath();ctx.ellipse(cx,cy,w,h,0,0,7);ctx.fill();ctx.stroke();for(let i=0;i<6;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(cx-Math.cos(a)*w,cy-Math.sin(a)*h);ctx.lineTo(cx+Math.cos(a)*w,cy+Math.sin(a)*h);ctx.stroke()}for(const k of[.5,.8]){ctx.beginPath();ctx.ellipse(cx,cy,w*k,h*k,0,0,7);ctx.stroke()}ctx.restore()}
}

/* ============ VẠN NGÃ THI VƯƠNG (boss map Hắc Chướng Cổ Cốc, ai: "vanngathi") ============
   Phase 1 (100–60%): Khí Thế Vạn Ngã (1 lần: giảm sát thương & tốc độ người chơi 9 giây),
     Vạn Ngã Cự Thủ (bàn tay trồi sau cảnh báo 0.6 giây, hất lên không), Nghịch Lưu Hộ Thân Ấn (khiên nước 3.5 giây:
     hấp thụ đạn, tích lực cho cú Cự Thủ kế tiếp).
   Phase 2 (60–30%): Tự Ngã Chi Ý (to thêm 22%, tăng sát thương), Vạn Ngã Vạn Long (rồng sóng sin nảy mép sân).
   Phase 3 (<30%): Vạn Ngã Thiên Thủ (bầy tay xương đẩy lùi người chơi, ép vào góc cùng rồng).
   Combo: Áp Chế Mở Màn · Bẫy Phản Đòn · Khóa Góc Bầy Rồng · Tuyệt Sát Vạn Ngã. */
const VN_FR={idle:[0,1,2,3],aura:[4,5],tele:[6,7],slam:[8],shield:[9,10,11],dragon:[12,13,14],self:[15],rage:[16,17],swarm:[18],hurt:[19],stun:[20]};
function vnHit(b,s){
 const cs=b.vn;
 if(cs&&cs.shield){   /* Nghịch Lưu Hộ Thân Ấn: hấp thụ 80% sát thương → hóa thành bùa cường hóa */
  cs.hitCnt++;cs.tal=Math.min(5,Math.ceil(cs.hitCnt*.8));s.dead=true;b.hp-=s.dmg*.2;
  cs.rips.push({a:Math.atan2(s.y-b.y,s.x-b.x),t:0});if(cs.rips.length>8)cs.rips.shift();burstParts(s.x,s.y,'#e0f2fe',6);return}
 if(!b.shield)b.hp-=s.dmg;
}
/* Cự Thủ: mặt đất dưới chân phát sáng đỏ 0.6s, bàn tay ma khí khổng lồ trồi lên hất tung */
function vnSlam(b,predict){
 const cs=b.vn;let x=P.x;
 if(predict&&!P.gnd){const tl=(P.vy+Math.sqrt(P.vy*P.vy+2*1800*Math.max(0,FLOOR-P.y)))/1800;x=clamp(P.x+(P.vx||0)*Math.min(tl,.8),WL+30,WR-30)}
 cs.tele={x,t:.6,emp:cs.emp||0};cs.emp=0;beep(200,.3,.06,'sine');
}
function vnAura(b){
 const cs=b.vn;cs.auraT=1.2;cs.wave={r:30,hit:false};banner('🌑 KHÍ THẾ VẠN NGÃ! Lướt (Shift) đúng nhịp để né sóng');G.bannerT=2.5;beep(60,.6,.12,'sawtooth');G.shake=Math.max(G.shake||0,.5);
}
function vnShield(b){
 const cs=b.vn;cs.shield=true;cs.armorHP=99;cs.hitCnt=0;cs.tal=0;cs.rips=[];cs.shT=3.5;b.shield=true;banner('💧 Nghịch Lưu Hộ Thân Ấn! Hấp thụ 80% sát thương');G.bannerT=1.8;beep(300,.3,.06,'sine');
}
function vnDragons(b,n){
 const r=G.round,left=Math.random()<.5,ph=(b.vn&&b.vn.ph)||1;b.vn.drT=.9;
 for(let i=0;i<n;i++)setTimeout(()=>{if(!G.boss||G.boss.dead||G.mode!=='playing')return;const y=FLOOR-40-Math.random()*150;G.bullets.push({type:'vanlong',x:left?WL+10:WR-10,y,vx:(left?1:-1)*(230+r*5+(ph>=3?30:0)),vy:0,r:ph>=2?16:14,age:0,life:7,base:y,amp:30+Math.random()*30,ph0:Math.random()*6})},i*380);
}
/* Thiên Thủ: hàng chục bàn tay xương ma khí lao từ hai bên và trên cao */
function vnThienThu(b){
 const n=G.round>=6?18:14;
 b.vn.swT=2.8;
 for(let i=0;i<n;i++)setTimeout(()=>{if(!G.boss||G.boss.dead||G.mode!=='playing')return;
  const side=i%3,x=side===0?WL-20:side===1?WR+20:WL+60+Math.random()*(WR-WL-120),y=side===2?-20:60+Math.random()*(FLOOR-140);
  const tx=P.x+rnd(-70,70),ty=P.y-ph()/2+rnd(-40,40),d=Math.hypot(tx-x,ty-y)||1,sp=300+rnd(0,70);
  G.bullets.push({type:'thienthu',x,y,vx:(tx-x)/d*sp,vy:(ty-y)/d*sp,r:16,age:0,life:4.5,sp})},i*170);
}
function vnEmpStrike(b){   /* đòn đánh cường hóa: sóng xung kích sát đất nhảy qua được, mạnh theo số bùa */
 const cs=b.vn;if(!(cs.tal>0))return;cs.shock={x:b.x,r:0,k:cs.tal,hit:false};cs.tal=0;banner('📜 ĐÒN ĐÁNH CƯỜNG HÓA! Nhảy qua sóng');G.bannerT=1.5;G.shake=Math.max(G.shake||0,.4);beep(80,.4,.1,'sawtooth');
}
function vanngathiAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.vn||(b.vn={m:'in',t:0,cd:2.5,ph:1,q:[],last:'',emp:0,hitCnt:0,tal:0,rips:[],armorHP:0,shield:false,shT:0,auraT:0,tele:null,hand:null,wave:null,shock:null,burst:null,opened:false,sc:1.12,drT:0,swT:0});
 if(b.scale===undefined)b.scale=1.12;
 b.scale+=(cs.sc-b.scale)*Math.min(1,2.2*dt);const sc=b.scale;
 b.hr=70*sc;b.vis=1;b.dr=1;
 const fy=FLOOR-76*sc-34;
 if(cs.m==='in'){b.y=Math.min(fy,b.y+160*dt);if(b.t>1.2){cs.m='run'}}
 else b.y+=((fy+Math.sin(G.t*1.1)*5)-b.y)*Math.min(1,4*dt);
 b.x+=(600-b.x)*Math.min(1,1.5*dt);
 if(P.vnDebuff>0){P.vnDebuff-=dt;P.slow=Math.max(P.slow||0,.45)}
 if(P.vnKb){P.x=clamp(P.x+P.vnKb*dt,WL+pw()/2,WR-pw()/2);P.vnKb*=Math.max(0,1-5*dt);if(Math.abs(P.vnKb)<15)P.vnKb=0}
 cs.auraT=Math.max(0,cs.auraT-dt);cs.drT=Math.max(0,cs.drT-dt);cs.swT=Math.max(0,cs.swT-dt);
 if(cs.burst){cs.burst.t+=dt;if(cs.burst.t>1.2)cs.burst=null}
 for(const q of cs.rips)q.t+=dt;cs.rips=cs.rips.filter(q=>q.t<.7);
 /* sóng Khí Thế lan khắp bản đồ: chỉ khung bất tử của lướt mới né được */
 if(cs.wave){const w=cs.wave;w.r+=560*dt;
  if(!w.hit&&G.mode==='playing'){const d=Math.hypot(P.x-b.x,(P.y-ph()/2)-b.y);if(Math.abs(d-w.r)<34){w.hit=true;
    if(P.dash>0||P.inv>0||P.ghostT>0){popText('✨ Né nhịp!',P.x,P.y-ph()-30,'#fde68a')}
    else{P.vnDebuff=9;popText('🌑 Giảm sát thương & tốc độ 9 giây',P.x,P.y-ph()-30,'#f87171');G.shake=Math.max(G.shake||0,.4)}}}
  if(w.r>1150)cs.wave=null}
 /* báo hiệu Cự Thủ → bàn tay trồi */
 if(cs.tele){cs.tele.t-=dt;if(cs.tele.t<=0){cs.hand={x:cs.tele.x,t:.95,emp:cs.tele.emp,hit:false};cs.tele=null;G.shake=Math.max(G.shake||0,.35+.1*cs.hand.emp);beep(90,.25,.1,'sawtooth');for(let i=0;i<14;i++)G.parts.push({x:cs.hand.x+rnd(-40,40),y:FLOOR-4,vx:rnd(-120,120),vy:rnd(-340,-120),life:.7,c:i%2?'#7c2d12':'#450a0a'})}}
 if(cs.hand){const h=cs.hand;h.t-=dt;
  if(!h.hit&&h.t>.55&&G.mode==='playing'&&Math.abs(P.x-h.x)<(cs.ph>=2?74:62)&&P.gnd&&!P.ghostT){h.hit=true;P.vy=-560-h.emp*40;P.gnd=false;hurt(1+h.emp+(cs.ph>=2?1:0));popText('✋ Cự Thủ!',P.x,P.y-ph()-30,'#f87171')}
  if(h.t<=0)cs.hand=null}
 /* đòn đánh cường hóa */
 if(cs.shock){const s=cs.shock;s.r+=430*dt;
  if(!s.hit&&G.mode==='playing'&&P.gnd&&!P.ghostT&&Math.abs(Math.abs(P.x-s.x)-s.r)<30){s.hit=true;hurt(1+Math.min(2,s.k>>1));P.vy=-380;P.gnd=false;popText('📜 Cường hóa!',P.x,P.y-ph()-30,'#fbbf24')}
  if(s.r>1000)cs.shock=null}
 if(cs.shield){cs.shT-=dt;if(cs.shT<=0||cs.armorHP<=0){cs.shield=false;b.shield=false;cs.emp=Math.min(3,Math.floor(cs.hitCnt*.8));cs.tal=cs.emp;if(cs.emp>0){banner('📜 Hấp thụ '+cs.emp+' bùa: đòn kế tiếp được cường hóa');G.bannerT=1.5}}}
 /* chuyển phase */
 const hp=b.hp/b.max;
 if(cs.ph===1&&hp<=.6){cs.ph=2;banner('🐉 VẠN NGÃ – TỰ NGÃ CHI Ý!');G.bannerT=2.5;beep(120,.6,.12,'sawtooth');cs.sc=1.12*1.22;cs.burst={t:0};G.shake=Math.max(G.shake||0,.9);b.hp=Math.min(b.max,b.hp+b.max*.08);cs.q=[{d:1.4,f:()=>vnDragons(b,5)},{d:3.4,f:()=>vnSlam(b,true)}]}
 if(cs.ph===2&&hp<=.3){cs.ph=3;banner('🖐️ VẠN NGÃ THIÊN THỦ!');G.bannerT=2.5;beep(70,.8,.14,'sawtooth');cs.burst={t:0};G.shake=Math.max(G.shake||0,.8);cs.q=[{d:1,f:()=>vnThienThu(b)},{d:3.2,f:()=>vnDragons(b,4)}]}
 if(cs.ph===1&&!cs.opened&&G.mode==='playing'){cs.opened=true;cs.q=[{d:0,f:()=>vnAura(b)},{d:2.4,f:()=>vnSlam(b)},{d:3.4,f:()=>vnSlam(b)}]}
 if(cs.q.length){cs.q.forEach(x=>x.d-=dt);while(cs.q.length&&cs.q[0].d<=0){const x=cs.q.shift();x.f()}}
 cs.cd-=dt;
 if(cs.cd<=0&&!cs.q.length&&!cs.shield&&!cs.wave&&G.mode==='playing'){
   let opts;
   if(cs.ph===1)opts=['shield','slam'];
   else if(cs.ph===2)opts=['lock','shield','slam'];
   else opts=['sat','sat','slam','lock'];
   const k=pick(opts);cs.last=k;
   if(k==='shield'){vnShield(b);cs.q=[{d:3.7,f:()=>vnSlam(b)},{d:4.7,f:()=>vnEmpStrike(b)}]}
   else if(k==='slam'){vnSlam(b)}
   else if(k==='lock'){cs.q=[{d:0,f:()=>vnDragons(b,5)},{d:2.2,f:()=>vnSlam(b,true)}]}
   else if(k==='sat'){cs.q=[{d:0,f:()=>vnThienThu(b)},{d:3.0,f:()=>vnDragons(b,4)}]}
   cs.cd=Math.max(1.8,3.6-.05*r)*(b.enr?.8:1)*(cs.ph===3?.85:1)+(k==='shield'?4.8:k==='sat'?3.2:k==='lock'?2.4:0);
 }
 /* bàn tay xương Thiên Thủ: đẩy lùi dồn vào góc màn hình */
 for(const q of G.bullets){if(q.type!=='thienthu'||q.dead||q.hitD)continue;
   if(Math.abs(q.x-P.x)<pw()/2+q.r&&Math.abs(q.y-(P.y-ph()/2))<ph()/2+q.r&&!P.ghostT&&P.inv<=0){q.hitD=1;q.dead=true;const dir=Math.abs(q.vx)>80?Math.sign(q.vx):(P.x<W/2?-1:1);P.vnKb=dir*620;hurt(1);burstParts(q.x,q.y,'#7c3aed',10);popText('🖐️ Đẩy lùi!',P.x,P.y-ph()-30,'#e2e8f0')}}
 b.fr=b.hit>0?VN_FR.hurt[0]:(cs.auraT>0?VN_FR.aura[Math.floor(G.t*8)%2]:(cs.hand?VN_FR.slam[0]:(cs.tele?VN_FR.tele[Math.floor(G.t*10)%2]:(cs.shield?VN_FR.shield[Math.floor(G.t*6)%3]:(cs.swT>0?VN_FR.swarm[0]:(cs.drT>0?VN_FR.dragon[Math.floor(G.t*6)%3]:(cs.ph===1?VN_FR.idle[Math.floor(G.t*2)%4]:(cs.ph===2?VN_FR.self[0]:VN_FR.rage[Math.floor(G.t*3)%2]))))))));
}
function vnBigHand(x,k,emp,t){   /* bàn tay ma khí khổng lồ trồi từ đất */
 const s=1+.14*emp,h=210*s*k;ctx.save();ctx.translate(x,FLOOR+2);
 ctx.globalAlpha=.55*k;const g=ctx.createRadialGradient(0,-h*.4,10,0,-h*.4,150*s);g.addColorStop(0,'rgba(124,58,237,.65)');g.addColorStop(1,'rgba(124,58,237,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-h*.4,150*s,0,7);ctx.fill();ctx.globalAlpha=1;
 /* cánh tay */
 ctx.fillStyle='#14081f';ctx.strokeStyle='#8b5cf6';ctx.lineWidth=2;ctx.shadowColor='#7c3aed';ctx.shadowBlur=14;
 ctx.beginPath();ctx.moveTo(-30*s,0);ctx.quadraticCurveTo(-24*s,-h*.5,-20*s,-h*.62);ctx.lineTo(20*s,-h*.62);ctx.quadraticCurveTo(24*s,-h*.5,30*s,0);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.shadowBlur=0;ctx.fillStyle='#d6d3d1';for(let i=0;i<4;i++){const y=-h*(.12+i*.12);ctx.beginPath();ctx.moveTo(-24*s+i,y);ctx.lineTo(-38*s,y-9*s);ctx.lineTo(-22*s,y-12*s);ctx.fill();ctx.beginPath();ctx.moveTo(24*s-i,y);ctx.lineTo(38*s,y-9*s);ctx.lineTo(22*s,y-12*s);ctx.fill()}
 ctx.strokeStyle='#ef4444';ctx.lineWidth=1.6;ctx.shadowColor='#ef4444';ctx.shadowBlur=8;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-8+i*8,-h*.1);ctx.lineTo(-12+i*10,-h*.28);ctx.lineTo(-6+i*9,-h*.42);ctx.stroke()}ctx.shadowBlur=0;
 /* lòng bàn tay + 5 ngón */
 const py=-h*.62;ctx.fillStyle='#14081f';ctx.strokeStyle='#a78bfa';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,py-18*s,44*s,34*s,0,0,7);ctx.fill();ctx.stroke();
 for(let i=0;i<5;i++){const a=-1.57+(i-2)*.52,L=(i===2?86:i%2?74:62)*s*k,cur=Math.sin(t*5+i)*.1+(1-k)*.5,x0=Math.cos(a)*34*s,y0=py-18*s+Math.sin(a)*26*s;
  const x1=x0+Math.cos(a+cur)*L*.5,y1=y0+Math.sin(a+cur)*L*.5,x2=x1+Math.cos(a+cur*2.2)*L*.5,y2=y1+Math.sin(a+cur*2.2)*L*.5;
  ctx.lineCap='round';ctx.strokeStyle='#14081f';ctx.lineWidth=15*s;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='#8b5cf6';ctx.lineWidth=1.8;ctx.stroke();
  ctx.fillStyle='#e7e5e4';ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2+Math.cos(a+cur*2.2)*14*s-4,y2+Math.sin(a+cur*2.2)*14*s);ctx.lineTo(x2+4,y2+2);ctx.fill()}
 /* khói ma khí */
 ctx.globalAlpha=.4*k;for(let i=0;i<8;i++){const ph=(t*.9+i/8)%1;ctx.fillStyle=i%2?'#4c1d95':'#450a0a';ctx.beginPath();ctx.arc(Math.sin(i*3.1+t)*50*s,-ph*h*1.1,16*s*(1-ph*.6),0,7);ctx.fill()}
 ctx.restore();
}
function drawVanNga(b){
 const at=b.d.atlas,cs=b.vn||{};const sc=b.scale||1,t=G.t;
 /* ---- hiệu ứng nền (không dịch theo boss): sóng khí thế, báo hiệu, bàn tay, sóng cường hóa ---- */
 if(cs.wave){const w=cs.wave,al=clamp(1-w.r/1100,0,1);ctx.save();ctx.translate(b.x,b.y);
  const g=ctx.createRadialGradient(0,0,Math.max(1,w.r-90),0,0,w.r+18);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(69,10,10,'+.45*al+')');g.addColorStop(1,'rgba(220,38,38,'+.7*al+')');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,w.r+18,0,7);ctx.fill();
  ctx.lineWidth=7;ctx.strokeStyle='rgba(17,0,0,'+.9*al+')';ctx.beginPath();ctx.arc(0,0,w.r,0,7);ctx.stroke();ctx.lineWidth=2.5;ctx.strokeStyle='rgba(248,113,113,'+al+')';ctx.shadowColor='#ef4444';ctx.shadowBlur=14;ctx.beginPath();for(let i=0;i<=72;i++){const a=i*Math.PI/36,rr=w.r+(i%2?10:-4)+Math.sin(a*5+t*12)*3;i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.stroke();ctx.restore()}
 if(cs.tele){const k=1-cs.tele.t/.6,x=cs.tele.x;ctx.save();ctx.translate(x,FLOOR);const pl=.5+.5*Math.sin(t*(14+k*16));
  const g=ctx.createRadialGradient(0,0,4,0,0,70);g.addColorStop(0,'rgba(239,68,68,'+(.5+.4*pl)+')');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.scale(1,.28);ctx.beginPath();ctx.arc(0,0,70,0,7);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(x,FLOOR);ctx.strokeStyle='#fca5a5';ctx.shadowColor='#ef4444';ctx.shadowBlur=10;ctx.lineWidth=2;ctx.globalAlpha=.9;for(let i=0;i<7;i++){const a=i*.9+.2,L=20+k*50;ctx.beginPath();ctx.moveTo(Math.cos(a)*6,Math.sin(a)*2);ctx.lineTo(Math.cos(a)*L,Math.sin(a)*L*.28)}ctx.stroke();ctx.save();ctx.scale(1,.28);ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,64*(1-k*.45),0,7);ctx.stroke();ctx.restore();ctx.restore()}
 if(cs.hand){const h=cs.hand,age=.95-h.t,k=age<.2?age/.2:h.t<.3?h.t/.3:1;vnBigHand(h.x,clamp(k,0,1),h.emp,t)}
 if(cs.shock){const s=cs.shock;ctx.save();for(const sd of[-1,1]){const x=s.x+sd*s.r;ctx.globalAlpha=clamp(1-s.r/1000,.2,1);ctx.fillStyle='#450a0a';ctx.shadowColor='#f59e0b';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(x-sd*46,FLOOR);ctx.quadraticCurveTo(x-sd*10,FLOOR-24-s.k*5,x+sd*6,FLOOR-52-s.k*8);ctx.quadraticCurveTo(x+sd*10,FLOOR-20,x+sd*16,FLOOR);ctx.fill();ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.stroke()}ctx.restore()}
 if(cs.burst){const k=cs.burst.t/1.2;ctx.save();ctx.translate(b.x,b.y);ctx.globalAlpha=1-k;ctx.strokeStyle='#ef4444';ctx.shadowColor='#a855f7';ctx.shadowBlur=22;for(let i=0;i<3;i++){ctx.lineWidth=10*(1-k);ctx.beginPath();ctx.arc(0,0,60+k*(300+i*90),0,7);ctx.stroke()}
  ctx.fillStyle='rgba(124,58,237,'+.35*(1-k)+')';ctx.fillRect(-26,-b.y-10,52,b.y+10+FLOOR-b.y);ctx.restore()}
 if(P.vnDebuff>0&&G.mode==='playing'){ctx.save();ctx.translate(P.x,P.y-ph()/2);ctx.globalAlpha=.5+.2*Math.sin(t*6);ctx.strokeStyle='#7f1d1d';ctx.shadowColor='#dc2626';ctx.shadowBlur=10;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,pw()*.8,ph()*.65,0,0,7);ctx.stroke();ctx.fillStyle='#fca5a5';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('▼ '+Math.ceil(P.vnDebuff)+'s',0,-ph()*.75);ctx.restore()}
 /* ---- thân boss ---- */
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*2)*3);ctx.scale(sc,sc);
 const ph3=cs.ph===3,ph2=cs.ph>=2;
 /* pháp trận đỏ–tím xoay phía sau */
 {const R=125;ctx.save();ctx.translate(0,-18);ctx.scale(1,.9);ctx.globalAlpha=(ph3?.7:.5)+.1*Math.sin(t*3);ctx.shadowColor=ph3?'#a855f7':'#dc2626';ctx.shadowBlur=16;
  ctx.rotate(t*.35);ctx.strokeStyle='#dc2626';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();ctx.strokeStyle='#a855f7';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,R*.86,0,7);ctx.stroke();
  for(let i=0;i<24;i++){const a=i*Math.PI/12,r1=R*.86,r2=R*(i%2?.97:1.08);ctx.beginPath();ctx.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);ctx.stroke()}
  ctx.rotate(-t*.8);ctx.strokeStyle='#f0abfc';ctx.lineWidth=1.6;for(let m=0;m<2;m++){ctx.beginPath();for(let i=0;i<3;i++){const a=m*Math.PI/3+i*2.0944-1.5708;i?ctx.lineTo(Math.cos(a)*R*.8,Math.sin(a)*R*.8):ctx.moveTo(Math.cos(a)*R*.8,Math.sin(a)*R*.8)}ctx.closePath();ctx.stroke()}
  ctx.restore()}
 /* vô số cánh tay quỷ bằng xương & ma khí phía sau lưng */
 {ctx.save();ctx.translate(0,-30);ctx.lineCap='round';const n=ph3?14:10;for(let i=0;i<n;i++){const a=-3.3+i*(3.46/(n-1)),L=(96+20*Math.sin(t*1.7+i*1.9))*(ph2?1.12:1),w=Math.sin(t*2.2+i)*.18,x1=Math.cos(a+w)*L*.55,y1=Math.sin(a+w)*L*.55,x2=Math.cos(a-w)*L,y2=Math.sin(a-w)*L;
   ctx.globalAlpha=.42;ctx.strokeStyle='#1c0f2e';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(x1,y1,x2,y2);ctx.stroke();ctx.strokeStyle=i%2?'#7c3aed':'#dc2626';ctx.lineWidth=1.4;ctx.globalAlpha=.55;ctx.stroke();
   ctx.globalAlpha=.55;ctx.fillStyle='#1c0f2e';ctx.beginPath();ctx.arc(x2,y2,6,0,7);ctx.fill();for(let f=-1;f<=1;f++){ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2+Math.cos(a+f*.5)*11,y2+Math.sin(a+f*.5)*11);ctx.lineWidth=2;ctx.strokeStyle='#a78bfa';ctx.stroke()}}
  ctx.restore()}
 if(cs.auraT>0){ctx.globalAlpha=.55*Math.min(1,cs.auraT);const g=ctx.createRadialGradient(0,-30,20,0,-30,230);g.addColorStop(0,'rgba(220,38,38,.75)');g.addColorStop(1,'rgba(220,38,38,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-30,230,0,7);ctx.fill();ctx.globalAlpha=1}
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;ctx.drawImage(at,(f%6)*128,Math.floor(f/6)*128,128,128,-96,-96,192,192)}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,60,0,7);ctx.fill()}
 /* xích sắt hắc ám rỉ sét đung đưa hai bên hông */
 for(const sd of[-1,1]){ctx.save();ctx.translate(sd*42,-8);for(let i=0;i<9;i++){const k=i/8,x=sd*(k*16)+Math.sin(t*2+k*3+sd)*5*k,y=k*70+Math.sin(k*3.14)*6;ctx.save();ctx.translate(x,y);ctx.rotate(i%2?.5:-.3);ctx.fillStyle='#27272a';ctx.strokeStyle=i%3?'#78350f':'#52525b';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(0,0,i%2?3:5,i%2?5:3,0,0,7);ctx.fill();ctx.stroke();ctx.restore()}ctx.restore()}
 /* đôi mắt đỏ rực */
 {const fl=.7+.3*Math.sin(t*9+1),ey=-30;ctx.save();ctx.globalAlpha=fl;ctx.shadowColor='#ef4444';ctx.shadowBlur=14;ctx.fillStyle='#fecaca';for(const sd of[-1,1]){ctx.beginPath();ctx.ellipse(sd*6.5,ey,2.6,1.6,sd*.3,0,7);ctx.fill()}ctx.restore()}
 /* khiên Nghịch Lưu: màn nước trắng bạc bao quanh */
 if(cs.shield){const R=116,al=Math.min(1,cs.shT*2);ctx.save();ctx.translate(0,-24);ctx.globalAlpha=al;
  const g=ctx.createRadialGradient(0,0,R*.4,0,0,R);g.addColorStop(0,'rgba(224,242,254,.05)');g.addColorStop(.8,'rgba(186,230,253,.22)');g.addColorStop(1,'rgba(255,255,255,.5)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
  for(let m=0;m<3;m++){ctx.strokeStyle=m===0?'#ffffff':m===1?'#e0f2fe':'#bae6fd';ctx.lineWidth=3-m*.6;ctx.shadowColor='#7dd3fc';ctx.shadowBlur=8;ctx.beginPath();for(let i=0;i<=60;i++){const a=i*Math.PI/30+t*(1.2+m*.5)*(m%2?-1:1),rr=R-m*9+Math.sin(a*6+t*5)*3.5;i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.stroke()}
  ctx.shadowBlur=0;ctx.fillStyle='#e0f2fe';for(let i=0;i<10;i++){const a=t*1.1+i*.628,ph=(t*.5+i*.1)%1;ctx.globalAlpha=al*(1-ph);ctx.beginPath();ctx.ellipse(Math.cos(a)*(R-6),Math.sin(a)*(R-6)-ph*10,2,3,0,0,7);ctx.fill()}
  for(const q of cs.rips){const k=q.t/.7;ctx.globalAlpha=al*(1-k);ctx.strokeStyle='#ffffff';ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.arc(0,0,R+2,q.a-.25-k*.5,q.a+.25+k*.5);ctx.stroke()}
  ctx.restore()}
 /* bùa cường hóa đã tích */
 {const n=cs.shield?cs.tal:(cs.emp||0);for(let i=0;i<n;i++){const a=t*1.3+i*6.283/Math.max(3,n),x=Math.cos(a)*138,y=-24+Math.sin(a)*70;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(a)*.3);ctx.shadowColor='#f59e0b';ctx.shadowBlur=10;ctx.fillStyle='#fde68a';ctx.fillRect(-6,-13,12,26);ctx.strokeStyle='#b91c1c';ctx.lineWidth=1.6;ctx.strokeRect(-4,-11,8,22);ctx.beginPath();ctx.moveTo(-2,-6);ctx.lineTo(2,-2);ctx.lineTo(-2,2);ctx.lineTo(2,6);ctx.stroke();ctx.restore()}}
 /* phase 2/3: khí tím đỏ bốc lên */
 if(ph2){ctx.globalAlpha=.6;for(let i=0;i<10;i++){const ph=(t*.8+i/10)%1,x=Math.sin(i*4.1+t*.7)*70,y=70-ph*190;ctx.fillStyle=i%2?'#a855f7':'#dc2626';ctx.globalAlpha=.55*(1-ph);ctx.beginPath();ctx.arc(x,y,8*(1-ph*.5),0,7);ctx.fill()}}
 ctx.restore();
}
/* ============ NGUYỀN VƯƠNG (boss map Phục Ma Ngự Trù Tử, ai: "nguyenvuong") ============
   Nội tại Học Hỏi · Cắt · Nhóm Lửa · Bếp Trưởng · 3 combo. Mọi đòn tự quản lý (cs.cuts / cs.pils), không dùng G.bullets. */
const NV_FR={idle:[0,1,2,1],seal:3,dash:4,wind:5,cutS:6,cutL:7,burst:8,point:9,punch:10,hurt:11,rage:12,fist:13,run:14};
function nvPose(cs,f,t){cs.pose={f,t}}
/* Học Hỏi: mỗi lần trúng, cộng dồn xuyên giáp → các đòn sau có xác suất bỏ qua khiên/giáp, từ 4 tầng thì đau hơn */
function nvHit(b,dmg){
 const cs=b.nv;if(P.inv>0||G.mode!=='playing'||P.ghostT>0||P.dash>0)return false;
 const k=cs.learn,bypass=k>0&&Math.random()<Math.min(.85,k*.17);let sv=null;
 if(bypass&&(P.shield>0||(P.arm&&P.arm.hp>0)||G.luckShield>0)){sv={s:P.shield,a:P.arm,l:G.luckShield};P.shield=0;P.arm=null;G.luckShield=0;popText('🔓 Xuyên giáp!',P.x,P.y-ph()-44,'#fb923c')}
 hurt(dmg+(k>=4?1:0));
 if(sv){P.shield=sv.s;P.arm=sv.a;G.luckShield=sv.l}
 cs.learn=Math.min(6,k+1);cs.learnFx=.8;popText('📖 Học Hỏi ×'+cs.learn,P.x,P.y-ph()-62,'#fca5a5');return true;
}
/* Cắt: nhát chém bán nguyệt gần như trong suốt; o.big = to-chậm, ngược lại nhỏ-nhanh; o.aim = nhắm vào người chơi; o.y = độ cao nhát ngang */
function nvCut(b,o){
 const cs=b.nv,r=G.round;if(cs.cuts.length>=8)return;
 const big=!!o.big,rr=big?40:21,sp=(big?245:480)*(1+Math.min(.45,r*.022))*(cs.ph>=2?1.12:1);
 const y=o.y!==undefined?o.y:b.y-30,x=b.x+(P.x<b.x?-40:40);
 const a=o.aim?Math.atan2(P.y-ph()/2-y,P.x-x):(P.x<b.x?Math.PI:0);
 cs.cuts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:rr,sp,age:0,ang:a,hit:false,big,tr:[]});
 nvPose(cs,big?NV_FR.cutL:NV_FR.cutS,.28);beep(big?240:520,.08,.04,'triangle');
}
/* Nhóm Lửa: cột lửa từ dưới đất vọt thẳng lên trời tại vị trí ngẫu nhiên (1 cột luôn gần người chơi) */
function nvFire(b,n,first){
 const cs=b.nv;
 for(let i=0;i<n;i++){const x=(i===0&&first!==false)?clamp(P.x+rnd(-70,70),WL+40,WR-40):rnd(WL+40,WR-40);
  cs.pils.push({x,w:i*.32,tele:.85,on:0,hit:false,seed:Math.random()*9})}
 nvPose(cs,NV_FR.punch,.6);
}
function nvChef(b){const cs=b.nv;cs.chef=8;cs.chefMax=8;nvPose(cs,NV_FR.seal,.7);banner('🔥 BẾP TRƯỞNG! 8 giây: mọi đòn đánh bám theo bạn');G.bannerT=2.2;beep(110,.5,.1,'sawtooth');G.shake=Math.max(G.shake||0,.35)}
const NV_CN=['Lưỡi Cắt Vô Hình & Lửa Đốt Ngẫu Nhiên','Bếp Trưởng Đuổi Bắt & Học Hỏi Xuyên Giáp','Áp Chế Tích Lũy Cuối Trận'];
function nvCombo(b,k){
 const cs=b.nv,r=G.round,q=[],H=[FLOOR-16,FLOOR-52,FLOOR-92];
 banner('⚔️ Combo '+(k+1)+': '+NV_CN[k]);G.bannerT=2;
 const side=P.x<W/2?W-200:200;cs.tx=side;nvPose(cs,NV_FR.dash,.35);
 if(k===0){   /* Cắt xen kẽ nhỏ-nhanh / to-chậm + Nhóm Lửa ngẫu nhiên */
  const seq=[[0,0],[1,0],[0,1],[1,1],[0,0],[0,1]];
  seq.forEach((s,i)=>q.push({d:.5+i*.7,f:()=>nvCut(b,{big:!!s[0],aim:!!s[1],y:s[1]?undefined:pick(H)})}));
  q.push({d:.9,f:()=>nvFire(b,2)});q.push({d:2.7,f:()=>nvFire(b,r>=6?3:2)});
 }else if(k===1){   /* Bếp Trưởng: cắt bám + lửa dồn nhịp */
  q.push({d:0,f:()=>nvChef(b)});
  for(let i=0;i<6;i++)q.push({d:1.2+i*1.1,f:()=>nvCut(b,{big:i%2===1,aim:true})});
  q.push({d:1.8,f:()=>nvFire(b,2)});q.push({d:4.3,f:()=>nvFire(b,3)});q.push({d:6.6,f:()=>nvFire(b,r>=6?3:2)});
 }else{   /* Áp chế tích lũy: Bếp Trưởng + Cắt hỗn hợp + Nhóm Lửa liên tục */
  q.push({d:0,f:()=>nvChef(b)});
  const n=r>=8?12:9;
  for(let i=0;i<n;i++)q.push({d:.9+i*.62,f:()=>nvCut(b,{big:i%3===2,aim:i%2===0,y:pick(H)})});
  for(let i=0;i<5;i++)q.push({d:1.4+i*1.35,f:()=>nvFire(b,i%2?2:1,true)});
 }
 q.sort((a,b2)=>a.d-b2.d);cs.q=q;cs.combo=k;cs.last=k;
}
function nguyenvuongAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.nv||(b.nv={m:'in',q:[],cuts:[],pils:[],learn:0,chef:0,rest:1.6,ph:1,last:-1,tx:640,pose:null,learnFx:0,combo:-1,n:0});
 b.hr=64;b.vis=1;b.dr=1;
 const gy=FLOOR-85;
 if(cs.m==='in'){b.x=640;b.y=Math.min(gy,b.y+520*dt);if(b.y>=gy){cs.m='run';G.shake=Math.max(G.shake||0,.7);burstParts(b.x,FLOOR,'#f97316',30);banner('🔥 NGUYỀN VƯƠNG giáng thế!');G.bannerT=2.2;beep(70,.7,.12,'sawtooth')}return}
 b.y+=(gy+Math.sin(G.t*2)*2-b.y)*Math.min(1,8*dt);
 const mv=cs.tx-b.x;if(Math.abs(mv)>6){const st=Math.sign(mv)*Math.min(Math.abs(mv),820*dt);b.x+=st;if(Math.random()<.6)G.parts.push({x:b.x-Math.sign(mv)*30,y:FLOOR-rnd(0,50),vx:rnd(-40,40),vy:rnd(-120,-20),life:.5,c:Math.random()<.5?'#f97316':'#fde047'})}
 cs.chef=Math.max(0,cs.chef-dt);cs.learnFx=Math.max(0,cs.learnFx-dt);if(cs.pose){cs.pose.t-=dt;if(cs.pose.t<=0)cs.pose=null}
 if(cs.ph===1&&b.hp/b.max<=.5){cs.ph=2;banner('😈 NGUYỀN VƯƠNG nổi giận! Đòn nhanh hơn');G.bannerT=2.4;nvPose(cs,NV_FR.rage,1);G.shake=Math.max(G.shake||0,.8);beep(90,.6,.12,'sawtooth');burstParts(b.x,b.y,'#f97316',40)}
 /* hàng đợi combo */
 if(cs.q.length){cs.q.forEach(x=>x.d-=dt);while(cs.q.length&&cs.q[0].d<=0){const x=cs.q.shift();x.f()}}
 else if(cs.chef<=0&&G.mode==='playing'){
  cs.rest-=dt;
  if(cs.rest<=0){
   const hp=b.hp/b.max;let k;
   if(cs.n===0)k=0;
   else if(cs.learn>=3||hp<.35)k=Math.random()<.6?2:pick([0,1].filter(x=>x!==cs.last).concat([1]));
   else if(hp<.6)k=pick([1,1,2,0].filter(x=>x!==cs.last));
   else k=pick([0,1,0].filter(x=>x!==cs.last).concat([cs.last===0?1:0]));
   cs.n++;nvCombo(b,k);
   cs.rest=Math.max(1.3,(cs.ph>=2?2.4:3.2)-.06*r)*(b.enr?.8:1);
  }
 }
 /* Cắt: bay, (khi Bếp Trưởng) bám theo người chơi */
 for(const c of cs.cuts){c.age+=dt;
  if(cs.chef>0){const cur=Math.atan2(c.vy,c.vx),want=Math.atan2(P.y-ph()/2-c.y,P.x-c.x);let d=want-cur;d=Math.atan2(Math.sin(d),Math.cos(d));const nc=cur+clamp(d,-1.7*dt,1.7*dt);c.vx=Math.cos(nc)*c.sp;c.vy=Math.sin(nc)*c.sp}
  c.x+=c.vx*dt;c.y+=c.vy*dt;c.ang=Math.atan2(c.vy,c.vx);c.tr.push([c.x,c.y,c.ang]);if(c.tr.length>7)c.tr.shift();
  if(!c.hit&&G.mode==='playing'&&Math.abs(P.x-c.x)<pw()/2+c.r*.8&&Math.abs((P.y-ph()/2)-c.y)<ph()/2+c.r*.8){if(nvHit(b,dmgOf(r))){c.hit=true;burstParts(c.x,c.y,'#e5e7eb',8)}}}
 cs.cuts=cs.cuts.filter(c=>!c.hit&&c.age<6&&c.x>-120&&c.x<W+120&&c.y>-120&&c.y<H+80);
 /* Nhóm Lửa */
 for(const p of cs.pils){
  if(p.w>0){p.w-=dt;continue}
  if(p.tele>0){if(cs.chef>0&&p.tele>.28)p.x+=clamp(P.x-p.x,-250*dt,250*dt);p.tele-=dt;if(p.tele<=0){p.on=.7;G.shake=Math.max(G.shake||0,.3);beep(130,.25,.08,'sawtooth');for(let i=0;i<10;i++)G.parts.push({x:p.x+rnd(-30,30),y:FLOOR-2,vx:rnd(-100,100),vy:rnd(-380,-140),life:.8,c:i%3?'#ea580c':'#44403c'})}}
  else if(p.on>0){p.on-=dt;if(!p.hit&&p.on>.1&&G.mode==='playing'&&Math.abs(P.x-p.x)<38+pw()*.3){if(nvHit(b,dmgOf(r)))p.hit=true}}
 }
 cs.pils=cs.pils.filter(p=>p.w>0||p.tele>0||p.on>0);
 const mvg=Math.abs(cs.tx-b.x)>6;
 b.fr=b.hit>0?NV_FR.hurt:cs.pose?cs.pose.f:mvg?NV_FR.dash:cs.chef>0?(Math.floor(G.t*3)%2?NV_FR.rage:NV_FR.idle[0]):cs.ph>=2&&Math.floor(G.t*2)%2?NV_FR.idle[2]:NV_FR.idle[Math.floor(G.t*4)%4];
}
function nvCrescent(c,al){
 const R=c.r*1.55,O1=-R*.45,O2=-R*.95,R2=R*1.305;
 ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.ang);
 for(let i=c.tr.length-1;i>=0;i--){const t=c.tr[i];if(i===c.tr.length-1)continue;ctx.save();ctx.rotate(-c.ang);ctx.translate(t[0]-c.x,t[1]-c.y);ctx.rotate(t[2]);ctx.globalAlpha=.07*(i+1)*al;ctx.fillStyle='#e5e7eb';ctx.beginPath();ctx.arc(O1,0,R,-1.1,1.1,false);ctx.arc(O2,0,R2,.752,-.752,true);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.translate(-R*.15,0);
 for(const [dx,col] of[[-3,'rgba(56,189,248,.22)'],[3,'rgba(248,113,113,.22)']]){ctx.fillStyle=col;ctx.beginPath();ctx.arc(O1+dx,0,R,-1.1,1.1,false);ctx.arc(O2+dx,0,R2,.752,-.752,true);ctx.closePath();ctx.fill()}
 ctx.globalAlpha=al;ctx.beginPath();ctx.arc(O1,0,R,-1.1,1.1,false);ctx.arc(O2,0,R2,.752,-.752,true);ctx.closePath();
 const g=ctx.createLinearGradient(-R*.4,0,R*.6,0);g.addColorStop(0,'rgba(226,232,240,.05)');g.addColorStop(1,'rgba(248,250,252,.4)');ctx.fillStyle=g;ctx.fill();
 ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.stroke();
 ctx.beginPath();ctx.arc(O1,0,R-3,-1.0,1.0);ctx.strokeStyle='rgba(186,230,253,.75)';ctx.lineWidth=1.2;ctx.stroke();
 ctx.beginPath();ctx.arc(O1,0,R+3,-1.1,1.1);ctx.strokeStyle='rgba(127,29,29,.45)';ctx.lineWidth=1.2;ctx.stroke();
 ctx.restore();
}
function nvColumn(p,t){
 const k=p.on>.55?(.7-p.on)/.15:p.on<.18?p.on/.18:1,w=(78+8*Math.sin(t*30+p.seed))*clamp(k,0,1),top=-10;
 ctx.save();ctx.globalCompositeOperation='lighter';
 const gl=ctx.createLinearGradient(p.x-w*1.4,0,p.x+w*1.4,0);gl.addColorStop(0,'rgba(220,38,38,0)');gl.addColorStop(.5,'rgba(249,115,22,.4)');gl.addColorStop(1,'rgba(220,38,38,0)');ctx.fillStyle=gl;ctx.fillRect(p.x-w*1.4,top,w*2.8,FLOOR-top);
 ctx.restore();
 const lay=[[1,'#b91c1c',.88],[.78,'#f97316',.92],[.5,'#fde047',.95],[.24,'#fff7ed',.98]];
 for(const [s,c,a] of lay){ctx.fillStyle=c;ctx.globalAlpha=a*clamp(k,0,1);ctx.beginPath();ctx.moveTo(p.x-w*s/2,FLOOR);
  for(let y=FLOOR;y>=top;y-=14){const wob=Math.sin(y*.045+t*22+p.seed+s*3)*5*s,fall=1-.18*((FLOOR-y)/FLOOR);ctx.lineTo(p.x-w*s/2*fall+wob,y)}
  for(let y=top;y<=FLOOR;y+=14){const wob=Math.sin(y*.05-t*20+p.seed+s*2)*5*s,fall=1-.18*((FLOOR-y)/FLOOR);ctx.lineTo(p.x+w*s/2*fall+wob,y)}
  ctx.closePath();ctx.fill()}
 ctx.globalAlpha=1;ctx.fillStyle='#44403c';for(let i=0;i<7;i++){const a=(i/7)*6.28+p.seed,d=30+((t*60+i*13)%50);ctx.fillRect(p.x+Math.cos(a)*d*.8-3,FLOOR-8-Math.abs(Math.sin(a*2+t*8))*26,6,6)}
 ctx.fillStyle='#fde047';for(let i=0;i<12;i++){const yy=FLOOR-((t*320+i*47)%(FLOOR));ctx.globalAlpha=.8;ctx.fillRect(p.x+Math.sin(i*5.3+t*6)*w*.5,yy,3,3)}
 ctx.globalAlpha=1;
}
function drawNguyen(b){
 const cs=b.nv||{cuts:[],pils:[],learn:0,chef:0},t=G.t,at=b.d.atlas;
 /* cột lửa + báo hiệu */
 for(const p of cs.pils){if(p.w>0)continue;
  if(p.tele>0){const k=1-p.tele/.85,bl=.5+.5*Math.sin(t*(12+k*26));ctx.save();ctx.translate(p.x,FLOOR);ctx.globalAlpha=.45+.45*bl;
   const g=ctx.createRadialGradient(0,0,2,0,0,56);g.addColorStop(0,'rgba(253,224,71,.95)');g.addColorStop(.5,'rgba(239,68,68,.65)');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.save();ctx.scale(1,.26);ctx.beginPath();ctx.arc(0,0,56,0,7);ctx.fill();ctx.restore();
   ctx.strokeStyle='rgba(252,165,165,.55)';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-FLOOR*(.25+.6*k));ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#fde047';for(let i=0;i<6;i++){const ph=(t*1.6+i/6)%1;ctx.globalAlpha=(1-ph)*.9;ctx.fillRect(Math.sin(i*4+t)*22,-ph*90,3,3)}
   ctx.restore()}
  else if(p.on>0)nvColumn(p,t)}
 /* thân boss */
 if(b.d.atlas){}
 ctx.save();ctx.translate(b.x,b.y);
 const chef=cs.chef>0;
 if(chef||cs.learn>=3){ctx.save();ctx.globalCompositeOperation='lighter';const R=chef?150:110,g=ctx.createRadialGradient(0,-10,20,0,-10,R);g.addColorStop(0,chef?'rgba(249,115,22,.5)':'rgba(220,38,38,.28)');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-10,R,0,7);ctx.fill();ctx.restore()}
 if(chef){ctx.save();ctx.translate(0,85);ctx.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=i/14*6.28+t*2,x=Math.cos(a)*70,ph=(t*1.8+i*.17)%1,h=30+22*Math.sin(i*2+t*9);ctx.fillStyle=i%2?'rgba(249,115,22,.7)':'rgba(253,224,71,.6)';ctx.beginPath();ctx.moveTo(x-9,0);ctx.quadraticCurveTo(x-4,-h*.6,x,-h-ph*18);ctx.quadraticCurveTo(x+4,-h*.6,x+9,0);ctx.fill()}ctx.restore()}
 ctx.save();
 if(b.hit>0)ctx.filter='brightness(1.9)';
 if(at&&at.complete&&at.naturalWidth){const C=b.d.fw||256,f=b.fr||0,D=240,k=D/C;ctx.drawImage(at,(f%6)*C,Math.floor(f/6)*C,C,C,-D/2,85-(C-10)*k,D,D)}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,60,0,7);ctx.fill()}
 ctx.restore();
 /* tầng Học Hỏi: các chấm đỏ cạnh đầu */
 if(cs.learn>0){for(let i=0;i<cs.learn;i++){const a=-1.9+i*.32;ctx.save();ctx.translate(Math.cos(a)*92,Math.sin(a)*92-26);ctx.fillStyle=i>=4?'#fde047':'#ef4444';ctx.shadowColor='#ef4444';ctx.shadowBlur=8+(cs.learnFx>0?10:0);ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(5,0);ctx.lineTo(0,6);ctx.lineTo(-5,0);ctx.closePath();ctx.fill();ctx.restore()}}
 ctx.restore();
 /* Cắt (vẽ sau thân để đọc rõ trên nền lửa) */
 const al=1;for(const c of cs.cuts)nvCrescent(c,al);
 /* thanh Bếp Trưởng */
 if(chef){ctx.save();ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(b.x-50,b.y-130,100,6);ctx.fillStyle='#f97316';ctx.fillRect(b.x-50,b.y-130,100*cs.chef/(cs.chefMax||8),6);ctx.fillStyle='#fde68a';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🔥 Bếp Trưởng '+Math.ceil(cs.chef)+'s',b.x,b.y-136);ctx.restore()}
}
/* ============ THÁNH HUYẾT KỴ SĨ (boss map Lâu Đài Đế Vương, ai: "huyetky") ============
   Nội tại: máu càng thấp đánh càng nhanh · Huyết Kiếm Thuật (chéo/dọc/ngang/đâm/thập tự/liên chém) · Hô Hấp Pháp · Thủ Hộ · Thánh Kiếm · Vô Hình Trảm.
   Mọi đòn tự quản (cs.zones, cs.sw, cs.ring, cs.inv), không dùng G.bullets. */
const HK_FR={idle:[0,1,2,3],dash:4,hs:5,over:6,thr:7,cross:8,g1:9,g2:10,p1:11,p2:12,throw:13,lunge:14,hurt:15,kneel:16};
const hkSp=b=>1+(1-clamp(b.hp/b.max,0,1))*1.0;   /* nội tại: tốc độ đánh ×1 → ×2 khi máu cạn */
function hkHit(b,s){const cs=b.hk;let d=s.dmg;if(cs&&cs.guard>0){d*=.25;cs.gHit++;burstParts(s.x,s.y,'#fecaca',5)}b.hp-=d}
function hkHurt(b,dmg){if(P.inv>0||G.mode!=='playing'||P.ghostT>0||P.dash>0)return false;hurt(dmg+(b.hk.breath>0?1:0));return true}
function hkPose(cs,f,t){cs.pose={f,t}}
function hkSegDist(px,py,s){const dx=s[2]-s[0],dy=s[3]-s[1],l2=dx*dx+dy*dy||1;let t=((px-s[0])*dx+(py-s[1])*dy)/l2;t=clamp(t,0,1);return Math.hypot(px-(s[0]+dx*t),py-(s[1]+dy*t))}
/* Huyết Kiếm Thuật: kind = cheo | doc | ngang | dam | thap ; mỗi đòn = báo hiệu → nhát chém lóe sáng */
function hkSlash(b,kind,o){
 o=o||{};const cs=b.hk,br=cs.breath>0?1.3:1,sp=hkSp(b),tele=Math.max(.4,(o.tele||.75)/sp);
 const dir=P.x<b.x?-1:1;
 const z={kind,tele,t0:tele,on:0,hit:false,th:(kind==='doc'?52:kind==='ngang'?34:kind==='dam'?30:kind==='thap'?40:44)*br,len:300*br,x:P.x,cy:FLOOR-42,sg:Math.random()<.5?1:-1,y:o.y!==undefined?o.y:pick([FLOOR-16,FLOOR-70]),dir,bx:b.x,by:b.y};
 cs.zones.push(z);
 if(kind==='dam'){cs.tx=clamp(P.x-dir*170,WL+50,WR-50)}
 if(kind==='cheo'||kind==='ngang')hkPose(cs,HK_FR.hs,tele+.3);
 else if(kind==='doc')hkPose(cs,HK_FR.over,tele+.3);else if(kind==='dam')hkPose(cs,HK_FR.thr,tele+.3);else hkPose(cs,HK_FR.cross,tele+.3);
 cs.face=dir;
}
function hkSegs(z){
 if(z.kind==='doc')return[[z.x,0,z.x,FLOOR]];
 if(z.kind==='ngang')return[[WL,z.y,WR,z.y]];
 if(z.kind==='dam')return[[z.bx,z.cy,z.bx+z.dir*(520*(z.th/30)),z.cy]];
 const a=.62*z.sg,c=Math.cos(a)*z.len/2,s=Math.sin(a)*z.len/2;
 if(z.kind==='cheo')return[[z.x-c,z.cy-s,z.x+c,z.cy+s]];
 const c2=Math.cos(.785)*z.len/2;return[[z.x-c2,z.cy-c2,z.x+c2,z.cy+c2],[z.x-c2,z.cy+c2,z.x+c2,z.cy-c2]];
}
function hkBreath(b){const cs=b.hk;cs.breath=7;hkPose(cs,HK_FR.g1,.8);banner('🌬️ Kỵ Sĩ Hô Hấp Pháp! Kiếm thuật mạnh hơn, rộng hơn');G.bannerT=2;beep(160,.4,.08,'triangle')}
function hkGuard(b){const cs=b.hk;cs.guard=2.2;cs.gMax=2.2;cs.gHit=0;banner('🛡️ Kỵ Sĩ Thủ Hộ! Giáp huyết giảm 75% sát thương');G.bannerT=1.6;beep(220,.3,.07,'square')}
/* Thánh Kiếm: phi kiếm về phía trước rồi lao theo kiếm. o.far = lao cắt ngang sân; o.then = hành động sau khi áp sát */
function hkSword(b,o){
 o=o||{};const cs=b.hk,sp=hkSp(b),dir=o.far?(b.x>W/2?-1:1):(P.x<b.x?-1:1),tx=o.far?(dir<0?WL+30:WR-30):clamp(P.x,WL+40,WR-40);
 cs.sw={st:'tele',t:Math.max(.4,.6/sp),x:b.x,y:FLOOR-46,tx,dir,far:!!o.far,then:o.then,hit:false,bh:false};cs.face=dir;hkPose(cs,HK_FR.throw,.6/sp+.2);
}
/* Vô Hình Trảm: sát thương gần như vô hình quanh Boss, chỉ có vòng nhiễu mờ báo hiệu */
function hkInvis(b){const cs=b.hk,sp=hkSp(b),br=cs.breath>0?1.25:1;cs.inv={t:Math.max(.5,.8/sp),R:150*br,on:0,hit:false,x:b.x,y:b.y};hkPose(cs,HK_FR.lunge,.9/sp)}
const HK_CN=['Hô Hấp Bạo Kích & Thập Tự Liên Chém','Thánh Kiếm Truy Kích & Thủ Hộ Phản Đẩy','Vô Hình Trảm & Tốc Chiến Cuối Trận'];
function hkCombo(b,k){
 const cs=b.hk,sp=hkSp(b),q=[];
 banner('⚔️ Combo '+(k+1)+': '+HK_CN[k]);G.bannerT=2;
 const lien=(d)=>{q.push({d,f:()=>hkSlash(b,'cheo',{tele:.5})});q.push({d:d+.5,f:()=>hkSlash(b,'ngang',{tele:.5})});q.push({d:d+1.0,f:()=>hkSlash(b,'doc',{tele:.5})})};
 if(k===0){
  q.push({d:0,f:()=>hkBreath(b)});
  q.push({d:.9,f:()=>hkSlash(b,'cheo')});q.push({d:2.1,f:()=>hkSlash(b,'ngang')});q.push({d:3.3,f:()=>hkSlash(b,'doc')});
  q.push({d:4.7,f:()=>hkSlash(b,'thap',{tele:.85})});lien(6.4);
 }else if(k===1){
  q.push({d:0,f:()=>hkSword(b,{then:()=>hkGuard(b)})});
  q.push({d:6.2,f:()=>hkSlash(b,'dam')});
 }else{
  q.push({d:0,f:()=>hkSlash(b,'dam',{tele:.55})});lien(1.5);
  q.push({d:3.4,f:()=>hkInvis(b)});q.push({d:4.8,f:()=>hkSlash(b,'dam',{tele:.5})});
  q.push({d:6.0,f:()=>hkInvis(b)});q.push({d:7.4,f:()=>hkSword(b,{far:true})});
 }
 q.forEach(x=>x.d/=sp);q.sort((a,c)=>a.d-c.d);cs.q=q;cs.last=k;cs.n++;
}
function huyetkyAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.hk||(b.hk={m:'in',q:[],zones:[],sw:null,ring:null,inv:null,breath:0,guard:0,gMax:2.2,gHit:0,rest:1.8,last:-1,n:0,tx:620,face:-1,pose:null,flash:0,thr:0});
 b.hr=62;b.vis=1;b.dr=1;const gy=FLOOR-80,sp=hkSp(b);
 if(cs.m==='in'){b.x=640;b.y=Math.min(gy,b.y+560*dt);if(b.y>=gy){cs.m='run';G.shake=Math.max(G.shake||0,.6);burstParts(b.x,FLOOR,'#dc2626',30);banner('🩸 THÁNH HUYẾT KỴ SĨ giáng thế!');G.bannerT=2.2;beep(80,.6,.12,'sawtooth')}return}
 b.y+=(gy-b.y)*Math.min(1,10*dt);
 const hpR=b.hp/b.max;for(const [th,tx] of[[.75,'🩸 Máu cạn dần – Kỵ Sĩ đánh nhanh hơn!'],[.45,'🩸 Kỵ Sĩ nổi cuồng: tốc chiến!'],[.2,'🩸 Huyết cuồng tột độ!']]){if(hpR<=th&&cs.thr<th*-1+1){}}
 for(let i=0;i<3;i++){const th=[.75,.45,.2][i];if(hpR<=th&&cs.thr<=i){cs.thr=i+1;banner('🩸 Máu cạn dần – tốc độ đánh tăng ×'+hkSp(b).toFixed(1));G.bannerT=2;G.shake=Math.max(G.shake||0,.5);beep(100,.4,.1,'sawtooth')}}
 cs.breath=Math.max(0,cs.breath-dt);cs.guard=Math.max(0,cs.guard-dt);cs.flash=Math.max(0,cs.flash-dt);if(cs.pose){cs.pose.t-=dt;if(cs.pose.t<=0)cs.pose=null}
 if(P.hkKb){P.x=clamp(P.x+P.hkKb*dt,WL+pw()/2,WR-pw()/2);P.hkKb*=Math.max(0,1-6*dt);if(Math.abs(P.hkKb)<15)P.hkKb=0}
 /* di chuyển */
 if(!(cs.sw&&cs.sw.st==='dash')){const mv=cs.tx-b.x;if(Math.abs(mv)>4){const st=Math.sign(mv)*Math.min(Math.abs(mv),(cs.zones.length?900:260)*dt);b.x+=st;if(Math.random()<.5)G.parts.push({x:b.x-Math.sign(mv)*26,y:FLOOR-rnd(0,40),vx:rnd(-30,30),vy:rnd(-90,-10),life:.4,c:'#991b1b'})}}
 /* guard kết thúc → xung lực đẩy lùi */
 if(cs.gPrev>0&&cs.guard<=0){cs.ring={r:0,hit:false};G.shake=Math.max(G.shake||0,.5);beep(90,.4,.12,'sawtooth');hkPose(cs,HK_FR.p1,.4)}
 cs.gPrev=cs.guard;
 /* queue */
 if(cs.q.length){cs.q.forEach(x=>x.d-=dt);while(cs.q.length&&cs.q[0].d<=0){const x=cs.q.shift();x.f()}}
 else if(!cs.zones.length&&!cs.sw&&cs.guard<=0&&!cs.ring&&!cs.inv&&G.mode==='playing'){
  cs.rest-=dt;
  if(cs.rest<=0){
   const hp=b.hp/b.max;let k;
   if(cs.n===0)k=0;else if(hp<.45)k=pick([2,2,2,0,1].filter(x=>x!==cs.last).concat([2]));else if(hp<.75)k=cs.last===1?0:1;else k=0;
   hkCombo(b,k);cs.rest=Math.max(1,(3.0-.05*r)/sp)*(b.enr?.85:1);
  }
 }
 /* zones: báo hiệu → chém */
 for(const z of cs.zones){
  if(z.tele>0){z.tele-=dt;if(z.kind==='doc'&&z.tele>.15)z.x=P.x;if(z.kind==='thap'&&z.tele>.3)z.x+=clamp(P.x-z.x,-60*dt,60*dt);
   if(z.tele<=0){z.on=.22;G.shake=Math.max(G.shake||0,.25);beep(z.kind==='dam'?200:300,.1,.07,'sawtooth');if(z.kind==='dam'){cs.sw2={x0:b.x,x1:z.bx+z.dir*340,t:0}}}}
  else if(z.on>0){z.on-=dt;if(!z.hit&&G.mode==='playing'){const px=P.x,py=P.y-ph()/2,rr=Math.min(pw(),ph())*.35;for(const s of hkSegs(z))if(hkSegDist(px,py,s)<z.th/2+rr){if(hkHurt(b,dmgOf(r))){z.hit=true;burstParts(px,py,'#fecaca',8)}break}}}
 }
 cs.zones=cs.zones.filter(z=>z.tele>0||z.on>0);
 /* Thánh Kiếm */
 const sw=cs.sw;
 if(sw){
  if(sw.st==='tele'){sw.t-=dt;if(sw.t<=0){sw.st='fly';beep(500,.1,.06,'triangle')}}
  else if(sw.st==='fly'){const v=sw.far?1500:1300,d=Math.sign(sw.tx-sw.x)||sw.dir;sw.x+=d*v*dt;
   if(!sw.hit&&G.mode==='playing'&&Math.abs(P.x-sw.x)<30&&Math.abs((P.y-ph()/2)-sw.y)<ph()/2+14){if(hkHurt(b,dmgOf(r)))sw.hit=true}
   if((sw.tx-sw.x)*d<=0){sw.x=sw.tx;sw.st='dash';sw.t=.1;cs.face=sw.dir;hkPose(cs,HK_FR.dash,1)}}
  else if(sw.st==='dash'){const d=Math.sign(sw.tx-b.x)||sw.dir;const stop=sw.far?sw.tx:sw.tx-d*60;b.x+=d*(sw.far?1500:1500)*dt;cs.tx=b.x;
   if(!sw.bh&&G.mode==='playing'&&Math.abs(P.x-b.x)<50&&P.y>FLOOR-86){if(hkHurt(b,dmgOf(r)))sw.bh=true}
   if(Math.random()<.8)G.parts.push({x:b.x,y:FLOOR-rnd(0,70),vx:-d*rnd(40,200),vy:rnd(-40,40),life:.35,c:Math.random()<.5?'#dc2626':'#fecaca'});
   if((stop-b.x)*d<=0){cs.tx=b.x;const th=sw.then;cs.sw=null;G.shake=Math.max(G.shake||0,.3);if(th)th()}}
 }
 /* xung lực */
 if(cs.ring){const R=cs.ring;R.r+=900*dt;
  if(!R.hit&&G.mode==='playing'){const d=Math.hypot(P.x-b.x,(P.y-ph()/2)-b.y);if(Math.abs(d-R.r)<36){R.hit=true;if(!(P.dash>0||P.inv>0||P.ghostT>0)){hkHurt(b,dmgOf(r));P.hkKb=Math.sign(P.x-b.x||1)*760;P.vy=Math.min(P.vy||0,-260);P.gnd=false}else popText('✨ Né!',P.x,P.y-ph()-30,'#fde68a')}}
  if(R.r>420)cs.ring=null}
 /* Vô Hình Trảm */
 if(cs.inv){const v=cs.inv;if(v.t>0){v.t-=dt;if(v.t<=0){v.on=.3;G.shake=Math.max(G.shake||0,.4);beep(700,.08,.08,'square');
    if(G.mode==='playing'&&Math.abs(P.x-v.x)<v.R&&Math.abs((P.y-ph()/2)-v.y)<v.R*.75){hkHurt(b,dmgOf(r))}}}
  else{v.on-=dt;if(v.on<=0)cs.inv=null}}
 if(cs.sw2){cs.sw2.t+=dt;if(cs.sw2.t>.25)cs.sw2=null}
 const mv2=Math.abs(cs.tx-b.x)>6;
 b.fr=b.hit>0?HK_FR.hurt:cs.guard>0?(Math.floor(G.t*4)%2?HK_FR.g1:HK_FR.g2):cs.pose?cs.pose.f:(cs.sw&&cs.sw.st==='dash')||mv2&&cs.zones.length?HK_FR.dash:HK_FR.idle[Math.floor(G.t*3*sp)%4];
 if(!cs.sw&&!cs.zones.length&&!cs.inv)cs.face=P.x<b.x?-1:1;
}
function hkBlade(x1,y1,x2,y2,th,al,t){   /* vệt chém huyết sắc: lõi trắng bạc → viền đỏ */
 const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
 ctx.save();ctx.globalAlpha=al;ctx.globalCompositeOperation='lighter';
 for(const [k,c] of[[1,'rgba(185,28,28,.55)'],[.62,'rgba(248,113,113,.7)'],[.28,'rgba(254,242,242,.95)']]){const w=th*.5*k;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo((x1+x2)/2+nx*w,(y1+y2)/2+ny*w);ctx.lineTo(x2,y2);ctx.lineTo((x1+x2)/2-nx*w,(y1+y2)/2-ny*w);ctx.closePath();ctx.fill()}
 ctx.restore();
}
function drawHuyetKy(b){
 const cs=b.hk||{zones:[],breath:0,guard:0},t=G.t,at=b.d.atlas,sp=hkSp(b);
 /* báo hiệu & vệt chém */
 for(const z of cs.zones){const segs=hkSegs(z);
  if(z.tele>0){const k=1-z.tele/z.t0,bl=.45+.45*Math.sin(t*(14+k*30));ctx.save();ctx.globalAlpha=.25+.45*k*bl+.15;
   for(const s of segs){ctx.strokeStyle='rgba(254,202,202,.8)';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(s[0],s[1]);ctx.lineTo(s[2],s[3]);ctx.stroke();ctx.setLineDash([]);
    ctx.globalAlpha=(.08+.22*k)*(.6+.4*bl);ctx.fillStyle='#ef4444';const dx=s[2]-s[0],dy=s[3]-s[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*z.th/2,ny=dx/L*z.th/2;ctx.beginPath();ctx.moveTo(s[0]+nx,s[1]+ny);ctx.lineTo(s[2]+nx,s[3]+ny);ctx.lineTo(s[2]-nx,s[3]-ny);ctx.lineTo(s[0]-nx,s[0]*0+s[1]-ny);ctx.closePath();ctx.fill();ctx.globalAlpha=.25+.45*k*bl+.15}
   ctx.restore()}
  else if(z.on>0){const a=clamp(z.on/.22,0,1);for(const s of segs)hkBlade(s[0],s[1],s[2],s[3],z.th*(1.1-.3*a),a,t)}}
 /* Vô Hình Trảm */
 if(cs.inv){const v=cs.inv;ctx.save();ctx.translate(v.x,v.y);
  if(v.t>0){ctx.globalAlpha=.1+.12*Math.abs(Math.sin(t*20));ctx.strokeStyle='#fecaca';ctx.lineWidth=1.5;ctx.setLineDash([3,9]);ctx.save();ctx.scale(1,.75);ctx.beginPath();ctx.arc(0,0,v.R,0,7);ctx.stroke();ctx.restore();ctx.setLineDash([])}
  else{const a=v.on/.3;ctx.globalAlpha=a;ctx.strokeStyle='#fff';ctx.lineWidth=1.6;for(let i=0;i<18;i++){const an=i*.349+.1,r1=v.R*.2,r2=v.R*(.7+.3*((i*7)%5)/5);ctx.beginPath();ctx.moveTo(Math.cos(an)*r1,Math.sin(an)*r1*.75);ctx.lineTo(Math.cos(an)*r2,Math.sin(an)*r2*.75);ctx.stroke()}
   ctx.globalAlpha=a*.6;ctx.strokeStyle='#ef4444';ctx.lineWidth=4;ctx.save();ctx.scale(1,.75);ctx.beginPath();ctx.arc(0,0,v.R*(1.05-.1*a),0,7);ctx.stroke();ctx.restore()}
  ctx.restore()}
 /* xung lực */
 if(cs.ring){const R=cs.ring,a=clamp(1-R.r/420,0,1);ctx.save();ctx.translate(b.x,b.y);ctx.globalAlpha=a;ctx.lineWidth=14*a+2;ctx.strokeStyle='#fecaca';ctx.shadowColor='#dc2626';ctx.shadowBlur=20;ctx.beginPath();ctx.arc(0,0,R.r,0,7);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#dc2626';ctx.beginPath();ctx.arc(0,0,R.r*.93,0,7);ctx.stroke();ctx.restore()}
 /* Thánh Kiếm bay */
 const sw=cs.sw;if(sw&&(sw.st==='tele'||sw.st==='fly')){ctx.save();
  if(sw.st==='tele'){ctx.globalAlpha=.3+.3*Math.sin(t*24);ctx.strokeStyle='#fecaca';ctx.setLineDash([8,8]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.x,sw.y);ctx.lineTo(sw.tx,sw.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#fecaca';ctx.beginPath();ctx.arc(sw.tx,sw.y,7,0,7);ctx.fill()}
  else{const d=Math.sign(sw.tx-sw.x)||sw.dir;ctx.translate(sw.x,sw.y);ctx.scale(d,1);for(let i=1;i<7;i++){ctx.globalAlpha=.4*(1-i/7);ctx.fillStyle='#dc2626';ctx.fillRect(-i*22-60,-6,40,12)}ctx.globalAlpha=1;ctx.shadowColor='#ef4444';ctx.shadowBlur=14;
   const g=ctx.createLinearGradient(-50,0,60,0);g.addColorStop(0,'#7f1d1d');g.addColorStop(1,'#fef2f2');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-50,-6);ctx.lineTo(48,-6);ctx.lineTo(70,0);ctx.lineTo(48,6);ctx.lineTo(-50,6);ctx.closePath();ctx.fill();ctx.fillStyle='#450a0a';ctx.fillRect(-58,-14,8,28)}
  ctx.restore()}
 /* thân boss */
 ctx.save();ctx.translate(b.x,b.y);
 const lowHp=1-clamp(b.hp/b.max,0,1);
 if(cs.breath>0||lowHp>.25){ctx.save();ctx.globalCompositeOperation='lighter';const R=cs.breath>0?150:110,g=ctx.createRadialGradient(0,-10,15,0,-10,R);g.addColorStop(0,'rgba(220,38,38,'+(cs.breath>0?.5:.15+lowHp*.3)+')');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-10,R,0,7);ctx.fill();
  if(cs.breath>0){ctx.strokeStyle='rgba(254,202,202,.6)';ctx.lineWidth=2;for(let i=0;i<3;i++){const ph=(t*.8+i/3)%1;ctx.globalAlpha=1-ph;ctx.beginPath();ctx.arc(0,10,40+ph*110,0,7);ctx.stroke()}}ctx.restore()}
 ctx.save();ctx.scale(cs.face===1?1:-1,1);
 if(b.hit>0)ctx.filter='brightness(1.8)';
 if(at&&at.complete&&at.naturalWidth){const C=b.d.fw||320,f=b.fr||0;ctx.drawImage(at,(f%6)*C,Math.floor(f/6)*C,C,C,-C/2,80-(C-10),C,C)}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,55,0,7);ctx.fill()}
 ctx.restore();
 /* Thủ Hộ: kết giới huyết ngọc lục giác */
 if(cs.guard>0){const a=Math.min(1,cs.guard*2);ctx.save();ctx.globalAlpha=a*.85;ctx.shadowColor='#dc2626';ctx.shadowBlur=14;ctx.lineWidth=3;ctx.strokeStyle='#fecaca';ctx.fillStyle='rgba(220,38,38,.18)';
  for(let m=0;m<2;m++){ctx.beginPath();for(let i=0;i<6;i++){const an=i*1.047+t*(m?-1.2:1)+m*.5,R=m?96:112;i?ctx.lineTo(Math.cos(an)*R,Math.sin(an)*R-6):ctx.moveTo(Math.cos(an)*R,Math.sin(an)*R-6)}ctx.closePath();m?ctx.stroke():(ctx.fill(),ctx.stroke())}
  ctx.restore()}
 ctx.restore();
 /* chỉ báo tốc độ đánh */
 if(lowHp>.05){ctx.save();ctx.fillStyle='#fecaca';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🩸 Tốc độ ×'+sp.toFixed(1)+(cs.breath>0?'  🌬️ Hô Hấp '+Math.ceil(cs.breath)+'s':''),b.x,b.y-100);ctx.restore()}
 else if(cs.breath>0){ctx.save();ctx.fillStyle='#fecaca';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🌬️ Hô Hấp '+Math.ceil(cs.breath)+'s',b.x,b.y-100);ctx.restore()}
}
/* ============ HIỂM HỌA Ô NHA (boss map Hắc Thiên Vực, ai: "hiemhoa") ============
   Nội tại Nội Thương (đòn trúng thứ 5 ×2) & Tích Sát (đánh hụt → đòn sau mạnh hơn) · Truy Kích · Ẩn Sát · Liên Kích · Đàn Quạ Tấn Công. */
const OH_FR={idle:[0,1,2,1],crouch:3,dash:4,thrust:5,claw:6,swing:7,cross:8,vanish:9,appear:10,rage:[11,12],form:13,hurt:15};
const ohSp=b=>b.hp/b.max<.5?1.25:1;
function ohHit(b,s){const cs=b.oh;let d=s.dmg;if(cs&&cs.hid)d=0;else if(cs&&cs.flock)d*=.5;b.hp-=d}
function ohOv(x0,x1,y0,y1){return P.x+pw()/2>x0&&P.x-pw()/2<x1&&P.y>y0&&P.y-ph()<y1}
function ohConnect(b,noStack){
 const cs=b.oh;if(P.inv>0||G.mode!=='playing'||P.ghostT>0||P.dash>0)return false;
 const base=dmgOf(G.round),x2=cs.hits>=4;let d=base+(noStack?0:Math.min(2,cs.stack));if(x2)d*=2;d=Math.min(d,base*3);
 hurt(d);cs.hits=x2?0:cs.hits+1;if(!noStack)cs.stack=0;cs.fx=.6;
 if(x2){popText('💥 Nội Thương ×2!',P.x,P.y-ph()-44,'#fca5a5');G.shake=Math.max(G.shake||0,.5)}
 return true;
}
function ohMiss(b){const cs=b.oh;cs.stack=Math.min(3,cs.stack+1);popText('🔪 Tích Sát ×'+cs.stack,b.x,b.y-104,'#c4b5fd')}
function ohStart(b,k){const cs=b.oh,sp=ohSp(b);cs.act={k,st:'wind',t:(k==='ambush'?.55:k==='flock'?.7:.45)/sp,i:0,hit:false,done:false};cs.face=P.x<b.x?-1:1;
 if(k==='lien')cs.act.st='appr';if(k==='flock'){cs.act.st='form';burstParts(b.x,b.y,'#1e1b4b',18);beep(140,.4,.08,'sawtooth')}}
const OH_CN=['Truy Kích & Bồi Liên Kích','Ẩn Sát Sau Lưng & Tích Sát Phản Đòn','Bầy Quạ Vây Hãm & Áp Sát Tái Hợp'];
function ohCombo(b,k){
 const cs=b.oh;banner('🐦‍⬛ Combo '+(k+1)+': '+OH_CN[k]);G.bannerT=2;
 cs.plan=k===0?['chase','lien']:k===1?['ambush','chase']:['flock',Math.random()<.5?'chase':'ambush'];cs.last=k;cs.n++;
}
/* tiến lại gần người chơi; trả về true khi đủ gần */
function ohApproach(b,dt,dist,spd){const d=P.x-b.x,cs=b.oh;cs.face=d<0?-1:1;if(Math.abs(d)>dist){b.x=clamp(b.x+Math.sign(d)*Math.min(Math.abs(d)-dist,spd*dt),WL+20,WR-20);if(Math.random()<.5)G.parts.push({x:b.x,y:FLOOR-rnd(0,20),vx:rnd(-40,40),vy:rnd(-60,-10),life:.35,c:'#4c1d95'});return false}return true}
function ohAct(b,dt){
 const cs=b.oh,a=cs.act,sp=ohSp(b),r=G.round;
 if(a.k==='chase'){
  if(a.st==='wind'){a.t-=dt;cs.face=P.x<b.x?-1:1;if(a.t<=0){a.st='dash';a.lx=P.x;a.t=.6;a.dir=Math.sign(a.lx-b.x)||cs.face;cs.face=a.dir;beep(300,.1,.06,'triangle')}}
  else if(a.st==='dash'){const d=Math.sign(a.lx-b.x)||a.dir;b.x=clamp(b.x+d*(980*sp)*dt,WL+20,WR-20);a.t-=dt;G.parts.push({x:b.x,y:FLOOR-rnd(0,60),vx:-d*rnd(80,220),vy:rnd(-30,30),life:.3,c:Math.random()<.5?'#7f1d1d':'#6d28d9'});
   if(Math.abs(a.lx-b.x)<=80||a.t<=0){a.st='thrust';a.t=.3;cs.face=d;a.dir=d;beep(500,.08,.08,'sawtooth')}}
  else if(a.st==='thrust'){const prev=a.t;a.t-=dt;if(a.t>.14&&!a.hit){const x0=a.dir>0?b.x:b.x-190,x1=a.dir>0?b.x+190:b.x;if(ohOv(x0,x1,FLOOR-80,FLOOR-22)&&ohConnect(b))a.hit=true}
   if(prev>.14&&a.t<=.14&&!a.hit){ohMiss(b)}if(a.t<=0){a.st='rec';a.t=.28}}
  else{a.t-=dt;if(a.t<=0)cs.act=null}
 }
 else if(a.k==='ambush'){
  if(a.st==='wind'){a.t-=dt;if(a.t<=0){a.st='warn';a.t=.55/sp;cs.hid=true;a.ax=clamp(P.x+(b.x<P.x?78:-78),WL+30,WR-30);a.back=b.x<P.x?-1:1;burstParts(b.x,b.y,'#1e1b4b',22);beep(200,.2,.06,'sine')}}
  else if(a.st==='warn'){a.t-=dt;if(a.t<=0){a.st='strike';a.t=.32;b.x=a.ax;cs.hid=false;cs.face=a.back;a.hit=false;G.shake=Math.max(G.shake||0,.3);beep(620,.08,.09,'sawtooth');burstParts(b.x,FLOOR-40,'#a21caf',14)}}
  else if(a.st==='strike'){const prev=a.t;a.t-=dt;if(a.t>.16&&!a.hit&&ohOv(b.x-92,b.x+92,FLOOR-110,FLOOR)&&ohConnect(b))a.hit=true;
   if(prev>.16&&a.t<=.16&&!a.hit)ohMiss(b);if(a.t<=0){a.st='rec';a.t=.3}}
  else{a.t-=dt;if(a.t<=0)cs.act=null}
 }
 else if(a.k==='lien'){
  if(a.st==='appr'){if(ohApproach(b,dt,105,980)||(a.t-=dt)<-.7){a.st='wind';a.t=.34/sp;a.dir=cs.face}}
  else if(a.st==='wind'){a.t-=dt;cs.face=a.dir=P.x<b.x?-1:1;if(a.t<=0){a.st='hit';a.t=.2;a.hit=false;beep(400+a.i*100,.08,.08,'sawtooth')}}
  else if(a.st==='hit'){const prev=a.t;a.t-=dt,d=a.dir;let x0,x1,y0,y1;
   if(a.i===0){x0=d>0?b.x:b.x-150;x1=d>0?b.x+150:b.x;y0=FLOOR-80;y1=FLOOR-24}
   else if(a.i===1){x0=d>0?b.x-30:b.x-160;x1=d>0?b.x+160:b.x+30;y0=FLOOR-34;y1=FLOOR}
   else{x0=b.x-140;x1=b.x+140;y0=FLOOR-130;y1=FLOOR}
   if(a.t>.08&&!a.hit&&ohOv(x0,x1,y0,y1)&&ohConnect(b))a.hit=true;
   if(prev>.08&&a.t<=.08&&!a.hit)ohMiss(b);
   if(a.t<=0){a.i++;if(a.i>=3){a.st='rec';a.t=.35}else{a.st='wind';a.t=.28/sp;b.x=clamp(b.x+a.dir*40,WL+20,WR-20)}}}
  else{a.t-=dt;if(a.t<=0)cs.act=null}
 }
 else if(a.k==='flock'){
  if(a.st==='form'){a.t-=dt;if(a.t<=0){a.st='on';a.t=8;cs.hid=true;cs.flock=true;cs.crows=[];for(let i=0;i<7;i++)cs.crows.push({x:b.x,y:b.y,ang:i*.9,st:'orb',t:.6+i*.32,vx:0,vy:0,hit:false,fl:Math.random()*6});banner('🐦‍⬛ ĐÀN QUẠ TẤN CÔNG! Giảm 50% sát thương nhận vào (8s)');G.bannerT=2.2}}
  else if(a.st==='on'){a.t-=dt;cs.fl=a.t;
   /* thân tụ quạ trôi về phía người chơi */
   const dx=P.x-b.x;b.x=clamp(b.x+Math.sign(dx)*Math.min(Math.abs(dx),130*dt),WL+40,WR-40);b.y+=((FLOOR-150+Math.sin(G.t*3)*14)-b.y)*Math.min(1,3*dt);
   for(const c of cs.crows){
    if(c.st==='orb'){c.ang+=dt*2.4;const tx=b.x+Math.cos(c.ang)*70,ty=b.y+Math.sin(c.ang*1.3)*34;c.x+=(tx-c.x)*Math.min(1,8*dt);c.y+=(ty-c.y)*Math.min(1,8*dt);c.t-=dt;
     if(c.t<=0&&a.t>.9){c.st='warn';c.t=.42/sp;c.tx=P.x;c.ty=P.y-ph()/2}}
    else if(c.st==='warn'){c.t-=dt;c.x+=rnd(-1,1);if(c.t<=0){const d=Math.hypot(c.tx-c.x,c.ty-c.y)||1,v=560*sp;c.vx=(c.tx-c.x)/d*v;c.vy=(c.ty-c.y)/d*v;c.st='dive';c.t=.9;c.hit=false;c.tx2=c.tx+(c.tx-c.x)*.6;c.ty2=c.ty+(c.ty-c.y)*.6}}
    else if(c.st==='dive'){c.x+=c.vx*dt;c.y+=c.vy*dt;c.t-=dt;
     if(!c.hit&&G.mode==='playing'&&Math.abs(P.x-c.x)<pw()/2+14&&Math.abs((P.y-ph()/2)-c.y)<ph()/2+12){if(ohConnect(b,true))c.hit=true}
     if(c.t<=0||c.y>FLOOR-6||c.y<0||c.x<WL-40||c.x>WR+40){c.st='back';c.t=.7}}
    else if(c.st==='back'){c.t-=dt;c.ang+=dt*2.4;const tx=b.x+Math.cos(c.ang)*70,ty=b.y+Math.sin(c.ang*1.3)*34;c.x+=(tx-c.x)*Math.min(1,6*dt);c.y+=(ty-c.y)*Math.min(1,6*dt);if(c.t<=0){c.st='orb';c.t=rnd(.7,1.5)/sp}}
   }
   if(a.t<=0){a.st='reform';a.t=.6;for(const c of cs.crows){c.st='back';c.t=.6}}}
  else if(a.st==='reform'){a.t-=dt;for(const c of cs.crows){c.x+=(b.x-c.x)*Math.min(1,10*dt);c.y+=(b.y-c.y)*Math.min(1,10*dt)}
   if(a.t<=0){cs.hid=false;cs.flock=false;cs.crows=[];cs.fl=0;burstParts(b.x,b.y,'#1e1b4b',24);beep(220,.3,.08,'sawtooth');cs.act=null}}
 }
}
function hiemhoaAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.oh||(b.oh={m:'in',act:null,plan:[],hits:0,stack:0,rest:1.6,hid:false,flock:false,crows:[],fl:0,face:-1,last:-1,n:0,fx:0,rage:false});
 b.hr=cs.flock?74:56;b.vis=1;b.dr=1;const gy=FLOOR-82,sp=ohSp(b);
 if(cs.m==='in'){b.x=640;b.y=Math.min(gy,b.y+540*dt);if(b.y>=gy){cs.m='run';G.shake=Math.max(G.shake||0,.5);burstParts(b.x,FLOOR,'#4c1d95',26);banner('🐦‍⬛ HIỂM HỌA Ô NHA xuất hiện!');G.bannerT=2.2;beep(90,.5,.1,'sawtooth')}return}
 if(!cs.flock)b.y+=(gy-b.y)*Math.min(1,10*dt);cs.fx=Math.max(0,cs.fx-dt);
 if(!cs.rage&&b.hp/b.max<.5){cs.rage=true;banner('🔥 PHA BẠO LIỆT! Ô Nha lộ đầu quạ, đánh nhanh hơn');G.bannerT=2.4;G.shake=Math.max(G.shake||0,.7);beep(80,.6,.12,'sawtooth');burstParts(b.x,b.y,'#dc2626',34)}
 if(cs.act)ohAct(b,dt);
 else if(G.mode==='playing'){
  if(cs.plan.length){const k=cs.plan.shift();ohStart(b,k)}
  else{const far=ohApproach(b,dt,150,150*sp);   /* bám sát tới tầm cận chiến */
   cs.rest-=dt;if(cs.rest<=0){const hp=b.hp/b.max;let k;
    if(cs.n===0)k=0;else if(hp>.7)k=cs.last===0?1:0;else k=pick([0,1,2,2].filter(x=>x!==cs.last).concat(hp<.5?[2]:[]));
    ohCombo(b,k);cs.rest=Math.max(.8,(2.6-.05*r)/sp)*(b.enr?.85:1)}}
 }
 const act=cs.act;
 b.fr=b.hit>0?OH_FR.hurt:!act?(cs.rage?OH_FR.rage[Math.floor(G.t*3)%2]:OH_FR.idle[Math.floor(G.t*3)%4])
  :act.k==='chase'?(act.st==='wind'?OH_FR.crouch:act.st==='dash'?OH_FR.dash:OH_FR.thrust)
  :act.k==='ambush'?(act.st==='strike'?(act.t>.16?OH_FR.cross:OH_FR.appear):OH_FR.vanish)
  :act.k==='lien'?(act.st==='hit'?[OH_FR.claw,OH_FR.swing,OH_FR.cross][act.i]:act.st==='wind'?OH_FR.crouch:cs.rage?OH_FR.rage[0]:OH_FR.idle[0])
  :OH_FR.form;
}
function ohCrow(c,t,al){
 ctx.save();ctx.translate(c.x,c.y);const d=Math.sign(c.vx)||1,fl=Math.sin(t*22+c.fl)*.8;ctx.scale(d,1);ctx.globalAlpha=al;
 ctx.fillStyle='#0f0a1e';ctx.shadowColor=c.st==='warn'||c.st==='dive'?'#ef4444':'#6d28d9';ctx.shadowBlur=8;
 ctx.beginPath();ctx.ellipse(0,0,12,6,0,0,7);ctx.fill();
 ctx.beginPath();ctx.moveTo(-4,-1);ctx.lineTo(-18,-12*fl-4);ctx.lineTo(-8,3);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(2,-1);ctx.lineTo(-8,-14*fl-6);ctx.lineTo(8,2);ctx.closePath();ctx.fill();
 ctx.fillStyle='#4c1d95';ctx.beginPath();ctx.arc(-2,-1,4,0,7);ctx.fill();ctx.fillStyle='#0f0a1e';ctx.beginPath();ctx.arc(11,-2,4.5,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(14,-3);ctx.lineTo(23,0);ctx.lineTo(14,1);ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='#ef4444';ctx.fillRect(11,-4,2,2);ctx.restore();
}
function drawHiemHoa(b){
 const cs=b.oh||{},t=G.t,at=b.d.atlas,a=cs.act;
 /* báo hiệu & hiệu ứng đòn */
 if(a){
  if(a.k==='chase'&&a.st==='wind'){ctx.save();ctx.globalAlpha=.3+.3*Math.sin(t*30);ctx.strokeStyle='#fca5a5';ctx.setLineDash([8,8]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.x,FLOOR-50);ctx.lineTo(clamp(P.x,WL,WR),FLOOR-50);ctx.stroke();ctx.setLineDash([]);ctx.restore()}
  if(a.k==='chase'&&a.st==='thrust'&&a.t>.1){const d=a.dir;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(b.x,0,b.x+d*190,0);g.addColorStop(0,'rgba(220,38,38,.9)');g.addColorStop(1,'rgba(109,40,217,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(b.x,FLOOR-50);ctx.lineTo(b.x+d*190,FLOOR-52);ctx.lineTo(b.x+d*190,FLOOR-48);ctx.lineTo(b.x,FLOOR-34);ctx.moveTo(b.x,FLOOR-50);ctx.lineTo(b.x+d*190,FLOOR-52);ctx.lineTo(b.x,FLOOR-70);ctx.fill();ctx.restore()}
  if(a.k==='ambush'&&(a.st==='warn')){const k=1-a.t/(.55/ohSp(b)),bl=.5+.5*Math.sin(t*(14+k*24));ctx.save();ctx.translate(a.ax,FLOOR);ctx.globalAlpha=.35+.5*k*bl;const g=ctx.createRadialGradient(0,0,2,0,0,84);g.addColorStop(0,'rgba(15,10,30,.95)');g.addColorStop(.7,'rgba(109,40,217,.5)');g.addColorStop(1,'rgba(76,29,149,0)');ctx.fillStyle=g;ctx.save();ctx.scale(1,.3);ctx.beginPath();ctx.arc(0,0,84,0,7);ctx.fill();ctx.restore();
   ctx.fillStyle='#ef4444';ctx.shadowColor='#ef4444';ctx.shadowBlur=8;ctx.globalAlpha=.4+.6*k;ctx.fillRect(-9,-62,4,4);ctx.fillRect(5,-62,4,4);ctx.restore()}
  if(a.k==='ambush'&&a.st==='strike'&&a.t>.16){const k=1-(a.t-.16)/.16;ctx.save();ctx.translate(b.x,FLOOR-48);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k*.7;ctx.strokeStyle='#f87171';ctx.lineWidth=6*(1-k)+2;ctx.beginPath();ctx.arc(0,0,40+k*52,0,7);ctx.stroke();ctx.strokeStyle='#a855f7';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,30+k*40,0,7);ctx.stroke();ctx.restore()}
  if(a.k==='lien'&&a.st==='wind'){ctx.save();ctx.globalAlpha=.3+.3*Math.sin(t*34);ctx.strokeStyle='#fecaca';ctx.lineWidth=2;ctx.setLineDash([6,6]);const d=a.dir||cs.face,i=a.i;ctx.beginPath();
   if(i===0)ctx.rect(d>0?b.x:b.x-150,FLOOR-80,150,56);else if(i===1)ctx.rect(d>0?b.x-30:b.x-160,FLOOR-34,190,34);else ctx.rect(b.x-140,FLOOR-130,280,130);ctx.stroke();ctx.restore()}
  if(a.k==='lien'&&a.st==='hit'&&a.t>.08){const d=a.dir,k=1-(a.t-.08)/.12;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k*.6;
   const arc=(cx,cy,R,a0,a1,w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(cx,cy,R,a0,a1,d<0);ctx.stroke()};
   if(a.i===0){arc(b.x,FLOOR-52,110,-.5,.5,12,'rgba(220,38,38,.9)');arc(b.x,FLOOR-52,110,-.4,.4,4,'rgba(254,226,226,.95)')}
   else if(a.i===1){arc(b.x,FLOOR-12,120,-1.3,-.1,12,'rgba(139,92,246,.9)');arc(b.x,FLOOR-12,120,-1.2,-.2,4,'rgba(237,233,254,.95)')}
   else{ctx.strokeStyle='rgba(220,38,38,.95)';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(b.x-120,FLOOR-120);ctx.lineTo(b.x+120,FLOOR-8);ctx.moveTo(b.x+120,FLOOR-120);ctx.lineTo(b.x-120,FLOOR-8);ctx.stroke();ctx.strokeStyle='rgba(254,226,226,.95)';ctx.lineWidth=4;ctx.stroke()}
   ctx.restore()}
 }
 /* thân boss */
 if(!cs.hid){ctx.save();ctx.translate(b.x,b.y);
  if(cs.rage){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,0,10,0,0,120);g.addColorStop(0,'rgba(220,38,38,.35)');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,120,0,7);ctx.fill();ctx.restore()}
  ctx.save();ctx.scale(cs.face===1?1:-1,1);if(b.hit>0)ctx.filter='brightness(1.8)';
  if(at&&at.complete&&at.naturalWidth){const C=b.d.fw||320,f=b.fr||0;ctx.drawImage(at,(f%6)*C,Math.floor(f/6)*C,C,C,-C/2,82-(C-10),C,C)}
  else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,55,0,7);ctx.fill()}
  ctx.restore();ctx.restore()}
 /* bầy quạ */
 if(cs.flock||(cs.crows&&cs.crows.length)){ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#0f0a1e';ctx.beginPath();ctx.arc(b.x,b.y,54,0,7);ctx.fill();ctx.restore();for(const c of cs.crows)ohCrow(c,t,1);
  ctx.save();ctx.fillStyle='#ddd6fe';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🐦‍⬛ Bầy quạ −50% sát thương nhận '+Math.max(0,Math.ceil(cs.fl||0))+'s',b.x,b.y-72);ctx.restore()}
 /* nội tại: 5 chấm Nội Thương + Tích Sát */
 {const y=(cs.hid?FLOOR-170:b.y-112);ctx.save();for(let i=0;i<5;i++){const on=i<cs.hits,last=i===4&&cs.hits>=4;ctx.fillStyle=last?'#fde047':on?'#ef4444':'rgba(255,255,255,.2)';ctx.shadowColor=last?'#fde047':'#ef4444';ctx.shadowBlur=on?8:0;ctx.beginPath();ctx.arc(b.x-24+i*12,y,4,0,7);ctx.fill()}
  for(let i=0;i<cs.stack;i++){ctx.fillStyle='#a78bfa';ctx.shadowColor='#7c3aed';ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(b.x+40+i*11,y+5);ctx.lineTo(b.x+45+i*11,y-5);ctx.lineTo(b.x+50+i*11,y+5);ctx.closePath();ctx.fill()}ctx.restore()}
}
/* ============ HIỂM HỌA Ô NHA (boss map Hắc Thiên Vực, ai: "onha") ============
   Nội Thương (đòn thứ 5 ×2) · Tích Sát (đánh hụt → đòn sau mạnh hơn) · Truy Kích · Ẩn Sát · Liên Kích · Đàn Quạ Tấn Công · 3 combo. Tự quản đòn (cs.st / cs.truy / cs.amb / cs.sw). */
const ON_FR={idle:[0,1,2,1],crouch:3,dash:4,thrust:5,swipe:6,up:7,cross:8,vanish:9,appear:10,fire:11,rage:12,crowf:13,hurt:15,kneel:16};
const onSp=b=>b.hp/b.max<.35?1.25:1;
function onHit(b,s){const cs=b.on;if(!cs||cs.hidden)return;b.hp-=s.dmg*(cs.sw&&cs.sw.on?.5:1);if(cs.sw&&cs.sw.on)burstParts(s.x,s.y,'#1a1033',3)}
function onHurt(b,strike){
 const cs=b.on;if(P.inv>0||G.mode!=='playing'||P.ghostT>0||P.dash>0)return false;
 const x2=(cs.hits+1)%5===0;let d=dmgOf(G.round)*(x2?2:1)+(strike?cs.miss:0);
 hurt(d);cs.hits++;if(strike)cs.miss=0;
 if(x2)popText('💢 Nội Thương ×2!',P.x,P.y-ph()-46,'#f87171');
 return true;
}
function onMiss(b){const cs=b.on;cs.miss=Math.min(3,cs.miss+1);popText('🩸 Tích Sát +'+cs.miss,b.x,b.y-118,'#c084fc')}
/* một cú vuốt cận chiến: kind = swipe | up | cross | thrust | amb */
function onStrike(b,kind,o){
 o=o||{};const cs=b.on,sp=onSp(b),dir=o.dir||(P.x<b.x?-1:1);
 const reach={swipe:125,up:108,cross:150,thrust:165,amb:130}[kind],tele=Math.max(.2,(o.tele||.36)/sp);
 cs.st.push({kind,dir,reach,tele,t0:tele,on:0,hit:false,x:b.x,noMiss:o.noMiss,done:o.done});
 cs.face=dir;cs.pose={f:kind==='swipe'?ON_FR.swipe:kind==='up'?ON_FR.up:kind==='cross'?ON_FR.cross:ON_FR.thrust,t:tele+.25};
 if(!o.noStep){cs.fast=true;cs.tx=clamp(P.x-dir*(reach*.62),WL+30,WR-30)}
}
function onTruy(b,o){o=o||{};const cs=b.on,sp=onSp(b),dir=P.x<b.x?-1:1;cs.truy={st:'tele',t:Math.max(.42,.58/sp),dir,tx:clamp(P.x,WL+30,WR-30),hit:false,done:o.done};cs.face=dir;cs.pose={f:ON_FR.crouch,t:.9}}
function onAmb(b,o){o=o||{};const cs=b.on;cs.amb={st:'vanish',t:.45,done:o.done,sx:Math.sign(b.x-P.x)||1,tx:b.x};burstParts(b.x,b.y,'#1a1033',26);beep(380,.2,.05,'triangle')}
function onSwarm(b,o){const cs=b.on,sp=onSp(b),cr=[];for(let i=0;i<7;i++)cr.push({a:i*.9,r:68+(i%3)*14,x:b.x,y:b.y,st:'orbit',t:0,fl:Math.random()*6});
 cs.sw={st:'form',t:.55,on:false,left:8,cr,cd:1,done:o&&o.done};cs.pose={f:ON_FR.crowf,t:.6};banner('🐦‍⬛ ĐÀN QUẠ TẤN CÔNG! 8 giây · giảm 50% sát thương nhận vào');G.bannerT=2.2;beep(140,.4,.08,'sawtooth');burstParts(b.x,b.y,'#1a1033',30)}
const ON_CN=['Truy Kích & Bồi Liên Kích','Ẩn Sát Sau Lưng & Tích Sát Phản Đòn','Bầy Quạ Vây Hãm & Áp Sát Tái Hợp'];
function onCombo(b,k){
 const cs=b.on;banner('⚔️ Combo '+(k+1)+': '+ON_CN[k]);G.bannerT=2;cs.last=k;cs.n++;cs.busy=true;
 const lien=(then)=>{onStrike(b,'swipe',{done:()=>onStrike(b,'up',{tele:.34,done:()=>onStrike(b,'cross',{tele:.38,done:then})})})};
 if(k===0)onTruy(b,{done:()=>lien(()=>{cs.busy=false})});
 else if(k===1)onAmb(b,{done:()=>setTimeout(()=>{if(G.boss===b&&!b.dead)onAmb(b,{done:()=>setTimeout(()=>{if(G.boss===b&&!b.dead)onTruy(b,{done:()=>{cs.busy=false}})},350)})},350)});
 else{cs.swCD=18;onSwarm(b,{done:()=>{if(Math.random()<.5)onTruy(b,{done:()=>{cs.busy=false}});else onAmb(b,{done:()=>{cs.busy=false}})}})}
}
function onhaAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.on||(b.on={m:'in',st:[],truy:null,amb:null,sw:null,hits:0,miss:0,rest:1.6,last:-1,n:0,busy:false,tx:620,face:-1,pose:null,hidden:false,fast:false,swCD:0,alpha:1,fx:[]});
 b.hr=cs.hidden?0:62;b.vis=1;b.dr=1;const gy=FLOOR-78,sp=onSp(b);
 if(cs.m==='in'){b.x=640;b.y=Math.min(gy,b.y+560*dt);if(b.y>=gy){cs.m='run';G.shake=Math.max(G.shake||0,.5);burstParts(b.x,FLOOR,'#1a1033',30);banner('🐦‍⬛ HIỂM HỌA Ô NHA xuất hiện!');G.bannerT=2.2;beep(90,.5,.1,'sawtooth')}return}
 b.y+=(gy-b.y)*Math.min(1,10*dt);
 cs.swCD=Math.max(0,cs.swCD-dt);if(cs.pose){cs.pose.t-=dt;if(cs.pose.t<=0)cs.pose=null}
 if(!cs.enr&&b.hp/b.max<.35){cs.enr=true;banner('🔥 Pha bạo liệt! Ô Nha điên cuồng hơn');G.bannerT=2.4;cs.pose={f:ON_FR.fire,t:1.2};G.shake=Math.max(G.shake||0,.7);beep(80,.6,.12,'sawtooth');burstParts(b.x,b.y,'#dc2626',36)}
 /* di chuyển: bám sát người chơi */
 const idle=!cs.st.length&&!cs.truy&&!cs.amb&&!cs.sw;
 if(!cs.hidden&&!(cs.truy&&cs.truy.st==='dash')&&!(cs.sw&&cs.sw.on)){
  if(idle&&!cs.busy)cs.tx=clamp(P.x-(P.x<b.x?-1:1)*150,WL+30,WR-30);
  const mv=cs.tx-b.x;if(Math.abs(mv)>4){const v=cs.fast?1100:230*sp;b.x+=Math.sign(mv)*Math.min(Math.abs(mv),v*dt);if(Math.random()<.4)G.parts.push({x:b.x,y:FLOOR-rnd(0,30),vx:rnd(-20,20),vy:rnd(-60,-5),life:.5,c:'#1a1033'})}else cs.fast=false}
 /* chọn combo */
 if(idle&&!cs.busy&&G.mode==='playing'){cs.rest-=dt;if(cs.rest<=0){
   const hp=b.hp/b.max;let k;
   if(cs.n===0)k=0;else if(hp>.7)k=cs.last===0?1:0;else{const o=[0,1];if(cs.swCD<=0)o.push(2,2);k=pick(o.filter(x=>x!==cs.last).concat(o.includes(2)&&cs.last!==2?[2]:[]))}
   onCombo(b,k);cs.rest=Math.max(1.1,(2.6-.05*r)/sp);}}
 /* Truy Kích */
 const T=cs.truy;
 if(T){T.t-=dt;
  if(T.st==='tele'){if(T.t<=0){T.st='dash';cs.pose={f:ON_FR.dash,t:2};T.sx=b.x;T.t=.9;beep(280,.12,.06,'sawtooth')}}
  else if(T.st==='dash'){const d=Math.sign(T.tx-b.x)||T.dir,stop=T.tx-d*100;b.x+=d*1150*sp*dt;cs.face=d;
   if(Math.random()<.8)G.parts.push({x:b.x,y:FLOOR-rnd(0,70),vx:-d*rnd(40,200),vy:rnd(-40,40),life:.35,c:Math.random()<.5?'#7f1d1d':'#1a1033'});
   if(!T.hit&&G.mode==='playing'&&Math.abs(P.x-b.x)<42&&P.y>FLOOR-80){if(onHurt(b,true))T.hit=true}
   if((stop-b.x)*d<=0||T.t<=0){T.st='stab';cs.tx=b.x;cs.pose=null;
    onStrike(b,'thrust',{tele:.14,noStep:true,noMiss:true,dir:d,done:()=>{}});cs.truyStab=true;T.t=.5}}
  else if(T.st==='stab'){const s=cs.st[0];if(s&&s.hit)T.hit=true;if(T.t<=0&&!cs.st.length){if(!T.hit)onMiss(b);const dn=T.done;cs.truy=null;cs.truyStab=false;if(dn)dn()}}
 }
 /* Ẩn Sát */
 const A=cs.amb;
 if(A){A.t-=dt;
  if(A.st==='vanish'){cs.alpha=Math.max(0,A.t/.45);cs.pose={f:ON_FR.vanish,t:.5};if(A.t<=0){A.st='hidden';A.t=1.0;cs.hidden=true;cs.alpha=0;A.tx=clamp(P.x-A.sx*85,WL+30,WR-30)}}
  else if(A.st==='hidden'){if(A.t>.3)A.tx=clamp(P.x-A.sx*85,WL+30,WR-30);
   if(A.t<=0){A.st='strike';b.x=A.tx;cs.tx=b.x;cs.hidden=false;cs.alpha=1;A.t=.6;const dir=P.x<b.x?-1:1;cs.face=dir;burstParts(b.x,b.y,'#7f1d1d',22);G.shake=Math.max(G.shake||0,.3);beep(520,.1,.08,'square');
    onStrike(b,'amb',{tele:.2,noStep:true,noMiss:false,dir})}}
  else if(A.st==='strike'){cs.pose=cs.pose||null;if(A.t<=0&&!cs.st.length){const dn=A.done;cs.amb=null;if(dn)dn()}}
 }
 /* Đàn Quạ */
 const S=cs.sw;
 if(S){
  if(S.st==='form'){S.t-=dt;cs.alpha=Math.max(0,S.t/.55);if(S.t<=0){S.st='on';S.on=true;cs.hidden=true;cs.alpha=0}}
  else if(S.st==='on'){S.left-=dt;b.x+=clamp(P.x-b.x,-70*dt,70*dt);cs.tx=b.x;S.cd-=dt;
   const diving=S.cr.filter(c=>c.st!=='orbit'&&c.st!=='ret').length;
   if(S.cd<=0&&diving<3&&S.left>.8){const o=S.cr.filter(c=>c.st==='orbit');if(o.length){const c=pick(o);c.st='tele';c.t=Math.max(.4,.5/sp);S.cd=Math.max(.45,.75/sp)}else S.cd=.2}
   if(S.left<=0){S.st='gather';S.t=.6;S.on=false;for(const c of S.cr)c.st='ret'}}
  else if(S.st==='gather'){S.t-=dt;if(S.t<=0){cs.hidden=false;cs.alpha=1;cs.pose={f:ON_FR.appear,t:.4};burstParts(b.x,b.y,'#7f1d1d',24);const dn=S.done;cs.sw=null;if(dn)dn()}}
  for(const c of S.cr){c.fl+=dt*14;const cx=b.x,cy=FLOOR-105;
   if(c.st==='orbit'||c.st==='ret'){c.a+=dt*(1.6+(S.st==='gather'?3:0));const gx=cx+Math.cos(c.a)*c.r*(S.st==='gather'?.3:1),gy2=cy+Math.sin(c.a)*c.r*.55*(S.st==='gather'?.3:1);const k=S.st==='form'?1:Math.min(1,(c.st==='ret'?7:12)*dt);c.x+=(gx-c.x)*k;c.y+=(gy2-c.y)*k;if(c.st==='ret'&&Math.hypot(c.x-gx,c.y-gy2)<14)c.st='orbit'}
   else if(c.st==='tele'){c.t-=dt;c.y-=30*dt;c.tx=P.x;c.ty=P.y-ph()/2;if(c.t<=0){c.st='dive';const a=Math.atan2(c.ty-c.y,c.tx-c.x);c.vx=Math.cos(a)*(620+r*8);c.vy=Math.sin(a)*(620+r*8);c.life=1.1;c.hit=false;beep(600,.08,.05,'triangle')}}
   else if(c.st==='dive'){c.x+=c.vx*dt;c.y+=c.vy*dt;c.life-=dt;
    if(!c.hit&&G.mode==='playing'&&Math.abs(P.x-c.x)<pw()/2+10&&Math.abs((P.y-ph()/2)-c.y)<ph()/2+10){if(onHurt(b,false)){c.hit=true;burstParts(c.x,c.y,'#1a1033',10)}}
    if(c.life<=0||c.y>FLOOR||c.x<WL-60||c.x>WR+60){c.st='ret'}}}
 }
 /* các cú vuốt */
 for(const s of cs.st){
  if(s.tele>0){s.tele-=dt;if(s.tele<=0){s.on=.16;s.x=b.x;G.shake=Math.max(G.shake||0,.2);beep(s.kind==='thrust'?260:340,.08,.06,'sawtooth');cs.pose={f:s.kind==='swipe'?ON_FR.swipe:s.kind==='up'?ON_FR.up:s.kind==='cross'?ON_FR.cross:ON_FR.thrust,t:.3}}}
  if(s.on>0){s.on-=dt;
   if(!s.hit&&G.mode==='playing'){const dx=(P.x-s.x)*s.dir,ok=dx>-18&&dx<s.reach+pw()/2&&P.y>(s.kind==='swipe'?FLOOR-58:FLOOR-140);if(ok&&onHurt(b,true))s.hit=true}
   if(s.on<=0){s.fin=true;if(!s.hit&&!s.noMiss)onMiss(b);if(s.done)setTimeout(()=>{if(G.boss===b&&!b.dead)s.done()},s.kind==='cross'?0:60)}}}
 cs.st=cs.st.filter(s=>!s.fin&&(s.tele>0||s.on>0));
 b.fr=b.hit>0?ON_FR.hurt:cs.pose?cs.pose.f:cs.enr&&Math.floor(G.t*3)%2?ON_FR.rage:ON_FR.idle[Math.floor(G.t*4)%4];
 if(!cs.st.length&&!cs.truy&&!cs.amb&&!cs.sw)cs.face=P.x<b.x?-1:1;
}
function onCrow(c,t,red){
 ctx.save();ctx.translate(c.x,c.y);const dir=c.st==='dive'?(c.vx<0?-1:1):(Math.cos(c.a+1.57)<0?-1:1);ctx.scale(dir,1);
 const w=Math.sin(c.fl)*.9;ctx.shadowColor=red?'#ef4444':'#7c3aed';ctx.shadowBlur=red?10:5;ctx.fillStyle='#120a22';
 ctx.beginPath();ctx.ellipse(0,0,10,5,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(10,-2,4,0,7);ctx.fill();
 ctx.fillStyle='#374151';ctx.beginPath();ctx.moveTo(13,-3);ctx.lineTo(20,-1);ctx.lineTo(13,0);ctx.fill();
 ctx.fillStyle='#120a22';for(const sg of[-1,1]){ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(-12,sg*-14*w-4);ctx.lineTo(6,-1);ctx.closePath();ctx.fill()}
 ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(-20,2);ctx.lineTo(-9,3);ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle=red?'#fecaca':'#ef4444';ctx.beginPath();ctx.arc(11,-3,1.5,0,7);ctx.fill();
 ctx.restore();
}
function drawOnha(b){
 const cs=b.on||{st:[],hits:0,miss:0,alpha:1},t=G.t,at=b.d.atlas,sp=onSp(b);
 /* báo hiệu Truy Kích */
 const T=cs.truy;
 if(T&&T.st==='tele'){const k=1-T.t/.58,bl=.5+.5*Math.sin(t*(14+k*24));ctx.save();ctx.globalAlpha=.3+.45*bl;ctx.strokeStyle='#f87171';ctx.lineWidth=3;ctx.setLineDash([12,8]);ctx.beginPath();ctx.moveTo(b.x,FLOOR-6);ctx.lineTo(T.tx,FLOOR-6);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(220,38,38,.25)';ctx.beginPath();ctx.arc(T.tx,FLOOR-6,14+10*bl,0,7);ctx.fill();ctx.restore()}
 /* dấu hiệu Ẩn Sát: vòng lông vũ tại điểm sẽ hiện ra */
 const A=cs.amb;
 if(A&&A.st==='hidden'){const k=1-A.t/1.0;ctx.save();ctx.translate(A.tx,FLOOR);ctx.globalAlpha=.35+.5*k;ctx.save();ctx.scale(1,.28);const g=ctx.createRadialGradient(0,0,4,0,0,70);g.addColorStop(0,'rgba(220,38,38,.8)');g.addColorStop(.6,'rgba(76,29,149,.5)');g.addColorStop(1,'rgba(26,16,51,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,70,0,7);ctx.fill();ctx.restore();
  ctx.fillStyle='#fecaca';ctx.font='bold 22px Segoe UI,Arial';ctx.textAlign='center';ctx.globalAlpha=.6+.4*Math.sin(t*30);ctx.fillText('!',0,-64-12*k);ctx.globalAlpha=.8;ctx.fillStyle='#1a1033';for(let i=0;i<6;i++){const ph=(t*1.4+i/6)%1;ctx.fillRect(Math.sin(i*5+t*3)*30,-ph*80,3,6)}ctx.restore()}
 /* thân boss (ẩn khi Ẩn Sát / Đàn Quạ) */
 if(!cs.hidden&&cs.alpha>0){ctx.save();ctx.globalAlpha=cs.alpha;ctx.translate(b.x,b.y);
  if(cs.enr){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,-10,15,0,-10,110);g.addColorStop(0,'rgba(220,38,38,.3)');g.addColorStop(1,'rgba(127,29,29,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-10,110,0,7);ctx.fill();ctx.restore()}
  ctx.scale(cs.face===1?1:-1,1);if(b.hit>0)ctx.filter='brightness(1.8)';
  if(at&&at.complete&&at.naturalWidth){const C=b.d.fw||320,f=b.fr||0;ctx.drawImage(at,(f%6)*C,Math.floor(f/6)*C,C,C,-C/2,78-(C-10),C,C)}
  else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,55,0,7);ctx.fill()}
  ctx.restore()}
 /* vuốt */
 for(const s of cs.st){const bx=s.tele>0?b.x:s.x,y0=FLOOR-62;
  if(s.tele>0){const k=1-s.tele/s.t0,bl=.5+.5*Math.sin(t*30);ctx.save();ctx.globalAlpha=.12+.3*k*bl+.1;ctx.fillStyle='#dc2626';const h=s.kind==='swipe'?36:s.kind==='up'?100:s.kind==='thrust'?34:120;const y1=s.kind==='swipe'?FLOOR-36:s.kind==='up'?FLOOR-110:s.kind==='thrust'?FLOOR-66:FLOOR-130;
   ctx.fillRect(Math.min(bx,bx+s.dir*s.reach),y1,s.reach,h);ctx.restore()}
  else if(s.on>0){const a=clamp(s.on/.16,0,1);ctx.save();ctx.translate(bx,y0);ctx.scale(s.dir,1);ctx.globalAlpha=a;ctx.globalCompositeOperation='lighter';
   const R=s.reach;
   if(s.kind==='thrust'){const g=ctx.createLinearGradient(0,0,R+30,0);g.addColorStop(0,'rgba(127,29,29,.2)');g.addColorStop(1,'rgba(254,202,202,.95)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(R+30,0);ctx.lineTo(0,9);ctx.fill()}
   else{const n=s.kind==='cross'?2:3;for(let i=0;i<n;i++){const off=(i-(n-1)/2)*16,ang=s.kind==='up'?-.9:s.kind==='cross'?(i?.8:-.8):.1;ctx.save();ctx.translate(20,off*(s.kind==='cross'?0:1)+(s.kind==='up'?-30:0));ctx.rotate(ang);const g=ctx.createLinearGradient(0,0,R,0);g.addColorStop(0,'rgba(76,29,149,.3)');g.addColorStop(.5,'rgba(220,38,38,.85)');g.addColorStop(1,'rgba(254,226,226,.95)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(R*.5,-16,R,-2);ctx.quadraticCurveTo(R*.5,-3,0,4);ctx.fill();ctx.restore()}}
   ctx.restore()}}
 /* đàn quạ */
 const S=cs.sw;if(S){for(const c of S.cr){if(c.st==='tele'){ctx.save();ctx.globalAlpha=.35+.35*Math.sin(t*30);ctx.strokeStyle='#ef4444';ctx.lineWidth=1.5;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(c.tx,c.ty);ctx.stroke();ctx.restore()}
   if(c.st==='dive'){ctx.save();ctx.globalAlpha=.4;ctx.strokeStyle='#4c1d95';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(c.x-c.vx*.06,c.y-c.vy*.06);ctx.stroke();ctx.restore()}
   if(S.st!=='form'||S.t<.3)onCrow(c,t,c.st==='tele'||c.st==='dive')}
  if(S.on){ctx.save();ctx.fillStyle='#e5e7eb';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🐦‍⬛ Giảm 50% sát thương · '+Math.ceil(S.left)+'s',b.x,b.y-118);ctx.restore()}}
 /* chỉ báo Nội Thương (5 dấu vuốt) & Tích Sát */
 {const n=cs.hits%5,nx=n===4;ctx.save();ctx.translate(b.x,b.y-102);for(let i=0;i<5;i++){const x=(i-2)*14;ctx.fillStyle=i<n?(nx?'#ef4444':'#a78bfa'):'rgba(255,255,255,.18)';ctx.shadowColor=nx&&i<n?'#ef4444':'transparent';ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(x,-6);ctx.lineTo(x+4,0);ctx.lineTo(x,6);ctx.lineTo(x-4,0);ctx.closePath();ctx.fill()}
  if(nx){ctx.shadowBlur=0;ctx.fillStyle='#fecaca';ctx.font='bold 10px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('×2',0,-12)}
  if(cs.miss>0){ctx.shadowBlur=0;ctx.fillStyle='#c084fc';ctx.font='bold 10px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('Tích Sát +'+cs.miss,0,20)}ctx.restore()}
}
/* ============ SỨ GIẢ KHE NỨT (boss map Vết Nứt Thời Không, ai: "sugia") ============
   Kỹ năng: Đạn Gia Tốc (vàng bứt tốc sau 0.4s / xanh phanh khựng) · Khóa Thời Gian (sóng tím ép skill sẵn sàng vào hồi chiêu)
     · Bom Thời Gian (đếm 3s, bắn vỡ hoặc đánh dội ngược vào boss) · Thời Chi Thủ (cướp 1 lõi, cầu thời gian 6s)
     · Khởi Động Lại (kén đồng hồ cát 2.5s, <60% và <30% máu, đòn nặng ngắt hồi máu) · Thời Gian Che Lấp (ẩn 3s, lóe sáng mỗi 1s).
   Combo: 1 Bẫy Gia Tốc & Phá Nhịp · 2 Cướp Lõi Khóa Tay (<70%) · 3 Tan Vào Khe Nứt & Tái Khởi Động (<40%).
   Pha 2/3 (<60%): Đứt Gãy Không Gian (rìa trái–phải nối thông). Hồi Quy Vết Nứt: hố sàn tự ráp lại sau 3s, hất nhẹ người đứng giữa. */
const SG_FR={idle:[0,1,2],chain:3,dash:4,ring:5,fire:6,lock:7,pend:8,bomb:9,reach:10,voidarm:11,trail:12,dust:13,glass:14,hurt:15,stun:16};
function sgHeavy(s){const base=10+Math.floor(G.round/3)*2;return !!(s.sw||s.bomb||s.pierce||s.lk||s.sz>1||s.dmg>=base*1.35)}
function sgPow(b){return 1+.12*Math.min(3,(b.sg&&b.sg.pow)||0)}
function sgItem(k){try{const t=Object.keys(FLAG).find(n=>FLAG[n]===k),b=t&&BUFFS.find(x=>x.t===t);return{ic:(b&&b.ic)||'✨',n:t||k}}catch(e){return{ic:'✨',n:k}}}
function sgRestore(){const L=G.sgLost;if(L){P[L.k]=L.v;G.sgLost=null}}
function sgCrater(x){G.sgCr=G.sgCr||[];G.sgCr.push({x:clamp(x,WL+30,WR-30),t:0,hit:false});if(G.sgCr.length>5)G.sgCr.shift();burstParts(x,FLOOR,'#a78bfa',10)}
function sgPose(b,k,t){b.sg.pose={f:SG_FR[k],t:t||.4}}
function sgTL(b,a){b.sg.tl=a.sort((p,q)=>p[0]-q[0]);b.sg.tt=0}
function sgStun(b,t){const cs=b.sg;cs.tl=[];cs.hand=null;cs.lockW=null;cs.stunT=t;burstParts(b.x,b.y,'#fde047',16)}
/* --- Đạn Gia Tốc --- */
function sgFireAcc(b,kind,off){
 const cs=b.sg,r=G.round,sx=b.x+cs.face*46,sy=b.y-4,a=Math.atan2(P.y-ph()/2-sy,P.x-sx)+(off||0),k=sgPow(b);
 const v0=kind==='gold'?105:(400+r*6)*k,v1=(430+r*8)*k;
 G.bullets.push({type:'sgacc',k:kind,x:sx,y:sy,vx:Math.cos(a)*v0,vy:Math.sin(a)*v0,v1,r:10,age:0});
 sgPose(b,'fire',.3);beep(kind==='gold'?520:300,.07,.04,'triangle');
}
function sgAccUp(b,dt){
 b.age+=dt;const sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp;
 if(b.k==='gold'){if(!b.go&&b.age>=.4){b.go=1;b.fl=.25;b.vx=ux*b.v1;b.vy=uy*b.v1;beep(900,.05,.04,'square')}}
 else if(!b.br&&b.age>=.62){b.br=1;b.rip=.5;b.vx=ux*70;b.vy=uy*70;beep(170,.1,.05,'sine')}
 if(b.fl>0)b.fl-=dt;if(b.rip>0)b.rip-=dt;
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(G.sgWrap){if(b.x<WL-6)b.x=WR+6;else if(b.x>WR+6)b.x=WL-6}
 if(b.age>(b.k==='gold'?6:5))b.dead=true;
}
/* --- Bom Thời Gian --- */
function sgBomb(b,tx){
 const cs=b.sg;G.bullets.push({type:'sgbomb',x:b.x,y:b.y,sx:b.x,sy:b.y,tx:clamp(tx,WL+40,WR-40),ty:FLOOR-26,r:16,age:0,fuse:3,hp:3,kx:0,noHit:true});sgPose(b,'bomb',.5);beep(260,.1,.05,'triangle');
}
function sgBombUp(b,dt){
 b.age+=dt;
 if(b.age<.5){const k=b.age/.5;b.x=b.sx+(b.tx-b.sx)*k;b.y=b.sy+(b.ty-b.sy)*k-Math.sin(k*3.1416)*70}
 else{b.fuse-=dt;b.x=clamp(b.x+b.kx*dt,WL+10,WR-10);b.kx*=Math.pow(.12,dt)}
 const B=G.boss;
 if(B&&!B.dead&&b.age>.5&&Math.abs(b.x-B.x)<66&&Math.abs(b.y-B.y)<120){sgBoom(b,true);return}
 if(b.fuse<=0)sgBoom(b,false);
}
function sgBoom(b,onBoss){
 b.dead=true;const R=105;burstParts(b.x,b.y,'#fbbf24',26);burstParts(b.x,b.y,'#ef4444',12);G.shake=Math.max(G.shake||0,.35);beep(110,.3,.1,'sawtooth');
 if(G.mode==='playing'&&Math.hypot(P.x-b.x,(P.y-ph()/2)-b.y)<R+pw()/2)hurt(dmgOf(G.round)+1);
 sgCrater(b.x);
 const B=G.boss;if(onBoss&&B&&!B.dead&&B.sg){if(!B.shield)B.hp-=B.max*.05;B.hit=.2;popText('💥 Bom dội ngược!',B.x,B.y-90,'#fde047');sgStun(B,1.5)}
}
/* --- Thời Chi Thủ --- */
function sgHand(b){const cs=b.sg;cs.hand={st:'tele',t:.7,x:clamp(P.x,WL+20,WR-20)};sgPose(b,'reach',.9);beep(110,.6,.07,'sine')}
function sgSteal(b){
 const cs=b.sg,cand=Object.keys(P).filter(k=>k.startsWith('lo_')&&P[k]);
 if(cs.orb||G.sgLost)return;
 if(!cand.length){hurt(dmgOf(G.round)+1);popText('✋ Không còn lõi để cướp!',P.x,P.y-ph()-30,'#c4b5fd');return}
 const k=pick(cand),v=P[k];delete P[k];G.sgLost={k,v};const it=sgItem(k);
 cs.orb={k,v,ic:it.ic,x:b.x,y:b.y,r:28,hits:0,need:5+Math.floor(G.round/3),t:6};
 popText('✋ Bị cướp lõi: '+it.n,P.x,P.y-ph()-30,'#fbbf24');banner('✋ THỜI CHI THỦ! Chạm cầu hoặc bắn '+cs.orb.need+' phát để đoạt lại lõi');G.bannerT=2.2;G.flash=.25;beep(90,.4,.1,'sawtooth');
}
/* --- Khóa Thời Gian --- */
function sgLock(b){const cs=b.sg;cs.lockW={st:'tele',t:.5,r:0,hit:false};sgPose(b,'lock',1.1);beep(300,.5,.07,'sine')}
function sgLockApply(){
 let n=0;
 for(const id of P.skills){if(id==='dash'||id==='blast'||!SKDEF[id])continue;if((P.skCD[id]||0)<=0){P.skCD[id]=SKDEF[id].cd;n++}}
 if(P.skills.includes('blast')&&(P.blastCD||0)<=0){P.blastCD=12;n++}
 if(P.hasDash&&(P.dashCD||0)<=0){P.dashCD=3;n++}
 popText(n?'⏳ KHÓA THỜI GIAN: '+n+' kỹ năng bị khóa':'⏳ Khóa Thời Gian (không có kỹ năng sẵn sàng)',P.x,P.y-ph()-34,'#c4b5fd');G.flash=.2;beep(200,.3,.08,'square');
}
/* --- Khởi Động Lại --- */
function sgReboot(b){const cs=b.sg;cs.cc={t:2.5,dmg:0};cs.tl=[];banner('⏳ KHỞI ĐỘNG LẠI! Đánh nặng để ngắt hồi máu');G.bannerT=2.4;beep(220,.8,.08,'sine')}
function sgBreak(b){const cs=b.sg;cs.cc=null;cs.stunT=1.6;burstParts(b.x,b.y,'#fde047',30);popText('💥 NGẮT KHỞI ĐỘNG LẠI! Chặn hồi máu',b.x,b.y-100,'#fde047');G.shake=Math.max(G.shake||0,.4);beep(700,.15,.08,'square')}
/* --- Thời Gian Che Lấp --- */
function sgHide(b,chain){const cs=b.sg;cs.hide={st:'fade',t:.4,el:0,k:0,chain,fx:[]};cs.tl=[];burstParts(b.x,b.y,'#fbbf24',16);burstParts(b.x,b.y,'#38bdf8',16);beep(500,.3,.05,'triangle')}
function sgHit(b,s){
 const cs=b.sg;if(!cs)return;
 if(cs.hide&&cs.hide.st!=='show'&&cs.hide.st!=='fade'){s.dead=true;return}
 if(cs.cc){const C=cs.cc;b.hp-=s.dmg*.6;C.dmg+=s.dmg;if(sgHeavy(s)||C.dmg>=b.max*.05)sgBreak(b);return}
 if(!b.shield)b.hp-=s.dmg*(cs.stunT>0?1.25:1);
}
/* --- Combo --- */
function sgC1(b){
 const gold=(G.tp||[]).find(z=>z.k==='gold'&&z.t>=z.tel),bx=gold?gold.x+rnd(-30,30):P.x+(Math.random()<.5?-1:1)*140;
 sgTL(b,[[0,()=>sgPose(b,'ring',.4)],[.25,()=>sgBomb(b,bx)],[.7,()=>sgFireAcc(b,'gold',0)],[1.1,()=>sgFireAcc(b,'blue',0)],[1.5,()=>{sgFireAcc(b,'gold',-.22);sgFireAcc(b,'gold',.22)}],[1.9,()=>sgFireAcc(b,'blue',.14)],[2.5,()=>{}]]);
}
function sgC2(b){
 const cs=b.sg;cs.cd2=14;const far=P.x<W/2?WR-60:WL+60,fan=()=>{for(const o of[-.22,0,.22])sgFireAcc(b,'gold',o)};
 sgTL(b,[[0,()=>sgHand(b)],[1.4,()=>sgLock(b)],[2.3,()=>{cs.tx=far}],[2.5,fan],[3,fan],[3.5,fan],[4.2,()=>{}]]);
}
function sgC3(b){b.sg.cd3=16;sgHide(b,true)}
function sugiaAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,cs=b.sg||(b.sg={m:'in',tl:[],tt:0,rest:1.8,last:'',alpha:1,face:-1,pow:0,orb:null,hand:null,lockW:null,hide:null,cc:null,stunT:0,rb:0,heals:0,pose:null,tx:640,mvT:0,cd2:0,cd3:0,ph:1});
 const pc=b.hp/b.max,phs=pc>.6?1:pc>.3?2:3,sp=1+Math.min(r,12)*.025*(phs===3?1.3:1),gy=FLOOR-118;
 b.hr=(cs.hide&&cs.hide.st!=='show'&&cs.hide.st!=='fade')?0:62;b.vis=1;b.dr=1;
 if(cs.m==='in'){b.x=W*.72;b.y+=(gy-b.y)*Math.min(1,3*dt);cs.face=-1;b.fr=SG_FR.idle[0];
  if(b.y>gy-6){cs.m='run';burstParts(b.x,b.y,'#a78bfa',30);banner('⏳ SỨ GIẢ KHE NỨT xuất hiện!');G.bannerT=2.2;G.shake=Math.max(G.shake||0,.4);beep(90,.5,.1,'sawtooth')}return}
 if(phs>cs.ph){cs.ph=phs;if(phs>=2&&!G.sgWrap){G.sgWrap=true;banner('🌌 ĐỨT GÃY KHÔNG GIAN! Hai rìa màn hình nối thông');G.bannerT=2.6;G.shake=Math.max(G.shake||0,.6);G.flash=.3;beep(70,.6,.1,'sawtooth')}}
 cs.cd2=Math.max(0,cs.cd2-dt);cs.cd3=Math.max(0,cs.cd3-dt);
 if(cs.pose){cs.pose.t-=dt;if(cs.pose.t<=0)cs.pose=null}
 /* di chuyển lơ lửng */
 const busy=cs.cc||(cs.hide&&cs.hide.st!=='show');
 if(!busy&&cs.stunT<=0){
  cs.mvT-=dt;if(cs.mvT<=0){cs.mvT=2.6;if(Math.abs(P.x-b.x)<240||Math.random()<.4)cs.tx=clamp(P.x+(P.x<W/2?1:-1)*rnd(280,380),WL+60,WR-60)}
  const mv=cs.tx-b.x;if(Math.abs(mv)>4)b.x+=Math.sign(mv)*Math.min(Math.abs(mv),150*sp*dt);
  b.y+=(gy+Math.sin(G.t*2)*9-b.y)*Math.min(1,6*dt);
  if(!cs.hide)cs.face=P.x<b.x?-1:1;
  if(Math.random()<.5)G.parts.push({x:b.x+rnd(-20,20),y:b.y+rnd(10,70),vx:rnd(-15,15),vy:rnd(-40,-5),life:.6,c:Math.random()<.5?'#38bdf8':'#fbbf24'});
 }
 /* timeline */
 if(cs.tl.length&&cs.stunT<=0){cs.tt+=dt;while(cs.tl.length&&cs.tl[0][0]<=cs.tt){const f=cs.tl.shift()[1];if(G.mode==='playing')f()}}
 if(cs.stunT>0){cs.stunT-=dt;if(cs.stunT<=0)cs.rest=Math.max(cs.rest,.8)}
 /* chọn đòn */
 const idle=!cs.tl.length&&!cs.hide&&!cs.cc&&!cs.hand&&!cs.lockW&&cs.stunT<=0;
 if(idle&&G.mode==='playing'){cs.rest-=dt;if(cs.rest<=0){
  if(cs.rb<1&&pc<.6){cs.rb=1;sgReboot(b)}
  else if(cs.rb<2&&pc<.3){cs.rb=2;sgReboot(b)}
  else{
   const o=['c1','acc','c1'];if(pc<=.7&&!cs.orb&&!G.sgLost&&cs.cd2<=0)o.push('c2','c2');if(pc<=.4&&cs.cd3<=0)o.push('c3','c3','c3');
   let k=pick(o.filter(x=>x!==cs.last));if(pc<=.4&&cs.cd3<=0&&cs.last!=='c3'&&Math.random()<.5)k='c3';cs.last=k;
   if(k==='c1')sgC1(b);else if(k==='c2')sgC2(b);else if(k==='c3')sgC3(b);
   else sgTL(b,[[0,()=>sgPose(b,'ring',.4)],[.4,()=>sgFireAcc(b,'gold',0)],[.8,()=>sgFireAcc(b,'blue',-.12)],[1.2,()=>sgFireAcc(b,'blue',.12)],[1.8,()=>{}]]);
  }
  cs.rest=Math.max(1.0,(2.7-.06*r)/sp)}}
 /* Thời Chi Thủ */
 const H=cs.hand;if(H){H.t-=dt;
  if(H.st==='tele'){if(H.t>.25)H.x=clamp(P.x,WL+20,WR-20);
   if(H.t<=0){H.st='grab';H.t=.4;sgPose(b,'voidarm',.5);G.shake=Math.max(G.shake||0,.25);
    if(G.mode==='playing'&&P.inv<=0&&!(P.dash>0)&&!P.ghostT&&Math.abs(P.x-H.x)<50&&P.y>FLOOR-170)sgSteal(b);else popText('✋ Né được!',H.x,FLOOR-60,'#7dd3fc');
    sgCrater(H.x)}}
  else if(H.t<=0)cs.hand=null}
 /* cầu thời gian chứa lõi */
 const O=cs.orb;if(O){O.t-=dt;
  const sx=cs.face>0?-1:1;O.x+=(b.x+sx*110-O.x)*Math.min(1,6*dt);O.y+=(b.y+8+Math.sin(G.t*3)*10-O.y)*Math.min(1,6*dt);
  for(const s of G.shots){if(!s.dead&&Math.hypot(s.x-O.x,s.y-O.y)<O.r+8){s.dead=true;O.hits++;burstParts(s.x,s.y,'#fde047',4);beep(900,.04,.03,'triangle')}}
  const touch=G.mode==='playing'&&Math.hypot(P.x-O.x,(P.y-ph()/2)-O.y)<O.r+pw()/2;
  if(touch||O.hits>=O.need){P[O.k]=O.v;G.sgLost=null;cs.orb=null;popText('✅ Đoạt lại lõi '+O.ic,P.x,P.y-ph()-34,'#86efac');burstParts(O.x,O.y,'#86efac',26);if(!b.shield)b.hp-=b.max*.03;b.hit=.2;beep(880,.2,.08,'triangle')}
  else if(O.t<=0){cs.pow++;cs.orb=null;burstParts(O.x,O.y,'#a78bfa',30);banner('⚡ Boss hấp thụ lõi '+O.ic+'! Đạn nhanh hơn');G.bannerT=2;beep(120,.5,.1,'sawtooth')}}
 /* Khóa Thời Gian */
 const L=cs.lockW;if(L){
  if(L.st==='tele'){L.t-=dt;if(L.t<=0){L.st='wave';L.r=20;G.shake=Math.max(G.shake||0,.3);beep(150,.3,.1,'sawtooth')}}
  else{L.r+=720*dt;const d=Math.hypot(P.x-b.x,(P.y-ph()/2)-b.y);
   if(!L.hit&&G.mode==='playing'&&Math.abs(d-L.r)<30){L.hit=true;if(P.inv>0||P.dash>0||P.ghostT>0)popText('✨ Né Khóa Thời Gian!',P.x,P.y-ph()-30,'#7dd3fc');else sgLockApply()}
   if(L.r>1000)cs.lockW=null}}
 /* Khởi Động Lại */
 const C=cs.cc;if(C){C.t-=dt;b.y+=(gy-30-b.y)*Math.min(1,4*dt);
  if(C.t<=0){cs.cc=null;b.poi=0;cs.stunT=0;let h=0;if(cs.heals<2){cs.heals++;h=b.max*.1;b.hp=Math.min(b.max,b.hp+h)}
   popText(h?'⏳ Khởi Động Lại: xóa hiệu ứng, +10% máu':'⏳ Khởi Động Lại: xóa hiệu ứng',b.x,b.y-100,'#fde68a');burstParts(b.x,b.y,'#fde68a',30);beep(660,.3,.08,'triangle');cs.rest=Math.max(cs.rest,.9)}}
 /* Thời Gian Che Lấp */
 const Hd=cs.hide;if(Hd){
  if(Hd.st==='fade'){Hd.t-=dt;cs.alpha=Math.max(0,Hd.t/.4);if(Math.random()<.9)G.parts.push({x:b.x+rnd(-30,30),y:b.y+rnd(-50,60),vx:rnd(-40,40),vy:rnd(-60,-10),life:.7,c:Math.random()<.5?'#38bdf8':'#fbbf24'});
   if(Hd.t<=0){Hd.st='hid';Hd.el=0;cs.alpha=0}}
  else if(Hd.st==='hid'){Hd.el+=dt;
   while(Hd.k<2&&Hd.el>=Hd.k+1){Hd.k++;let x;
    if(Hd.k===2){const bl=(G.tp||[]).find(z=>z.k==='blue');x=Hd.chain?(bl?bl.x:(P.x<W/2?WR-120:WL+120)):P.x+(Math.random()<.5?-1:1)*200}
    else x=rnd(WL+60,WR-60);
    b.x=clamp(x,WL+50,WR-50);cs.tx=b.x;Hd.fx.push({x:b.x,t:.55});beep(1100,.05,.03,'sine')}
   if(Hd.el>=3){Hd.st='show';Hd.t=.35;cs.alpha=0;cs.face=P.x<b.x?-1:1;sgPose(b,'pend',.5);burstParts(b.x,b.y,'#fbbf24',24);burstParts(b.x,b.y,'#38bdf8',24);G.shake=Math.max(G.shake||0,.3);beep(400,.15,.08,'square');
    for(const d of[-1,1])G.bullets.push({type:'bshot',x:b.x,y:FLOOR-14,vx:d*380,vy:0,r:13});
    sgCrater(b.x);sgFireAcc(b,'gold',-.25);sgFireAcc(b,'gold',0);sgFireAcc(b,'gold',.25)}}
  else{Hd.t-=dt;cs.alpha=Math.min(1,1-Hd.t/.35);if(Hd.t<=0){cs.alpha=1;const ch=Hd.chain;cs.hide=null;if(ch){cs.rb=2;sgReboot(b)}}}
  for(const f of Hd.fx)f.t-=dt;Hd.fx=Hd.fx.filter(f=>f.t>0)}
 /* Hồi Quy Vết Nứt */
 for(const c of G.sgCr||[]){c.t+=dt;if(c.t>=3&&!c.hit){c.hit=true;burstParts(c.x,FLOOR,'#fde68a',14);if(G.mode==='playing'&&P.gnd&&Math.abs(P.x-c.x)<58){P.vy=-460;P.gnd=false;popText('⏪ Hồi Quy Vết Nứt!',P.x,P.y-ph()-30,'#fde68a')}}}
 G.sgCr=(G.sgCr||[]).filter(c=>c.t<3.5);
 /* khung hình */
 b.fr=cs.cc?SG_FR.glass:cs.stunT>0?SG_FR.stun:b.hit>0?SG_FR.hurt:cs.hide?(cs.hide.st==='fade'?SG_FR.dust:SG_FR.pend):cs.pose?cs.pose.f:SG_FR.idle[Math.floor(G.t*3)%3];
}
function drawSuGia(b){
 const cs=b.sg||{alpha:1,face:-1},t=G.t,at=b.d.atlas;
 /* Đứt Gãy Không Gian: hai rìa nối thông */
 if(G.sgWrap){ctx.save();ctx.globalCompositeOperation='lighter';for(const sd of[0,1]){const x=sd?WR:WL,g=ctx.createLinearGradient(x-(sd?46:-46),0,x,0);g.addColorStop(0,'rgba(56,189,248,0)');g.addColorStop(1,'rgba(167,139,250,'+(.35+.15*Math.sin(t*5))+')');ctx.fillStyle=g;ctx.fillRect(sd?x-46:x,0,46,FLOOR);
  ctx.strokeStyle='rgba(253,224,71,'+(.55+.3*Math.sin(t*7+sd))+')';ctx.lineWidth=2;ctx.beginPath();for(let y=0;y<=FLOOR;y+=26){const jx=x+(sd?-1:1)*(4+((y*7+Math.floor(t*6)*13)%9));y?ctx.lineTo(jx,y):ctx.moveTo(jx,y)}ctx.stroke()}ctx.restore()}
 /* hố sàn đang tua ngược */
 for(const c of G.sgCr||[]){const k=c.t/3,rew=k>.72;ctx.save();ctx.translate(c.x,FLOOR);
  ctx.globalAlpha=Math.min(1,(3.5-c.t)*2);ctx.fillStyle='#050816';ctx.beginPath();ctx.ellipse(0,2,58*(rew?1-(k-.72)*2.2:1),9,0,0,7);ctx.fill();
  ctx.strokeStyle=rew?'#fde68a':'#a78bfa';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=rew?'#fde68a':'#475569';for(let i=0;i<6;i++){const a=i*1.05+c.t*(rew?-3:1),rr=(rew?(1-(k-.72)/.28)*50:18+k*34),px=Math.cos(a)*rr,py=-8-(rew?6:12)*Math.abs(Math.sin(a*1.3+i))-(rew?0:k*22);ctx.save();ctx.translate(px,py);ctx.rotate(a);ctx.beginPath();ctx.moveTo(-6,3);ctx.lineTo(0,-6);ctx.lineTo(6,3);ctx.closePath();ctx.fill();ctx.restore()}
  if(rew){ctx.globalAlpha=.35+.35*Math.sin(t*30);ctx.strokeStyle='#fef08a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,58,10,0,0,7);ctx.stroke()}
  ctx.restore()}
 /* Khóa Thời Gian: sóng xung kích tím nhạt */
 const L=cs.lockW;if(L){ctx.save();ctx.translate(b.x,b.y);
  if(L.st==='tele'){const k=1-L.t/.5;ctx.globalAlpha=.3+.4*k;ctx.strokeStyle='#c4b5fd';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.beginPath();ctx.arc(0,0,40+k*50,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#e9d5ff';ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('⏳ KHÓA KỸ NĂNG',0,-92)}
  else{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-L.r/1000)*.9;for(let i=0;i<3;i++){ctx.strokeStyle=i?'rgba(196,181,253,.5)':'rgba(233,213,255,.95)';ctx.lineWidth=7-i*2;ctx.beginPath();ctx.arc(0,0,L.r-i*14,0,7);ctx.stroke()}}
  ctx.restore()}
 /* Thời Chi Thủ: vết nứt + bàn tay hư không */
 const H=cs.hand;if(H){ctx.save();ctx.translate(H.x,FLOOR);
  if(H.st==='tele'){const k=1-H.t/.7,bl=.5+.5*Math.sin(t*(14+k*26));ctx.globalAlpha=.4+.5*bl;ctx.strokeStyle='#c4b5fd';ctx.shadowColor='#a78bfa';ctx.shadowBlur=12;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-34,2);ctx.lineTo(-10,-6);ctx.lineTo(4,3);ctx.lineTo(18,-5);ctx.lineTo(36,2);ctx.stroke();
   ctx.shadowBlur=0;ctx.globalAlpha=.25+.3*k;ctx.fillStyle='#7c3aed';ctx.fillRect(-26,-170,52,170);ctx.globalAlpha=.9;ctx.fillStyle='#e9d5ff';ctx.font='bold 18px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('✋',0,-176)}
  else{const k=Math.min(1,(.4-H.t)/.12),hh=150*k;ctx.fillStyle='#0f0a2a';ctx.strokeStyle='#a78bfa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(-9,-hh+30);ctx.lineTo(9,-hh+30);ctx.lineTo(14,0);ctx.closePath();ctx.fill();ctx.stroke();
   for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*5,-hh+30);ctx.lineTo(i*9,-hh+(i===0?-4:2));ctx.lineTo(i*9+3,-hh+(i===0?-4:2));ctx.lineTo(i*5+3,-hh+30);ctx.fill();ctx.stroke()}
   ctx.fillStyle='#fde68a';for(let i=0;i<7;i++){ctx.fillRect(Math.sin(i*2.3+t*3)*10,-hh*(i/7),2,2)}}
  ctx.restore()}
 /* tia lóe báo vị trí khi Che Lấp */
 if(cs.hide){for(const f of cs.hide.fx){const a=Math.min(1,f.t/.55);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.7;const g=ctx.createLinearGradient(0,0,0,FLOOR);g.addColorStop(0,'rgba(56,189,248,0)');g.addColorStop(.6,'rgba(253,224,71,.8)');g.addColorStop(1,'rgba(56,189,248,.9)');ctx.fillStyle=g;ctx.fillRect(f.x-5-8*(1-a),0,10+16*(1-a),FLOOR);ctx.globalAlpha=a;ctx.fillStyle='#fffbeb';ctx.beginPath();ctx.arc(f.x,FLOOR-110,12*a,0,7);ctx.fill();ctx.restore()}
  if(cs.hide.st==='hid'){ctx.save();ctx.fillStyle='#e9d5ff';ctx.globalAlpha=.7;ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('⏳ Ẩn thân · '+Math.max(0,Math.ceil(3-cs.hide.el))+'s',W/2,64);ctx.restore()}}
 /* thân boss */
 if(cs.alpha>0.01){ctx.save();ctx.globalAlpha=cs.alpha;ctx.translate(b.x,b.y);
  /* luân bàn La Mã xoay ngược chiều kim đồng hồ + mảnh vỡ thời gian */
  {ctx.save();ctx.translate(-cs.face*18,-24);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(253,224,71,.35)';ctx.lineWidth=1.5;ctx.rotate(-t*.5);ctx.beginPath();ctx.arc(0,0,82,0,7);ctx.stroke();ctx.fillStyle='rgba(253,224,71,.6)';ctx.font='bold 9px serif';ctx.textAlign='center';['XII','III','VI','IX'].forEach((s,i)=>{ctx.save();ctx.rotate(i*1.5708);ctx.translate(0,-82);ctx.fillText(s,0,3);ctx.restore()});
   ctx.fillStyle='rgba(56,189,248,.7)';for(let i=0;i<7;i++){const a=-t*.9+i*.9,rr=72+10*Math.sin(t*2+i);ctx.save();ctx.rotate(a);ctx.translate(0,-rr);ctx.rotate(t+i);ctx.beginPath();ctx.moveTo(-3,2);ctx.lineTo(0,-4);ctx.lineTo(3,2);ctx.closePath();ctx.fill();ctx.restore()}ctx.restore()}
  if(cs.cc){const k=1-cs.cc.t/2.5;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,0,10,0,0,120);g.addColorStop(0,'rgba(255,251,235,.7)');g.addColorStop(1,'rgba(253,224,71,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,120,0,7);ctx.fill();ctx.restore();
   ctx.strokeStyle='#fde68a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,98,-1.5708,-1.5708+6.283*k);ctx.stroke();
   ctx.fillStyle='#fffbeb';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('Ngắt: '+Math.min(100,Math.round(cs.cc.dmg/(b.max*.05)*100))+'%',0,-108)}
  ctx.scale(cs.face>0?1:-1,1);if(b.hit>0)ctx.filter='brightness(1.7)';
  if(at&&at.complete&&at.naturalWidth){const C=b.d.fw||360,k=.8,f=b.fr||0;ctx.shadowColor='#2dd4bf';ctx.shadowBlur=9;ctx.drawImage(at,(f%6)*C,Math.floor(f/6)*C,C,C,-C/2*k,-230*k,C*k,C*k)}
  else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,55,0,7);ctx.fill()}
  ctx.restore()}
 /* cầu thời gian chứa lõi bị cướp */
 const O=cs.orb;if(O){ctx.save();ctx.translate(O.x,O.y);const k=O.t/6;ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,0,4,0,0,O.r+16);g.addColorStop(0,'rgba(253,224,71,.8)');g.addColorStop(.6,'rgba(56,189,248,.5)');g.addColorStop(1,'rgba(124,58,237,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,O.r+16,0,7);ctx.fill();ctx.globalCompositeOperation='source-over';
  ctx.strokeStyle='#fde68a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,O.r+6,-1.5708,-1.5708+6.283*k);ctx.stroke();ctx.fillStyle='rgba(15,10,42,.75)';ctx.beginPath();ctx.arc(0,0,O.r,0,7);ctx.fill();ctx.strokeStyle='#38bdf8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,O.r,0,7);ctx.stroke();
  ctx.font='24px Segoe UI,Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(O.ic,0,1);ctx.fillStyle='#fffbeb';ctx.font='bold 11px Segoe UI,Arial';ctx.fillText(O.hits+'/'+O.need+' · '+Math.ceil(O.t)+'s',0,-O.r-18);ctx.restore()}
}

function casinoAI(b,dt){
 if(G.timeStop>0)return;
 G.firePatch=(G.firePatch||[]).filter(p=>(p.t-=dt)>0);
 for(const p of G.firePatch){if(Math.abs(P.x-p.x)<p.w/2&&P.gnd&&G.mode==='playing'){p.cd-=dt;if(p.cd<=0){p.cd=.6;hurt(dmgOf(G.round))}}}
 const r=G.round,cs=b.cs||(b.cs={m:'in',t:0,last:'',fr:0,k:'',dest:W/2,done:false,wt:12+Math.random()*3,buff:null,x2:false,allin:false,pend:null,spinT:0});
 b.hr=56;b.vis=1;cs.t-=dt;
 const low=b.hp/b.max<.5;
 if(cs.buff){cs.buff.t-=dt;if(cs.buff.t<=0)cs.buff=null}
 const sp=(cs.buff&&cs.buff.k==='cyan')?.7:1;
 /* Vòng quay chạy ngầm: quay trong 1.5 giây trong khi boss vẫn ra chiêu; kết quả áp dụng khi dừng */
 if(cs.m!=='in'&&cs.m!=='stuck'){cs.wt-=dt;if(cs.wt<=0&&cs.spinT<=0){cs.spinT=1.5;cs.wt=12+Math.random()*3;cs.pend=casinoPickWheel();banner('🎡 Vòng Quay May Mắn đang quay...');G.bannerT=1.2}}
 if(cs.spinT>0){cs.spinT-=dt;if(cs.spinT<=0){const o=cs.pend;cs.pend=null;cs.spinT=0;banner(o.n);G.bannerT=2.5;
   if(o.k==='cyan')cs.buff={k:'cyan',t:7};
   else if(o.k==='gold')cs.x2=true;
   else if(o.k==='red')cs.allin=true;
   else if(o.k==='grey'){cs.m='stuck';cs.t=1.5}
 }}
 if(cs.m==='in'){b.y=Math.min(120,b.y+200*dt);if(b.t>1.2){cs.m='wait';cs.t=1}}
 else if(cs.m==='stuck'){b.y+=(110-b.y)*Math.min(1,4*dt);cs.fr=0;if(cs.t<=0){cs.m='wait';cs.t=.6}}
 else if(cs.m==='wait'){
  b.y+=((110+Math.sin(G.t*1.6)*8)-b.y)*Math.min(1,4*dt);cs.fr=0;
  if(cs.t<=0){
   let k;do{k=pick(['cards','dice','coin','boom'])}while(k===cs.last&&Math.random()<.6);
   cs.last=k;cs.k=k;cs.m='tel';cs.t=(k==='dice'?.9:.7)*(b.enr?.75:1)*sp;
  }
 }
 else if(cs.m==='tel'){cs.fr=4;if(cs.t<=0){cs.m='cast';cs.t=.5;cs.done=false}}
 else if(cs.m==='cast'){
  cs.fr=cs.k==='cards'?5:cs.k==='dice'?7:cs.k==='coin'?8:6;
  if(!cs.done){cs.done=true;
   const base=cs.k==='cards'?(r>=6?5:3):cs.k==='dice'?(r>=5?2:1):cs.k==='coin'?(r>=7?2:1):(r>=7?2:1);
   const cnt=base*(cs.x2?2:1)*(cs.allin?2:1);casinoCast(b,cs.k,r,cnt);cs.x2=false;cs.allin=false}
  if(cs.t<=0){cs.m='mv';cs.t=.7*sp;cs.dest=pick([200,480,760].filter(x=>Math.abs(x-b.x)>120))}
 }
 else if(cs.m==='mv'){
  cs.fr=2;b.x+=(cs.dest-b.x)*Math.min(1,4*dt);
  if(cs.t<=0){cs.m='wait';cs.t=Math.max(1.2,2.6-.06*r)*(b.enr?.75:1)*(low?.85:1)*sp}
 }
 b.fr=b.hit>0?10:cs.fr;
}
function drawCasino(b){
 const at=b.d.atlas,cs=b.cs||{};
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*3)*6);
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;ctx.globalAlpha=b.vis===undefined?1:clamp(b.vis,0,1);ctx.drawImage(at,(f%6)*128,Math.floor(f/6)*128,128,128,-80,-80,160,160)}
 else{ctx.fillStyle=b.d.c;ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill()}
 ctx.globalAlpha=1;
 if(cs.spinT>0){
  const cx=0,cy=-124,R=36,rot=G.t*(cs.spinT>.5?14:4),col={cyan:'#22d3ee',gold:'#fbbf24',red:'#dc2626',grey:'#9ca3af'};
  CS_WHEEL.forEach((s,i)=>{const a0=rot+i*Math.PI/2,a1=a0+Math.PI/2;ctx.fillStyle=col[s.k];ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R,a0,a1);ctx.closePath();ctx.fill()});
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,cy+R+4);ctx.lineTo(-6,cy+R-6);ctx.lineTo(6,cy+R-6);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
function sv0AI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round,sn=b.sn||(b.sn={m:'in',t:0,q:[],qi:0,act:{t:0},last:'',fr:0});
 b.hr=56;sinZones(dt);G.svA=Math.max(0,(G.svA||0)-dt);
 sn.t-=dt;b.vis=1;sn.fr=Math.floor(G.t*1.6)%2;
 const hov=()=>{b.y+=((300+Math.sin(G.t*1.5)*14)-b.y)*Math.min(1,4*dt)};
 if(sn.m==='in'){b.y=Math.min(300,b.y+260*dt);if(b.t>1.5){sn.m='wait';sn.t=.9}}
 else if(sn.m==='wait'){hov();if(b.hp/b.max<.25)sn.fr=11;
  if(sn.t<=0){let q;
   if(r>=3&&Math.random()<(r>=5?.55:.4)){const cb=[['acid','laser'],['pods','acid']];if(r>=4)cb.push(['claw','acid']);if(r>=6)cb.push(['pods','emp'],['laser','pods']);do{q=pick(cb).slice()}while(q[0]===sn.last)}
   else{const ks=['acid','laser','pods'];if(r>=3)ks.push('emp');if(r>=4)ks.push('claw');do{q=[pick(ks)]}while(q[0]===sn.last)}
   sn.last=q[0];sn.q=q;sn.qi=0;sn.m='tel';sn.t=(q[0]==='emp'?.4:r>=4?.7:.9)*(b.enr?.75:1)}}
 else if(sn.m==='tel'){hov();sn.fr=SV_FR[sn.q[0]];if(sn.t<=0){sn.m='cast';sn.qi=0;sn.act={t:0}}}
 else if(sn.m==='cast'){
  const k=sn.q[sn.qi],a=sn.act;a.t+=dt;const done=SV[k](b,a,dt,r);sn.fr=a.fr!==undefined?a.fr:SV_FR[k];
  if(done){sn.qi++;if(sn.qi<sn.q.length)sn.act={t:-.3};else{sn.m='mv';sn.mv=null}}
 }else{
  const end=()=>{sn.m='wait';sn.t=Math.max(.8,1.8-.07*r)*(b.enr?.75:1)};
  if(sn.mv===null){sn.mv=1;sn.t=.8;b.lz=null;sn.dest=P.x<450?pick([600,720,800]):pick([100,180,300])}
  sn.fr=2;b.x+=(sn.dest-b.x)*Math.min(1,4*dt);b.y+=((300-Math.sin((sn.t/.8)*3.14)*60)-b.y)*Math.min(1,6*dt);if(sn.t<=0)end();
 }
 b.fr=b.hit>0?10:sn.fr;
}
function drawSv0(b){
 drawSinZ();const sn=b.sn;if(!sn)return;
 if(G.svA>0){ctx.save();ctx.globalAlpha=.1+.12*Math.max(0,Math.sin(G.t*18));ctx.fillStyle='#ef4444';ctx.fillRect(0,0,W,H);
  if(Math.floor(G.t*6)%2){ctx.globalAlpha=.85;ctx.fillStyle='#fecaca';ctx.font='bold 20px Segoe UI,Arial';ctx.textAlign='center';ctx.shadowColor='#ef4444';ctx.shadowBlur=12;ctx.fillText('🚨 BÁO ĐỘNG RÒ RỈ BUỒNG GIAM 🚨',W/2,44)}ctx.restore()}
 const lz=b.lz;
 if(lz){ctx.save();const k=lz.lock?1:clamp(lz.k,0,1);ctx.strokeStyle='#ef4444';ctx.shadowColor='#ef4444';ctx.shadowBlur=10;ctx.globalAlpha=lz.lock?.95:.35+.4*k;ctx.lineWidth=lz.lock?3:1.5;
  const dx=lz.tx-lz.x,dy=lz.ty-lz.y,L=Math.hypot(dx,dy)||1;ctx.beginPath();ctx.moveTo(lz.x,lz.y);ctx.lineTo(lz.x+dx/L*1200,lz.y+dy/L*1200);ctx.stroke();
  ctx.fillStyle='#fca5a5';ctx.beginPath();ctx.arc(lz.tx,lz.ty,5+4*k,0,7);ctx.fill();ctx.restore()}
 const at=b.d.atlas;ctx.save();ctx.translate(b.x,b.y);
 if(sn.m==='tel'){const k=sn.q[0],c=SV_C[k];ctx.globalAlpha=.2+.1*Math.sin(G.t*14);ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,96,0,7);ctx.fill();
  ctx.globalAlpha=1;ctx.font='bold 15px Segoe UI,Arial';ctx.textAlign='center';ctx.shadowColor=c;ctx.shadowBlur=10;ctx.fillStyle=c;ctx.fillText(SV_N[k],0,-104)}
 ctx.globalAlpha=1;ctx.shadowColor=b.enr?'#f87171':'#4ade80';ctx.shadowBlur=b.enr?24:12;
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0,D=170;ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-D/2,D,D)}
 else{ctx.fillStyle='#4ade80';ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill()}
 ctx.restore();
}
function polyHW(y){const p=G.poly;if(!p||!G.boss||G.boss.dead)return 1e9;
 if(p.k==='tri')return 200+(y/FLOOR)*240;
 if(p.k==='hex')return Math.max(240,340-Math.abs(y-235)*.45);
 return Math.max(230,Math.sqrt(Math.max(0,90000-(y-250)*(y-250))))}
/* Đổi pha: 100–66% pha 1 · 66–33% pha 2 (Lưới Quét) · dưới 33% pha 3 (Sụp Đổ) */
/* ============ THỰC THỂ DỊ DẠNG (boss map Hố Đen Kỳ Dị, ai: "void") ============
   Khối năng lượng tối dịch chuyển qua Cổng Không Gian, rồi tung 1 chiêu hoặc combo 2–3 chiêu, nghỉ 1.6–2.8 giây giữa các lần.
   Chiêu: Mìn không gian (vmine: hiện rõ 0.7s → gần tàng hình → lóe 0.3s cuối → tan) · Hố đen mini (vwell: hút/đẩy, không sát thương)
          Đạn xuyên cổng (vwarp: chui qua mép màn hình, sát sàn) · Vết cắt không gian (vslit: báo trước rồi bùng nổ)
          Đảo trọng lực (rơi lên trần 3.2–3.6s, có 1s báo trước) · Trọng lực yếu (dùng lại hiệu ứng của map).
   Khung hình sprite (img/bosses/void.png, ô 192px, 6 cột × 2 hàng):
   0 dập dềnh · 1 xúc tu · 2 xoáy (chìm) · 3 cổng đen · 4 trồi ra · 5 cổng + xúc tu bắn · 6 triệu hồi mìn · 7 vết cắt · 8 hố đen · 9 cuồng nộ · 10 trúng đòn · 11 tan rã */
const vFlip=()=>G.vflip>0&&!!G.boss&&!G.boss.dead&&!(G.imm&&G.imm.gravity);
function vdDmg(){return dmgOf(G.round)}
function vdTel(){return Math.max(1.05,1.7-.05*G.round)*((G.boss&&G.boss.enr)?.85:1)}
function vdInit(b){b.vd={mode:'rest',t:1.6,tp:0,moved:true,gx:b.x,gy:110,ox:b.x,oy:b.y,ct:0,end:0,pose:0,evs:[],last:'',mines:null,warpSide:1,big:false}}
function vdGrav(dt){
 if(G.vtel>0){G.vtel-=dt;if(G.vtel<=0){G.vtel=0;G.vflip=G.vflipLen||3.2;G.shake=Math.max(G.shake,.4);beep(90,.4,.1,'sine')}}
 else if(G.vflip>0)G.vflip-=dt;
}
function voidAI(b,dt){
 if(G.timeStop>0)return;
 if(!b.vd)vdInit(b);const vd=b.vd;
 if(b.t<1.3){b.y=Math.min(110,b.y+160*dt);b.vis=1;b.fr=0;return}
 vdGrav(dt);b.ph=(b.ph||0)+dt;
 if(vd.tp>0){
  vd.tp-=dt;b.vis=vd.tp>.3?(vd.tp-.3)/.25:(.3-vd.tp)/.3;
  if(vd.tp<=.3&&!vd.moved){vd.moved=true;b.x=vd.gx;b.y=vd.gy}
  b.fr=vd.tp>.3?2:vd.tp>.15?3:4;
  if(vd.tp<=0){vd.tp=0;b.vis=1;vdCast(b)}
  return}
 b.vis=1;const hv=b.hit>0;
 if(vd.mode==='rest'){
  vd.t-=dt;b.fr=hv?10:b.enr?[9,1][Math.floor(b.ph*6)%2]:[0,1][Math.floor(b.ph*2.2)%2];
  if(vd.t<=0)vdTeleport(b)
 }else{
  vd.ct+=dt;while(vd.evs.length&&vd.evs[0].t<=vd.ct)vdFire(b,vd.evs.shift());
  b.fr=hv?10:vd.pose;
  if(!vd.evs.length&&vd.ct>=vd.end){vd.mode='rest';vd.t=clamp(3-.1*G.round,1.6,2.8)*(b.enr?.75:1)}
 }
}
function vdTeleport(b){
 const vd=b.vd;vd.tp=.55;vd.moved=false;vd.ox=b.x;vd.oy=b.y;
 let x,g=0;do{x=rnd(150,750)}while(Math.abs(x-b.x)<200&&g++<20);
 vd.gx=x;vd.gy=rnd(95,175);beep(260,.15,.05,'sine');
}
function vdPick(b){
 const r=G.round,vd=b.vd;let c,g=0;
 do{
  if(r<=2)c=pick([['mine'],['warp'],['slit'],['slit']]);
  else if(r<=4)c=pick([['mine','well'],['warp','mine'],['slit','warp'],['well','slit'],['slit','slit'],['slit','mine']]);
  else if(r<=7)c=pick([['mine','well'],['warp','mine'],['flip','slit'],['slit','warp'],['low','mine'],['slit','slit'],['slit','well']]);
  else c=pick([['mine','well','warp'],['flip','slit','mine'],['warp','mine','slit'],['low','well','mine'],['flip','slit'],['slit','slit','warp'],['slit','slit','mine']]);
 }while(c.join()===vd.last&&g++<4);
 vd.last=c.join();return c;
}
function vdCast(b){
 const vd=b.vd,r=G.round,E=vd.evs=[],combo=vdPick(b),en=!!b.enr,tel=vdTel();
 vd.mode='cast';vd.ct=0;vd.mines=null;vd.big=combo.length>=3;vd.warpSide=Math.random()<.5?1:-1;
 let t=.25,end=0;
 for(const k of combo){
  if(k==='mine'){E.push({t,k});end=Math.max(end,t+.8);t+=.95}
  else if(k==='well'){E.push({t,k});end=Math.max(end,t+.6);t+=.6}
  else if(k==='warp'){const n=3+(r>=6?1:0)+(r>=10?1:0)+(en?1:0),gp=Math.max(.38,.6-.02*r);
   for(let i=0;i<n;i++)E.push({t:t+i*gp,k});end=Math.max(end,t+(n-1)*gp+.4);t+=(n-1)*gp+.3}
  else if(k==='slit'){const top=combo.includes('flip');E.push({t,k,top});end=Math.max(end,t+tel+(top?.5:0)+.5);t+=.7}
  else if(k==='flip'){E.push({t,k});t+=1.3;end=Math.max(end,t)}
  else if(k==='low'){E.push({t,k});end=Math.max(end,t+.4);t+=.5}
 }
 vd.end=end+.2;
}
function vdFire(b,e){
 const vd=b.vd,r=G.round;
 if(e.k==='mine'){vd.pose=6;vdMines(b)}
 else if(e.k==='well'){vd.pose=8;vdWell(b)}
 else if(e.k==='warp'){vd.pose=5;vdWarp(b)}
 else if(e.k==='slit'){vd.pose=7;vdSlit(b,e.top)}
 else if(e.k==='flip'){vd.pose=9;G.vtel=1.0;G.vflipLen=r>=8?3.6:3.2;banner('🔃 ĐẢO TRỌNG LỰC! Sắp rơi lên trần');G.bannerT=2;G.flash=.2;beep(110,.5,.09,'sine')}
 else if(e.k==='low'){vd.pose=8;G.gf={cd:rnd(6,9),k:'low',t:4.5,dir:1};banner('🪐 TRỌNG LỰC YẾU: nhảy bổng hơn');beep(180,.3,.06,'sine')}
 burstParts(b.x,b.y,'#a855f7',10);
}
function vdMines(b){
 const r=G.round,vd=b.vd,fl=vFlip(),n=(r<=2?3:r<=4?4:5)-(vd.big?1:0)+(b.enr?1:0),pos=[];let g=0;
 while(pos.length<n&&g++<80){
  let x=rnd(70,830);const y=fl?rnd(70,190):rnd(FLOOR-190,FLOOR-70);
  if(!pos.length)x=clamp(P.x+pick([-1,1])*rnd(110,220),70,830);   /* mìn đầu tiên đặt gần đường nhảy của người chơi */
  if(Math.abs(x-P.x)<95&&Math.abs(y-(P.y-ph()/2))<110)continue;
  if(pos.some(q=>Math.hypot(q.x-x,q.y-y)<105))continue;
  pos.push({x,y})}
 for(const q of pos)G.bullets.push({type:'vmine',x:q.x,y:q.y,vx:0,vy:0,r:15,age:0,life:4,vis:1,dmg:vdDmg()});
 vd.mines=pos;
}
function vdWell(b){
 const vd=b.vd,ms=vd.mines;let x,y,sg=1;
 if(ms&&ms.length){const m=ms.reduce((a,c)=>Math.abs(c.x-P.x)<Math.abs(a.x-P.x)?c:a);   /* đặt sau lưng bãi mìn để kéo người chơi trôi xuyên qua */
  x=clamp(m.x+(Math.sign(m.x-P.x)||1)*105,WL+40,WR-40);y=m.y}
 else{x=clamp(P.x+pick([-1,1])*rnd(130,200),WL+40,WR-40);y=clamp(P.y-ph()/2+rnd(-60,40),150,FLOOR-60);sg=pick([1,-1])}
 G.bullets.push({type:'vwell',x,y,vx:0,vy:0,r:0,age:0,life:4.2,st:Math.min(200,(150+G.round*6)*(b.enr?1.15:1)),sg});
 burstParts(x,y,'#7c3aed',12);
}
function vdWarp(b){
 const r=G.round,L=b.vd.warpSide>0,sp=(250+r*6)*(b.enr?1.15:1)*(G.bulletSlowR||1);
 G.bullets.push({type:'vwarp',x:L?WL:WR,y:vFlip()?18:FLOOR-16,vx:L?sp:-sp,vy:0,r:9,age:0,wr:0,mw:r>=8?2:1,dmg:vdDmg()});
}
function vdSlit(b,top){
 const r=G.round,vd=b.vd,tel=vdTel()+(top?.5:0),dm=vdDmg(),hw=r>=9?20:17;
 const mk=(x1,y1,x2,y2,dl=0)=>G.bullets.push({type:'vslit',x:(x1+x2)/2,y:(y1+y2)/2,vx:0,vy:0,r:0,age:0,tel:tel+dl,x1,y1,x2,y2,hw,dmg:dm});
 if(top){mk(0,40,W,40);if(r>=6)mk(0,40,W,40,.0);return}   /* sát trần: người chơi đang bị đảo trọng lực phải nhảy xuống */
 /* Nhiều kiểu chém, mỗi lần chọn 1 kiểu khác lần trước: chéo · ngang sàn · dọc · chữ X · quạt · chuỗi quét liên tiếp · hai vết song song */
 const pats=['diag','diag','horiz','vert'];if(r>=3)pats.push('cross','vert');if(r>=5)pats.push('fan','sweep','sweep');if(r>=7)pats.push('dbl');
 let k;do{k=pick(pats)}while(k===vd.ls&&pats.length>1);vd.ls=k;
 const cx=clamp(P.x+pick([-1,1])*rnd(35,80),170,730),sl=pick([-1,1]);
 if(k==='horiz')mk(0,FLOOR-12,W,FLOOR-12);   /* ngang sát sàn: phải nhảy đúng lúc */
 else if(k==='diag')mk(cx-sl*170,6,cx+sl*170,FLOOR);
 else if(k==='vert'){const x=clamp(P.x+rnd(-30,30),40,860);mk(x,0,x,FLOOR);if(r>=4)mk(clamp(x+(x<450?1:-1)*300,40,860),0,clamp(x+(x<450?1:-1)*300,40,860),FLOOR,.35)}
 else if(k==='cross'){mk(cx-170,6,cx+170,FLOOR);mk(cx+170,6,cx-170,FLOOR)}
 else if(k==='fan'){const px=clamp(P.x,200,700);for(const d of[-300,0,300])mk(px,6,px+d,FLOOR,d?.25:0)}
 else if(k==='sweep'){const d0=sl;for(let i=0;i<3;i++){const c=clamp(P.x+(i-1)*140,150,750),q=i%2?-d0:d0;mk(c-q*170,6,c+q*170,FLOOR,i*.42)}}
 else{const o2=(cx<450?1:-1)*280;mk(cx-sl*170,6,cx+sl*170,FLOOR);mk(cx+o2-sl*170,6,cx+o2+sl*170,FLOOR,.2)}   /* hai vết song song, luôn chừa hành lang giữa */
}
function drawVoid(b){
 const vd=b.vd,at=b.d.atlas,C=b.d.fw||192,f=b.fr||0;
 ctx.save();
 if(vd&&vd.tp>0){   /* Cổng Không Gian: đóng ở chỗ cũ, mở ở chỗ mới */
  const o=vd.tp>.3?(vd.tp-.3)/.25:0,n=vd.tp<.45?clamp((.45-vd.tp)/.3,0,1):0;
  ctx.lineWidth=3;ctx.strokeStyle='#c084fc';ctx.shadowColor='#a855f7';ctx.shadowBlur=16;
  if(o>0){ctx.globalAlpha=o;ctx.beginPath();ctx.ellipse(vd.ox,vd.oy,22+40*o,52*o+10,0,0,7);ctx.stroke()}
  if(n>0){ctx.globalAlpha=n;ctx.beginPath();ctx.ellipse(vd.gx,vd.gy,22+36*n,52*n+10,0,0,7);ctx.stroke()}
  ctx.shadowBlur=0}
 ctx.translate(b.x,b.y+Math.sin(b.t*2.6)*5);
 const sq=1+Math.sin(b.t*5)*.035;ctx.scale(sq,2-sq);   /* dập dềnh vô định hình */
 ctx.globalAlpha=clamp(b.vis===undefined?1:b.vis,0,1);
 if(at&&at.complete&&at.naturalWidth){ctx.imageSmoothingEnabled=false;
  if(b.enr&&Math.floor(G.t*14)%5===0)ctx.translate(rnd(-4,4),0);   /* nhiễu khi nổi giận */
  ctx.drawImage(at,(f%6)*C,Math.floor(f/6)*C,C,C,-C/2,-C/2,C,C)}
 else{ctx.shadowColor=b.d.c;ctx.shadowBlur=b.enr?40:22;ctx.fillStyle=b.hit>0?'#fff':b.d.c;ctx.globalAlpha*=.85;ctx.beginPath();ctx.arc(0,0,48,0,7);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.font='56px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.d.e,0,4)}
 ctx.restore();
}
function drawVdCorpse(){
 const c=G.vdCorpse,d=BOSSES.void,at=d&&d.atlas;if(!c||!at||!at.complete||!at.naturalWidth)return;
 const C=d.fw||192,k=clamp(c.t/1.4,0,1);
 ctx.save();ctx.globalAlpha=k;ctx.imageSmoothingEnabled=false;ctx.drawImage(at,5*C,C,C,C,c.x-C/2,c.y-C/2+30*(1-k),C,C);ctx.restore();
}
function bossPhase(b,np){
 b.pz=np;G.bullets=G.bullets.filter(x=>x.type==='heart');G.cuts=[];if(np===2)G.poly=null;
 b.stun=1.5;b.tp=0;b.cdw=2.4;P.inv=Math.max(P.inv,1.8);G.flash=.6;G.shake=.5;
 banner(np===2?'⚡ PHA 2 — LƯỚI QUÉT XUẤT HIỆN!':'🔥 PHA 3 — KHỐI HÌNH SỤP ĐỔ!');G.bannerT=3;
 burstParts(b.x,b.y,np===2?'#67e8f9':'#f87171',40);beep(np===2?300:180,.5,.1,'sawtooth');
}
function cubeAI(b,dt){
 const r=G.round,sp=b.enr?.7:1;b.ph=(b.ph||0)+dt;b.ct=Math.max(0,(b.ct||0)-dt);
 if(b.t<1.2){b.y=Math.min(110,b.y+160*dt);b.vis=1;b.fr=0;return}
 if(b.stun>0){b.stun-=dt;b.vis=1;b.fr=17;return}
 if(b.tp>0){b.tp-=dt;b.vis=b.tp>.25?(b.tp-.25)*4:(.25-b.tp)*4;
  if(b.tp<=.25&&!b.moved){b.moved=true;b.x=rnd(200,700);b.y=rnd(105,175)}
  b.fr=b.tp>.25?9:10;if(b.tp<=0){b.tp=0;b.vis=1;cubeCast(b)}return}
 b.vis=1;b.cdw=(b.cdw===undefined?1.2:b.cdw)-dt;
 b.fr=b.hit>0?17:b.ct>0?b.pose:((b.enr||(b.pz||1)>=3)?[19,7,20,8,21,23][Math.floor(b.ph*10)%6]:[0,1,2,3,4,5,6,0,1,2,3,4,5,6,7,8][Math.floor(b.ph*8)%16]);
 if(b.cdw<=0){const pz=(b.pz||1)-1;b.cdw=Math.max(2.1,3.6-.18*r)*sp*[1,.78,.62][pz];b.tp=[.5,.4,.33][pz];b.moved=false}
}
function cubeCast(b){
 const r=G.round;let ch;
 /* Phân tầng theo vòng + combo trong thiết kế: 1–2 đơn chiêu · 3 chồng 2 · 4–5 thêm đa giác · 6+ chồng 3 */
 if(r<=2)ch=[pick(['ghost','swell','bounce','grid'])];
 else if(r===3)ch=pick([['grid','swell'],['bounce','ghost'],['swell','ghost'],['grid','bounce']]);
 else if(r<=5)ch=pick([['grid','swell'],['poly','bounce'],['poly','ghost'],['swell','bounce'],['grid','ghost']]);
 else ch=pick([['grid','swell','ghost'],['poly','bounce','ghost'],['grid','bounce','swell'],['poly','grid','ghost'],['poly','swell','bounce']]);
 const pz=b.pz||1;
 if(pz>=2){
  if(!ch.includes('sweep')&&Math.random()<(pz===2?.65:.85))ch.push('sweep');
  if(ch.includes('sweep'))ch=ch.filter(k=>k!=='grid'&&k!=='swell');   /* đòn quét có cột an toàn riêng: không chồng lưới/phình to để khỏi bịt cột đó */
  if(pz>=3&&!G.poly&&!ch.includes('poly'))ch.push('poly');
  if(ch.length>3)ch.splice(0,ch.length-3);
 }
 /* Giới hạn độ dày: vòng cao không chồng quá nhiều đạn trên màn hình */
 if(r>=9&&ch.length>2)ch.splice(0,ch.length-2);
 if(G.bullets.length>150)ch=ch.slice(0,1);
 const sf=pz>=3?1.12:1;
 b.ct=.7;
 for(const k of ch){
  if(k==='ghost'){b.pose=13;const m=2+Math.min(4,Math.floor(r/2))+(pz>=2?1:0),a=Math.atan2(P.y-ph()/2-b.y,P.x-b.x),v=(200+r*8)*sf;
   for(let i=0;i<m;i++){const q=a+(i-(m-1)/2)*.24;G.bullets.push({type:'bghost',x:b.x,y:b.y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,r:10,s:i%3,age:0})}}
  else if(k==='swell'){b.pose=18;
   /* Chuỗi cầu nhỏ báo trước (chưa gây sát thương) rồi phình to bịt lối; luôn chừa 1 khe người chơi kịp tới */
   const cols=r<=2?3:4,mx=30+Math.min(6,r),tel=Math.max(.55,.95-.04*r),gs=70+Math.min(40,r*5);
   const slots=(r<=2?[-1,1]:[-2,-1,1,2]).filter(i=>{const x=P.x+i*68;return x>=WL+24&&x<=WR-24}),gap=slots.length?pick(slots):0;
   for(let i=-cols;i<=cols;i++){const x=P.x+i*68;if(i===gap||x<WL||x>WR)continue;G.bullets.push({type:'bswell',x,y:FLOOR-36,vx:0,vy:0,r:6,age:0,mx,tel,gs,noHit:true})}}
  else if(k==='bounce'){b.pose=15;const m=Math.min(3,1+Math.floor(r/4))+(pz>=3?1:0),v=(270+r*8)*sf;
   for(let i=0;i<m;i++){const a=rnd(.5,2.6);G.bullets.push({type:'bbounce',x:b.x,y:b.y,vx:Math.cos(a)*v*(Math.random()<.5?1:-1),vy:Math.sin(a)*v,r:11,age:0})}}
  else if(k==='grid'){b.pose=13;
   const c=(r<=2?3:r===3?5:Math.min(10,6+Math.floor(r/3)))+(pz>=3?2:0),px=clamp(Math.floor(P.x/100),0,8),py=clamp(Math.floor((FLOOR-1-(P.y-ph()/2))/100),0,3);
   const cells=[[px,py]];if(py>0)cells.push([px,0]);
   const sd=[-1,1].filter(s2=>px+s2>=0&&px+s2<=8),safe=px+(sd.length?pick(sd):0);/* luôn chừa 1 cột bên cạnh để thoát */
   let guard=0;while(cells.length<c&&guard++<80){const a=[Math.floor(rnd(0,9)),Math.floor(rnd(0,4))];if(a[0]===safe||cells.some(q=>q[0]===a[0]&&q[1]===a[1]))continue;cells.push(a)}
   G.cuts=(G.cuts||[]).concat(cells.map(q=>({x:q[0]*100,y:FLOOR-100*(q[1]+1),t:2,f:0})))}
  else if(k==='poly'){b.pose=16;G.poly={k:pick(['tri','hex','circ']),t:6}}
  else if(k==='sweep'){b.pose=13;
   /* Lưới Quét: cả hàng ô nổ lần lượt từ một đầu; chừa cột an toàn gần người chơi. Pha 3 phủ 2 tầng nên nhảy cũng không thoát */
   G.cuts=G.cuts||[];const pc=clamp(Math.floor(P.x/100),0,8),dir=Math.random()<.5?1:-1,near=[];
   for(let c=Math.max(0,pc-3);c<=Math.min(8,pc+3);c++)near.push(c);
   const safe=new Set([pick(near)]);if(pz===2)safe.add(pick(near));
   const rows=pz>=3?[0,1]:[0];
   for(let c=0;c<9;c++){if(safe.has(c))continue;const k2=dir>0?c:8-c;for(const rw of rows)G.cuts.push({x:c*100,y:FLOOR-100*(rw+1),t:1.5+k2*.15,f:0})}}
 }
}
function drawCube(){
 if(G.poly&&G.boss&&!G.boss.dead){ctx.save();ctx.fillStyle='rgba(0,0,0,.82)';ctx.strokeStyle='#e5e7eb';ctx.lineWidth=2;
  for(let y=0;y<FLOOR;y+=10){const hw=Math.min(430,polyHW(y+5));ctx.fillRect(0,y,450-hw,10);ctx.fillRect(450+hw,y,450-hw,10)}
  for(const sd of[-1,1]){ctx.beginPath();for(let y=0;y<=FLOOR;y+=10){const x=450+sd*Math.min(430,polyHW(y));y?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}ctx.restore()}
 for(const c of G.cuts||[]){ctx.save();const w=c.t>0,a=w?.18+.18*Math.sin(G.t*18):.7*Math.max(0,c.f/.25);
  ctx.fillStyle=w?`rgba(239,68,68,${a})`:`rgba(255,255,255,${a})`;ctx.fillRect(c.x,c.y,100,100);ctx.strokeStyle=w?'#ef4444':'#fff';ctx.strokeRect(c.x+1,c.y+1,98,98);ctx.restore()}
}
function drawDark(){if(!(G.dark>0))return;ctx.save();ctx.globalAlpha=Math.min(.5,G.dark*.45);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=.5;
 for(let i=0;i<120;i++){ctx.fillStyle=Math.random()<.5?'#fff':'#6b7280';ctx.fillRect(rnd(0,W),rnd(0,H),rnd(2,14),2)}ctx.restore()}
/* ============ HUYỀN VŨ (boss map Quy Khư Chi Hải, ai: "tortoise") ============
   Rùa Đen + Huyền Xà. Nội tại: giảm 30% sát thương nhận.
   Thủ Hộ (3 lớp khiên + hồi nhẹ) · Thủy Triều (sóng tròn: cung ĐẬM = đẩy+sát thương, cung NHẠT = an toàn)
   Quy Khư (hút 6s, 3s đầu giảm thêm 20% = 50%, cuối nổ đẩy lùi) · Trọng Thủy (giọt nước lơ lửng, kích hoạt thì rơi hết)
   Huyền Xà (bắn đạn độc / cường hóa chiêu bằng độc 8s) · Combo: Quy Khư → Xà chặn đường lui + Trọng Thủy → nổ → Thủy Triều
   Khung hình (img/bosses/abyss.png, ô 192px, 6 cột): 0 đứng 1 đứng2 2 khiên 3 Trọng Thủy 4 Xà bắn 5 Xà cường hóa 6 hút 7 nổ 8 sóng 9 trúng đòn 10 choáng 11 gục */
const TT_N={guard:'🛡️ THỦ HỘ',tide:'🌊 THỦY TRIỀU',pull:'🌀 QUY KHƯ',drop:'💧 TRỌNG THỦY',snake:'🐍 HUYỀN XÀ',buff:'🐍 XÀ CƯỜNG HÓA',combo:'🌀 QUY KHƯ · COMBO'};
const TT_FR={guard:2,tide:8,pull:6,drop:3,snake:4,buff:5,combo:6};
function ttHurt(b,d){hurt(d);if(b.tt&&b.tt.pz>0&&!G.imm.poison){P.poison.push(7.5);popText('☠️ Độc Huyền Xà',P.x,P.y-ph()-24,'#a3e635')}}
function tortHit(b,s){
 const tt=b.tt;if(!tt)return;
 if(tt.shl>0){if(s.pierce)b.hp-=s.dmg*.3*(1-ttDR(b));else{tt.shl--;burstParts(s.x,s.y,'#67e8f9',8);popText('🛡️',s.x,s.y-10,'#67e8f9')}}
 else b.hp-=s.dmg*(1-ttDR(b));
}
function ttDR(b){const tt=b.tt;if(!tt||tt.m==='dizzy')return 0;return .3+(tt.pullT>0&&tt.pullT>3?.2:0)}
function ttDrops(b){const tt=b.tt;while(tt.drops.length<(G.round>=7?9:7)){tt.drops.push({x:rnd(WL+50,WR-50),y:rnd(70,190),by:0,ph:rnd(0,6.28),fall:false,vy:0})}}
function ttRing(b,sp,off,warn){b.tt.rings.push({R:30,sp,off,hit:false,warn:warn||0})}
function ttFan(b,tx,n,sp,sprd){const a=Math.atan2(P.y-ph()/2-(b.y-20),tx-b.x);for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*sprd;G.bullets.push({type:'venom',x:b.x,y:b.y-20,vx:Math.cos(q)*sp,vy:Math.sin(q)*sp,r:9})}beep(260,.1,.05,'square')}
function ttDropGo(b){const tt=b.tt;for(const d of tt.drops)if(!d.fall){d.fall=true;d.vy=60+Math.random()*60}beep(140,.2,.06,'sine')}
function ttKnock(dir,v){P.kb=dir*v}
const TT_ACT={
 guard(b,a,dt){const tt=b.tt;if(a.t<.4)return false;if(!a.s){a.s=1;tt.shl=3;b.hp=Math.min(b.max,b.hp+b.max*.025);burstParts(b.x,b.y,'#67e8f9',22);beep(520,.15,.06,'triangle');popText('🛡️ Thủ Hộ',b.x,b.y-90,'#67e8f9')}return a.t>1.2},
 tide(b,a,dt,r){const n=r>=8?4:r>=5?3:2;if(a.t<0)return false;if(!a.c)a.c=0;if(a.t>=a.c*.95&&a.c<n){ttRing(b,200+r*5,a.c*.5+rnd(0,1));a.c++;beep(180,.12,.06,'sine')}return a.c>=n&&a.t>n*.95+.5},
 drop(b,a,dt){if(a.t<.7){for(const d of b.tt.drops)d.shk=1;return false}if(!a.s){a.s=1;ttDropGo(b)}return a.t>1.2},
 snake(b,a,dt,r){if(!a.s&&a.t>=0){a.s=1;const tx=P.x+(P.x<b.x?-1:1)*120;ttFan(b,tx,r>=6?5:3,250+r*6,.2)}if(a.t>=.6&&!a.s2){a.s2=1;ttFan(b,P.x,3,280+r*6,.16)}return a.t>1},
 buff(b,a,dt){if(a.t>=.3&&!a.s){a.s=1;b.tt.pz=8;burstParts(b.x,b.y,'#a3e635',24);beep(200,.2,.06,'sawtooth');popText('🐍 Độc hóa',b.x,b.y-90,'#a3e635')}return a.t>1},
 pull(b,a,dt,r){const tt=b.tt;
  if(!a.s){a.s=1;tt.pullT=6;G.shake=Math.max(G.shake,.3);beep(110,.5,.08,'sine')}
  tt.pullT-=dt;
  if(G.mode==='playing'&&!(P.dash>0)&&!P.lo_stable){const d=b.x-P.x;P.x+=Math.sign(d)*Math.min(Math.abs(d),150+r*3)*dt}
  if(a.snk&&a.t>=2&&!a.k1){a.k1=1;const tx=P.x+(P.x<b.x?-1:1)*140;ttFan(b,tx,r>=6?5:3,250+r*6,.2)}
  if(a.snk&&a.t>=3.4&&!a.k2){a.k2=1;ttFan(b,P.x+(P.x<b.x?-1:1)*140,3,280+r*6,.22)}
  if(a.snk&&a.t>=3.2&&!a.k3){a.k3=1;ttDropGo(b)}
  if(tt.pullT<=0){tt.pullT=0;tt.boom={t:0};G.shake=Math.max(G.shake,.6);beep(70,.5,.12,'sawtooth');
   const dx=P.x-b.x;if(G.mode==='playing'&&Math.hypot(dx,(P.y-ph()/2)-b.y)<260){ttHurt(b,dmgOf(r));ttKnock(dx>=0?1:-1,900)}
   if(a.snk)for(let i=0;i<3;i++)ttRing(b,210+r*5,i*.55,0);
   return true}
  return false}
};
function tortoiseAI(b,dt){
 if(G.timeStop>0)return;
 const r=G.round;
 if(!b.tt){b.hp*=.88;b.max*=.88;b.barMax*=.88;b.tt={m:'in',t:0,q:[],qi:0,act:{t:0},last:'',rings:[],drops:[],shl:0,pullT:0,pz:0,boom:null,fr:0,dest:450,cd:0};ttDrops(b)}
 const tt=b.tt;b.hr=62;tt.t-=dt;b.vis=1;tt.pz=Math.max(0,tt.pz-dt);
 if(P.kb){P.x=clamp(P.x+P.kb*dt,WL+14,WR-14);P.kb*=Math.max(0,1-6*dt);if(Math.abs(P.kb)<20)P.kb=0}
 if(tt.boom){tt.boom.t+=dt;if(tt.boom.t>.7)tt.boom=null}
 /* giọt nước lơ lửng / rơi */
 for(const d of tt.drops){d.ph+=dt*2;
  if(!d.fall){d.by=Math.sin(d.ph)*6}
  else{d.vy+=620*dt;d.y+=d.vy*dt;
   if(G.mode==='playing'&&Math.hypot(d.x-P.x,d.y-(P.y-ph()/2))<11+pw()/2+4){d.gone=1;ttHurt(b,dmgOf(r));burstParts(d.x,d.y,'#38bdf8',10)}
   else if(d.y>=FLOOR-6){d.gone=1;burstParts(d.x,FLOOR-6,'#38bdf8',6)}}}
 const had=tt.drops.length;tt.drops=tt.drops.filter(d=>!d.gone);
 if(tt.drops.length<had)tt.rf=(tt.rf||0)+0;
 tt.rfT=(tt.rfT||0)-dt;if(tt.drops.length===0&&tt.rfT<=0&&!tt.drops.some(d=>d.fall)){tt.rfT=2.5}
 if(tt.rfT<=0&&tt.rfT>-1&&tt.drops.length===0){ttDrops(b);tt.rfT=0}
 /* vòng sóng thủy triều */
 for(const q of tt.rings){if(q.off>0){q.off-=dt;continue}q.R+=q.sp*dt;
  if(!q.hit&&G.mode==='playing'){const cx=b.x,cy=b.y,px=P.x-cx,py=(P.y-ph()/2)-cy,dd=Math.hypot(px,py);
   if(Math.abs(dd-q.R)<16+pw()/2){const ang=Math.atan2(py,px),sec=Math.floor((((ang-q.rot)%6.2832+6.2832)%6.2832)/(6.2832/6));
    if(sec%2===0){q.hit=true;ttHurt(b,dmgOf(r));ttKnock(px>=0?1:-1,520)}}}}
 tt.rings=tt.rings.filter(q=>q.R<1100);
 for(const q of tt.rings)if(q.rot===undefined)q.rot=Math.random()*6.2832;
 const hov=()=>{b.y+=((FLOOR-58+Math.sin(G.t*1.6)*3)-b.y)*Math.min(1,4*dt)};
 if(tt.m==='in'){b.y=Math.min(FLOOR-58,b.y+300*dt);if(b.t>1.4){tt.m='wait';tt.t=.9}tt.fr=0}
 else if(tt.m==='wait'){hov();b.x+=(tt.dest-b.x)*Math.min(1,1.5*dt);tt.fr=Math.floor(G.t*1.6)%2;
  if(tt.t<=0){let q;const L=tt.last,ks=['tide','drop','snake'];if(r>=2)ks.push('pull');if(tt.shl<=0)ks.push('guard','guard');if(r>=3)ks.push('buff');
   const roll=Math.random();
   if(r>=3&&roll<(r>=5?.4:.28)&&tt.last!=='combo')q=['combo'];
   else{do{q=[pick(ks)]}while(q[0]===L&&ks.length>1);if(r>=5&&Math.random()<.3&&q[0]!=='combo'){const c2=pick(['tide','snake','drop']);if(c2!==q[0]&&q[0]!=='guard')q.push(c2)}}
   tt.last=q[0];tt.q=q;tt.qi=0;tt.m='tel';tt.t=(r>=4?.8:1)*(b.enr?.78:1);tt.dest=rnd(300,600)}}
 else if(tt.m==='tel'){hov();tt.fr=TT_FR[tt.q[0]];if(tt.t<=0){tt.m='cast';tt.qi=0;tt.act={t:0};if(tt.q[0]==='tide')tt.act.t=-.2;if(tt.q[0]==='combo'){tt.act.snk=1}}}
 else if(tt.m==='cast'){hov();const k=tt.q[tt.qi],a=tt.act;a.t+=dt;const key=k==='combo'?'pull':k;
  const done=TT_ACT[key](b,a,dt,r);tt.fr=key==='pull'&&tt.boom?7:TT_FR[k];
  if(done){if(k==='pull'||k==='combo'){tt.m='dizzy';tt.t=k==='combo'?1.5:1.8;tt.fr=10}
   else{tt.qi++;if(tt.qi<tt.q.length)tt.act={t:-.3};else{tt.m='wait';tt.t=Math.max(.9,2-.07*r)*(b.enr?.75:1)}}}}
 else if(tt.m==='dizzy'){tt.fr=10;if(tt.boom)tt.fr=7;if(tt.t<=0){tt.m='wait';tt.t=.8}}
 if(tt.pullT>0&&tt.m!=='cast')tt.pullT=0;
 b.fr=b.hit>0?9:tt.fr;
}
function drawTortoise(b){
 const tt=b.tt;if(!tt)return;
 /* giọt nước */
 for(const d of tt.drops){ctx.save();ctx.translate(d.x+(d.shk?Math.sin(G.t*60)*2:0),d.y+(d.fall?0:d.by));
  ctx.shadowColor='#38bdf8';ctx.shadowBlur=d.fall?14:8;ctx.fillStyle=d.fall?'#0369a1':'rgba(125,211,252,.85)';ctx.strokeStyle='#e0f2fe';ctx.lineWidth=1.5;
  if(d.fall){ctx.globalAlpha=.35;ctx.fillStyle='#38bdf8';ctx.fillRect(-2,-Math.min(60,d.vy*.12)-10,4,Math.min(60,d.vy*.12));ctx.globalAlpha=1;ctx.fillStyle='#0369a1'}
  ctx.beginPath();ctx.moveTo(0,-11);ctx.quadraticCurveTo(9,2,0,10);ctx.quadraticCurveTo(-9,2,0,-11);ctx.fill();ctx.stroke();ctx.restore()}
 /* vòng sóng: cung đậm nguy hiểm / cung nhạt an toàn */
 for(const q of tt.rings){if(q.off>0)continue;ctx.save();ctx.translate(b.x,b.y);
  for(let i=0;i<6;i++){const a0=q.rot+i*Math.PI/3,a1=a0+Math.PI/3;ctx.beginPath();ctx.arc(0,0,q.R,a0,a1);
   if(i%2===0){ctx.strokeStyle='#082f49';ctx.shadowColor='#0ea5e9';ctx.shadowBlur=14;ctx.lineWidth=22;ctx.globalAlpha=.9;ctx.stroke();ctx.strokeStyle='#38bdf8';ctx.lineWidth=3;ctx.shadowBlur=0;ctx.stroke()}
   else{ctx.strokeStyle='#cffafe';ctx.lineWidth=5;ctx.globalAlpha=.4;ctx.stroke()}}
  ctx.restore()}
 const at=b.d.atlas;ctx.save();ctx.translate(b.x,b.y);
 /* hút Quy Khư */
 if(tt.pullT>0){ctx.save();ctx.translate(0,0);const k=tt.pullT/6;
  for(let i=0;i<4;i++){const ph=(G.t*1.2+i/4)%1,R=330*(1-ph)+30;ctx.globalAlpha=.55*ph;ctx.strokeStyle=i%2?'#a5f3fc':'#312e81';ctx.lineWidth=3+ph*3;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke()}
  ctx.globalAlpha=.8;ctx.strokeStyle='#c4b5fd';ctx.shadowColor='#8b5cf6';ctx.shadowBlur=12;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,76,-Math.PI/2,-Math.PI/2+6.283*(1-k));ctx.stroke();
  if(tt.pullT>3){ctx.globalAlpha=.25+.1*Math.sin(G.t*10);ctx.fillStyle='#a78bfa';ctx.beginPath();ctx.arc(0,0,88,0,7);ctx.fill()}
  if(tt.pullT<1.2){ctx.globalAlpha=.3+.3*Math.sin(G.t*30);ctx.strokeStyle='#ef4444';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,260,0,7);ctx.stroke()}
  ctx.restore()}
 if(tt.boom){const k=tt.boom.t/.7;ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle='#e0f2fe';ctx.shadowColor='#38bdf8';ctx.shadowBlur=20;ctx.lineWidth=18*(1-k)+2;ctx.beginPath();ctx.arc(0,0,40+k*240,0,7);ctx.stroke();ctx.globalAlpha=(1-k)*.4;ctx.fillStyle='#bae6fd';ctx.beginPath();ctx.arc(0,0,40+k*240,0,7);ctx.fill();ctx.restore()}
 /* báo trước thủy triều: hiện cung đậm/nhạt quanh boss */
 if(tt.m==='tel'&&tt.q[0]==='tide'){ctx.save();ctx.globalAlpha=.5+.3*Math.sin(G.t*14);for(let i=0;i<6;i++){ctx.strokeStyle=i%2?'#cffafe':'#0c4a6e';ctx.lineWidth=i%2?4:10;ctx.beginPath();ctx.arc(0,0,92,i*Math.PI/3,(i+1)*Math.PI/3);ctx.stroke()}ctx.restore()}
 if(tt.m==='tel'){const k=tt.q[0],c=k==='snake'||k==='buff'?'#a3e635':k==='guard'?'#67e8f9':k==='pull'||k==='combo'?'#a78bfa':'#38bdf8';ctx.globalAlpha=.18+.1*Math.sin(G.t*14);ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,100,0,7);ctx.fill();
  ctx.globalAlpha=1;ctx.font='bold 15px Segoe UI,Arial';ctx.textAlign='center';ctx.shadowColor=c;ctx.shadowBlur=10;ctx.fillStyle=c;ctx.fillText(TT_N[k],0,-112)}
 /* khiên */
 for(let i=0;i<tt.shl;i++){ctx.save();ctx.globalAlpha=.55;ctx.strokeStyle='#67e8f9';ctx.shadowColor='#22d3ee';ctx.shadowBlur=12;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-4,84+i*10,Math.PI*1.05,Math.PI*1.95+(i%2?.0:.0));ctx.stroke();ctx.beginPath();ctx.arc(0,-4,84+i*10,0,Math.PI);ctx.stroke();ctx.restore()}
 /* độc */
 if(tt.pz>0){ctx.save();for(let i=0;i<6;i++){const ph=(G.t*.9+i/6)%1,a=i*1.05+G.t;ctx.globalAlpha=.7*(1-ph);ctx.fillStyle=i%2?'#a3e635':'#7e22ce';ctx.beginPath();ctx.arc(Math.cos(a)*50,-20-ph*80+Math.sin(a)*10,4+ph*3,0,7);ctx.fill()}ctx.restore()}
 ctx.globalAlpha=1;ctx.shadowColor=tt.pz>0?'#a3e635':b.enr?'#f87171':'#22d3ee';ctx.shadowBlur=tt.pz>0?22:b.enr?20:12;
 if(at&&at.complete&&at.naturalWidth){const f=b.fr||0,D=208;ctx.drawImage(at,(f%6)*192,Math.floor(f/6)*192,192,192,-D/2,-104.5,D,D)}
 else{ctx.fillStyle='#0e7490';ctx.beginPath();ctx.arc(0,0,50,0,7);ctx.fill();ctx.font='48px serif';ctx.textAlign='center';ctx.fillText('🐢',0,16)}
 ctx.restore();
}
/* ============ TRÙNG VƯƠNG (boss map Trùng Sào, ai: "bugking") ============
   Không đổi pha theo máu mà TIẾN HÓA theo thời gian kể từ khi vào trận (mốc ở BK_EVO, đổi số để chỉnh nhịp):
   0 Ấu Trùng (0–10s): chỉ chạy rất nhanh, né người chơi, KHÔNG gây sát thương · 1 Thiếu Niên (10–20s): có cánh + giáp (nhận 75% sát thương), bay lượn nhanh, vẫn không gây sát thương
   2 Trưởng Thành (20–25s): mọc tay chân, gây sát thương khi va chạm, nhảy vồ · 3 Đỉnh Phong (từ 25s): đủ 5 kỹ năng cường hóa tự thân.
   5 kỹ năng (tạo buff trên boss, có thể chồng/combo): Phòng Ngự (nhận 35% sát thương) · Tấn Công (sát thương x1.5, vồ xuống tạo sóng xung kích) · Tốc Độ (x1.6, thêm đòn lao thẳng)
     Hồi Phục (nằm kén ~2.8s hồi máu; bắn đủ ~6% máu để phá kén làm boss choáng) · Cuồng Bạo (7s: mất dần máu, tốc độ/nhịp x1.8, sát thương x1.5, hết hạn thì kiệt sức).
   Combo liên kết: Xung Phong Lửa (Tấn Công+Tốc Độ: lao thẳng để lại vệt lửa) · Kén Hổ Phách (Phòng Ngự+Hồi Phục: hồi nhanh x1.5, kén cứng gấp đôi) · Giáp Gai (Phòng Ngự+Tấn Công: cứ 3 phát bắn trúng thì bắn gai trả đũa)
     Huyết Nộ (Tấn Công+Cuồng Bạo: sóng xung kích kép) · Cuồng Phong (Tốc Độ+Cuồng Bạo: gần như không nghỉ giữa các cú vồ).
   Tơ dính, giọt axit và ấu trùng ven sàn là cơ chế sẵn có của map Trùng Sào (envHazardTick) nên tự kết hợp với boss.
   Sprite img/bosses/nest.png (ô 256px, 6×2): 0 ấu trùng · 1 thiếu niên · 2 trưởng thành (vồ/lao) · 3 đỉnh phong · 4 phòng ngự · 5 tấn công · 6 tốc độ · 7 hồi phục (kén) · 8 cuồng bạo · 9 trúng đòn · 10 choáng · 11 gục */
const BK_EVO=[10,20,25];
const BK_N=['Ấu Trùng','Thiếu Niên','Trưởng Thành','Đỉnh Phong'];
const BK_SK={def:{n:'🛡️ Cường Hóa Phòng Ngự',c:'#fbbf24',fr:4,d:8,cd:11},atk:{n:'🔥 Cường Hóa Tấn Công',c:'#f97316',fr:5,d:8,cd:10},
 spd:{n:'💨 Cường Hóa Tốc Độ',c:'#67e8f9',fr:6,d:7,cd:10},heal:{n:'💚 Hồi Phục',c:'#4ade80',fr:7,d:0,cd:15},ber:{n:'🩸 Cuồng Bạo',c:'#ef4444',fr:8,d:7,cd:18}};
const BK_ICON={def:'🛡️',atk:'🔥',spd:'💨',heal:'💚',ber:'🩸'};
const BK_COMBO={'atk+spd':'🔥💨 XUNG PHONG LỬA','def+heal':'🛡️💚 KÉN HỔ PHÁCH','atk+def':'🛡️🔥 GIÁP GAI','def+spd':'🛡️💨 THIẾT KỴ','atk+ber':'🔥🩸 HUYẾT NỘ','ber+spd':'🩸💨 CUỒNG PHONG','atk+def+spd':'⚔️ TRÙNG VƯƠNG TRẤN','atk+def+heal':'🛡️🔥💚 TỔ MẪU HỘ VỆ'};
function bkInit(b){b.bk={st:0,t:0,evo:0,from:0,dir:1,mt:0,cd:0,m:'walk',fy:-60,bf:{def:0,atk:0,spd:0,heal:0,ber:0},cool:{def:0,atk:0,spd:0,heal:0,ber:0},
 q:[],qi:0,sc:1.6,exh:0,berOn:false,heal:null,healPend:false,thorn:0,lx:450,x0:450,T:.55,trail:[],tt:0,tfx:0}}
function bkMul(b){const f=b.bk.bf;return{spd:(f.spd>0?1.6:1)*(f.ber>0?1.8:1),dmg:(f.atk>0?1.5:1)*(f.ber>0?1.5:1),take:(f.def>0?.35:1)*(f.ber>0?.75:1)}}
function bkDmg(b){const base=dmgOf(G.round),m=bkMul(b).dmg;return Math.min(base+2,Math.max(base,Math.ceil(base*m-.001)))}
function bkHit(b,s){
 const bk=b.bk;if(!bk){b.hp-=s.dmg;return}
 if(bk.evo>0){b.hp-=s.dmg*.3;return}                       /* đang lột xác: lớp kén bảo vệ */
 let m=bkMul(b).take;if(bk.st===0)m*=.8;if(bk.st===1)m*=.75;if(bk.heal)m*=.6;
 b.hp-=s.dmg*m;
 if(bk.heal){bk.heal.dmg+=s.dmg;if(bk.heal.dmg>=b.max*(bk.bf.def>0?.12:.06))bkBreakCocoon(b)}
 if(bk.bf.def>0&&bk.bf.atk>0){bk.thorn++;if(bk.thorn%3===0)bkThorns(b)}       /* Giáp Gai */
}
function bkBreakCocoon(b){const bk=b.bk;bk.heal=null;bk.m='stun';bk.mt=1.1;popText('💥 Phá kén!',b.x,b.y-100,'#fde68a');burstParts(b.x,b.y,'#4ade80',26);G.shake=Math.max(G.shake,.3);beep(200,.2,.08,'square')}
function bkThorns(b){const a0=Math.atan2(P.y-ph()/2-b.y,P.x-b.x);for(let i=-1;i<=1;i++){const a=a0+i*.22;G.bullets.push({type:'bkthorn',x:b.x,y:b.y-20,vx:Math.cos(a)*360,vy:Math.sin(a)*360,r:6,age:0,dmg:Math.max(1,dmgOf(G.round)),noHit:true})}
 popText('🌵 Gai!',b.x,b.y-100,'#fca5a5');beep(600,.1,.05,'square')}
function bkWave(b,d){G.bullets.push({type:'bkwave',x:b.x+d*30,y:FLOOR-24,vx:d*(380+G.round*10),vy:0,r:0,age:0,dmg:bkDmg(b),noHit:true})}
function bkEvolve(b,st){
 const bk=b.bk;bk.from=bk.st;bk.st=st;bk.evo=.95;bk.m='walk';bk.mt=.8;bk.sc=1.6;bk.heal=null;bk.healPend=false;
 banner('🐛 TIẾN HÓA: '+BK_N[st].toUpperCase()+(st===3?' — TRÙNG VƯƠNG BUNG SỨC!':''));G.bannerT=2.6;G.flash=.4;G.shake=Math.max(G.shake,.35);
 burstParts(b.x,b.y,'#fbbf24',34);burstParts(b.x,b.y,'#fff',14);beep(st===3?150:260,.5,.09,'sawtooth');
}
function bkChoose(b){
 const r=G.round,bk=b.bk,hp=b.hp/b.max,cl=bk.cool;
 const ok=k=>cl[k]<=0&&(k!=='heal'||(hp<.7&&r>=3))&&(k!=='ber'||(hp>.4&&r>=4));
 const C=[],add=a=>{if(a.every(ok))C.push(a)};
 for(const k of['def','atk','spd'])add([k]);add(['heal']);
 if(r>=4){add(['atk','spd']);add(['def','heal']);add(['atk','def']);add(['def','spd'])}
 if(r>=6){add(['atk','ber']);add(['spd','ber'])}
 if(r>=8){add(['def','atk','spd']);add(['atk','def','heal'])}
 const multi=C.filter(a=>a.length>1),pool=multi.length&&Math.random()<.65?multi:C;
 return pool.length?pick(pool).slice():null}
function bkCast(b,k){
 const bk=b.bk,S=BK_SK[k];
 popText(S.n,b.x,b.y-112,S.c);burstParts(b.x,b.y,S.c,20);G.shake=Math.max(G.shake,.12);
 beep({def:330,atk:200,spd:520,heal:440,ber:110}[k]||300,.25,.08,'sawtooth');
 bk.cool[k]=S.cd+S.d;
 if(k==='heal')bk.healPend=true;else bk.bf[k]=S.d;
}
function bugkingAI(b,dt){
 if(G.timeStop>0)return;
 if(!b.bk)bkInit(b);const bk=b.bk,r=G.round,f=bk.bf;
 b.vis=1;b.face=b.face||1;
 /* vào trận: ấu trùng rơi từ trần xuống */
 if(b.t<1.4){bk.fy=Math.min(FLOOR,bk.fy+(b.t<.2?0:640)*dt);b.fy=bk.fy;b.y=b.fy-24;b.fr=0;b.hr=32;return}
 bk.t=b.t-1.4;
 for(const k in f)f[k]=Math.max(0,f[k]-dt);for(const k in bk.cool)bk.cool[k]=Math.max(0,bk.cool[k]-dt);
 bk.cd=Math.max(0,bk.cd-dt);
 const st=bk.t>=BK_EVO[2]?3:bk.t>=BK_EVO[1]?2:bk.t>=BK_EVO[0]?1:0;
 if(st>bk.st)bkEvolve(b,st);
 /* Cuồng Bạo: mất dần máu (không tự chết), hết hạn thì kiệt sức */
 if(f.ber>0){if(b.hp>b.max*.15)b.hp-=b.max*.032*dt;bk.berOn=true}else if(bk.berOn){bk.berOn=false;bk.exh=1.2}
 if(bk.w2>0){bk.w2-=dt;if(bk.w2<=0){bkWave(b,-1);bkWave(b,1)}}
 G.bkFire=(G.bkFire||[]).filter(z=>(z.t-=dt)>0);
 for(const z of G.bkFire){z.hc=(z.hc||0)-dt;if(P.y>FLOOR-12&&Math.abs(P.x-z.x)<z.w/2+pw()/2&&z.hc<=0){z.hc=.8;hurt(Math.max(1,Math.floor(dmgOf(G.round)*.6)));burstParts(P.x,P.y-16,'#f97316',6)}}
 /* vệt mờ khi có Tốc Độ */
 bk.tt-=dt;if(bk.tt<=0){bk.tt=.05;bk.trail.push({x:b.x,fy:b.fy,fr:b.fr||0,face:b.face});if(bk.trail.length>6)bk.trail.shift()}
 if(bk.evo>0){bk.evo-=dt;const tg=bk.st===1?300:FLOOR;b.fy+=(tg-b.fy)*Math.min(1,3*dt);b.y=b.fy-(bk.st===0?24:bk.st===1?70:95);b.fr=[0,1,2,3][bk.st];b.hr=[32,46,54,60][bk.st];return}
 if(bk.st===0)bkLarva(b,dt);else if(bk.st===1)bkJuv(b,dt);else bkGround(b,dt);
 /* sát thương va chạm (từ Trưởng Thành) */
 if(bk.st>=2&&bk.cd<=0&&bk.m!=='stun'&&bk.m!=='heal'&&circRect({x:b.x,y:b.y,r:b.hr*.78})){bk.cd=.9;hurt(bkDmg(b));burstParts(P.x,P.y-20,'#f97316',10)}
}
function bkLarva(b,dt){
 const bk=b.bk,r=G.round;b.hr=32;bk.mt-=dt;
 if(bk.mt<=0){bk.mt=rnd(.6,1.3);const away=Math.abs(P.x-b.x)<240&&Math.random()<.75;bk.dir=away?(b.x>P.x?1:-1):(Math.random()<.5?-1:1)}
 b.x+=bk.dir*(340+r*8)*dt;if(b.x<WL+30){b.x=WL+30;bk.dir=1}if(b.x>WR-30){b.x=WR-30;bk.dir=-1}
 b.face=bk.dir;b.fy=FLOOR;b.y=b.fy-24;b.fr=0;
}
function bkJuv(b,dt){
 const bk=b.bk;b.hr=46;const t=bk.t-BK_EVO[0],tx=450+Math.sin(t*1.35)*360+Math.sin(t*3.1)*40;
 b.face=tx>b.x?1:-1;b.x+=(tx-b.x)*Math.min(1,6*dt);
 b.fy+=((300+Math.sin(t*2.4)*70)-b.fy)*Math.min(1,5*dt);b.y=b.fy-70;b.fr=1;
}
function bkGround(b,dt){
 const bk=b.bk,r=G.round,peak=bk.st===3,f=bk.bf,sp=bkMul(b).spd;
 b.hr=bk.st===2?54:60;bk.mt-=dt;
 const face=()=>{b.face=P.x>b.x?1:-1},body=()=>{b.y=b.fy-95};
 const land=()=>{b.fy=FLOOR;G.shake=Math.max(G.shake,.3);burstParts(b.x,FLOOR-4,'#a8a29e',14);beep(90,.18,.1,'sawtooth');
  if(f.atk>0){bkWave(b,-1);bkWave(b,1);if(f.ber>0)bk.w2=.22}   /* Tấn Công: sóng xung kích; Huyết Nộ: kép */
  const quick=f.spd>0&&f.ber>0;bk.m=quick?'walk':'rec';bk.mt=quick?.15:.5/sp};
 if(bk.m==='walk'){
  face();b.x=clamp(b.x+b.face*(130+r*6)*sp*dt,WL+40,WR-40);b.fy+=(FLOOR-b.fy)*Math.min(1,10*dt);body();b.fr=3;
  if(bk.exh>0){bk.m='stun';bk.mt=bk.exh;bk.exh=0;popText('😵 Kiệt sức!',b.x,b.y-100,'#fca5a5');return}
  if(peak){bk.sc-=dt;
   if(bk.sc<=0){const c=bkChoose(b);
    if(c){bk.q=c;bk.qi=0;bk.m='cast';bk.mt=.7;const nm=BK_COMBO[c.slice().sort().join('+')];if(nm){banner(nm);G.bannerT=1.8}bkCast(b,c[0]);return}
    bk.sc=1}}
  if(bk.mt<=0){const charge=peak&&f.spd>0&&Math.random()<(f.def>0?.75:.5);
   bk.lx=clamp(P.x+(P.face||1)*40,WL+40,WR-40);bk.x0=b.x;bk.m=charge?'ctel':'tel';bk.mt=(charge?.55:Math.max(.36,.62-.02*r))/sp}
 }else if(bk.m==='cast'){
  const k=bk.q[bk.qi];b.fr=BK_SK[k].fr;b.fy=FLOOR;body();
  if(bk.mt<=0){bk.qi++;
   if(bk.qi<bk.q.length){bk.mt=.7;bkCast(b,bk.q[bk.qi])}
   else{bk.sc=Math.max(3,5.8-.2*r)*(f.ber>0?.6:1);
    if(bk.healPend){bk.healPend=false;bk.heal={t:2.8,dmg:0};bk.m='heal'}else{bk.m='walk';bk.mt=.5}}}
 }else if(bk.m==='heal'){
  b.fr=7;b.fy=FLOOR;body();const h=bk.heal;
  if(!h){bk.m='walk';bk.mt=.5}
  else{h.t-=dt;b.hp=Math.min(b.max,b.hp+b.max*.045*(f.def>0?1.5:1)*dt);if(Math.random()<dt*16)burstParts(b.x+rnd(-40,40),b.y+rnd(-70,40),'#4ade80',1);
   if(h.t<=0){bk.heal=null;bk.m='walk';bk.mt=.6;burstParts(b.x,b.y,'#86efac',22)}}
 }else if(bk.m==='tel'){
  face();b.fr=2;b.fy=FLOOR;body();
  if(bk.mt<=0){bk.m='leap';bk.T=.55/sp;bk.mt=bk.T;bk.x0=b.x;beep(300,.12,.07,'triangle')}
 }else if(bk.m==='leap'){
  const u=clamp(1-bk.mt/bk.T,0,1);b.x=bk.x0+(bk.lx-bk.x0)*u;b.fy=FLOOR-4*130*u*(1-u);body();b.fr=2;b.face=bk.lx>bk.x0?1:-1;
  if(bk.mt<=0){b.x=bk.lx;land()}
 }else if(bk.m==='ctel'){
  face();b.fr=2;b.fy=FLOOR;body();
  if(bk.mt<=0){bk.m='charge';bk.dir=P.x>b.x?1:-1;bk.mt=2;bk.fx=b.x;beep(180,.25,.09,'sawtooth')}
 }else if(bk.m==='charge'){
  b.face=bk.dir;b.fr=6;b.fy=FLOOR;body();const v=(760+r*10)*(f.ber>0?1.15:1);b.x+=bk.dir*v*dt;
  if(f.atk>0&&f.spd>0&&Math.abs(b.x-bk.fx)>55){bk.fx=b.x;G.bkFire.push({x:b.x,w:70,t:3.2})}    /* Xung Phong Lửa */
  if(Math.random()<dt*40)burstParts(b.x-bk.dir*40,FLOOR-10,'#e5e7eb',1);
  if(b.x<WL+40||b.x>WR-40){b.x=clamp(b.x,WL+40,WR-40);G.shake=Math.max(G.shake,.3);burstParts(b.x,b.y,'#a8a29e',16);const quick=f.ber>0;bk.m=quick?'walk':'rec';bk.mt=quick?.15:.75/sp}
 }else if(bk.m==='rec'){
  b.fr=3;b.fy=FLOOR;body();if(bk.mt<=0){bk.m='walk';bk.mt=rnd(.45,.85)/sp}
 }else if(bk.m==='stun'){
  b.fr=10;b.fy=FLOOR;body();if(bk.mt<=0){bk.m='walk';bk.mt=.6}
 }
}
function drawBugKing(b){
 const bk=b.bk;if(!bk)return;
 const at=b.d.atlas,C=b.d.fw||256,f=bk.bf,t=G.t,ready=at&&at.complete&&at.naturalWidth;
 /* vệt lửa trên sàn (Xung Phong Lửa) */
 for(const z of G.bkFire||[]){ctx.save();ctx.globalAlpha=clamp(z.t,0,1)*.85;const fl=Math.sin(t*20+z.x)*4;ctx.fillStyle='#f97316';ctx.shadowColor='#f97316';ctx.shadowBlur=14;
  ctx.beginPath();ctx.moveTo(z.x-z.w/2,FLOOR);ctx.quadraticCurveTo(z.x-z.w/4,FLOOR-26-fl,z.x,FLOOR-8);ctx.quadraticCurveTo(z.x+z.w/4,FLOOR-34+fl,z.x+z.w/2,FLOOR);ctx.closePath();ctx.fill();
  ctx.fillStyle='#fde047';ctx.beginPath();ctx.ellipse(z.x,FLOOR-6,z.w/4,8,0,0,7);ctx.fill();ctx.restore()}
 /* báo hiệu vồ / lao */
 if(bk.m==='tel'){ctx.save();ctx.globalAlpha=.35+.35*Math.sin(t*22);ctx.strokeStyle='#ef4444';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(bk.lx,FLOOR-3,34,7,0,0,7);ctx.stroke();ctx.restore()}
 if(bk.m==='ctel'){ctx.save();const dr=P.x>b.x?1:-1;ctx.globalAlpha=.25+.3*Math.sin(t*22);ctx.fillStyle='#fca5a5';ctx.fillRect(dr>0?b.x:WL,FLOOR-34,dr>0?WR-b.x:b.x-WL,34);ctx.restore()}
 /* bóng mờ khi có Tốc Độ */
 if(f.spd>0&&ready){bk.trail.forEach((p,i)=>{ctx.save();ctx.globalAlpha=.07+.07*i/bk.trail.length;ctx.translate(p.x,p.fy);if(p.face<0)ctx.scale(-1,1);ctx.shadowColor='#67e8f9';ctx.shadowBlur=14;
  ctx.drawImage(at,(p.fr%6)*C,Math.floor(p.fr/6)*C,C,C,-C/2,-250*C/256,C,C);ctx.restore()})}
 ctx.save();ctx.translate(b.x,b.fy);
 const sx=b.face<0?-1:1,spr=(fr,al)=>{ctx.save();ctx.globalAlpha=al;ctx.scale(sx,1);ctx.drawImage(at,(fr%6)*C,Math.floor(fr/6)*C,C,C,-C/2,-250*C/256,C,C);ctx.restore()};
 const glowC=f.ber>0?'#ef4444':f.atk>0?'#f97316':f.def>0?'#fbbf24':f.spd>0?'#67e8f9':'#7c3aed';
 ctx.shadowColor=glowC;ctx.shadowBlur=(f.ber>0?26:f.atk>0||f.def>0?18:8)+(b.hit>0?10:0);
 if(b.hit>0)ctx.filter='brightness(1.7)';
 if(ready){
  if(bk.evo>0){const k=clamp(bk.evo/.95,0,1);spr([0,1,2,3][bk.from],k);spr([0,1,2,3][bk.st],1-k);
   ctx.shadowBlur=0;ctx.globalAlpha=.55*Math.sin(k*3.14);ctx.fillStyle='#fef3c7';ctx.beginPath();ctx.ellipse(0,-90,70+30*k,100,0,0,7);ctx.fill();ctx.globalAlpha=1}
  else spr(b.hit>0&&bk.st>=2&&bk.m!=='cast'&&bk.m!=='heal'&&bk.m!=='stun'?9:(b.fr||0),1);
 }else{ctx.fillStyle='#4c1d95';ctx.beginPath();ctx.arc(0,-60,40,0,7);ctx.fill();ctx.font='40px serif';ctx.textAlign='center';ctx.fillText('🐛',0,-48)}
 ctx.filter='none';ctx.shadowBlur=0;
 /* hiệu ứng buff đang chạy (lớp phủ) */
 const cy=-95;
 if(f.def>0){ctx.save();ctx.globalAlpha=(.3+.15*Math.sin(t*5))*clamp(f.def,0,1);ctx.strokeStyle='#fbbf24';ctx.fillStyle='rgba(251,191,36,.08)';ctx.lineWidth=2;ctx.shadowColor='#fbbf24';ctx.shadowBlur=10;
  ctx.beginPath();ctx.ellipse(0,cy,78,108,0,0,7);ctx.fill();ctx.stroke();ctx.clip();
  for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){const hx=i*34+(j%2?17:0),hy=cy+j*30;ctx.beginPath();for(let a=0;a<6;a++){const an=a*1.0472+.5236;ctx.lineTo(hx+Math.cos(an)*17,hy+Math.sin(an)*17)}ctx.closePath();ctx.stroke()}ctx.restore()}
 if(f.atk>0||f.ber>0){ctx.save();for(let i=0;i<7;i++){const ph=(t*1.5+i*.37)%1,x=Math.sin(i*2.1+t*3)*46,y=cy+50-ph*150;ctx.globalAlpha=(1-ph)*.85;ctx.fillStyle=f.ber>0&&i%2?'#ef4444':'#fb923c';ctx.shadowColor='#f97316';ctx.shadowBlur=10;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+7,y+10,x,y+16);ctx.quadraticCurveTo(x-7,y+10,x,y);ctx.fill()}ctx.restore()}
 if(f.ber>0){ctx.save();ctx.globalAlpha=.18+.1*Math.sin(t*14);ctx.fillStyle='#ef4444';ctx.beginPath();ctx.ellipse(0,cy,92,120,0,0,7);ctx.fill();ctx.restore()}
 if(f.spd>0){ctx.save();ctx.strokeStyle='#a5f3fc';ctx.lineWidth=2;for(let i=0;i<5;i++){const y=cy-60+i*28+Math.sin(t*9+i)*3,x=-sx*(40+((t*400+i*60)%110));ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-sx*34,y);ctx.stroke()}ctx.restore()}
 if(bk.heal){ctx.save();const h=bk.heal,br=bk.bf.def>0?.12:.06,pr=clamp(h.dmg/(b.max*br),0,1);
  ctx.globalAlpha=.4+.1*Math.sin(t*6);const g=ctx.createRadialGradient(0,cy,10,0,cy,110);g.addColorStop(0,'rgba(74,222,128,.15)');g.addColorStop(1,'rgba(34,197,94,.55)');ctx.fillStyle=g;ctx.strokeStyle='#86efac';ctx.lineWidth=3;ctx.shadowColor='#4ade80';ctx.shadowBlur=14;
  ctx.beginPath();ctx.ellipse(0,cy,76,112,0,0,7);ctx.fill();ctx.stroke();
  ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(-36,-232,72,8);ctx.fillStyle=pr>.66?'#ef4444':'#4ade80';ctx.fillRect(-35,-231,70*(1-pr),6);
  ctx.fillStyle='#bbf7d0';ctx.font='bold 11px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('KÉN — bắn để phá',0,-238);ctx.restore()}
 ctx.restore();
 /* HUD: tiến độ tiến hóa + buff đang có */
 const y0=document.body.classList.contains('short')?80:42;
 ctx.save();ctx.textAlign='center';ctx.font='bold 12px Segoe UI,Arial';
 if(bk.st<3){const nx=BK_EVO[bk.st],left=Math.max(0,nx-bk.t);ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(200,y0,500,16);const prv=bk.st?BK_EVO[bk.st-1]:0;
  ctx.fillStyle='#a78bfa';ctx.fillRect(200,y0,500*clamp((bk.t-prv)/(nx-prv),0,1),16);ctx.fillStyle='#fff';ctx.fillText('🐛 '+BK_N[bk.st]+' → '+BK_N[bk.st+1]+' sau '+left.toFixed(1)+'s',450,y0+12)}
 else{let x=450-Object.keys(f).filter(k=>f[k]>0).length*38+19,n=0;for(const k in f){if(f[k]<=0)continue;n++;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-17,y0,34,16);ctx.fillStyle=BK_SK[k].c;ctx.fillRect(x-17,y0,34*clamp(f[k]/BK_SK[k].d,0,1),16);ctx.fillStyle='#fff';ctx.fillText(BK_ICON[k],x,y0+12);x+=38}
  if(!n){ctx.fillStyle='#d6d3d1';ctx.fillText('🐛 Đỉnh Phong',450,y0+12)}}
 ctx.restore();
}
function drawBkCorpse(){
 const c=G.bkCorpse,d=BOSSES.nest,at=d&&d.atlas;if(!c||!at||!at.complete)return;const C=d.fw||256;
 ctx.save();ctx.globalAlpha=clamp(c.t/1.2,0,1);ctx.translate(c.x,c.y);ctx.drawImage(at,(11%6)*C,Math.floor(11/6)*C,C,C,-C/2,-250*C/256,C,C);ctx.restore();
}
function drawBoss(){
 for(const s of G.shots||[]){ctx.save();const r=5*(s.sz||1);
  if(s.sw){const a=Math.atan2(s.vy,s.vx);ctx.translate(s.x,s.y);ctx.rotate(a);ctx.shadowColor='#7dd3fc';ctx.shadowBlur=14;ctx.fillStyle='#e0f2fe';ctx.beginPath();ctx.moveTo(18,0);ctx.quadraticCurveTo(0,-16*(s.sz||1),-14,0);ctx.quadraticCurveTo(0,-6,18,0);ctx.moveTo(18,0);ctx.quadraticCurveTo(0,16*(s.sz||1),-14,0);ctx.quadraticCurveTo(0,6,18,0);ctx.fill()}
  else if(s.jk){jkShotDraw(s)}
  else if(s.bomb){ctx.fillStyle='#1c1917';ctx.strokeStyle='#f97316';ctx.lineWidth=2;ctx.shadowColor='#f97316';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(s.x,s.y,r+2,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(s.x+r*.7,s.y-r*.9,2+(G.t*20%3),0,7);ctx.fill()}
  else if(isFool()){foolShotDraw(s)}
  else if(isBear()){bearShotDraw(s)}
   else if(isMage()){mageShotDraw(s)}
  else if(isKil()){kilShotDraw(s)}
  else if(isAsta()){astShotDraw(s)}
  else if(isAdm()){admShotDraw(s)}
  else if(isDgi()){dgiShotDraw(s)}
  else if(isKai()){kaiShotDraw(s)}
  else if(isCsm()){csmShotDraw(s)}
  else if(isOkr()){okrShotDraw(s)}
  else if(isWk()){wkShotDraw(s)}
  else if(isAny()){anyShotDraw(s)}
  else if(isSen()){senShotDraw(s)}
  else if(isNgao()){ngaoShotDraw(s)}
  else if(isTit()){titShotDraw(s)}
  else if(isEmp()){empShotDraw(s)}
  else if(isBya()){byaShotDraw(s)}
  else if(isSes()){sesShotDraw(s)}
  else if(isHan()){hanShotDraw(s)}
  else if(isMil()){milShotDraw(s)}
  else{ctx.fillStyle=s.poi?'#86efac':'#fde047';ctx.shadowColor=s.poi?'#22c55e':'#fde047';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(s.x,s.y,r,0,7);ctx.fill()}
  ctx.restore()}
 ktFxDraw();
 if(G.vdCorpse)drawVdCorpse();if(G.bkCorpse)drawBkCorpse();
 foolFxDraw();bearFxDraw();mageFxDraw();kilFxDraw();astFxDraw();kaiFxDraw();admFxDraw();dgiFxDraw();titFxDraw();empFxDraw();sesFxDraw();byaFxDraw();csmFxDraw();okrFxDraw();wkFxDraw();anyFxDraw();hanFxDraw();milFxDraw();
 const b=G.boss;if(!b||b.dead)return;
 if(b.d.ai==='void'){drawVoid(b);return}
 if(b.d.ai==='sins'){drawSin(b);return}
 if(b.d.ai==='yuki'){drawYuki(b);return}
 if(b.d.ai==='sv0'){drawSv0(b);return}
 if(b.d.ai==='tortoise'){drawTortoise(b);return}if(b.d.ai==='vanngathi'){drawVanNga(b);return}if(b.d.ai==='sugia'){drawSuGia(b);return}if(b.d.ai==='nguyenvuong'){drawNguyen(b);return}if(b.d.ai==='huyetky'){drawHuyetKy(b);return}if(b.d.ai==='onha'){drawOnha(b);return}if(b.d.ai==='hiemhoa'){drawHiemHoa(b);return}if(b.d.ai==='bugking'){drawBugKing(b);return}if(b.d.ai==='hondon'){drawHonDon(b);return}if(b.d.ai==='tanthan'){drawTanThan(b);return}if(b.d.ai==='kdtt'){drawKd(b);return}if(b.d.ai==='imu'){drawImu(b);return}if(b.d.ai==='pnguyet'){drawPnu(b);return}if(b.d.ai==='tuthan'){drawTzu(b);return}
 if(b.d.ai==='thunder'){drawThunder(b);return}if(b.d.ai==='blade'){drawBlade(b);return}if(b.d.ai==='sword'){drawSword(b);return}if(b.d.ai==='pharaoh'){drawPharaoh(b);return}if(b.d.ai==='spirit'){drawSpirit(b);return}if(b.d.ai==='casino'){drawCasino(b);return}if(b.d.ai==='zombie'){drawZombie(b);return}if(b.d.ai==='cthulhu'){drawCth(b);return}if(b.d.ai==='vampire'){drawVamp(b);return}if(b.d.ai==='dragon'){drawDragon(b);return}if(b.d.ai==='jester'){drawJester(b);return}if(b.d.ai==='ngu'){drawNG(b);return}if(b.d.ai==='overload'){drawOverload(b);return}
 ctx.save();ctx.translate(b.x,b.y+Math.sin(b.t*3)*6);const im=b.d.img;
 const at=b.d.atlas;if(at&&at.complete&&at.naturalWidth){const f=b.fr||0;ctx.globalAlpha=b.vis===undefined?1:clamp(b.vis,0,1);ctx.drawImage(at,(f%6)*128,Math.floor(f/6)*128,128,128,-80,-80,160,160)}
 else if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,-70,-70,140,140);
 else{ctx.shadowColor=b.d.c;ctx.shadowBlur=b.enr?40:22;ctx.fillStyle=b.hit>0?'#fff':b.d.c;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(0,0,48,0,7);ctx.fill();ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.font='56px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.d.e,0,4)}
 ctx.restore();
}
function drawBossUI(){
 const b=G.boss;if(!b||b.dead)return;const x=200,w=500,y=document.body.classList.contains('short')?52:14;
 ctx.save();ctx.textBaseline='alphabetic';ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-2,y-2,w+4,22);
 ctx.fillStyle=b.enr?'#f97316':'#ef4444';ctx.fillRect(x,y,w*Math.max(0,b.hp/b.max),18);
 ctx.fillStyle='rgba(255,255,255,.55)';for(let i=1;i<(b.bars||1);i++)ctx.fillRect(x+w*i/(b.bars||1)-1,y,2,18);
 if(b.d.ai==='cube'){ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(x+w*.66-1.5,y-4,3,26);ctx.fillRect(x+w*.33-1.5,y-4,3,26)}
 ctx.fillStyle='#fff';ctx.font='bold 13px Segoe UI,Arial';ctx.textAlign='center';
 ctx.fillText('👑 '+b.d.n+(b.d.ai==='cube'?' · PHA '+(b.pz||1)+'/3':'')+(b.d.ai==='bugking'&&b.bk?' · '+BK_N[b.bk.st]:'')+' · '+(b.fight?'Hạ gục':'Sống sót')+(b.enr?' · NỔI GIẬN':''),W/2,y+14);ctx.restore();
}
const WHN={jackpot:'🎰 Jackpot: đạn nhanh +30%',wind:'🌬️ Gió đẩy ngang',chips:'🪙 Mưa chip'};
function mapTick(dt){
  const id=G.map.id;
  P.psT=Math.max(0,(P.psT||0)-dt);P.pjT=Math.max(0,(P.pjT||0)-dt);P.padT=Math.max(0,(P.padT||0)-dt);
  if(id==='casino'){
    let w=G.wh;if(!w)w=G.wh={cd:rnd(5,8),k:null,t:0,dir:1,sp:0};
    if(w.k){
      w.t-=dt;
      if(w.k==='wind')P.x=clamp(P.x+w.dir*120*dt,WL+pw()/2,WR-pw()/2);
      if(w.k==='chips'){w.sp-=dt;if(w.sp<=0){w.sp=.3;G.bullets.push(makeBullet('coin'))}}
      if(w.t<=0){w.k=null;w.cd=rnd(7,10)}
    }else{w.cd-=dt;if(w.cd<=0&&G.timeLeft>5){w.k=pick(['jackpot','wind','chips']);w.t=4.5;w.dir=pick([-1,1]);w.sp=0;banner(WHN[w.k]+(w.k==='wind'?(w.dir>0?' →':' ←'):''));beep(520,.15,.06,'triangle')}}
  }else if(id==='void'){
    let g=G.gf;if(!g)g=G.gf={cd:rnd(5,8),k:null,t:0,dir:1};
    if(g.k){
      g.t-=dt;
      if(g.k==='pull'&&!G.imm.gravity)P.x=clamp(P.x+g.dir*140*dt,WL+pw()/2,WR-pw()/2);
      if(g.t<=0){g.k=null;g.cd=rnd(6,9)}
    }else if(!(G.boss&&!G.boss.dead&&G.boss.d.ai==='void')){g.cd-=dt;if(g.cd<=0&&G.timeLeft>5){g.k=pick(['low','pull']);g.t=5;g.dir=pick([-1,1]);banner(g.k==='low'?'🪐 TRỌNG LỰC YẾU: nhảy bổng hơn':(g.dir>0?'🌀 XÉ KHÔNG GIAN: bị kéo sang phải':'🌀 XÉ KHÔNG GIAN: bị kéo sang trái'));beep(180,.3,.06,'sine')}}
  }else if(id==='woods'){
    let m=G.mp;if(!m)m=G.mp={cd:rnd(5,8),t:0,dir:1,sp:0,pol:[]};
    if(m.t>0){m.t-=dt;m.sp-=dt;
      if(m.sp<=0){m.sp=.09;const y=rnd(50,FLOOR-30);m.pol.push({x:m.dir>0?-10:W+10,y,by:y,vx:m.dir*rnd(300,380),c:Math.random()<.5?0:1,ph:rnd(0,6.28),life:0})}
      if(m.t<=0)m.cd=rnd(12,15);
    }else if(G.timeLeft>3){m.cd-=dt;if(m.cd<=0){m.t=3;m.dir=pick([-1,1]);m.sp=0;banner('🌸 GIÓ PHẤN HOA'+(m.dir>0?' →':' ←')+': vàng = chạy nhanh · tím = nhảy thấp');beep(660,.2,.05,'sine')}}
    for(const q of m.pol){q.life+=dt;q.x+=q.vx*dt;q.y=q.by+Math.sin(q.life*4+q.ph)*18;
      if(circRect({x:q.x,y:q.y,r:8})){q.dead=true;if(q.c){P.pjT=2;popText('💜 nhảy thấp',P.x,P.y-ph()-14,'#c084fc')}else{P.psT=2.5;popText('🌼 +20% tốc độ',P.x,P.y-ph()-14,'#fde047')}}}
    m.pol=m.pol.filter(q=>!q.dead&&q.x>-30&&q.x<W+30);
  }else if(id==='cityz'){
    let s=G.mp;if(!s)s=G.mp={cd:rnd(6,9),el:99,spawned:true};
    const B=G.blocks||(G.blocks=[]);
    if(s.el<1.9){s.el+=dt;G.shake=Math.max(G.shake,.3);
      if(!s.spawned&&s.el>=.8){s.spawned=true;const n=G.round<=3?2:3,xs=[];
        for(let i=0;i<n;i++)for(let a=0;a<25;a++){const x=rnd(100,800);if(Math.abs(x-P.x)<50||xs.some(v=>Math.abs(v-x)<150)||B.some(k=>k.st==='land'&&Math.abs(k.x-x)<130))continue;xs.push(x);
          B.push({x,w:rnd(70,100),h:rnd(40,54),y:-80,vy:0,st:'tel',tel:.8,life:0,car:Math.random()<.4});break}}
    }else if(G.timeLeft>5&&!B.some(k=>k.st!=='land')){s.cd-=dt;if(s.cd<=0){s.el=0;s.spawned=false;s.cd=rnd(12,16);banner('🚨 CÒI BÁO ĐỘNG: mảnh vỡ sắp rơi!');beep(440,.5,.07,'sawtooth')}}
    for(const k of B){
      if(k.st==='tel'){k.tel-=dt;if(k.tel<=0)k.st='fall'}
      else if(k.st==='fall'){k.vy+=2600*dt;k.y+=k.vy*dt;
        if(!k.hit&&P.x+pw()/2>k.x-k.w/2&&P.x-pw()/2<k.x+k.w/2&&P.y>k.y-k.h&&P.y-ph()<k.y){k.hit=1;hurt(dmgOf(G.round))}
        if(k.y>=FLOOR){k.y=FLOOR;k.st='land';k.life=rnd(5,6);G.shake=Math.max(G.shake,.4);burstParts(k.x,FLOOR,'#a8a29e',14);beep(70,.25,.08,'sawtooth')}}
      else{k.life-=dt}
    }
    G.blocks=B.filter(k=>!(k.st==='land'&&k.life<=0));
  }else if(id==='bamboo'){
    let g=G.mp;if(!g)g=G.mp={cd:rnd(5,7),t:0,dir:1,lv:[]};
    if(g.t>0){g.t-=dt;P.x=clamp(P.x+g.dir*110*dt,WL+pw()/2,WR-pw()/2);
      if(Math.random()<dt*22)g.lv.push({x:g.dir>0?-10:W+10,y:rnd(20,FLOOR),vx:g.dir*rnd(420,600),vy:rnd(-30,60),r:rnd(0,6)});
      if(g.t<=0)g.cd=9;
    }else if(G.timeLeft>3){g.cd-=dt;if(g.cd<=0){g.t=3;g.dir=pick([-1,1]);banner('🍂 GIÓ THU XUYÊN TRÚC '+(g.dir>0?'→':'←')+': gió đẩy ngang');beep(300,.4,.04,'sine')}}
    for(const l of g.lv){l.x+=l.vx*dt;l.y+=l.vy*dt;l.r+=dt*6}
    g.lv=g.lv.filter(l=>l.x>-30&&l.x<W+30);
  }
}
function evTick(dt){
  if(G.round<2||(G.boss&&!G.boss.dead&&!G.ev))return;
  const e=G.ev;
  if(!e){G.evCD-=dt;if(G.evCD<=0)startEvent();return}
  if(e.k==='quake'){
    e.t-=dt;G.shake=Math.max(G.shake,1.25);
    e.dust-=dt;if(e.dust<=0){e.dust=.12;burstParts(rnd(WL,WR),FLOOR,'#a8a29e',3)}
    e.tr-=dt;if(e.tr<=0){e.tr=rnd(.7,1.3);P.x=clamp(P.x+rnd(-55,55),WL+pw()/2,WR-pw()/2);beep(70,.2,.06,'sawtooth')}
    if(e.t<=0)endEvent();
  }else if(e.k==='fog'){
    e.t-=dt;e.x+=e.vx*dt;
    if(e.x<WL+e.w/2)e.vx=Math.abs(e.vx);if(e.x>WR-e.w/2)e.vx=-Math.abs(e.vx);
    if(e.t<=0)endEvent();
  }else if(e.k==='disaster'){
    e.t-=dt;if(e.t<=0)endEvent();
  }else if(e.k==='doom'){
    if(e.ph===0){
      e.t-=dt;
      if(e.t<=0){e.ph=1;e.t2=0;G.shake=.9;beep(110,.5,.09,'sawtooth');
        for(let i=0;i<90;i++){const x=rnd(WL,WR);if(Math.abs(x-e.zx)<e.zw/2+6)continue;G.bullets.push({type:'doom',x,y:-rnd(0,380),vx:0,vy:1300,r:0,noHit:true})}}
    }else{
      e.t2+=dt;
      if(e.ph===1&&e.t2>=.45){e.ph=2;
        if(Math.abs(P.x-e.zx)<e.zw/2)popText('✅ An toàn!',P.x,P.y-ph()-14,'#34d399');
        else if(P.shield>0){P.shield--;P.inv=1;popText('🛡️ Giáp cứu mạng',P.x,P.y-ph()-14,'#38bdf8')}
        else if(P.inv>0)popText('💨 Né kịp!',P.x,P.y-ph()-14,'#fde047');
        else{G.flash=.5;G.shake=.6;popText('💀 Diệt thế!',P.x,P.y-ph()-14,'#ef4444');damageHP(G.hp/10)}}
      if(e.t2>1.4&&G.ev===e)endEvent();
    }
  }
}
/* Kiểm tra đột xuất: dừng game, 10 giây trả lời */
function kdLoss(){return Math.max(15,Math.round((P.hpCap||300)*.12))}
function popRule(){return Q.pol?'Đúng: giữ nguyên · Sai/hết giờ: -'+kdLoss()+' máu':'Đúng: +50% máu · Sai/hết giờ: -50% máu'}
function startPop(pol){
  G.mode='quiz';Q.kind='pop';Q.n=0;Q.pt=10;Q.pol=!!pol;
  $('qt').textContent=pol?'📖 Tri Thức Ô Nhiễm!':'📝 Kiểm tra đột xuất!';
  $('qs').textContent='⏱ Còn 10.0s — '+popRule();
  nextQ();
  beep(660,.15,.06,'triangle');
}
function popTick(dt){
  Q.pt-=dt;
  $('qs').textContent='⏱ Còn '+Math.max(0,Q.pt).toFixed(1)+'s — '+popRule();
  if(Q.pt<=0){
    [...$('qo').children].forEach((b,j)=>{b.disabled=true;if(j===Q.ca)b.classList.add('ok')});
    $('qexp').textContent='⏰ '+(Q.cur.e||'');
    popResolve(false,true);
  }
}
function popResolve(ok,timeout){
  Q.kind='popdone';
  const act=$('qa');act.innerHTML='';
  const before=G.hp,delta=Q.pol?kdLoss():Math.ceil(before/2);
  G.hp=Q.pol?(ok?before:Math.max(1,before-delta)):(ok?before+delta:Math.max(1,before-delta));
  if(Q.pol){$('qs').textContent=ok?'✅ Chính xác! Tri thức không thể làm ô nhiễm bạn (không thưởng).':`${timeout?'⏰ Hết giờ!':'❌ Sai rồi!'} Tri thức ô nhiễm: ${G.hp-before} HP`;if(!ok){G.flash=.3;beep(110,.3,.1,'sawtooth')}popText(ok?'✔ An toàn':(G.hp-before)+' HP',P.x,P.y-80,ok?'#a78bfa':'#ef4444');addBtn(act,'⚔️ Tiếp tục',resumeGame,'g');return}
  $('qs').textContent=ok?`✅ Chính xác! +50% máu (+${G.hp-before} HP)`:`${timeout?'⏰ Hết giờ!':'❌ Sai rồi!'} -50% máu (${G.hp-before} HP)`;
  popText((ok?'+':'')+(G.hp-before)+' HP',P.x,P.y-80,ok?'#10b981':'#ef4444');
  addBtn(act,'⚔️ Tiếp tục',resumeGame,'g');
}
function drawEvBack(){
  const e=G.ev;if(!e)return;
  if(e.k==='fog'){
    const a=clamp(Math.min(e.t/.8,(e.dur-e.t)/.8),0,1),x0=e.x-e.w/2;
    ctx.save();ctx.globalAlpha=a;
    const g=ctx.createLinearGradient(x0,0,x0+e.w,0);
    g.addColorStop(0,'rgba(203,213,225,0)');g.addColorStop(.22,'rgba(203,213,225,.94)');g.addColorStop(.78,'rgba(203,213,225,.94)');g.addColorStop(1,'rgba(203,213,225,0)');
    ctx.fillStyle=g;ctx.fillRect(x0,0,e.w,FLOOR);
    ctx.fillStyle='rgba(241,245,249,.35)';
    for(let i=0;i<5;i++){const wx=x0+(((G.t*30*(i%2?1:-1)+i*70)%e.w)+e.w)%e.w;ctx.beginPath();ctx.ellipse(wx,60+i*80,50,22,0,0,7);ctx.fill()}
    ctx.restore();
  }else if(e.k==='doom'){
    const x0=e.zx-e.zw/2;ctx.save();
    const g=ctx.createLinearGradient(0,FLOOR-170,0,FLOOR);g.addColorStop(0,'rgba(16,185,129,0)');g.addColorStop(1,'rgba(16,185,129,.45)');
    ctx.fillStyle=g;ctx.fillRect(x0,FLOOR-170,e.zw,170);
    ctx.strokeStyle='#34d399';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.strokeRect(x0,FLOOR-170,e.zw,170);ctx.setLineDash([]);
    ctx.fillStyle='#6ee7b7';ctx.font='bold 14px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('KHU AN TOÀN',e.zx,FLOOR-176);
    ctx.restore();
  }
}
function drawEvFront(){
  const e=G.ev;if(!e)return;
  ctx.save();ctx.textAlign='center';
  if(e.k==='disaster'){
    ctx.fillStyle=`rgba(${e.d.col},.09)`;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#fff';ctx.globalAlpha=.9;ctx.font='bold 17px Segoe UI,Arial';
    ctx.fillText(`🌪 THIÊN TAI: ${e.d.name.toUpperCase()} — ${Math.ceil(e.t)}s`,W/2,48);
  }else if(e.k==='doom'){
    if(e.ph===0){
      const pul=.5+.5*Math.sin(G.t*10);
      ctx.fillStyle=`rgba(239,68,68,${.06+.08*pul})`;ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#fecaca';ctx.shadowColor='#ef4444';ctx.shadowBlur=20;ctx.font='bold 84px Segoe UI,Arial';ctx.fillText(Math.ceil(e.t),W/2,260);
      ctx.shadowBlur=0;ctx.font='bold 18px Segoe UI,Arial';ctx.fillText('☄️ DIỆT THẾ — VÀO KHU AN TOÀN!',W/2,300);
    }else{ctx.fillStyle=`rgba(255,255,255,${Math.max(0,.85-e.t2*.9)})`;ctx.fillRect(0,0,W,H)}
  }
  ctx.restore();
}

/* ============ GAME OVER & STORAGE ============ */
function loadBest(){try{G.best=+localStorage.getItem('ad_best')||0}catch(e){}}
function saveBest(){try{localStorage.setItem('ad_best',String(G.best))}catch(e){}}
function gameOver(reason){
 G.jack=null;
 G.mode='over';
 const reached=G.round;
 if(reached>G.best){G.best=reached;saveBest()}
 $('ov-r').textContent=reason;$('ov-round').textContent=reached;
 $('ov-cor').textContent=G.corrects;$('ov-best').textContent=G.best;
 hideAll();$('m-over').classList.remove('hide');
}

/* ============ INPUT ============ */
addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(['arrowleft','a'].includes(k))K.l=true;
 if(['arrowright','d'].includes(k))K.r=true;
 if(['arrowdown','s'].includes(k))K.d=true;
 if(['arrowup','w',' '].includes(k)){if(!e.repeat)jumpPressed=true;K.u=true;e.preventDefault()}
 if(k==='shift'&&!e.repeat)dashPressed=true;
 if(k==='j'){if(P.lo_charge){if(!e.repeat)P.chStart=performance.now()}else playerShoot()}
 const si=SLOT_KEYS.indexOf(k);if(si>=0&&!e.repeat&&G.mode==='playing'){const id=P.skills.find(x=>slotOf(x)===si);if(id){if(id==='dash')dashPressed=true;else useSkill(id)}}
});
addEventListener('keyup',e=>{
 const k=e.key.toLowerCase();
 if(['arrowleft','a'].includes(k))K.l=false;
 if(['arrowright','d'].includes(k))K.r=false;
 if(['arrowdown','s'].includes(k))K.d=false;
 if(['arrowup','w',' '].includes(k))K.u=false;
 if(k==='j'&&P.lo_charge&&P.chStart)chargeRelease();
});
function holdBtn(id,fn){
 const el=$(id);
 el.addEventListener('pointerdown',e=>{e.preventDefault();fn(true)});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>fn(false)));
}
holdBtn('tsh',v=>{if(P.lo_charge){if(v){if(!P.chStart)P.chStart=performance.now()}else if(P.chStart)chargeRelease()}else if(v)playerShoot()});
holdBtn('tc',v=>K.d=v);
(function(){
  const j=$('joy'),k=$('knob');let pid=null;
  function set(e){
    const r=j.getBoundingClientRect(),R=r.width/2,max=R-k.offsetWidth/2+2;
    let dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R);
    const d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d}
    k.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
    const dz=max*.22;K.l=dx<-dz;K.r=dx>dz;K.ju=dy<-max*.35;K.jd=dy>max*.35;
  }
  function end(){pid=null;k.style.transform='translate(-50%,-50%)';K.l=K.r=K.ju=K.jd=false;j.classList.remove('act')}
  j.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;try{j.setPointerCapture(pid)}catch(_){}j.classList.add('act');set(e)});
  j.addEventListener('pointermove',e=>{if(e.pointerId===pid){e.preventDefault();set(e)}});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>j.addEventListener(ev,e=>{if(e.pointerId===pid)end()}));
})();
$('tj').addEventListener('pointerdown',e=>{e.preventDefault();jumpPressed=true;K.u=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>$('tj').addEventListener(ev,()=>{K.u=false}));
$('td').addEventListener('pointerdown',e=>{e.preventDefault();dashPressed=true});
if('ontouchstart' in window)$('touch').classList.add('on');

$('bStart').onclick=()=>{MP.on=false;onLeave();startRun()};
$('bRetry').onclick=()=>{if(ON.on){ON.host?onBegin():onWaitScreen('⏳ Chờ chủ phòng chơi lại…');return}MP.on?mpStart(MP.n):startRun()};
$('bMenu').onclick=()=>{G.mode='menu';hideAll();$('best').textContent=G.best;$('m-menu').classList.remove('hide')};

/* ============ MENU SCENE ============ */
function needRotate(){return window.matchMedia('(pointer:coarse)').matches&&window.innerHeight>window.innerWidth}
function drawMenuScene(){
 const idx=Math.max(0,Math.floor(G.t/6))%MAPS.length;
 drawMap(MAPS[idx],G.t);
 if(curSpr().complete&&curSpr().naturalWidth){const s=170;{const CW=curSpr().naturalWidth/6;ctx.drawImage(curSpr(),0,0,CW,CW,W/2-s/2,FLOOR-s*.92,s,s)}}
}
function drawHint(){
 const b=G.nextB;const L=110,n=Math.hypot(b.vx,b.vy)||1;
 ctx.save();ctx.globalAlpha=.55;ctx.strokeStyle=isAny()?'#f9a8d4':'#a5f3fc';ctx.lineWidth=2;ctx.setLineDash([6,6]);
 const ex=b.x+b.vx/n*L,ey=b.y+b.vy/n*L;
 ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(ex,ey);ctx.stroke();
 ctx.setLineDash([]);ctx.fillStyle=isAny()?'#f9a8d4':'#a5f3fc';const a=Math.atan2(b.vy,b.vx);
 ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-Math.cos(a-.4)*10,ey-Math.sin(a-.4)*10);ctx.lineTo(ex-Math.cos(a+.4)*10,ey-Math.sin(a+.4)*10);ctx.fill();
 ctx.restore();
}
function draw(){
 if(G.mode==='menu'){drawMenuScene();return}
 ctx.save();
 if(G.shake>0)ctx.translate(rnd(-6,6)*G.shake,rnd(-6,6)*G.shake);
 drawMap(G.map,G.t);
 drawCube();drawBoss();G.bullets.forEach(drawBullet);drawEvBack();
if(G.pull&&G.pull.w>0){ctx.save();ctx.globalAlpha=.5+.4*Math.sin(G.t*20);ctx.strokeStyle='#a855f7';ctx.lineWidth=4;ctx.beginPath();ctx.arc(G.pull.x,FLOOR-150,40+(0.5-G.pull.w)*120,0,7);ctx.stroke();ctx.restore()}
(G.firePatch||[]).forEach(p=>{ctx.save();ctx.globalAlpha=.5+.3*Math.sin(G.t*14);ctx.fillStyle='#f97316';ctx.shadowColor='#f97316';ctx.shadowBlur=12;ctx.fillRect(p.x-p.w/2,FLOOR-8,p.w,10);ctx.restore()});
drawHazards();
(G.snowP||[]).forEach(p=>{ctx.save();ctx.globalAlpha=.35+.25*Math.sin(G.t*8);ctx.fillStyle='#bae6fd';ctx.fillRect(p.x-p.w/2,FLOOR-6,p.w,10);ctx.restore()});
 if(P.sixth&&G.nextB){drawHint();if(isAny()&&animState()==='idle')anyPose([7,8],.3,3)}
 drawPlayer();
 for(const p of G.parts){ctx.globalAlpha=clamp(p.life*2,0,1);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,4,4)}
 ctx.globalAlpha=1;
 for(const t of G.texts){ctx.globalAlpha=clamp(t.life*1.5,0,1);ctx.fillStyle=t.c;ctx.font='bold 16px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText(t.s,t.x,t.y)}
 ctx.globalAlpha=1;ctx.textAlign='left';
 drawEvFront();drawBossUI();drawDark();if(G.bannerT>0&&G.banner){ctx.globalAlpha=Math.min(1,G.bannerT);ctx.fillStyle='#fff';ctx.font='bold 26px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText(G.banner,W/2,120);ctx.globalAlpha=1;ctx.textAlign='left'}
 ctx.restore();
 if(G.flash>0){ctx.fillStyle=`rgba(239,68,68,${G.flash*.6})`;ctx.fillRect(0,0,W,H)}
 if(G.glitch>0){ /* nhiễu sóng: xé hình ngang + vạch đen che tầm nhìn */
  const k=Math.min(1,G.glitch),sx=cv.width/W,sy=cv.height/H;
  for(let i=0;i<4+k*6;i++){const y=rnd(0,H-40),h=rnd(8,30),dx=rnd(-28,28)*k;ctx.drawImage(cv,0,y*sy,cv.width,h*sy,dx,y,W,h)}
  ctx.fillStyle=`rgba(0,255,255,${.07*k})`;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=`rgba(0,0,0,${.55*k})`;for(let i=0;i<5;i++)ctx.fillRect(rnd(0,W-120),rnd(0,H),rnd(40,160),rnd(3,14))}
}

/* ============ SETTINGS & MENU ============ */
function refreshSound(){$('bSound').textContent='🔊 Âm thanh: '+(SOUND?'Bật':'Tắt')}
$('bSound').onclick=()=>{SOUND=!SOUND;try{localStorage.setItem('ad_sound',SOUND?'1':'0')}catch(e){}refreshSound()};
/* ============ CÁCH CHƠI: ĐẠN & HÌNH ============ */
const HELP_BULLETS=CONTENT.bullets.help.map(h=>[h.id,h.name,h.desc].concat(h.icon?[h.icon]:[]));
let helpBuilt=false;
function renderHelpBullets(){
 if(helpBuilt)return;helpBuilt=true;
 const box=$('help');
 const title=document.createElement('div');title.style.cssText='margin-top:12px;font-weight:800;color:#e2e8f0';
 title.textContent='💥 Các loại đạn ('+HELP_BULLETS.length+')';box.appendChild(title);
 const sk=document.createElement('div');sk.style.cssText='font-size:12px;color:#94a3b8;margin-bottom:8px';sk.innerHTML='<b style="color:#e2e8f0">⚔️ Kỹ năng chủ động:</b> Shift Lướt. Mỗi lần chơi tối đa 3 kỹ năng chủ động, dùng 3 phím theo ô: Q (ô 1) · E (ô 2) · R (ô 3). Kỹ năng mới chọn lấy phím trống hoặc thế chỗ kỹ năng bị thay.';box.appendChild(sk);
 HELP_BULLETS.forEach(([t,n,d,icon])=>{
   const row=document.createElement('div');row.style.cssText='display:flex;gap:10px;align-items:center;margin:6px 0';
   let vis;
   if(icon){
     vis=document.createElement('div');
     vis.style.cssText='width:56px;height:56px;border-radius:8px;background:#0b1220;flex:none;display:flex;align-items:center;justify-content:center;font-size:28px';
     vis.textContent=icon;
   }else{
     vis=document.createElement('canvas');vis.width=56;vis.height=56;
     vis.style.cssText='width:56px;height:56px;border-radius:8px;background:#0b1220;flex:none';
     const g2=vis.getContext('2d');const old=ctx;ctx=g2;
     try{
       g2.clearRect(0,0,56,56);
       const b=BT[t].mk();b.type=t;b.x=28;b.y=28;b.vx=1;b.vy=0;b.age=0;b.noHit=true;
       if(BT[t].trail)b.tr=[];
       drawBullet(b);
     }catch(e){}
     finally{ctx=old}
   }
   const txt=document.createElement('div');
   txt.innerHTML='<b style="color:#e2e8f0">'+n+'</b><br><span style="font-size:12px;color:#94a3b8">'+d+'</span>';
   row.append(vis,txt);box.appendChild(row);
 });
}

/* ============ THƯ VIỆN (thay mục Cách chơi) ============ */
const HELP_BASE=$('help').innerHTML;
$('bHelp').textContent='📚 Thư viện';
(function(){
 const ov=document.createElement('div');ov.id='lib';ov.className='ov hide';
 ov.innerHTML='<div class="md" style="max-width:720px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><button class="btn" id="libBack" style="margin:0">⬅ Quay lại</button><h2 id="libTitle" style="margin:0;font-size:20px;flex:1">📚 Thư viện</h2><button class="btn" id="libClose" style="margin:0">✖</button></div><div id="libBody"></div></div>';
 document.body.appendChild(ov);
 const body=ov.querySelector('#libBody'),title=ov.querySelector('#libTitle');
 const stack=[];   // mỗi phần tử: hàm vẽ màn hình
 const sub='font-size:12px;color:#94a3b8';
 const card='display:flex;gap:10px;align-items:center;padding:10px;margin:6px 0;border:1px solid #26334d;border-radius:10px;background:#0f172a;cursor:pointer';
 const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const bn={};HELP_BULLETS.forEach(h=>bn[h[0]]=h[1]);
 const mapName=id=>{const m=MAPS.find(x=>x.id===id);return m?m.name:id};
 function bulletCanvas(t,size){
   const cv=document.createElement('canvas');cv.width=cv.height=size;cv.style.cssText='width:'+size+'px;height:'+size+'px;border-radius:8px;background:#0b1220;flex:none';
   const g2=cv.getContext('2d');const old=ctx;ctx=g2;
   try{g2.scale(size/56,size/56);const b=BT[t].mk();b.type=t;b.x=28;b.y=28;b.vx=1;b.vy=0;b.age=0;b.noHit=true;if(BT[t].trail)b.tr=[];drawBullet(b)}catch(e){}finally{ctx=old}
   return cv;
 }
 function iconBox(txt,size,col){const d=document.createElement('div');d.style.cssText='width:'+size+'px;height:'+size+'px;border-radius:8px;background:#0b1220;flex:none;display:flex;align-items:center;justify-content:center;font-size:'+Math.round(size*.5)+'px;'+(col?'border:2px solid '+col:'');d.textContent=txt;return d}
 function show(fn,t){title.textContent=t;body.innerHTML='';body.scrollTop=0;fn(body);ov.querySelector('.md').scrollTop=0}
 function go(fn,t){stack.push({fn,t});show(fn,t)}
 function back(){if(stack.length>1){stack.pop();const c=stack[stack.length-1];show(c.fn,c.t)}else close()}
 function close(){ov.classList.add('hide');stack.length=0}
 function row(vis,html,onclick){const r=document.createElement('div');r.style.cssText=card;if(vis)r.appendChild(vis);const tx=document.createElement('div');tx.style.flex='1';tx.innerHTML=html;r.appendChild(tx);if(onclick)r.onclick=onclick;return r}
 function info(el,lines){const d=document.createElement('div');d.style.cssText='font-size:13px;line-height:1.7;color:#cbd5e1;margin-top:10px';d.innerHTML=lines.map(l=>'<div>'+l+'</div>').join('');el.appendChild(d)}
 // ---- Menu chính
 function home(el){
   const cats=[['💥','Các loại đạn',HELP_BULLETS.length+' loại',bulletsList],['👑','Boss',Object.keys(BOSSES).length+' boss',bossList],['🗺️','Bản đồ',MAPS.length+' bản đồ',mapList],['🧩','Lõi (thẻ hiệu ứng)',BUFFS.filter(b=>!b.t.startsWith('Môi trường:')).length+' lõi',coreList],['⚔️','Kỹ năng chủ động',Object.keys(SKDEF).length+' kỹ năng',skillList],['📖','Cách chơi','Điều khiển & luật chơi',howTo]];
   cats.forEach(([ic,n,c,fn])=>el.appendChild(row(iconBox(ic,48),'<b style="color:#e2e8f0;font-size:15px">'+n+'</b><br><span style="'+sub+'">'+c+'</span>',()=>go(fn,ic+' '+n))));
 }
 function howTo(el){const d=document.createElement('div');d.style.cssText='font-size:13px;line-height:1.7;color:#cbd5e1';d.innerHTML=HELP_BASE;el.appendChild(d)}
 // ---- Đạn
 function bulletsList(el){HELP_BULLETS.forEach(([t,n,d,icon])=>{const vis=icon?iconBox(icon,56):(BT[t]?bulletCanvas(t,56):iconBox('•',56));el.appendChild(row(vis,'<b style="color:#e2e8f0">'+esc(n)+'</b><br><span style="'+sub+'">'+esc(d)+'</span>',()=>go(e=>bulletDetail(e,t,n,d,icon),'💥 '+n)))})}
 function bulletDetail(el,t,n,d,icon){
   const top=document.createElement('div');top.style.cssText='display:flex;gap:14px;align-items:center';top.appendChild(icon?iconBox(icon,112):(BT[t]?bulletCanvas(t,112):iconBox('•',112)));
   const tx=document.createElement('div');tx.innerHTML='<b style="font-size:18px;color:#e2e8f0">'+esc(n)+'</b><br><span style="font-size:13px;color:#cbd5e1">'+esc(d)+'</span>';top.appendChild(tx);el.appendChild(top);
   const B=BT[t]||{},lines=[];
   if(B.min!==undefined)lines.push('📈 <b>Xuất hiện từ vòng:</b> '+B.min);
   if(B.wt!==undefined)lines.push('🎲 <b>Tần suất (trọng số):</b> '+B.wt);
   if(B.c)lines.push('🎨 <b>Màu đặc trưng:</b> <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:'+B.c+';vertical-align:middle"></span> '+B.c);
   const fav=MAPS.filter(m=>(m.fav||[]).includes(t)).map(m=>m.name),no=MAPS.filter(m=>(m.no||[]).includes(t)).map(m=>m.name);
   if(fav.length)lines.push('🗺️ <b>Hay xuất hiện ở:</b> '+esc(fav.join(', ')));
   if(no.length)lines.push('🚫 <b>Không xuất hiện ở:</b> '+esc(no.join(', ')));
   const envs=Object.keys(ENV_POOL).filter(k=>ENV_POOL[k].includes(t));if(envs.length)lines.push('🏞️ <b>Đạn đặc trưng của môi trường/map:</b> '+esc(envs.map(mapName).join(', ')));
   if(!lines.length)lines.push('Đạn đặc biệt của Boss hoặc sự kiện.');
   info(el,lines);
 }
 // ---- Boss
 /* Kỹ năng từng Boss (theo ai) – hiển thị trong Thư viện */
 const BOSS_SK={
  overload:[['Mưa đạn gia tốc + Laser cao','Đạn rơi nối tiếp như phím đàn kèm 1 laser tầm cao – ép cúi.'],['Laser thấp + Cầu điện từ','Laser sát sàn ép nhảy, cầu điện từ và đạn bám trục X. Trúng điện bị Tê Liệt (Kháng Điện thì không).'],['Thuấn di / Ngự phong','Xa thì thuấn di, gần thì lướt theo gió.']],
  thunder:[['Thiên Kiếp (3 đạo sét)','Sét giáng theo nhịp, mỗi đạo tỏa xung điện sát sàn.'],['Lôi Châu Liên Kết','Dây điện ngang tầm đầu (cúi) hoặc sát sàn (nhảy).'],['Khóa góc','Xích từ mép tường gần bạn nhất, thu hẹp chỗ đứng.'],['Sàn lửa Phẫn Nộ','Khi nổi giận đốt sàn ở nửa xa người chơi.']],
  sins:[['Cầu hắc ám (Lười Biếng)','Hút nhẹ bạn về phía boss.'],['Axit / Lửa / Hàm','Các đòn tội lỗi: vũng axit, lửa và hàm cắn.'],['Bão tuyết','Làm chậm & khó nhìn trong vài giây.']],
  sv0:[['Pha 1 – Đạn lục giác/tam giác','Đòn đạn hình khối nhiều hướng.'],['Pha 2 – Lưới Quét (66%)','Quét lưới đạn khắp sân.'],['Pha 3 – Sụp Đổ (33%)','Đòn dày và nhanh hơn.']],
  casino:[['Vòng Quay May Mắn','Quay 1,5 giây trong lúc boss ra chiêu; kết quả áp dụng khi dừng.'],['Bài / Xúc xắc / Xu / Bom','Bốn loại đạn đặc trưng sòng bạc.'],['Khiên may mắn','Bắn trúng boss khi đúng điều kiện sẽ tích 🍀 Khiên.']],
  yuki:[['Vuốt & Đuôi','Lao tới, quét vuốt tầm đầu (cúi) rồi quất đuôi sát sàn (nhảy/lướt).'],['Hơi thở / Hoa băng / Cột băng','Ba kiểu băng, chạm sàn đầu tiên nhắm đúng chỗ bạn đứng.'],['Vệt sương','Tồn tại 2 giây, dẫm vào +1 tầng Sương Giá.']],
  void:[['Đảo trọng lực','Cảnh báo rồi bạn rơi lên trần.'],['Trọng lực yếu','Nhảy bổng hơn.'],['Mìn / Giếng hút','Đặt mìn trên đường nhảy và giếng kéo bạn trôi.'],['Khe chém & Cổng không gian','Hai vết song song chừa hành lang; cổng đóng chỗ cũ, mở chỗ mới.']],
  blade:[['Ngự Đao','Có dấu hiệu ngắm trước khi lướt.'],['Vạn Kiếm Quy Tông','Mưa kiếm từ trên.'],['Phi Kiếm Liên Hoàn','Chuỗi kiếm bay liên tiếp.'],['Kiếm Trận Xoay Quét','Vòng kiếm xoay quét sân.'],['Khai Thiên Nhất Kiếm','Tụ lực rồi chém một nhát cực mạnh.']],
  spirit:[['Ngọc vương miện báo trước','Ngọc đổi màu báo hệ đạn sắp tới.'],['Băng / Độc / Lửa','Gọi đạn theo hệ đã báo.']],
  zombie:[['Phải hạ zombie trước','Boss chỉ bị thương khi hết zombie; mỗi loại cần số đạn khác nhau.'],['Thả bọc trứng','Chạm trứng để phá trước khi nở (không mất máu).'],['Phun bào tử','Gây Nhiễm Độc.'],['Tiến hóa toàn sân','Zombie mạnh lên. Ném lõi độc ngược làm Nữ Hoàng mất 15% máu.']],
  cube:[['Phình to','Chuỗi cầu nhỏ báo trước rồi phình to bịt lối (luôn chừa khe).'],['Lưới quét','Cả hàng ô nổ lần lượt, chừa cột an toàn.'],['Đa giác / Nảy / Bóng ma','Đa giác, cầu nảy và bóng ma. Từ vòng 6 chồng tới 3 đòn.'],['3 pha','Pha tăng theo máu (66% / 33%) và có Độc Huyền Xà, Thủ Hộ.']],
  cthulhu:[['Cổ Thần thức tỉnh','Mở pha mạnh hơn.'],['Xúc tu / Đứt dây','Quất xúc tu và kéo bạn.'],['Hút máu','Hút máu bạn để hồi cho mình.']],
  vampire:[['Kết Ấn Huyết Nguyệt','Không bị trúng đòn 3 giây thì hồi máu chậm.'],['Sương máu','Biến mất rồi hiện ra gần bạn.'],['Dây hút máu','Khóa mục tiêu trước khi ném.'],['Tóm 3 đợt','Tay không bắt bạn qua 3 đợt.']],
  dragon:[['Giáp Vảy Rồng','Phải phá vỡ để Cự Long choáng.'],['Dậm chân – Động đất','Kích hoạt động đất của bản đồ.'],['Nhịp Đập Tổ Mẫu / Chướng khí','Tơ dính, dịch ăn mòn và khí độc lan từ mép tường.'],['Lực hút Quy Khư','Báo trước 1,2s rồi hút bạn vào tâm xoáy.']],
  sword:[['Sa Thạch Phóng Trượng','Loạt đạn cát hình quạt nhắm bạn.'],['Bão Cát Phán Quyết','Bão cát quét sân.'],['Trói Buộc Linh Hồn','🪢 Trói chân và 🤐 Câm lặng.'],['Nghi Thức Tế Thần Mặt Trời','Đạn thiêu đốt 🔥 diện rộng.']],
  pharaoh:[['Trùng Sinh','Hết máu hồi sinh vào giai đoạn 2.'],['Nghi Thức Đăng Thần','Sát thương tăng theo từng tầng.'],['Bắn thẳng 3 phát','Mỗi phát có vạch ngắm 0,28s.'],['Chúc Phúc','Vòng hồi máu: bắn dồn để phá vỡ, boss choáng.']],
  jester:[['Tiết mục','10 giây một lần, kéo dài 6 giây.'],['Đoàn xiếc','Thêm bản sao theo mốc Điểm Vui Vẻ 30/60/90.'],['Chết Thay','Hiến tế bản sao để hồi 30% máu.'],['Đạn bất ngờ','Ngẫu nhiên, to dần theo điểm vui vẻ.']],
  ngu:[['Cáp Mô','Kéo bạn bằng lưỡi rồi cắn.'],['Bò Cạp / Xà Độc','Đuôi bọ cạp, rắn độc.'],['Rết Độc','Khiên phản đòn + Ấn Rết – đừng bắn!'],['Nhện Độc','Kén tơ làm choáng.'],['Ngũ Độc Tề Phát','Combo: Nhện → Cáp Mô → Bò Cạp → Xà Độc.'],['Đan dược gỡ ấn','Giải Ấn cho bạn.']],
  tortoise:[['Thủy triều','Vòng sóng: cung đậm nguy hiểm / cung nhạt an toàn.'],['Giọt nước','Lơ lửng rồi rơi.'],['Hút Quy Khư','Hút bạn về boss.'],['Lột xác & Giáp Gai','Kén bảo vệ, phá kén; chạm gai bị phản.']],
  bugking:[['Tiến hóa','Ấu Trùng → Thiếu Niên → Trưởng Thành → Đỉnh Phong.'],['Xung Phong Lửa','Lao tới để lại vệt lửa trên sàn.'],['Tấn Công / Huyết Nộ','Sóng xung kích, Huyết Nộ đánh kép.'],['Cuồng Bạo','Mất dần máu, hết hạn thì Kiệt sức.']],
  vanngathi:[['Khí Thế Vạn Ngã','Sóng lan khắp bản đồ, chỉ lướt (bất tử) mới né.'],['Cự Thủ','Mặt đất phát sáng đỏ 0,6s rồi bàn tay khổng lồ trồi lên.'],['Thiên Thủ','Hàng chục tay xương lao từ hai bên và trên cao, đẩy lùi.'],['Nghịch Lưu Hộ Thân Ấn','Hấp thụ 80% sát thương thành bùa cường hóa; xả thành sóng xung kích.'],['Bếp Trưởng / Nhóm Lửa','Cắt bám theo bạn 8s và lửa dồn nhịp.']],
  nguyenvuong:[['Cắt','Đường chém bay, bám theo khi Bếp Trưởng.'],['Nhóm Lửa','Cột lửa có báo hiệu.'],['Kỵ Sĩ Hô Hấp Pháp','Kiếm thuật mạnh và rộng hơn.'],['Kỵ Sĩ Thủ Hộ','Giáp huyết giảm 75% sát thương.'],['Vô Hình Trảm','Sát thương gần như vô hình quanh boss, chỉ có vòng nhiễu báo hiệu.']],
  huyetky:[['Thánh Kiếm','Kiếm bay và chém vùng sau báo hiệu.'],['Vô Hình Trảm','Vệt chém huyết sắc.'],['Thủ Hộ','Kết giới huyết ngọc lục giác, xung lực đẩy lùi khi kết thúc.'],['Nội Thương / Tích Sát','Cộng dồn đòn gây thêm sát thương.'],['Đàn Quạ','8s giảm 50% sát thương nhận vào.']],
  hiemhoa:[['Vuốt cận chiến','Vuốt, lên, chéo, đâm, phục kích.'],['Nội Thương / Tích Sát','5 dấu Nội Thương, Tích Sát tăng dần.'],['Đàn Quạ','8s giảm 50% sát thương nhận vào.'],['Pha bạo liệt','Lộ đầu quạ, đánh nhanh hơn.']],
  onha:[['Truy Kích','Báo hiệu rồi bám sát cận chiến.'],['Ẩn Sát','Vòng lông vũ báo điểm xuất hiện.'],['Đàn Quạ','Hóa thành bầy quạ.'],['Nội Thương / Tích Sát','Cộng dồn gây thêm sát thương.']],
  tuthan:[['Vòng Xoay Tử Thần','Quăng lưỡi hái xoay về phía trước (có đường báo). Chạm vách/sàn thì xoay thêm 2 vòng rồi bay về như boomerang. Dưới 50% máu ném 2 lưỡi.'],['Phán Tử','Đồng hồ cát phóng tia tím (có vùng báo). Trúng thì tạm trừ 50% máu trong 8 giây; nếu bạn còn sống sẽ được trả lại phần đã trừ.'],['Mê Hồn','Đầu lâu bay tới; trúng thì 4,5 giây điều khiển bị trễ nhịp (~0,3s).'],['Linh Thể','Tử Thần chui vào vách ẩn thân (không thể bị đánh), rồi lao ngang sân tập kích. Có băng báo: NHẢY (thấp) hoặc CÚI (cao).'],['Lồng Giam Tử Thần','Viền sân sáng lên rồi lưỡi hái chạy men vách–sàn–trần 1 vòng (nhảy qua phần chạy trên sàn). Dưới 50% máu có thêm lưỡi chạy ngược chiều.'],['Án Tử','Khi máu bạn ≤ 20: 40% mỗi lần boss niệm Án Tử, 1 giây sau kết liễu — lướt (dash) hoặc né vô hình để thoát.'],['Combo','Tử Lệnh Liên Hoàn (Phán Tử → Vòng Xoay) · Mê Hồn Giam Lồng · Linh Thể Truy Hồn (Linh Thể → Vòng Xoay).']],
  pnguyet:[['Xà Châm','Phóng phi tiêu có ti tuyến vàng (ti tuyến không gây sát thương). Trúng người: gây sát thương, phi tiêu bám lại rồi thu hồi, gây sát thương lần 2 và kéo bạn lên không một đoạn ngắn. Trúng vách/sàn thì dội hướng khác; chạm vách lần 2 thì thu về.'],['Khổng Tước Vũ','Khi bạn bị kéo rời mặt đất, boss phóng ngay 3 đợt phi tiêu hình quạt (đợt sau lệch khe so với đợt trước).'],['Ẩn Tuyến','Buff 10 giây: ti tuyến vàng chuyển sang trong suốt, chỉ còn thấy phi tiêu.'],['Thập Xà','Mỗi 20% máu đã mất, boss phóng thêm 1 xà châm cùng lúc (tối đa 5).'],['Bách Xà','Dưới 40% máu: xà châm có thể phóng từ nhiều vị trí trên vách/trần (có vòng báo hiệu) và bay nhanh hơn 35%.'],['Combo','Ám Tuyến Liên Hoàn (Ẩn Tuyến → 2 loạt châm) · Song Châm Thu Hồi · Thiên Châm Dạ Vũ (3 loạt châm liên tiếp). Không chia giai đoạn.']],
  imu:[['Haki Vũ Trang','Cường hóa 7 giây: đòn của Imu bỏ qua giáp/khiên của bạn, và Imu giảm 45% sát thương nhận vào.'],['Haki Quan Sát','Kích hoạt 8 giây: khi đạn của bạn bay tới gần, Imu né sang bên; có tỉ lệ dịch chuyển ra sau lưng và tung ngay Combo Lục Thức.'],['Combo Lục Thức','4 bước có báo hiệu: Đẩy lùi → Hất tung → Chém 3 nhát → Đá xuống đất. Hụt bước đầu hoặc bước hai thì combo đứt và Imu bị hở.'],['Haki Bá Vương','Mái vòm áp lực: không cúi sẽ nhận sát thương; cúi xuống thì bị làm chậm 3 giây nhưng chỉ nhận một nửa sát thương.'],['Đánh Cắp Bản Ngã','Đảo ngược điều khiển 5–7 giây: Trái↔Phải, Nhảy↔Cúi.'],['Combo','Vương Quyền Xuyên Giáp (Vũ Trang → Lục Thức) · Bá Vương Đảo Ngược (Bản Ngã → Bá Vương) · Thiên Nhãn Truy Sát (Quan Sát → 2 nhát chém). Không chia giai đoạn.']],
  kdtt:[['Tri Thức Là Sức Mạnh','Triệu hồi 3–5 cuốn sách quanh boss, mỗi cuốn bay ra và bung 1 chiêu ngẫu nhiên của boss khác (Thiên Kiếp sét đánh, Đao Phong quét ngang, Ngũ Độc vũng độc, Pharaoh đạn dẫn, Tinh Linh vòng quả cầu, Bồng Lai mưa kiếm). Có vòng báo hiệu và tên boss nguồn trên mỗi cuốn.'],['Tri Thức Ô Nhiễm','Đọc chú, dừng game và ra câu hỏi đột xuất 10 giây: trả lời đúng — không thưởng gì; sai hoặc hết giờ — mất 12% máu tối đa.'],['Đòn nền','Đập Sách (lao tới đập xuống đất, có vòng báo) và Tia Tri Thức (chỉ tay, tia sét tím quét ngang: nhảy hoặc cúi theo chữ báo hiệu).'],['Combo','Thư Viện Bạo Loạn · Tia Tri Thức Hủy Diệt · Ô Nhiễm Lan Tràn (câu hỏi rồi tia và đập sách liên tiếp). Không chia giai đoạn.']],
  tanthan:[['Thần Khu (Phase 1)','Búa. Giảm 80% hiệu lực khống chế lên boss.'],['Thần Phạt','Dịch chuyển tới trước mặt rồi đập búa: trúng chính diện x2 sát thương, đứng gần bị lôi điện tê liệt. Nhảy lên để né.'],['Thần Lực Gia Trì','Mỗi đòn đánh thường +1 tầng (tối đa 3): đẩy lùi mạnh hơn, Thần Phạt nhanh hơn và rộng hơn.'],['Thần Kiếm (Phase 2, dưới 60%)','Chuỗi 3 đòn quét: thấp (nhảy) → cao (đứng thấp) → rộng (lướt).'],['Ấn Phán Xét','Mỗi lần trúng đòn nhận 1 ấn, đủ 5 ấn mất 2% máu tối đa.'],['Phạt Thiên Mâu (Phase 3, dưới 30%)','Duy nhất 1 ngọn mâu không thể phá hủy, xuyên vách ra vách khác rồi truy đuổi, càng lâu càng nhanh và đau.'],['Combo','Thần Phạt Liên Hoàn · Phán Xét Thần Kiếm · Thiên Phạt Giáng Thế.']],
  hondon:[['Chùy Hư Vô','Bay / cắm đất / thu về kèm xích.'],['Tay Hư Không','Bàn tay hư không giáng xuống.'],['Hố đen Hỗn Độn Bạo','Hút rồi nổ.'],['Vết nứt không gian','Báo trước rồi gây sát thương 3s.'],['Hỗn Độn Đồng Hóa','Phase 2: khiên hấp thụ sát thương.']],
  sugia:[['Thời Chi Thủ','Cướp lõi bằng cầu thời gian; chạm cầu hoặc bắn để đoạt lại.'],['Khóa Thời Gian','Sóng xung kích tím, lướt đúng lúc để né.'],['Khởi Động Lại','Hồi máu – đánh nặng để ngắt.'],['Thời Gian Che Lấp','Che khuất tầm nhìn, có tia lóe báo vị trí.'],['Hồi Quy Vết Nứt & Đứt Gãy Không Gian','Hố sàn tua ngược; hai rìa màn hình nối thông.']]
 };
 function bossSkills(el,d,k){
   const arr=BOSS_SK[d.ai]||BOSS_SK[k];if(!arr)return;
   const h=document.createElement('div');h.style.cssText='margin-top:14px;font-weight:bold;color:#e2e8f0;font-size:15px';h.textContent='💢 Kỹ năng của Boss ('+arr.length+')';el.appendChild(h);
   arr.forEach(([n,t])=>{const r=document.createElement('div');r.style.cssText='margin:6px 0;padding:8px 10px;border-left:3px solid '+(d.c||'#f87171')+';background:#0f172a;border-radius:6px;font-size:13px;line-height:1.5;color:#cbd5e1';r.innerHTML='<b style="color:#e2e8f0">'+esc(n)+'</b><br>'+esc(t);el.appendChild(r)});
 }
 function bossList(el){Object.keys(BOSSES).forEach(k=>{const d=BOSSES[k];el.appendChild(row(iconBox(d.e||'👑',56,d.c),'<b style="color:#e2e8f0">'+esc(d.n)+'</b><br><span style="'+sub+'">Bản đồ: '+esc(mapName(k))+'</span>',()=>go(e=>bossDetail(e,k),(d.e||'👑')+' '+d.n)))})}
 function bossDetail(el,k){
   const d=BOSSES[k],top=document.createElement('div');top.style.cssText='display:flex;gap:14px;align-items:center';top.appendChild(iconBox(d.e||'👑',96,d.c));
   const tx=document.createElement('div');tx.innerHTML='<b style="font-size:18px;color:'+(d.c||'#e2e8f0')+'">'+esc(d.n)+'</b><br><span style="'+sub+'">Boss của bản đồ '+esc(mapName(k))+'</span>';top.appendChild(tx);el.appendChild(top);
   const m=MAPS.find(x=>x.id===k),pool=ENV_POOL[k]||(m&&m.fav)||[];
   const L=['📍 <b>Bản đồ:</b> '+esc(mapName(k)),
    '🎲 <b>Xuất hiện:</b> ngẫu nhiên ở vòng có bản đồ này (có thể bật chế độ Boss mỗi vòng trong menu).',
    '⏱️ <b>Vòng 1–3:</b> Boss dạng <i>sống sót</i> – chịu đựng đến hết thời gian, máu Boss tự giảm dần.',
    '⚔️ <b>Từ vòng 4:</b> Boss dạng <i>chiến đấu</i> – bấm J / nút Bắn để hạ gục. Thời gian vòng tối thiểu 55 giây; hết giờ Boss nổi giận.',
    '❤️ <b>Máu (xấp xỉ):</b> vòng 4 ≈ '+Math.round(1.5*(220+50*4))+', vòng 8 ≈ '+Math.round(1.5*(220+50*8))+', vòng 12 ≈ '+Math.round(1.5*(220+50*12))+' (nhiều thanh máu khi lên vòng cao).',
    '🔥 <b>Nổi giận:</b> khi máu dưới 40%, Boss ra đòn nhanh và mạnh hơn.',
    '🏆 <b>Phần thưởng khi hạ:</b> xu (80 + 20×vòng với Boss chiến đấu), hồi máu, 1 giáp, các vòng sau đạn chậm hơn 20%.'];
   if(pool.length)L.push('💥 <b>Đạn đặc trưng của bản đồ:</b> '+esc(pool.map(t=>bn[t]||t).join(', ')));
   info(el,L);
   bossSkills(el,d,k);
 }
 // ---- Map
 function mapList(el){MAPS.forEach(m=>{const sw=document.createElement('div');sw.style.cssText='width:56px;height:56px;border-radius:8px;flex:none;border:2px solid '+(m.acc||'#334155')+';background:linear-gradient('+(m.c&&m.c[0]||'#000')+','+(m.c&&m.c[1]||'#111')+')';const bs=BOSSES[m.id];
   el.appendChild(row(sw,'<b style="color:#e2e8f0">'+esc(m.name)+'</b><br><span style="'+sub+'">'+(bs?'Boss: '+esc(bs.n):'Không có Boss riêng')+'</span>',()=>go(e=>mapDetail(e,m),'🗺️ '+m.name)))})}
 function mapDetail(el,m){
   const sw=document.createElement('div');sw.style.cssText='height:90px;border-radius:10px;border:2px solid '+(m.acc||'#334155')+';background:linear-gradient('+(m.c&&m.c[0]||'#000')+','+(m.c&&m.c[1]||'#111')+');position:relative;overflow:hidden';
   const fl=document.createElement('div');fl.style.cssText='position:absolute;left:0;right:0;bottom:0;height:14px;background:'+(m.fl||'#0f172a');sw.appendChild(fl);el.appendChild(sw);
   const bs=BOSSES[m.id],L=['🗺️ <b>Tên:</b> '+esc(m.name),'🧱 <b>Bục đứng:</b> '+((m.plat||[]).length)+' bục'];
   L.push('💥 <b>Đạn ưu tiên:</b> '+((m.fav||[]).length?esc(m.fav.map(t=>bn[t]||t).join(', ')):'—'));
   L.push('🚫 <b>Đạn bị loại:</b> '+((m.no||[]).length?esc(m.no.map(t=>bn[t]||t).join(', ')):'không có'));
   if(ENV_POOL[m.id])L.push('🏞️ <b>Khi chọn làm môi trường:</b> chỉ có đạn '+esc(ENV_POOL[m.id].map(t=>bn[t]||t).join(', ')));
   L.push('👑 <b>Boss:</b> '+(bs?esc(bs.n):'chưa có'));
   info(el,L);
   if(bs){const b=row(iconBox(bs.e||'👑',48,bs.c),'<b style="color:#e2e8f0">'+esc(bs.n)+'</b><br><span style="'+sub+'">Xem chi tiết Boss</span>',()=>go(e=>bossDetail(e,m.id),(bs.e||'👑')+' '+bs.n));b.style.marginTop='10px';el.appendChild(b)}
 }
 // ---- Lõi
 let coreTier='all';
 function coreList(el){
   const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px';
   [['all','Tất cả'],['bac','🥈 Bạc'],['vang','🥇 Vàng'],['kim','💎 Kim cương']].forEach(([k,n])=>{const b=document.createElement('button');b.className='btn';b.style.cssText='margin:0;padding:6px 10px;font-size:13px'+(coreTier===k?';border-color:#fbbf24':'');b.textContent=n;b.onclick=()=>{coreTier=k;show(coreList,stack[stack.length-1].t)};bar.appendChild(b)});el.appendChild(bar);
   BUFFS.filter(b=>!b.t.startsWith('Môi trường:')&&(coreTier==='all'||b.tier===coreTier)).forEach(b=>el.appendChild(row(iconBox(b.ic||'✨',48,TIER_COL[b.tier]),'<b style="color:#e2e8f0">'+esc(b.t)+'</b>'+(b.risk?' <span style="color:#f87171;font-size:11px">⚠ rủi ro</span>':'')+'<br><span style="font-size:11px;color:'+TIER_COL[b.tier]+'">'+TIER_NAME[b.tier]+' · '+durText(b.dur)+'</span><br><span style="'+sub+'">'+esc(b.d).slice(0,90)+(String(b.d).length>90?'…':'')+'</span>',()=>go(e=>coreDetail(e,b),(b.ic||'✨')+' '+b.t))));
 }
 function coreDetail(el,b){
   const top=document.createElement('div');top.style.cssText='display:flex;gap:14px;align-items:center';top.appendChild(iconBox(b.ic||'✨',96,TIER_COL[b.tier]));
   const tx=document.createElement('div');tx.innerHTML='<b style="font-size:18px;color:#e2e8f0">'+esc(b.t)+'</b><br><span style="color:'+TIER_COL[b.tier]+'">'+TIER_NAME[b.tier]+'</span>';top.appendChild(tx);el.appendChild(top);
   const L=['📜 <b>Mô tả:</b> '+esc(b.d),'⏳ <b>Thời hạn:</b> '+durText(b.dur)];
   if(b.skill)L.push('⌨️ <b>Loại:</b> kỹ năng chủ động'+(SKDEF[b.skill]?' – dùng phím của ô kỹ năng (Q/E/R), hồi chiêu '+(SKDEF[b.skill].cd>=999?'dùng 1 lần':SKDEF[b.skill].cd+'s'):''));
   if(/Chỉ xuất hiện khi/.test(b.d))L.push('🔗 <b>Lõi có điều kiện:</b> chỉ rút được khi đã đạt điều kiện ghi trong mô tả.');
   if(b.risk)L.push('⚠️ <b>Thẻ viền đỏ:</b> có đánh đổi rủi ro cao.');
   L.push('🎁 <b>Cách nhận:</b> chọn 1 trong 3 thẻ sau mỗi vòng (Bạc 60% · Vàng 30% · Kim cương 10%).');
   info(el,L);
 }
 // ---- Kỹ năng
 function skillList(el){Object.keys(SKDEF).forEach(id=>{const d=SKDEF[id],card0=BUFFS.find(b=>b.skill===id||(b.d&&b.d.indexOf('['+(d.k||'').toUpperCase()+']')>=0));
   el.appendChild(row(iconBox((d.n.match(/^\S+/)||['⚔️'])[0],48),'<b style="color:#e2e8f0">'+esc(d.n)+'</b><br><span style="'+sub+'">Phím ô kỹ năng (Q/E/R) · '+(d.cd>=999?'dùng 1 lần':'hồi chiêu '+d.cd+'s')+(card0?' · '+esc(String(card0.d).slice(0,100)):'')+'</span>'))})}
 ov.querySelector('#libBack').onclick=back;ov.querySelector('#libClose').onclick=close;
 ov.addEventListener('click',e=>{if(e.target===ov)close()});
 $('bHelp').onclick=()=>{stack.length=0;ov.classList.remove('hide');go(home,'📚 Thư viện')};
})();

document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());

/* ============ CỬA HÀNG & XU ============ */
let SHOP={coins:0,owned:['pig'],equip:'pig'};
function loadShop(){try{const r=JSON.parse(localStorage.getItem('ad_shop')||'null');if(r)SHOP=Object.assign(SHOP,r)}catch(e){}updateCoinUI()}
function saveShop(){try{localStorage.setItem('ad_shop',JSON.stringify(SHOP))}catch(e){}}
function addCoin(n=1){SHOP.coins+=n;saveShop();updateCoinUI()}
function updateCoinUI(){$('cn').textContent=SHOP.coins;$('cnm').textContent=SHOP.coins}
function curSpr(){const s=SKINS.find(x=>x.id===SHOP.equip)||SKINS[0];return s.img()}
function renderShop(){
 $('shc').textContent=SHOP.coins;
 const box=$('shl');box.innerHTML='';
 SKINS.forEach(s=>{
   const owned=SHOP.owned.includes(s.id),eq=SHOP.equip===s.id;
   const c=document.createElement('div');c.className='card';
   c.innerHTML=`<div class="skprev" style="background-image:url(${s.img().src})"></div><div class="t">${s.name}${s.fx?' ✨':''}</div><div class="d">${owned?(eq?'✅ Đang dùng':'Đã sở hữu'):'🪙 '+s.price}</div>`;
   const b=document.createElement('button');
   b.className='btn '+(owned?(eq?'o':'g'):'');
   b.textContent=owned?(eq?'Đang dùng':'Trang bị'):'Mua';
   b.disabled=owned&&eq;
   b.onclick=()=>{
     if(!owned){
       if(SHOP.coins<s.price){$('shm').textContent='Không đủ 🪙 để mua '+s.name;return}
       SHOP.coins-=s.price;SHOP.owned.push(s.id);
     }
     SHOP.equip=s.id;saveShop();updateCoinUI();
     $('shm').textContent=(owned?'Đã trang bị ':'Đã mua & trang bị ')+s.name;
     renderShop();
   };
   c.appendChild(b);box.appendChild(c);
 });
}
$('bShop').onclick=()=>{$('shm').textContent='';renderShop();$('m-shop').classList.remove('hide')};
$('bShopClose').onclick=()=>$('m-shop').classList.add('hide');

/* ============ LOOP ============ */
let last=performance.now();
function loop(now){
 requestAnimationFrame(loop);
 const dt=Math.max(0,Math.min(.033,(now-last)/1000));last=now;
 const rot=needRotate();
 $('rot').classList.toggle('hide',!rot);
 if(!rot){
   if(G.mode==='playing')step(dt);
   else if(G.mode==='menu')G.t+=dt;
   else if(G.mode==='quiz'&&Q.kind==='pop')popTick(dt);
   else if(G.mode==='quiz'&&Q.qt>0&&Q.kind!=='pop'){Q.qt-=dt;$('qexp').textContent='⏱ '+Math.max(0,Q.qt).toFixed(1)+'s';if(Q.qt<=0)answer(-1)}
   if(G.mode==='playing'||G.mode==='quiz'||G.mode==='over'||G.mode==='buff')drawHUD();
   draw();
 }
 jumpPressed=false;dashPressed=false;
}

/* ============ NHIỀU NGƯỜI CHƠI (ĐỒNG ĐỘI LUÂN PHIÊN) ============
   Mỗi người có trạng thái riêng (HP, lõi, kỹ năng, thẻ...). Mỗi vòng lần lượt từng người chơi cùng một map.
   Đội QUA VÒNG nếu có ÍT NHẤT 1 người qua vòng. Người ngã giữa vòng được đồng đội kéo dậy ở vòng sau. */
const MP={on:false,n:1,ps:[],cur:0,passed:false,skip:false,pending:false};
const MPX=new Set(['map','boss','bullets','parts','texts','banner','bannerT','mode','round','best','t','rsKeep','envPool','blocks','timeLeft','shake','flash','glitch','curPool','rr']);
function mpClone(v,seen){
 if(v===null||typeof v!=='object')return v;
 const pr=Object.getPrototypeOf(v);if(pr!==Object.prototype&&pr!==Array.prototype&&pr!==null)return v;
 if(seen.has(v))return seen.get(v);
 const o=Array.isArray(v)?[]:{};seen.set(v,o);for(const k in v)o[k]=mpClone(v[k],seen);return o;
}
function mpSnap(){
 const seen=new Map(),g={};
 for(const k of Object.keys(G)){if(!MPX.has(k))g[k]=mpClone(G[k],seen)}
 return {P:mpClone(P,seen),G:g};
}
function mpLoad(sn){
 const seen=new Map();
 for(const k of Object.keys(P))delete P[k];
 Object.assign(P,mpClone(sn.P,seen));
 for(const k of Object.keys(G)){if(!MPX.has(k)&&!(k in sn.G))delete G[k]}
 Object.assign(G,mpClone(sn.G,seen));
 K.l=K.r=K.d=K.u=false;
}
function mpStart(n){
 MP.on=true;MP.n=n;MP.ps=[];MP.cur=0;MP.passed=false;MP.pending=false;
 for(let i=0;i<n;i++){
  MP.skip=true;try{startRun()}finally{MP.skip=false}
  MP.ps.push({name:'Người '+(i+1),dead:false,won:false,snap:mpSnap()});
 }
 mpLoad(MP.ps[0].snap);G.round=1;G.rsKeep=false;
 hideAll();$('m-mp').classList.add('hide');
 setupRound();banner('👥 Đồng đội '+n+' người · Lượt: '+MP.ps[0].name);
}
function mpHp(i){const p=MP.ps[i];return Math.max(0,Math.round(i===MP.cur?G.hp:p.snap.G.hp))}
function mpScreen(title,msg,btn,fn){
 hideAll();G.mode='mpwait';
 const el=$('m-mp');
 const rows=MP.ps.map((p,i)=>`<div style="display:flex;justify-content:space-between;gap:18px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.12)"><span>${i===MP.cur?'▶ ':''}${p.name}</span><span>${p.dead?'💀 Đã ngã':p.won?'✅ Qua vòng':'❤️ '+mpHp(i)}</span></div>`).join('');
 el.innerHTML=`<div class="menu"><div class="logo" style="font-size:26px">${title}</div><div class="sub" style="margin:8px 0">${msg}</div><div style="min-width:240px;text-align:left;font-size:14px;margin:10px 0">${rows}</div><div class="btns"><button class="btn big g" id="mpGo">${btn}</button></div></div>`;
 el.classList.remove('hide');
 $('mpGo').onclick=()=>{el.classList.add('hide');fn()};
}
function mpTurnStart(){setupRound();banner('👤 Lượt '+MP.ps[MP.cur].name+' · Vòng '+G.round)}
function mpWin(){if(!MP.on)return;MP.passed=true;MP.ps[MP.cur].won=true;banner('✅ '+MP.ps[MP.cur].name+' qua vòng — cả đội qua vòng!')}
function mpDeath(){
 if(!MP.on)return false;
 if(MP.pending)return true;
 const later=MP.cur<MP.n-1;
 if(!later&&!MP.passed)return false;           /* người cuối, chưa ai qua vòng → vẫn được hồi sinh bằng câu hỏi */
 MP.pending=true;MP.ps[MP.cur].dead=true;G.mode='mpwait';
 setTimeout(()=>{MP.pending=false;mpAdvance('💀 '+MP.ps[MP.cur].name+' đã ngã xuống!')},0);
 return true;
}
function mpFinish(){if(!MP.on)return false;MP.ps[MP.cur].snap=mpSnap();mpAdvance('');return true}
function mpAdvance(msg){
 const me=MP.ps[MP.cur];me.snap=mpSnap();
 if(MP.cur<MP.n-1){                                   /* lượt người kế tiếp, cùng vòng + cùng map */
  MP.cur++;const nx=MP.ps[MP.cur];mpLoad(nx.snap);G.rsKeep=true;
  mpScreen('👤 Lượt của '+nx.name,(msg?msg+'<br>':'')+(MP.passed?'Đội đã qua vòng này — bạn chơi để tăng sức mạnh, ngã cũng không sao.':'Vòng '+G.round+' · '+G.map.name+(MP.ps.slice(0,MP.cur).every(p=>p.dead)?'<br>⚠️ Đồng đội đã ngã hết — hãy qua vòng cho cả đội!':'')),'▶ Bắt đầu',mpTurnStart);
  return;
 }
 if(!MP.passed){gameOver('Cả đội đã ngã xuống!');return}
 /* qua vòng mới: kéo người ngã dậy với 50% máu trung bình của đồng đội còn sống (tối thiểu 20) */
 const alive=MP.ps.filter(p=>!p.dead),avg=alive.length?alive.reduce((a,p)=>a+Math.max(0,p.snap.G.hp),0)/alive.length:30;
 const rv=Math.max(20,Math.round(avg*.5)),back=[];
 G.round++;
 MP.ps.forEach(p=>{if(p.dead){p.dead=false;const c=p.snap.P.hpCap;p.snap.G.hp=c?Math.min(c,rv):rv;const q=p.snap.P;q.burn=0;q.poison=[];q.frozen=0;q.slow=0;q.para=0;q.root=0;q.mute=0;back.push(p.name)}p.won=false});
 MP.passed=false;MP.cur=0;mpLoad(MP.ps[0].snap);G.rsKeep=false;
 mpScreen('🏁 Qua vòng '+(G.round-1)+'!',(msg?msg+'<br>':'')+(back.length?'🤝 '+back.join(', ')+' được đồng đội kéo dậy ('+rv+' máu).<br>':'')+'Sang vòng '+G.round+' · lượt '+MP.ps[0].name,'▶ Vòng '+G.round,mpTurnStart);
}
{
 const el=document.createElement('div');el.id='m-mp';el.className='ov hide';document.body.appendChild(el);
 const b=document.createElement('button');b.className='btn';b.id='bMP';b.textContent='👥 Chơi đồng đội (2–4 người)';
 $('bStart').after(b);
 b.onclick=()=>{
  const e=$('m-mp');
  e.innerHTML='<div class="menu"><div class="logo" style="font-size:24px">👥 ĐỒNG ĐỘI</div><div class="sub" style="margin:8px 0;max-width:300px">Chơi luân phiên trên cùng thiết bị, mỗi người có máu, lõi, kỹ năng riêng. Chỉ cần 1 người qua vòng là cả đội qua vòng; người ngã sẽ được kéo dậy ở vòng sau. Cả đội ngã hết = thua.</div><div class="btns"><button class="btn big g" data-n="2">2 người</button><button class="btn big g" data-n="3">3 người</button><button class="btn big g" data-n="4">4 người</button><button class="btn o" id="mpX">Quay lại</button></div></div>';
  e.classList.remove('hide');
  e.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>{e.classList.add('hide');mpStart(+x.dataset.n)});
  $('mpX').onclick=()=>e.classList.add('hide');
 };
}

/* ============ ONLINE ĐỒNG ĐỘI (WebRTC P2P, không cần server) ============
   2 người, cùng lúc, cùng vòng/map/boss; mỗi người một màn. Thấy bóng đồng đội theo thời gian thực.
   Cả đội qua vòng nếu ít nhất 1 người qua vòng; người ngã được kéo dậy ở vòng sau; cả hai ngã = thua. */
const ON={on:false,host:false,pc:null,dc:null,me:{res:null,ready:false},pt:{res:null,ready:false}};
const ON_ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};
function onEnc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function onDec(t){return JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))))}
function onSend(o){try{if(ON.dc&&ON.dc.readyState==='open')ON.dc.send(JSON.stringify(o))}catch(e){}}
function onGather(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);r()}};pc.addEventListener('icegatheringstatechange',f);setTimeout(r,5000)})}
function onLeave(){ON.on=false;try{ON.dc&&ON.dc.close()}catch(e){}try{ON.pc&&ON.pc.close()}catch(e){}ON.dc=ON.pc=null}
function onPanel(html){const e=$('m-on');e.innerHTML='<div class="menu" style="max-width:380px">'+html+'</div>';e.classList.remove('hide');return e}
function onClose(){$('m-on').classList.add('hide')}
function onMenu(){
 const e=onPanel('<div class="logo" style="font-size:24px">🌐 ONLINE ĐỒNG ĐỘI</div><div class="sub" style="margin:8px 0">Chơi cùng lúc 2 người, không cần server: trao đổi mã kết nối qua Zalo/Messenger.</div><div class="btns"><button class="btn big g" id="onH">🏠 Tạo phòng</button><button class="btn big g" id="onJ">🔑 Vào phòng</button><button class="btn o" id="onX">Quay lại</button></div>');
 $('onX').onclick=onClose;$('onH').onclick=onHost;$('onJ').onclick=onJoin;
}
function onSetup(pc){
 ON.pc=pc;
 pc.onconnectionstatechange=()=>{if(['failed','disconnected','closed'].includes(pc.connectionState))onLost()};
}
function onChan(dc){
 ON.dc=dc;
 dc.onopen=()=>{ON.on=true;ON.me={res:null,ready:false};ON.pt={res:null,ready:false};onClose();
  if(ON.host){onPanel('<div class="logo" style="font-size:22px">✅ Đã kết nối!</div><div class="sub" style="margin:8px 0">Đồng đội đã vào phòng.</div><div class="btns"><button class="btn big g" id="onGo">▶ Bắt đầu</button></div>');$('onGo').onclick=()=>{onClose();onBegin()}}
  else onPanel('<div class="logo" style="font-size:22px">✅ Đã kết nối!</div><div class="sub" style="margin:8px 0">⏳ Chờ chủ phòng bắt đầu…</div>')};
 dc.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}onMsg(m)};
 dc.onclose=onLost;
}
async function onHost(){
 onLeave();ON.host=true;
 const pc=new RTCPeerConnection(ON_ICE);onSetup(pc);onChan(pc.createDataChannel('ad'));
 onPanel('<div class="sub">⏳ Đang tạo mã phòng…</div>');
 await pc.setLocalDescription(await pc.createOffer());await onGather(pc);
 const code=onEnc(pc.localDescription);
 const e=onPanel('<div class="logo" style="font-size:20px">🏠 Mã phòng của bạn</div><div class="sub">1) Gửi mã này cho đồng đội</div><textarea id="onOut" readonly style="width:100%;height:70px;font-size:11px"></textarea><button class="btn" id="onCp">📋 Sao chép</button><div class="sub" style="margin-top:8px">2) Dán mã trả lời của đồng đội vào đây</div><textarea id="onIn" style="width:100%;height:70px;font-size:11px"></textarea><div class="btns"><button class="btn big g" id="onOk">🔗 Kết nối</button><button class="btn o" id="onX">Hủy</button></div><div class="sub" id="onSt"></div>');
 $('onOut').value=code;$('onCp').onclick=()=>{$('onOut').select();try{navigator.clipboard.writeText(code)}catch(e){document.execCommand('copy')}};
 $('onX').onclick=()=>{onLeave();onClose()};
 $('onOk').onclick=async()=>{try{await pc.setRemoteDescription(onDec($('onIn').value));$('onSt').textContent='⏳ Đang kết nối…'}catch(err){$('onSt').textContent='❌ Mã không hợp lệ'}};
}
function onJoin(){
 onLeave();ON.host=false;
 onPanel('<div class="logo" style="font-size:20px">🔑 Vào phòng</div><div class="sub">1) Dán mã phòng của chủ phòng</div><textarea id="onIn" style="width:100%;height:70px;font-size:11px"></textarea><div class="btns"><button class="btn big g" id="onOk">Tạo mã trả lời</button><button class="btn o" id="onX">Hủy</button></div><div class="sub" id="onSt"></div>');
 $('onX').onclick=()=>{onLeave();onClose()};
 $('onOk').onclick=async()=>{
  try{
   const pc=new RTCPeerConnection(ON_ICE);onSetup(pc);pc.ondatachannel=e=>onChan(e.channel);
   $('onSt').textContent='⏳ Đang tạo mã…';
   await pc.setRemoteDescription(onDec($('onIn').value));
   await pc.setLocalDescription(await pc.createAnswer());await onGather(pc);
   const code=onEnc(pc.localDescription);
   onPanel('<div class="logo" style="font-size:20px">🔑 Mã trả lời</div><div class="sub">2) Gửi mã này cho chủ phòng rồi chờ kết nối</div><textarea id="onOut" readonly style="width:100%;height:70px;font-size:11px"></textarea><button class="btn" id="onCp">📋 Sao chép</button><div class="btns"><button class="btn o" id="onX">Hủy</button></div>');
   $('onOut').value=code;$('onCp').onclick=()=>{$('onOut').select();try{navigator.clipboard.writeText(code)}catch(e){document.execCommand('copy')}};
   $('onX').onclick=()=>{onLeave();onClose()};
  }catch(err){$('onSt').textContent='❌ Mã không hợp lệ'}
 };
}
function onLost(){
 if(!ON.on)return;ON.on=false;
 if(G.mode==='mpwait'||G.mode==='over'){}
 banner('🔌 Mất kết nối đồng đội — tiếp tục chơi một mình');
 $('m-on').classList.add('hide');
 if(G.mode==='mpwait'){ if(ON.me.res==='dead'&&ON.pt.res!=='win'){gameOver('Mất kết nối khi đã ngã!')} else {ON.pt.res='dead';ON.pt.ready=true;onTryNext()} }
}
function onStartRoundLocal(map,round,first){
 const m=MAPS.find(x=>x.id===map)||MAPS[0];
 G.round=round;G.map=m;G.rsKeep=true;
 ON.me={res:null,ready:false};ON.pt={res:null,ready:false,hp:ON.pt.hp};
 $('m-on').classList.add('hide');setupRound();banner('🌐 Vòng '+G.round+' · '+G.map.name+' · cùng đồng đội');
}
function onBegin(){
 if(!ON.host)return;
 const m=pick(MAPS);onSend({t:'begin',map:m.id});onBeginLocal(m.id);
}
function onBeginLocal(map){MP.on=false;MP.skip=true;try{startRun()}finally{MP.skip=false}onStartRoundLocal(map,1)}
function onMsg(m){
 if(m.t==='begin'){onBeginLocal(m.map)}
 else if(m.t==='pos'){Object.assign(ON.pt,{x:m.x,y:m.y,f:m.f,a:m.a,hp:m.h,sc:m.sc,seen:performance.now()})}
 else if(m.t==='res'){ON.pt.res=m.v;ON.pt.hp=m.h;
  if(m.v==='win'){banner('✅ Đồng đội qua vòng — cả đội qua vòng!');G.bannerT=2}
  else banner('💀 Đồng đội đã ngã!');
  onTryNext()}
 else if(m.t==='ready'){ON.pt.ready=true;ON.pt.hp=m.h;onTryNext()}
 else if(m.t==='next'){onApplyNext(m.round,m.map)}
 else if(m.t==='over'){onClose();gameOver('Cả đội đã ngã xuống!')}
}
function onWin(){if(!ON.on)return;ON.me.res='win';onSend({t:'res',v:'win',h:G.hp});banner('✅ Bạn qua vòng — cả đội qua vòng!')}
function onDeath(){
 if(!ON.on)return false;
 if(ON.me.res==='dead'||ON.pending)return true;
 ON.pending=true;G.mode='mpwait';
 setTimeout(()=>{ON.pending=false;ON.me.res='dead';ON.me.ready=true;onSend({t:'res',v:'dead',h:0});onSend({t:'ready',h:0});
  onWaitScreen(ON.pt.res==='win'?'💀 Bạn đã ngã, nhưng đồng đội đã qua vòng!<br>Bạn sẽ được kéo dậy ở vòng sau.':'💀 Bạn đã ngã! Đồng đội còn chiến đấu — nếu họ qua vòng, cả đội qua vòng.');onTryNext()},0);
 return true;
}
function onFinish(){if(!ON.on)return false;ON.me.ready=true;onSend({t:'ready',h:G.hp});onWaitScreen('⏳ Chờ đồng đội hoàn thành vòng…');onTryNext();return true}
function onWaitScreen(msg){
 hideAll();G.mode='mpwait';
 const st=r=>r==='win'?'✅ Qua vòng':r==='dead'?'💀 Đã ngã':'⚔️ Đang chơi';
 onPanel('<div class="logo" style="font-size:22px">🌐 Vòng '+G.round+'</div><div class="sub" style="margin:8px 0">'+msg+'</div><div style="text-align:left;font-size:14px;margin:8px 0;min-width:220px"><div>Bạn: '+st(ON.me.res)+'</div><div>Đồng đội: '+st(ON.pt.res)+(ON.pt.hp?' · ❤️ '+Math.round(ON.pt.hp):'')+'</div></div>');
}
function onTryNext(){
 if(G.mode==='mpwait'&&ON.me.ready&&!ON.pt.ready)onWaitScreen(ON.me.res==='dead'?'💀 Bạn đã ngã. Chờ đồng đội…':'⏳ Chờ đồng đội hoàn thành vòng…');
 if(!(ON.me.ready&&ON.pt.ready)||!ON.host)return;
 if(ON.me.res!=='win'&&ON.pt.res!=='win'){onSend({t:'over'});onClose();gameOver('Cả đội đã ngã xuống!');return}
 const m=pick(MAPS.filter(x=>x!==G.map));onSend({t:'next',round:G.round+1,map:m.id});onApplyNext(G.round+1,m.id);
}
function onApplyNext(round,map){
 if(ON.me.res==='dead'){const rv=Math.max(20,Math.round((ON.pt.hp||30)*.5));G.hp=P.hpCap?Math.min(P.hpCap,rv):rv;P.burn=0;P.poison=[];P.frozen=0;P.slow=0;P.para=0;P.root=0;P.mute=0}
 onStartRoundLocal(map,round);
}
setInterval(()=>{if(ON.on)onSend({t:'pos',x:P.x,y:P.y,f:P.face,a:G.mode==='playing'?1:0,h:G.hp,sc:P.scale})},66);
{
 const _draw=draw;
 draw=function(){
  _draw();
  if(ON.on&&ON.pt.a&&ON.pt.x!==undefined&&performance.now()-(ON.pt.seen||0)<1500){
   const g=ON.pt,w=40*(g.sc||1),h=64*(g.sc||1);
   ctx.save();ctx.globalAlpha=.6;ctx.fillStyle='#60a5fa';ctx.strokeStyle='#1d4ed8';ctx.lineWidth=2;
   ctx.beginPath();ctx.ellipse(g.x,g.y-h/2,w/2,h/2,0,0,7);ctx.fill();ctx.stroke();
   ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.font='bold 12px Segoe UI,Arial';ctx.textAlign='center';ctx.fillText('🌐 Đồng đội ❤'+Math.round(g.hp||0),g.x,g.y-h-8);ctx.restore();
  }
 };
}
{
 const e=document.createElement('div');e.id='m-on';e.className='ov hide';e.style.zIndex=60;document.body.appendChild(e);
 const b=document.createElement('button');b.className='btn';b.id='bON';b.textContent='🌐 Chơi online đồng đội (cùng lúc)';
 $('bMP').after(b);b.onclick=onMenu;
}
loadShop();
loadBest();
try{SOUND=localStorage.getItem('ad_sound')!=='0'}catch(e){}
refreshSound();
$('best').textContent=G.best;
$('qn').textContent=QUESTIONS.length;
requestAnimationFrame(loop);

/* ============ FIT SCREEN ============ */
let STRETCH=true;try{STRETCH=localStorage.getItem('ad_stretch')!=='0'}catch(e){}
function refreshFit(){$('bFit').textContent='📐 Khung hình: '+(STRETCH?'Phóng to':'Chuẩn tỉ lệ')}
$('bFit').onclick=()=>{STRETCH=!STRETCH;try{localStorage.setItem('ad_stretch',STRETCH?'1':'0')}catch(e){}refreshFit();fitScreen()};
refreshFit();
function fitScreen(){
 const cv=$('c'),hud=$('hud'),tc=$('touch');
 const short=window.innerHeight<560;
 document.body.classList.toggle('short',short);
 const pad=short?6:12,gap=short?3:6;
 const touchOn=tc.classList.contains('on')&&!short;
 let availH=window.innerHeight-pad-(short?0:hud.offsetHeight+gap)-(touchOn?tc.offsetHeight+gap:0);
 let availW=window.innerWidth-pad;
 const sc=Math.max(0.2,Math.min(availW/900,availH/520,1.6));
 let w=Math.floor(900*sc),h=Math.floor(520*sc);
 if(short&&STRETCH){w=Math.floor(Math.min(availW,availH*2.1));h=Math.floor(Math.min(availH,w/1.45))}
 cv.style.width=w+'px';cv.style.height=h+'px';cv.style.maxWidth='none';cv.style.aspectRatio='auto';
 hud.style.width=w+'px';tc.style.width=short?'':w+'px';
}
window.addEventListener('resize',fitScreen);
window.addEventListener('orientationchange',()=>setTimeout(fitScreen,150));
if(window.ResizeObserver){let rq=0;new ResizeObserver(()=>{if(rq)return;rq=requestAnimationFrame(()=>{rq=0;fitScreen()})}).observe($('hud'))}
fitScreen();setTimeout(fitScreen,300);

/* ============ QUESTION MANAGER ============ */
const SAMPLE_Q=QUESTIONS.map(q=>({...q,o:q.o.slice()}));
const qKey=t=>String(t).toLowerCase().replace(/\s+/g,' ').trim();
const normH=h=>String(h).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
function parseAns(v,opts){
 if(typeof v==='number')return v>=0&&v<opts.length?v:-1;
 v=String(v==null?'':v).trim();
 if(/^[A-Za-z]$/.test(v)){const i=v.toUpperCase().charCodeAt(0)-65;return i<opts.length?i:-1}
 if(/^\d$/.test(v)){const i=+v;return i<opts.length?i:-1}
 const i=opts.findIndex(o=>qKey(o)===qKey(v));return i;
}
function parseDiff(v){
 const t=normH(v);
 if(t==='1'||t==='2'||t==='3')return +t;
 if(['de','easy','d'].includes(t))return 1;
 if(['trungbinh','tb','medium','vua'].includes(t))return 2;
 if(['kho','hard','k'].includes(t))return 3;
 return 2;
}
function mkQ(q,opts,ans,diff,exp){
 q=String(q||'').trim();opts=opts.map(o=>String(o==null?'':o).trim()).filter(o=>o!=='');
 if(!q||opts.length<2)return null;
 const a=parseAns(ans,opts);if(a<0)return null;
 return {q,o:opts,a,d:parseDiff(diff),e:String(exp||'').trim()};
}
function fromJsonItem(r){
 if(!r||typeof r!=='object')return null;
 const g=(...ks)=>{for(const k of Object.keys(r))if(ks.includes(normH(k))&&r[k]!=null&&r[k]!=='')return r[k]};
 let opts=g('options','o','choices','luachon');
 if(typeof opts==='string')opts=opts.split('|');
 if(!Array.isArray(opts))opts=['a','b','c','d'].map(k=>g(k,'option'+k,'dapan'+k)).filter(x=>x!=null);
 return mkQ(g('question','q','cauhoi'),opts,g('answer','a','correct','dapan','dapandung'),g('difficulty','d','level','dokho'),g('explanation','e','giaithich'));
}
function parseCSVText(text){
 text=text.replace(/^\uFEFF/,'');
 const first=text.split(/\r?\n/)[0]||'';
 const delim=[',',';','\t'].map(d=>[d,first.split(d).length]).sort((x,y)=>y[1]-x[1])[0][0];
 const rows=[];let row=[],f='',inQ=false;
 for(let i=0;i<text.length;i++){
   const c=text[i];
   if(inQ){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else inQ=false}else f+=c}
   else if(c==='"')inQ=true;
   else if(c===delim){row.push(f);f=''}
   else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[]}
   else f+=c;
 }
 row.push(f);if(row.some(x=>x.trim()!==''))rows.push(row);
 return rows;
}
function fromCSV(text){
 const rows=parseCSVText(text);if(!rows.length)return [];
 const H=['question','cauhoi','q'];
 let hasHead=rows[0].some(c=>H.includes(normH(c)));
 let idx={q:0,a:1,b:2,c:3,d:4,ans:5,diff:6,exp:7};
 if(hasHead){
   const names=rows.shift().map(normH);
   const find=(...ks)=>names.findIndex(n=>ks.includes(n));
   idx={q:find('question','cauhoi','q'),a:find('a','optiona','dapana','option1','opt1','choice1','luachon1'),
        b:find('b','optionb','dapanb','option2','opt2','choice2','luachon2'),
        c:find('c','optionc','dapanc','option3','opt3','choice3','luachon3'),
        d:find('d','optiond','dapand','option4','opt4','choice4','luachon4'),
        ans:find('answer','dapan','correct','dapandung','dapanchinhxac'),
        diff:find('difficulty','level','dokho','mucdo','diff'),
        exp:find('explanation','giaithich','note')};
 }
 const at=(r,i)=>i>=0&&i<r.length?r[i]:'';
 return rows.map(r=>mkQ(at(r,idx.q),[at(r,idx.a),at(r,idx.b),at(r,idx.c),at(r,idx.d)],at(r,idx.ans),at(r,idx.diff),at(r,idx.exp)));
}
function parseFileText(name,text){
 const t=text.replace(/^\uFEFF/,'').trim();
 if(/\.json$/i.test(name)||t[0]==='['||t[0]==='{'){
   let j=JSON.parse(t);if(!Array.isArray(j))j=j.questions||j.data||[j];
   return j.map(fromJsonItem);
 }
 return fromCSV(text);
}
function addQuestions(list){
 const seen=new Set(QUESTIONS.map(q=>qKey(q.q)));let add=0,dup=0,bad=0;
 for(const q of list){
   if(!q){bad++;continue}
   const k=qKey(q.q);if(seen.has(k)){dup++;continue}
   seen.add(k);QUESTIONS.push(q);add++;
 }
 return {add,dup,bad};
}
function saveBank(){try{localStorage.setItem('ad_questions',JSON.stringify(QUESTIONS))}catch(e){}}
const toSpec=q=>({question:q.q,options:q.o,answer:q.a,difficulty:q.d,explanation:q.e||''});
function bankSig(arr){return arr.length+':'+qKey(arr.length?arr[0].question||arr[0].q||'':'')+':'+qKey(arr.length?(arr[arr.length-1].question||arr[arr.length-1].q||''):'')}
function loadBank(){
 let emb=[];
 try{const raw=$('embedded-questions').textContent.trim();if(raw)emb=(JSON.parse(raw)||[]).map(fromJsonItem).filter(Boolean)}catch(e){}
 let saved=null;
 try{const raw=localStorage.getItem('ad_questions');if(raw)saved=JSON.parse(raw).filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length>=2)}catch(e){}
 if(saved&&saved.length){QUESTIONS.length=0;saved.forEach(q=>QUESTIONS.push(q))}
 else if(emb.length){QUESTIONS.length=0;emb.forEach(q=>QUESTIONS.push(q))}
 if(emb.length){
   const sig=bankSig(emb);let old=null;try{old=localStorage.getItem('ad_emb_sig')}catch(e){}
   if(saved&&saved.length&&old!==sig){addQuestions(emb)}
   try{localStorage.setItem('ad_emb_sig',sig)}catch(e){}
   saveBank();
 }
}
function dl(name,text,mime){
 const b=new Blob([text],{type:mime}),u=URL.createObjectURL(b),a=document.createElement('a');
 a.href=u;a.download=name;document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500);
}
function renderQM(){
 const c=[0,0,0,0];QUESTIONS.forEach(q=>c[q.d]++);
 $('qstat').innerHTML=`<span>Tổng: ${QUESTIONS.length}</span><span style="color:#34d399">Dễ: ${c[1]}</span><span style="color:#fbbf24">Vừa: ${c[2]}</span><span style="color:#f87171">Khó: ${c[3]}</span>`;
 const L=$('qlist');L.innerHTML='';
 QUESTIONS.forEach((q,i)=>{
   const r=document.createElement('div');r.className='qrow';
   const b=document.createElement('span');b.className='bd d'+q.d;b.textContent=['','Dễ','Vừa','Khó'][q.d];
   const t=document.createElement('span');t.className='tx';t.textContent=q.q;
   const x=document.createElement('button');x.className='x';x.textContent='✕';x.title='Xóa câu này';
   x.onclick=()=>{
     if(QUESTIONS.length<=1){$('qmsg').textContent='Cần giữ lại ít nhất 1 câu hỏi.';return}
     QUESTIONS.splice(i,1);saveBank();renderQM();
   };
   r.append(b,t,x);L.appendChild(r);
 });
 $('qn').textContent=QUESTIONS.length;
}
$('bQM').onclick=()=>{$('qmsg').textContent='';renderQM();$('m-qm').classList.remove('hide')};
$('bQClose').onclick=()=>$('m-qm').classList.add('hide');
$('qfile').onchange=async e=>{
 const files=[...e.target.files];let msg=[];
 for(const f of files){
   try{
     const r=addQuestions(parseFileText(f.name,await f.text()));
     msg.push(`📄 ${f.name}: +${r.add} câu mới, ${r.dup} trùng, ${r.bad} lỗi`);
   }catch(err){msg.push(`📄 ${f.name}: không đọc được (${err.message})`)}
 }
 saveBank();renderQM();$('qmsg').textContent=msg.join('\n');e.target.value='';
};
$('bQReset').onclick=()=>{
 if(!confirm('Xóa toàn bộ câu hỏi đã nạp và quay về bộ câu mẫu?'))return;
 QUESTIONS.length=0;SAMPLE_Q.forEach(q=>QUESTIONS.push({...q,o:q.o.slice()}));
 saveBank();renderQM();$('qmsg').textContent='Đã đặt lại về bộ câu mẫu.';
};
$('bTpl').onclick=()=>{
 const csv='\uFEFFquestion,A,B,C,D,answer,difficulty,explanation\r\n"Thủ đô của Việt Nam là gì?","Hà Nội","Huế","Đà Nẵng","Cần Thơ",A,1,"Hà Nội là thủ đô."\r\n"2 + 2 bằng mấy?","3","4","5","6",B,1,"2 + 2 = 4."\r\n';
 dl('mau_cau_hoi.csv',csv,'text/csv;charset=utf-8');
};
$('bExport').onclick=()=>{
 if(!window.CONTENT_BUILT){dl('questions.json',JSON.stringify(QUESTIONS.map(toSpec),null,1),'application/json');$('qmsg').textContent='Đã tải questions.json. Chép file này vào thư mục content/ của repo để cập nhật câu hỏi.';return}
 const json=JSON.stringify(QUESTIONS.map(toSpec)).replace(/</g,'\\u003c');
 const out=ORIG_HTML.replace(/(<script id="embedded-questions"[^>]*>)[\s\S]*?(<\/script>)/,(m,a,b)=>a+json+b);
 dl('Arena_Dodge_Quiz_Survival_cauhoi.html',out,'text/html;charset=utf-8');
 $('qmsg').textContent=`Đã xuất file game kèm ${QUESTIONS.length} câu hỏi. Gửi file .html này cho người khác là chơi được ngay.`;
};
loadBank();$('qn').textContent=QUESTIONS.length;
/* ============ XUẤT / NHẬP DỮ LIỆU NGƯỜI CHƠI ============ */
const SAVE_VERSION=1;
function exportSave(){
 return {app:'arena-dodge',v:SAVE_VERSION,at:new Date().toISOString(),
  shop:{coins:SHOP.coins,owned:SHOP.owned,equip:SHOP.equip},best:G.best||0,
  settings:{sound:SOUND,stretch:STRETCH,bossAlways:BOSS_ALWAYS},
  questions:QUESTIONS.map(toSpec)};
}
function migrateSave(d){ /* khi đổi cấu trúc, thêm các bước nâng cấp v1→v2… ở đây */ return d }
function importSave(d){
 if(!d||d.app!=='arena-dodge')throw new Error('Không phải file dữ liệu của game này');
 if(typeof d.v!=='number'||d.v>SAVE_VERSION)throw new Error('File dữ liệu từ phiên bản game mới hơn (v'+d.v+'), hãy cập nhật game');
 d=migrateSave(d);
 if(d.shop){
  SHOP.coins=Math.max(0,+d.shop.coins||0);
  const ids=SKINS.map(s=>s.id);
  SHOP.owned=Array.from(new Set(['pig'].concat((d.shop.owned||[]).filter(x=>ids.includes(x)))));
  SHOP.equip=SHOP.owned.includes(d.shop.equip)?d.shop.equip:'pig';
  saveShop();updateCoinUI();
 }
 if(typeof d.best==='number'){G.best=Math.max(G.best||0,d.best);saveBest()}
 if(d.settings){
  try{
   if(typeof d.settings.sound==='boolean'){SOUND=d.settings.sound;refreshSound()}
   if(typeof d.settings.stretch==='boolean'){STRETCH=d.settings.stretch;localStorage.setItem('ad_stretch',STRETCH?'1':'0');refreshFit();fitScreen()}
   if(typeof d.settings.bossAlways==='boolean'){BOSS_ALWAYS=d.settings.bossAlways;localStorage.setItem('ad_boss_always',BOSS_ALWAYS?'1':'0');refreshBossBtn()}
  }catch(e){}
 }
 if(Array.isArray(d.questions)&&d.questions.length){
  const list=d.questions.map(fromJsonItem).filter(Boolean);
  if(list.length){QUESTIONS.length=0;list.forEach(q=>QUESTIONS.push(q));saveBank();$('qn').textContent=QUESTIONS.length}
 }
}
$('bSaveOut').onclick=()=>{
 dl('arena-dodge-save-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(exportSave(),null,1),'application/json');
 $('savem').textContent='Đã xuất dữ liệu (xu, skin, kỷ lục, cài đặt, ngân hàng câu hỏi).';
};
$('saveIn').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{importSave(JSON.parse(await f.text()));renderShop();$('savem').textContent='Đã nhập dữ liệu từ '+f.name+'.'}
 catch(err){$('savem').textContent='Không nhập được: '+err.message}
 e.target.value='';
};

function showErr(t){var b=document.getElementById('errbox');if(!b)return;b.style.display='block';b.textContent=t;b.onclick=function(){b.style.display='none'};clearTimeout(window.__et);window.__et=setTimeout(function(){b.style.display='none'},6000)}
window.addEventListener('error',function(ev){if(/ResizeObserver/i.test(ev.message||''))return;showErr('Lỗi: '+ev.message+' (dòng '+ev.lineno+')')});
window.addEventListener('unhandledrejection',function(ev){if(/ResizeObserver/i.test(String(ev.reason)))return;showErr('Lỗi: '+ev.reason)});
