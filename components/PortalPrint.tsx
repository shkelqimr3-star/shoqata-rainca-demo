"use client";
export default function PortalPrint() {
  return <button className="portal-btn" onClick={()=>window.print()} type="button">Printo / Ruaj si PDF</button>;
}
