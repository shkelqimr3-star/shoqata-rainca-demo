"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import type {ArchiveProject} from "@/lib/public-project-archive";

type Site = {id:string;name:string;address:string;lat:number;lng:number;symbol:string;projectIds:string[];records?:{title:string;year:number;category:string;detail:string}[]};
const sites:Site[]=[
 {id:"fitness",name:"Fitnesi dhe Çerdhja",address:"Centralla, Raincë",lat:42.378194,lng:21.699194,symbol:"01",projectIds:["project-cardio-2025","project-sauna-2025","project-kindergarten-2026"]},
 {id:"field",name:"Fusha e futbollit",address:"Pranë shkollës, Raincë",lat:42.378972,lng:21.699667,symbol:"02",projectIds:["project-tournament-2026"]},
 {id:"mosque",name:"Xhamia e Raincës",address:"Naim Frashëri, Raincë",lat:42.379694,lng:21.695139,symbol:"03",projectIds:["archive-2023-ramadan-rainca","archive-2015-chapel","archive-2015-carpets"],records:[{title:"Ndihmë për xhaminë e Raincës",year:2024,category:"Komunitet",detail:"3’000 CHF · 19.09.2024, sipas pasqyrës së shpenzimeve 2024."}]},
 {id:"school",name:"Shkolla fillore Zenel Hajdini",address:"Kadri Zeka, Raincë",lat:42.378778,lng:21.700000,symbol:"04",projectIds:["archive-2014-school-books","archive-2014-school-safety"],records:[{title:"Laptop për shkollën fillore Zenel Hajdini",year:2025,category:"Arsim",detail:"1’850 CHF · 27.11.2025, sipas pasqyrës së shpenzimeve janar–dhjetor 2025."}]}
];
const villageIds=["project-lighting-2025","project-maintenance-2026","archive-2014-maintenance","archive-2014-bins","archive-2014-bins-care"];
// Public, domain-restricted MapTiler browser key; configure in Vercel and redeploy.
const satelliteKey=process.env.NEXT_PUBLIC_MAPTILER_KEY?.trim() || "";
export const mapRecordYears=sites.flatMap(site=>(site.records||[]).map(record=>record.year));
export const mapRecordCategories=sites.flatMap(site=>(site.records||[]).map(record=>record.category));
const visual:Record<string,{icon:string;color:string;label:string}> = {
 fitness:{icon:"✚",color:"#287455",label:"Fitnesi & çerdhja"},
 field:{icon:"⚽",color:"#326a9b",label:"Sport"},
 mosque:{icon:"☾",color:"#a06a26",label:"Xhamia"},
 school:{icon:"▤",color:"#905480",label:"Arsim"}
};
// Leaflet 1.9.4 loaded only when the visitor opens the map. Integrity values from the official Leaflet install guide.
type Layer = {addTo:(map:MapInstance)=>Layer;bindTooltip:(label:string,options?:object)=>Layer;on:(event:string,handler:()=>void)=>Layer;getElement:()=>HTMLElement|undefined;setZIndexOffset:(offset:number)=>Layer};
type MapInstance={setView:(center:[number,number],zoom:number)=>MapInstance;fitBounds:(bounds:[number,number][],options:object)=>MapInstance;remove:()=>void;invalidateSize:()=>void;flyTo:(center:[number,number],zoom:number,options?:object)=>MapInstance;getZoom:()=>number;stop:()=>MapInstance};
type LeafletApi={map:(node:HTMLElement,options:object)=>MapInstance;tileLayer:(url:string,options:object)=>Layer;marker:(coordinates:[number,number],options:object)=>Layer;divIcon:(options:object)=>unknown};
const getLeaflet=()=> (window as Window & {L?:LeafletApi}).L;
let leafletPromise:Promise<LeafletApi>|undefined;
function loadLeaflet(){
 if(leafletPromise)return leafletPromise;
 leafletPromise=new Promise<LeafletApi>((resolve,reject)=>{
  const finish=()=>{const L=getLeaflet();if(L)resolve(L);else reject(new Error("Leaflet unavailable"));};
  const link=document.createElement("link");link.rel="stylesheet";link.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";link.integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";link.crossOrigin="anonymous";
  link.onload=()=>{
   if(getLeaflet()){finish();return;}
   const script=document.createElement("script");script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";script.crossOrigin="anonymous";script.onload=finish;script.onerror=()=>reject(new Error("Map script unavailable"));document.head.appendChild(script);
  };
  link.onerror=()=>reject(new Error("Map stylesheet unavailable"));
  document.head.appendChild(link);
 }).catch(error=>{leafletPromise=undefined;throw error;});
 return leafletPromise;
}

