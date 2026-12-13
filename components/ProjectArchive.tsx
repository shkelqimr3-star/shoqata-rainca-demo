"use client";
import {useState,useEffect,useRef} from "react";
import Link from "next/link";
import type {ArchiveProject} from "@/lib/public-project-archive";

export default function ProjectArchive({projects,home=false,gallery=false}:{projects:ArchiveProject[];home?:boolean;gallery?:boolean}) {
 const [year,setYear]=useState<number|null>(null);
 const [category,setCategory]=useState("Të gjitha");
 const [timeline,setTimeline]=useState(false);
 const [mapView,setMapView]=useState(false);
 const [locationOpen,setLocationOpen]=useState(false);
 const [active,setActive]=useState<ArchiveProject|null>(null);
 const [photo,setPhoto]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLElement|null>(null);
 const eligible=gallery?projects.filter(p=>p.photos.length):projects;
 const years=Array.from(new Set(eligible.map(p=>p.year))).sort((a,b)=>b-a);
 const categories=["Të gjitha",...Array.from(new Set(eligible.map(p=>p.category))).sort((a,b)=>a.localeCompare(b,"sq"))];
 const filtered=eligible.filter(p=>(year===null||p.year===year)&&(category==="Të gjitha"||p.category===category));
 // Keep all five illustrated archive projects accessible from the home cards.
 const located=filtered.filter(p=>["project-cardio-2025","project-sauna-2025","project-kindergarten-2026"].includes(p.id));
 const visible=home&&!timeline?filtered.slice().sort((a,b)=>Number(b.photos.length>0)-Number(a.photos.length>0)||b.year-a.year).slice(0,6):filtered;
 useEffect(()=>{const el=dialog.current;if(active&&el&&!el.open)el.showModal();},[active]);
 function open(project:ArchiveProject,e:React.MouseEvent<HTMLButtonElement>){trigger.current=e.currentTarget;setPhoto(0);setActive(project);}
 function closed(){setActive(null);trigger.current?.focus();}
 const current=active?.photos[photo];
 return (
 <section id={home?"aktivitetet":undefined} className="section rainca-projects project-archive" aria-label="Arkivi i projekteve">
  <div className="shell">
    <div className="rainca-projects-top">
      <div><span className="eyebrow">{gallery?"ALBUMET E PROJEKTEVE":"PROJEKTET & AKTIVITETET"}</span><h2>{gallery?"Rainca në fotografi.":"Punë konkrete."}<br/><span>{gallery?"Kujtime dhe kontribute.":"Ndikim në komunitet."}</span></h2></div>
      {home&&<Link className="rainca-projects-all" href="/projektet">Të gjitha projektet ↗</Link>}
    </div>
    <div className="archive-toolbar">
      <div className="archive-years" role="group" aria-label="Vitet e projekteve">
        {[null,...years].map(y=><button type="button" key={y??"all"} className={year===y?"active":""} aria-pressed={year===y} onClick={()=>setYear(y)}>{y??"Të gjitha vitet"}</button>)}
      </div>
      <div className="archive-view" role="group" aria-label="Pamja"><button type="button" aria-pressed={!timeline&&!mapView} onClick={()=>{setTimeline(false);setMapView(false)}}>Kartat</button><button type="button" aria-pressed={timeline&&!mapView} onClick={()=>{setTimeline(true);setMapView(false)}}>Kronologjia</button>{!home&&!gallery&&<button type="button" aria-pressed={mapView} onClick={()=>setMapView(true)}>Harta</button>}</div>
    </div>
    <div className="rainca-project-filters" role="group" aria-label="Kategoritë">{categories.map(c=><button type="button" key={c} className={c===category?"active":""} aria-pressed={c===category} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    <p className="archive-count" aria-live="polite">{filtered.length} {filtered.length===1?"projekt":"projekte"}{home&&!timeline&&filtered.length>visible.length?" · shfaqen "+visible.length:""}</p>
    {mapView&&<div style={{border:"1px solid #dce4dc",borderRadius:18,overflow:"hidden",marginBottom:24,background:"#f5f7f3"}}><div style={{padding:16}}><h3>Projektet në hartën e Raincës</h3><p>{located.length} projekte me vendndodhje të konfirmuar</p></div><div style={{position:"relative"}}><iframe title="Harta e Raincës" loading="lazy" src={"https://www.openstreetmap.org/export/embed.html?bbox=21.6955%2C42.3755%2C21.7029%2C42.3809&layer=mapnik"+(located.length?"&marker=42.378194%2C21.699194":"")} style={{width:"100%",height:340,border:0,display:"block"}}/></div><div style={{padding:16}}>{located.length>0&&<><button type="button" className="archive-open" onClick={()=>setLocationOpen(v=>!v)} aria-expanded={locationOpen}>Fitnesi dhe Çerdhja · Centralla {locationOpen?"−":"+"}</button>{locationOpen&&<div style={{display:"grid",gap:12,marginTop:12}}>{located.map(p=><button key={p.id} type="button" onClick={e=>open(p,e)} style={{textAlign:"left",background:"white",border:"1px solid #dce4dc",borderRadius:12,padding:12,display:"flex",gap:12,alignItems:"center"}}>{p.imageUrl&&<img src={p.imageUrl} alt="" style={{width:64,height:64,objectFit:"cover",borderRadius:8}}/>}<span><strong>{p.title}</strong><br/>{p.year} · {p.status} ↗</span></button>)}</div>}<p><a href="https://www.google.com/maps?q=42.378194,21.699194" target="_blank" rel="noopener noreferrer">Hap vendndodhjen në Google Maps ↗</a></p></>}<small>Projektet pa koordinata të konfirmuara gjenden në kartat dhe kronologjinë.</small></div></div>}
    {!mapView&&(visible.length?<div className={timeline?"archive-timeline":"rainca-project-grid"}>{visible.map((p,i)=><article key={p.id} className="rainca-project-card">
      {p.imageUrl?<button type="button" className="archive-photo-button" onClick={e=>open(p,e)} aria-label={"Hap albumin: "+p.title}><img src={p.imageUrl} alt={p.title} loading="lazy" style={{objectPosition:p.photos[0]?.position||"center"}}/><span>{p.photos.length} {p.photos.length===1?"foto":"foto"} · Hap ↗</span></button>:<div className="rainca-project-art" aria-hidden="true"><span className="rainca-project-art-ring"/><span className="rainca-project-art-no">{String(i+1).padStart(2,"0")}</span><span className="rainca-project-art-mark">R.</span></div>}
      <div className="rainca-project-card-content"><div className="rainca-project-card-head"><span>{p.category}</span><span>{p.year}</span></div><h3>{p.title}</h3>{p.dateLabel&&<small className="archive-date">{p.dateLabel}</small>}<p>{p.summary}</p><div className="rainca-project-card-bottom"><span className="rainca-project-status"><i aria-hidden="true"/>{p.status}</span><button type="button" className="archive-open" onClick={e=>open(p,e)}>Detaje ↗</button></div></div>
    </article>)}</div>:<div className="rainca-project-empty">Nuk ka projekte për këtë përzgjedhje. <button type="button" className="archive-reset" onClick={()=>{setYear(null);setCategory("Të gjitha")}}>Hiq filtrat</button></div>)}
    {home&&<Link className="rainca-projects-mobile-link" href="/projektet">Shiko të gjitha projektet ↗</Link>}
  </div>
  <dialog ref={dialog} className="archive-dialog" onClose={closed} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} aria-labelledby="archive-dialog-title">
    {active&&<div className="archive-dialog-inner">
      <div className="archive-dialog-header"><div><span className="eyebrow">{active.category} · {active.year}</span><h2 id="archive-dialog-title">{active.title}</h2></div><button type="button" className="archive-close" onClick={()=>dialog.current?.close()} aria-label="Mbyll albumin">×</button></div>
      {current&&<><div className="archive-full-photo"><img src={current.src} alt={current.alt}/></div><div className="archive-photo-nav">{active.photos.length>1&&<button type="button" onClick={()=>setPhoto((photo+active.photos.length-1)%active.photos.length)} aria-label="Fotoja e mëparshme">‹</button>}<span>{photo+1} / {active.photos.length}</span>{active.photos.length>1&&<button type="button" onClick={()=>setPhoto((photo+1)%active.photos.length)} aria-label="Fotoja tjetër">›</button>}</div>{active.photos.length>1&&<div className="archive-thumbs">{active.photos.map((p,i)=><button type="button" key={p.src} onClick={()=>setPhoto(i)} aria-pressed={i===photo}><img src={p.src} alt={p.alt}/></button>)}</div>}</>}
      <div className="archive-dialog-copy">{active.dateLabel&&<p className="archive-date">{active.dateLabel}</p>}<p>{active.summary}</p><p><strong>Statusi:</strong> {active.status}</p>{active.funding&&<p><strong>Financimi:</strong> {active.funding}</p>}{active.budget&&!active.funding&&<p><strong>Buxheti:</strong> {active.budget} CHF</p>}{active.source&&<p className="archive-source"><strong>Burimi:</strong> {active.source}</p>}{active.finance&&<Link className="finance-text-link" href="/transparenca">Shiko raportin financiar ↗</Link>}</div>
    </div>}
  </dialog>
 </section>);
}
