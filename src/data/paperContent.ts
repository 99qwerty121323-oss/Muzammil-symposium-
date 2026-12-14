export type PresentationCategory =
  | 'all'
  | 'synthesis'
  | 'remediation'
  | 'engineering'
  | 'competition';

export type HeroMaterialId =
  | 'fe3o4_zno'
  | 'wurtzite_zno'
  | 'anatase_tio2'
  | 'monoclinic_cuo'
  | 'nzvi_biochar';

export interface HeroMaterialSpec {
  id: HeroMaterialId;
  name: string;
  formula: string;
  botanicalSource: string;
  crystalliteSize: string;
  bandgapOrMetric: string;
  keyBenchmark: string;
  latticeSystem: string;
  citationRef: string;
  accentHex: string;
  description: string;
}

export const PAPER_META = {
  title:
    'Green Nanotechnology for Sustainable Wastewater Treatment: Synthesis Mechanisms, Remediation Pathways, and Scalability Analysis',
  shortTitle: 'GreenNano 3D',
  author: 'Muzammil Javed',
  affiliation: 'Department of Physics, Faculty of Sciences, PMAS-Arid Agriculture University Rawalpindi',
  symposium: 'National Symposium | 14–15 December 2026',
  symposiumTheme:
    'Advances in Green Nanotechnology and Sustainable Solutions for Energy, Environment, and Wastewater Treatment',
  competitionDate: 'Tuesday, 15 December 2026 · 8:00 a.m. to 12:00 noon',
  competitionVenue: 'Central Open Space, KOICA Building (PKCBC)',
  submissionDeadline: '11 December 2026',
  organizers: 'Department of Physics | Department of Chemistry · Faculty of Sciences, PMAS-Arid Agriculture University Rawalpindi',
  awards: 'The top three winners will each receive a shield and a certificate.',
  enquiries: [
    { name: 'Dr. Aftab Farrukh', email: 'aftab.farrukh@uaar.edu.pk', phone: 'WhatsApp 0345-4337120' },
    { name: 'Dr. Anum Zahid', email: 'anumzahid@uaar.edu.pk' },
  ],
};

export const COMPETITION_GUIDELINES: string[] = [
  'Choose a topic that aligns with the symposium theme.',
  'Submit one poster per participant or team.',
  'Use standard-size chart paper for handmade posters or print on standee flex.',
  'Give your poster a concise title or slogan.',
  'For handmade posters, use drawing, painting or craft materials. No pasted pictures.',
  'Write your name, programme and department on the back of the poster.',
  'Display your poster in the designated area and stay available for judging.',
  "The judges' decision will be final.",
];

export const JUDGE_CATEGORIES: { id: PresentationCategory; label: string; summary: string }[] = [
  { id: 'all', label: 'All Modules', summary: 'Complete 5-part research showcase and interactive 3D models' },
  { id: 'synthesis', label: 'Synthesis & Physics', summary: 'LaMer nucleation, Scherrer XRD (11–38 nm), FTIR capping' },
  { id: 'remediation', label: 'Remediation Pathways', summary: 'Langmuir adsorption, Urbach photocatalysis, Ag/CuO disinfection' },
  { id: 'engineering', label: 'Engineering & Reactors', summary: 'NdFeB Fe3O4@ZnO recovery, Solar PTR/CPC, Folin-Ciocalteu TPC' },
  { id: 'competition', label: 'Competition & Citations', summary: 'PMAS-AAUR Symposium rules, future milestones, 12 DOI references' },
];

