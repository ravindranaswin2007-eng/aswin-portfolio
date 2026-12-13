const fs=require('fs');
const get=x=>fs.readFileSync('src/'+x,'utf8');
let css=get('style.css').replace(/url\((fonts\/.*?\.woff)\)/g,(_,path)=>'url(data:font/woff;base64,'+fs.readFileSync('src/'+path).toString('base64')+')');
let html=get('index.html').replace('/* STYLE */',()=>css);
for(let a of ['scene','app'])html=html.replace('/* '+a.toUpperCase()+' */',()=>get(a+'.js'));
html=html.replace('__POSE_DATA__',fs.readFileSync('src/pose.bin').toString('base64'));
fs.writeFileSync('index.html',html);
