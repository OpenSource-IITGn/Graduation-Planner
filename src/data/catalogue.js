// Rules transcribed from Academic Affairs Advisory 13 (Nov 2026) and Advisory 63 v1.11 (Sept 2026), IIT Gandhinagar.
// Catalogue lines: code|title|credits. No credits = the advisories don't state them (planner assumes 4).
const CATALOGUE = `FP100|Foundation Programme|4
PE101|Physical Education I|0
PE102|Physical Education II|0
PE103|Physical Education III|0
PE104|Physical Education IV|0
GE101|General Education I|2
GE201|General Education II|2
HS191|Introduction to Writing I|2
HS192|Introduction to Writing II|2
HS151|Economics|4
HS201|World Civilizations and Cultures|4
HS221|Introduction to Philosophy|4
MA103|Calculus of Single Variable & Linear Algebra|4
MA104|Ordinary Differential Equations|2
MA203|Numerical Methods|2
MA204|Introduction to Partial Differential Equations|2
MA205|Calculus of Several Variables|2
MA206|Introduction to Complex Analysis|2
MA632|Applied Statistics
BS192|Undergraduate Science Laboratory|3
BS401|Nanoscale Science
ES101|Engineering Graphics|3
ES112|Computing|3
ES113|Data Centric Computing|3
ES114|Probability, Statistics & Data Visualization|3
ES115|Design, Innovation & Prototyping|5
ES116|Principles & Applications of Electrical Engineering|5
ES117|The World of Engineering|2
ES118|Materials for the Future|3
ES119|Principles of Artificial Intelligence|4
ES204|Digital Systems|4
ES211|Thermodynamics|3
ES212|Fluid Mechanics|4
ES214|Discrete Mathematics|4
ES221|Mechanics of Solids|4
ES242|Data Structures & Algorithms I|4
ES243|Biology for Engineers|4
ES244|Signals, Systems & Random Processes|4
ES245|Control Systems|4
ES246|Vacuum Technology Laboratory|2
ES247|Integrated Circuit Fabrication Processes|4
ES248|Introduction to Data Structures and Algorithms
ES301|Data Structures & Algorithms II
ES321|Dynamics and Vibration
ES332|Control Systems (ES 332)
ES333|Microprocessors and Embedded Systems
ES335|Machine Learning|4
ES336|Computer Organization & Architecture|4
ES337|Energy Systems|3
ES338|Process Data Analytics, Optimization, and Control
ES339|Integrated Circuit Fabrication Lab|2
ES404|Networks and Complex Systems
ES408|Mechatronics
ES410|Introduction to Inverse Modelling in Physical Sciences
ES411|Topics in Complexity Science
ES412|Optical Fiber Communication
ES413|Deep Learning (ES 413)
ES414|Introduction to Photonics
ES415|ES 415 (title not given in advisory)
ES416|Space Science and Satellite Technology
ES419|Numerical Methods for Engineers|4
ES420|Industrial Control and Process Instrumentation
ES421|RFIC Design (ES 421)
ES422|Semiconductor Foundry Engineering
ES604|Engineering Optimization
ES606|Computational Neuroscience
ES607|Foundations of Fluid Dynamics
ES608|Nanoscale Device Engineering
ES612|Artificial Intelligence
ES613|Modern Control Theory
ES615|Nature Inspired Computing
ES616|Digital Control Systems
ES617|Design of Experiments
ES621|Advanced Solid Mechanics
ES622|Finite Element Methods|4
ES623|Biomolecular Material Science
ES624|Non-Linear Elasticity
ES625|Optical Communications
ES626|Microfabrication and Semiconductor Processes
ES627|Linear Algebra and Computation
ES631|Advanced Heat Transfer
ES632|Energy Systems, ES 632
ES634|Applied Multivariate Data Analysis
ES635|Water Quality Engineering
ES637|Mathematical Foundations for Computer Vision and Graphics
ES639|Multimedia Security
ES641|Electronic Instrumentation
ES642|Control of Nonlinear Dynamical Systems
ES645|Optimization Methods for Machine Learning
ES646|Elastodynamics and Vibrations
ES648|Nonlinear Dynamics and Vibrations
ES651|Computational Inelasticity
ES652|Contaminant Transport and Remediation
ES653|Nonlinear Continuum Mechanics
ES654|Machine Learning (ES 654)
ES655|Medical Imaging Systems
ES656|Human-Robot Interaction
ES657|Biomedical Ultrasound
ES658|Molecular Simulations: Theory and Applications
ES659|Computer Graphics
ES660|Variational Methods in Mechanics
ES661|Probabilistic Machine Learning
ES662|Flexible Electronics: Materials, Methods and Devices
ES663|Smart Renewable Energy Systems
ES664|Scientific Computing using C++
ES665|Advanced Transportation Electrification Technology
ES666|Computer Vision
ES667|Deep Learning
ES668|5G and Beyond
ES669|Advanced Computer Architecture and Systems
ES670|Matrix Methods for Signal Processing, Data Science, and Machine Learning
ES671|Mechanics of Composite Materials
ES672|Semiconductor Packaging|4
ES675|Photonics: Principles and Applications
ES676|Classical Information Theory
ES679|RFIC Design
CS201|Theory of Computing|4
CS202|Software Tools & Techniques for CSE|4
CS203|Software Tools & Techniques for AI|4
CS301|Operating Systems (CS 301)
CS303|Mathematical Foundations for AI|4
CS327|Compilers
CS328|Introduction to Data Science|4
CS329|Foundations of AI: Multiagent Systems|4
CS330|Operating Systems|4
CS331|Computer Networks|4
CS332|Principles of Programming Languages
CS333|Ethics of AI
CS431|Computer and Network Security
CS432|Databases
CS433|Computer Networks (CS 433)
CS434|Software Engineering and Testing
CS435|Human-Computer Interaction
CS436|History of Computing and its Applications to Domains
CS437|AI-Assisted Software Development Lab
CS613|Natural Language Processing
CS614|Advanced Algorithms
CS615|Advanced Networks
CS616|Distributed Systems and Cloud Computing
CS617|Computational Complexity Theory
CS619|CS Theory Toolkit
CS620|Incentives and Machine Learning
CS622|Combinatorial Games
CS623|Algebraic Complexity Theory
CS625|Data Center Systems Engineering
CL201|Chemical Process Calculations|3
CL202|Chemical Engineering Thermodynamics|3
CL203|Process Fluid Mechanics|3
CL204|Heat Transfer|3
CL205|Chemical Reaction Engineering I|3
CL313|Chemical Reaction Engineering II|3
CL314|Separation Processes I|3
CL315|Process Dynamics & Control|3
CL316|Separation Processes II|3
CL317|Process Synthesis, Design & Simulation|4
CL324|Introduction to Polymer Science and Engineering
CL325|Transport Phenomena|3
CL326|Integrated Chemical Engineering Lab I|3
CL327|Integrated Chemical Engineering Lab II|2
CL328|Chemical Engineering Practice in Industry
CL353|Introduction to Process Safety|2
CL426|Introduction to Biochemical Engineering
CL427|Formulation Science and Engineering
CL428|Quality Control in the Chemical and Pharmaceutical Industry
CL601|Advanced Transport Phenomena
CL602|Advanced Thermodynamics
CL604|Advanced Reaction Engineering
CL605|Colloidal Domain: Where Science Meets Engineering
CL627|Particulate Solids: Processing & Surface Engineering
CL628|Liquid State Theory
CL629|Fundamentals of Aerosol Science
CL630|Catalyst Design for Heterogeneous Reactions
CL631|Pharmaceutical Crystallization
CL632|Advanced Separation Processes
CL633|Applications of AI in ChE
CL634|Statistical Mechanics of Liquids
CE201|Earth Materials & Processes|2
CE202|Sustainability & Environment|3
CE203|Geospatial Engineering|3
CE301|Soil Mechanics|5
CE302|Structural Analysis|4
CE307|Masonry Design
CE310|Hydrology & Hydraulics|4
CE311|Design of Reinforced Concrete Structures|5
CE312|Design of Steel Structures|4
CE313|Environmental Science and Engineering|4
CE314|Geotechnical Engineering|4
CE315|Civil Engineering Materials
CE316|Integrated Waste Management and Circular Economy
CE403|Construction Technology & Management|4
CE404|Transportation Engineering|4
CE603|Constitutive Models in Soil Mechanics
CE605|Remote Sensing of Land and Water Resources
CE607|Advanced Structural Analysis
CE611|Advanced Engineering Hydrology
CE613|Analysis and Design of Masonry Buildings
CE615|Structural Design for Fire
CE622|Structural Dynamics
CE624|River Engineering
CE625|Advanced Hydraulic Engineering
CE626|Earthquake Engineering
CE627|Slopes and Retaining Structures
CE628|Applied Hydraulic Transients
CE629|Geosynthetics
CE631|Irrigation Engineering and Hydraulic Structures
CE632|Advanced Concrete Design
CE634|Air Pollution Control Engineering
CE635|Pavement Materials and Design
CE636|Traffic and Roadway Engineering
CE637|Infrastructure Systems: Planning and Management
CE638|Advanced Concrete Technology
CE639|AI for Civil Engineering
CE640|Hydrodynamics of Sediment Transport
CE641|Management of Water Resources Systems
CE643|Thermochemical Conversion of Different Wastes and Biomass
CE691-VI|Domestic Wastewater Engineering (Treatment and Reuse)
CE691-VII|Engineering Practices in Drinking Water Treatment
EE221|Electronic Devices|3
EE223|Electrical Machines|4
EE224|Power Systems|4
EE225|Unveiling the Semiconductor World|2
EE226|Semiconductor Devices|4
EE227|CMOS Circuit Design|4
EE312|Engineering Electromagnetics|4
EE322|Analog & Mixed Signal Circuits|4
EE323|Digital Signal Processing|4
EE333|Power Electronics|4
EE341|Communication Systems|4
EE426|Electric Vehicle Technology
EE605|Digital Image Processing
EE606|Applied Statistical Bioelectric Signal Analysis
EE609|Advanced Signal Processing
EE617|VLSI Design
EE643|Solar Photovoltaics: Physics, Technologies and Applications
EE644|Physics of Transistors
EE645|3D Computer Vision
EE651|CMOS Analog IC Design
EE653|Heterostructure Devices
EE657|VLSI System Design
EE658|Memory Device Technologies and Applications
EE660|Power Management IC Design
EE661|Fundamentals of Nanoelectronics Devices
EE662|Mixed Signal IC Design
EE669|Advanced Semiconductor Devices
EE691-V|Regulation of Electric Sector
EE691-VII|Economics of Regulation in India
MSE202|Materials Thermodynamics|4
MSE203|Introduction to Computational Materials Engineering|4
MSE204|Transport Phenomena in Materials Engineering|4
MSE205|Mechanical Behaviour of Materials|4
MSE206|Physics of Materials|4
MSE207|Structure of Materials|4
MSE210|Microstructural Engineering|4
MSE211|Material Characterization Techniques|3
MSE302|Corrosion & Degradation of Materials|4
MSE304|Principles of Metal Extraction and Refining|4
MSE307|Materials Processing|4
MSE312|Materials & Environment|2
MSE313|Polymers, Ceramics & Composites|4
MSE314|Materials Selection and Design|3
MSE402|Computational Process Design
MSE605|Biomaterials for Tissue Regeneration
MSE632|Characterization of Materials
ME206|Statics & Dynamics|4
ME207|Fluid Dynamics|5
ME208|Vibrations|2
ME209|Principles of Manufacturing Processes|3
ME322|Synthesis and Analysis of Mechanisms (ME 322)
ME333|Mechanics of Materials|3
ME334|Heat & Mass Transfer|4
ME335|Synthesis and Analysis of Mechanisms|3
ME337|Mechanical Systems Design|3
ME362|Introduction to Manufacturing Systems & Metrology|3
ME605|Computational Fluid Dynamics|4
ME628|Advanced Fluid Mechanics
ME639|Introduction to Robotics
ME640|Fracture Mechanics
PH201|Introduction to Electrodynamics|4
PH202|Introduction to Quantum Physics|4
PH203|Solid State Physics|4
PH404|Molecular and Crystal Physics|4
PH503|Quantum Mechanics I|4
PH505|Classical Electrodynamics|4
PH507|Statistical Mechanics|4
PH508|Classical Mechanics|4
PH509|Computational Physics|4
PH510|Condensed Matter Physics|4
PH616|Quantum Optics
PH643|Quantum Computation and Information
CH203|Fundamentals and Applications of Spectroscopy|4
CH204|Organic Chemistry in Everyday Life|4
CH302|Electrochemical Science and Engineering|4
CH401|Food Chemistry|4
CH511|Quantum Chemistry|4
CG503|Fundamentals of Cognitive Psychology|4
CG505|Fundamental Neuroscience|4
EH303|Introduction to Earth Sciences|4
EH304|Drone Data Acquisition Processing and Interpretation|4
EH601|Earth Surface Processes|4
EH602|River Morphology and Ecology|4
EH605|Modeling of Earth System and Sustainability|4
EH608|Biodiversity Conservation and Sustainable Development|4
EH610|Engineering Seismology and Seismic Hazard Analysis|4
EH611|Near Surface Geophysics|4
EH612|Ocean and Global Change|4
EH615|Statistical Seismology
EH618|Computational Tools for Earth System Modeling
EH619|Geobiology|4
EH621|Climate of the Past|4
EH628|The Prehistory of Homo Sapiens
EH633|Origins of Agriculture|4
EH634|Dynamic Earth Surface and Nature Hazards|4
EH691|Data Analysis for Earth System Sciences
BE303|Bionanotechnology: Principles and Applications
BE304|Introduction to Biomedical Engineering
BE403|Stem Cells
BE601|Applied Biological Engineering
BE603|Biophysical Techniques
BE614|Biostatistics
BE616|Human Physiology
BE617|Novel Drug Delivery Technologies
BE628|Transport Phenomenon in Biological Systems
HS326|Harappan Civilization
HS425|Introduction to Archaeology
HS508|Introduction to Indian Knowledge Systems
HS510|Perspectives on Indian Civilization
HS515|Politics of the Environment
HS520|Ancient Indian Architecture
HS523|Quantitative Research Methods in Social Sciences
HS638|Disease, Health and Inequality
IN304|Ancient Indian Technology
IN402|Human Evolution
IN498|External Exposure|4
MS410|Medical Products Industry: Quality and Regulations
TBD-FABLAB|Integrated Circuit Fabrication Lab|2
TBD-CHAR|Material Characterization Techniques (ICDT)|4
TBD-RTL|IC Design: RTL to GDS|2
TBD-QTA|Quantum Technologies: Applications
TBD-QTL|Basic Laboratory for Quantum Technologies
TBD-QM|Introduction to Quantum Materials
TBD-QS|Introduction to Quantum Sensing
TBD-HPC|High Performance Computing
TBD-DAV|Data Analysis and Visualization
TBD-CSE|Computational Methods in Structural Engineering
TBD-ICFM|Integrated Circuit Fabrication & Manufacturing|4
TBD-SMDC|Semiconductor Material & Device Characterization|4
TBD-SPAM|Semiconductor Package Assembly & Manufacturing|4
TBD-TFVT|Thin Film Science & Vacuum Technology|4
TBD-PSD|Power Semiconductor Devices and Physics
TBD-RSD|Reliability of Semiconductor Devices
TBD-VCAD|Introduction to VLSI CAD
TBD-TVV|Testing and Verification of VLSI Circuits
TBD-YFA|Semiconductor Yield and Failure Analysis
TBD-AISM|AI in Semiconductor Manufacturing
TBD-ISSM|Industrial Safety for Semiconductor Manufacturing
TBD-RL|Reinforcement Learning
TBD-GT|Game Theory
TBD-KRR|Knowledge Representation and Reasoning
TBD-SPT|Speech Technology
TBD-AIS|AI for Sustainability
TBD-AIES|AI for Earth Sciences
TBD-AIBE|AI for Biological Engineering
TBD-SE|Software Engineering
TBD-DSES|Data Sciences for Earth Systems
TBD-ADSC|Advanced Design of (Steel/Concrete)
TBD-ACT|Advanced Courses in Transportation Engineering`;

export const W = s => s.trim().split(/\s+/);
// "ES 1 2 3" style expander: a letter group sets the prefix for the numbers after it
export const X = s => { let p=''; return W(s).flatMap(t => /^\d/.test(t) ? [p+t] : /\d|-/.test(t) ? [t] : (p=t, [])); };

export const CAT = {};
CATALOGUE.split('\n').forEach(r=>{const [code,title,c]=r.split('|');CAT[code]={code,title,cr:c==null?4:+c,known:c!=null}});
export function creditOf(code,year){ return code==='ES112'&&year>=2026 ? 4 : CAT[code] ? CAT[code].cr : 4; }
