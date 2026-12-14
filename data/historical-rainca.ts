// From the supplied published register dated 07.05.2016 and dated Facebook notices.
export const historicalMembers = [
 {year:2010,count:100},{year:2011,count:95},{year:2012,count:85},{year:2013,count:104},{year:2014,count:146},{year:2015,count:157},{year:2016,count:165}
] as const;
export const historicalBalances = [
 {date:"22.06.2014",amount:11386},{date:"31.08.2014",amount:10494.35},{date:"22.11.2014",amount:10650.35},{date:"07.12.2014",amount:11088},{date:"31.12.2014",amount:12313.84},{date:"31.12.2015",amount:7123.75},{date:"01.01.2017",amount:4258.29}
] as const;
export const historyNotes: Record<number,{title:string;description:string;source:string}[]> = {
 2010:[{title:"Themelimi",description:"23 maj 2010, Regensdorf, Zürich. Sipas statutit, themelimi pasoi projektin e rrethimit të varrezave.",source:"Statuti origjinal"}],
 2014:[{title:"Mbledhja në Solothurn",description:"22 qershor: u shqyrtuan tetë projekte. Propozimi për ndihmë prej 1’800 EUR për pesë jetimë nuk u miratua; dhuratat prej 500 CHF u miratuan veçmas.",source:"Shoqata-Rainca · 22.06.2014"},{title:"Raporti 2010–2014",description:"Ekzistenca e raportit financiar dhe projekteve të realizuara u njoftua më 26 qershor. Dokumenti i plotë mungon.",source:"Shoqata-Rainca · 26.06.2014"},{title:"Donacionet",description:"Më 13 shtator u njoftua 400 EUR i transferuar nga Velox Industrieservice dhe 600 CHF i premtuar nga Cufa Petrol, ende pa transferuar në atë datë.",source:"Shoqata-Rainca · 13.09.2014"}],
 2015:[{title:"Bilanci financiar",description:"15’805.91 CHF anëtarësi; 1’900 CHF parapagime për 2016. Gjendja 31.12.2015: 7’123.75 CHF.",source:"Shoqata-Rainca · 02.02.2016"}],
 2016:[{title:"Objektivat 2016–2017",description:"175 anëtarë aktivë për 2016, 200 për 2017 dhe 35’000 CHF të hyra të parashikuara për dy vitet. Objektiva, jo rezultate.",source:"Shoqata-Rainca · 03.02.2016"},{title:"Lista historike",description:"165 anëtarë sipas listës së 07.05.2016. Nuk është shifër e konfirmuar për fundvitin.",source:"Lista origjinale · 07.05.2016"}],
 2017:[{title:"Mbledhja e përgjithshme",description:"Takimi i njoftuar për 19.03.2017 në Schlieren, me raportin 2016, parashikimet 2017 dhe diskutimin/votimin e statutit. Vetë njoftimi nuk konfirmon rezultatin e votimit.",source:"Ftesa e Shoqatës · 19.03.2017"}],
 2020:[{title:"Mbledhja në Rebstein",description:"21.06.2020: mbi 107 anëtarë kishin paguar në fillim të qershorit; u diskutuan mirëmbajtja, mbështetja e varrezave dhe manifestimi i dhjetëvjetorit i planifikuar më 07.11.2020. Nuk konfirmohet mbajtja e manifestimit.",source:"Rainca Info · 22.06.2020"}]
};
