"use strict";
const $=id=>document.getElementById(id);
const filters={letters:new Set(),digits:new Set(),colors:new Set()};
const categories=["letters","digits","colors"];
const fields={letters:"letter",digits:"digit",colors:"color"};
const groupIds={letters:"letterChips",digits:"digitChips",colors:"colorChips"};
const sortingModes=Array.from($("layoutMode").querySelectorAll("optgroup option"),option=>option.value);
const im=$("original"),vp=$("viewport"),stage=$("stage"),slider=$("zoom"),mask=$("mask"),ctx=mask.getContext("2d"),effects=$("effects"),fx=effects.getContext("2d"),aligned=$("aligned");
let mode="fit",view=ARRANGEMENT.view(PHYSICAL_CELLS,GEOMETRY,"original"),displayGeometry=view.geometry;
let beforeFullscreen=null,fullscreenPending=false;
let search={query:"",valid:true,matches:[],ids:new Set()};
for(const canvas of [mask,effects]){canvas.width=GEOMETRY.width;canvas.height=GEOMETRY.height;}
for(const letter of ARRANGEMENT.alphabet("",false)){$("alphabetStart").add(new Option(letter,letter));$("cycleStart").add(new Option(letter,letter));}
$("cycleStart").value="O";
function label(category,key){return category==="colors"?({standard_white_pink:"White / pink",grey_o:"Gray",blue_gm:"Blue",lavender_n:"Lavender"}[key]||key):key;}
function reset(){for(const category of categories)filters[category].clear();$("sequenceInput").value="";render();}
function classify(cell){
 const ordinary=VIEWER_CORE.classify(cell,filters);
 if(!search.query||!search.valid)return ordinary;
 const visible=search.ids.has(ARRANGEMENT.id(cell));
 return {visible,overlap:visible&&ordinary.overlap};
}
function refreshSearch(){
 const scope=$("sequenceScope").value,strict=$("sequenceMode").value==="strict";
 search=SEQUENCES.find(scope==="sourceRows"?PHYSICAL_CELLS:view.cells,$("sequenceInput").value,$("sequenceMode").value,scope==="viewColumns"?"columns":"rows");
 $("sequenceHint").textContent=strict?"Characters outside the query are ignored. Extra occurrences of query characters between steps break a match.":"Any intervening characters, including repeated query characters, are allowed. The first complete match is selected, then the search resumes after it.";
 $("sequenceResult").textContent=!search.valid?"Use Latin letters and digits only.":search.query?("Complete matches: "+search.matches.length+" · unique pairs: "+search.ids.size):"Enter a sequence. Matching is case-insensitive.";
}
function redrawMask(){
 const dim=Number($("dim").value);
 $("dimLabel").textContent=dim+"%";
 ctx.clearRect(0,0,displayGeometry.width,displayGeometry.height);
 if(dim>0){ctx.fillStyle="rgba(0,0,0,"+(dim/100)+")";for(const cell of view.cells)if(!classify(cell).visible)ctx.fillRect(...VIEWER_CORE.rect(cell,displayGeometry));}
 VIEWER_CORE.drawEffects(fx,view.cells.filter(cell=>classify(cell).visible),displayGeometry,filters,$("glow").checked,$("guides").checked);
}
function render(){
 refreshSearch();
 const total=STATISTICS.pairCount,states=view.cells.map(cell=>({cell,...classify(cell)}));
 const count=states.filter(x=>x.visible).length,overlap=states.filter(x=>x.overlap).length;
 $("total").textContent=total;$("chosen").textContent=count;$("overlap").textContent=overlap;
 $("percent").textContent=total?(100*count/total).toFixed(1)+"%":"0%";
 const active=categories.flatMap(category=>[...filters[category]].map(key=>({category,key})));
 $("filterLabel").textContent=search.query&&search.valid?"Search: "+search.query:active.length?"Showing matches: "+active.map(({category,key})=>label(category,key)).join(", "):"No filter";
 for(const category of categories){
  const host=$(groupIds[category]),data=STATISTICS.global[category],selection=filters[category];
  host.replaceChildren();
  for(const k of Object.keys(data)){
   const b=document.createElement("button");b.type="button";b.dataset.key=k;
   b.setAttribute("aria-pressed",String(selection.has(k)));b.append(label(category,k));
   const n=document.createElement("small");n.textContent=data[k];b.append(n);
   b.onclick=()=>{selection.has(k)?selection.delete(k):selection.add(k);render();};host.append(b);
  }
 }
 $("bars").replaceChildren();
 const max=Math.max(1,...active.map(({category,key})=>STATISTICS.global[category][key]));
 if(active.length<=12){for(const {category,key} of active){
  const value=STATISTICS.global[category][key],row=document.createElement("div");row.className="bar";
  const name=document.createElement("span");name.textContent=category==="colors"?label(category,key).slice(0,4):key;name.title=label(category,key);
  const track=document.createElement("div");track.className="track";const fill=document.createElement("i");fill.style.width=(100*value/max)+"%";track.append(fill);
  const num=document.createElement("span");num.textContent=value;row.append(name,track,num);$("bars").append(row);
 }}
 const axis=$("axis").value,table=$("distribution"),field=axis==="rows"?"row":"column";
 const groupCount=axis==="rows"?displayGeometry.yBoundaries.length-1:displayGeometry.xBoundaries[0].length-1;
 table.tHead.replaceChildren();table.tBodies[0].replaceChildren();
 const header=table.tHead.insertRow();
 for(const x of [axis==="rows"?"Row":"Column",...active.map(({category,key})=>label(category,key)),"Highlighted pairs","Overlaps","Total"]){const th=document.createElement("th");th.textContent=x;header.append(th);}
 for(let number=1;number<=groupCount;number++){
  const subset=states.filter(x=>x.cell[field]===number),tr=table.tBodies[0].insertRow();
  const heading=field==="column"&&view.headers?view.headers[number-1]:number;
  for(const x of [heading,...active.map(({category,key})=>subset.filter(s=>s.cell[fields[category]]===key).length),subset.filter(x=>x.visible).length,subset.filter(x=>x.overlap).length,subset.length])tr.insertCell().textContent=x;
 }
 $("status").textContent="Source: upd91_grid-pairs.csv · "+total+" original pairs. Row and column statistics refer to the current view.";
 redrawMask();
}
for(const [id,category] of [["clearLetters","letters"],["clearDigits","digits"],["clearColors","colors"]])$(id).onclick=()=>{filters[category].clear();render();};
$("axis").onchange=render;$("all").onclick=reset;$("dim").oninput=redrawMask;$("glow").onchange=redrawMask;$("guides").onchange=redrawMask;
$("sequenceInput").oninput=render;$("sequenceMode").onchange=render;$("sequenceScope").onchange=render;
$("clearSequence").onclick=()=>{$("sequenceInput").value="";render();$("sequenceInput").focus();};
function setWidth(width){stage.style.width=width;$("columnHeaders").style.width=width;}
function fitFullscreen(){
 if(document.fullscreenElement!==vp)return;
 const style=getComputedStyle(vp),headers=$("columnHeaders"),toolbar=$("fullscreenToolbar");
 const width=vp.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
 const height=vp.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)
   -toolbar.offsetHeight-parseFloat(getComputedStyle(toolbar).marginBottom)-(headers.hidden?0:headers.offsetHeight);
 const scale=Math.min(width/displayGeometry.width,height/displayGeometry.height);
 setWidth(Math.max(1,Math.floor(displayGeometry.width*scale))+"px");
 vp.scrollLeft=0;vp.scrollTop=0;
}
function fullscreenChanged(){
 const active=document.fullscreenElement===vp;
 vp.classList.toggle("fullscreen-fit",active);
 $("fullscreenToolbar").hidden=!active;
 $("full").setAttribute("aria-pressed",String(active));
 if(active){fitFullscreen();requestAnimationFrame(fitFullscreen);}
 else if(beforeFullscreen){
  const saved=beforeFullscreen;beforeFullscreen=null;
  if(saved.mode==="fit")fit();else zoom(saved.zoom);
  vp.scrollLeft=saved.left;vp.scrollTop=saved.top;
 }
}
async function toggleFullscreen(){
 if(fullscreenPending)return;
 fullscreenPending=true;
 try{
  if(document.fullscreenElement===vp){await document.exitFullscreen();}
  else if(!document.fullscreenElement){
   beforeFullscreen={mode,zoom:Number(slider.value),left:vp.scrollLeft,top:vp.scrollTop};
   await vp.requestFullscreen();
  }
 }catch(e){if(document.fullscreenElement!==vp)beforeFullscreen=null;$("status").textContent="Full-screen mode is unavailable in this browser.";}
 finally{fullscreenPending=false;}
}
function zoom(n){mode="zoom";n=Math.max(25,Math.min(300,n));slider.value=n;setWidth((displayGeometry.width*n/100)+"px");$("zoomLabel").textContent=n+"%";}
function fit(){mode="fit";setWidth("100%");$("zoomLabel").textContent="Fit width";slider.value=Math.max(25,Math.min(300,Math.round(vp.clientWidth/displayGeometry.width*100)));}
function changeLayout(){
 const layout=$("layoutMode").value,cyclic=layout==="cyclicColumns";
 $("fullscreenMode").textContent="Layout: "+$("layoutMode").selectedOptions[0].textContent+(cyclic?" · Start "+$("cycleStart").value:"");
 if(!im.complete||im.naturalWidth!==GEOMETRY.width||im.naturalHeight!==GEOMETRY.height)return;
 const sorting=sortingModes.includes(layout)&&!cyclic;
 $("sortControls").hidden=!sorting;$("alphabetStart").disabled=layout==="digitRows"||layout==="digitColumns";
 $("cyclicControls").hidden=!cyclic;
 view=ARRANGEMENT.view(PHYSICAL_CELLS,GEOMETRY,layout,cyclic?$("cycleStart").value:$("alphabetStart").value,$("reverseSort").checked);displayGeometry=view.geometry;
 for(const canvas of [mask,effects,aligned]){canvas.width=displayGeometry.width;canvas.height=displayGeometry.height;}
 if(layout!=="original")ARRANGEMENT.draw(aligned.getContext("2d"),im,GEOMETRY,view);
 im.hidden=layout!=="original";aligned.hidden=layout==="original";
 const headers=$("columnHeaders");headers.replaceChildren();headers.hidden=!view.headers;
 if(view.headers){headers.style.gridTemplateColumns="repeat("+view.headers.length+",minmax(0,1fr))";for(const letter of view.headers){const span=document.createElement("span");span.textContent=letter;headers.append(span);}}
 $("layoutNote").textContent=cyclic?"26 columns in the original repeating letter order. The continuous sequence is preserved; incomplete first and last rows have empty cells.":layout==="original"?"Original JPEG without reconstruction.":layout==="letterColumns"?"26 columns: missing letters are marked with dashes. Dashes are not part of the source data.":layout==="sortRows"?"25 columns: existing pairs only, without gaps. Letters and digits occupy separate fixed positions.":sorting?"Raster glyphs are aligned to fixed positions. Hover over a pair to see its original coordinates.":"Original raster fragments are evenly spaced without resizing or changing their order, row or column.";
 if(document.fullscreenElement===vp)fitFullscreen();else if(mode==="fit")fit();else zoom(Number(slider.value));render();
}
function cycleSorting(direction){
 const selector=$("layoutMode"),current=sortingModes.indexOf(selector.value);
 const next=current<0?(direction>0?0:sortingModes.length-1):(current+direction+sortingModes.length)%sortingModes.length;
 selector.value=sortingModes[next];changeLayout();
}
$("layoutMode").onchange=changeLayout;$("alphabetStart").onchange=changeLayout;$("reverseSort").onchange=changeLayout;$("cycleStart").onchange=changeLayout;
$("fit").onclick=fit;$("native").onclick=()=>zoom(100);$("minus").onclick=()=>zoom(Number(slider.value)-10);$("plus").onclick=()=>zoom(Number(slider.value)+10);slider.oninput=()=>zoom(Number(slider.value));
stage.onpointermove=event=>{
 const rect=stage.getBoundingClientRect(),x=(event.clientX-rect.x)*displayGeometry.width/rect.width,y=(event.clientY-rect.y)*displayGeometry.height/rect.height;
 const row=displayGeometry.yBoundaries.findIndex((v,i)=>i>0&&y>=displayGeometry.yBoundaries[i-1]&&y<v);
 const xs=displayGeometry.xBoundaries[row-1];
 const column=xs?xs.findIndex((v,i)=>i>0&&x>=xs[i-1]&&x<v):-1;
 const cell=view.cells.find(c=>c.row===row&&c.column===column);
 $("hoverInfo").textContent=cell?cell.letter+cell.digit+" · "+label("colors",cell.color)+" · original: row "+cell.sourceRow+", column "+cell.sourceColumn+" · view: "+row+"/"+column:view.headers&&!view.cyclic&&row>0&&column>0?"— Letter "+view.headers[column-1]+" is missing from this row":"Empty cell";
};
stage.onpointerleave=()=>{$("hoverInfo").textContent="Hover over a pair to see its original coordinates.";};
im.onload=()=>{if(im.naturalWidth!==GEOMETRY.width||im.naturalHeight!==GEOMETRY.height){$("status").textContent="Unexpected JPEG dimensions.";mask.hidden=effects.hidden=true;}else{mask.hidden=effects.hidden=false;changeLayout();}};
if(im.complete&&im.naturalWidth)im.onload();
window.addEventListener("resize",()=>{if(document.fullscreenElement===vp)fitFullscreen();else if(mode==="fit")fit();});
document.addEventListener("fullscreenchange",fullscreenChanged);
$("full").onclick=toggleFullscreen;$("exitFull").onclick=toggleFullscreen;
document.addEventListener("keydown",event=>{
 if(event.defaultPrevented||event.repeat||event.isComposing||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
 if(event.target instanceof Element&&(event.target.closest("input,textarea,select")||event.target.isContentEditable))return;
 if(document.fullscreenElement===vp&&(event.key==="ArrowLeft"||event.key==="ArrowRight")){
  event.preventDefault();cycleSorting(event.key==="ArrowRight"?1:-1);
 }else if(event.code==="KeyF"||String(event.key).toLowerCase()==="f"){
  event.preventDefault();toggleFullscreen();
 }
});
im.onerror=()=>{$("status").textContent="Could not load the original JPEG. Check the image path.";mask.hidden=effects.hidden=true;};
render();
