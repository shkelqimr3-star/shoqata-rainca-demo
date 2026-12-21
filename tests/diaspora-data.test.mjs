import test from "node:test";
import assert from "node:assert/strict";
import {aggregateDiaspora,validCountry,normalizeCity,MIN_GROUP_SIZE} from "../lib/diaspora-data.ts";
const row=(id,code="CH",city="Zürich",extra={})=>({sourceIndex:String(id),binding:"id-"+id,countryCode:code,city,consent:true,verified:true,revision:"r",updatedAt:new Date(),...extra});
const ids=new Map(Array.from({length:100},(_,id)=>[String(id),"id-"+id]));
test("does not publish country groups smaller than the privacy threshold",()=>{
  const result=aggregateDiaspora(Array.from({length:MIN_GROUP_SIZE-1},(_,id)=>row(id)),ids,100);
  assert.deepEqual(result.countries,[]);assert.equal(result.represented,0);assert.equal(result.countryCount,0);
});
test("counts only verified consenting active identities; duplicates and stale bindings are ignored",()=>{
  const rows=[...Array.from({length:5},(_,id)=>row(id)),row(0),row(5,"CH","Zürich",{verified:false}),row(6,"CH","Zürich",{consent:false}),row(7,"CH","Zürich",{binding:"wrong"}),row(999)];
  const result=aggregateDiaspora(rows,ids,100);
  assert.equal(result.represented,5);assert.equal(result.countries[0].count,5);assert.equal(result.countries[0].cities[0].count,5);
  assert.equal(JSON.stringify(result).includes("sourceIndex"),false);assert.equal(JSON.stringify(result).includes("id-"),false);
});
test("city data remain suppressed even in a published country; capitalization and spaces are unified",()=>{
 const rows=[row(0,"CH"," Zürich "),row(1,"CH","ZÜRICH"),row(2,"CH","Bern"),row(3,"CH","Bern"),row(4,"CH","Basel")];
 const initial=aggregateDiaspora(rows,ids,100);
 assert.equal(initial.countryCount,1);assert.equal(initial.cityCount,0);
 for(let i=5;i<8;i++)rows.push(row(i,"CH","zürich"));
 const result=aggregateDiaspora(rows,ids,100);
 assert.equal(result.cityCount,1);assert.equal(result.countries[0].cities[0].count,5);
 assert.equal(normalizeCity("  Bad   Ragaz  "),"Bad Ragaz");
});
test("country validation includes Kosovo, excludes unsupported values",()=>{
 assert.equal(validCountry("XK"),true);assert.equal(validCountry("CH"),true);assert.equal(validCountry("Switzerland"),false);
});