export default function RaincaProjectMap({projects,year,category,includeFinancialRecords,onOpen}:{projects:ArchiveProject[];year:number|null;category:string;includeFinancialRecords:boolean;onOpen:(p:ArchiveProject,e:React.MouseEvent<HTMLButtonElement>)=>void}){
 const box=useRef<HTMLDivElement>(null);
 const host=useRef<HTMLDivElement>(null);
 const mapRef=useRef<MapInstance|null>(null);
 const markers=useRef<Record<string,Layer>>({});
 const [focusRequest,setFocusRequest]=useState(0);
 const [mapLoaded,setMapLoaded]=useState(false);
 const [selected,setSelected]=useState("fitness");
 const [basemap,setBasemap]=useState<"satellite"|"street">(satelliteKey?"satellite":"street");
 const [satelliteError,setSatelliteError]=useState(false);
 const [fullscreen,setFullscreen]=useState(false);
 const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
 const mappedIds=new Set(sites.flatMap(site=>site.projectIds));
 const customSites=Array.from(projects.filter(project=>project.locationScope==="POINT"&&project.latitude!==null&&project.longitude!==null&&!mappedIds.has(project.id)).reduce((groups,project)=>{
  const key=`${project.latitude!.toFixed(4)}:${project.longitude!.toFixed(4)}`;
  const existing=groups.get(key);
  if(existing)existing.projectIds.push(project.id);
  else groups.set(key,{id:`custom-${key}`,name:project.locationLabel||project.title,address:project.locationLabel||"Raincë",lat:project.latitude!,lng:project.longitude!,symbol:"●",projectIds:[project.id]});
  return groups;
 },new Map<string,Site>()).values());
 const allSites=[...sites,...customSites];
 const details=allSites.map(site=>({...site,projects:projects.filter(p=>site.projectIds.includes(p.id)),records:includeFinancialRecords?(site.records||[]).filter(r=>(year===null||r.year===year)&&(category==="Të gjitha"||r.category===category)):[]})).filter(s=>s.projects.length||s.records.length);
 const village=projects.filter(p=>p.locationScope==="VILLAGE"||villageIds.includes(p.id));
 const other=projects.filter(p=>p.locationScope!=="VILLAGE"&&!villageIds.includes(p.id)&&!allSites.some(site=>site.projectIds.includes(p.id)));
 const visibleKey=details.map(s=>s.id).join(",");
 const photoKey=JSON.stringify(details.map(site=>[site.id,site.projects.find(p=>p.imageUrl)?.imageUrl||""]));
 const active=details.find(s=>s.id===selected)||details[0];
 const count=details.reduce((n,site)=>n+site.projects.length+site.records.length,0);
 const activeId=active?.id;
 const activeCount=active ? active.projects.length+active.records.length : 0;
 const getVisual=(site:Site)=>visual[site.id]||{icon:site.symbol||"●",color:"#287455",label:site.name};
 function choose(id:string){setSelected(id);setFocusRequest(n=>n+1);}
 function overview(){const m=mapRef.current;if(!m)return;const bounds=allSites.filter(site=>visibleKey.split(",").includes(site.id)).map(site=>[site.lat,site.lng] as [number,number]);m.stop();if(bounds.length>1)m.fitBounds(bounds,{padding:[46,46],maxZoom:17});else if(bounds.length===1)m.setView(bounds[0],17);else m.setView([42.3789,21.6976],16);}
 function toggleFullscreen(){setFullscreen(value=>!value);}
 useEffect(()=>{
  let stopped=false;let map:MapInstance|undefined;let observer:ResizeObserver|undefined;
  const visible=allSites.filter(s=>visibleKey.split(",").includes(s.id));
  setStatus("loading");setMapLoaded(false);markers.current={};
  loadLeaflet().then(L=>{
   if(stopped||!host.current)return;
   map=L.map(host.current,{scrollWheelZoom:false,attributionControl:true,maxZoom:19,minZoom:13}).setView([42.3789,21.6976],16);
   mapRef.current=map;
   if(basemap==="satellite"&&satelliteKey){
    L.tileLayer("https://api.maptiler.com/maps/satellite-v4/{z}/{x}/{y}.png?key="+encodeURIComponent(satelliteKey),{tileSize:512,zoomOffset:-1,maxZoom:19,crossOrigin:true,detectRetina:true,attribution:'<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener noreferrer">© MapTiler</a> · <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener noreferrer">Imagery providers</a>'}).on("tileerror",()=>{if(!stopped){setSatelliteError(true);setBasemap("street");}}).addTo(map);
   }else{
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
   }
   for(const site of visible){
    const v=getVisual(site);
    const marker=document.createElement("div");
    marker.className="rainca-photo-marker marker-"+site.id;
    marker.style.setProperty("--pin-color",v.color);
    const dot=document.createElement("i");dot.className="rainca-photo-dot";marker.appendChild(dot);
    const card=document.createElement("div");card.className="rainca-photo-label";
    const source=details.find(d=>d.id===site.id)?.projects.find(p=>p.imageUrl)?.imageUrl;
    if(source){const img=document.createElement("img");img.src=source;img.alt="";img.loading="lazy";img.onerror=()=>img.remove();card.appendChild(img);}
    else {const symbol=document.createElement("b");symbol.textContent=v.icon;card.appendChild(symbol);}
    const label=document.createElement("strong");label.textContent=site.id==="fitness"?"Fitnesi & Çerdhja":site.id==="field"?"Fusha":site.id==="school"?"Shkolla":site.id==="mosque"?"Xhamia":site.name;card.appendChild(label);
    marker.appendChild(card);
    const icon=L.divIcon({className:"rainca-photo-pin",html:marker,iconSize:[18,18],iconAnchor:[9,9]});
    markers.current[site.id]=L.marker([site.lat,site.lng],{icon,title:site.name,alt:site.name,keyboard:true}).addTo(map).bindTooltip(site.name,{direction:"top",offset:[0,-18]}).on("click",()=>choose(site.id));
   }
   if(visible.length>1)map.fitBounds(visible.map(s=>[s.lat,s.lng] as [number,number]),{padding:[54,75],maxZoom:17});
   else if(visible.length===1)map.setView([visible[0].lat,visible[0].lng],17);
   observer=new ResizeObserver(()=>map?.invalidateSize());observer.observe(host.current);
   setStatus("ready");setMapLoaded(true);
  }).catch(()=>{if(!stopped)setStatus("error");});
  return()=>{stopped=true;observer?.disconnect();map?.remove();mapRef.current=null;markers.current={};};
 },[visibleKey,photoKey,basemap]);
 useEffect(()=>{
  const timer=window.setTimeout(()=>mapRef.current?.invalidateSize(),80);
  if(!fullscreen)return()=>window.clearTimeout(timer);
  const close=(event:KeyboardEvent)=>{if(event.key==="Escape"&&!document.querySelector("dialog[open]"))setFullscreen(false);};
  window.addEventListener("keydown",close);
  const previous=document.body.style.overflow;
  document.body.style.overflow="hidden";
  return()=>{window.clearTimeout(timer);window.removeEventListener("keydown",close);document.body.style.overflow=previous;};
 },[fullscreen]);
 useEffect(()=>{for(const [id,marker] of Object.entries(markers.current)){marker.getElement()?.classList.toggle("rainca-pin-active",id===activeId);marker.setZIndexOffset(id===activeId?500:0);}},[activeId,mapLoaded]);
 useEffect(()=>{if(!focusRequest||!activeId)return;const site=allSites.find(s=>s.id===activeId);const m=mapRef.current;if(site&&m){m.stop();if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)m.setView([site.lat,site.lng],18);else m.flyTo([site.lat,site.lng],Math.max(18,m.getZoom()),{duration:.65});}},[focusRequest]);
 function projectButton(p:ArchiveProject){return <button key={p.id} type="button" className="rainca-map-project" onClick={e=>onOpen(p,e)}>{p.imageUrl&&<img src={p.imageUrl} alt="" loading="lazy"/>}<span><strong>{p.title}</strong><small>{p.year} · {p.status}</small></span><b aria-hidden="true">↗</b></button>;}
 return <div className={`rainca-map-box${fullscreen?" rainca-map-expanded":""}`} ref={box}>
  <header className="rainca-map-heading"><span className="eyebrow">RAINCA · HARTA E PROJEKTEVE</span><h3>Kontributet në vendlindje</h3><p>Eksploro projektet sipas vendndodhjes. Filtrat e vitit dhe kategorisë zbatohen edhe në hartë.</p></header>
  <div className="rainca-map-metrics"><div><strong>{details.length}</strong><small>Vendndodhje</small></div><div><strong>{count}</strong><small>Kontribute në pika</small></div><div><strong>{village.length}</strong><small>Në gjithë fshatin</small></div></div>
  <div className="rainca-map-tools"><div className="rainca-basemap-switch" role="group" aria-label="Pamja e hartës">{satelliteKey&&<button type="button" aria-pressed={basemap==="satellite"} onClick={()=>{setSatelliteError(false);setBasemap("satellite");}}>Satelit HD</button>}<button type="button" aria-pressed={basemap==="street"} onClick={()=>setBasemap("street")}>Rrugët</button></div><button type="button" onClick={overview} disabled={!mapLoaded}>⌖ Të gjitha pikat</button><button type="button" onClick={toggleFullscreen}>{fullscreen?"Mbyll ekranin e plotë":"⛶ Ekran i plotë"}</button></div>
  <div className="rainca-map-frame"><div ref={host} className="rainca-map-canvas" aria-label="Harta interaktive e Raincës"/>{basemap==="satellite"&&satelliteKey&&<a href="https://www.maptiler.com/" target="_blank" rel="noopener noreferrer" aria-label="MapTiler" style={{position:"absolute",bottom:12,left:10,zIndex:1}}><img src="https://api.maptiler.com/resources/logo.svg" alt="MapTiler" width={90} style={{display:"block",maxWidth:"90px",background:"#ffffffd9",padding:3,borderRadius:4}}/></a>}{status!=="ready"&&<div className="rainca-map-message" role="status">{status==="loading"?"Duke hapur hartën…":"Harta nuk u ngarkua. Vendndodhjet mund të zgjidhen më poshtë."}</div>}</div>
  <p className="rainca-map-imagery-note">{satelliteError?"Pamja satelitore nuk u ngarkua; është hapur harta e rrugëve.":basemap==="satellite"?"Pamje satelitore · MapTiler.":"Harta reale e rrugëve · OpenStreetMap."} <a href="https://www.google.com/maps?q=42.3789,21.6976&t=k&z=17" target="_blank" rel="noopener noreferrer">Pamje satelitore në Google Maps ↗</a></p>
  <div className="rainca-map-content">
   <p className="rainca-map-instruction">Kliko mbi një pikë ose kartë për ta afruar hartën dhe për të parë kontributet.</p>
   <div className="rainca-map-sites" role="group" aria-label="Vendndodhjet">{details.map(site=>{const style=getVisual(site);return <button type="button" key={site.id} aria-pressed={active?.id===site.id} onClick={()=>choose(site.id)}><span className="rainca-map-site-icon" style={{background:style.color}}>{site.projects.find(p=>p.imageUrl)?.imageUrl?<img src={site.projects.find(p=>p.imageUrl)!.imageUrl!} alt="" loading="lazy"/>:style.icon}</span><span className="rainca-map-site-copy"><strong>{site.name}</strong><small>{site.projects.length+site.records.length} kontribute</small></span><b aria-hidden="true">↗</b></button>})}</div>
   {active&&<section className="rainca-map-selected" aria-live="polite"><div className="rainca-map-detail-top"><span style={{background:getVisual(active).color}}>{getVisual(active).icon}</span><div><h4>{active.name}</h4><small>{active.address}</small></div><strong>{activeCount}</strong></div><div className="rainca-map-projects">{active.projects.map(projectButton)}{active.records.map(record=><article key={record.title} className="rainca-map-record"><strong>{record.title}</strong><p>{record.detail}</p><Link href="/transparenca">Shiko raportet financiare ↗</Link></article>)}</div><a href={"https://www.google.com/maps?q="+active.lat+","+active.lng} target="_blank" rel="noopener noreferrer">Hap vendndodhjen në Google Maps ↗</a></section>}
   {village.length>0&&<section className="rainca-map-village"><h4>🌿 Projekte në të gjithë Raincën</h4><p>Mirëmbajtja, shportat dhe ndriçimi publik janë kontribute në nivel fshati. Nuk janë kufizuar në një pikë të vetme.</p><div className="rainca-map-projects">{village.map(projectButton)}</div></section>}
   {other.length>0&&<details className="rainca-map-village"><summary style={{cursor:"pointer",fontWeight:800,color:"#244632"}}>Projekte të tjera · {other.length}</summary><p>Projektet pa koordinata të konfirmuara. Kliko për të hapur detajet dhe fotografitë.</p><div className="rainca-map-projects">{other.map(projectButton)}</div></details>}
   {details.length===0&&village.length===0&&other.length===0&&<p role="status">Nuk ka projekte për këtë përzgjedhje. Zgjidh një vit ose kategori tjetër.</p>}
   <small className="rainca-map-footnote">Koordinatat e objekteve janë konfirmuar nga fotografitë e hartës. Projektet pa koordinata janë të disponueshme te Projektet e tjera. <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">Raporto një problem me hartën.</a></small>
  </div>
 </div>;
}
