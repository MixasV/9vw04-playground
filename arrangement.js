"use strict";
const ARRANGEMENT=Object.freeze({
 id(cell){return (cell.sourceRow??cell.row)+":"+(cell.sourceColumn??cell.column);},
 alphabet(start,reverse){
  const normal="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),order=reverse?normal.reverse():normal;
  const index=order.indexOf(start);
  return index>0?order.slice(index).concat(order.slice(0,index)):order;
 },
 view(cells,source,mode,start="",reverse=false){
  const order=this.alphabet(start,reverse),rank=new Map(order.map((letter,index)=>[letter,index]));
  const copies=cells.map(cell=>({...cell,sourceRow:cell.row,sourceColumn:cell.column}));
  if(mode==="cyclicColumns")return this.cyclicView(copies,source,start||"O");
  const sorted=["sortRows","sortColumns","letterColumns","digitRows","digitColumns"].includes(mode);
  if(!sorted)return {cells:copies,geometry:VIEWER_CORE.physicalLayout(source,mode),headers:null};
  const rows=source.xBoundaries.length,cols=source.xBoundaries[0].length-1;
  const metrics=this.glyphLayout(source);
  const cellW=metrics.cellW,cellH=metrics.cellH;
  const ncols=mode==="letterColumns"?26:cols;
  const geometry={width:ncols*cellW,height:rows*cellH,xBoundaries:Array.from({length:rows},()=>Array.from({length:ncols+1},(_,i)=>i*cellW)),yBoundaries:Array.from({length:rows+1},(_,i)=>i*cellH)};
  const digitMode=mode==="digitRows"||mode==="digitColumns";
  const compare=digitMode?(a,b)=>(reverse?-1:1)*(Number(a.digit)-Number(b.digit)):(a,b)=>rank.get(a.letter)-rank.get(b.letter);
  if(mode==="letterColumns"){
   for(const cell of copies)cell.column=rank.get(cell.letter)+1;
  }else if(mode==="sortRows"||mode==="digitRows"){
   for(let r=1;r<=rows;r++){
    const group=copies.filter(c=>c.sourceRow===r).sort((a,b)=>compare(a,b)||a.sourceColumn-b.sourceColumn);
    group.forEach((c,i)=>{c.column=i+1;});
   }
  }else{
   for(let c=1;c<=cols;c++){
    const group=copies.filter(x=>x.sourceColumn===c).sort((a,b)=>compare(a,b)||a.sourceRow-b.sourceRow);
    group.forEach((x,i)=>{x.row=i+1;});
   }
  }
  return {cells:copies,geometry,headers:mode==="letterColumns"?order:null,glyphLayout:metrics};
 },
 cyclicView(cells,source,start){
  cells.sort((a,b)=>a.sourceRow-b.sourceRow||a.sourceColumn-b.sourceColumn);
  const cycle=cells.slice(0,26).map(c=>c.letter);
  if(new Set(cycle).size!==26||cells.some((c,i)=>c.letter!==cycle[i%26]))throw new Error("Source letters do not form a complete repeating cycle");
  const index=cycle.indexOf(start);
  if(index<0)throw new Error("Invalid cycle start letter");
  const headers=cycle.slice(index).concat(cycle.slice(0,index));
  const offset=headers.indexOf(cells[0].letter),rows=Math.ceil((offset+cells.length)/26);
  cells.forEach((c,i)=>{const position=offset+i;c.row=Math.floor(position/26)+1;c.column=position%26+1;});
  const metrics=this.glyphLayout(source),{cellW,cellH}=metrics;
  const geometry={width:26*cellW,height:rows*cellH,xBoundaries:Array.from({length:rows},()=>Array.from({length:27},(_,i)=>i*cellW)),yBoundaries:Array.from({length:rows+1},(_,i)=>i*cellH)};
  return {cells,geometry,headers,glyphLayout:metrics,cyclic:true};
 },
 glyphLayout(source){
  if(!source.glyphMetrics||source.glyphMetrics.length!==1050)throw new Error("Missing raster glyph metrics");
  let radius=0,above=0,below=0;
  for(const [x,y,w,h,ax,ay] of source.glyphMetrics){
   radius=Math.max(radius,ax-x,x+w-ax);
   above=Math.max(above,ay-y);below=Math.max(below,y+h-ay);
  }
  const slotW=2*radius+4,cellW=2*slotW+4,cellH=Math.max(58,above+below+12);
  return {slotW,cellW,cellH,anchorY:Math.floor((cellH-above-below)/2)+above};
 },
 placements(cell,source,view){
  const [tx,ty,tw,th]=VIEWER_CORE.rect(cell,view.geometry);
  if(!view.glyphLayout){
   const [sx,sy,sw,sh]=VIEWER_CORE.rect({row:cell.sourceRow,column:cell.sourceColumn},source);
   return [[sx,sy,sw,sh,tx+Math.floor((tw-sw)/2),ty+Math.floor((th-sh)/2),sw,sh]];
  }
  const m=view.glyphLayout,offset=((cell.sourceRow-1)*25+cell.sourceColumn-1)*2;
  return [0,1].map(i=>{
   const [sx,sy,sw,sh,ax,ay]=source.glyphMetrics[offset+i];
   const center=tx+2+Math.floor(m.slotW/2)+i*m.slotW;
   return [sx,sy,sw,sh,center-(ax-sx),ty+m.anchorY-(ay-sy),sw,sh];
  });
 },
 missing(view){
  if(!view.headers||view.cyclic)return [];
  const occupied=new Set(view.cells.map(c=>c.row+":"+c.column)),empty=[];
  for(let row=1;row<view.geometry.yBoundaries.length;row++)for(let column=1;column<=view.headers.length;column++)
   if(!occupied.has(row+":"+column))empty.push({row,column});
  return empty;
 },
 draw(ctx,image,source,view){
  ctx.fillStyle="#000";ctx.fillRect(0,0,view.geometry.width,view.geometry.height);
  ctx.imageSmoothingEnabled=false;
  for(const cell of view.cells){
   for(const placement of this.placements(cell,source,view))ctx.drawImage(image,...placement);
  }
  ctx.fillStyle="#a5a5a5";
  for(const cell of this.missing(view)){
   const [x,y,w,h]=VIEWER_CORE.rect(cell,view.geometry);
   ctx.fillRect(x+Math.floor(w/2)-6,y+Math.floor(h/2)-1,12,2);
  }
 }
});
