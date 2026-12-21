"use client";

import { useActionState, useState } from "react";
import { generateCode, revokeCode, type IssueState } from "@/app/admin-v2/portali/actions";

const empty: IssueState = {};

export function IssueAccessForm({ members }: { members: { id: string; label: string; activeCode: boolean }[] }) {
  const [state, action, pending] = useActionState(generateCode, empty);
  const [selected, setSelected] = useState("");
  const [copied, setCopied] = useState("");
  return <form action={action} className="portal-form">
    <label>Anëtari<select name="sourceIndex" required value={selected} onChange={event => setSelected(event.target.value)}><option value="">Zgjidh anëtarin…</option>{members.map(m => <option key={m.id} value={m.id}>{m.label}{m.activeCode ? " · kod ekzistues" : ""}</option>)}</select></label>
    {members.find(m => m.id === selected)?.activeCode && <p className="portal-alert">Kodi i vjetër dhe sesioni aktiv do të çaktivizohen menjëherë.</p>}
    <label className="portal-check"><input type="checkbox" name="verified" required/> E kam verifikuar identitetin dhe do t'ia jap kodin privatisht vetëm këtij anëtari.</label>
    <button className="portal-btn" type="submit" disabled={pending}>{pending ? "Duke krijuar…" : "Krijo kodin personal"}</button>
    {state.error && <p role="alert" className="portal-alert">{state.error}</p>}
    {state.code && !pending && <div className="portal-code-box" role="status"><strong>Kodi i ri për {state.name}</strong><p>Shfaqet vetëm këtu. Ruaje dhe dërgoje në mënyrë private. Mos e publiko.</p><code>{state.code}</code><button type="button" className="portal-quiet" onClick={async()=>{try{await navigator.clipboard.writeText(state.code!); setCopied(state.code!);}catch{setCopied("");}}}>{copied===state.code?"U kopjua":"Kopjo kodin"}</button><p>Hyrja: {typeof window !== "undefined" ? window.location.origin : ""}/portali</p></div>}
  </form>;
}

export function RevokeAccessForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(revokeCode, empty);
  return <form action={action} className="portal-revoke" onSubmit={event => { if (!window.confirm("Çaktivizo kodin dhe sesionin e këtij anëtari?")) event.preventDefault(); }}>
    <input type="hidden" name="sourceIndex" value={id}/><button type="submit" disabled={pending}>{pending ? "…" : "Çaktivizo"}</button>{state.error && <small role="alert">{state.error}</small>}
  </form>;
}
