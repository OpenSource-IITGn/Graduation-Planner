// Rules transcribed from Academic Affairs Advisory 13 (Nov 2026) and Advisory 63 v1.11 (Sept 2026), IIT Gandhinagar.
import { X } from './catalogue.js';
import { IC_MD, IC_CI, AI_CSB, AI_DE, CS_TH, CS_SY, CS_DE } from './programmes.js';

// Minors. req: compulsory; any: [[label,list,count]]; min: [credits,list]; only: only these count (besides projects)
const ICC = X('EE 322 227 ES 336 204 TBD-ICFM EE 226 TBD-SMDC TBD-SPAM TBD-TFVT');
export const THEMES = {Water:X('CE 605 611 637 EH 602 612'),'Pollution & waste':X('CE 634 691-VI 691-VII ES 635'),Energy:X('EE 426 691-V 691-VII ES 632 663 665'),'Environment & Earth systems':X('EH 605 608 691 HS 515 IN 304')};
const AIC = X('ES 204 242 244 245 335 336 CS 201 203 328 329'), CSC = X('ES 214 204 336 CS 201 202 329 330 331');
const CMF = X('ES 622 ME 605'), CMO = X('MSE 203 402 EH 618 ES 664 CS 616 ES 658 TBD-HPC TBD-DAV TBD-CSE');
const QT = X('TBD-QTL PH 203 TBD-QM TBD-QS PH 616 643'), ROB = X('ES 321 332 408 613 616 637 641 642 656 666 ME 322 639 ES 245');
const ARC = X('EH 628 HS 326 425 508 510 520 IN 304 402');
const BIO = X('BE 303 304 403 601 603 614 616 617 EE 605 CL 426 EE 323 606 ES 244 606 623 641 655 656 657 HS 638 MS 410 MSE 605');
const DAT = X('BE 614 CE 605 ES 606 CS 328 432 613 EE 605 606 609 645 ES 242 301 404 410 411 413 612 615 617 634 645 HS 523 MA 632 ES 335 EH 615');
export const MINORS = {
  arch:{name:'Archaeological Sciences',list:ARC,only:1,proj:4},
  ai:{name:'Artificial Intelligence',not:'AI',req:['CS303'],any:[['AI core courses',AIC,2]],list:['CS303',...AIC,...AI_DE,...AI_CSB],proj:4},
  bioe:{name:'Biological Engineering',pre:'BE'},
  biom:{name:'Biomedical Engineering',min:[16,BIO],list:BIO,proj:4},
  chem:{name:'Chemical Engineering',not:'CL',pre:'CL'},
  chy:{name:'Chemistry',pre:'CH'},
  civ:{name:'Civil Engineering',not:'CE',pre:'CE'},
  cog:{name:'Cognitive Science',pre:'CG'},
  cm:{name:'Computational Mechanics',req:['ES419'],any:[['Finite Element Methods or Computational Fluid Dynamics',CMF,1]],list:['ES419',...CMF,...CMO],only:1,proj:4,most:[3,CMO]},
  cse:{name:'Computer Science & Engineering',not:'CS',req:['ES242'],waive:'AI',any:[['CSE core courses',CSC,2]],list:['ES242',...CSC,...CS_TH,...CS_SY,...CS_DE],pre:'CS',proj:4,nptel:1},
  data:{name:'Data Analytics',min:[12,DAT],list:DAT,proj:4,online:4,nptel:1},
  des:{name:'Design'},
  earth:{name:'Earth Sciences',pre:'EH'},
  ee:{name:'Electrical Engineering',not:'EE',pre:'EE'},
  hss:{name:'Humanities & Social Sciences',pre:'HS'},
  ic:{name:'Integrated Circuit Design & Technology',not:'IC',any:[['core ICDT courses',ICC,2],['Circuits basket',IC_CI,1],['Materials/Devices basket',IC_MD,1]],list:[...ICC,...IC_CI,...IC_MD],proj:4},
  mgmt:{name:'Management',pre:'MS'},
  mse:{name:'Materials Engineering',not:'MS',pre:'MSE'},
  math:{name:'Mathematics',pre:'MA'},
  mech:{name:'Mechanical Engineering',not:'ME',pre:'ME'},
  phy:{name:'Physics',pre:'PH'},
  qt:{name:'Quantum Technologies',req:['PH202','TBD-QTA'],any:[['quantum basket courses',QT,2]],list:['PH202','TBD-QTA',...QT],only:1,proj:4},
  rob:{name:'Robotics',any:[['Introduction to Robotics or Mechatronics',['ME639','ES408'],1]],list:ROB,only:1,proj:8},
  safe:{name:'Safety Engineering'},
  sus:{name:'Sustainable Development',themes:2,list:Object.values(THEMES).flat(),only:1},
};
