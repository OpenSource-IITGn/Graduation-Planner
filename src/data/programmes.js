// Rules transcribed from Academic Affairs Advisory 13 (Nov 2026) and Advisory 63 v1.11 (Sept 2026), IIT Gandhinagar.
import { W, X, creditOf } from './catalogue.js';

export const SCI = X('PH 201 202 203 404 503 505 507 508 509 510 CH 203 204 302 401 511 CG 503 505 EH 303 304 601 602 605 608 610 611 612 619 621 633 634');
export const IC_MD = X('EE 643 644 653 658 661 669 TBD-PSD TBD-RSD');
export const IC_CI = X('EE 617 651 657 660 662 ES 679 TBD-VCAD TBD-TVV');
export const AI_CSB = X('CS 301 327 432 433 436 619 EE 323 ES 214 669 TBD-SE');
export const AI_DE = X('CS 333 437 613 620 625 ES 248 615 645 659 661 666 667 670 676 ME 639 TBD-RL TBD-GT TBD-KRR TBD-SPT TBD-AIS TBD-AIES TBD-AIBE');
export const CS_TH = X('ES 301 CS 614 617 619 328 622 623');
export const CS_SY = X('CS 327 332 431 432 434 435 615 616 ES 668');
export const CS_DE = X('ES 248 335 404 615 627 637 645 659 661 666 667 669 670 676');

// el(late) = elective baskets: [id, name, credits, eligible list, prefixes]. late = admitted from AY 2025-26
export const PROGRAMMES = {
  AI:{name:'Artificial Intelligence', from:2023, core:()=>X('ES 242 244 204 CS 201 303 ES 245 CS 203 ES 336 CS 329 ES 335 CS 328'),
    el:l=>[['csb','CSE basket',4,AI_CSB],['de','AI electives',l?20:16,[...AI_DE,...AI_CSB]]], cap:{both:8,pre:'CS'}},
  CL:{name:'Chemical Engineering', from:2022, core:l=>X('ES 211 CL 201 202 203 204 205 313 314 315 326 316 317 325 327'+(l?' 353':'')),
    el:l=>[['de','Chemical electives',l?24:20,X('BS 401 CL 324 353 426 427 428 328 601 602 604 605 627 628 629 630 631 632 633 634 ES 604 617 658 662 664 338 CE 634')]], cap:{proj:8,pre:'CL'}},
  CE:{name:'Civil Engineering', from:2022, core:()=>X('ES 221 CE 201 203 302 ES 212 CE 202 310 312 301 311 403'),
    el:l=>[['da','Design/Applications basket',12,X('CE 313 314 404 631')],['de','General CE electives',l?12:8,X('CE 307 315 316 603 605 607 611 613 615 622 624 625 626 627 628 629 631 632 634 635 636 637 638 639 640 641 643 691-VI 691-VII CL 629 EH 610 ES 404 419 607 621 622 624 635 646 648 651 652 653 660 671 ME 605 628 640 TBD-DSES TBD-ADSC TBD-ACT'),['CE691']]], cap:{}},
  CS:{name:'Computer Science & Engineering', from:2022, core:()=>X('ES 242 214 204 336 CS 201 330 202 329 331'),
    el:l=>[['th','Theory & Algorithms basket',8,CS_TH],['sy','Systems basket',8,CS_SY],['de','CSE electives',l?16:10,[...CS_DE,...CS_TH,...CS_SY],['CS']]], cap:{both:8,pre:'CS'}},
  EE:{name:'Electrical Engineering', from:2022, core:(l,y)=>X('ES 244 EE '+(y<2024?221:226)+' 223 224 ES 245 204 EE 312 322 333 323 341'),
    el:l=>[['de','Electrical electives',l?24:20,X('CS 436 ES 333 336 339 408 412 414 416 420 421 612 613 615 616 625 626 637 641 642 655 656 657 659 662 663 665 666 667 668 669 670 675 676 PH 643 ES 639 645 654 608 672'),['EE']]], cap:{proj:0,online:0,pre:'EE'}, sci:['PH201']},
  IC:{name:'Integrated Circuit Design & Technology', from:2024, core:()=>X('EE 225 226 ES 244 204 EE 322 ES 336 EE 227 ES 247 TBD-FABLAB ES 246 TBD-CHAR TBD-RTL ES 672'),
    el:l=>[['md','Materials/Devices basket',8,IC_MD],['ci','Circuits basket',8,IC_CI],['mf','Manufacturing basket',4,X('ES 422 TBD-YFA TBD-AISM TBD-ISSM')],...(l?[['de','ICDT electives',4,[...IC_MD,...IC_CI,...X('ES 422 TBD-YFA TBD-AISM TBD-ISSM')]]]:[])], cap:{}, sci:X('PH 203 510 MSE 206')},
  MS:{name:'Materials Engineering', from:2022, core:l=>X('MSE 207 202 204 210 206 203 205 313 307 302 '+(l?304:312)),
    el:l=>[['de','Materials electives',l?24:20,X('MSE 211 304 312 314 402 605 632 ES 623 415 339 246'),['MSE']]], cap:{proj:8,pre:'MSE'}, sci:X('PH 201 202 CH 203')},
  ME:{name:'Mechanical Engineering', from:2022, core:()=>X('ES 211 ME 206 207 ES 221 ME 209 208 334 362 333 ES 245 ME 335 337 ES 337'),
    el:l=>[['de','Mechanical electives',l?24:20,X('ME 322 605 628 639 640 BE 628 CL 324 CS 435 ES 214 408 419 604 607 613 616 621 622 631 632 641 642 646 648 653 656 MSE 313 632'),['ME']]], cap:{proj:8,online:0,pre:'ME'}, sci:X('PH 201 202 404 503 505 507 508 509 510 CH 203 204 302 401')},
};