export const HERO_MATERIALS: HeroMaterialSpec[] = [
  {
    id: 'fe3o4_zno',
    name: 'Fe3O4@ZnO Core–Shell',
    formula: 'Fe₃O₄@ZnO',
    botanicalSource: 'One-pot plant-mediated extract',
    crystalliteSize: '15–28 nm core–shell',
    bandgapOrMetric: 'Ms > 40 emu/g (VSM)',
    keyBenchmark: '>96% magnetic recovery · 85–92% efficiency over 5–6 cycles',
    latticeSystem: 'Inverse Spinel Core + Hexagonal Wurtzite Shell (n-n / p-n heterojunction)',
    citationRef: '[4, 6]',
    accentHex: '#10B981',
    description:
      'Superparamagnetic magnetite inner core encapsulated by a photoactive wurtzite ZnO shell with orbiting polyphenol capping ligands and separated electron-hole pairs.',
  },
  {
    id: 'wurtzite_zno',
    name: 'Hexagonal Wurtzite ZnO',
    formula: 'ZnO (Wurtzite)',
    botanicalSource: 'Azadirachta indica (Neem) leaf extract',
    crystalliteSize: 'D = 12.77 nm (XRD Scherrer)',
    bandgapOrMetric: 'Eg = 2.95 eV (narrowed from 3.37 eV)',
    keyBenchmark: 'Visible solar activation (λ ≤ 420 nm) via mid-gap Urbach states',
    latticeSystem: 'Hexagonal Wurtzite (P6₃mc) with oxygen vacancies & carbon defect states',
    citationRef: '[8, 9]',
    accentHex: '#06B6D4',
    description:
      'Plant-derived carbonaceous residues and oxygen vacancies introduce mid-gap Urbach states that red-shift photoexcitation from UV (<387 nm) into visible sunlight (≤420 nm).',
  },
  {
    id: 'anatase_tio2',
    name: 'Anatase TiO2',
    formula: 'TiO₂ (Anatase)',
    botanicalSource: 'Jatropha curcas L. leaf extract',
    crystalliteSize: '11–20 nm spherical nanocrystallites',
    bandgapOrMetric: 'Eg ≈ 3.20 eV (Solar PTR pilot)',
    keyBenchmark: '82.26% COD removal & 76.48% total Cr removal on tannery effluent',
    latticeSystem: 'Tetragonal Anatase (I4₁/amd) · TTIP precursor hydrolysis',
    citationRef: '[3]',
    accentHex: '#34D399',
    description:
      'Deployed inside pilot-scale Solar Parabolic Trough Reactors (PTR) for secondary-treated leather tannery wastewater mineralization and chromium reduction.',
  },
  {
    id: 'monoclinic_cuo',
    name: 'Monoclinic CuO',
    formula: 'CuO (Tenorite)',
    botanicalSource: 'Camellia sinensis (Green tea) extract',
    crystalliteSize: 'D = 10.7–30.9 nm',
    bandgapOrMetric: 'MIC 62.5–500 μg/mL (E. coli)',
    keyBenchmark: 'Up to 29 mm inhibition zone after 300 °C annealing · Zero THMs',
    latticeSystem: 'Monoclinic Tenorite (C2/c) · Cu(CH₃COO)₂ precursor',
    citationRef: '[5, 12]',
    accentHex: '#22D3EE',
    description:
      'Delivers chemical-free pathogen inactivation via lipopolysaccharide pit formation, Cu²⁺ thiol-binding ATP collapse, and intracellular ROS lipid peroxidation.',
  },
  {
    id: 'nzvi_biochar',
    name: 'nZVI–Biochar Composite',
    formula: 'Fe⁰ / H₃PO₄-Biochar',
    botanicalSource: 'Camellia sinensis (Green tea residue)',
    crystalliteSize: '18–38 nm dispersed Fe⁰',
    bandgapOrMetric: 'E°(Fe²⁺/Fe⁰) = −0.44 V',
    keyBenchmark: 'q_max = 288.18 mg/g Pb²⁺ · 7.10 mg/g Cr(VI) on Zeolite Y',
    latticeSystem: 'BCC α-Fe⁰ nanospheres anchored on porous phosphoric-acid-activated carbon',
    citationRef: '[10, 11]',
    accentHex: '#10B981',
    description:
      'Couples high-density carboxylate/hydroxyl surface chelation with −0.44 V reductive precipitation of toxic Cr⁶⁺ oxyanions into insoluble Cr(OH)₃ and Fe(III)–Cr(III) oxyhydroxides.',
  },
];

