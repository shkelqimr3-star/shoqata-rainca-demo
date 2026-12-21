// ISO 3166-1 alpha-2, with XK for Kosovo. Country labels are localized by Intl.
export const countryCodes = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");
const countrySet = new Set(countryCodes);
const names = new Intl.DisplayNames(["sq"], {type:"region"});
const custom: Record<string,string> = { CH:"Zvicër", DE:"Gjermani", AT:"Austri", GB:"Mbretëria e Bashkuar", RS:"Serbi", XK:"Kosovë", AL:"Shqipëri", MK:"Maqedonia e Veriut", US:"Shtetet e Bashkuara", IT:"Itali", FR:"Francë", SE:"Suedi", NO:"Norvegji" };
export function countryName(code:string){ return custom[code] || names.of(code) || code; }
export function validCountry(code:string){return countrySet.has(code);}
export function normalizeCity(value:string){return value.normalize("NFC").trim().replace(/\s+/g," ");}
export function validCity(value:string){return !value || (value.length<=100 && /^[\p{L}\p{M}][\p{L}\p{M} .’'()\u002d]*$/u.test(value));}
export function cityKey(value:string){return normalizeCity(value).toLocaleLowerCase("sq");}
export const countryOptions=countryCodes.map(code=>({code,label:countryName(code)})).sort((a,b)=>a.label.localeCompare(b.label,"sq"));
export const MIN_GROUP_SIZE=5;
export type DiasporaRow={sourceIndex:string;binding:string;countryCode:string;city:string|null;consent:boolean;verified:boolean;revision:string;updatedAt:Date};
export type CountryAggregate={code:string;name:string;count:number;cities:{name:string;count:number}[]};
export type PublicDiaspora={countries:CountryAggregate[];represented:number;countryCount:number;cityCount:number;activeMembers:number};
// Never serialize the raw rows or identities to a public component.
export function aggregateDiaspora(rows:DiasporaRow[], identities:ReadonlyMap<string,string>,activeMembers:number):PublicDiaspora{
  const groups=new Map<string,{count:number;cities:Map<string,{name:string;count:number}>}>();
  const seen=new Set<string>();
  for(const row of rows){
    if (!row.verified||!row.consent||!validCountry(row.countryCode)||identities.get(row.sourceIndex)!==row.binding||seen.has(row.sourceIndex)) continue;
    seen.add(row.sourceIndex);
    const group=groups.get(row.countryCode)??{count:0,cities:new Map<string,{name:string;count:number}>()};
    group.count++;
    const city=normalizeCity(row.city||"");
    if(city){const key=cityKey(city);const entry=group.cities.get(key)??{name:city,count:0};entry.count++;group.cities.set(key,entry);}
    groups.set(row.countryCode,group);
  }
  const countries=[...groups].filter(([,g])=>g.count>=MIN_GROUP_SIZE).map(([code,g])=>({code,name:countryName(code),count:g.count,cities:[...g.cities.values()].filter(c=>c.count>=MIN_GROUP_SIZE).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"sq"))})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"sq"));
  return {countries,represented:countries.reduce((sum,c)=>sum+c.count,0),countryCount:countries.length,cityCount:countries.reduce((sum,c)=>sum+c.cities.length,0),activeMembers};
}
