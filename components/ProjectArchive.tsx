"use client";

import ResponsivePhoto from "@/components/ResponsivePhoto";
import {useState,useEffect,useRef} from "react";
import Link from "next/link";
import RaincaProjectMap, {mapRecordYears,mapRecordCategories} from "@/components/RaincaProjectMap";
import ShareButtons from "@/components/ShareButtons";
import type {ArchiveProject} from "@/lib/public-project-archive";

export default function ProjectArchive({projects,home=false,gallery=false}:{projects:ArchiveProject[];home?:boolean;gallery?:boolean}) {
 const [year,setYear]=useState<number|null>(null);
 const [category,setCategory]=useState("Të gjitha");
 const [statusFilter,setStatusFilter]=useState("Të gjitha");
 const [timeline,setTimeline]=useState(false);
 const mapView=!gallery;
 const [active,setActive]=useState<ArchiveProject|null>(null);
 const [photo,setPhoto]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLElement|null>(null);
 const eligible=gallery?projects.filter(p=>p.photos.length):projects;
 const years=Array.from(new Set([...eligible.map(p=>p.year),...(!gallery?mapRecordYears:[])])).sort((a,b)=>b-a);
 const categories=["Të gjitha",...Array.from(new Set([...eligible.map(p=>p.category),...(!gallery?mapRecordCategories:[])])).sort()];
 const statuses=["Të gjitha",...Array.from(new Set(eligible.map(p=>p.status))).sort()];
 const filtered=eligible.filter(p=>(year===null||p.year===year)&&(category==="Të gjitha"||p.category===category)&&(statusFilter==="Të gjitha"||p.status===statusFilter));
 // Keep all five illustrated archive projects accessible from the home cards.
 const visible=home&&!timeline?filtered.slice().sort((a,b)=>Number(b.photos.length>0)-Number(a.photos.length>0)||b.year-a.year).slice(0,6):filtered;
 useEffect(()=>{const el=dialog.current;if(active&&el&&!el.open)el.showModal();},[active]);
 useEffect(()=>{const id=new URLSearchParams(window.location.search).get("projekt");const project=eligible.find(item=>item.id===id);if(project){setYear(project.year);setCategory(project.category);setStatusFilter(project.status);setPhoto(0);setActive(project);}},[]);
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
      {gallery&&<div className="archive-view" role="group" aria-label="Pamja"><button type="button" aria-pressed={!timeline} onClick={()=>setTimeline(false)}>Kartat</button><button type="button" aria-pressed={timeline} onClick={()=>setTimeline(true)}>Kronologjia</button></div>}
    </div>
    <div className="rainca-project-filters" role="group" aria-label="Kategoritë">{categories.map(c=><button type="button" key={c} className={c===category?"active":""} aria-pressed={c===category} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    {mapView&&<div className="archive-status-filter"><label><span>Statusi i projektit</span><select value={statusFilter} onChange={event=>setStatusFilter(event.target.value)}>{statuses.map(status=><option key={status}>{status}</option>)}</select></label></div>}
    {gallery&&<p className="archive-count" aria-live="polite">{filtered.length} {filtered.length===1?"projekt":"projekte"}</p>}
    {mapView&&<RaincaProjectMap projects={filtered} year={year} category={category} includeFinancialRecords={statusFilter==="Të gjitha"} onOpen={open}/>}
    {!mapView&&(visible.length?<div className={timeline?"archive-timeline":"rainca-project-grid"}>{visible.map((p,i)=><article key={p.id} className="rainca-project-card">
      {p.imageUrl?<button type="button" className="archive-photo-button" onClick={e=>open(p,e)} aria-label={"Hap albumin: "+p.title}><ResponsivePhoto src={p.imageUrl} alt={p.title} sizes="(max-width: 700px) 94vw, 400px" style={{objectPosition:p.photos[0]?.position||"center"}}/><span>{p.photos.length} {p.photos.length===1?"foto":"foto"} · Hap ↗</span></button>:<div className="rainca-project-art" aria-hidden="true"><span className="rainca-project-art-ring"/><span className="rainca-project-art-no">{String(i+1).padStart(2,"0")}</span><span className="rainca-project-art-mark">R.</span></div>}
      <div className="rainca-project-card-content"><div className="rainca-project-card-head"><span>{p.category}</span><span>{p.year}</span></div><h3>{p.title}</h3>{p.dateLabel&&<small className="archive-date">{p.dateLabel}</small>}<p>{p.summary}</p><div className="rainca-project-card-bottom"><span className="rainca-project-status"><i aria-hidden="true"/>{p.status}</span><button type="button" className="archive-open" onClick={e=>open(p,e)}>Detaje ↗</button></div></div>
    </article>)}</div>:<div className="rainca-project-empty">Nuk ka projekte për këtë përzgjedhje. <button type="button" className="archive-reset" onClick={()=>{setYear(null);setCategory("Të gjitha");setStatusFilter("Të gjitha")}}>Hiq filtrat</button></div>)}
    {home&&<Link className="rainca-projects-mobile-link" href="/projektet">Shiko të gjitha projektet ↗</Link>}
  </div>
  <dialog ref={dialog} className="archive-dialog" onClose={closed} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} aria-labelledby="archive-dialog-title">
    {active&&<div className="archive-dialog-inner">
      <div className="archive-dialog-header"><div><span className="eyebrow">{active.category} · {active.year}</span><h2 id="archive-dialog-title">{active.title}</h2></div><button type="button" className="archive-close" onClick={()=>dialog.current?.close()} aria-label="Mbyll albumin">×</button></div>
      {current&&<><div className="archive-full-photo"><ResponsivePhoto src={current.src} alt={current.alt} sizes="(max-width: 760px) 96vw, 900px" eager /></div><div className="archive-photo-nav">{active.photos.length>1&&<button type="button" onClick={()=>setPhoto((photo+active.photos.length-1)%active.photos.length)} aria-label="Fotoja e mëparshme">‹</button>}<span>{photo+1} / {active.photos.length}</span>{active.photos.length>1&&<button type="button" onClick={()=>setPhoto((photo+1)%active.photos.length)} aria-label="Fotoja tjetër">›</button>}</div>{active.photos.length>1&&<div className="archive-thumbs">{active.photos.map((p,i)=><button type="button" key={p.src} onClick={()=>setPhoto(i)} aria-pressed={i===photo}><ResponsivePhoto src={p.src} alt={p.alt} sizes="80px" /></button>)}</div>}</>}
      <div className="archive-dialog-copy">{active.dateLabel&&<p className="archive-date">{active.dateLabel}</p>}<p>{active.summary}</p><p><strong>Statusi:</strong> {active.status}</p>{active.funding&&<p><strong>Financimi:</strong> {active.funding}</p>}{active.budget&&!active.funding&&<p><strong>Buxheti:</strong> {active.budget} CHF</p>}{active.source&&<p className="archive-source"><strong>Burimi:</strong> {active.source}</p>}{active.finance&&<Link className="finance-text-link" href="/transparenca">Shiko raportin financiar ↗</Link>}<ShareButtons title={active.title} url={`/projektet?projekt=${encodeURIComponent(active.id)}`}/></div>
    </div>}
  </dialog>
 </section>);
}