export const VERBATIM_ABSTRACT = [
  'Rapid industrialization across South Asia and developing economies—particularly textile dyeing, leather tanning, and electroplating—has intensified the discharge of recalcitrant azo dyes (methylene blue, Congo red), carcinogenic heavy metals (Pb²⁺, Cr⁶⁺, Cd²⁺, As³⁺), and waterborne pathogens into freshwater basins. Conventional coagulation-flocculation and activated-sludge plants frequently fail to meet World Health Organization (WHO) and National Environmental Quality Standards (NEQS) discharge thresholds due to high electrical energy demand, recalcitrant aromatic rings, and toxic chemical sludge generation [1, 4].',
  'Plant-mediated green nanotechnology resolves this environmental paradox by employing aqueous phytochemical extracts—rich in polyphenols, flavonoids (e.g., epigallocatechin gallate, quercetin), and terpenoids—as simultaneous bio-reducing and steric capping agents under ambient conditions (25–60 °C, 1 atm) [1, 2]. This study systematically analyzes LaMer nucleation thermodynamics, surface characterization signatures (XRD crystallite sizes of 11–38 nm and FTIR carboxylate/hydroxyl shifts), and three coupled remediation pathways: (i) chemisorptive ion exchange achieving Langmuir capacities up to 288.18 mg/g for Pb²⁺ on green tea nZVI-biochar [11] and 31.46 mg/g on Moringa-modified Fe₃O₄ [7]; (ii) defect-engineered semiconductor photocatalysis where neem-mediated ZnO narrows the optical bandgap from 3.37 eV to 2.95 eV [8] and Jatropha-derived TiO₂ removes 82.26% COD and 76.48% Cr in solar parabolic trough reactors [3]; and (iii) chemical-free antimicrobial disinfection via Ag/CuO nanoparticles (MIC 62.5 μg/mL against E. coli) [5, 12]. Finally, reactor-scale deployment bottlenecks—specifically Folin-Ciocalteu extract standardization and superparamagnetic Fe₃O₄@ZnO core–shell recovery (>85–90% retention over 5+ reuse cycles) [6]—are evaluated to chart a circular pathway for decentralized industrial effluent reclamation.',
];

export const VERBATIM_INTRODUCTION = [
  'Freshwater scarcity combined with untreated industrial effluent discharge threatens ecological stability and public health across arid and semi-arid regions, including the Potohar and Indus river basins. Effluent streams from textile dyeing, chrome leather tanning, electroplating, and agrochemical manufacturing introduce persistent contaminants—most notably recalcitrant synthetic azo dyes (methylene blue, Congo red, reactive black 5) and non-biodegradable toxic metal ions (Pb²⁺, Cr⁶⁺, Cd²⁺, As³⁺) [3, 4]. Even at trace parts-per-million concentrations, Cr⁶⁺ exhibits acute mutagenicity and heavy metals bioaccumulate across trophic webs, while complex aromatic chromophores resist conventional activated-sludge biological oxidation [3].',
  'Nanotechnology offers a transformative physical-chemical alternative because reducing particle dimensions to 1–100 nm drastically elevates the surface-area-to-volume ratio (often exceeding 80–150 m²/g), increases the density of coordinatively unsaturated surface atoms, and induces quantum confinement effects that allow bandgap tuning [2, 4]. However, conventional chemical reduction uses hazardous reagents—such as sodium borohydride (NaBH₄), hydrazine hydrate (N₂H₄), and cetyltrimethylammonium bromide (CTAB)—while physical synthesis demands vacuum chambers or laser ablation, creating an environmental paradox where the fabrication of water-cleaning agents generates toxic secondary waste [1, 2].',
  'Green nanotechnology resolves this contradiction by substituting toxic chemical precursors with aqueous extracts of indigenous flora and agro-industrial waste—including Azadirachta indica (neem), Camellia sinensis (green tea), Jatropha curcas, and Moringa oleifera pods [1, 3, 7, 8]. Phytochemicals function as both electron donors and biocompatible capping ligands at 25–60 °C and atmospheric pressure. This paper bridges solid-state physics and sustainable chemical engineering by quantifying phytochemical nucleation kinetics, evaluating empirical adsorption and solar photocatalytic performance, and assessing scalable magnetic recovery for continuous-flow wastewater treatment.',
];