// Every programme's baskets. g = colour family (as in the advisory's own tables)
export function basketsFor(prog, year){
  const l = year>=2025, P = PROGRAMMES[prog], core = P.core(l,year);
  const cr = c => creditOf(c,year), sum = a => a.reduce((s,c)=>s+cr(c),0);
  const mk = (id,name,g,o)=>({id,name,g,list:[],pre:[],req:[],...o});
  const need = (id,name,g,s)=>{const r=X(s);return mk(id,name,g,{req:r,list:r,target:sum(r)})};
  return [
    need('hsc','Humanities core','h',l?'HS 191 192 151':'HS 191 192 151 201 221'),
    mk('hse','Humanities, social science or management electives','h',{target:8,pre:['HS','MS'],list:X('HS 326 425 508 510 515 520 523 638 MS 410'),max498:8}),
    mk('ge','General education','h',{target:4,pre:['GE'],list:X('GE 101 201')}),
    need('msc','Maths and science core','s','MA 103 104 203 BS 192'),
    mk('ma','Mathematics basket','s',{target:2,list:X('MA 204 205 206')}),
    mk('sci','Science basket','s',{target:8,list:SCI,one:P.sci}),
    mk('bse','Basic science elective','s',{target:4,list:SCI,pre:['BS','PH','CH','CG','EH','MA']}),
    need('esc','Engineering core','e',l?'ES 101 112 119 114 115 116 117 243':'ES 101 112 113 114 115 116 117 243'),
    mk('mat','Materials basket','e',{target:3,list:X('ES 118 MSE 211 314')}),
    mk('dc',P.name+' core','c',{req:core,list:core,target:sum(core)}),
    ...P.el(l).map(([id,name,target,list,pre=[]])=>mk(id,name,'d',{target,list,pre,strict:1})),
    mk('opc','Open project course','o',{target:4,max498:4,any:1}),
    mk('oe','Open electives','o',{target:l?20:16,any:1}),
    need('fp','Foundation and physical education','o','FP 100 PE 101 102 103 104'),
  ];
}

