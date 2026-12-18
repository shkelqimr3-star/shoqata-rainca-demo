// Locations confirmed by the association's contributor, 18.12.2026.
// Road lines are approximate traces of the supplied screenshot, not surveyed coverage.
// River geometry follows © OpenStreetMap contributors, way 88954241 (version 10),
// digitised from its rendered geometry and clipped to the two contributor-provided endpoints.
// https://www.openstreetmap.org/way/88954241 — https://www.openstreetmap.org/copyright
export type CoverageCoordinate = [number, number];
export type CoveragePath = {name:string; coordinates:CoverageCoordinate[]};
export const cemeteryLocation = {lat:42.3724722222,lng:21.7032222222};
export const roadNames = ["Rruga Jet Rainca","Rruga Kadri Zeka","Rruga Kodra","Bulevardi i Dëshmorëve","Rruga e Rekës","Rruga e Peklës"];
export const roadPaths:CoveragePath[] = [
  {name:"Rruga Jet Rainca", coordinates:[[42.379897,21.686503],[42.379666,21.686873],[42.379438,21.687389],[42.37922,21.688281],[42.379037,21.689007],[42.378922,21.689707]]},
  {name:"Rruga Kadri Zeka", coordinates:[[42.379543,21.693279],[42.379341,21.694015],[42.3791,21.694627],[42.378922,21.695334],[42.378673,21.69623],[42.3785,21.69692],[42.378322,21.697422],[42.378162,21.698118],[42.37791,21.698869],[42.377637,21.699587],[42.377296,21.700536],[42.376908,21.70144]]},
  {name:"Rruga Kodra", coordinates:[[42.379252,21.688278],[42.379617,21.688434],[42.379953,21.688842],[42.380161,21.689325],[42.380161,21.689635]]},
  {name:"Rruga e Rekës", coordinates:[[42.375253,21.699721],[42.375051,21.700148],[42.37497,21.700681],[42.375057,21.701367],[42.375312,21.702102]]}
];
export const riverPaths:CoveragePath[] = [{name:"Vada e Raincës · segmenti me gurë",coordinates:[[42.3794443,21.6869308],[42.3794545,21.6869688],[42.3790424,21.6883206],[42.3787412,21.6897368],[42.378662,21.6899943],[42.3782815,21.6910243],[42.3780596,21.6915178],[42.3773463,21.6926765],[42.3773146,21.6928482],[42.3773146,21.6929984],[42.3774414,21.6938782],[42.3774731,21.6947579],[42.3774573,21.6951227],[42.3773939,21.6955948],[42.377172,21.6966462],[42.377172,21.6971183],[42.3772354,21.697526],[42.3773305,21.6979122],[42.3777901,21.6991353],[42.3778219,21.6994572],[42.377806,21.6996503],[42.3776475,21.7002082],[42.3774731,21.7006588],[42.3772829,21.7009163],[42.3754924,21.7023786]]}];
export const untracedRoads = roadNames.filter(name=>!roadPaths.some(path=>path.name===name));
export type CoverageDefinition = {id:string;title:string;color:string;description:string;projectIds:string[];paths:CoveragePath[];roadNames?:string[];record?:{title:string;year:number;category:string;detail:string}};
export const coverageDefinitions:CoverageDefinition[] = [
  {id:"bins",title:"Shportat e mbeturinave",color:"#f97316",description:"50 shporta të vendosura në rrugët kryesore të Raincës. Vija tregon mbulimin orientues, jo vendin e secilës shportë.",projectIds:["archive-2014-bins","archive-2014-bins-care"],paths:roadPaths,roadNames},
  {id:"lighting",title:"Ndriçimi publik",color:"#facc15",description:"Ndërrimi i ndriçimit publik në rrugët kryesore brenda fshatit. Nuk janë matur çdo shtyllë ose segment i ndriçuar.",projectIds:["project-lighting-2025"],paths:roadPaths,roadNames},
  {id:"maintenance",title:"Mirëmbajtja e fshatit",color:"#22c55e",description:"Mirëmbajtja e rrugëve kryesore, hapësirave publike dhe hyrje-daljeve të Raincës. Shtrirja e saktë e punimeve nuk është matur.",projectIds:["project-maintenance-2026","archive-2014-maintenance"],paths:roadPaths,roadNames},
  {id:"river",title:"Pastrimi i vadës",color:"#38bdf8",description:"Segmenti i vadës me gurë nga Jet Rainca deri te Rruga e Rekës. Ndërtimi me gurë është investim i Komunës, me vit të panjohur. Shoqata mbështeti pastrimin; vija orientuese tregon rrjedhën, jo kufijtë e saktë të pastrimit.",projectIds:[],paths:riverPaths,record:{title:"Pajisje fitnesi dhe pastrimi i vadës",year:2025,category:"Infrastrukturë",detail:"950 CHF · 23.09.2025, zë i përbashkët sipas pasqyrës së shpenzimeve; pjesa vetëm për pastrimin e vadës nuk është e ndarë."}}
];