export const SECTION_2_PARADIGMS = [
  {
    id: 'chemical',
    title: 'Conventional Chemical Synthesis',
    reagents: 'NaBH₄, Hydrazine hydrate (N₂H₄), CTAB, Sol-gel / Hydrothermal',
    conditions: 'Controlled pH/temperature, toxic organic solvents & surfactants',
    pros: 'Narrow particle size distributions and uniform facet control',
    cons: 'Leaves toxic surfactant monolayers (CTAB) or borate byproducts that hinder safe environmental release [1, 2]',
    ecoRating: 'High Secondary Toxicity',
  },
  {
    id: 'physical',
    title: 'Physical Top-Down Fabrication',
    reagents: 'Pulsed Laser Ablation (PLA), High-Energy Planetary Ball Milling',
    conditions: 'Vacuum chambers, extreme laser fluence or mechanical shear',
    pros: 'Avoids chemical reductants and exogenous stabilizing surfactants',
    cons: 'Imposes prohibitive capital equipment costs and high embodied electrical energy [1, 2]',
    ecoRating: 'High Energy Footprint',
  },
  {
    id: 'green',
    title: 'Plant-Mediated Green Synthesis',
    reagents: 'Azadirachta indica, Camellia sinensis, Jatropha curcas, Moringa oleifera in deionized water',
    conditions: '25–60 °C · 1 atm ambient pressure · E° ≈ +0.3 to +0.8 V vs. SHE',
    pros: 'Simultaneous bio-reduction & steric/electrostatic capping (zeta potential −18 to −32 mV) with benign aqueous medium [1, 8, 9]',
    cons: 'Requires Folin–Ciocalteu TPC (50–100 mg GAE/g) standardization across seasonal harvests [1, 2]',
    ecoRating: 'Circular & Biocompatible',
  },
];

export interface FtirPeak {
  id: string;
  wavenumberRange: string;
  centerCm1: number;
  intensity: number; // 0..1 absorbance
  assignment: string;
  mechanism: string;
  citation: string;
}

export const FTIR_PEAKS: FtirPeak[] = [
  {
    id: 'oh',
    wavenumberRange: '3320–3450 cm⁻¹',
    centerCm1: 3385,
    intensity: 0.88,
    assignment: 'Broad O–H Stretching Vibration',
    mechanism:
      'Phenolic hydroxyls from flavonoids (epigallocatechin gallate, quercetin) and surface-bound water confirming hydrogen-bonded phytochemical capping layers.',
    citation: '[8, 9]',
  },
  {
    id: 'co_cc',
    wavenumberRange: '1615–1650 cm⁻¹',
    centerCm1: 1632,
    intensity: 0.76,
    assignment: 'Conjugated C=O / Aromatic C=C Stretch',
    mechanism:
      'Diagnostic signature of enol-to-keto flavonoid oxidation following electron transfer to Mⁿ⁺ cations alongside carboxylate (–COO⁻) coordination.',
    citation: '[1, 8, 9]',
  },
  {
    id: 'feo',
    wavenumberRange: '565–590 cm⁻¹',
    centerCm1: 578,
    intensity: 0.68,
    assignment: 'Fe–O Lattice Vibration (Magnetite Core)',
    mechanism:
      'Intrinsic tetrahedral/octahedral Fe–O stretching mode verifying inverse spinel Fe₃O₄ magnetic core preservation inside green nanocomposites.',
    citation: '[6, 8, 9]',
  },
  {
    id: 'zno',
    wavenumberRange: '440–520 cm⁻¹',
    centerCm1: 482,
    intensity: 0.82,
    assignment: 'Zn–O Lattice Vibration (Wurtzite Shell)',
    mechanism:
      'Characteristic metal-oxygen stretching mode confirming crystalline hexagonal wurtzite ZnO formation mediated by Azadirachta indica extract.',
    citation: '[8, 9]',
  },
];

export interface AdsorptionDataset {
  id: string;
  label: string;
  targetIon: string;
  qMaxMgG: number;
  kL: number;
  k2: number;
  rSquared: number;
  rLRange: string;
  citation: string;
  notes: string;
}

