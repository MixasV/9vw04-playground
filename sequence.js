"use strict";
const SEQUENCES=Object.freeze({
 normalize(value){return String(value??"").toUpperCase().replace(/\s+/g,"");},
 find(cells,value,mode="strict",axis="rows"){
  const query=this.normalize(value);
  if(!query||!/^[A-Z0-9]+$/.test(query))return {query,valid:!query||/^[A-Z0-9]+$/.test(query),matches:[],ids:new Set()};
  const field=axis==="columns"?"column":"row",within=field==="row"?"column":"row";
  const targets=new Set(query),groups=new Map(),matches=[],ids=new Set();
  for(const cell of cells){const n=cell[field];if(!groups.has(n))groups.set(n,[]);groups.get(n).push(cell);}
  for(const [group,items] of [...groups.entries()].sort((a,b)=>a[0]-b[0])){
   const tokens=items.slice().sort((a,b)=>a[within]-b[within]).flatMap(cell=>[cell.letter,cell.digit].map(char=>({char:String(char).toUpperCase(),id:ARRANGEMENT.id(cell)})));
   if(mode==="strict"){
    const projected=tokens.filter(token=>targets.has(token.char));
    for(let i=0;i+query.length<=projected.length;){
     const slice=projected.slice(i,i+query.length);
     if(slice.map(t=>t.char).join("")===query){
      const pairIds=[...new Set(slice.map(t=>t.id))];matches.push({group,ids:pairIds});pairIds.forEach(id=>ids.add(id));i+=query.length;
     }else i++;
    }
   }else{
    let position=0,chosen=[];
    for(const token of tokens){
     if(token.char!==query[position])continue;
     chosen.push(token.id);position++;
     if(position===query.length){
      const pairIds=[...new Set(chosen)];matches.push({group,ids:pairIds});pairIds.forEach(id=>ids.add(id));position=0;chosen=[];
     }
    }
   }
  }
  return {query,valid:true,matches,ids};
 }
});
