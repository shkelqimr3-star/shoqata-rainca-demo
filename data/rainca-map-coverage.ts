// Locations confirmed by the association's contributor, 18.12.2026.
// The centreline is digitised approximately from the contributor's marked satellite
// screenshot, calibrated using the two supplied WGS84 endpoints. These are not a survey
// or a record of the exact extent of completed works.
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
export const riverPaths:CoveragePath[] = [{name:"Vada e Raincës · segmenti me gurë",coordinates:[[42.379417,21.686944],[42.379123,21.68794],[42.378908,21.688772],[42.378735,21.689771],[42.378421,21.690529],[42.377859,21.691297],[42.377786,21.691855],[42.377831,21.692993],[42.377645,21.693882],[42.377543,21.694589],[42.377648,21.695367],[42.377864,21.696082],[42.377998,21.696711],[42.377912,21.697468],[42.377705,21.69781],[42.377159,21.698421],[42.376744,21.698795],[42.376227,21.699052],[42.375883,21.699546],[42.375513,21.700026],[42.375196,21.700638],[42.375135,21.7011],[42.375267,21.70179],[42.375472,21.702333]]}];
export const untracedRoads = roadNames.filter(name=>!roadPaths.some(path=>path.name===name));
export type CoverageDefinition = {id:string;title:string;color:string;description:string;projectIds:string[];paths:CoveragePath[];roadNames?:string[];record?:{title:string;year:number;category:string;detail:string}};
export const coverageDefinitions:CoverageDefinition[] = [
  {id:"bins",title:"Shportat e mbeturinave",color:"#f97316",description:"50 shporta të vendosura në rrugët kryesore të Raincës. Vija tregon mbulimin orientues, jo vendin e secilës shportë.",projectIds:["archive-2014-bins","archive-2014-bins-care"],paths:roadPaths,roadNames},
  {id:"lighting",title:"Ndriçimi publik",color:"#facc15",description:"Ndërrimi i ndriçimit publik në rrugët kryesore brenda fshatit. Nuk janë matur çdo shtyllë ose segment i ndriçuar.",projectIds:["project-lighting-2025"],paths:roadPaths,roadNames},
  {id:"maintenance",title:"Mirëmbajtja e fshatit",color:"#22c55e",description:"Mirëmbajtja e rrugëve kryesore, hapësirave publike dhe hyrje-daljeve të Raincës. Shtrirja e saktë e punimeve nuk është matur.",projectIds:["project-maintenance-2026","archive-2014-maintenance"],paths:roadPaths,roadNames},
  {id:"river",title:"Pastrimi i vadës",color:"#38bdf8",description:"Segmenti i vadës me gurë nga Jet Rainca deri te Rruga e Rekës. Ndërtimi me gurë është investim i Komunës, me vit të panjohur. Shoqata mbështeti pastrimin; vija orientuese tregon rrjedhën, jo kufijtë e saktë të pastrimit.",projectIds:[],paths:riverPaths,record:{title:"Pajisje fitnesi dhe pastrimi i vadës",year:2025,category:"Infrastrukturë",detail:"950 CHF · 23.09.2025, zë i përbashkët sipas pasqyrës së shpenzimeve; pjesa vetëm për pastrimin e vadës nuk është e ndarë."}}
];