export const ADSORPTION_DATASETS: AdsorptionDataset[] = [
  {
    id: 'tea_nzvi_pb',
    label: 'Green Tea nZVI / H₃PO₄-Biochar (Pb²⁺)',
    targetIon: 'Pb²⁺',
    qMaxMgG: 288.18,
    kL: 0.142,
    k2: 0.0048,
    rSquared: 0.996,
    rLRange: '0.066–0.413 (0 < R_L < 1)',
    citation: '[11]',
    notes: 'Phosphoric-acid-activated tea residue biochar provides high mesoporous surface area and dense carboxylate/phenolic sites for inner-sphere bidentate Pb²⁺ complexation.',
  },
  {
    id: 'moringa_fe3o4_pb',
    label: 'Moringa oleifera Pods + Fe₃O₄ (Pb²⁺)',
    targetIon: 'Pb²⁺',
    qMaxMgG: 31.46,
    kL: 0.095,
    k2: 0.0185,
    rSquared: 0.994,
    rLRange: '0.095–0.512 (0 < R_L < 1)',
    citation: '[7]',
    notes: 'Magnetically separable Moringa pod biochar above pH_pzc ≈ 5.5–6.8 achieves rapid chemisorptive Pb²⁺ uptake.',
  },
  {
    id: 'moringa_fe3o4_cd',
    label: 'Moringa oleifera Pods + Fe₃O₄ (Cd²⁺)',
    targetIon: 'Cd²⁺',
    qMaxMgG: 29.05,
    kL: 0.088,
    k2: 0.0192,
    rSquared: 0.993,
    rLRange: '0.102–0.532 (0 < R_L < 1)',
    citation: '[7]',
    notes: 'Deprotonated –COO⁻ and –NH₂ ligands drive electrostatic capture and ion exchange of divalent Cd²⁺.',
  },
  {
    id: 'moringa_fe3o4_cu',
    label: 'Moringa oleifera Pods + Fe₃O₄ (Cu²⁺)',
    targetIon: 'Cu²⁺',
    qMaxMgG: 27.66,
    kL: 0.081,
    k2: 0.0204,
    rSquared: 0.992,
    rLRange: '0.110–0.552 (0 < R_L < 1)',
    citation: '[7]',
    notes: 'Competitive multi-metal sorption demonstrating strong affinity across heavy-metal effluents.',
  },
  {
    id: 'zeolite_nzvi_cr',
    label: 'Camellia sinensis nZVI / Zeolite Y (Cr(VI))',
    targetIon: 'Cr⁶⁺',
    qMaxMgG: 7.1,
    kL: 0.21,
    k2: 0.042,
    rSquared: 0.995,
    rLRange: '0.045–0.323 (0 < R_L < 1)',
    citation: '[10]',
    notes: 'Nearly 8-fold enhancement over bare zeolite (0.90 mg/g) via coupled sorption and E° = −0.44 V reductive precipitation of Cr⁶⁺ to Cr(OH)₃ and Fe(III)–Cr(III) oxyhydroxides.',
  },
];

