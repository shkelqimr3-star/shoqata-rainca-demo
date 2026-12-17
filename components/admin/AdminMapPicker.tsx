"use client";

import { useEffect, useRef, useState } from "react";

type LeafletMap = {setView:(center:[number,number],zoom:number)=>LeafletMap;on:(event:string,handler:(event:{latlng:{lat:number;lng:number}})=>void)=>void;remove:()=>void};
type LeafletMarker = {addTo:(map:LeafletMap)=>LeafletMarker;setLatLng:(point:[number,number])=>LeafletMarker};
type LeafletApi = {map:(node:HTMLElement)=>LeafletMap;tileLayer:(url:string,options:object)=>{addTo:(map:LeafletMap)=>void};marker:(point:[number,number],options?:object)=>LeafletMarker};
const leaflet = () => (window as Window & {L?:LeafletApi}).L;
let loader: Promise<LeafletApi> | null = null;
function load() {
  if (loader) return loader;
  loader = new Promise((resolve,reject) => {
    const finish = () => leaflet() ? resolve(leaflet()!) : reject(new Error("leaflet"));
    if (leaflet()) return finish();
    const css=document.createElement("link"); css.rel="stylesheet"; css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; css.integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="; css.crossOrigin="anonymous";
    css.onload=()=>{const script=document.createElement("script");script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";script.crossOrigin="anonymous";script.onload=finish;script.onerror=reject;document.head.appendChild(script);}; css.onerror=reject; document.head.appendChild(css);
  });
  return loader;
}

export default function AdminMapPicker({ latitude, longitude, scope = "", label = "" }: { latitude?: number|null; longitude?: number|null; scope?: string|null; label?: string|null }) {
  const host=useRef<HTMLDivElement>(null); const marker=useRef<LeafletMarker|null>(null);
  const [lat,setLat]=useState(latitude?.toString()||""); const [lng,setLng]=useState(longitude?.toString()||""); const [mode,setMode]=useState(scope||"");
  useEffect(()=>{let map:LeafletMap|undefined;load().then(L=>{if(!host.current)return;map=L.map(host.current).setView([latitude??42.3789,longitude??21.6976],latitude&&longitude?18:16);L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);if(latitude&&longitude)marker.current=L.marker([latitude,longitude]).addTo(map);map.on("click",event=>{const nextLat=Number(event.latlng.lat.toFixed(6));const nextLng=Number(event.latlng.lng.toFixed(6));setMode("POINT");setLat(String(nextLat));setLng(String(nextLng));if(marker.current)marker.current.setLatLng([nextLat,nextLng]);else marker.current=L.marker([nextLat,nextLng]).addTo(map!);});}).catch(()=>undefined);return()=>map?.remove();},[latitude,longitude]);
  return <fieldset className="admin-map-picker"><legend>Vendndodhja në hartë</legend><div className="admin-location-scope"><label><input type="radio" name="locationScope" value="" checked={mode===""} onChange={()=>{setMode("");setLat("");setLng("");}}/> Pa koordinata</label><label><input type="radio" name="locationScope" value="POINT" checked={mode==="POINT"} onChange={()=>setMode("POINT")}/> Pikë në hartë</label><label><input type="radio" name="locationScope" value="VILLAGE" checked={mode==="VILLAGE"} onChange={()=>{setMode("VILLAGE");setLat("");setLng("");}}/> I gjithë fshati</label></div><div ref={host} className="admin-map-canvas"/><div className="admin-content-inline"><label><span>Latitude</span><input name="latitude" value={mode==="POINT"?lat:""} onChange={event=>setLat(event.target.value)} readOnly={mode!=="POINT"}/></label><label><span>Longitude</span><input name="longitude" value={mode==="POINT"?lng:""} onChange={event=>setLng(event.target.value)} readOnly={mode!=="POINT"}/></label></div><label><span>Emri i vendndodhjes</span><input name="locationLabel" defaultValue={label||""} placeholder={mode==="VILLAGE"?"E gjithë Rainca":"p.sh. Shkolla fillore"}/></label><small>Kliko në hartë vetëm kur vendndodhja është verifikuar. Për projektet në gjithë fshatin mos cakto pikë.</small></fieldset>;
}
