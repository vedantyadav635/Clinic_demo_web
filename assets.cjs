const sharp=require('sharp'),fs=require('fs'),dir='C:/Users/vedan/.codex/generated_images/01a2c5c4-8dd3-7d81-b128-a62fcaf20578/'
fs.mkdirSync('public/images',{recursive:true})
for(const name of fs.readdirSync(dir)){
const src=dir+name
if(name.startsWith('exec-7d78'))sharp(src).webp().toFile('public/images/hero.webp')
if(name.startsWith('exec-88f1'))for(let i=0;i<16;i++)sharp(src).extract({left:Math.round(i%4*313.5)+4,top:Math.floor(i/4)*313+4,width:305,height:305}).webp().toFile('public/images/'+i+'.webp')
if(name.startsWith('exec-19b0'))for(let i=0;i<20;i++){
const row=i>>0,y=[0,354,692,980,1254],j=Math.floor(row/5),x=j===2?[0,246,482,748,998,1254]:j===3?[0,250,498,740,977,1254]:[0,250,500,752,1002,1254]
sharp(src).extract({left:x[i%5],top:y[j],width:x[i%5+1]-x[i%5],height:y[j+1]-y[j]}).webp().toFile('public/images/p'+i+'.webp')
}}
