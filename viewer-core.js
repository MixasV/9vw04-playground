"use strict";
const VIEWER_CORE=Object.freeze({
 matches(cell,category,selected){return selected.size===0||selected.has(cell[category==="letters"?"letter":category==="digits"?"digit":"color"]);},
 classify(cell,filters){
  const letter=filters.letters.has(cell.letter),digit=filters.digits.has(cell.digit),color=filters.colors.has(cell.color);
  const active=filters.letters.size+filters.digits.size+filters.colors.size>0;
  return {visible:!active||letter||digit||color,overlap:letter&&digit};
 },
 rect(cell,geometry){const r=cell.row-1,c=cell.column-1,x=geometry.xBoundaries[r],y=geometry.yBoundaries;return [x[c],y[r],x[c+1]-x[c],y[r+1]-y[r]];},
 physicalLayout(geometry,mode){
  if(mode==="original")return geometry;
  const rows=geometry.xBoundaries.length,cols=geometry.xBoundaries[0].length-1;
  const uniformX=mode==="columns"||mode==="grid",uniformY=mode==="rows"||mode==="grid";
  const cellW=Math.max(...geometry.xBoundaries.flatMap(xs=>xs.slice(1).map((x,i)=>x-xs[i])));
  const cellH=Math.max(...geometry.yBoundaries.slice(1).map((y,i)=>y-geometry.yBoundaries[i]));
  return {
   width:uniformX?cols*cellW:geometry.width,height:uniformY?rows*cellH:geometry.height,
   xBoundaries:geometry.xBoundaries.map(xs=>uniformX?Array.from({length:cols+1},(_,i)=>i*cellW):xs.slice()),
   yBoundaries:uniformY?Array.from({length:rows+1},(_,i)=>i*cellH):geometry.yBoundaries.slice()
  };
 },
 drawPhysicalLayout(ctx,image,source,target){
  ctx.fillStyle="#000";ctx.fillRect(0,0,target.width,target.height);
  ctx.imageSmoothingEnabled=false;
  for(let row=1;row<=source.xBoundaries.length;row++){
   for(let column=1;column<source.xBoundaries[row-1].length;column++){
    const [sx,sy,sw,sh]=this.rect({row,column},source),[tx,ty,tw,th]=this.rect({row,column},target);
    ctx.drawImage(image,sx,sy,sw,sh,tx+Math.floor((tw-sw)/2),ty+Math.floor((th-sh)/2),sw,sh);
   }
  }
 },
 drawMask(ctx,cells,geometry,category,selected,opacity){
  ctx.clearRect(0,0,geometry.width,geometry.height);
  if(!selected.size||opacity<=0)return;
  ctx.fillStyle="rgba(0,0,0,"+Math.max(0,Math.min(1,opacity))+")";
  for(const cell of cells)if(!this.matches(cell,category,selected))ctx.fillRect(...this.rect(cell,geometry));
 },
 drawCombinedMask(ctx,cells,geometry,filters,opacity){
  ctx.clearRect(0,0,geometry.width,geometry.height);
  if(opacity<=0)return;
  ctx.fillStyle="rgba(0,0,0,"+Math.max(0,Math.min(1,opacity))+")";
  for(const cell of cells)if(!this.classify(cell,filters).visible)ctx.fillRect(...this.rect(cell,geometry));
 },
 drawEffects(ctx,cells,geometry,filters,glow,guides){
  ctx.clearRect(0,0,geometry.width,geometry.height);
  if(guides){
   ctx.save();ctx.strokeStyle="rgba(105,174,240,0.38)";ctx.lineWidth=1;
   ctx.beginPath();
   for(let r=0;r<geometry.xBoundaries.length;r++){
    const xs=geometry.xBoundaries[r],ys=geometry.yBoundaries;
    for(let c=1;c<xs.length-1;c++){ctx.moveTo(xs[c]+.5,ys[r]);ctx.lineTo(xs[c]+.5,ys[r+1]);}
   }
   ctx.stroke();ctx.restore();
  }
  if(glow){
   for(const cell of cells){
    if(!this.classify(cell,filters).overlap)continue;
    const [x,y,w,h]=this.rect(cell,geometry);
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.rect(x+4,y+4,w-8,h-8);ctx.clip("evenodd");
    ctx.strokeStyle="#ffe39a";ctx.lineWidth=2;ctx.shadowColor="#ffba52";ctx.shadowBlur=6;
    ctx.strokeRect(x+2,y+2,w-4,h-4);ctx.restore();
   }
  }
 }
});