export const ENGINEERING_MODULES = [
  {
    id: 'magnetic',
    title: 'Magnetic Core–Shell Separation & Multi-Cycle Circularity',
    metric: '>96% catalyst mass reclaimed · 85–92% efficiency over 5–6 cycles',
    summary:
      'Recovering suspended 10–30 nm catalysts via ultrafiltration causes severe membrane fouling and high transmembrane pressure drops. Fabricating heterojunction core–shell architectures—such as one-pot plant-mediated Fe₃O₄@ZnO nanocomposites—combines superparamagnetic saturation magnetization (M_s > 40 emu/g via VSM) with n-n / p-n charge separation [4, 6]. An external NdFeB magnetic separator reclaims >96% of catalyst mass within minutes, retaining 85–92% photocatalytic efficiency across 5–6 reuse cycles while keeping Zn²⁺/Fe³⁺ leaching below WHO limits via ICP-OES monitoring [6].',
  },
  {
    id: 'reactors',
    title: 'Immobilized Fixed-Bed & Membrane Photoreactors',
    metric: '82.26% COD & 76.48% Cr removal in solar PTR',
    summary:
      'For decentralized textile and tannery plants, immobilizing green TiO₂/ZnO onto porous ceramic tiles, PVDF electrospun mats, or chitosan-alginate beads eliminates downstream nanoparticle escape and supports continuous-flow Parabolic Trough Reactors (PTR) or Compound Parabolic Collectors (CPC) driven by natural sunlight [3, 4].',
  },
  {
    id: 'tpc',
    title: 'Phytochemical Standardization via Folin–Ciocalteu TPC Assay',
    metric: '50–100 mg GAE/g target calibrated at λ = 765 nm',
    summary:
      'Seasonal, soil-moisture, and geographic variability alters phenolic concentrations in wild plant harvests, shifting LaMer supersaturation ratios and particle polydispersity. Pre-calibrating aqueous extracts to fixed Total Phenolic Content (e.g., 50–100 mg GAE/g extract via Folin–Ciocalteu spectrophotometry at 765 nm) and standardized pH ensures reproducible crystallite diameters and consistent optical bandgaps across industrial synthesis batches [1, 2].',
  },
  {
    id: 'matrix',
    title: 'Real Effluent Matrix Interference & Regeneration Chemistry',
    metric: '0.05 M NaOH or dilute EDTA regeneration',
    summary:
      'Industrial effluents contain competing inorganic salts (Cl⁻, SO₄²⁻, HCO₃⁻) that act as ·OH scavengers and natural organic matter (NOM) that blocks adsorption pores. Mild alkaline/ethanolic desorption (0.05 M NaOH or dilute EDTA) regenerates heavy-metal-loaded sorbents while preserving phytochemical surface carboxylates [7, 11].',
  },
];

export const FUTURE_MILESTONES = [
  {
    index: '01',
    title: 'Extract Feedstock Standardization',
    detail:
      'Standardize wild botanical feedstocks using Folin–Ciocalteu Total Phenolic Content (50–100 mg GAE/g at 765 nm) and HPLC polyphenol profiling to lock LaMer supersaturation ratios across industrial batches [1, 2].',
  },
  {
    index: '02',
    title: 'Continuous-Flow Magnetic & Solar CPC Scaling',
    detail:
      'Scale magnetically separable Fe₃O₄@ZnO core–shell catalysts (Ms > 40 emu/g, >96% NdFeB recovery) and ceramic/biopolymer-immobilized membranes inside continuous-flow solar Compound Parabolic Collectors [3, 6].',
  },
  {
    index: '03',
    title: 'Cradle-to-Grave LCA & Ecotoxicity Certification',
    detail:
      'Conduct cradle-to-grave Life Cycle Assessment (LCA) and chronic ecotoxicity assays on real multi-pollutant industrial effluents to certify full compliance with WHO and NEQS water-reclamation standards.',
  },
];

export type ReferenceTag = 'Synthesis' | 'Adsorption' | 'Photocatalysis' | 'Core-Shell' | 'Antimicrobial';

export interface PaperReference {
  num: number;
  citation: string;
  year: number;
  doi: string;
  tags: ReferenceTag[];
}

