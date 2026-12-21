"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicDiaspora } from "@/lib/diaspora-data";
import { countryName, MIN_GROUP_SIZE } from "@/lib/diaspora-data";
import rawShapes from "@/data/diaspora-world.json";

type Shape={code:string;name:string;label:number[];polygons:number[][][][]};
const shapes=rawShapes as Shape[];
type View="europe"|"world";
const extents={europe:[-25,33,45,73],world:[-180,-60,180,82]} as const;
const references=new Set(["CH","DE","AT","FR","IT","GB","SE","NO","ES","RS","AL","XK","NL","BE","DK","PL","TR"]);
const mercator=(lat:number)=>Math.log(Math.tan(Math.PI/4+Math.max(-85,Math.min(85,lat))*Math.PI/360))*180/Math.PI;

export default function DiasporaMap({data}:{data:PublicDiaspora}){
  const [view,setView]=useState<View>("europe");
  const [selected,setSelected]=useState<string|null>(null);
  const [hover,setHover]=useState<string|null>(null);
  const [search,setSearch]=useState("");
  const canvas=useRef<HTMLCanvasElement>(null);
  const wrapper=useRef<HTMLDivElement>(null);
  const paths=useRef<{code:string;path:Path2D}[]>([]);
  const [size,setSize]=useState({w:800,h:480});
  const groups=new Map(data.countries.map(c=>[c.code,c]));
  const chosen=data.countries.find(c=>c.code===selected);
  const match=shapes.find(s=>s.code===selected);
  const hoverGroup=data.countries.find(c=>c.code===hover);
  const hoverShape=shapes.find(s=>s.code===hover);
  const filtered=data.countries.filter(c=>[c.name,c.code,...c.cities.map(city=>city.name)].some(v=>v.toLocaleLowerCase("sq").includes(search.toLocaleLowerCase("sq").trim())));
  useEffect(()=>{
    const node=wrapper.current;if(!node)return;
    const sync=()=>{const r=node.getBoundingClientRect();const w=Math.round(r.width);if(w>0)setSize({w,h:Math.max(300,Math.min(530,Math.round(w*.63)))});};
    sync();const ob=new ResizeObserver(sync);ob.observe(node);return()=>ob.disconnect();
  },[]);
  useEffect(()=>{
    const node=canvas.current;if(!node)return;
    const ctx=node.getContext("2d");if(!ctx)return;
    const {w,h}=size,dpr=Math.min(window.devicePixelRatio||1,3);
    node.width=Math.round(w*dpr);node.height=Math.round(h*dpr);node.style.width=w+"px";node.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle="#e1ebe8";ctx.fillRect(0,0,w,h);
    const [west,south,east,north]=extents[view],n=mercator(north),s=mercator(south);
    const scale=Math.min((w-26)/(east-west),(h-22)/(n-s));
    const offsetX=(w-(east-west)*scale)/2,offsetY=(h-(n-s)*scale)/2;
    const project=(lon:number,lat:number):[number,number]=>[offsetX+(lon-west)*scale,offsetY+(n-mercator(lat))*scale];
    const makePath=(shape:Shape)=>{const path=new Path2D();for(const polygon of shape.polygons){for(const ring of polygon){ring.forEach((point,i)=>{const [x,y]=project(point[0],point[1]);if(i===0)path.moveTo(x,y);else path.lineTo(x,y);});path.closePath();}}return path;};
    ctx.strokeStyle="#c6d9d4";ctx.lineWidth=.55;
    const steps=view==="europe"?10:30;
    for(let lon=Math.ceil(west/steps)*steps;lon<=east;lon+=steps){const [x,y]=project(lon,south);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let lat=Math.ceil(south/steps)*steps;lat<=north;lat+=steps){const [x,y]=project(west,lat);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    const max=Math.max(1,...data.countries.map(c=>c.count));
    paths.current=[];
    for(const shape of shapes){const path=makePath(shape),group=groups.get(shape.code),isSelected=shape.code===selected,isHover=shape.code===hover;
      const weight=group?Math.max(.25,group.count/max):0;
      ctx.fillStyle=isSelected?"#0e5139":group?("hsl(146 34% "+(69-weight*31)+"%)"):"#f5f4ec";
      ctx.fill(path,"evenodd");
      ctx.lineWidth=isSelected?2:isHover?1.7:.8;ctx.strokeStyle=isSelected?"#0a3b28":isHover?"#297457":"#b9c9bd";ctx.stroke(path);
      paths.current.push({code:shape.code,path});
    }
    // Country labels use public Natural Earth label points, not member locations.
    const drawn:{x:number;y:number}[]=[];
    for(const shape of shapes){if(!groups.has(shape.code)&&!(view==="europe"&&references.has(shape.code)))continue;
      const [x,y]=project(shape.label[0],shape.label[1]);if(x<13||x>w-13||y<16||y>h-15||drawn.some(p=>Math.hypot(p.x-x,p.y-y)<(w<500?21:33)))continue;
      const group=groups.get(shape.code);
      if(group){ctx.beginPath();ctx.arc(x,y,Math.max(9,Math.min(19,7+Math.sqrt(group.count))),0,2*Math.PI);ctx.fillStyle=shape.code===selected?"#e9b86f":"#245b42";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=shape.code===selected?"#153626":"white";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(group.count),x,y);}
      else{ctx.fillStyle="#52685c";ctx.font="600 10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(shape.code,x,y);}
      drawn.push({x,y});
    }
    // Fixed village reference pin: approximate village center; no personal locations.
    const [rx,ry]=project(21.699,42.379);
    if(rx>0&&rx<w&&ry>0&&ry<h){ctx.beginPath();ctx.arc(rx,ry,5,0,2*Math.PI);ctx.fillStyle="#b86d37";ctx.fill();ctx.lineWidth=2;ctx.strokeStyle="#fff";ctx.stroke();ctx.font="700 11px system-ui";ctx.fillStyle="#5b3e28";ctx.textAlign=rx>w-65?"right":"left";ctx.textBaseline="middle";ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.strokeText("Raincë",rx+(rx>w-65?-9:9),ry+9);ctx.fillText("Raincë",rx+(rx>w-65?-9:9),ry+9);}
  },[size,view,selected,hover,data]);
  function hit(event:React.PointerEvent<HTMLCanvasElement>){
    const node=canvas.current,ctx=node?.getContext("2d");if(!node||!ctx)return null;
    const box=node.getBoundingClientRect();
    const x=(event.clientX-box.left)*node.width/box.width,y=(event.clientY-box.top)*node.height/box.height;
    return [...paths.current].reverse().find(p=>ctx.isPointInPath(p.path,x,y,"evenodd"))?.code??null;
  }
  function select(code:string){setSelected(code);const item=shapes.find(s=>s.code===code);if(item&&(item.label[0]<-25||item.label[0]>45||item.label[1]<33||item.label[1]>73))setView("world");}
  return <div className="diaspora-map-layout">
    <section className="diaspora-map-card"><div className="diaspora-map-bar"><div><h2>Harta e komunitetit</h2><p>{data.countryCount?data.countryCount+" shtete me statistika të publikuara":"Pa statistika të publikuara ende"}</p></div><div className="diaspora-map-buttons" aria-label="Pamja e hartës"><button type="button" aria-pressed={view==="europe"} onClick={()=>{setView("europe");setHover(null)}}>Evropa</button><button type="button" aria-pressed={view==="world"} onClick={()=>{setView("world");setHover(null)}}>Bota</button><button type="button" onClick={()=>{setSelected(null);setHover(null)}} aria-label="Hiq përzgjedhjen">↺</button></div></div>
      <div ref={wrapper} className="diaspora-canvas-wrap"><canvas ref={canvas} aria-label="Hartë gjeografike e shteteve. Për zgjedhje me tastierë përdor listën pranë hartës." role="img" onPointerMove={event=>{const code=hit(event);if(code!==hover)setHover(code)}} onPointerLeave={()=>setHover(null)} onPointerUp={event=>{const code=hit(event);if(code)select(code)}}/><div className="diaspora-map-hover" aria-hidden="true">{hoverShape?<><strong>{hoverGroup?.name||((hoverShape.code.length===2)?countryName(hoverShape.code):hoverShape.name)}</strong><span>{hoverGroup?hoverGroup.count+" anëtarë":"Nuk ka statistikë të publikuar"}</span></>:<><strong>{view==="europe"?"Evropa":"Bota"}</strong><span>Prek një shtet për detaje</span></>}</div></div>
      <div className="diaspora-legend"><span><i className="diaspora-legend-dot"/>Me të dhëna të publikuara</span><span><i className="diaspora-legend-dot neutral"/>Pa të dhëna të publikuara</span><span><i className="diaspora-legend-dot home"/>Raincë</span></div><p className="diaspora-map-source">Kufijtë: <a href="https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/" target="_blank" rel="noreferrer">Natural Earth (1:110m)</a> · hartë e përgjithësuar; nuk tregon adresa personale.</p></section>
    <section className="diaspora-data-card"><div className="diaspora-data-heading"><h2>{selected?(chosen?.name||(match?.code.length===2?countryName(match.code):match?.name)||countryName(selected)):"Shtetet"}</h2>{selected&&<button type="button" onClick={()=>setSelected(null)}>Të gjitha</button>}</div>
    {selected?<div className="diaspora-selection">{chosen?<><strong className="diaspora-big-count">{chosen.count}</strong><p>Anëtarë me deklarim të verifikuar dhe pëlqim</p><h3>Qytetet e publikuara</h3>{chosen.cities.length?<ul>{chosen.cities.map(city=><li key={city.name}><span>{city.name}</span><b>{city.count}</b></li>)}</ul>:<p className="diaspora-muted">Nuk ka qytete që arrijnë pragun e publikimit.</p>}</>:<div className="diaspora-empty"><h3>Ende pa statistikë publike</h3><p>Nuk nënkupton se nuk ka anëtarë në këtë shtet. Të dhënat e paplota dhe grupet nën {MIN_GROUP_SIZE} nuk publikohen.</p></div>}</div>:<>
    {data.countries.length?<><label className="diaspora-search">Kërko shtet ose qytet<input value={search} onChange={event=>setSearch(event.target.value)} placeholder="p.sh. Zvicër"/></label><div className="diaspora-country-list">{filtered.length?filtered.map(country=><button type="button" key={country.code} className="diaspora-country-row" onClick={()=>select(country.code)}><div className="diaspora-country-meta"><span><strong>{country.name}</strong><small>{country.cities.length?country.cities.length+" qytete të publikuara":"Vetëm statistika shtetërore"}</small></span><b>{country.count}</b></div><div className="diaspora-bar"><i style={{width:100*country.count/Math.max(1,data.represented)+"%"}}/></div></button>):<p className="diaspora-muted">Nuk u gjet asnjë rezultat.</p>}</div></>:<div className="diaspora-empty"><h3>Ndihmo të plotësojmë hartën</h3><p>Vendbanimet do të shfaqen pas deklarimit, verifikimit dhe pëlqimit të anëtarëve.</p><a className="diaspora-action" href="/portali#diaspora">Plotëso vendbanimin →</a></div>}</>}
    </section>
  </div>;
}
