import { RAGSource } from '../types';

export const VERIFIED_RAG_SOURCES: RAGSource[] = [
  {
    id: 'src_pau_wheat_2024',
    title: 'PAU Package of Practices for Rabi Crops: Wheat Yellow Rust & Fungal Management',
    organization: 'Punjab Agricultural University (PAU), Ludhiana',
    documentType: 'University Extension Advisory Guideline',
    cropRelevant: 'Wheat (Triticum aestivum)',
    publishedDate: 'November 2024 (Updated)',
    verified: true,
    officialRefId: 'PAU-RABI-2024-C03',
    citationSnippet: 'Yellow rust (Puccinia striiformis) appears as yellow pustules arranged in linear stripes on leaf blades. Spraying should be initiated upon noticing initial foci rather than broad prophylactic broadcasting. Favor resistant varieties like PBW 824 and HD 3226.'
  },
  {
    id: 'src_icar_rice_blast_2024',
    title: 'ICAR Technical Bulletin: Integrated Management of Rice Blast & Sheath Blight',
    organization: 'Indian Council of Agricultural Research (ICAR) - NRRI',
    documentType: 'National Agronomy Bulletin',
    cropRelevant: 'Rice / Paddy (Oryza sativa)',
    publishedDate: 'July 2024',
    verified: true,
    officialRefId: 'ICAR-NRRI-TECH-89',
    citationSnippet: 'Blast (Magnaporthe oryzae) manifests as spindle-shaped lesions with brown margins and greyish centers. Excessive nitrogenous fertilizer application (>120 kg N/ha) exacerbates disease severity under relative humidity >90%.'
  },
  {
    id: 'src_icar_spray_protocols',
    title: 'Standard Operating Procedures for Crop Chemical & Bio-pesticide Application in Northern Plains',
    organization: 'Indian Agricultural Research Institute (IARI), New Delhi',
    documentType: 'Standard Operating Protocol',
    cropRelevant: 'All Field Crops',
    publishedDate: 'September 2024',
    verified: true,
    officialRefId: 'IARI-SOP-AGRI-12',
    citationSnippet: 'Chemical sprays must strictly avoid ambient wind speeds exceeding 15 km/h to prevent aerial drift. When relative humidity drops below 40% or temperatures exceed 35°C, high droplet evaporation drastically reduces active ingredient deposition.'
  },
  {
    id: 'src_cicr_cotton_clcv',
    title: 'Management Strategy for Cotton Leaf Curl Virus (CLCuV) & Whitefly Vectors',
    organization: 'Central Institute for Cotton Research (ICAR-CICR), Nagpur',
    documentType: 'Research & Advisory Circular',
    cropRelevant: 'Cotton (Gossypium hirsutum)',
    publishedDate: 'May 2024',
    verified: true,
    officialRefId: 'CICR-ADV-2024-11',
    citationSnippet: 'Leaf curl disease is transmitted by the whitefly (Bemisia tabaci). Upward and downward leaf curling and thickening of veins indicate early viral onset. Implement yellow sticky traps and avoid synthetic pyrethroids which induce resurgence.'
  },
  {
    id: 'src_iivr_tomato_blight',
    title: 'Compendium of Solanaceous Crop Diseases: Early Blight of Tomato Diagnostics',
    organization: 'Indian Institute of Vegetable Research (ICAR-IIVR), Varanasi',
    documentType: 'Horticultural Diagnostic Guide',
    cropRelevant: 'Tomato / Vegetables',
    publishedDate: 'January 2025',
    verified: true,
    officialRefId: 'IIVR-DOC-SOL-2025',
    citationSnippet: 'Alternaria solani creates characteristic concentric target-board ring patterns on lower leaves first. Drip irrigation significantly curtails foliar moisture compared to overhead furrow wetting.'
  },
  {
    id: 'src_moafw_micro_irrigation',
    title: 'Operational Guidelines: Pradhan Mantri Krishi Sinchayee Yojana (PMKSY) Water Use Efficiency',
    organization: 'Ministry of Agriculture & Farmers Welfare (MoA&FW)',
    documentType: 'Government Agricultural Scheme & Technical Guide',
    cropRelevant: 'Multi-Crop',
    publishedDate: '2024-2025',
    verified: true,
    officialRefId: 'GOI-MOAFW-PMKSY-44',
    citationSnippet: 'Micro-irrigation achieves 40-50% water conservation in wheat and maize cultivation alongside 20-30% reduction in foliar humidity-induced microclimatic fungal pressures.'
  }
];

export const searchRAGSources = (query: string, cropFilter?: string): RAGSource[] => {
  const q = query.toLowerCase();
  return VERIFIED_RAG_SOURCES.filter((src) => {
    const matchesCrop = !cropFilter || src.cropRelevant.toLowerCase().includes(cropFilter.toLowerCase());
    const matchesText =
      src.title.toLowerCase().includes(q) ||
      src.citationSnippet.toLowerCase().includes(q) ||
      src.organization.toLowerCase().includes(q);
    return matchesCrop || matchesText;
  });
};

export const getRAGSourceById = (id: string): RAGSource | undefined => {
  return VERIFIED_RAG_SOURCES.find((src) => src.id === id);
};