export const PAPER_REFERENCES: PaperReference[] = [
  {
    num: 1,
    citation:
      'Iravani, S. (2011). Green synthesis of metal nanoparticles using plants. Green Chemistry, 13(10), 2638–2650.',
    year: 2011,
    doi: 'https://doi.org/10.1039/c1gc15386b',
    tags: ['Synthesis'],
  },
  {
    num: 2,
    citation:
      'Nasrollahzadeh, M., Sajjadi, M., Sajadi, S. M., & Issaabadi, Z. (2019). Green nanotechnology. Interface Science and Technology (Elsevier), Vol. 28, pp. 145–198.',
    year: 2019,
    doi: 'https://doi.org/10.1016/B978-0-12-813586-0.00005-5',
    tags: ['Synthesis'],
  },
  {
    num: 3,
    citation:
      'Goutam, S. P., Saxena, G., Singh, V., Yadav, A. K., Bharagava, R. N., & Thapa, K. B. (2018). Green synthesis of TiO2 nanoparticles using leaf extract of Jatropha curcas L. for photocatalytic degradation of tannery wastewater. Chemical Engineering Journal, 336, 386–396.',
    year: 2018,
    doi: 'https://doi.org/10.1016/j.cej.2017.12.029',
    tags: ['Synthesis', 'Photocatalysis'],
  },
  {
    num: 4,
    citation:
      'Lu, F., & Astruc, D. (2020). Nanocatalysts and other nanomaterials for water remediation from organic pollutants. Coordination Chemistry Reviews, 408, 213180.',
    year: 2020,
    doi: 'https://doi.org/10.1016/j.ccr.2020.213180',
    tags: ['Photocatalysis', 'Core-Shell'],
  },
  {
    num: 5,
    citation:
      'Ahmed, S., Ahmad, M., Swami, B. L., & Ikram, S. (2016). A review on plants extract mediated synthesis of silver nanoparticles for antimicrobial applications: A green expertise. Journal of Advanced Research, 7(1), 17–28.',
    year: 2016,
    doi: 'https://doi.org/10.1016/j.jare.2015.02.007',
    tags: ['Synthesis', 'Antimicrobial'],
  },
  {
    num: 6,
    citation:
      'Eslamdoust, M., Samari, F., & Yousefinejad, S. (2025). One-pot green synthesis of Fe3O4@ZnO core–shell nanocomposites with multifunctional properties. Scientific Reports, 15, Article 25488.',
    year: 2025,
    doi: 'https://doi.org/10.1038/s41598-025-25488-1',
    tags: ['Synthesis', 'Core-Shell', 'Photocatalysis'],
  },
  {
    num: 7,
    citation:
      'Phele, M. J., Mtunzi, F. M., & Shooto, N. D. (2024). Adsorption of heavy metals from water using Moringa oleifera pods modified with iron oxide nanoparticles. STED Journal, 6(2), 39–52.',
    year: 2024,
    doi: 'https://doi.org/10.7251/STEDZ2402039P',
    tags: ['Adsorption'],
  },
  {
    num: 8,
    citation:
      'Subramanian, H., et al. (2026). Green synthesis of ZnO nanoparticles using Azadirachta indica leaf extract for rapid catalytic degradation of organic pollutants. Journal of Environmental Nanotechnology, 15(2), 2612082.',
    year: 2026,
    doi: 'https://doi.org/10.13074/jent.2026.06.2612082',
    tags: ['Synthesis', 'Photocatalysis'],
  },
  {
    num: 9,
    citation:
      'Hussain, T., et al. (2020). Green synthesis of ZnO nanoparticles using Azadirachta indica, Coffea arabica, Citrus sinensis and Mimosa pudica extracts: Characterization and photocatalytic degradation of methylene blue dye. SN Applied Sciences, 2, 1528.',
    year: 2020,
    doi: 'https://doi.org/10.1007/s42452-020-03355-6',
    tags: ['Synthesis', 'Photocatalysis'],
  },
  {
    num: 10,
    citation:
      'Wahyuni, T., et al. (2025). Green tea extract-derived nanoscale zero-valent iron / Zeolite Y composites for adsorptive reduction of Cr(VI). RSC Advances, 15, 9655c.',
    year: 2025,
    doi: 'https://doi.org/10.1039/d5ra09655c',
    tags: ['Adsorption', 'Synthesis'],
  },
  {
    num: 11,
    citation:
      'Zhang, Y., et al. (2019). Nanoscale zero-valent iron loaded on phosphoric acid-activated tea residue biochar for multi-metal aqueous adsorption. Environmental Technology, 41(17), 2190–2203.',
    year: 2019,
    doi: 'https://doi.org/10.1080/09593330.2019.1584250',
    tags: ['Adsorption'],
  },
  {
    num: 12,
    citation:
      'Kaya, M., et al. (2024). Green synthesis structural, morphological and sonocatalytic properties of CuO nanoparticles assisted by Camellia sinensis (Tea) extract. Industrial Crops and Products, 215, 118915.',
    year: 2024,
    doi: 'https://doi.org/10.1016/j.indcrop.2024.118915',
    tags: ['Synthesis', 'Antimicrobial'],
  },
];
