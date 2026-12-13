"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import type {ArchiveProject} from "@/lib/public-project-archive";

type Site = {id:string;name:string;address:string;lat:number;lng:number;symbol:string;projectIds:string[];records?:{title:string;year:number;category:string;detail:string}[]};
const sites:Site[]=[
 {id:"fitness",name:"Fitnesi dhe Çerdhja",address:"Centralla, Raincë",lat:42.378194,lng:21.699194,symbol:"01",projectIds:["project-cardio-2025","project-sauna-2025","project-kindergarten-2026"]},
 {id:"field",name:"Fusha e futbollit",address:"Pranë shkollës, Raincë",lat:42.378972,lng:21.699667,symbol:"02",projectIds:["project-tournament-2026"]},
 {id:"mosque",name:"Xhamia e Raincës",address:"Naim Frashëri, Raincë",lat:42.379694,lng:21.695139,symbol:"03",projectIds:["archive-2023-ramadan-rainca"],records:[{title:"Ndihmë për xhaminë e Raincës",year:2024,category:"Komunitet",detail:"3’000 CHF · 19.09.2024, sipas pasqyrës së shpenzimeve 2024."}]},
 {id:"school",name:"Shkolla fillore Zenel Hajdini",address:"Kadri Zeka, Raincë",lat:42.378778,lng:21.700000,symbol:"04",projectIds:[],records:[{title:"Laptop për shkollën fillore Zenel Hajdini",year:2025,category:"Arsim",detail:"1’850 CHF · 27.11.2025, sipas pasqyrës së shpenzimeve janar–dhjetor 2025."}]}
];
const villageIds=["project-lighting-2025","project-maintenance-2026"];
// Leaflet 1.9.4 loaded only when the visitor opens the map. Integrity values from the official Leaflet install guide.
type Layer = {addTo:(map:MapInstance)=>Layer;bindTooltip:(label:string,options?:object)=>Layer;on:(event:string,handler:()=>void)=>Layer};
type MapInstance={setView:(center:[number,number],zoom:number)=>MapInstance;fitBounds:(bounds:[number,number][],options:object)=>MapInstance;remove:()=>void;invalidateSize:()=>void};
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

export default function RaincaProjectMap({projects,year,category,onOpen}:{projects:ArchiveProject[];year:number|null;category:string;onOpen:(p:ArchiveProject,e:React.MouseEvent<HTMLButtonElement>)=>void}){
 const host=useRef<HTMLDivElement>(null);
 const [selected,setSelected]=useState("fitness");
 const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
 const details=sites.map(site=>({...site,projects:projects.filter(p=>site.projectIds.includes(p.id)),records:(site.records||[]).filter(r=>(year===null||r.year===year)&&(category==="Të gjitha"||r.category===category))})).filter(s=>s.projects.length||s.records.length);
 const village=projects.filter(p=>villageIds.includes(p.id));
 const visibleKey=details.map(s=>s.id).join(",");
 const active=details.find(s=>s.id===selected)||details[0];
 useEffect(()=>{
  let stopped=false;let map:MapInstance|undefined;let observer:ResizeObserver|undefined;
  const visible=sites.filter(s=>visibleKey.split(",").includes(s.id));
  setStatus("loading");
  loadLeaflet().then(L=>{
   if(stopped||!host.current)return;
   map=L.map(host.current,{scrollWheelZoom:false,attributionControl:true,maxZoom:19,minZoom:13}).setView([42.3789,21.6976],16);
   L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
   for(const site of visible){
    const icon=L.divIcon({className:"rainca-map-pin",html:'<span>'+site.symbol+'</span>',iconSize:[32,32],iconAnchor:[16,16]});
    L.marker([site.lat,site.lng],{icon,title:site.name,alt:site.name,keyboard:true}).addTo(map).bindTooltip(site.name,{direction:"top",offset:[0,-14]}).on("click",()=>setSelected(site.id));
   }
   if(visible.length>1)map.fitBounds(visible.map(s=>[s.lat,s.lng] as [number,number]),{padding:[35,35],maxZoom:17});
   else if(visible.length===1)map.setView([visible[0].lat,visible[0].lng],17);
   observer=new ResizeObserver(()=>map?.invalidateSize());observer.observe(host.current);
   setStatus("ready");
  }).catch(()=>{if(!stopped)setStatus("error");});
  return()=>{stopped=true;observer?.disconnect();map?.remove();};
 },[visibleKey]);
 function projectButton(p:ArchiveProject){return <button key={p.id} type="button" className="rainca-map-project" onClick={e=>onOpen(p,e)}>{p.imageUrl&&<img src={p.imageUrl} alt="" loading="lazy"/>}<span><strong>{p.title}</strong><small>{p.year} · {p.status}</small></span><b aria-hidden="true">↗</b></button>;}
 return <div className="rainca-map-box">
  <header className="rainca-map-heading"><span className="eyebrow">RAINCA · HARTA E PROJEKTEVE</span><h3>Kontributet në vendlindje</h3><p>{details.length} vendndodhje me kontribute të dokumentuara për filtrat e zgjedhur.</p></header>
  <div className="rainca-map-frame"><div ref={host} className="rainca-map-canvas" aria-label="Harta interaktive e Raincës"/>{status!=="ready"&&<div className="rainca-map-message" role="status">{status==="loading"?"Duke hapur hartën…":"Harta nuk u ngarkua. Vendndodhjet mund të zgjidhen më poshtë."}</div>}</div>
  <div className="rainca-map-content">
   <p className="rainca-map-instruction">Kliko mbi një pikë ose zgjidh vendndodhjen.</p>
   <div className="rainca-map-sites" role="group" aria-label="Vendndodhjet">{details.map(site=><button type="button" key={site.id} aria-pressed={active?.id===site.id} onClick={()=>setSelected(site.id)}><span>{site.symbol}</span>{site.name}</button>)}</div>
   {active&&<section className="rainca-map-selected" aria-live="polite"><h4>{active.name}</h4><small>{active.address}</small><div className="rainca-map-projects">{active.projects.map(projectButton)}{active.records.map(record=><article key={record.title} className="rainca-map-record"><strong>{record.title}</strong><p>{record.detail}</p><Link href="/transparenca">Shiko raportet financiare ↗</Link></article>)}</div><a href={"https://www.google.com/maps?q="+active.lat+","+active.lng} target="_blank" rel="noopener noreferrer">Hap vendndodhjen në Google Maps ↗</a></section>}
   {village.length>0&&<section className="rainca-map-village"><h4>Projekte në të gjithë Raincën</h4><p>Mirëmbajtja dhe ndriçimi publik shtrihen në gjithë fshatin. Nuk janë kufizuar në një pikë të vetme.</p><div className="rainca-map-projects">{village.map(projectButton)}</div></section>}
   <small className="rainca-map-footnote">Koordinatat e objekteve janë konfirmuar nga fotografitë e hartës. Projektet e tjera mbeten te Kartat dhe Kronologjia derisa të konfirmohet vendndodhja. <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">Raporto një problem me hartën.</a></small>
  </div>
 </div>;
}
