{
const g=document.querySelector('canvas').getContext('2d');g.scale(2,2)
const rad=Math.PI/180,R=232,X=328,Y=216,lat=22*rad
function point(l,b){l=(l+92)*rad;b*=rad;let z=Math.cos(b)*Math.cos(l);return [X+R*Math.cos(b)*Math.sin(l),Y-R*(Math.cos(lat)*Math.sin(b)-Math.sin(lat)*z),Math.sin(lat)*Math.sin(b)+Math.cos(lat)*z]}
const land=[
'-168 65 -160 70 -150 71 -141 69 -131 70 -127 69 -120 69 -113 67 -107 68 -98 64 -94 68 -86 67 -91 63 -95 60 -92 57 -84 55 -81 51 -79 55 -78 59 -76 62 -71 61 -68 58 -65 60 -60 55 -56 52 -60 50 -67 49 -71 47 -65 48 -64 45 -60 46 -65 43 -67 45 -70 43 -70 41 -74 40 -76 37 -75 35 -81 31 -80 26 -81 25 -84 30 -89 30 -90 29 -94 30 -97 27 -97 22 -94 18 -91 19 -90 21 -87 21 -89 16 -84 16 -83 11 -79 9 -77 9 -74 11 -71 12 -70 10 -63 11 -59 8 -51 4 -49 0 -42 -3 -35 -6 -45 -24 -59 -39 -71 -54 -80 -7 -78 4 -77 7 -83 8 -86 12 -92 14 -96 16 -101 17 -106 21 -110 27 -114 31 -111 25 -110 23 -114 26 -117 32 -121 36 -124 41 -124 48 -123 49 -127 51 -130 55 -137 58 -141 60 -150 59 -156 56 -163 55 -158 59 -166 60 -160 64',
'-72 79 -59 82 -24 83 -12 79 -20 71 -23 68 -39 65 -44 60 -50 62 -54 69 -58 75',
'-90 72 -82 74 -73 72 -62 66 -67 63 -79 66 -85 70','-122 73 -111 76 -99 72 -106 69 -119 71','-96 76 -78 82 -65 81 -79 76','-59 48 -56 51 -52 47 -56 47','-85 22 -80 23 -74 20 -78 20','-74 20 -69 19 -72 18','-17 14 -10 29 10 37 28 33 24 -9 10 -24 8 3 -10 5'
].map(t=>{let v=t.split(' ').map(Number),p=new Path2D();for(let i=0;i<v.length;i+=2)p.lineTo(v[i],v[i+1]);p.closePath();return p})
let halo=g.createRadialGradient(X,Y,40,X,Y,260);['#11345322','#10537455','#198ca566','#10cdc500'].forEach((c,i)=>halo.addColorStop([0,.76,.89,1][i],c))
g.fillStyle=halo;g.fillRect(0,0,590,235)
g.strokeStyle='#5be8f666';g.beginPath();g.arc(X,Y,R,0,7);g.stroke()
for(let j=0;j<2;j++)for(let a=-180;a<=180;a+=15){g.beginPath();for(let b=-180;b<=180;b++){if(Math.abs(j?a:b)>90)continue;let [x,y,z]=j?point(b,a):point(a,b);if(z>0)g.lineTo(x,y);else g.moveTo(x,y)}g.strokeStyle='#6dc3ed26';g.lineWidth=.65;g.stroke()}
for(let b=-8;b<85;b+=.94)for(let l=-180;l<0;l+=.94/Math.cos(b*rad)){let [x,y,z]=point(l,b);if(z<0||y>235||!land.some(p=>g.isPointInPath(p,l*2,b*2)))continue;g.fillStyle='rgba(74,208,219,'+(.33+.48*z*(.5+.5*Math.sin(b*33+l*12)))+')';g.beginPath();g.arc(x,y,1.19,0,7);g.fill()}
const nodes=[[-123,49],[-114,51],[-79,44],[-74,41],[-118,34],[-96,32],[-63,45],[-2,53],[-100,20]].map(p=>point(...p))
for(let [a,b,h] of [[0,2,62],[1,5,26],[4,2,93],[5,3,32],[2,7,104],[6,7,65],[4,8,14],[3,8,27],[0,4,24]]){
let [x,y]=nodes[a],[u,v]=nodes[b];g.strokeStyle='#55f6dbab';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2,(y+v)/2-h,u,v);g.stroke()}
for(let [x,y] of nodes){g.shadowColor='#15ffda';g.shadowBlur=16;g.fillStyle='#99ffea';g.beginPath();g.arc(x,y,3,0,7);g.fill();g.shadowBlur=0;g.beginPath();g.arc(x,y,7,0,7);g.stroke()}
}