// Sample academic paths (Annexure II-A / II-B). @x = a slot still to choose
export const EARLY = {1:'FP100 HS191 HS201 MA103 ES101 ES112 ES115 ES118 PE101',2:'GE101 HS192 MA104 BS192 ES113 ES114 ES116 ES117 PE102',3:'GE201 HS221 MA203 PE103',4:'@hse @ma PE104'};
export const LATE = {1:'FP100 HS191 MA103 BS192 ES101 ES112 ES115 PE101',2:'GE101 HS192 MA104 ES114 ES116 ES117 ES119 PE102',3:'GE201 @ma PE103',4:'MA203 ES243 PE104'};
export const END = ['@oe @oe @oe @oe @de','@oe @de @de'];
export const PATHS = {
  AI:[['@sci ES243 ES242 ES244','@sci ES204 ES245 CS201 CS303','HS151 @bse @opc ES336 CS203 CS329','@hse ES335 CS328 @csb @de','@oe @oe @oe @de','@oe @de @de'],
      ['CS203','@sci @mat ES242 ES204 ES335','HS151 CS201 ES336 CS303','@hse @sci @opc CS328 CS329 ES244','@hse @bse ES245 @csb @de @de',...END]],
  CL:[['@sci ES243 ES211 CL201','@sci CL202 CL203 CL204 CL205','HS151 @opc CL313 CL314 CL315 CL326 @de','@hse CL316 CL317 CL325 CL327 @de @de','@oe @oe @oe @de','@bse @oe @de'],
      ['ES211','@sci @mat CL201 CL203 CL204 CL202','HS151 CL205 CL314 CL315 CL326','@hse @sci @opc CL313 CL316 CL325 CL327 CL353','@hse @bse CL317 @de @de @de',...END]],
  CE:[['@sci ES243 ES221 CE201 CE203','@sci ES212 CE202 CE302 @da','HS151 @opc CE301 CE310 CE312','@hse CE311 CE403 @da @da @de','@oe @oe @oe','@bse @oe @de'],
      ['CE202','@hse @sci ES118 CE201 CE203 ES221','@hse ES212 CE302 @sci','HS151 CE301 CE310 CE312 CE404','@bse CE311 CE403 CE313 CE314 @de','@oe @oe @oe @oe','@oe @de @de @opc']],
  CS:[['@sci ES243 ES214 ES242','@sci ES204 CS201 @sy @th','HS151 @opc ES336 CS202 CS329 CS330','@hse CS331 @th @sy @de','@oe @oe @oe @de','@bse @oe @de:2'],
      ['ES214','@sci @mat ES242 ES204 CS202','HS151 CS201 ES336 @th','@hse @sci @sy CS330 CS329 CS331','@hse @bse @sy @th @opc @de',...END]],
  EE:[['PH201 ES243 ES244 EE226 EE223','@sci ES204 EE224 ES245','HS151 @opc EE312 EE322 EE323 EE333','@hse EE341 @de @de @de @de','@oe @oe @oe @de','@bse @oe'],
      ['EE226','PH201 @mat ES204 ES244 EE223','HS151 ES245 EE224 EE323','@hse @sci EE312 EE341 EE322 EE333','@hse @bse @opc @de @de @de',...END]],
  IC:[['ES204 ES244 EE225 EE226 EE322','@sci ES247 TBD-FABLAB EE227 @md','HS151 @sci ES336 TBD-CHAR ES246 TBD-RTL @ci','@hse @oe @opc ES672 @md @ci','ES243 @oe @oe @mf','@bse @oe'],
      ['EE226 EE225','PH203 @mat ES204 ES244 EE322','HS151 ES336 EE227 ES246 ES247','@hse @sci TBD-FABLAB TBD-RTL @md @md @ci','@bse ES672 TBD-CHAR @ci @mf @de','@hse @oe @oe @oe @opc','@oe @oe']],
  MS:[['ES243 MSE202 MSE204 MSE207','MSE203 MSE205 MSE206 MSE210 @de','HS151 @sci @opc MSE307 MSE313 @de','@hse @sci MSE302 MSE312 @de @de','@oe @oe @oe @de','@bse @oe'],
      ['MSE207','@sci @mat MSE202 MSE204 MSE206','HS151 MSE203 MSE205 MSE210','@hse @sci @opc MSE307 MSE313 MSE304','@hse @bse MSE302 @de @de @de',...END]],
  ME:[['@sci ES243 ES211 ME206','@sci ES221 ME207 ME208 ME209','HS151 @opc ES245 ME333 ME334 ME362','@hse @oe ME335 ME337 ES337 @de','@oe @oe @de @de','@bse @oe @de @de'],
      ['ES211','@sci @mat ME207 ME206 ME209','HS151 ME208 ES221 ME334 ME362','ME335 @sci @de ES245 ME333 ES337','@opc @bse ME337 @de @de @de','@hse @oe @oe @oe @de @oe','@hse @oe @de']],
};
// Path as {semester:[tokens]}
export function samplePath(prog, year){
  const l=year>=2025, base=l?LATE:EARLY, p=PATHS[prog][l?1:0], out={};
  for(let s=1;s<=8;s++){ out[s]=W([base[s]||'', (l ? p[s-2] : p[s-3])||''].join(' ')).filter(Boolean); }
  if(prog==='EE'&&year<2024) out[3]=out[3].map(c=>c==='EE226'?'EE221':c);
  return out;
}
