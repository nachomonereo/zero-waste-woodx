import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================================
// WOOD-X // EDITABLE FACTORY & STUDIO CONFIGURATION (CAMBIA EL CORREO AQUÍ)
// ============================================================================
export const WOODX_CONFIG = {
  // 1. FACTORY EMAIL (HERSO) — Edit this line when needed:
  factoryEmail: 'info@herso.nl',
  factoryName: 'HERSO',

  // 2. FIXED CNC BIT OPTIONS FOR INDUSTRY (mm) & DEFAULT THICKNESS:
  defaultBitMm: 6,
  allowedBitsMm: [6, 10, 12, 16],
  defaultThicknessMm: 24,

  // 3. STANDARD BOARD (122 x 244 cm = 2440 x 1220 mm):
  standardBoard: { L: 2440, W: 1220 }
};

// ============================================================================
// WOOD-X // 100% ZERO-WASTE PARAMETRIC FURNITURE & ARCHITECTURAL STUDIO
// ============================================================================

const SWISS_PALETTE = [
  '#B38B6D', // 01 Warm Taupe
  '#5F7375', // 02 Architectural Slate
  '#8C674B', // 03 Umber Wood
  '#5A6B5C', // 04 Forest Sage
  '#9C7A63', // 05 Terracotta Taupe
  '#756E65', // 06 Warm Stone
  '#6B7B8C', // 07 Steel Slate
  '#A3866A', // 08 Sand Oak
  '#4F5D53', // 09 Deep Pine
  '#8A7968'  // 10 Raw Umber
];

const state = {
  lang: 'en',       // Default English ('en' | 'es' | 'nl')
  driveMode: 'object', // 'object' (DIM FURNITURE) | 'board' (DIM BOARD)
  customBoardL: 3000,
  customBoardW: 1000,
  typology: 'chair',
  sheetL: 1260,     // Automatically computed from active typology parameters
  sheetW: 1200,     // Automatically computed from active typology parameters
  thickness: 24,    // mm
  kerfWidth: 6.0,   // Fixed 3-option Bit diameter: 6, 10, or 12 mm (Default 6 mm -> -3.0 mm/edge offset)
  kerfMode: 'shared', // Shared cut line (-K/2 interior, 0 exterior)
  fitCompMode: 'auto_tighten', // Auto-tighten 3D assembly & pre-compensate mortises
  showLayerExterior: true,
  showLayerInterior: true,
  showLayerOffsets: true,
  showDims2D: false, // Clean 2D board by default: only part numbers #01, #02; toggle MM button to show dimensions
  zoom2D: 1.0,
  pan2D: [0, 0],
  archViewMode: '3d',
  assembly: 1.0,    // 100% assembled 3D furniture
  materialMode: 'butcher',
  selectedPieceId: null,

  params: {
    // 01 / MODULAR SOFA & CHAIR (Backrest Angle + Seat Tilt Angle)
    chair: {
      seatWidth: 1220,     // 610mm (Armchair) to 1830mm (3-Seater Sofa)
      toothWidth: 240,     // 120 to 360 mm
      cornerRadius: 24,    // 0 to 48 mm
      reclineDeg: 6,       // 0° to 18° backrest tilt
      seatTiltDeg: 0       // 0° to 12° lower seat tilt
    },

    // 02 / TAPERED PLANK CHAIR (Batch Multiplier 1 to 6 Chairs)
    plankChair: {
      chairCount: 1
    },

    // 03 / NESTED L-LEG TABLE
    concentricTable: {
      tableLength: 2440,
      boardWidth: 1220,
      tableHeight: 740,
      legStripWidth: 90,
      taperInset: 75,
      cornerRadius: 28
    },

    // 04 / OVAL TABLE (Zero-Waste Oval Tabletop + 4 Sculptural Corner Pedestal Legs)
    ovalTable: {
      tableLength: 2200,
      tableWidth: 1220
    },

    // 05 / COFFEE TABLE (Compact Low Table + Under-Shelf + 2 Interlocking Leg Frames)
    coffeeTable: {
      tableLength: 1100,
      tableWidth: 660,
      tableHeight: 400,
      cornerRadius: 24
    },

    // 06 / XL TRAPEZOID TABLE (2x2 Multi-Board Trapezoid Table up to 4.2m x 2.4m)
    trapezoidTable: {
      tableLength: 4000,
      wideEndWidth: 1800,
      narrowEndWidth: 1100,
      tableHeight: 740
    },

    // 07 / STRAIGHT OR CHEVRON SHELF (zigZagAmp = 0 for straight line, > 0 for chevron teeth/curves)
    shelf: {
      shelfCount: 5,
      tierSpacing: 300,
      uprightPairs: 2,
      shelfWidth: 1100,
      shelfDepth: 305,
      zigZagAmp: 40,       // 0 mm (Straight Line) to 65 mm (Chevron Teeth)
      cornerRadius: 18     // 0 mm (Sharp Teeth) to 48 mm (Smooth Curves)
    },

    // 08 / CREDENZA CABINET (Unified Low 1-Tier & Tall 2-Tier Credenza on Single Board)
    cabinet: {
      shelfLevels: 2,      // 1 = Low 1-Tier Credenza, 2 = Tall 2-Tier Credenza
      cabinetWidth: 1220,  // 920 to 1520 mm
      cabinetDepth: 330,   // 300 to 400 mm
      shelfRecess: 80,     // 60 to 100 mm
      doorOpenAngle: 25    // 0° to 85°
    },

    // 09 / TV BENCH 30 CM (Ultra-Minimalist 300mm High Open Bench with Longitudinal Back Gussets)
    tvBench: {
      benchLength: 2000,
      benchDepth: 340,
      benchHeight: 300,
      dividers: 1          // 0, 1, or 2 vertical center dividers
    },

    // 11 / ZERO-WASTE WAVE WALL
    curvedWall: {
      wallHeight: 2440,
      pairCount: 5,
      pairWidth: 244,
      waveAmp: 55,
      waveFreq: 1.5,
      harmonicMix: 35,
      phaseShift: 35,
      slatSpacing: 120,
      arrangementMode: 1
    }
  }
};

const defaultParamsBackup = JSON.parse(JSON.stringify(state.params));

const I18N = {
  en: {
    subtitle: 'ZERO-WASTE FURNITURE STUDIO',
    btnPlans: 'PLANS / PDF',
    btnShare: 'SHARE',
    btnFactory: 'SEND TO HERSO',
    sec01: '01 / Design',
    reset: 'Reset',
    sec02: '02 / Size (mm)',
    width: 'WIDTH',
    depth: 'DEPTH',
    height: 'HEIGHT',
    sec00: '00 / Board',
    driveObject: 'A · DIM FURNITURE',
    driveBoard: 'B · DIM BOARD',
    boardL: 'Board Length',
    boardW: 'Board Width',
    thickness: 'Thickness',
    bitOffset: 'Bit Offset',
    cutMethod: 'Cut Method',
    cutShared: 'SHARED (-K/2)',
    cutOffset: 'OFFSET (-K)',
    cutNominal: 'NOMINAL (0)',
    jointFitOk: '100% AUTO-COMPENSATED JOINTS',
    sendHero: 'SEND TO HERSO',
    boardLbl: 'Board',
    bitLbl: 'Bit',
    offsetLbl: 'Offset',
    layerExt: 'EXTERIOR',
    layerInt: 'CUT',
    layerOff: 'OFFSET',
    view3D: '3D Furniture',
    reset3D: 'Reset 3D',
    shopModalTitle: 'ARCHITECTURAL PLANS & SECTIONS (MM)',
    savePdf: 'SAVE PDF',
    close: 'CLOSE',
    factoryModalTitle: 'SEND TO HERSO — DXF, PLANS & MATERIAL ORDER',
    factorySec1: '01 // HERSO & CLIENT',
    factoryEmail: 'HERSO Email',
    clientName: 'Client Name',
    clientEmail: 'Client Email',
    orderQty: 'Quantity',
    deliveryNotes: 'City / Notes',
    factorySec2: '02 // FILES (DXF & PLANS)',
    copySpec: '4. COPY SPEC',
    factorySec3: '03 // SEND ORDER BY EMAIL',
    directSend: 'SEND TO HERSO + DOWNLOAD INTERACTIVE PLANS',
    mailApp: 'EMAIL APP',
    previewTitle: 'MATERIAL & EXECUTION DIMENSIONS',
    planTop: 'TOP PLAN',
    planSecA: 'PLAN SECTION A-A (UPPER)',
    planSecB: 'PLAN SECTION B-B (MID)',
    planSecC: 'PLAN SECTION C-C (BASE)',
    vertSecD: 'LONGITUDINAL SECTION D-D',
    vertSecE: 'CROSS SECTION E-E',
    boardPlan: 'BOARD CUTTING PLAN (MM)',
    iso3D: '3D ASSEMBLED VIEW',
    cutList: 'PART DIMENSIONS (MM)',
    partCol: 'PART',
    nameCol: 'NAME',
    nomCol: 'NOMINAL (MM)',
    finCol: 'EXECUTION (MM)',
    tabs: {
      chair: 'Modular Sofa',
      plankChair: 'Plank Chair',
      concentricTable: 'Nested Table',
      ovalTable: 'Oval Table',
      coffeeTable: 'Coffee Table',
      trapezoidTable: 'Trapezoid XL',
      shelf: 'Shelf',
      cabinet: 'Credenza',
      lowCredenza: 'Low Credenza',
      tvBench: 'TV Bench 30',
      curvedWall: 'Wave Wall'
    },
    sliders: {
      seatWidth: 'Width',
      toothWidth: 'Joint Width',
      cornerRadius: 'Corner Radius',
      reclineDeg: 'Backrest Angle',
      seatTiltDeg: 'Seat Tilt',
      chairCount: 'Chairs',
      tableLength: 'Length',
      tableWidth: 'Width',
      boardWidth: 'Width',
      tableHeight: 'Height',
      legStripWidth: 'Leg Width',
      taperInset: 'Taper',
      wideEndWidth: 'Wide End',
      narrowEndWidth: 'Narrow End',
      shelfCount: 'Shelves',
      tierSpacing: 'Shelf Spacing',
      uprightPairs: 'Upright Pairs',
      shelfWidth: 'Shelf Width',
      shelfDepth: 'Depth',
      zigZagAmp: 'Teeth / Straight',
      shelfLevels: 'Levels (Low / Tall)',
      cabinetWidth: 'Width',
      cabinetDepth: 'Depth',
      cabinetHeight: 'Height',
      shelfRecess: 'Inner Recess',
      doorOpenAngle: 'Door Angle',
      benchLength: 'Length',
      benchDepth: 'Depth',
      benchHeight: 'Height',
      dividers: 'Dividers',
      wallHeight: 'Height',
      pairCount: 'Slat Pairs',
      pairWidth: 'Pair Width',
      waveAmp: 'Wave Depth',
      waveFreq: 'Wave Frequency',
      harmonicMix: 'Harmonic Mix',
      phaseShift: 'Phase Shift',
      slatSpacing: 'Slat Spacing',
      arrangementMode: 'Pattern'
    }
  },
  es: {
    subtitle: 'ESTUDIO DE MOBILIARIO CERO RESIDUOS',
    btnPlans: 'PLANOS / PDF',
    btnShare: 'COMPARTIR',
    btnFactory: 'ENVIAR A HERSO',
    sec01: '01 / Diseño',
    reset: 'Reiniciar',
    sec02: '02 / Medidas (mm)',
    width: 'ANCHO',
    depth: 'FONDO',
    height: 'ALTO',
    sec00: '00 / Tablero',
    driveObject: 'A · DIM MUEBLE',
    driveBoard: 'B · DIM TABLERO',
    boardL: 'Largo Tablero',
    boardW: 'Ancho Tablero',
    thickness: 'Espesor',
    bitOffset: 'Offset Fresa',
    cutMethod: 'Método de Corte',
    cutShared: 'COMPARTIDO (-K/2)',
    cutOffset: 'POR PIEZA (-K)',
    cutNominal: 'NOMINAL (0)',
    jointFitOk: 'UNIONES 100% AUTO-COMPENSADAS',
    sendHero: 'ENVIAR A HERSO',
    boardLbl: 'Tablero',
    bitLbl: 'Fresa',
    offsetLbl: 'Offset',
    layerExt: 'EXTERIOR',
    layerInt: 'CORTE',
    layerOff: 'OFFSET',
    view3D: 'Mueble 3D',
    reset3D: 'Vista 3D',
    shopModalTitle: 'PLANOS Y SECCIONES DEL MUEBLE (MM)',
    savePdf: 'GUARDAR PDF',
    close: 'CERRAR',
    factoryModalTitle: 'ENVIAR A HERSO — DXF, PLANOS Y MATERIAL',
    factorySec1: '01 // HERSO Y CLIENTE',
    factoryEmail: 'Email HERSO',
    clientName: 'Cliente',
    clientEmail: 'Email Cliente',
    orderQty: 'Cantidad',
    deliveryNotes: 'Ciudad / Notas',
    factorySec2: '02 // ARCHIVOS (DXF Y PLANOS)',
    copySpec: '4. COPIAR DATOS',
    factorySec3: '03 // ENVIAR PEDIDO POR EMAIL',
    directSend: 'ENVIAR A HERSO + DESCARGAR PLANOS INTERACTIVOS',
    mailApp: 'APP CORREO',
    previewTitle: 'MATERIAL NECESARIO Y MEDIDAS DE EJECUCIÓN',
    planTop: 'PLANTA SUPERIOR',
    planSecA: 'SECCIÓN EN PLANTA A-A (SUPERIOR)',
    planSecB: 'SECCIÓN EN PLANTA B-B (MEDIA)',
    planSecC: 'SECCIÓN EN PLANTA C-C (BASE)',
    vertSecD: 'SECCIÓN LONGITUDINAL D-D',
    vertSecE: 'SECCIÓN TRANSVERSAL E-E',
    boardPlan: 'PLANTA DE CORTE EN TABLERO (MM)',
    iso3D: 'VISTA 3D ENSAMBLADA',
    cutList: 'DESPIECE Y MEDIDAS (MM)',
    partCol: 'PIEZA',
    nameCol: 'NOMBRE',
    nomCol: 'NOMINAL (MM)',
    finCol: 'EJECUCIÓN (MM)',
    tabs: {
      chair: 'Sofá Modular',
      plankChair: 'Silla Listón',
      concentricTable: 'Mesa Anidada',
      ovalTable: 'Mesa Ovalada',
      coffeeTable: 'Mesa Café',
      trapezoidTable: 'Mesa Trapecio XL',
      shelf: 'Estantería',
      cabinet: 'Aparador',
      lowCredenza: 'Aparador 1 Nivel',
      tvBench: 'Mesa TV 30',
      curvedWall: 'Pared Onda'
    },
    sliders: {
      seatWidth: 'Ancho',
      toothWidth: 'Ancho Unión',
      cornerRadius: 'Radio Curva',
      reclineDeg: 'Inclinación Respaldo',
      seatTiltDeg: 'Inclinación Asiento',
      chairCount: 'Nº Sillas',
      tableLength: 'Largo',
      tableWidth: 'Ancho',
      boardWidth: 'Ancho',
      tableHeight: 'Altura',
      legStripWidth: 'Ancho Pata',
      taperInset: 'Estrechamiento',
      wideEndWidth: 'Ancho Mayor',
      narrowEndWidth: 'Ancho Menor',
      shelfCount: 'Nº Baldas',
      tierSpacing: 'Paso Baldas',
      uprightPairs: 'Pares Verticales',
      shelfWidth: 'Ancho Baldas',
      shelfDepth: 'Fondo',
      zigZagAmp: 'Dientes / Recto',
      shelfLevels: 'Niveles (Bajo / Alto)',
      cabinetWidth: 'Ancho',
      cabinetDepth: 'Fondo',
      cabinetHeight: 'Altura',
      shelfRecess: 'Remetido Interior',
      doorOpenAngle: 'Apertura Puerta',
      benchLength: 'Largo',
      benchDepth: 'Fondo',
      benchHeight: 'Altura',
      dividers: 'Divisiones',
      wallHeight: 'Altura',
      pairCount: 'Pares Lamas',
      pairWidth: 'Ancho Par',
      waveAmp: 'Relieve Onda',
      waveFreq: 'Frecuencia',
      harmonicMix: 'Armónico',
      phaseShift: 'Desfase',
      slatSpacing: 'Separación',
      arrangementMode: 'Patrón'
    }
  },
  nl: {
    subtitle: 'ZERO-WASTE MEUBELSTUDIO',
    btnPlans: 'PLANNEN / PDF',
    btnShare: 'DELEN',
    btnFactory: 'NAAR HERSO',
    sec01: '01 / Ontwerp',
    reset: 'Reset',
    sec02: '02 / Afmetingen (mm)',
    width: 'BREEDTE',
    depth: 'DIEPTE',
    height: 'HOOGTE',
    sec00: '00 / Plaat',
    driveObject: 'A · DIM MEUBEL',
    driveBoard: 'B · DIM PLAAT',
    boardL: 'Plaat Lengte',
    boardW: 'Plaat Breedte',
    thickness: 'Dikte',
    bitOffset: 'Frees Offset',
    cutMethod: 'Snijmethode',
    cutShared: 'GEDEELD (-K/2)',
    cutOffset: 'PER STUK (-K)',
    cutNominal: 'NOMINAAL (0)',
    jointFitOk: '100% GECOMPENSEERDE VERBINDINGEN',
    sendHero: 'VERZEND NAAR HERSO',
    boardLbl: 'Plaat',
    bitLbl: 'Frees',
    offsetLbl: 'Offset',
    layerExt: 'BUITEN',
    layerInt: 'SNEDE',
    layerOff: 'OFFSET',
    view3D: '3D Meubel',
    reset3D: '3D Reset',
    shopModalTitle: 'ARCHITECTONISCHE PLANNEN & DOORSNEDEN (MM)',
    savePdf: 'PDF OPSLAAN',
    close: 'SLUITEN',
    factoryModalTitle: 'NAAR HERSO — DXF, PLANNEN & MATERIAAL',
    factorySec1: '01 // HERSO & KLANT',
    factoryEmail: 'HERSO E-mail',
    clientName: 'Klantnaam',
    clientEmail: 'Klant E-mail',
    orderQty: 'Aantal',
    deliveryNotes: 'Stad / Notities',
    factorySec2: '02 // BESTANDEN (DXF & PLANNEN)',
    copySpec: '4. KOPIEER DATA',
    factorySec3: '03 // VERZEND BESTELLING PER E-MAIL',
    directSend: 'STUUR NAAR HERSO + DOWNLOAD INTERACTIEVE PLANNEN',
    mailApp: 'E-MAIL APP',
    previewTitle: 'BENODIGD MATERIAAL & UITVOERINGSMATEN',
    planTop: 'BOVENAANZICHT',
    planSecA: 'PLATTEGROND SNEDE A-A (BOVEN)',
    planSecB: 'PLATTEGROND SNEDE B-B (MIDDEN)',
    planSecC: 'PLATTEGROND SNEDE C-C (BASIS)',
    vertSecD: 'LANGSDOORSNEDE D-D',
    vertSecE: 'DWARSDOORSNEDE E-E',
    boardPlan: 'PLAAT SNIJPLAN (MM)',
    iso3D: '3D GEASSEMBLEERD',
    cutList: 'ONDERDELEN & MATEN (MM)',
    partCol: 'DEEL',
    nameCol: 'NAAM',
    nomCol: 'NOMINAAL (MM)',
    finCol: 'UITVOERING (MM)',
    tabs: {
      chair: 'Modulaire Bank',
      plankChair: 'Plank Stoel',
      concentricTable: 'Geneste Tafel',
      ovalTable: 'Ovale Tafel',
      coffeeTable: 'Salontafel',
      trapezoidTable: 'Trapezium XL',
      shelf: 'Kast',
      cabinet: 'Dressoir',
      lowCredenza: 'Laag Dressoir',
      tvBench: 'TV Meubel 30',
      curvedWall: 'Golf Wand'
    },
    sliders: {
      seatWidth: 'Breedte',
      toothWidth: 'Verbinding Breedte',
      cornerRadius: 'Hoekradius',
      reclineDeg: 'Rugleuning Hoek',
      seatTiltDeg: 'Zitting Hoek',
      chairCount: 'Aantal Stoelen',
      tableLength: 'Lengte',
      tableWidth: 'Breedte',
      boardWidth: 'Breedte',
      tableHeight: 'Hoogte',
      legStripWidth: 'Poot Breedte',
      taperInset: 'Verjonging',
      wideEndWidth: 'Brede Zijde',
      narrowEndWidth: 'Smalle Zijde',
      shelfCount: 'Planken',
      tierSpacing: 'Plank Afstand',
      uprightPairs: 'Staander Paren',
      shelfWidth: 'Plank Breedte',
      shelfDepth: 'Diepte',
      zigZagAmp: 'Tanden / Recht',
      shelfLevels: 'Niveaus (Laag / Hoog)',
      cabinetWidth: 'Breedte',
      cabinetDepth: 'Diepte',
      cabinetHeight: 'Hoogte',
      shelfRecess: 'Binnen Inspringing',
      doorOpenAngle: 'Deur Hoek',
      benchLength: 'Lengte',
      benchDepth: 'Diepte',
      benchHeight: 'Hoogte',
      dividers: 'Tussenschotten',
      wallHeight: 'Hoogte',
      pairCount: 'Lamellen Paren',
      pairWidth: 'Paar Breedte',
      waveAmp: 'Golf Diepte',
      waveFreq: 'Golf Frequentie',
      harmonicMix: 'Harmonische Mix',
      phaseShift: 'Faseverschuiving',
      slatSpacing: 'Lamel Afstand',
      arrangementMode: 'Patroon'
    }
  }
};

function tStr(key) {
  const dict = I18N[state.lang] || I18N.en;
  return dict[key] || I18N.en[key] || key;
}

const TYPOLOGY_CONFIG = {
  chair: {
    title: 'MODULAR SOFA',
    sectionTitle: '01 / Modular Sofa',
    primaryMetricLabel: 'SEAT HEIGHT',
    hint: '',
    sliders: [
      { key: 'seatWidth', label: 'Width', min: 610, max: 2600, step: 10, unit: ' mm' },
      { key: 'toothWidth', label: 'Joint Width', min: 120, max: 360, step: 20, unit: ' mm' },
      { key: 'cornerRadius', label: 'Corner Radius', min: 0, max: 48, step: 6, unit: ' mm' },
      { key: 'reclineDeg', label: 'Backrest Angle', min: 0, max: 18, step: 2, unit: '°' },
      { key: 'seatTiltDeg', label: 'Seat Tilt', min: 0, max: 12, step: 2, unit: '°' }
    ]
  },
  plankChair: {
    title: 'PLANK CHAIR',
    sectionTitle: '01 / Plank Chair',
    primaryMetricLabel: 'CHAIRS',
    hint: '',
    sliders: [
      { key: 'chairCount', label: 'Chairs', min: 1, max: 6, step: 1, unit: '' }
    ]
  },
  concentricTable: {
    title: 'NESTED TABLE',
    sectionTitle: '01 / Nested Table',
    primaryMetricLabel: 'HEIGHT',
    hint: '',
    sliders: [
      { key: 'tableLength', label: 'Length', min: 1440, max: 3200, step: 20, unit: ' mm' },
      { key: 'boardWidth', label: 'Width', min: 800, max: 1220, step: 20, unit: ' mm' },
      { key: 'tableHeight', label: 'Height', min: 680, max: 780, step: 20, unit: ' mm' },
      { key: 'legStripWidth', label: 'Leg Width', min: 70, max: 110, step: 10, unit: ' mm' },
      { key: 'taperInset', label: 'Taper', min: 30, max: 105, step: 15, unit: ' mm' },
      { key: 'cornerRadius', label: 'Corner Radius', min: 0, max: 48, step: 4, unit: ' mm' }
    ]
  },
  ovalTable: {
    title: 'OVAL TABLE',
    sectionTitle: '01 / Oval Table',
    primaryMetricLabel: 'HEIGHT',
    hint: '',
    sliders: [
      { key: 'tableLength', label: 'Length', min: 1600, max: 3200, step: 20, unit: ' mm' },
      { key: 'tableWidth', label: 'Width', min: 900, max: 1480, step: 20, unit: ' mm' }
    ]
  },
  coffeeTable: {
    title: 'COFFEE TABLE',
    sectionTitle: '01 / Coffee Table',
    primaryMetricLabel: 'HEIGHT',
    hint: '',
    sliders: [
      { key: 'tableLength', label: 'Length', min: 800, max: 2200, step: 20, unit: ' mm' },
      { key: 'tableWidth', label: 'Width', min: 540, max: 1000, step: 20, unit: ' mm' },
      { key: 'tableHeight', label: 'Height', min: 340, max: 460, step: 20, unit: ' mm' },
      { key: 'cornerRadius', label: 'Corner Radius', min: 0, max: 48, step: 6, unit: ' mm' }
    ]
  },
  trapezoidTable: {
    title: 'TRAPEZOID XL TABLE',
    sectionTitle: '01 / Trapezoid XL',
    primaryMetricLabel: 'LENGTH',
    hint: '',
    sliders: [
      { key: 'tableLength', label: 'Length', min: 2400, max: 4200, step: 100, unit: ' mm' },
      { key: 'wideEndWidth', label: 'Wide End', min: 1000, max: 2400, step: 50, unit: ' mm' },
      { key: 'narrowEndWidth', label: 'Narrow End', min: 700, max: 1800, step: 50, unit: ' mm' },
      { key: 'tableHeight', label: 'Height', min: 700, max: 780, step: 20, unit: ' mm' }
    ]
  },
  shelf: {
    title: 'SHELF',
    sectionTitle: '01 / Shelf',
    primaryMetricLabel: 'SPACING',
    hint: '',
    sliders: [
      { key: 'shelfCount', label: 'Shelves', min: 4, max: 6, step: 1, unit: '' },
      { key: 'tierSpacing', label: 'Shelf Spacing', min: 240, max: 360, step: 20, unit: ' mm' },
      { key: 'uprightPairs', label: 'Upright Pairs', min: 2, max: 3, step: 1, unit: '' },
      { key: 'shelfWidth', label: 'Shelf Width', min: 600, max: 2000, step: 20, unit: ' mm' },
      { key: 'shelfDepth', label: 'Depth', min: 200, max: 365, step: 5, unit: ' mm' },
      { key: 'zigZagAmp', label: 'Teeth / Straight', min: 0, max: 65, step: 5, unit: ' mm' },
      { key: 'cornerRadius', label: 'Corner Radius', min: 0, max: 48, step: 6, unit: ' mm' }
    ]
  },
  cabinet: {
    title: 'CREDENZA',
    sectionTitle: '01 / Credenza',
    primaryMetricLabel: 'HEIGHT',
    hint: '',
    sliders: [
      { key: 'shelfLevels', label: 'Levels (Low / Tall)', min: 1, max: 2, step: 1, unit: '' },
      { key: 'cabinetWidth', label: 'Width', min: 800, max: 1520, step: 20, unit: ' mm' },
      { key: 'cabinetDepth', label: 'Depth', min: 260, max: 440, step: 5, unit: ' mm' },
      { key: 'shelfRecess', label: 'Inner Recess', min: 60, max: 100, step: 10, unit: ' mm' },
      { key: 'doorOpenAngle', label: 'Door Angle', min: 0, max: 85, step: 5, unit: '°' }
    ]
  },
  tvBench: {
    title: 'TV BENCH 30',
    sectionTitle: '01 / TV Bench 30',
    primaryMetricLabel: 'HEIGHT',
    hint: '',
    sliders: [
      { key: 'benchLength', label: 'Length', min: 1600, max: 3200, step: 20, unit: ' mm' },
      { key: 'benchDepth', label: 'Depth', min: 280, max: 420, step: 10, unit: ' mm' },
      { key: 'benchHeight', label: 'Height', min: 260, max: 360, step: 10, unit: ' mm' },
      { key: 'dividers', label: 'Dividers', min: 0, max: 2, step: 1, unit: '' }
    ]
  },
  curvedWall: {
    title: 'WAVE WALL',
    sectionTitle: '01 / Wave Wall',
    primaryMetricLabel: 'SLATS',
    hint: '',
    sliders: [
      { key: 'wallHeight', label: 'Height', min: 1540, max: 3200, step: 20, unit: ' mm' },
      { key: 'pairCount', label: 'Slat Pairs', min: 4, max: 8, step: 1, unit: '' },
      { key: 'pairWidth', label: 'Pair Width', min: 184, max: 304, step: 30, unit: ' mm' },
      { key: 'waveAmp', label: 'Wave Depth', min: 20, max: 85, step: 5, unit: ' mm' },
      { key: 'waveFreq', label: 'Wave Frequency', min: 1.0, max: 3.0, step: 0.5, unit: 'x' },
      { key: 'harmonicMix', label: 'Harmonic Mix', min: 0, max: 70, step: 10, unit: '%' },
      { key: 'phaseShift', label: 'Phase Shift', min: 0, max: 90, step: 15, unit: '°' },
      { key: 'slatSpacing', label: 'Slat Spacing', min: 60, max: 165, step: 15, unit: ' mm' },
      { key: 'arrangementMode', label: 'Pattern', min: 1, max: 3, step: 1, unit: '' }
    ]
  }
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function snapToStep(v, step, min, max) {
  return clamp(Math.round(v / step) * step, min, max);
}

function polygonSignedArea(pts) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area += x1 * y2 - x2 * y1;
  }
  return area / 2;
}

function polygonArea(pts) {
  return Math.abs(polygonSignedArea(pts));
}

function pieceNetArea(piece, useOffset = false) {
  const outer = useOffset && piece.offsetPoints2D ? piece.offsetPoints2D : piece.points2D;
  const holes = useOffset && piece.offsetHoles2D ? piece.offsetHoles2D : piece.holes2D;
  let a = polygonArea(outer);
  if (holes) {
    for (const h of holes) {
      a -= polygonArea(h);
    }
  }
  return Math.max(0, a);
}

// ============================================================================
// CNC & SAW KERF RELATIVE OFFSET ENGINE + SHARED CUT LINE LAYER EXTRACTOR
// - Classifies every board segment into:
//   * 01_CUT_INTERIOR_SHARED (Deduplicated single-pass shared interior cut lines)
//   * 02_CUT_INTERIOR_HOLES  (Internal mortise / slot cutouts)
//   * 03_CUT_EXTERIOR_PERIMETER (Outer stock sheet perimeter cut lines)
//   * 04_PART_OFFSET_CONTOURS (Each board piece offset inward by its relative kerf!)
// ============================================================================
function isExteriorBoardSegment(p1, p2, L, W) {
  const hx = L / 2;
  const hy = W / 2;
  const eps = 0.6;
  const onLeft = Math.abs(p1[0] + hx) < eps && Math.abs(p2[0] + hx) < eps;
  const onRight = Math.abs(p1[0] - hx) < eps && Math.abs(p2[0] - hx) < eps;
  const onBot = Math.abs(p1[1] + hy) < eps && Math.abs(p2[1] + hy) < eps;
  const onTop = Math.abs(p1[1] - hy) < eps && Math.abs(p2[1] - hy) < eps;
  const onTwoSheetSeam =
    L === 2440 && W === 2440 && Math.abs(p1[1]) < eps && Math.abs(p2[1]) < eps;
  return onLeft || onRight || onBot || onTop || onTwoSheetSeam;
}

function cleanDuplicatePts(pts) {
  const cleaned = [];
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const prev = cleaned.length > 0 ? cleaned[cleaned.length - 1] : pts[pts.length - 1];
    if (Math.hypot(curr[0] - prev[0], curr[1] - prev[1]) > 0.08) {
      cleaned.push(curr);
    }
  }
  return cleaned.length >= 3 ? cleaned : pts;
}

function computeRelativeOffsetPolygon(rawPts, L, W, kerfWidth, kerfMode, isHole = false) {
  if (kerfWidth <= 0.02) return rawPts.map(([x, y]) => [x, y]);
  const pts = cleanDuplicatePts(rawPts);
  const n = pts.length;
  if (n < 3) return pts;

  const sArea = polygonSignedArea(pts);
  // For outer contours, move INWARD. For interior holes, the cut removes material around the hole
  // if cutting on the shared line, expanding the hole outward by +K/2:
  const orient = (sArea >= 0 ? 1 : -1) * (isHole ? -1 : 1);

  const edgeNormals = [];
  const edgeTangents = [];
  const edgeOffsets = [];

  for (let i = 0; i < n; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = orient * -uy;
    const ny = orient * ux;

    edgeTangents.push([ux, uy]);
    edgeNormals.push([nx, ny]);

    let d = kerfWidth / 2;
    if (!isHole) {
      const isExt = isExteriorBoardSegment(p1, p2, L, W);
      if (isExt) {
        d = kerfMode === 'shared' ? 0 : kerfWidth / 2;
      } else {
        d = kerfMode === 'full_kerf' ? kerfWidth : kerfWidth / 2;
      }
    }
    edgeOffsets.push(d);
  }

  const out = [];
  for (let i = 0; i < n; i++) {
    const prevIdx = (i - 1 + n) % n;
    const p = pts[i];
    const [ux1, uy1] = edgeTangents[prevIdx];
    const [nx1, ny1] = edgeNormals[prevIdx];
    const d1 = edgeOffsets[prevIdx];

    const [ux2, uy2] = edgeTangents[i];
    const [nx2, ny2] = edgeNormals[i];
    const d2 = edgeOffsets[i];

    const det = ux1 * uy2 - uy1 * ux2;
    const rx = d2 * nx2 - d1 * nx1;
    const ry = d2 * ny2 - d1 * ny1;

    if (Math.abs(det) > 1e-3) {
      let t = (rx * uy2 - ry * ux2) / det;
      const maxMiter = 2.4 * Math.max(d1, d2, 0.1);
      t = clamp(t, -maxMiter, maxMiter);
      out.push([p[0] + d1 * nx1 + t * ux1, p[1] + d1 * ny1 + t * uy1]);
    } else {
      out.push([p[0] + 0.5 * (d1 * nx1 + d2 * nx2), p[1] + 0.5 * (d1 * ny1 + d2 * ny2)]);
    }
  }
  return out;
}

function canonicalPtKey(pt) {
  return `${Math.round(pt[0] * 5) / 5},${Math.round(pt[1] * 5) / 5}`;
}

function canonicalSegKey(p1, p2) {
  const k1 = canonicalPtKey(p1);
  const k2 = canonicalPtKey(p2);
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}

function chainSegmentsToPolylines(segments) {
  if (segments.length === 0) return [];
  const used = new Array(segments.length).fill(false);
  const byStart = new Map();
  const byEnd = new Map();

  const addIndex = (map, k, idx) => {
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(idx);
  };

  segments.forEach((seg, idx) => {
    addIndex(byStart, canonicalPtKey(seg[0]), idx);
    addIndex(byEnd, canonicalPtKey(seg[1]), idx);
  });

  const polylines = [];
  for (let i = 0; i < segments.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const chain = [segments[i][0], segments[i][1]];

    // Extend forward
    let extended = true;
    while (extended) {
      extended = false;
      const tailKey = canonicalPtKey(chain[chain.length - 1]);
      const starts = byStart.get(tailKey) || [];
      for (const cand of starts) {
        if (!used[cand]) {
          used[cand] = true;
          chain.push(segments[cand][1]);
          extended = true;
          break;
        }
      }
      if (!extended) {
        const ends = byEnd.get(tailKey) || [];
        for (const cand of ends) {
          if (!used[cand]) {
            used[cand] = true;
            chain.push(segments[cand][0]);
            extended = true;
            break;
          }
        }
      }
    }

    // Extend backward
    extended = true;
    while (extended) {
      extended = false;
      const headKey = canonicalPtKey(chain[0]);
      const ends = byEnd.get(headKey) || [];
      for (const cand of ends) {
        if (!used[cand]) {
          used[cand] = true;
          chain.unshift(segments[cand][0]);
          extended = true;
          break;
        }
      }
      if (!extended) {
        const starts = byStart.get(headKey) || [];
        for (const cand of starts) {
          if (!used[cand]) {
            used[cand] = true;
            chain.unshift(segments[cand][1]);
            extended = true;
            break;
          }
        }
      }
    }

    polylines.push(chain);
  }
  return polylines;
}

function getActiveKerfOffsets() {
  if (state.fitCompMode === 'expand_nominal' || state.kerfWidth <= 0.02) {
    return { dInt: 0, dExt: 0, K: 0 };
  }
  const K = state.kerfWidth;
  const dInt = state.kerfMode === 'full_kerf' ? K : K / 2;
  const dExt = state.kerfMode === 'shared' ? 0 : K / 2;
  return { dInt, dExt, K };
}

function getPostKerfRect(x0, y0, x1, y1, hx, hy, dInt, dExt, hasTwoSheetSeam = false) {
  const eps = 0.6;
  const dLeft = Math.abs(x0 + hx) < eps ? dExt : dInt;
  const dRight = Math.abs(x1 - hx) < eps ? dExt : dInt;
  const dBot =
    Math.abs(y0 + hy) < eps || (hasTwoSheetSeam && Math.abs(y0) < eps) ? dExt : dInt;
  const dTop =
    Math.abs(y1 - hy) < eps || (hasTwoSheetSeam && Math.abs(y1) < eps) ? dExt : dInt;
  const nx0 = x0 + dLeft;
  const nx1 = x1 - dRight;
  const ny0 = y0 + dBot;
  const ny1 = y1 - dTop;
  return {
    x0: nx0,
    x1: nx1,
    y0: ny0,
    y1: ny1,
    cx: (nx0 + nx1) / 2,
    cy: (ny0 + ny1) / 2,
    w: Math.max(1, nx1 - nx0),
    h: Math.max(1, ny1 - ny0)
  };
}

function buildCncFabricationAnalysis(pieces, L, W, kerfWidth, kerfMode) {
  const exteriorSegMap = new Map();
  const interiorSharedSegMap = new Map();
  const interiorHoleLoops = [];

  let rawInteriorCutLen = 0;
  let sharedOccurrenceCount = 0;

  const isExpandNominal = state.fitCompMode === 'expand_nominal';
  const effectiveKerfForParts = isExpandNominal ? 0 : kerfWidth;

  pieces.forEach((piece) => {
    // 1. Compute relative inward offset contour for this board piece:
    piece.offsetPoints2D = computeRelativeOffsetPolygon(
      piece.points2D,
      L,
      W,
      effectiveKerfForParts,
      kerfMode,
      false
    );
    if (piece.holes2D && piece.holes2D.length > 0) {
      // Finished mortise hole opening in the wood is already pre-sized to match the post-kerf tenon width + 1.0mm slip fit:
      piece.offsetHoles2D = piece.holes2D.map((h) => h.map(([x, y]) => [x, y]));
      // CNC Router Bit Centerline Toolpath (02_CUT_INTERIOR_HOLES) is inset by K/2 inside the finished hole opening
      // so a bit of diameter K removes material right up to the exact finished hole perimeter!
      piece.holes2D.forEach((h) => {
        const cncPocketCenterline = computeRelativeOffsetPolygon(h, L, W, kerfWidth, 'all_half', false);
        interiorHoleLoops.push({ pieceId: piece.id, pts: cncPocketCenterline });
      });
    } else {
      piece.offsetHoles2D = null;
    }

    // Compute per-piece nominal vs post-kerf bounding box:
    const xs0 = piece.points2D.map((p) => p[0]);
    const ys0 = piece.points2D.map((p) => p[1]);
    const nomW = Math.max(1, Math.max(...xs0) - Math.min(...xs0));
    const nomH = Math.max(1, Math.max(...ys0) - Math.min(...ys0));

    const xs1 = piece.offsetPoints2D.map((p) => p[0]);
    const ys1 = piece.offsetPoints2D.map((p) => p[1]);
    const offW = Math.max(1, Math.max(...xs1) - Math.min(...xs1));
    const offH = Math.max(1, Math.max(...ys1) - Math.min(...ys1));

    piece.nominalBox = [nomW, nomH];
    piece.offsetBox = [offW, offH];
    piece.offsetDelta = [offW - nomW, offH - nomH];

    // Each typology generator computes exact post-kerf pivot2D and pos3D directly:
    piece.compensatedPivot2D = piece.assembled.pivot2D;
    piece.compensatedPos3D = piece.assembled.pos3D;

    // 2. Classify and deduplicate every boundary segment into Exterior vs. Shared Interior Cut Layer:
    const pts = cleanDuplicatePts(piece.points2D);
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      if (segLen < 0.2) continue;

      const sKey = canonicalSegKey(p1, p2);
      if (isExteriorBoardSegment(p1, p2, L, W)) {
        if (!exteriorSegMap.has(sKey)) {
          exteriorSegMap.set(sKey, [p1, p2]);
        }
      } else {
        rawInteriorCutLen += segLen;
        if (!interiorSharedSegMap.has(sKey)) {
          interiorSharedSegMap.set(sKey, { seg: [p1, p2], count: 1, len: segLen });
        } else {
          const entry = interiorSharedSegMap.get(sKey);
          entry.count += 1;
          sharedOccurrenceCount += 1;
        }
      }
    }
  });

  const exteriorSegments = Array.from(exteriorSegMap.values());
  const interiorSharedSegments = Array.from(interiorSharedSegMap.values()).map((e) => e.seg);

  let deduplicatedInteriorLen = 0;
  interiorSharedSegMap.forEach((e) => {
    deduplicatedInteriorLen += e.len;
  });

  let holeCutLen = 0;
  interiorHoleLoops.forEach(({ pts }) => {
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      holeCutLen += Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    }
  });

  let exteriorCutLen = 0;
  exteriorSegments.forEach(([p1, p2]) => {
    exteriorCutLen += Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  });

  const exteriorPolylines = chainSegmentsToPolylines(exteriorSegments);
  const interiorSharedPolylines = chainSegmentsToPolylines(interiorSharedSegments);

  return {
    exteriorPolylines,
    interiorSharedPolylines,
    interiorHoleLoops,
    deduplicatedInteriorLen: deduplicatedInteriorLen + holeCutLen,
    rawInteriorCutLen: rawInteriorCutLen + holeCutLen,
    exteriorCutLen,
    sharedPassSavedLen: Math.max(0, rawInteriorCutLen - deduplicatedInteriorLen),
    sharedOccurrenceCount
  };
}

function rectPoly(x0, y0, x1, y1) {
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ];
}

function roundPolygonCorners(pts, defaultR, steps = 6, radiusByIndex = null) {
  if (defaultR <= 0.5 && !radiusByIndex) return pts;
  const n = pts.length;
  const out = [];

  for (let i = 0; i < n; i++) {
    const rReq = radiusByIndex ? (radiusByIndex[i] ?? defaultR) : defaultR;
    const pPrev = pts[(i - 1 + n) % n];
    const pCurr = pts[i];
    const pNext = pts[(i + 1) % n];

    if (rReq <= 0.5) {
      out.push(pCurr);
      continue;
    }

    const v1x = pPrev[0] - pCurr[0];
    const v1y = pPrev[1] - pCurr[1];
    const v2x = pNext[0] - pCurr[0];
    const v2y = pNext[1] - pCurr[1];
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);

    if (len1 < 2 || len2 < 2) {
      out.push(pCurr);
      continue;
    }

    const u1x = v1x / len1;
    const u1y = v1y / len1;
    const u2x = v2x / len2;
    const u2y = v2y / len2;

    const maxTangent = Math.min(len1, len2) * 0.42;
    const d = Math.min(rReq, maxTangent);

    const startX = pCurr[0] + u1x * d;
    const startY = pCurr[1] + u1y * d;
    const endX = pCurr[0] + u2x * d;
    const endY = pCurr[1] + u2y * d;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      const bx = omt * omt * startX + 2 * omt * t * pCurr[0] + t * t * endX;
      const by = omt * omt * startY + 2 * omt * t * pCurr[1] + t * t * endY;
      out.push([bx, by]);
    }
  }
  return out;
}

function roundOpenPolyline(pts, r, steps = 6) {
  if (r <= 0.5 || pts.length < 3) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const pPrev = pts[i - 1];
    const pCurr = pts[i];
    const pNext = pts[i + 1];

    const v1x = pPrev[0] - pCurr[0];
    const v1y = pPrev[1] - pCurr[1];
    const v2x = pNext[0] - pCurr[0];
    const v2y = pNext[1] - pCurr[1];
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    const d = Math.min(r, Math.min(len1, len2) * 0.44);

    if (d < 1) {
      out.push(pCurr);
      continue;
    }

    const startX = pCurr[0] + (v1x / len1) * d;
    const startY = pCurr[1] + (v1y / len1) * d;
    const endX = pCurr[0] + (v2x / len2) * d;
    const endY = pCurr[1] + (v2y / len2) * d;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      out.push([
        omt * omt * startX + 2 * omt * t * pCurr[0] + t * t * endX,
        omt * omt * startY + 2 * omt * t * pCurr[1] + t * t * endY
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function quaternionFromBasis(uArr, vArr) {
  const u = new THREE.Vector3(...uArr).normalize();
  const v = new THREE.Vector3(...vArr).normalize();
  v.sub(u.clone().multiplyScalar(u.dot(v))).normalize();
  const w = new THREE.Vector3().crossVectors(u, v).normalize();
  const mat = new THREE.Matrix4().makeBasis(u, v, w);
  return new THREE.Quaternion().setFromRotationMatrix(mat);
}

// ============================================================================
// 01 / MODULAR SOFA & CHAIR (REAL 3D MORTISE HOLE IN BACKREST FOR SEAT TOOTH!)
// - #01 Seat Panel has a rear protruding Tenon Tooth ("diente")
// - #02 Combined Backrest & Rear Spine (480mm tall) has a real rectangular
//   Through-Mortise Hole ("hueco") at y = ySeatTop + 120 (Seat Height Y = 420mm!)
//   so in 3D the Seat Panel's Tenon Tooth slides 100% cleanly through the hole!
// - #06 Mortise Key Plug (extracted 100% from the mortise hole) locks under the tenon!
// ============================================================================
function generateChairGeometry() {
  const T = state.thickness;
  const p = state.params.chair;

  const seatW = p.seatWidth;      // 610mm (Armchair) to 1900mm (Sofa)
  const toothW = clamp(p.toothWidth, 120, seatW - 180);
  const rFillet = p.cornerRadius; // 0 .. 48 mm
  const W = state.driveMode === 'board' ? clamp(state.customBoardW, 800, 1400) : 1220;
  const fixedDepth = Math.round(W / 2);         // 610 mm at W=1220, 500 mm at W=1000
  const fixedArmH = Math.round(W / 2);          // 610 mm at W=1220, 500 mm at W=1000
  const fixedSeatH = Math.round(fixedArmH * 0.69); // Ergonomic seat height

  const frontApronH = Math.round(W * 0.197);    // 240 mm at W=1220, 197 mm at W=1000
  const seatD = Math.round((W - frontApronH) / 2); // 490 mm at W=1220, 402 mm at W=1000
  const backTotalH = W - frontApronH - seatD;   // Exact remainder -> 100% Zero-Waste!

  const L = seatW + fixedDepth;
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;
  const xSplit = -hx + seatW;

  const yFrontTop = -hy + frontApronH;   // -360
  const ySeatTop = yFrontTop + seatD;    // +120

  const xMidLeftCol = (-hx + xSplit) / 2;
  const tx0 = xMidLeftCol - toothW / 2;
  const tx1 = xMidLeftCol + toothW / 2;
  const toothDepth = T + 18;             // Protrudes through the Backrest (T) + 18mm locking tongue!

  // Shared Tenon Tooth cut along y = ySeatTop:
  const sharedToothLine = roundOpenPolyline(
    [
      [-hx, ySeatTop],
      [tx0, ySeatTop],
      [tx0, ySeatTop + toothDepth],
      [tx1, ySeatTop + toothDepth],
      [tx1, ySeatTop],
      [xSplit, ySeatTop]
    ],
    Math.min(rFillet * 0.25, 8),
    4
  );
  const sharedToothLineRev = [...sharedToothLine].reverse();

  // #01 Seat Panel with Rear Locking Tenon Tooth
  const seatPts = [
    [-hx, yFrontTop],
    [xSplit, yFrontTop],
    ...sharedToothLineRev
  ];

  // Post-kerf mating compensation (accounts for exact material removed by CNC bit / Saw blade):
  const { dInt, dExt } = getActiveKerfOffsets();
  const seatWNet = seatW - dExt - dInt;
  const toothWNet = Math.max(40, toothW - 2 * dInt);
  const xMidLeftNet = (-hx + dExt + xSplit - dInt) / 2;
  const apronNet = getPostKerfRect(-hx, -hy, xSplit, yFrontTop, hx, hy, dInt, dExt);
  const sideLNet = getPostKerfRect(xSplit, 0, hx, hy, hx, hy, dInt, dExt);
  const sideRNet = getPostKerfRect(xSplit, -hy, hx, 0, hx, hy, dInt, dExt);
  const sideWallXNet = seatWNet / 2 + T / 2 + 0.5;

  // #02 Combined Backrest + Rear Support Spine with REAL Rectangular Through-Mortise Hole ("Hueco")
  // Auto-compensated to match exact post-kerf Seat Tenon Tooth width (`toothWNet + 1.0 mm`) x board thickness (`T + 1.0 mm`)!
  const mortiseYCenter = ySeatTop + 120;
  const mortiseHoleW = toothWNet + 1.0;
  const mortiseHoleH = T + 1.0;
  const mortiseHoleRect = rectPoly(
    xMidLeftNet - mortiseHoleW / 2,
    mortiseYCenter - mortiseHoleH / 2,
    xMidLeftNet + mortiseHoleW / 2,
    mortiseYCenter + mortiseHoleH / 2
  );

  const backTopLeft =
    rFillet > 0
      ? roundOpenPolyline([[-hx, ySeatTop + 80], [-hx, hy], [-hx + 80, hy]], rFillet, 5)
      : [[-hx, hy]];
  const backTopRight =
    rFillet > 0
      ? roundOpenPolyline([[xSplit - 80, hy], [xSplit, hy], [xSplit, ySeatTop + 80]], rFillet, 5)
      : [[xSplit, hy]];

  const backrestPts = [
    ...sharedToothLine,
    ...backTopRight.slice().reverse(),
    ...backTopLeft.slice().reverse()
  ];

  // #03 Front Support Apron
  const frontApronPts = rectPoly(-hx, -hy, xSplit, yFrontTop);

  // #04 & #05 Left & Right Side Armrest Panels
  const sideLeftPts = roundPolygonCorners(rectPoly(xSplit, 0, hx, hy), 0, 5, { 2: rFillet, 3: rFillet });
  const sideRightPts = roundPolygonCorners(rectPoly(xSplit, -hy, hx, 0), 0, 5, { 2: rFillet, 3: rFillet });

  const reclineRad = (p.reclineDeg * Math.PI) / 180;
  const sinR = Math.sin(reclineRad);
  const cosR = Math.cos(reclineRad);

  const seatTiltRad = ((p.seatTiltDeg || 0) * Math.PI) / 180;
  const sinS = Math.sin(seatTiltRad);
  const cosS = Math.cos(seatTiltRad);

  const backrestCenterZ = -210;
  const backrestFrontFaceZ = backrestCenterZ + T / 2;
  const apronZDist = seatD - 55;
  const frontLiftY = apronZDist * sinS;

  const pieces = [
    {
      id: 'seat',
      name: 'Seat Panel (with Tenon Tooth)',
      role: `${seatW} × ${seatD} mm (+${toothDepth}mm Tooth)`,
      color: SWISS_PALETTE[0],
      points2D: seatPts,
      sharedWith: 'Its rear shoulders stop flush against the Backrest while its central Tenon Tooth passes straight through the Backrest Mortise Hole!',
      assembled: {
        // Post-kerf shoulder line is at y = ySeatTop - dInt; horizontal center is at xMidLeftNet!
        pivot2D: [xMidLeftNet, ySeatTop - dInt],
        pos3D: [0, fixedSeatH - T / 2, backrestFrontFaceZ + 0.5],
        uAxis: [1, 0, 0],
        vAxis: [0, -sinS, -cosS]
      }
    },
    {
      id: 'backrest_spine',
      name: 'Combined Backrest & Rear Spine (with Hole)',
      role: `${seatW} × ${backTotalH} mm (Mortised)`,
      color: SWISS_PALETTE[1],
      points2D: backrestPts,
      holes2D: [mortiseHoleRect],
      sharedWith: 'Features a precision rectangular Mortise Hole ("hueco") at Seat Height so the Seat Tenon Tooth locks right through it.',
      assembled: {
        pivot2D: [xMidLeftNet, mortiseYCenter],
        pos3D: [0, fixedSeatH - T / 2, backrestCenterZ],
        uAxis: [1, 0, 0],
        vAxis: [0, cosR, -sinR]
      }
    },
    {
      id: 'front_apron',
      name: 'Front Support Apron',
      role: `${seatW} × ${frontApronH} mm`,
      color: SWISS_PALETTE[2],
      points2D: frontApronPts,
      sharedWith: 'Shares top cut with Seat Panel and right cut with Right Side Panel.',
      assembled: {
        pivot2D: [apronNet.cx, apronNet.cy],
        pos3D: [0, fixedSeatH + frontLiftY - T - apronNet.h / 2 - 0.5, backrestFrontFaceZ + apronZDist * cosS],
        uAxis: [1, 0, 0],
        vAxis: [0, 1, 0]
      }
    },
    {
      id: 'side_left',
      name: 'Left Side & Armrest Panel',
      role: `${fixedDepth} × ${fixedArmH} mm`,
      color: SWISS_PALETTE[4],
      points2D: sideLeftPts,
      sharedWith: 'Upper-right 610×610 mm block with rounded armrest corners; stands flush against post-kerf left edge.',
      assembled: {
        pivot2D: [sideLNet.cx, sideLNet.cy],
        pos3D: [-sideWallXNet, sideLNet.h / 2, 0],
        uAxis: [0, 0, -1],
        vAxis: [0, 1, 0]
      }
    },
    {
      id: 'side_right',
      name: 'Right Side & Armrest Panel',
      role: `${fixedDepth} × ${fixedArmH} mm`,
      color: SWISS_PALETTE[5],
      points2D: sideRightPts,
      sharedWith: 'Lower-right 610×610 mm block with rounded armrest corners; stands flush against post-kerf right edge.',
      assembled: {
        pivot2D: [sideRNet.cx, sideRNet.cy],
        pos3D: [sideWallXNet, sideRNet.h / 2, 0],
        uAxis: [0, 0, -1],
        vAxis: [0, 1, 0]
      }
    },
    {
      id: 'mortise_key',
      name: 'Rear Mortise Locking Key (Cutout)',
      role: `${toothW + 4} × ${mortiseHoleH} mm`,
      color: SWISS_PALETTE[3],
      points2D: mortiseHoleRect,
      sharedWith: '100% extracted from the Backrest Mortise Hole; braces underneath the protruding Seat Tenon behind the backrest.',
      assembled: {
        pivot2D: [xMidLeftCol, mortiseYCenter],
        pos3D: [0, fixedSeatH - T - T / 2 - 0.5, backrestCenterZ - T - 2],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, -1]
      }
    }
  ];

  const handles = [
    {
      id: 'h_chair_w',
      x: xSplit,
      y: 0,
      label: 'Drag to change Seat Width (60mm steps — resizes Stock Board)',
      onDrag: (nx) => {
        state.params.chair.seatWidth = snapToStep(nx - (-hx), 60, 540, 1680);
      }
    },
    {
      id: 'h_chair_tooth',
      x: tx1,
      y: mortiseYCenter,
      label: 'Drag to adjust Tenon Tooth & Mortise Hole Width (60mm steps)',
      onDrag: (nx) => {
        const halfT = Math.abs(nx - xMidLeftCol);
        state.params.chair.toothWidth = snapToStep(halfT * 2, 60, 120, 360);
      }
    }
  ];

  const nomW = seatW + T * 2;
  const nomD = fixedDepth;
  const nomH = Math.round(fixedSeatH + 360 * cosR);
  const overallW = Math.round(seatWNet + T * 2);
  const overallD = Math.round(sideLNet.w);
  const overallH = Math.round(fixedSeatH + (360 - dExt) * cosR);

  return {
    pieces,
    handles,
    summaryDims: {
      width: overallW,
      depth: overallD,
      height: overallH,
      nomWidth: nomW,
      nomDepth: nomD,
      nomHeight: nomH,
      primaryHeight: fixedSeatH,
      ergonomicNote: seatW <= 720 ? 'MORTISE HOLE JOINT' : 'SOFA · MORTISE JOINT'
    }
  };
}

// ============================================================================
// 02 / TAPERED PLANK CHAIR (FIXED 199.6×20CM PROPORTIONS + BATCH MULTIPLIER)
// ============================================================================
function generatePlankChairGeometry() {
  const T = state.thickness;
  const nChairs = clamp(Math.round(state.params.plankChair.chairCount), 1, 6);

  const seatW = 420;        // 42 cm
  const legH = 420;         // 42 cm
  const backPostH = 316;    // 31.6 cm
  const plankW = 200;       // 20 cm

  const upperL = legH * 2 + backPostH; // 1156 mm
  const lowerL = seatW * 2;            // 840 mm
  const L = upperL + lowerL;           // 1996 mm
  const W = plankW * nChairs;          // N * 200 mm

  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const totalHy = W / 2;
  const halfPlank = plankW / 2;
  const quarterW = halfPlank / 2;
  const tipW = 20;

  const x0 = -hx;
  const x1 = x0 + legH;
  const x2 = x1 + backPostH;
  const x3 = x2 + legH;
  const x4 = x3 + seatW;
  const x5 = hx;

  const xA1 = x0 + seatW;
  const crossRailL = 346;
  const xA2 = xA1 + crossRailL;
  const backRailL = x3 - xA2;

  const { dInt, dExt } = getActiveKerfOffsets();
  const seatWNet = seatW - 2 * dInt;
  const legHNet = legH - dExt - dInt;
  const plankWNet = plankW - 2 * dInt;
  const halfSeatD = plankWNet;
  const railH = quarterW - 2 * dInt;
  const apronCenterY = legHNet - T - railH / 2 - 0.5;
  const legOutX = seatWNet / 2 + T / 2 + 0.5;
  const chairPitchX = 540;

  const pieces = [];

  for (let cIdx = 0; cIdx < nChairs; cIdx++) {
    const yBase = -totalHy + cIdx * plankW;
    const yMid = yBase + halfPlank;
    const yTop = yBase + plankW;
    const yQ = yMid + quarterW;

    const rSeatF = getPostKerfRect(x4, yBase, x5, yTop, hx, totalHy, dInt, dExt);
    const rSeatR = getPostKerfRect(x3, yBase, x4, yTop, hx, totalHy, dInt, dExt);
    const rApronR = getPostKerfRect(x0, yMid, xA1, yQ, hx, totalHy, dInt, dExt);
    const rApronL = getPostKerfRect(x0, yQ, xA1, yTop, hx, totalHy, dInt, dExt);
    const rApronRear = getPostKerfRect(xA1, yMid, xA2, yQ, hx, totalHy, dInt, dExt);
    const rApronFront = getPostKerfRect(xA1, yQ, xA2, yTop, hx, totalHy, dInt, dExt);
    const rBackRail = getPostKerfRect(xA2, yMid, x3, yTop, hx, totalHy, dInt, dExt);
    const dBotEdge = cIdx === 0 ? dExt : dInt;

    const chairOffsetX = (cIdx - (nChairs - 1) / 2) * chairPitchX;
    const tag = nChairs > 1 ? ` [Chair #${cIdx + 1}]` : '';
    const idSfx = `_${cIdx + 1}`;

    pieces.push(
      {
        id: `seat_front${idSfx}`,
        name: `Front Seat Board (42×20)${tag}`,
        role: `${seatW} × ${plankW} mm`,
        color: '#D99B96',
        points2D: rectPoly(x4, yBase, x5, yTop),
        sharedWith: 'End section of the plank; pairs with Rear Seat Board to form the 42×40 cm two-plank seat.',
        assembled: {
          pivot2D: [rSeatF.cx, rSeatF.cy],
          pos3D: [chairOffsetX, legHNet - T / 2, rSeatF.h / 2 + 0.5],
          uAxis: [1, 0, 0],
          vAxis: [0, 0, -1]
        }
      },
      {
        id: `seat_rear${idSfx}`,
        name: `Rear Seat Board (42×20)${tag}`,
        role: `${seatW} × ${plankW} mm`,
        color: '#9AB892',
        points2D: rectPoly(x3, yBase, x4, yTop),
        sharedWith: 'Shares left cut with Backrest Rail/Front Leg and right cut with Front Seat Board.',
        assembled: {
          pivot2D: [rSeatR.cx, rSeatR.cy],
          pos3D: [chairOffsetX, legHNet - T / 2, -rSeatR.h / 2 - 0.5],
          uAxis: [1, 0, 0],
          vAxis: [0, 0, -1]
        }
      },
      {
        id: `leg_fr${idSfx}`,
        name: `Front-Right Tapered Leg${tag}`,
        role: `H ${legH} × 80→20 mm`,
        color: '#B8977E',
        points2D: [
          [x0, yBase],
          [x1, yBase],
          [x1, yBase + tipW],
          [x0, yMid - tipW]
        ],
        sharedWith: 'Shares its diagonal taper cut with the lower half of the Rear-Right Backrest Leg.',
        assembled: {
          pivot2D: [x0 + dExt, yBase + dBotEdge],
          pos3D: [chairOffsetX + legOutX, legHNet, halfSeatD],
          uAxis: [0, -1, 0],
          vAxis: [0, 0, -1]
        }
      },
      {
        id: `leg_rr${idSfx}`,
        name: `Rear-Right Leg & Backrest Post${tag}`,
        role: `H ${legH + backPostH} × W 80 mm`,
        color: '#D8A8AE',
        points2D: [
          [x0, yMid - tipW],
          [x1, yBase + tipW],
          [x2, yMid - tipW],
          [x2, yMid],
          [x0, yMid]
        ],
        sharedWith: 'Full-height 73.6 cm diamond-tapered rear leg & backrest post.',
        assembled: {
          pivot2D: [x0 + dExt, yMid - dInt],
          pos3D: [chairOffsetX + legOutX, 0, -halfSeatD],
          uAxis: [0, 1, 0],
          vAxis: [0, 0, -1]
        }
      },
      {
        id: `leg_rl${idSfx}`,
        name: `Rear-Left Leg & Backrest Post${tag}`,
        role: `H ${legH + backPostH} × W 80 mm`,
        color: '#8CB4AE',
        points2D: [
          [x1, yBase],
          [x3, yBase],
          [x3, yBase + tipW],
          [x2, yMid - tipW],
          [x1, yBase + tipW]
        ],
        sharedWith: 'Complementary twin to Rear-Right Leg; tapers from 8 cm waist at seat to 2 cm at floor & top.',
        assembled: {
          pivot2D: [x3 - dInt, yBase + dBotEdge],
          pos3D: [chairOffsetX - legOutX, 0, -halfSeatD],
          uAxis: [0, -1, 0],
          vAxis: [0, 0, 1]
        }
      },
      {
        id: `leg_fl${idSfx}`,
        name: `Front-Left Tapered Leg${tag}`,
        role: `H ${legH} × 80→20 mm`,
        color: '#DFC97B',
        points2D: [
          [x2, yMid - tipW],
          [x3, yBase + tipW],
          [x3, yMid],
          [x2, yMid]
        ],
        sharedWith: 'Shares its diagonal taper cut with the lower half of the Rear-Left Backrest Leg.',
        assembled: {
          pivot2D: [x3 - dInt, yMid - dInt],
          pos3D: [chairOffsetX - legOutX, legHNet, halfSeatD],
          uAxis: [0, 1, 0],
          vAxis: [0, 0, 1]
        }
      },
      {
        id: `apron_right${idSfx}`,
        name: `Right Under-Seat Apron Rail${tag}`,
        role: `${seatW} × ${quarterW} mm`,
        color: '#E2D084',
        points2D: rectPoly(x0, yMid, xA1, yQ),
        sharedWith: '42 × 5 cm strip; supports the right edge of both Seat Boards.',
        assembled: {
          pivot2D: [rApronR.cx, rApronR.cy],
          pos3D: [chairOffsetX + seatWNet / 2 - T / 2, apronCenterY, 0],
          uAxis: [0, 0, -1],
          vAxis: [0, 1, 0]
        }
      },
      {
        id: `apron_left${idSfx}`,
        name: `Left Under-Seat Apron Rail${tag}`,
        role: `${seatW} × ${quarterW} mm`,
        color: '#89A0AE',
        points2D: rectPoly(x0, yQ, xA1, yTop),
        sharedWith: '42 × 5 cm strip; supports the left edge of both Seat Boards.',
        assembled: {
          pivot2D: [rApronL.cx, rApronL.cy],
          pos3D: [chairOffsetX - seatWNet / 2 + T / 2, apronCenterY, 0],
          uAxis: [0, 0, -1],
          vAxis: [0, 1, 0]
        }
      },
      {
        id: `apron_rear${idSfx}`,
        name: `Rear Under-Seat Stretcher${tag}`,
        role: `${crossRailL} × ${quarterW} mm`,
        color: '#C7BFA8',
        points2D: rectPoly(xA1, yMid, xA2, yQ),
        sharedWith: '34.6 × 5 cm strip; spans horizontally between the Left and Right Side Aprons at the rear.',
        assembled: {
          pivot2D: [rApronRear.cx, rApronRear.cy],
          pos3D: [chairOffsetX, apronCenterY, -halfSeatD + T / 2 + 4],
          uAxis: [1, 0, 0],
          vAxis: [0, 1, 0]
        }
      },
      {
        id: `apron_front${idSfx}`,
        name: `Front Under-Seat Apron Rail${tag}`,
        role: `${crossRailL} × ${quarterW} mm`,
        color: '#D8A8AE',
        points2D: rectPoly(xA1, yQ, xA2, yTop),
        sharedWith: '34.6 × 5 cm strip; spans horizontally between the Front Legs under the front seat edge.',
        assembled: {
          pivot2D: [rApronFront.cx, rApronFront.cy],
          pos3D: [chairOffsetX, apronCenterY, halfSeatD - T / 2 - 4],
          uAxis: [1, 0, 0],
          vAxis: [0, 1, 0]
        }
      },
      {
        id: `backrest_rail${idSfx}`,
        name: `Upper Backrest Cross-Rail${tag}`,
        role: `${backRailL} × ${halfPlank} mm`,
        color: '#718EB4',
        points2D: rectPoly(xA2, yMid, x3, yTop),
        sharedWith: '39 × 10 cm block; spans horizontally between the upper Rear-Left & Rear-Right Backrest Posts.',
        assembled: {
          pivot2D: [rBackRail.cx, rBackRail.cy],
          pos3D: [chairOffsetX, legHNet + backPostH - rBackRail.h / 2 - 6, -halfSeatD + T / 2 + 4],
          uAxis: [1, 0, 0],
          vAxis: [0, 1, 0]
        }
      }
    );
  }

  return {
    pieces,
    handles: [],
    summaryDims: {
      width: Math.round((seatWNet + T * 2) + (nChairs - 1) * chairPitchX),
      depth: Math.round(plankWNet * 2),
      height: Math.round(legHNet + backPostH - dInt),
      nomWidth: (seatW + T * 2) + (nChairs - 1) * chairPitchX,
      nomDepth: plankW * 2,
      nomHeight: legH + backPostH,
      primaryHeight: nChairs,
      ergonomicNote: `${nChairs} CHAIR${nChairs > 1 ? 'S' : ''} · ${pieces.length} PARTS`
    }
  };
}

// ============================================================================
// 04 / OVAL / ELLIPTICAL TABLE (EXACT MATCH TO UPLOADED RENDER: ZERO-WASTE X-ARCH BASE!)
// - Central Elliptical Tabletop inset by a clean foot-pad margin (pad = 75 mm)
// - 4 Curved Spandrel Corner Legs stand RIGHT-SIDE-UP with:
//   * Long straight edge FLAT UNDER THE TABLETOP (Y = hyNet)
//   * Concave elliptical arch curving DOWN from center-top to the outer floor foot (Y = 0)
//   * Crossing in a symmetrical X-base beneath the ellipse!
// ============================================================================
function generateOvalTableGeometry() {
  const T = state.thickness;
  const p = state.params.ovalTable;

  const L = clamp(p.tableLength || 2200, 1600, 3200);
  const W = clamp(p.tableWidth || 1220, 900, 1480);

  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;
  const footPad = 75; // Flat foot-pad width on the floor (and top center neck width under tabletop)
  const rx = hx - footPad;
  const ry = hy - footPad;

  const sampleEllipse = (a0, a1, steps = 22) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      pts.push([rx * Math.cos(a), ry * Math.sin(a)]);
    }
    return pts;
  };

  // X-base diagonal angle & exact ellipse radius along that diagonal:
  const diagAngle = Math.atan2(ry * 0.65, rx * 0.85);
  const cA = Math.cos(diagAngle);
  const sA = Math.sin(diagAngle);
  const rEllipseDiag = 1 / Math.hypot(cA / rx, sA / ry);
  const overhangMargin = 65; // Keeps all 4 legs cleanly INSIDE the oval tabletop!
  const spineGap = T / 2 + 1.0;
  const maxLegLen = Math.max(260, rEllipseDiag - overhangMargin - spineGap);
  // Trim the overlapping inner center portion of each spandrel leg so all 4 legs meet cleanly at the X-joint with 0 overlap:
  const trimX = clamp(hx - maxLegLen, 0, rx * 0.65);
  const aTrim = Math.acos(clamp(trimX / rx, 0, 0.99));
  const yTrim = ry * Math.sin(aTrim);

  // #01 Central Elliptical Tabletop
  const ovalPts = sampleEllipse(0, Math.PI * 2, 72);
  ovalPts.pop();

  // #02..#05 Four Curved X-Arch Legs (Trimmed at x = ±trimX so they sit 100% INSIDE the oval with ZERO center overlap!)
  const legTR = [[rx, 0], [hx, 0], [hx, hy], [trimX, hy], [trimX, yTrim], ...sampleEllipse(aTrim, 0, 22)];
  const legTL = [[-trimX, yTrim], [-trimX, hy], [-hx, hy], [-hx, 0], [-rx, 0], ...sampleEllipse(Math.PI, Math.PI - aTrim, 22)];
  const legBL = [[-rx, 0], [-hx, 0], [-hx, -hy], [-trimX, -hy], [-trimX, -yTrim], ...sampleEllipse(Math.PI + aTrim, Math.PI, 22)];
  const legBR = [[trimX, -yTrim], [trimX, -hy], [hx, -hy], [hx, 0], [rx, 0], ...sampleEllipse(Math.PI * 2, Math.PI * 2 - aTrim, 22)];

  const { dInt, dExt } = getActiveKerfOffsets();
  const hyNet = hy - dExt;
  const legHActual = hyNet;

  const pieces = [
    {
      id: 'oval_top',
      name: 'Elliptical Tabletop',
      role: `${rx * 2} × ${ry * 2} mm`,
      color: SWISS_PALETTE[0],
      points2D: ovalPts,
      sharedWith: 'Shares its elliptical perimeter cut with the 4 curved X-arch legs.',
      assembled: {
        pivot2D: [0, 0],
        pos3D: [0, legHActual + T / 2 + 0.5, 0],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'oval_leg_tr',
      name: 'Curved X-Arch Leg 01 (+X/-Z)',
      role: `L ${Math.round(hx - trimX)} × H ${Math.round(hy)} mm`,
      color: SWISS_PALETTE[1],
      points2D: legTR,
      sharedWith: 'Trimmed to stay 100% inside the oval tabletop with zero center overlap.',
      assembled: {
        pivot2D: [trimX + dInt, dInt],
        pos3D: [spineGap * cA, 0, -spineGap * sA],
        uAxis: [cA, 0, -sA],
        vAxis: [0, 1, 0]
      }
    },
    {
      id: 'oval_leg_tl',
      name: 'Curved X-Arch Leg 02 (-X/-Z)',
      role: `L ${Math.round(hx - trimX)} × H ${Math.round(hy)} mm`,
      color: SWISS_PALETTE[2],
      points2D: legTL,
      sharedWith: 'Trimmed to stay 100% inside the oval tabletop with zero center overlap.',
      assembled: {
        pivot2D: [-trimX - dInt, dInt],
        pos3D: [-spineGap * cA, 0, -spineGap * sA],
        uAxis: [cA, 0, sA],
        vAxis: [0, 1, 0]
      }
    },
    {
      id: 'oval_leg_bl',
      name: 'Curved X-Arch Leg 03 (-X/+Z)',
      role: `L ${Math.round(hx - trimX)} × H ${Math.round(hy)} mm`,
      color: SWISS_PALETTE[3],
      points2D: legBL,
      sharedWith: 'Trimmed to stay 100% inside the oval tabletop with zero center overlap.',
      assembled: {
        pivot2D: [-trimX - dInt, -dInt],
        pos3D: [-spineGap * cA, 0, spineGap * sA],
        uAxis: [cA, 0, -sA],
        vAxis: [0, -1, 0]
      }
    },
    {
      id: 'oval_leg_br',
      name: 'Curved X-Arch Leg 04 (+X/+Z)',
      role: `L ${Math.round(hx - trimX)} × H ${Math.round(hy)} mm`,
      color: SWISS_PALETTE[4],
      points2D: legBR,
      sharedWith: 'Trimmed to stay 100% inside the oval tabletop with zero center overlap.',
      assembled: {
        pivot2D: [trimX + dInt, -dInt],
        pos3D: [spineGap * cA, 0, spineGap * sA],
        uAxis: [cA, 0, sA],
        vAxis: [0, -1, 0]
      }
    }
  ];

  return {
    pieces,
    handles: [],
    summaryDims: {
      width: Math.round(rx * 2 - 2 * dInt),
      depth: Math.round(ry * 2 - 2 * dInt),
      height: Math.round(legHActual + T),
      nomWidth: rx * 2,
      nomDepth: ry * 2,
      nomHeight: Math.round(hy + T),
      primaryHeight: Math.round(legHActual + T),
      ergonomicNote: '5 PARTS · ELLIPTICAL X-ARCH'
    }
  };
}

// ============================================================================
// 05 / COFFEE TABLE (COMPACT ZERO-WASTE LOW TABLE + UNDER-SHELF + 2 LEG PANELS)
// ============================================================================
function generateCoffeeTableGeometry() {
  const T = state.thickness;
  const p = state.params.coffeeTable;

  const topL = p.tableLength;    // 800 .. 1220 mm
  const topW = p.tableWidth;     // 540 .. 840 mm
  const tableH = p.tableHeight;  // 340 .. 460 mm
  const rFillet = p.cornerRadius;

  // Board Layout: Left column = Tabletop (topL × topW); Right column = 2 Vertical Leg Panels + Center Brace!
  // Width W = topW; Length L = topL + 2 * tableH (all 100% Zero-Waste!)
  const L = topL + 2 * tableH;
  const W = topW;
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;
  const xSplit1 = -hx + topL;
  const xSplit2 = xSplit1 + tableH;

  const legSpanW = Math.round(W * 0.72);
  const yLegTop = -hy + legSpanW;

  const { dInt, dExt } = getActiveKerfOffsets();
  const rTop = getPostKerfRect(-hx, -hy, xSplit1, hy, hx, hy, dInt, dExt);
  const rLegL = getPostKerfRect(xSplit1, -hy, xSplit2, yLegTop, hx, hy, dInt, dExt);
  const rLegR = getPostKerfRect(xSplit2, -hy, hx, yLegTop, hx, hy, dInt, dExt);
  const rShelf = getPostKerfRect(xSplit1, yLegTop, hx, hy, hx, hy, dInt, dExt);

  const legXOffset = Math.round(rTop.w * 0.34);

  const pieces = [
    {
      id: 'coffee_top',
      name: 'Coffee Tabletop',
      role: `${topL} × ${topW} mm`,
      color: SWISS_PALETTE[0],
      points2D: roundPolygonCorners(rectPoly(-hx, -hy, xSplit1, hy), rFillet, 5),
      sharedWith: 'Main horizontal tabletop with rounded corners.',
      assembled: {
        pivot2D: [rTop.cx, rTop.cy],
        pos3D: [0, rLegL.w + T / 2 + 0.5, 0],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'coffee_leg_l',
      name: 'Left Leg Panel',
      role: `H ${tableH} × D ${legSpanW} mm`,
      color: SWISS_PALETTE[1],
      points2D: rectPoly(xSplit1, -hy, xSplit2, yLegTop),
      sharedWith: 'Vertical slab leg supporting the left side.',
      assembled: {
        pivot2D: [rLegL.cx, rLegL.cy],
        pos3D: [-legXOffset, rLegL.w / 2, 0],
        uAxis: [0, 1, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'coffee_leg_r',
      name: 'Right Leg Panel',
      role: `H ${tableH} × D ${legSpanW} mm`,
      color: SWISS_PALETTE[2],
      points2D: rectPoly(xSplit2, -hy, hx, yLegTop),
      sharedWith: 'Vertical slab leg supporting the right side.',
      assembled: {
        pivot2D: [rLegR.cx, rLegR.cy],
        pos3D: [legXOffset, rLegR.w / 2, 0],
        uAxis: [0, 1, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'coffee_brace',
      name: 'Lower Magazine Under-Shelf',
      role: `${2 * tableH} × ${W - legSpanW} mm`,
      color: SWISS_PALETTE[3],
      points2D: rectPoly(xSplit1, yLegTop, hx, hy),
      sharedWith: 'Zero-waste strip spanning horizontally between the two legs as a low magazine shelf.',
      assembled: {
        pivot2D: [rShelf.cx, rShelf.cy],
        pos3D: [0, Math.round(rLegL.w * 0.38), 0],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, -1]
      }
    }
  ];

  return {
    pieces,
    handles: [],
    summaryDims: {
      width: Math.round(rTop.w),
      depth: Math.round(rTop.h),
      height: Math.round(rLegL.w + T),
      nomWidth: topL,
      nomDepth: topW,
      nomHeight: tableH + T,
      primaryHeight: Math.round(rLegL.w + T),
      ergonomicNote: '4 PARTS · COFFEE TABLE'
    }
  };
}

// ============================================================================
// 04 / NESTED L-LEG TABLE (7 CONCENTRIC PARTS — EXACT BLUEPRINT media_1792592529894)
// ============================================================================
function generateConcentricTableGeometry() {
  const T = state.thickness;
  const p = state.params.concentricTable;

  const L = p.tableLength;
  const W = p.boardWidth;
  const legH = p.tableHeight;
  const sW = p.legStripWidth;
  const taper = p.taperInset;
  const rFillet = p.cornerRadius;

  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;

  const midFlatX = clamp(hx - legH, 70, hx - 480);
  const actualLegH = hx - midFlatX;
  const endSplitY = clamp(Math.round(hy * 0.20), 65, 120);

  const ax1 = hx - sW;
  const ay1 = hy - sW;
  const ay0 = clamp(ay1 - taper, 120, ay1);

  const tx1 = ax1 - sW;
  const ty1 = ay1 - sW;
  const tx0 = midFlatX + 30;
  const ty0 = clamp(ty1 - taper, 90, ty1);

  const topInnerChain = roundOpenPolyline(
    [
      [-tx1, 0],
      [-tx1, ty0],
      [-tx0, ty1],
      [tx0, ty1],
      [tx1, ty0],
      [tx1, 0]
    ],
    rFillet,
    6
  );

  const botInnerChain = roundOpenPolyline(
    [
      [tx1, 0],
      [tx1, -ty0],
      [tx0, -ty1],
      [-tx0, -ty1],
      [-tx1, -ty0],
      [-tx1, 0]
    ],
    rFillet,
    6
  );

  const topOuterRight = roundOpenPolyline(
    [
      [midFlatX, ay1],
      [ax1, ay0],
      [ax1, endSplitY]
    ],
    rFillet,
    6
  );
  const topOuterLeft = roundOpenPolyline(
    [
      [-ax1, endSplitY],
      [-ax1, ay0],
      [-midFlatX, ay1]
    ],
    rFillet,
    6
  );

  const botOuterRight = roundOpenPolyline(
    [
      [ax1, -endSplitY],
      [ax1, -ay0],
      [midFlatX, -ay1]
    ],
    rFillet,
    6
  );
  const botOuterLeft = roundOpenPolyline(
    [
      [-midFlatX, -ay1],
      [-ax1, -ay0],
      [-ax1, -endSplitY]
    ],
    rFillet,
    6
  );

  const tabletopPts = [
    ...botInnerChain.slice(0, -1),
    ...topInnerChain.slice(0, -1)
  ];

  const apronBackPts = [
    ...topInnerChain,
    [ax1, 0],
    ...topOuterRight.slice().reverse(),
    [midFlatX, hy],
    [-midFlatX, hy],
    ...topOuterLeft.slice().reverse(),
    [-ax1, 0]
  ];

  const apronFrontPts = [
    ...botInnerChain,
    [-ax1, 0],
    ...botOuterLeft.slice().reverse(),
    [-midFlatX, -hy],
    [midFlatX, -hy],
    ...botOuterRight.slice().reverse(),
    [ax1, 0]
  ];

  const legTRPts = [
    ...topOuterRight,
    [hx, endSplitY],
    [hx, hy],
    [midFlatX, hy]
  ];

  const legTLPts = [
    [-midFlatX, hy],
    [-hx, hy],
    [-hx, endSplitY],
    ...topOuterLeft
  ];

  const legBLPts = [
    ...botOuterLeft,
    [-hx, -endSplitY],
    [-hx, -hy],
    [-midFlatX, -hy]
  ];

  const legBRPts = [
    [midFlatX, -hy],
    [hx, -hy],
    [hx, -endSplitY],
    ...botOuterRight
  ];

  const { dInt, dExt } = getActiveKerfOffsets();
  const hxNet = hx - dExt;
  const hyNet = hy - dExt;
  const actualLegHNet = actualLegH - dExt - dInt;
  const endX = tx1 - dInt - 20;
  const cornerZ = ty0 - dInt + 16;
  const apronZ = ty0 - dInt - 14;
  const splayRad = (5 * Math.PI) / 180;
  const sinSp = Math.sin(splayRad);
  const cosSp = Math.cos(splayRad);

  const pieces = [
    {
      id: 'tabletop',
      name: 'Rounded Boat Tabletop',
      role: `${tx1 * 2} × ${ty1 * 2} mm (R${rFillet})`,
      color: SWISS_PALETTE[0],
      points2D: tabletopPts,
      sharedWith: 'Central piece of the board; shares its entire rounded boat perimeter with the 2 Arch Aprons.',
      assembled: {
        pivot2D: [0, 0],
        pos3D: [0, actualLegHNet + T / 2 + 0.5, 0],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'apron_back',
      name: 'Rear Arch-Bridge Apron Frame',
      role: `${ax1 * 2} × ${hy} mm`,
      color: SWISS_PALETTE[1],
      points2D: apronBackPts,
      sharedWith: 'Nested between Tabletop upper edge and Rear L-Legs; its central bridge touches the top board edge.',
      assembled: {
        pivot2D: [0, hyNet],
        pos3D: [0, actualLegHNet, -apronZ],
        uAxis: [1, 0, 0],
        vAxis: [0, 1, 0]
      }
    },
    {
      id: 'apron_front',
      name: 'Front Arch-Bridge Apron Frame',
      role: `${ax1 * 2} × ${hy} mm`,
      color: SWISS_PALETTE[2],
      points2D: apronFrontPts,
      sharedWith: 'Nested between Tabletop lower edge and Front L-Legs; its central bridge touches the bottom board edge.',
      assembled: {
        pivot2D: [0, -hyNet],
        pos3D: [0, actualLegHNet, apronZ],
        uAxis: [1, 0, 0],
        vAxis: [0, -1, 0]
      }
    },
    {
      id: 'leg_tr',
      name: 'Corner Tapered L-Leg 01 (Back-Right)',
      role: `H ${actualLegH} × W ${hy - endSplitY} mm`,
      color: SWISS_PALETTE[3],
      points2D: legTRPts,
      sharedWith: 'Top-Right corner L-leg; its bracket arm meets Leg 04 at Z=0 and its tapered leg splays to the floor.',
      assembled: {
        pivot2D: [hxNet, hyNet],
        pos3D: [endX, actualLegHNet, -cornerZ],
        uAxis: [-sinSp, cosSp, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'leg_tl',
      name: 'Corner Tapered L-Leg 02 (Back-Left)',
      role: `H ${actualLegH} × W ${hy - endSplitY} mm`,
      color: SWISS_PALETTE[4],
      points2D: legTLPts,
      sharedWith: 'Top-Left corner L-leg; its bracket arm meets Leg 03 at Z=0 and its tapered leg splays to the floor.',
      assembled: {
        pivot2D: [-hxNet, hyNet],
        pos3D: [-endX, actualLegHNet, -cornerZ],
        uAxis: [-sinSp, -cosSp, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'leg_bl',
      name: 'Corner Tapered L-Leg 03 (Front-Left)',
      role: `H ${actualLegH} × W ${hy - endSplitY} mm`,
      color: SWISS_PALETTE[5],
      points2D: legBLPts,
      sharedWith: 'Bottom-Left corner L-leg; its bracket arm meets Leg 02 at Z=0 and its tapered leg splays to the floor.',
      assembled: {
        pivot2D: [-hxNet, -hyNet],
        pos3D: [-endX, actualLegHNet, cornerZ],
        uAxis: [-sinSp, -cosSp, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'leg_br',
      name: 'Corner Tapered L-Leg 04 (Front-Right)',
      role: `H ${actualLegH} × W ${hy - endSplitY} mm`,
      color: SWISS_PALETTE[6],
      points2D: legBRPts,
      sharedWith: 'Bottom-Right corner L-leg; its bracket arm meets Leg 01 at Z=0 and its tapered leg splays to the floor.',
      assembled: {
        pivot2D: [hxNet, -hyNet],
        pos3D: [endX, actualLegHNet, cornerZ],
        uAxis: [-sinSp, cosSp, 0],
        vAxis: [0, 0, -1]
      }
    }
  ];

  const handles = [
    {
      id: 'h_conc_strip',
      x: 0,
      y: ty1,
      label: 'Drag to adjust L-Leg & Apron Strip Width (10mm steps)',
      onDrag: (_, ny) => {
        const newStrip = Math.round((hy - Math.abs(ny)) / 2);
        state.params.concentricTable.legStripWidth = snapToStep(newStrip, 10, 70, 110);
      }
    },
    {
      id: 'h_conc_taper',
      x: tx1,
      y: ty0,
      label: 'Drag to adjust Boat Tabletop & Arch Taper (15mm steps)',
      onDrag: (_, ny) => {
        const rawTaper = ty1 - Math.abs(ny);
        state.params.concentricTable.taperInset = snapToStep(rawTaper, 15, 30, 105);
      }
    }
  ];

  return {
    pieces,
    handles,
    summaryDims: {
      width: Math.round((tx1 - dInt) * 2),
      depth: Math.round((ty1 - dInt) * 2),
      height: Math.round(actualLegHNet + T),
      nomWidth: tx1 * 2,
      nomDepth: ty1 * 2,
      nomHeight: actualLegH + T,
      primaryHeight: Math.round(actualLegHNet + T),
      ergonomicNote: `7 PARTS · R${rFillet}MM FILLETS`
    }
  };
}

// ============================================================================
// 06 / XL TRAPEZOID TABLE (EXACT 2×2 QUADRANT DESIGN · UP TO 4.2M × 2.4M!)
// - Matches uploaded reference plan: symmetrical trapezoid split into 2×2 quadrants
//   (central longitudinal seam Z=0 + central transverse seam X=0)
// - Each quadrant fits within 1 standard board (<= 2100 × 1200 mm) -> Max 4.2m × 2.4m!
// - Angled trapezoid offcuts become longitudinal anti-sag beams + 3 trestle legs!
// ============================================================================
function generateTrapezoidTableGeometry() {
  const T = state.thickness;
  const p = state.params.trapezoidTable;

  const totalL = clamp(p.tableLength || 4000, 2400, 4200);          // Up to 4.2m (2 × 2100 mm boards!)
  const wWide = clamp(p.wideEndWidth || 1800, 1200, 2400);          // Up to 2.4m (2 × 1200 mm boards!)
  const wNarrow = clamp(p.narrowEndWidth || 1100, 800, wWide - 100);
  const tableH = clamp(p.tableHeight || 740, 700, 780);

  const halfL = Math.round(totalL / 2);       // Length of each quadrant board (<= 2100 mm)
  const halfWide = Math.round(wWide / 2);     // Max width of each quadrant board (<= 1200 mm)
  const halfMid = Math.round((wWide + wNarrow) / 4);
  const halfNarrow = Math.round(wNarrow / 2);

  // 2D Multi-Board Layout (Total L = totalL? No, stack 2 pairs of quadrants + Leg Board so L <= 2100mm per board!):
  // - Board 1 & 2 (Top Left & Bottom Left Quadrants): each halfL × halfWide
  // - Board 3 & 4 (Top Right & Bottom Right Quadrants): each halfL × halfWide
  // - We nest Left-Top + Right-Bottom on Strip 1, Left-Bot + Right-Top on Strip 2, plus Leg Board at bottom!
  // Layout width = 2 * halfWide + tableH (2 stacked tabletop rows + 1 leg row), length = totalL (2 columns: Left & Right)!
  const L = totalL;
  const W = wWide + tableH;
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;
  const yLegTop = -hy + tableH;      // Seam between Leg Board and Tabletop Quadrants
  const yCenterSeam = yLegTop + halfWide; // Central longitudinal seam between Back (-Z) & Front (+Z) halves!

  const { dInt, dExt } = getActiveKerfOffsets();
  const legHNet = tableH - dExt - dInt;

  const pieces = [];

  // 1. FOUR 2×2 TRAPEZOID TABLETOP QUADRANTS (exact match to uploaded 2×2 trapezoid plan!)
  // Q1: Front-Left (Wide -> Mid, y in [yCenterSeam .. yCenterSeam + halfWide])
  const q1Poly = [
    [-hx, yCenterSeam],
    [0, yCenterSeam],
    [0, yCenterSeam + halfMid],
    [-hx, yCenterSeam + halfWide]
  ];
  // Q2: Back-Left (Wide -> Mid, y in [yLegTop .. yCenterSeam])
  const q2Poly = [
    [-hx, yCenterSeam - halfWide],
    [0, yCenterSeam - halfMid],
    [0, yCenterSeam],
    [-hx, yCenterSeam]
  ];
  // Q3: Front-Right (Mid -> Narrow, y in [yCenterSeam .. yCenterSeam + halfMid])
  const q3Poly = [
    [0, yCenterSeam],
    [hx, yCenterSeam],
    [hx, yCenterSeam + halfNarrow],
    [0, yCenterSeam + halfMid]
  ];
  // Q4: Back-Right (Mid -> Narrow, y in [yCenterSeam - halfMid .. yCenterSeam])
  const q4Poly = [
    [0, yCenterSeam - halfMid],
    [hx, yCenterSeam - halfNarrow],
    [hx, yCenterSeam],
    [0, yCenterSeam]
  ];

  const topY3D = legHNet + T / 2 + 0.5;
  pieces.push(
    {
      id: 'trap_q1_fl',
      name: 'Trapezoid Quadrant 01 (Wide Front-Left)',
      role: `${halfL} × ${halfWide}/${halfMid} mm`,
      color: SWISS_PALETTE[0],
      points2D: q1Poly,
      sharedWith: 'Board 01: shares longitudinal center seam with Q2 and transverse seam with Q3.',
      assembled: { pivot2D: [0, yCenterSeam], pos3D: [0, topY3D, 0], uAxis: [1, 0, 0], vAxis: [0, 0, -1] }
    },
    {
      id: 'trap_q2_bl',
      name: 'Trapezoid Quadrant 02 (Wide Back-Left)',
      role: `${halfL} × ${halfWide}/${halfMid} mm`,
      color: SWISS_PALETTE[1],
      points2D: q2Poly,
      sharedWith: 'Board 02: shares longitudinal center seam with Q1 and transverse seam with Q4.',
      assembled: { pivot2D: [0, yCenterSeam], pos3D: [0, topY3D, 0], uAxis: [1, 0, 0], vAxis: [0, 0, -1] }
    },
    {
      id: 'trap_q3_fr',
      name: 'Trapezoid Quadrant 03 (Narrow Front-Right)',
      role: `${halfL} × ${halfMid}/${halfNarrow} mm`,
      color: SWISS_PALETTE[2],
      points2D: q3Poly,
      sharedWith: 'Board 03: shares longitudinal center seam with Q4 and transverse seam with Q1.',
      assembled: { pivot2D: [0, yCenterSeam], pos3D: [0, topY3D, 0], uAxis: [1, 0, 0], vAxis: [0, 0, -1] }
    },
    {
      id: 'trap_q4_br',
      name: 'Trapezoid Quadrant 04 (Narrow Back-Right)',
      role: `${halfL} × ${halfMid}/${halfNarrow} mm`,
      color: SWISS_PALETTE[3],
      points2D: q4Poly,
      sharedWith: 'Board 04: shares longitudinal center seam with Q3 and transverse seam with Q2.',
      assembled: { pivot2D: [0, yCenterSeam], pos3D: [0, topY3D, 0], uAxis: [1, 0, 0], vAxis: [0, 0, -1] }
    }
  );

  // 2. ZERO-WASTE ANGLED OFFCUTS -> Structural Under-Table Longitudinal Apron Beams!
  const beamZ = Math.round(halfNarrow * 0.55);
  const offTopL = [[-hx, hy], [0, yCenterSeam + halfMid], [0, hy]];
  const offBotL = [[-hx, yLegTop], [0, yLegTop], [0, yCenterSeam - halfMid]];
  const offTopR = [[0, yCenterSeam + halfMid], [hx, yCenterSeam + halfNarrow], [hx, hy], [0, hy]];
  const offBotR = [[0, yLegTop], [hx, yLegTop], [hx, yCenterSeam - halfNarrow], [0, yCenterSeam - halfMid]];

  pieces.push(
    {
      id: 'trap_beam_fl',
      name: 'Under-Table Beam 01 (Offcut Q1)',
      role: `L ${halfL} mm`,
      color: SWISS_PALETTE[4],
      points2D: offTopL,
      sharedWith: 'Zero-waste triangular offcut from Quadrant 01; mounted vertically as under-table beam.',
      assembled: { pivot2D: [0, hy - dExt], pos3D: [0, legHNet, -beamZ], uAxis: [1, 0, 0], vAxis: [0, 1, 0] }
    },
    {
      id: 'trap_beam_bl',
      name: 'Under-Table Beam 02 (Offcut Q2)',
      role: `L ${halfL} mm`,
      color: SWISS_PALETTE[5],
      points2D: offBotL,
      sharedWith: 'Zero-waste triangular offcut from Quadrant 02; mounted vertically as under-table beam.',
      assembled: { pivot2D: [0, yLegTop + dInt], pos3D: [0, legHNet, beamZ], uAxis: [1, 0, 0], vAxis: [0, -1, 0] }
    },
    {
      id: 'trap_beam_fr',
      name: 'Under-Table Beam 03 (Offcut Q3)',
      role: `L ${halfL} mm`,
      color: SWISS_PALETTE[6],
      points2D: offTopR,
      sharedWith: 'Zero-waste trapezoidal offcut from Quadrant 03; mounted vertically as under-table beam.',
      assembled: { pivot2D: [0, hy - dExt], pos3D: [0, legHNet, -beamZ], uAxis: [1, 0, 0], vAxis: [0, 1, 0] }
    },
    {
      id: 'trap_beam_br',
      name: 'Under-Table Beam 04 (Offcut Q4)',
      role: `L ${halfL} mm`,
      color: SWISS_PALETTE[7],
      points2D: offBotR,
      sharedWith: 'Zero-waste trapezoidal offcut from Quadrant 04; mounted vertically as under-table beam.',
      assembled: { pivot2D: [0, yLegTop + dInt], pos3D: [0, legHNet, beamZ], uAxis: [1, 0, 0], vAxis: [0, -1, 0] }
    }
  );

  // 3. LEG BOARD (Bottom Strip: y in [-hy .. yLegTop]): 3 Trestle Leg Panels scaled to Wide, Mid & Narrow spans!
  const legSpans = [Math.round(wWide * 0.72), Math.round((wWide + wNarrow) * 0.36), Math.round(wNarrow * 0.72)];
  const sumLegSpans = legSpans[0] + legSpans[1] + legSpans[2];
  const legXs = [-totalL * 0.38, 0, totalL * 0.38];
  let curX = -hx;

  for (let i = 0; i < 3; i++) {
    const segW = i < 2 ? Math.round((legSpans[i] / sumLegSpans) * L) : Math.round(hx - curX);
    const lx0 = curX;
    const lx1 = i < 2 ? curX + segW : hx;
    const rLeg = getPostKerfRect(lx0, -hy, lx1, yLegTop, hx, hy, dInt, dExt);
    pieces.push({
      id: `trap_leg_${i + 1}`,
      name: `Trestle Leg Panel 0${i + 1}`,
      role: `W ${Math.round(lx1 - lx0)} × H ${tableH} mm`,
      color: SWISS_PALETTE[(i + 8) % SWISS_PALETTE.length],
      points2D: rectPoly(lx0, -hy, lx1, yLegTop),
      sharedWith: 'Full-height vertical trestle leg supporting the 2×2 trapezoid tabletop.',
      assembled: {
        pivot2D: [rLeg.cx, rLeg.cy],
        pos3D: [legXs[i], rLeg.h / 2, 0],
        uAxis: [0, 0, -1],
        vAxis: [0, 1, 0]
      }
    });
    curX = lx1;
  }

  return {
    pieces,
    handles: [],
    summaryDims: {
      width: Math.round(totalL - 2 * dExt),
      depth: Math.round(wWide - 2 * dExt),
      height: Math.round(legHNet + T),
      nomWidth: totalL,
      nomDepth: wWide,
      nomHeight: tableH + T,
      primaryHeight: totalL,
      ergonomicNote: `2×2 QUADRANTS · MAX 4.2×2.4M`
    }
  };
}

// ============================================================================
// 06 / ZIG-ZAG CHEVRON BOOKSHELF (SOLID FINS + SEGMENTED HORIZONTAL BAYS · 122×244)
// - Solid Vertical Chevron Fins (#01..#04 or #01..#06) with ZERO holes!
// - Horizontal shelf strips in the Right Column are cut by simple straight
//   crosscuts into `nBays = nFins - 1` rectangular bay segments ("trozos")!
// - In 3D, each horizontal bay segment sits cleanly between two adjacent
//   vertical chevron fins with 0.0 mm collision!
// - Standardized on a 2440 × 1220 mm (122 × 244 cm) Stock Sheet!
// ============================================================================
function generateShelfGeometry() {
  const T = state.thickness;
  const p = state.params.shelf;

  const nShelves = p.shelfCount;       // 4, 5, or 6 shelves
  const spacing = p.tierSpacing;       // 240, 300, 360 mm (multiple of 30/60mm!)
  const nPairs = p.uprightPairs;       // 2 pairs (4 fins, 3 bays) or 3 pairs (6 fins, 5 bays)
  const shelfW = p.shelfWidth;         // Total horizontal bay material width (default 1100mm -> L = 2440mm!)
  const shelfD = p.shelfDepth;         // Average fin depth (default 305mm -> W = 1220mm!)
  const zigAmp = clamp(p.zigZagAmp, 0, shelfD * 0.25); // 0 mm = Straight Line, >0 mm = Chevron Teeth/Curves!
  const rFillet = p.cornerRadius;

  const endMargin = 70;                // 4 * 300 + 2 * 70 = 1340mm; 1340 + 1100 = 2440mm Standard Sheet!
  const totalHeight = (nShelves - 1) * spacing + endMargin * 2;
  const nFins = nPairs * 2;
  const nBays = nFins - 1;             // 3 bays for 4 fins, 5 bays for 6 fins!

  const W = nFins * shelfD;            // Default: 4 * 305 = 1220 mm (122 cm Standard Sheet Width!)
  const L = totalHeight + shelfW;      // Default: 1340 + 1100 = 2440 mm (244 cm Standard Sheet Length!)
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;
  const xSplit = -hx + totalHeight;

  const buildChevronCut = (yMid) => {
    if (zigAmp < 1) {
      return [
        [-hx, yMid],
        [xSplit, yMid]
      ];
    }
    const rawPts = [];
    rawPts.push([-hx, yMid - zigAmp * 0.55]);
    for (let i = 0; i < nShelves; i++) {
      const tierLocalX = endMargin + i * spacing;
      const x = -hx + tierLocalX;
      const sign = i % 2 === 0 ? 1 : -1;
      rawPts.push([x, yMid + sign * zigAmp]);
    }
    const lastSign = (nShelves - 1) % 2 === 0 ? -1 : 1;
    rawPts.push([xSplit, yMid + lastSign * zigAmp * 0.55]);
    return roundOpenPolyline(rawPts, rFillet, 6);
  };

  const pieces = [];
  const bayW = shelfW / nBays;
  const bayD = W / nShelves;

  // Post-kerf exact mating dimensions for Chevron Fins & Horizontal Bay Segments:
  const { dInt, dExt } = getActiveKerfOffsets();
  const totalHeightNet = totalHeight - dExt - dInt;
  const xFinMidNet = (-hx + dExt + xSplit - dInt) / 2;

  // Compute exact post-kerf widths of each horizontal bay column so vertical fins hug them at 0.5mm clearance:
  const bayColRects = [];
  for (let b = 0; b < nBays; b++) {
    const bx0 = xSplit + b * bayW;
    const bx1 = bx0 + bayW;
    bayColRects.push(getPostKerfRect(bx0, -hy, bx1, hy, hx, hy, dInt, dExt));
  }

  const finXPositions = [0];
  for (let b = 0; b < nBays; b++) {
    finXPositions.push(finXPositions[b] + bayColRects[b].w + T + 1.0);
  }
  const totalBookcaseSpanX = finXPositions[nFins - 1];
  for (let f = 0; f < nFins; f++) {
    finXPositions[f] -= totalBookcaseSpanX / 2;
  }

  // 1. Generate `nFins = 2 * nPairs` 100% SOLID Vertical Chevron Uprights (NO holes!)
  for (let pIdx = 0; pIdx < nPairs; pIdx++) {
    const pairY0 = -hy + pIdx * (2 * shelfD);
    const pairY1 = pairY0 + 2 * shelfD;
    const pairYMid = (pairY0 + pairY1) / 2;

    const chevronForward = buildChevronCut(pairYMid);
    const chevronBackward = [...chevronForward].reverse();

    const finIdxA = pIdx * 2;
    const finXA = finXPositions[finIdxA];
    const backEdgeAY = pairY0 + (pIdx === 0 ? dExt : dInt);

    pieces.push({
      id: `fin_${finIdxA + 1}`,
      name: `Solid Chevron Fin 0${finIdxA + 1} (Phase A)`,
      role: `H ${totalHeight} × D ${shelfD} mm`,
      color: SWISS_PALETTE[finIdxA % SWISS_PALETTE.length],
      points2D: [[-hx, pairY0], [xSplit, pairY0], ...chevronBackward],
      sharedWith: `100% solid vertical fin (no holes); shares its Zig-Zag Chevron cut with Fin 0${finIdxA + 2}.`,
      assembled: {
        pivot2D: [xFinMidNet, backEdgeAY],
        pos3D: [finXA, totalHeightNet / 2, -shelfD / 2],
        uAxis: [0, 1, 0],
        vAxis: [0, 0, 1]
      }
    });

    const finIdxB = pIdx * 2 + 1;
    const finXB = finXPositions[finIdxB];
    const backEdgeBY = pairY1 - (pIdx === nPairs - 1 ? dExt : dInt);

    pieces.push({
      id: `fin_${finIdxB + 1}`,
      name: `Solid Chevron Fin 0${finIdxB + 1} (Phase B)`,
      role: `H ${totalHeight} × D ${shelfD} mm`,
      color: SWISS_PALETTE[finIdxB % SWISS_PALETTE.length],
      points2D: [...chevronForward, [xSplit, pairY1], [-hx, pairY1]],
      sharedWith: `Complementary opposite-phase solid Chevron Fin; flanks Bay 0${finIdxB}.`,
      assembled: {
        pivot2D: [xFinMidNet, backEdgeBY],
        pos3D: [finXB, totalHeightNet / 2, -shelfD / 2],
        uAxis: [0, 1, 0],
        vAxis: [0, 0, -1]
      }
    });
  }

  // 2. Generate `nShelves × nBays` Segmented Horizontal Shelf Pieces ("Trozos") from Right Column [xSplit .. hx]
  for (let i = 0; i < nShelves; i++) {
    const sy0 = -hy + i * bayD;
    const sy1 = sy0 + bayD;
    const tierY = endMargin - dExt + i * spacing;

    for (let b = 0; b < nBays; b++) {
      const bx0 = xSplit + b * bayW;
      const bx1 = bx0 + bayW;
      const segRect = getPostKerfRect(bx0, sy0, bx1, sy1, hx, hy, dInt, dExt);

      const bayCenterX = (finXPositions[b] + finXPositions[b + 1]) / 2;
      const shelfCenterZ = -shelfD / 2 + segRect.h / 2 + 0.5;

      pieces.push({
        id: `shelf_${i + 1}_bay_${b + 1}`,
        name: `Shelf Tier 0${i + 1} · Bay Segment 0${b + 1}`,
        role: `${Math.round(bayW)} × ${Math.round(bayD)} mm (Y ${Math.round(tierY)} mm)`,
        color: SWISS_PALETTE[(i + b + 4) % SWISS_PALETTE.length],
        points2D: rectPoly(bx0, sy0, bx1, sy1),
        sharedWith: `Simple straight-cut horizontal segment ("trozo"); fits tightly between Fin 0${b + 1} and Fin 0${b + 2} with zero holes in the verticals!`,
        assembled: {
          pivot2D: [segRect.cx, segRect.cy],
          pos3D: [bayCenterX, tierY, shelfCenterZ],
          uAxis: [1, 0, 0],
          vAxis: [0, 0, -1]
        }
      });
    }
  }

  const handles = [
    {
      id: 'h_chev_amp',
      x: -hx + endMargin + spacing,
      y: -hy + shelfD - zigAmp,
      label: 'Drag to adjust Chevron Zig-Zag Depth (5mm steps)',
      onDrag: (_, ny) => {
        const rawAmp = Math.abs(ny - (-hy + shelfD));
        state.params.shelf.zigZagAmp = snapToStep(rawAmp, 5, 25, 65);
      }
    },
    {
      id: 'h_chev_w',
      x: xSplit,
      y: 0,
      label: 'Drag to change Total Horizontal Bay Width (60mm steps)',
      onDrag: (nx) => {
        const newW = hx - nx;
        state.params.shelf.shelfWidth = snapToStep(newW, 60, 740, 1340);
      }
    }
  ];

  return {
    pieces,
    handles,
    summaryDims: {
      width: Math.round(totalBookcaseSpanX + T),
      depth: Math.round(shelfD - dInt + zigAmp),
      height: Math.round(totalHeightNet),
      nomWidth: Math.round(shelfW + nFins * T),
      nomDepth: Math.round(shelfD + zigAmp),
      nomHeight: totalHeight,
      primaryHeight: spacing,
      ergonomicNote: `${nFins} SOLID FINS · ${nShelves * nBays} BAY SEGMENTS`
    }
  };
}

// ============================================================================
// 07 / INSET-FRAME CREDENZA CABINET (REF. IMAGE media_1792594774309 · 1 OR 2 STD 122×244 BOARDS!)
// - Robust Outer Carcass Frame ("MARCO ROBUSTO"):
//   #01 Top Frame Panel, #02 Bottom Frame Base Panel, #03 Left Wall, #04 Right Wall
// - 2 Hinged Front Doors (#05, #06) RECESSED 25 MM ("ESCONDIDAS 25 MM") inside the front edge
//   of the Robust Outer Frame!
// - 4 Recessed Interior Shelves (#07 Upper Left, #08 Upper Right, #09 Lower Left Deck,
//   #10 Lower Right Deck) recessed behind the 25mm-inset doors (`depth = cabD - shelfRecess`)!
// - 2 Rear Structural Reinforcement Rails (#11 Upper Rear Brace, #12 Lower Rear Brace)
//   cut 100% from the leftover front-recess strips of the interior shelves ("lo que sobra del
//   remetido de las baldas interiores se pone en la parte trasera como refuerzo")!
// - Standardized on 1 or 2 sheets of 122 × 244 cm (2440 × 1220 mm)!
// ============================================================================
function generateCabinetGeometry() {
  const T = state.thickness;
  const p = state.params.cabinet;

  if (Math.round(p.shelfLevels ?? 2) === 1) {
    return generateLowCredenzaGeometry();
  }

  const doorInset = 25;                               // Fixed 25 mm frame reveal in front of the inset doors!
  const shelfRecess = clamp(p.shelfRecess, 60, 100);  // Interior shelf setback (= height of Rear Reinforcement Rails!)
  const doorRad = (p.doorOpenAngle * Math.PI) / 180;
  const cosD = Math.cos(doorRad);
  const sinD = Math.sin(doorRad);

  // Single Board Credenza with Custom Width & Depth (Default 1220 × 330 mm -> Exact 2440 × 1220 mm Standard Sheet!)
  const cabW = clamp(p.cabinetWidth || 1220, 800, 1520);
  const cabD = clamp(p.cabinetDepth || 330, 260, 440);
  const doorH = 460;                                  // Standard door compartment height (460 mm)
  const L = 6 * cabD + doorH;                         // Default: 6 * 330 + 460 = 2440 mm!
  const W = cabW;                                     // Default: 1220 mm!
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;

  const cabH = Math.max(doorH + 220, W - doorH);      // Default: 1220 - 460 = 760 mm
  const shelfD = cabD - shelfRecess;                  // Recessed depth of interior shelves

  // 7 Vertical Columns along L:
  const x0 = -hx;
  const x1 = x0 + cabD;   // Col 1: Top Frame Panel
  const x2 = x1 + cabD;   // Col 2: Bottom Frame Base Panel
  const x3 = x2 + cabD;   // Col 3: Upper Left & Right Recessed Shelves + Upper Rear Reinforcement Rail
  const x4 = x3 + cabD;   // Col 4: Lower Left & Right Recessed Shelves + Lower Rear Reinforcement Rail
  const x5 = x4 + cabD;   // Col 5: Left Full-Height Frame Wall + Central Partition (#13)
  const x6 = x5 + cabD;   // Col 6: Right Full-Height Frame Wall + Left Bay Subdivision for #07 (#14)
  const x7 = hx;          // Col 7 (width = doorH): Left & Right 25mm-Inset Front Doors

  // Post-Kerf Exact Mating Dimensions:
  const { dInt, dExt } = getActiveKerfOffsets();
  const rTop = getPostKerfRect(x0, -hy, x1, hy, hx, hy, dInt, dExt);
  const rBot = getPostKerfRect(x1, -hy, x2, hy, hx, hy, dInt, dExt);
  const rSideL = getPostKerfRect(x4, -hy, x5, -hy + cabH, hx, hy, dInt, dExt);
  const rSideR = getPostKerfRect(x5, -hy, x6, -hy + cabH, hx, hy, dInt, dExt);
  const rDoorL = getPostKerfRect(x6, 0, x7, hy, hx, hy, dInt, dExt);
  const rDoorR = getPostKerfRect(x6, -hy, x7, 0, hx, hy, dInt, dExt);
  const rShelfUL = getPostKerfRect(x2, 0, x2 + shelfD, hy, hx, hy, dInt, dExt);
  const rShelfUR = getPostKerfRect(x2, -hy, x2 + shelfD, 0, hx, hy, dInt, dExt);
  const rShelfLL = getPostKerfRect(x3, 0, x3 + shelfD, hy, hx, hy, dInt, dExt);
  const rShelfLR = getPostKerfRect(x3, -hy, x3 + shelfD, 0, hx, hy, dInt, dExt);
  const rBraceU = getPostKerfRect(x2 + shelfD, -hy, x3, hy, hx, hy, dInt, dExt);
  const rBraceL = getPostKerfRect(x3 + shelfD, -hy, x4, hy, hx, hy, dInt, dExt);
  const rDiv = getPostKerfRect(x4, -hy + cabH, x5, hy, hx, hy, dInt, dExt);
  const rSub07 = getPostKerfRect(x5, -hy + cabH, x6, hy, hx, hy, dInt, dExt);

  const cabWNet = rTop.h;
  const cabDNet = rSideL.w;
    const cabHNet = rSideL.h;
    const doorHNet = rDoorL.w;

    const sideWallX = cabWNet / 2 + T / 2 + 0.5;
    const topPanelY = cabHNet - T / 2;
    const bottomPanelY = T / 2;
    const upperTopY = cabHNet - T;
    const deckY = upperTopY - doorHNet + T / 2;
    const upperMidY = upperTopY - doorHNet / 2;
    const doorCenterZ = cabDNet / 2 - doorInset - T / 2;
    const rearRailZ = -cabDNet / 2 + T / 2;
    const shelfBackZ = -cabDNet / 2 + T + 1;
    const shelfCenterZ = shelfBackZ + rShelfUL.w / 2;
    const bayCenterX = (T / 2 + cabWNet / 2) / 2;

    const pieces = [
      {
        id: 'top_panel',
        name: 'Outer Frame Top Panel',
        role: `${cabW} × ${cabD} mm (Robust Frame)`,
        color: SWISS_PALETTE[0],
        points2D: rectPoly(x0, -hy, x1, hy),
        sharedWith: 'Column 01 of the 122×244 cm sheet; forms the top horizontal member of the robust outer frame.',
        assembled: {
          pivot2D: [rTop.cx, rTop.cy],
          pos3D: [0, topPanelY, 0],
          uAxis: [0, 0, -1],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'bottom_shelf',
        name: 'Outer Frame Bottom Base Panel',
        role: `${cabW} × ${cabD} mm (Robust Frame)`,
        color: SWISS_PALETTE[1],
        points2D: rectPoly(x1, -hy, x2, hy),
        sharedWith: 'Column 02 of the 122×244 cm sheet; forms the bottom plinth base of the robust outer frame.',
        assembled: {
          pivot2D: [rBot.cx, rBot.cy],
          pos3D: [0, bottomPanelY, 0],
          uAxis: [0, 0, -1],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'side_left',
        name: 'Outer Frame Left Full-Height Wall',
        role: `D ${cabD} × H ${cabH} mm (Robust Frame)`,
        color: SWISS_PALETTE[2],
        points2D: rectPoly(x4, -hy, x5, -hy + cabH),
        sharedWith: 'Lower section of Column 05; forms the full-height left vertical member of the robust outer frame.',
        assembled: {
          pivot2D: [rSideL.cx, rSideL.cy],
          pos3D: [-sideWallX, cabHNet / 2, 0],
          uAxis: [0, 0, -1],
          vAxis: [0, 1, 0]
        }
      },
      {
        id: 'side_right',
        name: 'Outer Frame Right Full-Height Wall',
        role: `D ${cabD} × H ${cabH} mm (Robust Frame)`,
        color: SWISS_PALETTE[3],
        points2D: rectPoly(x5, -hy, x6, -hy + cabH),
        sharedWith: 'Lower section of Column 06; forms the full-height right vertical member of the robust outer frame.',
        assembled: {
          pivot2D: [rSideR.cx, rSideR.cy],
          pos3D: [sideWallX, cabHNet / 2, 0],
          uAxis: [0, 0, -1],
          vAxis: [0, 1, 0]
        }
      },
      {
        id: 'door_left',
        name: 'Left 25mm-Inset Cabinet Door',
        role: `${cabW / 2} × ${doorH} mm (25mm Recessed)`,
        color: SWISS_PALETTE[4],
        points2D: rectPoly(x6, 0, x7, hy),
        sharedWith: 'Upper half of Column 07; sits inside the outer frame recessed by 25 mm from the front edge.',
        assembled: {
          pivot2D: [rDoorL.cx, rDoorL.y1],
          pos3D: [-cabWNet / 2, upperMidY, doorCenterZ],
          uAxis: [0, 1, 0],
          vAxis: [-cosD, 0, -sinD]
        }
      },
      {
        id: 'door_right',
        name: 'Right 25mm-Inset Cabinet Door',
        role: `${cabW / 2} × ${doorH} mm (25mm Recessed)`,
        color: SWISS_PALETTE[5],
        points2D: rectPoly(x6, -hy, x7, 0),
        sharedWith: 'Lower half of Column 07; sits inside the outer frame recessed by 25 mm from the front edge.',
        assembled: {
          pivot2D: [rDoorR.cx, rDoorR.y0],
          pos3D: [cabWNet / 2, upperMidY, doorCenterZ],
          uAxis: [0, 1, 0],
          vAxis: [-cosD, 0, sinD]
        }
      },
      {
        id: 'shelf_upper_left',
        name: 'Upper Left Recessed Interior Shelf',
        role: `${cabW / 2} × ${shelfD} mm (Recessed ${shelfRecess}mm)`,
        color: SWISS_PALETTE[6],
        points2D: rectPoly(x2, 0, x2 + shelfD, hy),
        sharedWith: 'Cut from Column 03; recessed behind the 25mm-inset Left Door. Its cutoff strip becomes the Upper Rear Reinforcement!',
        assembled: {
          pivot2D: [rShelfUL.cx, rShelfUL.cy],
          pos3D: [-bayCenterX, upperMidY, shelfCenterZ],
          uAxis: [0, 0, 1],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'shelf_upper_right',
        name: 'Upper Right Recessed Interior Shelf',
        role: `${cabW / 2} × ${shelfD} mm (Recessed ${shelfRecess}mm)`,
        color: SWISS_PALETTE[7],
        points2D: rectPoly(x2, -hy, x2 + shelfD, 0),
        sharedWith: 'Cut from Column 03; recessed behind the 25mm-inset Right Door. Its cutoff strip becomes the Upper Rear Reinforcement!',
        assembled: {
          pivot2D: [rShelfUR.cx, rShelfUR.cy],
          pos3D: [bayCenterX, upperMidY, shelfCenterZ],
          uAxis: [0, 0, 1],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'shelf_lower_left',
        name: 'Lower Left Recessed Compartment Deck',
        role: `${cabW / 2} × ${shelfD} mm (Recessed ${shelfRecess}mm)`,
        color: SWISS_PALETTE[8],
        points2D: rectPoly(x3, 0, x3 + shelfD, hy),
        sharedWith: 'Cut from Column 04; forms the lower recessed floor of the left bay above the open plinth.',
        assembled: {
          pivot2D: [rShelfLL.cx, rShelfLL.cy],
          pos3D: [-bayCenterX, deckY, shelfCenterZ],
          uAxis: [0, 0, 1],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'shelf_lower_right',
        name: 'Lower Right Recessed Compartment Deck',
        role: `${cabW / 2} × ${shelfD} mm (Recessed ${shelfRecess}mm)`,
        color: SWISS_PALETTE[9],
        points2D: rectPoly(x3, -hy, x3 + shelfD, 0),
        sharedWith: 'Cut from Column 04; forms the lower recessed floor of the right bay above the open plinth.',
        assembled: {
          pivot2D: [rShelfLR.cx, rShelfLR.cy],
          pos3D: [bayCenterX, deckY, shelfCenterZ],
          uAxis: [0, 0, 1],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'rear_brace_upper',
        name: 'Upper Rear Reinforcement Rail (From Shelf Recess)',
        role: `${cabW} × ${shelfRecess} mm (Rear Structural Brace)`,
        color: SWISS_PALETTE[0],
        points2D: rectPoly(x2 + shelfD, -hy, x3, hy),
        sharedWith: '100% leftover strip from recessing the Upper Interior Shelves (#07–#08); mounted at top-back of frame as anti-racking reinforcement!',
        assembled: {
          pivot2D: [rBraceU.cx, rBraceU.cy],
          pos3D: [0, upperTopY - rBraceU.w / 2 - 0.5, rearRailZ],
          uAxis: [0, 1, 0],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'rear_brace_lower',
        name: 'Lower Rear Reinforcement Rail (Behind #09 & #10)',
        role: `${cabW} × ${shelfRecess} mm (Rear Structural Brace)`,
        color: SWISS_PALETTE[1],
        points2D: rectPoly(x3 + shelfD, -hy, x4, hy),
        sharedWith: '100% leftover strip from recessing Shelves #09–#10; mounted directly behind #09 & #10!',
        assembled: {
          pivot2D: [rBraceL.cx, rBraceL.cy],
          pos3D: [0, deckY + rBraceL.w / 2, rearRailZ],
          uAxis: [0, 1, 0],
          vAxis: [1, 0, 0]
        }
      },
      {
        id: 'center_divider',
        name: 'Central Vertical Partition',
        role: `D ${cabD} × H ${doorH} mm`,
        color: SWISS_PALETTE[2],
        points2D: rectPoly(x4, -hy + cabH, x5, hy),
        sharedWith: 'Upper section of Column 05; stands vertically in the center between Left & Right compartments.',
        assembled: {
          pivot2D: [rDiv.cx, rDiv.cy],
          pos3D: [0, upperMidY, -cabDNet / 2 + T + rDiv.w / 2 - 15],
          uAxis: [0, 0, 1],
          vAxis: [0, 1, 0]
        }
      },
      {
        id: 'left_bay_subdivision',
        name: 'Interior Subdivision for #07 (Left Bay)',
        role: `D ${cabD} × H ${doorH} mm`,
        color: SWISS_PALETTE[4],
        points2D: rectPoly(x5, -hy + cabH, x6, hy),
        sharedWith: 'Upper section of Column 06; subdivides the Left Bay (#07) into two organized compartments.',
        assembled: {
          pivot2D: [rSub07.cx, rSub07.cy],
          pos3D: [-bayCenterX, upperMidY, -cabDNet / 2 + T + rSub07.w / 2 - 15],
          uAxis: [0, 0, 1],
          vAxis: [0, 1, 0]
        }
      }
    ];

    const handles = [
      {
        id: 'h_cab_recess',
        x: x2 + shelfD,
        y: 0,
        label: 'Drag to adjust Interior Shelf Recess & Rear Reinforcement Rail Height (10mm steps)',
        onDrag: (nx) => {
          const newRecess = x3 - nx;
          state.params.cabinet.shelfRecess = snapToStep(newRecess, 10, 60, 100);
        }
      },
      {
        id: 'h_cab_depth',
        x: x1,
        y: 0,
        label: 'Drag to adjust Cabinet Frame Depth on 122×244 Sheet (10mm steps)',
        onDrag: (nx) => {
          const newD = nx - x0;
          state.params.cabinet.cabinetDepth = snapToStep(newD, 10, 310, 350);
        }
      }
    ];

  return {
    pieces,
    handles,
    summaryDims: {
      width: Math.round(cabWNet + T * 2),
      depth: Math.round(cabDNet),
      height: Math.round(cabHNet),
      nomWidth: cabW + T * 2,
      nomDepth: cabD,
      nomHeight: cabH,
      primaryHeight: Math.round(cabHNet),
      ergonomicNote: `1 BOARD · 25MM INSET`
    }
  };
}

// ============================================================================
// 09 / LOW 1-TIER CREDENZA (COMPACT SINGLE-LEVEL SHELF CREDENZA · ZERO WASTE)
// ============================================================================
function generateLowCredenzaGeometry() {
  const T = state.thickness;
  const p = state.params.cabinet;

  const cabW = clamp(p.cabinetWidth || 1220, 800, 1520);
  const cabD = clamp(p.cabinetDepth || 330, 260, 440);
  const cabH = 480;
  const doorInset = 25;
  const shelfRecess = clamp(p.shelfRecess || 80, 60, 100);
  const shelfD = cabD - shelfRecess;
  const doorRad = ((p.doorOpenAngle || 0) * Math.PI) / 180;
  const cosD = Math.cos(doorRad);
  const sinD = Math.sin(doorRad);

  // Single compact board:
  // Col 1 (cabD): Top Panel
  // Col 2 (cabD): Bottom Panel
  // Col 3 (cabD): Single Interior Shelf (Left & Right, depth = shelfD) + Rear Reinforcement Rail (shelfRecess)
  // Col 4 (cabD): Left Side Wall (cabH) + Right Side Wall (cabH) [or stacked across W]
  // Col 5 (cabH): Left & Right 25mm-Inset Doors + Central Vertical Divider!
  const L = 4 * cabD + cabH;
  const W = cabW;
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;

  const x0 = -hx;
  const x1 = x0 + cabD;
  const x2 = x1 + cabD;
  const x3 = x2 + cabD;
  const x4 = x3 + cabD;
  const x5 = hx;

  const sideH = Math.min(cabH, Math.floor(W / 2));
  const { dInt, dExt } = getActiveKerfOffsets();

  const rTop = getPostKerfRect(x0, -hy, x1, hy, hx, hy, dInt, dExt);
  const rBot = getPostKerfRect(x1, -hy, x2, hy, hx, hy, dInt, dExt);
  const rShelfL = getPostKerfRect(x2, 0, x2 + shelfD, hy, hx, hy, dInt, dExt);
  const rShelfR = getPostKerfRect(x2, -hy, x2 + shelfD, 0, hx, hy, dInt, dExt);
  const rBrace = getPostKerfRect(x2 + shelfD, -hy, x3, hy, hx, hy, dInt, dExt);
  const rSideL = getPostKerfRect(x3, 0, x4, sideH, hx, hy, dInt, dExt);
  const rSideR = getPostKerfRect(x3, -sideH, x4, 0, hx, hy, dInt, dExt);
  const rDoorL = getPostKerfRect(x4, 0, x5, hy, hx, hy, dInt, dExt);
  const rDoorR = getPostKerfRect(x4, -hy, x5, 0, hx, hy, dInt, dExt);

  const cabWNet = rTop.h;
  const cabDNet = rSideL.w;
  const cabHNet = rSideL.h;
  const sideWallX = cabWNet / 2 + T / 2 + 0.5;
  const midY = cabHNet / 2;
  const doorCenterZ = cabDNet / 2 - doorInset - T / 2;
  const rearRailZ = -cabDNet / 2 + T / 2;
  const shelfCenterZ = -cabDNet / 2 + T + 1 + rShelfL.w / 2;
  const bayCenterX = cabWNet / 4;

  const pieces = [
    {
      id: 'lc_top',
      name: 'Top Frame Panel',
      role: `${cabW} × ${cabD} mm`,
      color: SWISS_PALETTE[0],
      points2D: rectPoly(x0, -hy, x1, hy),
      sharedWith: 'Top horizontal panel of the 1-tier credenza.',
      assembled: { pivot2D: [rTop.cx, rTop.cy], pos3D: [0, cabHNet - T / 2, 0], uAxis: [0, 0, -1], vAxis: [1, 0, 0] }
    },
    {
      id: 'lc_bot',
      name: 'Bottom Frame Panel',
      role: `${cabW} × ${cabD} mm`,
      color: SWISS_PALETTE[1],
      points2D: rectPoly(x1, -hy, x2, hy),
      sharedWith: 'Bottom horizontal base panel.',
      assembled: { pivot2D: [rBot.cx, rBot.cy], pos3D: [0, T / 2, 0], uAxis: [0, 0, -1], vAxis: [1, 0, 0] }
    },
    {
      id: 'lc_side_l',
      name: 'Left Side Wall',
      role: `D ${cabD} × H ${sideH} mm`,
      color: SWISS_PALETTE[2],
      points2D: rectPoly(x3, 0, x4, sideH),
      sharedWith: 'Left vertical frame wall.',
      assembled: { pivot2D: [rSideL.cx, rSideL.cy], pos3D: [-sideWallX, cabHNet / 2, 0], uAxis: [0, 0, -1], vAxis: [0, 1, 0] }
    },
    {
      id: 'lc_side_r',
      name: 'Right Side Wall',
      role: `D ${cabD} × H ${sideH} mm`,
      color: SWISS_PALETTE[3],
      points2D: rectPoly(x3, -sideH, x4, 0),
      sharedWith: 'Right vertical frame wall.',
      assembled: { pivot2D: [rSideR.cx, rSideR.cy], pos3D: [sideWallX, cabHNet / 2, 0], uAxis: [0, 0, -1], vAxis: [0, 1, 0] }
    },
    {
      id: 'lc_door_l',
      name: 'Left 25mm-Inset Door',
      role: `${cabW / 2} × ${cabH} mm`,
      color: SWISS_PALETTE[4],
      points2D: rectPoly(x4, 0, x5, hy),
      sharedWith: 'Left front door recessed 25 mm inside the frame.',
      assembled: { pivot2D: [rDoorL.cx, rDoorL.y1], pos3D: [-cabWNet / 2, midY, doorCenterZ], uAxis: [0, 1, 0], vAxis: [-cosD, 0, -sinD] }
    },
    {
      id: 'lc_door_r',
      name: 'Right 25mm-Inset Door',
      role: `${cabW / 2} × ${cabH} mm`,
      color: SWISS_PALETTE[5],
      points2D: rectPoly(x4, -hy, x5, 0),
      sharedWith: 'Right front door recessed 25 mm inside the frame.',
      assembled: { pivot2D: [rDoorR.cx, rDoorR.y0], pos3D: [cabWNet / 2, midY, doorCenterZ], uAxis: [0, 1, 0], vAxis: [-cosD, 0, sinD] }
    },
    {
      id: 'lc_shelf_l',
      name: 'Single-Tier Interior Shelf Left',
      role: `${cabW / 2} × ${shelfD} mm`,
      color: SWISS_PALETTE[6],
      points2D: rectPoly(x2, 0, x2 + shelfD, hy),
      sharedWith: 'Single interior shelf level (left half).',
      assembled: { pivot2D: [rShelfL.cx, rShelfL.cy], pos3D: [-bayCenterX, midY, shelfCenterZ], uAxis: [0, 0, 1], vAxis: [1, 0, 0] }
    },
    {
      id: 'lc_shelf_r',
      name: 'Single-Tier Interior Shelf Right',
      role: `${cabW / 2} × ${shelfD} mm`,
      color: SWISS_PALETTE[7],
      points2D: rectPoly(x2, -hy, x2 + shelfD, 0),
      sharedWith: 'Single interior shelf level (right half).',
      assembled: { pivot2D: [rShelfR.cx, rShelfR.cy], pos3D: [bayCenterX, midY, shelfCenterZ], uAxis: [0, 0, 1], vAxis: [1, 0, 0] }
    },
    {
      id: 'lc_brace',
      name: 'Rear Reinforcement Rail',
      role: `${cabW} × ${shelfRecess} mm`,
      color: SWISS_PALETTE[8],
      points2D: rectPoly(x2 + shelfD, -hy, x3, hy),
      sharedWith: 'Leftover recess strip mounted at back of the shelf as anti-racking brace.',
      assembled: { pivot2D: [rBrace.cx, rBrace.cy], pos3D: [0, midY, rearRailZ], uAxis: [0, 1, 0], vAxis: [1, 0, 0] }
    }
  ];

  // Fill any remaining top/bottom strips in Col 4 as Central Divider & Rear Stiffener (100% Zero-Waste)
  if (hy - sideH > 20) {
    const rDivA = getPostKerfRect(x3, sideH, x4, hy, hx, hy, dInt, dExt);
    const rDivB = getPostKerfRect(x3, -hy, x4, -sideH, hx, hy, dInt, dExt);
    pieces.push(
      {
        id: 'lc_div_top',
        name: 'Upper Center Divider',
        role: `D ${cabD} × H ${Math.round(hy - sideH)} mm`,
        color: SWISS_PALETTE[9],
        points2D: rectPoly(x3, sideH, x4, hy),
        sharedWith: 'Zero-waste strip from Column 04; braces center compartment.',
        assembled: { pivot2D: [rDivA.cx, rDivA.cy], pos3D: [0, cabHNet - T - rDivA.h / 2, -cabDNet / 2 + rDivA.w / 2], uAxis: [0, 0, 1], vAxis: [0, 1, 0] }
      },
      {
        id: 'lc_div_bot',
        name: 'Lower Center Divider',
        role: `D ${cabD} × H ${Math.round(hy - sideH)} mm`,
        color: SWISS_PALETTE[0],
        points2D: rectPoly(x3, -hy, x4, -sideH),
        sharedWith: 'Zero-waste strip from Column 04; braces lower center bay.',
        assembled: { pivot2D: [rDivB.cx, rDivB.cy], pos3D: [0, T + rDivB.h / 2, -cabDNet / 2 + rDivB.w / 2], uAxis: [0, 0, 1], vAxis: [0, 1, 0] }
      }
    );
  }

  return {
    pieces,
    handles: [],
    summaryDims: {
      width: Math.round(cabWNet + T * 2),
      depth: Math.round(cabDNet),
      height: Math.round(cabHNet),
      nomWidth: cabW + T * 2,
      nomDepth: cabD,
      nomHeight: sideH,
      primaryHeight: Math.round(cabHNet),
      ergonomicNote: '1-TIER CREDENZA · ZERO WASTE'
    }
  };
}

// ============================================================================
// 10 / TV BENCH 30 CM (EXACT MATCH TO UPLOADED RENDERS · ULTRA-MINIMALIST)
// - Full-length Top & Bottom horizontal boards (L = benchLength, D = benchDepth)
// - Left & Right vertical end panels (H = benchHeight - 2*T, default 300 mm total)
// - 2 Longitudinal Vertical Back Stiffeners tucked at Left-Back & Right-Back ends
// - 0, 1, or 2 optional Center Vertical Dividers (matches both reference photos!)
// ============================================================================
function generateTvBenchGeometry() {
  const T = state.thickness;
  const p = state.params.tvBench;

  const benchL = clamp(p.benchLength || 2000, 1600, 3200);
  const benchD = clamp(p.benchDepth || 340, 280, 420);
  const benchH = clamp(p.benchHeight || 300, 260, 360);
  const nDividers = clamp(Math.round(p.dividers ?? 1), 0, 2);

  const innerH = Math.max(180, benchH - 2 * T); // Exact clear vertical height between Top & Bottom planks!

  // 100% Zero-Waste Single Board Layout:
  // Row 1 (y in [-hy .. -hy + benchD]): Bottom Full-Length Plank (benchL × benchD)
  // Row 2 (y in [-hy + benchD .. -hy + 2*benchD]): Top Full-Length Plank (benchL × benchD)
  // Row 3 (y in [-hy + 2*benchD .. hy], height = innerH):
  //   - Left End Panel (benchD × innerH)
  //   - Right End Panel (benchD × innerH)
  //   - nDividers Center Vertical Dividers (each benchD × innerH)
  //   - Remaining length split into 2 Longitudinal Back Stiffener Panels (Left-Back & Right-Back gussets!)
  const L = benchL;
  const W = 2 * benchD + innerH;
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;
  const y1 = -hy + benchD;
  const y2 = y1 + benchD;
  const y3 = hy;

  const { dInt, dExt } = getActiveKerfOffsets();

  const rBot = getPostKerfRect(-hx, -hy, hx, y1, hx, hy, dInt, dExt);
  const rTop = getPostKerfRect(-hx, y1, hx, y2, hx, hy, dInt, dExt);

  const totalVerticalEndPanels = 2 + nDividers;
  const usedXForEnds = totalVerticalEndPanels * benchD;
  const remXForBackStiffeners = Math.max(240, L - usedXForEnds);
  const backStiffenerW = remXForBackStiffeners / 2;

  const benchLNet = rTop.w;
  const benchDNet = rTop.h;
  const innerHNet = innerH - dInt - dExt;
  const midY = T + innerHNet / 2;
  const topPanelY = T + innerHNet + T / 2;

  const pieces = [
    {
      id: 'tv_bot',
      name: 'Bottom Full-Length Plank',
      role: `${benchL} × ${benchD} mm`,
      color: SWISS_PALETTE[0],
      points2D: rectPoly(-hx, -hy, hx, y1),
      sharedWith: 'Full-length bottom horizontal plank.',
      assembled: {
        pivot2D: [rBot.cx, rBot.cy],
        pos3D: [0, T / 2, 0],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, -1]
      }
    },
    {
      id: 'tv_top',
      name: 'Top Full-Length Plank',
      role: `${benchL} × ${benchD} mm`,
      color: SWISS_PALETTE[1],
      points2D: rectPoly(-hx, y1, hx, y2),
      sharedWith: 'Full-length top horizontal plank.',
      assembled: {
        pivot2D: [rTop.cx, rTop.cy],
        pos3D: [0, topPanelY, 0],
        uAxis: [1, 0, 0],
        vAxis: [0, 0, -1]
      }
    }
  ];

  let curX = -hx;

  // Left End Vertical Panel
  const rLeft = getPostKerfRect(curX, y2, curX + benchD, y3, hx, hy, dInt, dExt);
  pieces.push({
    id: 'tv_end_left',
    name: 'Left Vertical End Panel',
    role: `D ${benchD} × H ${innerH} mm`,
    color: SWISS_PALETTE[2],
    points2D: rectPoly(curX, y2, curX + benchD, y3),
    sharedWith: 'Left outer vertical wall.',
    assembled: {
      pivot2D: [rLeft.cx, rLeft.cy],
      pos3D: [-benchLNet / 2 + T / 2, midY, 0],
      uAxis: [0, 0, -1],
      vAxis: [0, 1, 0]
    }
  });
  curX += benchD;

  // Right End Vertical Panel
  const rRight = getPostKerfRect(curX, y2, curX + benchD, y3, hx, hy, dInt, dExt);
  pieces.push({
    id: 'tv_end_right',
    name: 'Right Vertical End Panel',
    role: `D ${benchD} × H ${innerH} mm`,
    color: SWISS_PALETTE[3],
    points2D: rectPoly(curX, y2, curX + benchD, y3),
    sharedWith: 'Right outer vertical wall.',
    assembled: {
      pivot2D: [rRight.cx, rRight.cy],
      pos3D: [benchLNet / 2 - T / 2, midY, 0],
      uAxis: [0, 0, -1],
      vAxis: [0, 1, 0]
    }
  });
  curX += benchD;

  // Optional Center Vertical Dividers (0, 1, or 2)
  for (let d = 0; d < nDividers; d++) {
    const rDiv = getPostKerfRect(curX, y2, curX + benchD, y3, hx, hy, dInt, dExt);
    const frac = (d + 1) / (nDividers + 1);
    const divWorldX = -benchLNet / 2 + frac * benchLNet;
    pieces.push({
      id: `tv_div_${d + 1}`,
      name: `Center Vertical Divider 0${d + 1}`,
      role: `D ${benchD} × H ${innerH} mm`,
      color: SWISS_PALETTE[(4 + d) % SWISS_PALETTE.length],
      points2D: rectPoly(curX, y2, curX + benchD, y3),
      sharedWith: 'Interior vertical divider between top and bottom planks.',
      assembled: {
        pivot2D: [rDiv.cx, rDiv.cy],
        pos3D: [divWorldX, midY, 0],
        uAxis: [0, 0, -1],
        vAxis: [0, 1, 0]
      }
    });
    curX += benchD;
  }

  // 2 Longitudinal Vertical Back Stiffeners tucked along the rear at Left & Right ends (just like the reference renders!)
  const rBackL = getPostKerfRect(curX, y2, curX + backStiffenerW, y3, hx, hy, dInt, dExt);
  pieces.push({
    id: 'tv_back_left',
    name: 'Left Longitudinal Back Stiffener',
    role: `W ${Math.round(backStiffenerW)} × H ${innerH} mm`,
    color: SWISS_PALETTE[6],
    points2D: rectPoly(curX, y2, curX + backStiffenerW, y3),
    sharedWith: 'Longitudinal vertical back brace tucked at the left rear corner.',
    assembled: {
      pivot2D: [rBackL.cx, rBackL.cy],
      pos3D: [-benchLNet / 2 + T + rBackL.w / 2 + 0.5, midY, -benchDNet / 2 + T / 2],
      uAxis: [1, 0, 0],
      vAxis: [0, 1, 0]
    }
  });
  curX += backStiffenerW;

  const rBackR = getPostKerfRect(curX, y2, hx, y3, hx, hy, dInt, dExt);
  pieces.push({
    id: 'tv_back_right',
    name: 'Right Longitudinal Back Stiffener',
    role: `W ${Math.round(hx - curX)} × H ${innerH} mm`,
    color: SWISS_PALETTE[7],
    points2D: rectPoly(curX, y2, hx, y3),
    sharedWith: 'Longitudinal vertical back brace tucked at the right rear corner.',
    assembled: {
      pivot2D: [rBackR.cx, rBackR.cy],
      pos3D: [benchLNet / 2 - T - rBackR.w / 2 - 0.5, midY, -benchDNet / 2 + T / 2],
      uAxis: [1, 0, 0],
      vAxis: [0, 1, 0]
    }
  });

  return {
    pieces,
    handles: [],
    summaryDims: {
      width: Math.round(benchLNet),
      depth: Math.round(benchDNet),
      height: Math.round(innerHNet + 2 * T),
      nomWidth: benchL,
      nomDepth: benchD,
      nomHeight: benchH,
      primaryHeight: Math.round(innerHNet + 2 * T),
      ergonomicNote: `TV BENCH ${benchH}MM · ${nDividers} DIVIDER${nDividers === 1 ? '' : 'S'}`
    }
  };
}

// ============================================================================
// 08 / ZERO-WASTE WAVE WALL (ENHANCED CUSTOMIZATION — FLOW, ALTERNATING, MIRROR)
// ============================================================================
function generateCurvedWallGeometry() {
  const T = state.thickness;
  const p = state.params.curvedWall;

  const wallH = p.wallHeight;
  const M = p.pairCount;
  const pairW = p.pairWidth;
  const amp = clamp(p.waveAmp, 15, pairW * 0.38);
  const freq = p.waveFreq;
  const harm = p.harmonicMix / 100;
  const phaseStep = (p.phaseShift * Math.PI) / 180;
  const spacing = p.slatSpacing;
  const mode = p.arrangementMode;

  const L = wallH;
  const W = M * pairW;
  state.sheetL = L;
  state.sheetW = W;

  const hx = L / 2;
  const hy = W / 2;

  const totalSlats = M * 2;
  const wallSpanX = (totalSlats - 1) * spacing;
  const wallBackZ = -pairW * 0.35;

  const evalCutY = (u, yMid, k) => {
    const phi = k * phaseStep;
    const w1 = Math.sin(u * Math.PI * 2 * freq + phi);
    const w2 = harm * Math.cos(u * Math.PI * 4 * freq - phi * 0.8);
    const norm = 1 / (1 + harm * 0.75);
    return yMid + amp * (w1 + w2) * norm;
  };

  const pieces = [];
  const steps = 48;

  for (let k = 0; k < M; k++) {
    const y0 = -hy + k * pairW;
    const y1 = y0 + pairW;
    const yMid = (y0 + y1) / 2;

    const waveForward = [];
    const waveBackward = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = -hx + u * L;
      const y = evalCutY(u, yMid, k);
      waveForward.push([x, y]);
      waveBackward.unshift([x, y]);
    }

    let slatAIndex;
    let slatBIndex;
    if (mode === 2) {
      slatAIndex = k * 2;
      slatBIndex = k * 2 + 1;
    } else if (mode === 3) {
      slatAIndex = k;
      slatBIndex = totalSlats - 1 - k;
    } else {
      slatAIndex = k;
      slatBIndex = M + k;
    }

    const slatAX = -wallSpanX / 2 + slatAIndex * spacing;
    const slatBX = -wallSpanX / 2 + slatBIndex * spacing;

    pieces.push({
      id: `slat_${k + 1}_A`,
      name: `Wave Slat ${String(k + 1).padStart(2, '0')}A (Positive)`,
      role: `H ${wallH} × W ~${Math.round(pairW / 2)} mm`,
      color: SWISS_PALETTE[k % SWISS_PALETTE.length],
      points2D: [[-hx, y0], [hx, y0], ...waveBackward],
      sharedWith: `Shares 100% of its wave cut with Complementary Slat ${String(k + 1).padStart(2, '0')}B; placed at Wall Pos #${slatAIndex + 1}.`,
      assembled: {
        pivot2D: [0, y0],
        pos3D: [slatAX, wallH / 2, wallBackZ],
        uAxis: [0, 1, 0],
        vAxis: [0, 0, 1]
      }
    });

    pieces.push({
      id: `slat_${k + 1}_B`,
      name: `Wave Slat ${String(k + 1).padStart(2, '0')}B (Complementary)`,
      role: `H ${wallH} × W ~${Math.round(pairW / 2)} mm`,
      color: SWISS_PALETTE[(k + 3) % SWISS_PALETTE.length],
      points2D: [...waveForward, [hx, y1], [-hx, y1]],
      sharedWith: `Extracted from the other side of Wave Cut 0${k + 1}; concatenated at Wall Position #${slatBIndex + 1}.`,
      assembled: {
        pivot2D: [0, y1],
        pos3D: [slatBX, wallH / 2, wallBackZ],
        uAxis: [0, 1, 0],
        vAxis: [0, 0, -1]
      }
    });
  }

  const midPairY = -hy + pairW * 0.5;
  const handles = [
    {
      id: 'h_wall_amp',
      x: -hx + L * 0.25,
      y: midPairY + amp,
      label: 'Drag to sculpt Wave Relief Amplitude (5mm steps)',
      onDrag: (_, ny) => {
        const rawAmp = Math.abs(ny - midPairY);
        state.params.curvedWall.waveAmp = snapToStep(rawAmp, 5, 20, 85);
      }
    }
  ];

  const modeNames = { 1: 'FLOW ARRAY', 2: 'ALTERNATING A/B', 3: 'MIRROR RIPPLE' };

  const { dInt, dExt } = getActiveKerfOffsets();

  return {
    pieces,
    handles,
    summaryDims: {
      width: wallSpanX + T,
      depth: Math.round(pairW / 2 - dInt + amp),
      height: Math.round(wallH - 2 * dExt),
      nomWidth: wallSpanX + T,
      nomDepth: Math.round(pairW / 2 + amp),
      nomHeight: wallH,
      primaryHeight: totalSlats,
      ergonomicNote: `${totalSlats} SLATS · ${modeNames[mode]}`
    }
  };
}

function getCurrentModelData() {
  switch (state.typology) {
    case 'chair':
      return generateChairGeometry();
    case 'plankChair':
      return generatePlankChairGeometry();
    case 'concentricTable':
      return generateConcentricTableGeometry();
    case 'ovalTable':
      return generateOvalTableGeometry();
    case 'coffeeTable':
      return generateCoffeeTableGeometry();
    case 'trapezoidTable':
      return generateTrapezoidTableGeometry();
    case 'shelf':
      return generateShelfGeometry();
    case 'cabinet':
      return generateCabinetGeometry();
    case 'tvBench':
      return generateTvBenchGeometry();
    case 'curvedWall':
      return generateCurvedWallGeometry();
    default:
      return generateChairGeometry();
  }
}

// ============================================================================
// THREE.JS 3D SCENE SETUP (CLEAN STUDIO FLOOR)
// ============================================================================
const container3D = document.getElementById('threeContainer');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#F5F1E8');

const camera = new THREE.PerspectiveCamera(38, 1, 10, 18000);
camera.position.set(1450, 1050, 1650);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container3D.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 320, 0);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8d0c5, 1.3);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffcf5, 1.4);
dirLight.position.set(1400, 2600, 1800);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 200;
dirLight.shadow.camera.far = 6500;
const d = 2200;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
dirLight.shadow.bias = -0.0005;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0xe8e2d5, 0.55);
fillLight.position.set(-1600, 900, -1200);
scene.add(fillLight);

const floorPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(10000, 10000),
  new THREE.ShadowMaterial({ opacity: 0.14 })
);
floorPlane.rotation.x = -Math.PI / 2;
floorPlane.position.y = -1;
floorPlane.receiveShadow = true;
scene.add(floorPlane);

const furnitureGroup = new THREE.Group();
scene.add(furnitureGroup);

// Load Uploaded Reference Wood Texture (wood-texture.jpg)
const textureLoader = new THREE.TextureLoader();
let referenceWoodTex = null;
textureLoader.load('wood-texture.jpg', (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  referenceWoodTex = tex;
  rebuildSceneAndSheet();
});

function createSurfaceTexture(mode) {
  if (mode === 'butcher' && referenceWoodTex) {
    return referenceWoodTex;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (mode === 'forest') {
    ctx.fillStyle = '#0F5238';
    ctx.fillRect(0, 0, 1024, 1024);
  } else if (mode === 'charcoal') {
    ctx.fillStyle = '#4A4E52';
    ctx.fillRect(0, 0, 1024, 1024);
  } else if (mode === 'birch') {
    ctx.fillStyle = '#ECCFA9';
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = 'rgba(175, 130, 85, 0.12)';
    for (let i = 0; i < 60; i++) {
      ctx.fillRect(0, (i * 1024) / 60, 1024, 4 + Math.sin(i) * 2);
    }
  } else if (mode === 'walnut') {
    ctx.fillStyle = '#4A372B';
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = 'rgba(25, 15, 10, 0.25)';
    for (let i = 0; i < 70; i++) {
      ctx.fillRect(0, (i * 1024) / 70, 1024, 5);
    }
  } else {
    const strips = 28;
    const stripH = 1024 / strips;
    const tones = ['#C8A27A', '#B58962', '#D8B998', '#9F724E', '#E2C9AC', '#8D5B3C'];
    for (let r = 0; r < strips; r++) {
      let x = 0;
      while (x < 1024) {
        const w = 140 + ((r * 73 + x) % 220);
        ctx.fillStyle = tones[(r + Math.floor(x / 100)) % tones.length];
        ctx.fillRect(x, r * stripH, w, stripH + 1);
        x += w;
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function applySheetUVs(geometry, px, py, L, W) {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i);
    const sheetX = lx + px;
    const sheetY = ly + py;
    const u = (sheetX + L / 2) / L;
    const v = (sheetY + W / 2) / W;
    uv.setXY(i, clamp(u, 0, 1), clamp(v, 0, 1));
  }
  uv.needsUpdate = true;
}

let currentPiecesData = [];
let currentSummaryDims = null;
let currentCncAnalysis = null;
let meshByPieceId = new Map();

function rebuildSceneAndSheet() {
  const { pieces, handles, summaryDims } = getCurrentModelData();
  currentPiecesData = pieces;
  currentSummaryDims = summaryDims;

  // Build CNC & Saw Kerf Relative Offsets + Deduplicated Exterior & Shared Interior Cut Layers:
  currentCncAnalysis = buildCncFabricationAnalysis(
    pieces,
    state.sheetL,
    state.sheetW,
    state.kerfWidth,
    state.kerfMode
  );

  const totalSheetArea = state.sheetL * state.sheetW;
  const sumNominalArea = pieces.reduce((acc, p) => acc + pieceNetArea(p, false), 0);
  const sumOffsetArea = pieces.reduce((acc, p) => acc + pieceNetArea(p, true), 0);
  const nominalPct = clamp((sumNominalArea / totalSheetArea) * 100, 99.6, 100.0);
  const netWoodPct = clamp((sumOffsetArea / totalSheetArea) * 100, 70.0, 100.0);
  const kerfLossPct = Math.max(0, nominalPct - netWoodPct);

  const relOffsetPerSide =
    state.kerfMode === 'full_kerf' ? state.kerfWidth : state.kerfWidth / 2;

  document.getElementById('liveBoardSize').textContent = `${state.sheetL} × ${state.sheetW} mm`;

  const kerfSummaryEl = document.getElementById('liveKerfSummary');
  if (kerfSummaryEl) {
    kerfSummaryEl.textContent = `${tStr('bitLbl')} ${state.kerfWidth.toFixed(0)} mm · ${tStr('offsetLbl')} -${relOffsetPerSide.toFixed(0)} mm`;
  }

  document.getElementById('header2DTitle').textContent =
    `${tStr('boardLbl')}: ${state.sheetL} × ${state.sheetW} mm`;

  const dict = I18N[state.lang] || I18N.en;
  const tabTitle = (dict.tabs && dict.tabs[state.typology]) || TYPOLOGY_CONFIG[state.typology].title;
  document.getElementById('slidersSectionTitle').textContent = `${tStr('sec01')} — ${tabTitle}`;
  document.getElementById('finalDimW').textContent = `${summaryDims.width}`;
  document.getElementById('finalDimD').textContent = `${summaryDims.depth}`;
  document.getElementById('finalDimH').textContent = `${summaryDims.height}`;

  document.getElementById('overlayModelName').textContent = tabTitle.toUpperCase();
  document.getElementById('overlayDimsText').textContent =
    `${summaryDims.width} × ${summaryDims.depth} × ${summaryDims.height} mm`;

  render2DSheet(pieces, handles);
  render3DFurniture(pieces);
  updatePieceHUD();
  updateSidebarFactorySummary();
}

function render3DFurniture(pieces) {
  while (furnitureGroup.children.length > 0) {
    furnitureGroup.remove(furnitureGroup.children[0]);
  }
  meshByPieceId.clear();

  const L = state.sheetL;
  const W = state.sheetW;
  const T = state.thickness;
  const surfaceTex = createSurfaceTexture(state.materialMode);
  const t = state.assembly;
  const hasSelection = state.selectedPieceId !== null;

  pieces.forEach((piece) => {
    const [px, py] = piece.compensatedPivot2D || piece.assembled.pivot2D;
    const activeOuterPts = piece.offsetPoints2D || piece.points2D;
    const activeHoles = piece.offsetHoles2D || piece.holes2D;

    const shape = new THREE.Shape();
    activeOuterPts.forEach(([x, y], idx) => {
      const lx = x - px;
      const ly = y - py;
      if (idx === 0) shape.moveTo(lx, ly);
      else shape.lineTo(lx, ly);
    });
    shape.closePath();

    // Support real 3D through-holes / mortises / slots (`holes2D`):
    if (activeHoles && activeHoles.length > 0) {
      activeHoles.forEach((holePts) => {
        const holePath = new THREE.Path();
        holePts.forEach(([hx, hy], hIdx) => {
          const lhx = hx - px;
          const lhy = hy - py;
          if (hIdx === 0) holePath.moveTo(lhx, lhy);
          else holePath.lineTo(lhx, lhy);
        });
        holePath.closePath();
        shape.holes.push(holePath);
      });
    }

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: T,
      bevelEnabled: true,
      bevelThickness: 0.8,
      bevelSize: 0.6,
      bevelSegments: 2,
      curveSegments: 28
    });
    extrudeGeo.translate(0, 0, -T / 2);
    applySheetUVs(extrudeGeo, px, py, L, W);

    const isSelected = state.selectedPieceId === piece.id;
    const accentColor = new THREE.Color(piece.color);

    const matFace = new THREE.MeshStandardMaterial({
      map: surfaceTex,
      color: isSelected ? new THREE.Color('#FFD599') : new THREE.Color('#FFFFFF'),
      emissive: isSelected ? accentColor : new THREE.Color(0x000000),
      emissiveIntensity: isSelected ? 0.38 : 0.0,
      roughness: 0.52,
      metalness: 0.04,
      transparent: hasSelection && !isSelected,
      opacity: hasSelection && !isSelected ? 0.65 : 1.0
    });

    const matEdge = new THREE.MeshStandardMaterial({
      color: isSelected ? '#141414' : '#9C7A56',
      roughness: 0.6,
      transparent: hasSelection && !isSelected,
      opacity: hasSelection && !isSelected ? 0.65 : 1.0
    });

    const mesh = new THREE.Mesh(extrudeGeo, [matFace, matEdge]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.pieceId = piece.id;

    const edgesGeo = new THREE.EdgesGeometry(extrudeGeo, 24);
    const edgesMat = new THREE.LineBasicMaterial({
      color: isSelected ? 0x141414 : 0x2c2520,
      transparent: true,
      opacity: isSelected ? 1.0 : 0.45
    });
    mesh.add(new THREE.LineSegments(edgesGeo, edgesMat));

    const flatPos = new THREE.Vector3(px, T / 2, -py);
    const flatQuat = quaternionFromBasis([1, 0, 0], [0, 0, -1]);

    const targetPos = new THREE.Vector3(...(piece.compensatedPos3D || piece.assembled.pos3D));
    const targetQuat = quaternionFromBasis(piece.assembled.uAxis, piece.assembled.vAxis);

    const midLift = Math.sin(t * Math.PI) * 160;
    const currentPos = new THREE.Vector3().lerpVectors(flatPos, targetPos, t);
    currentPos.y += midLift;

    const currentQuat = new THREE.Quaternion().slerpQuaternions(flatQuat, targetQuat, t);

    mesh.position.copy(currentPos);
    mesh.quaternion.copy(currentQuat);

    furnitureGroup.add(mesh);
    meshByPieceId.set(piece.id, mesh);
  });
}

// ============================================================================
// 2D INTERACTIVE SVG CUTTING SHEET (WITH ZOOM, PAN, COTAS, CNC LAYERS & OFFSETS)
// ============================================================================
const svgEl = document.getElementById('sheetSvg');
let activeHandle = null;
let isPanning2D = false;
let panStartClient = [0, 0];
let panStartOffset = [0, 0];

function pointsToSvgPath(outerPts, holes2D) {
  let d =
    'M ' +
    outerPts.map(([x, y]) => `${x.toFixed(2)},${(-y).toFixed(2)}`).join(' L ') +
    ' Z';
  if (holes2D && holes2D.length > 0) {
    for (const h of holes2D) {
      d +=
        ' M ' +
        h.map(([x, y]) => `${x.toFixed(2)},${(-y).toFixed(2)}`).join(' L ') +
        ' Z';
    }
  }
  return d;
}

function openPolylineToSvgPath(pts) {
  if (!pts || pts.length < 2) return '';
  return 'M ' + pts.map(([x, y]) => `${x.toFixed(2)},${(-y).toFixed(2)}`).join(' L ');
}

function updateSvgViewBox2D() {
  const L = state.sheetL;
  const W = state.sheetW;
  const pad = 165;
  const baseW = L + pad * 2;
  const baseH = W + pad * 2;
  const z = clamp(state.zoom2D, 0.75, 8.0);
  const vbW = baseW / z;
  const vbH = baseH / z;
  const [px, py] = state.pan2D;
  const minX = -vbW / 2 + px;
  const minY = -vbH / 2 + py;
  svgEl.setAttribute('viewBox', `${minX.toFixed(1)} ${minY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`);
  const badge = document.getElementById('zoomBadge2D');
  if (badge) badge.textContent = `${Math.round(z * 100)}%`;
}

function render2DSheet(pieces, handles) {
  const L = state.sheetL;
  const W = state.sheetW;
  updateSvgViewBox2D();

  const useWoodImg = state.materialMode === 'butcher';
  const relOffset =
    state.fitCompMode === 'expand_nominal'
      ? 0
      : state.kerfMode === 'full_kerf'
      ? state.kerfWidth
      : state.kerfWidth / 2;

  let html = `
    <defs>
      <pattern id="woodPattern" patternUnits="userSpaceOnUse" width="${L}" height="${W}" x="${-L / 2}" y="${-W / 2}">
        <image href="wood-texture.jpg" x="0" y="0" width="${L}" height="${W}" preserveAspectRatio="none" />
      </pattern>
    </defs>
  `;

  // Minimal Top & Left Board Dimensions (L mm & W mm)
  html += `
    <g fill="#141414" font-family="JetBrains Mono" font-size="22" font-weight="700" text-anchor="middle">
      <line x1="${-L / 2}" y1="${-W / 2 - 20}" x2="${-L / 2}" y2="${-W / 2 - 64}" stroke="#141414" stroke-width="2.5" />
      <line x1="${L / 2}" y1="${-W / 2 - 20}" x2="${L / 2}" y2="${-W / 2 - 64}" stroke="#141414" stroke-width="2.5" />
      <line x1="${-L / 2}" y1="${-W / 2 - 44}" x2="${L / 2}" y2="${-W / 2 - 44}" stroke="#141414" stroke-width="3" />
      <rect x="-150" y="${-W / 2 - 68}" width="300" height="40" fill="#EFECE4" />
      <text x="0" y="${-W / 2 - 40}">${L} mm</text>

      <line x1="${-L / 2 - 20}" y1="${-W / 2}" x2="${-L / 2 - 64}" y2="${-W / 2}" stroke="#141414" stroke-width="2.5" />
      <line x1="${-L / 2 - 20}" y1="${W / 2}" x2="${-L / 2 - 64}" y2="${W / 2}" stroke="#141414" stroke-width="2.5" />
      <line x1="${-L / 2 - 44}" y1="${-W / 2}" x2="${-L / 2 - 44}" y2="${W / 2}" stroke="#141414" stroke-width="3" />
      <g transform="translate(${-L / 2 - 56}, 0) rotate(-90)">
        <rect x="-110" y="-24" width="220" height="34" fill="#EFECE4" />
        <text x="0" y="0">${W} mm</text>
      </g>
    </g>
  `;

  const bgFill =
    state.materialMode === 'forest'
      ? '#0F5238'
      : state.materialMode === 'charcoal'
      ? '#4A4E52'
      : useWoodImg
      ? 'url(#woodPattern)'
      : '#E8DFD1';

  // Raw Stock Board background (Kerf gaps reveal dark CNC spoilboard beneath!)
  html += `
    <rect
      x="${-L / 2}"
      y="${-W / 2}"
      width="${L}"
      height="${W}"
      fill="#26221E"
      stroke="#141414"
      stroke-width="4"
    />
  `;

  let selectedCalloutHtml = '';
  const isNarrow = W <= 420 || state.typology === 'plankChair';

  // 1. Render each board piece using its Post-Kerf Offset Contour
  pieces.forEach((piece, idx) => {
    const isSelected = state.selectedPieceId === piece.id;
    const renderPts = piece.offsetPoints2D || piece.points2D;
    const renderHoles = piece.offsetHoles2D || piece.holes2D;
    const offsetPathD = pointsToSvgPath(renderPts, renderHoles);

    const cx = piece.points2D.reduce((s, p) => s + p[0], 0) / piece.points2D.length;
    const cy = -piece.points2D.reduce((s, p) => s + p[1], 0) / piece.points2D.length;

    const fillAlpha = isSelected ? '0.78' : isNarrow ? '0.45' : '0.24';
    const numStr = String(idx + 1).padStart(2, '0');
    const [offW, offH] = piece.offsetBox || piece.nominalBox || [0, 0];
    const showPartCota = state.showDims2D && !isNarrow;
    const bW = isNarrow ? 34 : showPartCota ? 132 : 56;
    const bH = isNarrow ? 22 : showPartCota ? 50 : 38;
    const fontSz = isNarrow ? 12 : 18;

    html += `
      <g class="svg-piece" data-piece-id="${piece.id}">
        <path
          d="${offsetPathD}"
          fill-rule="evenodd"
          fill="${bgFill}"
          stroke="none"
        />
        <path
          d="${offsetPathD}"
          fill-rule="evenodd"
          fill="${piece.color}"
          fill-opacity="${fillAlpha}"
          stroke="${isSelected ? '#FFFFFF' : '#141414'}"
          stroke-width="${isSelected ? (isNarrow ? 5 : 8) : 2}"
          stroke-linejoin="round"
        />
    `;

    // Layer 04: Relative Part Offset Contour highlight (-K/2 or -K per piece)
    if (state.showLayerOffsets) {
      html += `
        <path
          d="${offsetPathD}"
          fill="none"
          stroke="#1E6B45"
          stroke-width="${isNarrow ? 2.2 : 3.2}"
          stroke-dasharray="${state.kerfWidth > 0.05 ? '10,5' : 'none'}"
          pointer-events="none"
        />
      `;
    }

    html += `
        <rect
          x="${(cx - bW / 2).toFixed(1)}"
          y="${(cy - bH / 2).toFixed(1)}"
          width="${bW}"
          height="${bH}"
          fill="${isSelected ? '#141414' : 'rgba(255,255,255,0.94)'}"
          stroke="#141414"
          stroke-width="${isNarrow ? 2 : 2.5}"
          pointer-events="none"
        />
        <text
          x="${cx.toFixed(1)}"
          y="${(showPartCota ? cy - 8 : cy + 1).toFixed(1)}"
          fill="${isSelected ? '#FFFFFF' : '#141414'}"
          font-family="JetBrains Mono"
          font-weight="700"
          font-size="${fontSz}"
          text-anchor="middle"
          dominant-baseline="middle"
          pointer-events="none"
        >#${numStr}</text>
    `;

    if (showPartCota) {
      html += `
        <text
          x="${cx.toFixed(1)}"
          y="${(cy + 12).toFixed(1)}"
          fill="${isSelected ? '#E8DFD1' : '#333333'}"
          font-family="JetBrains Mono"
          font-weight="600"
          font-size="12.5"
          text-anchor="middle"
          dominant-baseline="middle"
          pointer-events="none"
        >${offW.toFixed(1)}×${offH.toFixed(1)}</text>
      `;
    }

    html += `</g>`;

    // If selected and Cotas enabled, draw dedicated horizontal & vertical dimension arrows on this part!
    if (isSelected) {
      const xs = renderPts.map((pt) => pt[0]);
      const ys = renderPts.map((pt) => -pt[1]);
      const pMinX = Math.min(...xs);
      const pMaxX = Math.max(...xs);
      const pMinY = Math.min(...ys);
      const pMaxY = Math.max(...ys);

      selectedCalloutHtml = `
        <g pointer-events="none">
          <line x1="${pMinX}" y1="${pMinY - 18}" x2="${pMaxX}" y2="${pMinY - 18}" stroke="#141414" stroke-width="3" />
          <line x1="${pMinX}" y1="${pMinY - 28}" x2="${pMinX}" y2="${pMinY - 8}" stroke="#141414" stroke-width="3" />
          <line x1="${pMaxX}" y1="${pMinY - 28}" x2="${pMaxX}" y2="${pMinY - 8}" stroke="#141414" stroke-width="3" />
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="48" fill="none" stroke="#141414" stroke-width="4" stroke-dasharray="10,6" />
          <rect x="${(cx - 225).toFixed(1)}" y="${(pMinY - 64).toFixed(1)}" width="450" height="42" fill="#141414" stroke="#FFFFFF" stroke-width="3" />
          <text x="${cx.toFixed(1)}" y="${(pMinY - 39).toFixed(1)}" fill="#FFFFFF" font-family="JetBrains Mono" font-weight="700" font-size="15.5" text-anchor="middle">
            #${numStr} ${piece.name.toUpperCase()} · ${offW.toFixed(1)} × ${offH.toFixed(1)} MM
          </text>
        </g>
      `;
    }
  });

  // 2. Render Layer 03: EXTERIOR PERIMETER CUT LAYER (03_CUT_EXTERIOR_PERIMETER)
  if (state.showLayerExterior && currentCncAnalysis) {
    html += `<g id="VIEW_LAYER_03_EXTERIOR" pointer-events="none">`;
    currentCncAnalysis.exteriorPolylines.forEach((chain) => {
      const d = openPolylineToSvgPath(chain);
      html += `<path d="${d}" fill="none" stroke="#1B4D89" stroke-width="${isNarrow ? 4 : 6}" stroke-linecap="square" />`;
    });
    html += `</g>`;
  }

  // 3. Render Layer 01 & 02: SHARED INTERIOR SINGLE-PASS CUT LAYER (01_CUT_INTERIOR_SHARED + 02_CUT_INTERIOR_HOLES)
  if (state.showLayerInterior && currentCncAnalysis) {
    const kerfBandW = Math.max(state.kerfWidth, isNarrow ? 2.5 : 4.0);
    html += `<g id="VIEW_LAYER_01_INTERIOR_SHARED" pointer-events="none">`;
    currentCncAnalysis.interiorSharedPolylines.forEach((chain) => {
      const d = openPolylineToSvgPath(chain);
      if (state.kerfWidth > 0.1) {
        html += `<path d="${d}" fill="none" stroke="rgba(200, 50, 40, 0.28)" stroke-width="${kerfBandW.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />`;
      }
      html += `<path d="${d}" fill="none" stroke="#C83228" stroke-width="${isNarrow ? 2.4 : 3.5}" stroke-linecap="round" stroke-linejoin="round" />`;
    });
    currentCncAnalysis.interiorHoleLoops.forEach(({ pts }) => {
      const d = pointsToSvgPath(pts, null);
      html += `<path d="${d}" fill="none" stroke="#C83228" stroke-width="${isNarrow ? 2.4 : 3.5}" stroke-dasharray="8,4" />`;
    });
    html += `</g>`;
  }

  html += selectedCalloutHtml;

  if (L === 2440 && W === 2440) {
    html += `
      <g pointer-events="none">
        <line x1="${-L / 2}" y1="0" x2="${L / 2}" y2="0" stroke="#B38B6D" stroke-width="8" stroke-dasharray="18,10" />
        <rect x="-320" y="-22" width="640" height="44" fill="#141414" stroke="#B38B6D" stroke-width="3" />
        <text x="0" y="2" fill="#FFFFFF" font-family="JetBrains Mono" font-weight="700" font-size="18" text-anchor="middle" dominant-baseline="middle">
          SEAM: 2 × STANDARD SHEETS 122×244 CM (2440×1220 MM)
        </text>
      </g>
    `;
  }

  handles.forEach((h) => {
    const sx = h.x;
    const sy = -h.y;
    html += `
      <g class="svg-handle-group" data-handle-id="${h.id}">
        <circle
          cx="${sx}"
          cy="${sy}"
          r="24"
          fill="rgba(179, 139, 109, 0.28)"
          stroke="#141414"
          stroke-width="2.5"
          stroke-dasharray="6,4"
          pointer-events="none"
        />
        <circle
          class="svg-handle"
          data-handle-id="${h.id}"
          cx="${sx}"
          cy="${sy}"
          r="14"
          fill="#B38B6D"
          stroke="#141414"
          stroke-width="4"
        >
          <title>${h.label}</title>
        </circle>
      </g>
    `;
  });

  svgEl.innerHTML = html;

  svgEl.querySelectorAll('.svg-piece').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (isPanning2D) return;
      e.stopPropagation();
      selectPiece(el.getAttribute('data-piece-id'));
    });
  });

  svgEl.querySelectorAll('.svg-handle').forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const hId = el.getAttribute('data-handle-id');
      activeHandle = handles.find((h) => h.id === hId);
      svgEl.setPointerCapture(e.pointerId);
    });
  });
}

// 2D WHEEL ZOOM & DRAG PAN ON CUTTING PLAN
svgEl.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    const oldZoom = state.zoom2D;
    const newZoom = clamp(oldZoom * factor, 0.75, 8.0);
    if (Math.abs(newZoom - oldZoom) < 1e-4) return;

    const pt = svgEl.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svgEl.getScreenCTM();
    if (ctm) {
      const cursor = pt.matrixTransform(ctm.inverse());
      const ratio = 1 - oldZoom / newZoom;
      state.pan2D[0] += (cursor.x - state.pan2D[0]) * ratio;
      state.pan2D[1] += (cursor.y - state.pan2D[1]) * ratio;
    }
    state.zoom2D = newZoom;
    if (newZoom <= 1.02) {
      state.pan2D = [0, 0];
    }
    updateSvgViewBox2D();
  },
  { passive: false }
);

svgEl.addEventListener('pointerdown', (e) => {
  if (activeHandle) return;
  if (e.target.closest('.svg-handle')) return;
  isPanning2D = false;
  panStartClient = [e.clientX, e.clientY];
  panStartOffset = [...state.pan2D];

  const onMove = (ev) => {
    const dxPx = ev.clientX - panStartClient[0];
    const dyPx = ev.clientY - panStartClient[1];
    if (Math.hypot(dxPx, dyPx) > 5) {
      isPanning2D = true;
      svgEl.classList.add('is-panning');
      const rect = svgEl.getBoundingClientRect();
      const L = state.sheetL + 330;
      const W = state.sheetW + 330;
      const scaleX = L / state.zoom2D / Math.max(1, rect.width);
      const scaleY = W / state.zoom2D / Math.max(1, rect.height);
      const scale = Math.max(scaleX, scaleY);
      state.pan2D = [panStartOffset[0] - dxPx * scale, panStartOffset[1] - dyPx * scale];
      updateSvgViewBox2D();
    }
  };

  const onUp = () => {
    svgEl.classList.remove('is-panning');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    setTimeout(() => {
      isPanning2D = false;
    }, 30);
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
});

svgEl.addEventListener('pointermove', (e) => {
  if (!activeHandle) return;
  const pt = svgEl.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const cursor = pt.matrixTransform(svgEl.getScreenCTM().inverse());
  activeHandle.onDrag(cursor.x, -cursor.y);
  syncDynamicSlidersUI();
  rebuildSceneAndSheet();
});

svgEl.addEventListener('pointerup', () => {
  activeHandle = null;
});

document.getElementById('btnZoomIn2D').addEventListener('click', () => {
  state.zoom2D = clamp(state.zoom2D * 1.28, 0.75, 8.0);
  updateSvgViewBox2D();
});

document.getElementById('btnZoomOut2D').addEventListener('click', () => {
  state.zoom2D = clamp(state.zoom2D / 1.28, 0.75, 8.0);
  if (state.zoom2D <= 1.02) state.pan2D = [0, 0];
  updateSvgViewBox2D();
});

document.getElementById('btnZoomReset2D').addEventListener('click', () => {
  state.zoom2D = 1.0;
  state.pan2D = [0, 0];
  updateSvgViewBox2D();
});

const btnToggleDims2D = document.getElementById('btnToggleDims2D');
btnToggleDims2D.addEventListener('click', () => {
  state.showDims2D = !state.showDims2D;
  btnToggleDims2D.classList.toggle('active', state.showDims2D);
  rebuildSceneAndSheet();
});

// ============================================================================
// BIDIRECTIONAL PART SELECTION & 3D FLOATING CALLOUT PIN
// ============================================================================
function selectPiece(pieceId) {
  state.selectedPieceId = state.selectedPieceId === pieceId ? null : pieceId;
  rebuildSceneAndSheet();
}

function updatePieceHUD() {
  const hud = document.getElementById('pieceHud');
  const pin3D = document.getElementById('pin3D');
  const idx = currentPiecesData.findIndex((p) => p.id === state.selectedPieceId);
  const piece = currentPiecesData[idx];

  if (!piece) {
    if (hud) hud.hidden = true;
    if (pin3D) pin3D.hidden = true;
    return;
  }

  const numStr = String(idx + 1).padStart(2, '0');
  const [offW, offH] = piece.offsetBox || [0, 0];

  if (hud) {
    hud.hidden = false;
    document.getElementById('hudColor').style.background = piece.color;
    document.getElementById('hudTitle').textContent = `#${numStr} ${piece.name}`;
    document.getElementById('hudDesc').textContent = `${Math.round(offW)} × ${Math.round(offH)} × ${state.thickness} mm`;
  }

  if (pin3D) {
    pin3D.hidden = false;
    document.getElementById('pin3DTag').textContent = `#${numStr}`;
  }
}

function update3DPinPosition() {
  const pin3D = document.getElementById('pin3D');
  if (!state.selectedPieceId || pin3D.hidden) return;
  const mesh = meshByPieceId.get(state.selectedPieceId);
  if (!mesh) return;

  mesh.geometry.computeBoundingBox();
  const center = new THREE.Vector3();
  mesh.geometry.boundingBox.getCenter(center);
  mesh.localToWorld(center);

  center.project(camera);
  const rect = renderer.domElement.getBoundingClientRect();
  const x = (center.x * 0.5 + 0.5) * rect.width;
  const y = (-(center.y * 0.5) + 0.5) * rect.height;

  pin3D.style.left = `${x}px`;
  pin3D.style.top = `${y}px`;
}

// ============================================================================
// 3D RAYCASTING
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const intersects = raycaster.intersectObjects(furnitureGroup.children, false);

  if (intersects.length > 0) {
    const hitPieceId = intersects[0].object.userData.pieceId;
    if (hitPieceId) selectPiece(hitPieceId);
  } else {
    selectPiece(null);
  }
});

// ============================================================================
// UI CONTROLS & DESIGN-SPECIFIC SLIDERS + CNC KERF & LAYER TOGGLES
// ============================================================================
function applyLanguageUI() {
  const dict = I18N[state.lang] || I18N.en;
  document.documentElement.lang = state.lang;

  document.querySelectorAll('#langSwitch .lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === state.lang);
  });

  document.querySelectorAll('[data-i18n-tab]').forEach((el) => {
    const k = el.getAttribute('data-i18n-tab');
    if (dict.tabs && dict.tabs[k]) el.textContent = dict.tabs[k];
  });

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };

  setTxt('lblAppSubtitle', dict.subtitle);
  setTxt('lblBtnPlans', dict.btnPlans);
  setTxt('lblBtnShare', dict.btnShare);
  setTxt('lblBtnFactory', dict.btnFactory);
  setTxt('btnResetParams', dict.reset);
  setTxt('lblSec02Title', dict.sec02);
  setTxt('lblDimW', dict.width);
  setTxt('lblDimD', dict.depth);
  setTxt('lblDimH', dict.height);
  setTxt('lblSec00Title', dict.sec00);
  setTxt('btnDriveObject', dict.driveObject);
  setTxt('btnDriveBoard', dict.driveBoard);
  setTxt('lblBoardL', dict.boardL);
  setTxt('lblBoardW', dict.boardW);
  setTxt('lblThickness', dict.thickness);
  setTxt('lblBitDiameter', dict.bitOffset);
  setTxt('lblCutMethod', dict.cutMethod);
  setTxt('btnCutShared', dict.cutShared);
  setTxt('btnCutOffset', dict.cutOffset);
  setTxt('btnCutNominal', dict.cutNominal);
  setTxt('lblSidebarSendFactory', dict.sendHero);
  setTxt('lblLayerExt', dict.layerExt);
  setTxt('lblLayerInt', dict.layerInt);
  setTxt('lblLayerOff', dict.layerOff);
  setTxt('rightVpTitle', dict.view3D);
  setTxt('btnResetCamera', dict.reset3D);
  setTxt('lblShopModalTitle', dict.shopModalTitle);
  setTxt('lblShopBtnFactory', dict.btnFactory);
  setTxt('lblShopBtnShare', dict.btnShare);
  setTxt('lblShopBtnPdf', dict.savePdf);
  setTxt('lblShopBtnClose', dict.close);
  setTxt('lblFactoryModalTitle', dict.factoryModalTitle);
  setTxt('lblFactoryBtnClose', dict.close);
  setTxt('lblFactorySec1', dict.factorySec1);
  setTxt('lblFactoryEmail', dict.factoryEmail);
  setTxt('lblClientName', dict.clientName);
  setTxt('lblClientEmail', dict.clientEmail);
  setTxt('lblOrderQty', dict.orderQty);
  setTxt('lblDeliveryNotes', dict.deliveryNotes);
  setTxt('lblFactorySec2', dict.factorySec2);
  setTxt('lblBtnCopySpec', dict.copySpec);
  setTxt('lblFactorySec3', dict.factorySec3);
  setTxt('lblBtnDirectSend', dict.directSend);
  setTxt('lblBtnMailApp', dict.mailApp);
  setTxt('lblFactoryPreviewTitle', dict.previewTitle);

  buildDynamicSlidersUI();
  syncKerfDisplay();
  rebuildSceneAndSheet();
}

document.querySelectorAll('#langSwitch .lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.lang = btn.getAttribute('data-lang') || 'en';
    applyLanguageUI();
  });
});

function buildDynamicSlidersUI() {
  const cfg = TYPOLOGY_CONFIG[state.typology];
  const dict = I18N[state.lang] || I18N.en;
  const container = document.getElementById('dynamicSliders');
  const pObj = state.params[state.typology];

  container.innerHTML = cfg.sliders
    .map((s) => {
      const val = pObj[s.key];
      const lbl = (dict.sliders && dict.sliders[s.key]) || s.label;
      const unitTrim = (s.unit || '').trim();
      return `
        <div class="control-group">
          <div class="control-label">
            <label>${lbl}</label>
            <div class="num-inline-wrap">
              <input
                type="number"
                class="num-inline-input"
                id="dynNum_${s.key}"
                data-num-param-key="${s.key}"
                min="${s.min}"
                max="${s.max}"
                step="any"
                value="${val}"
              />
              ${unitTrim ? `<span class="num-inline-unit">${unitTrim}</span>` : ''}
            </div>
          </div>
          <input
            type="range"
            data-param-key="${s.key}"
            data-unit="${s.unit}"
            min="${s.min}"
            max="${s.max}"
            step="${s.step}"
            value="${val}"
          />
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('input[type="range"]').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.getAttribute('data-param-key');
      const v = parseFloat(input.value);
      state.params[state.typology][key] = v;
      const numEl = document.getElementById(`dynNum_${key}`);
      if (numEl) numEl.value = String(v);
      rebuildSceneAndSheet();
    });
  });

  container.querySelectorAll('input[data-num-param-key]').forEach((numEl) => {
    numEl.addEventListener('input', () => {
      const key = numEl.getAttribute('data-num-param-key');
      const min = parseFloat(numEl.min);
      const max = parseFloat(numEl.max);
      const raw = parseFloat(numEl.value);
      if (Number.isNaN(raw)) return;
      const v = clamp(raw, min, max);
      state.params[state.typology][key] = v;
      const rangeEl = container.querySelector(`input[data-param-key="${key}"]`);
      if (rangeEl) rangeEl.value = String(v);
      rebuildSceneAndSheet();
    });
  });
}

function syncDynamicSlidersUI() {
  const cfg = TYPOLOGY_CONFIG[state.typology];
  const pObj = state.params[state.typology];
  cfg.sliders.forEach((s) => {
    const input = document.querySelector(`input[data-param-key="${s.key}"]`);
    const numEl = document.getElementById(`dynNum_${s.key}`);
    const v = pObj[s.key];
    if (input) input.value = String(v);
    if (numEl) numEl.value = String(v);
  });
}

const sliderThickness = document.getElementById('sliderThickness');
const btnToggleLayerExt = document.getElementById('btnToggleLayerExt');
const btnToggleLayerInt = document.getElementById('btnToggleLayerInt');
const btnToggleLayerOff = document.getElementById('btnToggleLayerOff');

function getActiveCutMethodKey() {
  if (state.fitCompMode === 'expand_nominal') return 'nominal';
  return state.kerfMode === 'full_kerf' ? 'full_kerf' : 'shared';
}

function setActiveCutMethodKey(methodKey) {
  if (methodKey === 'nominal') {
    state.kerfMode = 'shared';
    state.fitCompMode = 'expand_nominal';
  } else if (methodKey === 'full_kerf') {
    state.kerfMode = 'full_kerf';
    state.fitCompMode = 'auto_tighten';
  } else {
    state.kerfMode = 'shared';
    state.fitCompMode = 'auto_tighten';
  }
}

function syncKerfDisplay() {
  state.kerfWidth = clamp(Number(state.kerfWidth) || 0, 0, 16);
  const cutKey = getActiveCutMethodKey();
  const rel =
    cutKey === 'nominal'
      ? 0
      : cutKey === 'full_kerf'
      ? state.kerfWidth
      : state.kerfWidth / 2;
  const valKerfEl = document.getElementById('valKerf');
  if (valKerfEl) {
    valKerfEl.textContent = `${state.kerfWidth.toFixed(0)} mm (-${rel.toFixed(1)} mm)`;
  }
  const shopBitSlider = document.getElementById('shopBitSlider');
  if (shopBitSlider) shopBitSlider.value = String(state.kerfWidth);
  const shopBitSliderVal = document.getElementById('shopBitSliderVal');
  if (shopBitSliderVal) shopBitSliderVal.textContent = `${state.kerfWidth} mm`;
  document.querySelectorAll('#bitFixedButtons [data-bit]').forEach((btn) => {
    const bVal = parseFloat(btn.getAttribute('data-bit'));
    btn.classList.toggle('active', Math.abs(bVal - state.kerfWidth) < 0.2);
  });
  document.querySelectorAll('#shopBitButtons [data-shop-bit]').forEach((btn) => {
    const bVal = parseFloat(btn.getAttribute('data-shop-bit'));
    btn.classList.toggle('active', Math.abs(bVal - state.kerfWidth) < 0.2);
  });
  document.querySelectorAll('#cutMethodButtons [data-cut-method]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-cut-method') === cutKey);
  });
  document.querySelectorAll('#shopCutMethodButtons [data-shop-cut]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-shop-cut') === cutKey);
  });
}

const numThickness = document.getElementById('numThickness');

sliderThickness.addEventListener('input', () => {
  state.thickness = parseFloat(sliderThickness.value);
  if (numThickness) numThickness.value = String(state.thickness);
  if (state.driveMode === 'board') {
    applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
  }
  rebuildSceneAndSheet();
});

if (numThickness) {
  numThickness.addEventListener('input', () => {
    const raw = parseFloat(numThickness.value);
    if (Number.isNaN(raw)) return;
    state.thickness = clamp(raw, 12, 40);
    sliderThickness.value = String(state.thickness);
    if (state.driveMode === 'board') {
      applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    }
    rebuildSceneAndSheet();
  });
}

// ============================================================================
// BOOLEAN DRIVE MODE: DIM FURNITURE <-> DIM BOARD (SWAPS SLIDERS + EXACT INPUTS!)
// ============================================================================
const sliderBoardL = document.getElementById('sliderBoardL');
const sliderBoardW = document.getElementById('sliderBoardW');
const numBoardL = document.getElementById('numBoardL');
const numBoardW = document.getElementById('numBoardW');
const boardDriveControls = document.getElementById('boardDriveControls');
const dynamicSlidersEl = document.getElementById('dynamicSliders');

function syncBoardSlidersUI() {
  if (sliderBoardL) sliderBoardL.value = String(state.customBoardL);
  if (sliderBoardW) sliderBoardW.value = String(state.customBoardW);
  if (numBoardL) numBoardL.value = String(state.customBoardL);
  if (numBoardW) numBoardW.value = String(state.customBoardW);
}

function setDriveMode(mode) {
  state.driveMode = mode === 'board' ? 'board' : 'object';
  document.querySelectorAll('#driveModeToggle [data-drive]').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-drive') === state.driveMode);
  });
  if (boardDriveControls) {
    boardDriveControls.hidden = state.driveMode !== 'board';
  }
  if (dynamicSlidersEl) {
    dynamicSlidersEl.hidden = state.driveMode === 'board';
  }
  if (state.driveMode === 'board') {
    syncBoardSlidersUI();
    applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    buildDynamicSlidersUI();
    rebuildSceneAndSheet();
  } else {
    buildDynamicSlidersUI();
    rebuildSceneAndSheet();
  }
}

function applyBoardSizeToActiveTypology(targetL, targetW) {
  const T = state.thickness;
  const t = state.typology;
  const p = state.params[t];
  if (!p) return;

  if (t === 'chair') {
    const W = clamp(targetW, 800, 1400);
    const depth = Math.round(W / 2);
    p.seatWidth = clamp(Math.round(targetL - depth), 610, 2600);
  } else if (t === 'plankChair') {
    p.chairCount = clamp(Math.floor(targetW / 200), 1, 6);
  } else if (t === 'concentricTable') {
    p.tableLength = clamp(Math.round(targetL), 1440, 3200);
    p.boardWidth = clamp(Math.round(targetW), 800, 1220);
  } else if (t === 'ovalTable') {
    p.tableLength = clamp(Math.round(targetL), 1600, 3200);
    p.tableWidth = clamp(Math.round(targetW), 900, 1480);
  } else if (t === 'coffeeTable') {
    p.tableWidth = clamp(Math.round(targetW), 540, 1000);
    p.tableLength = clamp(Math.round(targetL - 2 * p.tableHeight), 800, 2200);
  } else if (t === 'trapezoidTable') {
    p.tableLength = clamp(Math.round(targetL), 2400, 4200);
    p.wideEndWidth = clamp(Math.round(targetW - p.tableHeight), 1000, 2400);
  } else if (t === 'shelf') {
    const nFins = p.uprightPairs * 2;
    const totalH = (p.shelfCount - 1) * p.tierSpacing + 140;
    p.shelfDepth = clamp(Math.round(targetW / nFins), 200, 365);
    p.shelfWidth = clamp(Math.round(targetL - totalH), 600, 2000);
  } else if (t === 'cabinet') {
    p.cabinetWidth = clamp(Math.round(targetW), 800, 1520);
    if (Math.round(p.shelfLevels ?? 2) === 1) {
      p.cabinetDepth = clamp(Math.round((targetL - 480) / 4), 260, 440);
    } else {
      p.cabinetDepth = clamp(Math.round((targetL - 460) / 6), 260, 440);
    }
  } else if (t === 'tvBench') {
    p.benchLength = clamp(Math.round(targetL), 1600, 3200);
    const innerH = Math.max(180, p.benchHeight - 2 * T);
    p.benchDepth = clamp(Math.round((targetW - innerH) / 2), 280, 420);
  } else if (t === 'curvedWall') {
    p.wallHeight = clamp(Math.round(targetL), 1540, 3200);
    p.pairWidth = clamp(Math.round(targetW / p.pairCount), 160, 304);
  }
}

document.querySelectorAll('#driveModeToggle [data-drive]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setDriveMode(btn.getAttribute('data-drive'));
  });
});

document.querySelectorAll('#boardPresetButtons [data-board-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const [pL, pW] = btn.getAttribute('data-board-preset').split('x').map(Number);
    state.customBoardL = pL || 3000;
    state.customBoardW = pW || 1000;
    syncBoardSlidersUI();
    applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    buildDynamicSlidersUI();
    rebuildSceneAndSheet();
  });
});

if (sliderBoardL) {
  sliderBoardL.addEventListener('input', () => {
    state.customBoardL = parseFloat(sliderBoardL.value) || 3000;
    if (numBoardL) numBoardL.value = String(state.customBoardL);
    applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    syncDynamicSlidersUI();
    rebuildSceneAndSheet();
  });
}

if (numBoardL) {
  numBoardL.addEventListener('input', () => {
    const raw = parseFloat(numBoardL.value);
    if (Number.isNaN(raw)) return;
    state.customBoardL = clamp(raw, 1000, 4200);
    if (sliderBoardL) sliderBoardL.value = String(state.customBoardL);
    applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    syncDynamicSlidersUI();
    rebuildSceneAndSheet();
  });
}

if (sliderBoardW) {
  sliderBoardW.addEventListener('input', () => {
    state.customBoardW = parseFloat(sliderBoardW.value) || 1000;
    if (numBoardW) numBoardW.value = String(state.customBoardW);
    applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    syncDynamicSlidersUI();
    rebuildSceneAndSheet();
  });
}

if (numBoardW) {
  numBoardW.addEventListener('input', () => {
    const raw = parseFloat(numBoardW.value);
    if (Number.isNaN(raw)) return;
    state.customBoardW = clamp(raw, 500, 2400);
    if (sliderBoardW) sliderBoardW.value = String(state.customBoardW);
    applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    syncDynamicSlidersUI();
    rebuildSceneAndSheet();
  });
}

document.querySelectorAll('#bitFixedButtons [data-bit]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.kerfWidth = parseFloat(btn.getAttribute('data-bit')) || WOODX_CONFIG.defaultBitMm;
    syncKerfDisplay();
    rebuildSceneAndSheet();
  });
});

document.querySelectorAll('#shopBitButtons [data-shop-bit]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.kerfWidth = parseFloat(btn.getAttribute('data-shop-bit')) || WOODX_CONFIG.defaultBitMm;
    syncKerfDisplay();
    rebuildSceneAndSheet();
    buildShopDrawingBlueprint();
  });
});

const shopBitSliderEl = document.getElementById('shopBitSlider');
if (shopBitSliderEl) {
  shopBitSliderEl.addEventListener('input', () => {
    state.kerfWidth = clamp(parseFloat(shopBitSliderEl.value) || 0, 0, 16);
    syncKerfDisplay();
    rebuildSceneAndSheet();
    buildShopDrawingBlueprint();
  });
}

document.querySelectorAll('#cutMethodButtons [data-cut-method]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveCutMethodKey(btn.getAttribute('data-cut-method') || 'shared');
    syncKerfDisplay();
    rebuildSceneAndSheet();
  });
});

document.querySelectorAll('#shopCutMethodButtons [data-shop-cut]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveCutMethodKey(btn.getAttribute('data-shop-cut') || 'shared');
    syncKerfDisplay();
    rebuildSceneAndSheet();
    buildShopDrawingBlueprint();
  });
});

btnToggleLayerExt.addEventListener('click', () => {
  state.showLayerExterior = !state.showLayerExterior;
  btnToggleLayerExt.classList.toggle('active', state.showLayerExterior);
  rebuildSceneAndSheet();
});

btnToggleLayerInt.addEventListener('click', () => {
  state.showLayerInterior = !state.showLayerInterior;
  btnToggleLayerInt.classList.toggle('active', state.showLayerInterior);
  rebuildSceneAndSheet();
});

btnToggleLayerOff.addEventListener('click', () => {
  state.showLayerOffsets = !state.showLayerOffsets;
  btnToggleLayerOff.classList.toggle('active', state.showLayerOffsets);
  rebuildSceneAndSheet();
});

function setArchitecturalCamera() {
  if (state.typology === 'trapezoidTable') {
    camera.position.set(2800, 1850, 2900);
    controls.target.set(0, 380, 0);
  } else if (state.typology === 'curvedWall' || state.typology === 'shelf') {
    camera.position.set(1650, 1250, 2000);
    controls.target.set(0, 720, 0);
  } else if (state.typology === 'tvBench') {
    camera.position.set(1650, 820, 1550);
    controls.target.set(0, 160, 0);
  } else {
    camera.position.set(1450, 1050, 1650);
    controls.target.set(0, 320, 0);
  }
  controls.update();
}

document.querySelectorAll('.type-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.type-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.typology = btn.getAttribute('data-type');
    state.selectedPieceId = null;
    state.zoom2D = 1.0;
    state.pan2D = [0, 0];

    if (state.driveMode === 'board') {
      applyBoardSizeToActiveTypology(state.customBoardL, state.customBoardW);
    }
    buildDynamicSlidersUI();
    rebuildSceneAndSheet();
    setArchitecturalCamera();
  });
});

document.getElementById('btnResetParams').addEventListener('click', () => {
  state.params[state.typology] = JSON.parse(
    JSON.stringify(defaultParamsBackup[state.typology])
  );
  state.zoom2D = 1.0;
  state.pan2D = [0, 0];
  buildDynamicSlidersUI();
  rebuildSceneAndSheet();
});

const btnResetCam = document.getElementById('btnResetCamera');
if (btnResetCam) {
  btnResetCam.addEventListener('click', () => setArchitecturalCamera());
}

// ============================================================================
// SHAREABLE DESIGN LINK GENERATOR & URL STATE RESTORATION
// ============================================================================
function generateShareableURL(openShopPlan = false, overrideBit = null) {
  const url = new URL(window.location.href);
  url.searchParams.set('type', state.typology);
  url.searchParams.set('th', String(state.thickness));
  url.searchParams.set('kerf', String(overrideBit !== null ? overrideBit : state.kerfWidth));
  url.searchParams.set('kmode', state.kerfMode);
  url.searchParams.set('fcomp', state.fitCompMode);
  url.searchParams.set('mat', state.materialMode);
  url.searchParams.set('asm', String(Math.round(state.assembly * 100)));
  if (openShopPlan) {
    url.searchParams.set('shop', '1');
  } else {
    url.searchParams.delete('shop');
  }
  const pObj = state.params[state.typology];
  for (const [k, v] of Object.entries(pObj)) {
    url.searchParams.set(`p_${k}`, String(v));
  }
  return url.toString();
}

let shouldAutoOpenShopFromURL = false;

function loadStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  const t = params.get('type');
  if (t && TYPOLOGY_CONFIG[t]) {
    state.typology = t;
    document.querySelectorAll('.type-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-type') === t);
    });
  }
  const th = parseFloat(params.get('th'));
  if (!Number.isNaN(th) && th >= 12 && th <= 40) {
    state.thickness = th;
    sliderThickness.value = String(th);
    if (numThickness) numThickness.value = String(th);
  }
  const kf = parseFloat(params.get('kerf'));
  if (!Number.isNaN(kf) && kf >= 0 && kf <= 16) {
    state.kerfWidth = Math.round(kf);
  }
  const kmode = params.get('kmode');
  if (kmode === 'full_kerf' || kmode === 'shared') {
    state.kerfMode = kmode;
  }
  const fcomp = params.get('fcomp');
  if (fcomp === 'expand_nominal' || fcomp === 'auto_tighten') {
    state.fitCompMode = fcomp;
  }
  syncKerfDisplay();

  const mat = params.get('mat');
  if (mat) {
    state.materialMode = mat;
    const sel = document.getElementById('selectMaterial');
    if (sel) sel.value = mat;
  }
  state.assembly = 1.0;
  const pObj = state.params[state.typology];
  if (pObj) {
    for (const key of Object.keys(pObj)) {
      const pv = parseFloat(params.get(`p_${key}`));
      if (!Number.isNaN(pv)) {
        pObj[key] = pv;
      }
    }
  }
  if (params.get('shop') === '1') {
    shouldAutoOpenShopFromURL = true;
  }
}

const shareToast = document.getElementById('shareToast');
const shareLinkInput = document.getElementById('shareLinkInput');

function copyAndShowShareToast(urlStr) {
  window.history.replaceState({}, '', urlStr);
  shareLinkInput.value = urlStr;
  shareToast.hidden = false;
  shareLinkInput.select();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(urlStr).catch(() => {});
  }
}

document.getElementById('btnShareLink').addEventListener('click', () => {
  copyAndShowShareToast(generateShareableURL(false));
});

document.getElementById('btnCloseToast').addEventListener('click', () => {
  shareToast.hidden = true;
});

// ============================================================================
// ARCHITECTURAL SHOP DRAWING PLANS, MULTI-PLAN SECTIONS & VECTOR PDF GENERATOR
// ============================================================================
const shopDrawingModal = document.getElementById('shopDrawingModal');
const shopDrawingSheet = document.getElementById('shopDrawingSheet');

function getOrthonormalPieceBasis(piece) {
  const uRaw = piece.assembled.uAxis || piece.assembled.u || [1, 0, 0];
  const vRaw = piece.assembled.vAxis || piece.assembled.v || [0, 1, 0];
  const uVec = new THREE.Vector3(...uRaw).normalize();
  const vVec = new THREE.Vector3(...vRaw).normalize();
  vVec.sub(uVec.clone().multiplyScalar(uVec.dot(vVec))).normalize();
  const wVec = new THREE.Vector3().crossVectors(uVec, vVec).normalize();
  return {
    u: [uVec.x, uVec.y, uVec.z],
    v: [vVec.x, vVec.y, vVec.z],
    w: [wVec.x, wVec.y, wVec.z]
  };
}

function computePiece3DBoundingBoxes(pieces, T) {
  return pieces.map((p, idx) => {
    const pts = p.offsetPoints2D || p.points2D;
    const [cx, cy] = p.compensatedPivot2D || p.assembled.pivot2D;

    const { u, v, w } = getOrthonormalPieceBasis(p);
    const pos = p.compensatedPos3D || p.assembled.pos3D;
    const halfT = T / 2;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    pts.forEach(([px, py]) => {
      const lx = px - cx;
      const ly = py - cy;
      for (const lz of [-halfT, halfT]) {
        const wx = pos[0] + lx * u[0] + ly * v[0] + lz * w[0];
        const wy = pos[1] + lx * u[1] + ly * v[1] + lz * w[1];
        const wz = pos[2] + lx * u[2] + ly * v[2] + lz * w[2];
        if (wx < minX) minX = wx;
        if (wx > maxX) maxX = wx;
        if (wy < minY) minY = wy;
        if (wy > maxY) maxY = wy;
        if (wz < minZ) minZ = wz;
        if (wz > maxZ) maxZ = wz;
      }
    });

    // Also compute top face 3D polygon vertices (lz = +halfT) for accurate oblique projections
    const topLoop3D = pts.map(([px, py]) => {
      const lx = px - cx;
      const ly = py - cy;
      return [
        pos[0] + lx * u[0] + ly * v[0] + halfT * w[0],
        pos[1] + lx * u[1] + ly * v[1] + halfT * w[1],
        pos[2] + lx * u[2] + ly * v[2] + halfT * w[2]
      ];
    });

    return {
      idx,
      numStr: String(idx + 1).padStart(2, '0'),
      piece: p,
      u,
      v,
      w,
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      midX: (minX + maxX) / 2,
      midY: (minY + maxY) / 2,
      midZ: (minZ + maxZ) / 2,
      spanX: maxX - minX,
      spanY: maxY - minY,
      spanZ: maxZ - minZ,
      topLoop3D
    };
  });
}

function getTypologyPlanSectionLevels(typology, summaryDims) {
  const H = summaryDims.height;
  let yA = Math.round(H * 0.78);
  let yB = Math.round(H * 0.48);
  let yC = Math.round(H * 0.20);

  if (typology === 'chair') {
    yA = 560;
    yB = 420;
    yC = 210;
  } else if (typology === 'cabinet') {
    const cabH = state.params.cabinet.cabinetHeight || H;
    const plinthH = Math.round(cabH * 0.30);
    yA = Math.round(plinthH + (cabH - plinthH) * 0.72);
    yB = Math.round(plinthH + (cabH - plinthH) * 0.36);
    yC = Math.round(plinthH * 0.5);
  } else if (typology === 'shelf') {
    const sp = state.params.shelf.tierSpacing || 300;
    yA = Math.min(H - 60, 70 + sp * 3 + 30);
    yB = Math.min(H - 120, 70 + sp * 1 + 40);
    yC = 85;
  } else if (typology === 'stool') {
    yA = Math.round(H * 0.78);
    yB = Math.round(H * (state.params.stool.shelfHeightRatio || 50) / 100);
    yC = Math.round(H * 0.20);
  }

  return {
    yA,
    labelA: `${tStr('planSecA')} (Y = +${yA} MM)`,
    subA: `Y = +${yA} mm`,
    yB,
    labelB: `${tStr('planSecB')} (Y = +${yB} MM)`,
    subB: `Y = +${yB} mm`,
    yC,
    labelC: `${tStr('planSecC')} (Y = +${yC} MM)`,
    subC: `Y = +${yC} mm`
  };
}

function drawSvgCotaH(x1, x2, y, labelText, color = '#C83228', tickDir = 1) {
  if (Math.abs(x2 - x1) < 6) return '';
  const xm = (x1 + x2) / 2;
  const ty = y + (tickDir > 0 ? 11 : -5);
  return `
    <g class="arch-cota-h">
      <line x1="${x1.toFixed(1)}" y1="${(y - 4).toFixed(1)}" x2="${x1.toFixed(1)}" y2="${(y + 4).toFixed(1)}" stroke="${color}" stroke-width="1.3" />
      <line x1="${x2.toFixed(1)}" y1="${(y - 4).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y + 4).toFixed(1)}" stroke="${color}" stroke-width="1.3" />
      <line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="1.3" />
      <text x="${xm.toFixed(1)}" y="${ty.toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="8.8" fill="${color}" text-anchor="middle">${labelText}</text>
    </g>
  `;
}

function drawSvgCotaV(x, y1, y2, labelText, color = '#1B4D89', side = 'left') {
  if (Math.abs(y2 - y1) < 6) return '';
  const ym = (y1 + y2) / 2;
  const tx = side === 'left' ? x - 6 : x + 8;
  return `
    <g class="arch-cota-v">
      <line x1="${(x - 4).toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(x + 4).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${color}" stroke-width="1.3" />
      <line x1="${(x - 4).toFixed(1)}" y1="${y2.toFixed(1)}" x2="${(x + 4).toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="1.3" />
      <line x1="${x.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="1.3" />
      <text x="${tx.toFixed(1)}" y="${ym.toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="8.8" fill="${color}" text-anchor="middle" transform="rotate(-90 ${tx.toFixed(1)} ${ym.toFixed(1)})">${labelText}</text>
    </g>
  `;
}

function buildHorizontalPlanOrSectionSvg(boxes3D, summaryDims, mode, cutY, patternId) {
  const T = state.thickness;
  // Global XZ bounds across all furniture pieces
  let gMinX = Infinity;
  let gMaxX = -Infinity;
  let gMinZ = Infinity;
  let gMaxZ = -Infinity;
  boxes3D.forEach((b) => {
    if (b.minX < gMinX) gMinX = b.minX;
    if (b.maxX > gMaxX) gMaxX = b.maxX;
    if (b.minZ < gMinZ) gMinZ = b.minZ;
    if (b.maxZ > gMaxZ) gMaxZ = b.maxZ;
  });
  if (!Number.isFinite(gMinX)) {
    gMinX = -300;
    gMaxX = 300;
    gMinZ = -250;
    gMaxZ = 250;
  }

  const spanX = Math.max(120, gMaxX - gMinX);
  const spanZ = Math.max(120, gMaxZ - gMinZ);
  const svgW = 380;
  const svgH = 265;
  const padX = 58;
  const padY = 48;
  const scale = Math.min((svgW - padX * 2) / spanX, (svgH - padY * 2) / spanZ);

  const cxWorld = (gMinX + gMaxX) / 2;
  const czWorld = (gMinZ + gMaxZ) / 2;
  const mapX = (wx) => svgW / 2 + (wx - cxWorld) * scale;
  const mapZ = (wz) => svgH / 2 + (wz - czWorld) * scale;

  const xLeft = mapX(gMinX);
  const xRight = mapX(gMaxX);
  const zBack = mapZ(gMinZ);
  const zFront = mapZ(gMaxZ);

  // Filter & sort pieces for this plan/section level
  const visibleBoxes = boxes3D
    .filter((b) => {
      if (mode === 'top') return true;
      // For horizontal section at cutY, include pieces that are sliced by cutY or lie below cutY
      return b.minY <= cutY + 12;
    })
    .sort((a, b) => a.midY - b.midY);

  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="100%" height="245" style="background:#FAF8F3;border:1px solid #D8D3C8;display:block;">
    <defs>
      <pattern id="${patternId}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#141414" stroke-width="1.3" />
      </pattern>
    </defs>
    <!-- Center Axis Lines -->
    <line x1="${mapX(0).toFixed(1)}" y1="14" x2="${mapX(0).toFixed(1)}" y2="${svgH - 14}" stroke="#CFCBC2" stroke-width="0.9" stroke-dasharray="4,3" />
    <line x1="14" y1="${mapZ(0).toFixed(1)}" x2="${svgW - 14}" y2="${mapZ(0).toFixed(1)}" stroke="#CFCBC2" stroke-width="0.9" stroke-dasharray="4,3" />
    <text x="${svgW / 2}" y="${svgH - 5}" font-family="JetBrains Mono" font-size="8" fill="#666" text-anchor="middle">FRONT FACE (+Z) ▼ · REAR FACE (-Z) ▲</text>
  `;

  // Draw pieces below the cut plane first, then sectioned pieces on top
  const belowPieces = [];
  const cutPieces = [];
  visibleBoxes.forEach((b) => {
    const isCut = mode !== 'top' && b.minY <= cutY + 4 && b.maxY >= cutY - 4;
    if (isCut) cutPieces.push(b);
    else belowPieces.push(b);
  });

  const renderPlanPiece = (b, isCut) => {
    const rx = mapX(b.minX);
    const rz = mapZ(b.minZ);
    const rw = Math.max(2.5, (b.maxX - b.minX) * scale);
    const rh = Math.max(2.5, (b.maxZ - b.minZ) * scale);
    const isSel = state.selectedPieceId === b.piece.id;
    const strokeCol = isSel ? '#C83228' : '#141414';
    const strokeW = isSel ? '2.8' : isCut ? '2' : '1.2';

    let out = `<g class="arch-svg-piece" data-piece-id="${b.piece.id}" style="cursor:pointer;">`;
    if (isCut) {
      out += `<rect x="${rx.toFixed(1)}" y="${rz.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${isSel ? '#FFD599' : b.piece.color}" fill-opacity="${isSel ? '0.88' : '0.58'}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
      out += `<rect x="${rx.toFixed(1)}" y="${rz.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="url(#${patternId})" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
    } else {
      const op = isSel ? 0.78 : mode === 'top' ? 0.36 : 0.22;
      out += `<rect x="${rx.toFixed(1)}" y="${rz.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${isSel ? '#FFD599' : b.piece.color}" fill-opacity="${op}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
    }

    if (rw > 18 && rh > 12) {
      const tx = rx + rw / 2;
      const ty = rz + rh / 2 + 3;
      out += `<rect x="${(tx - 11).toFixed(1)}" y="${(ty - 9).toFixed(1)}" width="22" height="12" fill="${isSel ? '#C83228' : '#FFFFFF'}" fill-opacity="0.94" stroke="#141414" stroke-width="0.9" />`;
      out += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="8" fill="${isSel ? '#FFFFFF' : '#141414'}" text-anchor="middle">#${b.numStr}</text>`;
    } else if (isCut && (rw > 22 || rh > 22)) {
      const tx = rx + rw / 2;
      const ty = rz + rh / 2 + 2.5;
      out += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="7.5" fill="#C83228" text-anchor="middle">#${b.numStr}</text>`;
    }
    out += `</g>`;
    return out;
  };

  belowPieces.forEach((b) => {
    s += renderPlanPiece(b, false);
  });
  cutPieces.forEach((b) => {
    s += renderPlanPiece(b, true);
  });

  // Overall Exterior Plan Width (W) and Depth (D) Cotas
  s += drawSvgCotaH(xLeft, xRight, zBack - 16, `W: ${Math.round(spanX)} mm`, '#C83228', -1);
  s += drawSvgCotaV(xLeft - 16, zBack, zFront, `D: ${Math.round(spanZ)} mm`, '#1B4D89', 'left');

  // Interior / Typology-Specific Horizontal Plan Section Cotas
  if (state.typology === 'cabinet') {
    const netInW = Math.round(spanX - 2 * T);
    const bayW = Math.round((spanX - 3 * T) / 2);
    const recess = state.params.cabinet.shelfRecess || 80;
    s += drawSvgCotaH(mapX(gMinX + T), mapX(-T / 2), zFront + 15, `BAY L: ${bayW} mm`, '#1E6B45', 1);
    s += drawSvgCotaH(mapX(T / 2), mapX(gMaxX - T), zFront + 15, `BAY R: ${bayW} mm`, '#1E6B45', 1);
    if (mode === 'secA') {
      s += `<text x="${svgW - 10}" y="18" font-family="JetBrains Mono" font-weight="700" font-size="8" fill="#1E6B45" text-anchor="end">DOOR INSET: 25mm · REAR BRACE #11</text>`;
    } else if (mode === 'secB') {
      s += `<text x="${svgW - 10}" y="18" font-family="JetBrains Mono" font-weight="700" font-size="8" fill="#1E6B45" text-anchor="end">SHELF SETBACK: -${recess}mm · DOOR 25mm</text>`;
    } else if (mode === 'secC') {
      s += `<text x="${svgW - 10}" y="18" font-family="JetBrains Mono" font-weight="700" font-size="8" fill="#1E6B45" text-anchor="end">PLINTH SPAN: ${netInW}mm · REAR RAIL #12</text>`;
    }
  } else if (state.typology === 'shelf') {
    const nFins = state.params.shelf.uprightPairs * 2;
    const nBays = nFins - 1;
    const seg = boxes3D.find((b) => b.piece.id.startsWith('shelf_'));
    const baySpan = seg ? Math.round(seg.spanX) : Math.round((spanX - nFins * T) / nBays);
    s += drawSvgCotaH(xLeft, xRight, zFront + 15, `${nBays} BAYS × ${baySpan} mm + ${nFins} FINS (${T}mm)`, '#1E6B45', 1);
  } else if (state.typology === 'chair') {
    const netSeatW = Math.round(spanX - 2 * T);
    s += drawSvgCotaH(mapX(gMinX + T), mapX(gMaxX - T), zFront + 15, `INNER SEAT SPAN: ${netSeatW} mm`, '#1E6B45', 1);
    if (mode === 'secB') {
      s += `<text x="${svgW - 10}" y="18" font-family="JetBrains Mono" font-weight="700" font-size="8" fill="#1E6B45" text-anchor="end">TENON WIDTH: ${state.params.chair.toothWidth} mm · T=${T}mm</text>`;
    }
  } else {
    const netIn = Math.round(spanX - 2 * T);
    if (netIn > 40) {
      s += drawSvgCotaH(mapX(gMinX + T), mapX(gMaxX - T), zFront + 15, `CORE SPAN: ${netIn} mm (T=${T}mm)`, '#1E6B45', 1);
    }
  }

  // If Top Plan view, draw section cut lines D-D (Longitudinal) and E-E (Transversal)
  if (mode === 'top') {
    const yMidZ = mapZ(0);
    const xMidX = mapX(0);
    s += `
      <line x1="${(xLeft - 10).toFixed(1)}" y1="${yMidZ.toFixed(1)}" x2="${(xRight + 10).toFixed(1)}" y2="${yMidZ.toFixed(1)}" stroke="#C83228" stroke-width="1.2" stroke-dasharray="6,3" />
      <text x="${(xRight + 13).toFixed(1)}" y="${(yMidZ + 3).toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="8.5" fill="#C83228">D-D</text>
      <line x1="${xMidX.toFixed(1)}" y1="${(zBack - 8).toFixed(1)}" x2="${xMidX.toFixed(1)}" y2="${(zFront + 8).toFixed(1)}" stroke="#1B4D89" stroke-width="1.2" stroke-dasharray="6,3" />
      <text x="${(xMidX + 4).toFixed(1)}" y="${(zFront + 14).toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="8.5" fill="#1B4D89">E-E</text>
    `;
  }

  s += `</svg>`;
  return s;
}

function buildVerticalSectionSvg(boxes3D, summaryDims, planeMode, levels, patternId) {
  const T = state.thickness;
  // planeMode === 'front_DD' (XY longitudinal section) or 'side_EE' (ZY cross-section at X = 0)
  const isFront = planeMode === 'front_DD' || planeMode === 'front_CC';
  let gMinH = Infinity;
  let gMaxH = -Infinity;
  let gMinY = 0;
  let gMaxY = -Infinity;

  boxes3D.forEach((b) => {
    const hMin = isFront ? b.minX : b.minZ;
    const hMax = isFront ? b.maxX : b.maxZ;
    if (hMin < gMinH) gMinH = hMin;
    if (hMax > gMaxH) gMaxH = hMax;
    if (b.maxY > gMaxY) gMaxY = b.maxY;
  });
  if (!Number.isFinite(gMinH)) {
    gMinH = -300;
    gMaxH = 300;
    gMaxY = 750;
  }

  const spanH = Math.max(120, gMaxH - gMinH);
  const spanY = Math.max(120, gMaxY - gMinY);
  const svgW = 540;
  const svgH = 290;
  const padX = 82;
  const padY = 46;
  const scale = Math.min((svgW - padX * 2) / spanH, (svgH - padY * 2) / spanY);

  const chWorld = (gMinH + gMaxH) / 2;
  const mapH = (wh) => svgW / 2 + (wh - chWorld) * scale;
  const floorY = svgH - 36;
  const mapY = (wy) => floorY - wy * scale;

  const hLeft = mapH(gMinH);
  const hRight = mapH(gMaxH);
  const yTop = mapY(gMaxY);

  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="100%" height="275" style="background:#FAF8F3;border:1px solid #D8D3C8;display:block;">
    <defs>
      <pattern id="${patternId}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#141414" stroke-width="1.3" />
      </pattern>
    </defs>
    <!-- Floor Datum Line -->
    <line x1="24" y1="${floorY}" x2="${svgW - 24}" y2="${floorY}" stroke="#141414" stroke-width="2" />
    <text x="28" y="${floorY + 13}" font-family="JetBrains Mono" font-weight="700" font-size="8.5" fill="#555">FLOOR DATUM ±0.00 MM</text>
  `;

  // Sort pieces back-to-front so foreground/sectioned parts draw cleanly
  const sorted = [...boxes3D].sort((a, b) =>
    isFront ? a.midZ - b.midZ : a.midX - b.midX
  );

  sorted.forEach((b) => {
    const isDoorInLongSection =
      isFront &&
      state.typology === 'cabinet' &&
      (b.piece.id === 'cab_door_l' || b.piece.id === 'cab_door_r');

    const isSliced =
      isFront
        ? b.minZ <= 5 && b.maxZ >= -5 && !isDoorInLongSection
        : b.minX <= 5 && b.maxX >= -5;

    const rx = mapH(isFront ? b.minX : b.minZ);
    const ry = mapY(b.maxY);
    const rw = Math.max(2.5, (isFront ? b.spanX : b.spanZ) * scale);
    const rh = Math.max(2.5, b.spanY * scale);
    const isSel = state.selectedPieceId === b.piece.id;
    const strokeCol = isSel ? '#C83228' : '#141414';
    const strokeW = isSel ? '2.8' : isSliced ? '2' : '1.2';

    if (isDoorInLongSection) {
      // Draw closed cabinet doors in phantom dashed outline so interior shelves & central partition are 100% visible!
      s += `<g class="arch-svg-piece" data-piece-id="${b.piece.id}" style="cursor:pointer;">
        <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="none" stroke="${isSel ? '#C83228' : '#808080'}" stroke-width="${isSel ? '2.2' : '1.2'}" stroke-dasharray="5,4" />
      </g>`;
      return;
    }

    const isObliqueSide =
      !isFront &&
      Math.abs(b.w[1]) > 0.15 &&
      Math.abs(b.w[2]) > 0.15;

    s += `<g class="arch-svg-piece" data-piece-id="${b.piece.id}" style="cursor:pointer;">`;
    if (isObliqueSide) {
      const polyPts = b.topLoop3D
        .map((pt) => `${mapH(pt[2]).toFixed(1)},${mapY(pt[1]).toFixed(1)}`)
        .join(' ');
      s += `<polygon points="${polyPts}" fill="${isSel ? '#FFD599' : b.piece.color}" fill-opacity="${isSel ? '0.88' : '0.6'}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
      s += `<polygon points="${polyPts}" fill="url(#${patternId})" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
    } else if (isSliced) {
      s += `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${isSel ? '#FFD599' : b.piece.color}" fill-opacity="${isSel ? '0.88' : '0.55'}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
      s += `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="url(#${patternId})" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
    } else {
      s += `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${isSel ? '#FFD599' : b.piece.color}" fill-opacity="${isSel ? '0.78' : '0.24'}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
    }

    if (rw > 18 && rh > 12) {
      const tx = rx + rw / 2;
      const ty = ry + rh / 2 + 3;
      s += `<rect x="${(tx - 11).toFixed(1)}" y="${(ty - 9).toFixed(1)}" width="22" height="12" fill="${isSel ? '#C83228' : '#FFFFFF'}" fill-opacity="0.94" stroke="#141414" stroke-width="0.9" />`;
      s += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="8" fill="${isSel ? '#FFFFFF' : '#141414'}" text-anchor="middle">#${b.numStr}</text>`;
    }
    s += `</g>`;
  });

  // Draw Horizontal Plan Section Cut Datum Lines A-A, B-B, and C-C across both vertical sections!
  [
    { yVal: levels.yA, tag: 'A-A', col: '#1E6B45' },
    { yVal: levels.yB, tag: 'B-B', col: '#C83228' },
    { yVal: levels.yC, tag: 'C-C', col: '#8C674B' }
  ].forEach((lv) => {
    if (typeof lv.yVal === 'number' && lv.yVal > 10 && lv.yVal < gMaxY) {
      const py = mapY(lv.yVal);
      s += `
        <line x1="${(hLeft - 20).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(hRight + 20).toFixed(1)}" y2="${py.toFixed(1)}" stroke="${lv.col}" stroke-width="1.2" stroke-dasharray="6,3" />
        <rect x="${(hRight + 22).toFixed(1)}" y="${(py - 6.5).toFixed(1)}" width="56" height="13" fill="${lv.col}" />
        <text x="${(hRight + 50).toFixed(1)}" y="${(py + 3).toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="7.8" fill="#FFFFFF" text-anchor="middle">${lv.tag} +${lv.yVal}</text>
      `;
    }
  });

  // Overall Horizontal & Vertical Dimension Cotas
  const hLabel = isFront
    ? `TOTAL WIDTH W: ${Math.round(spanH)} mm`
    : `TOTAL DEPTH D: ${Math.round(spanH)} mm`;
  s += drawSvgCotaH(hLeft, hRight, yTop - 16, hLabel, '#C83228', -1);
  s += drawSvgCotaV(hLeft - 22, yTop, floorY, `H: ${Math.round(spanY)} mm`, '#1B4D89', 'left');

  // Additional Typology-Specific Vertical & Internal Section Cotas
  if (state.typology === 'cabinet') {
    const cabH = Math.round(spanY);
    const plinthH = Math.round(cabH * 0.30);
    const midShelfY = Math.round(plinthH + (cabH - plinthH) * 0.52);
    if (isFront) {
      const bayW = Math.round((spanH - 3 * T) / 2);
      s += drawSvgCotaH(mapH(gMinH + T), mapH(-T / 2), floorY + 16, `LEFT BAY: ${bayW} mm`, '#1E6B45', 1);
      s += drawSvgCotaH(mapH(T / 2), mapH(gMaxH - T), floorY + 16, `RIGHT BAY: ${bayW} mm`, '#1E6B45', 1);
      s += drawSvgCotaV(hLeft - 8, mapY(plinthH), floorY, `PLINTH ${plinthH}`, '#1E6B45', 'left');
    } else {
      const recess = state.params.cabinet.shelfRecess || 80;
      const shelfD = Math.round(spanH - recess);
      s += drawSvgCotaH(hLeft, mapH(gMaxH - recess), floorY + 16, `SHELF D: ${shelfD} mm (-${recess}mm RECESS)`, '#1E6B45', 1);
      s += `<text x="${svgW - 14}" y="${floorY + 25}" font-family="JetBrains Mono" font-weight="700" font-size="8.5" fill="#C83228" text-anchor="end">FRONT DOOR RECESSED 25 MM INSIDE FRAME · SHELF TIER +${midShelfY} MM</text>`;
    }
  } else if (state.typology === 'shelf') {
    const sp = state.params.shelf.tierSpacing || 300;
    s += drawSvgCotaV(hLeft - 8, mapY(70 + sp), mapY(70), `PITCH ${sp}`, '#1E6B45', 'left');
    if (isFront) {
      const nFins = state.params.shelf.uprightPairs * 2;
      const seg = boxes3D.find((b) => b.piece.id.startsWith('shelf_'));
      const bayW = seg ? Math.round(seg.spanX) : Math.round((spanH - nFins * T) / (nFins - 1));
      s += drawSvgCotaH(mapH(gMinH + T), mapH(gMinH + T + bayW), floorY + 16, `CLEAR BAY: ${bayW} mm`, '#1E6B45', 1);
    }
  } else if (state.typology === 'chair') {
    s += drawSvgCotaV(hLeft - 8, mapY(420), floorY, `SEAT 420 mm`, '#1E6B45', 'left');
    if (!isFront) {
      s += `<text x="${svgW - 14}" y="${floorY + 24}" font-family="JetBrains Mono" font-weight="700" font-size="8.5" fill="#1E6B45" text-anchor="end">MORTISE &amp; TENON LOCK AT Y=420 MM · RECLINE ${state.params.chair.reclineDeg}°</text>`;
    }
  } else if (typeof summaryDims.primaryHeight === 'number' && summaryDims.primaryHeight < spanY) {
    s += drawSvgCotaV(hLeft - 8, mapY(summaryDims.primaryHeight), floorY, `${summaryDims.primaryHeight} mm`, '#1E6B45', 'left');
  }

  s += `</svg>`;
  return s;
}

function buildArchitecturalPlansAndSectionsHtml(pieces, summaryDims, cfg, T, K, relOffset) {
  const boxes3D = computePiece3DBoundingBoxes(pieces, T);
  const levels = getTypologyPlanSectionLevels(state.typology, summaryDims);

  const svgTopPlan = buildHorizontalPlanOrSectionSvg(boxes3D, summaryDims, 'top', summaryDims.height + 50, 'hatchTop');
  const svgPlanSecA = buildHorizontalPlanOrSectionSvg(boxes3D, summaryDims, 'secA', levels.yA, 'hatchSecA');
  const svgPlanSecB = buildHorizontalPlanOrSectionSvg(boxes3D, summaryDims, 'secB', levels.yB, 'hatchSecB');
  const svgPlanSecC = buildHorizontalPlanOrSectionSvg(boxes3D, summaryDims, 'secC', levels.yC, 'hatchSecC');

  const svgLongSecDD = buildVerticalSectionSvg(boxes3D, summaryDims, 'front_DD', levels, 'hatchSecDD');
  const svgCrossSecEE = buildVerticalSectionSvg(boxes3D, summaryDims, 'side_EE', levels, 'hatchSecEE');

  return `
    <div class="arch-plans-wrap">
      <div class="shop-view-title">
        <span>02 // ${tStr('planTop')} &amp; A-A / B-B / C-C (MM)</span>
        <span>${summaryDims.width} × ${summaryDims.depth} MM</span>
      </div>
      <div class="arch-plans-4col">
        <div class="arch-plan-cell">
          <div class="arch-plan-cell-head">
            <span class="arch-plan-badge">02.1 // ${tStr('planTop')}</span>
            <span class="arch-plan-cut-tag">+Y</span>
          </div>
          ${svgTopPlan}
        </div>

        <div class="arch-plan-cell">
          <div class="arch-plan-cell-head">
            <span class="arch-plan-badge">02.2 // ${levels.labelA}</span>
            <span class="arch-plan-cut-tag">Y = +${levels.yA} MM</span>
          </div>
          ${svgPlanSecA}
        </div>

        <div class="arch-plan-cell">
          <div class="arch-plan-cell-head">
            <span class="arch-plan-badge">02.3 // ${levels.labelB}</span>
            <span class="arch-plan-cut-tag">Y = +${levels.yB} MM</span>
          </div>
          ${svgPlanSecB}
        </div>

        <div class="arch-plan-cell">
          <div class="arch-plan-cell-head">
            <span class="arch-plan-badge">02.4 // ${levels.labelC}</span>
            <span class="arch-plan-cut-tag">Y = +${levels.yC} MM</span>
          </div>
          ${svgPlanSecC}
        </div>
      </div>

      <div class="shop-view-title">
        <span>03 // ${tStr('vertSecD')} &amp; ${tStr('vertSecE')} (MM)</span>
        <span>T = ${T} MM</span>
      </div>
      <div class="arch-sections-2col">
        <div class="arch-plan-cell">
          <div class="arch-plan-cell-head">
            <span class="arch-plan-badge">03.1 // ${tStr('vertSecD')}</span>
            <span class="arch-plan-cut-tag">${summaryDims.width} × ${summaryDims.height} MM</span>
          </div>
          ${svgLongSecDD}
        </div>

        <div class="arch-plan-cell">
          <div class="arch-plan-cell-head">
            <span class="arch-plan-badge">03.2 // ${tStr('vertSecE')}</span>
            <span class="arch-plan-cut-tag">${summaryDims.depth} × ${summaryDims.height} MM</span>
          </div>
          ${svgCrossSecEE}
        </div>
      </div>
    </div>
  `;
}

function buildShopDrawing2DSvg(pieces, L, W, cnc) {
  const pad = Math.max(190, Math.round(Math.max(L, W) * 0.085));
  const vbX = -L / 2 - pad;
  const vbY = -W / 2 - pad;
  const vbW = L + pad * 2;
  const vbH = W + pad * 2;
  const fontScale = clamp(Math.max(L, W) / 2440, 0.65, 1.45);
  const cotaFont = Math.round(30 * fontScale);
  const badgeFont = Math.round(22 * fontScale);
  const dimFont = Math.round(16 * fontScale);

  // Full-width large cutting plan SVG (560px tall!) with ALL part dimensions and outer cotas
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" width="100%" height="560" style="background:#FAF8F3;border:1.5px solid #141414;">`;

  // Top & Left Overall Board Dimension Cotas (L mm & W mm)
  s += `
    <g fill="#141414" font-family="JetBrains Mono" font-size="${cotaFont}" font-weight="700" text-anchor="middle">
      <line x1="${-L / 2}" y1="${-W / 2 - 22}" x2="${-L / 2}" y2="${-W / 2 - 96}" stroke="#141414" stroke-width="3.5" />
      <line x1="${L / 2}" y1="${-W / 2 - 22}" x2="${L / 2}" y2="${-W / 2 - 96}" stroke="#141414" stroke-width="3.5" />
      <line x1="${-L / 2}" y1="${-W / 2 - 64}" x2="${L / 2}" y2="${-W / 2 - 64}" stroke="#141414" stroke-width="4" />
      <rect x="${-190 * fontScale}" y="${-W / 2 - 92}" width="${380 * fontScale}" height="${50 * fontScale}" fill="#FAF8F3" />
      <text x="0" y="${-W / 2 - 56}">${L} MM</text>

      <line x1="${-L / 2 - 22}" y1="${-W / 2}" x2="${-L / 2 - 96}" y2="${-W / 2}" stroke="#141414" stroke-width="3.5" />
      <line x1="${-L / 2 - 22}" y1="${W / 2}" x2="${-L / 2 - 96}" y2="${W / 2}" stroke="#141414" stroke-width="3.5" />
      <line x1="${-L / 2 - 64}" y1="${-W / 2}" x2="${-L / 2 - 64}" y2="${W / 2}" stroke="#141414" stroke-width="4" />
      <g transform="translate(${-L / 2 - 74}, 0) rotate(-90)">
        <rect x="${-160 * fontScale}" y="${-28 * fontScale}" width="${320 * fontScale}" height="${44 * fontScale}" fill="#FAF8F3" />
        <text x="0" y="6">${W} MM</text>
      </g>
    </g>
  `;

  // Stock Sheet outline
  s += `<rect x="${-L / 2}" y="${-W / 2}" width="${L}" height="${W}" fill="#FFFFFF" stroke="#141414" stroke-width="6" />`;

  // Offset Piece Polygons with FULL DIMENSIONS on every single piece!
  pieces.forEach((p, idx) => {
    const pts = p.offsetPoints2D || p.points2D;
    const holes = p.offsetHoles2D || p.holes2D;
    const d = pointsToSvgPath(pts, holes);
    const xs = pts.map((pt) => pt[0]);
    const ys = pts.map((pt) => -pt[1]);
    const pMinX = Math.min(...xs);
    const pMaxX = Math.max(...xs);
    const pMinY = Math.min(...ys);
    const pMaxY = Math.max(...ys);
    const cx = (pMinX + pMaxX) / 2;
    const cy = (pMinY + pMaxY) / 2;
    const boxSpanX = pMaxX - pMinX;
    const boxSpanY = pMaxY - pMinY;
    const [offW, offH] = p.offsetBox || p.nominalBox || [boxSpanX, boxSpanY];
    const numStr = String(idx + 1).padStart(2, '0');

    s += `<path d="${d}" fill="${p.color}" fill-opacity="0.20" stroke="#1E6B45" stroke-width="2.5" stroke-dasharray="10,5" fill-rule="evenodd" />`;

    // Internal edge dimension guides inside larger parts
    if (boxSpanX > 150 && boxSpanY > 110) {
      s += `<line x1="${(pMinX + 12).toFixed(1)}" y1="${(pMaxY - 14).toFixed(1)}" x2="${(pMaxX - 12).toFixed(1)}" y2="${(pMaxY - 14).toFixed(1)}" stroke="#555" stroke-width="1.5" stroke-dasharray="4,4" />`;
      s += `<line x1="${(pMinX + 14).toFixed(1)}" y1="${(pMinY + 12).toFixed(1)}" x2="${(pMinX + 14).toFixed(1)}" y2="${(pMaxY - 12).toFixed(1)}" stroke="#555" stroke-width="1.5" stroke-dasharray="4,4" />`;
    }

    const isCompact = boxSpanX < 180 || boxSpanY < 85;
    const bW = isCompact ? Math.max(76, 86 * fontScale) : Math.max(145, 165 * fontScale);
    const bH = isCompact ? Math.max(42, 46 * fontScale) : Math.max(54, 60 * fontScale);
    const fNum = isCompact ? Math.round(badgeFont * 0.78) : badgeFont;
    const fDim = isCompact ? Math.round(dimFont * 0.78) : dimFont;

    s += `<rect x="${(cx - bW / 2).toFixed(1)}" y="${(cy - bH / 2).toFixed(1)}" width="${bW.toFixed(1)}" height="${bH.toFixed(1)}" fill="rgba(255,255,255,0.94)" stroke="#141414" stroke-width="2.2" />`;
    s += `<text x="${cx.toFixed(1)}" y="${(cy - bH * 0.10).toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="${fNum}" text-anchor="middle" fill="#141414">#${numStr}</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${(cy + bH * 0.30).toFixed(1)}" font-family="JetBrains Mono" font-weight="700" font-size="${fDim}" text-anchor="middle" fill="#C83228">${Math.round(offW)}×${Math.round(offH)}</text>`;
  });

  // Layer 03: Exterior Perimeter Cut Lines
  cnc.exteriorPolylines.forEach((chain) => {
    s += `<path d="${openPolylineToSvgPath(chain)}" fill="none" stroke="#1B4D89" stroke-width="5.5" />`;
  });

  // Layer 01: Shared Interior Single-Pass Cut Lines
  cnc.interiorSharedPolylines.forEach((chain) => {
    s += `<path d="${openPolylineToSvgPath(chain)}" fill="none" stroke="#C83228" stroke-width="4.5" />`;
  });

  // Layer 02: Interior Holes
  cnc.interiorHoleLoops.forEach(({ pts }) => {
    s += `<path d="${pointsToSvgPath(pts, null)}" fill="none" stroke="#008844" stroke-width="4.5" stroke-dasharray="8,4" />`;
  });

  s += `</svg>`;
  return s;
}

function buildShopDrawingBlueprint(cachedSnapshot3D = null) {
  const L = state.sheetL;
  const W = state.sheetW;
  const T = state.thickness;
  const K = state.kerfWidth;
  const pieces = currentPiecesData;
  const summaryDims = currentSummaryDims;
  const cfg = TYPOLOGY_CONFIG[state.typology];
  const dict = I18N[state.lang] || I18N.en;
  const tabTitle = (dict.tabs && dict.tabs[state.typology]) || cfg.title;
  const cnc = currentCncAnalysis || buildCncFabricationAnalysis(pieces, L, W, K, state.kerfMode);

  let snapshotAssembled3D = cachedSnapshot3D || '';
  if (!snapshotAssembled3D) {
    try {
      state.assembly = 1.0;
      render3DFurniture(pieces);
      renderer.render(scene, camera);
      snapshotAssembled3D = renderer.domElement.toDataURL('image/png');
    } catch (_) {
      snapshotAssembled3D = '';
    }
  }

  const cutKey = getActiveCutMethodKey();
  const relOffset =
    cutKey === 'nominal'
      ? 0
      : cutKey === 'full_kerf'
      ? K
      : K / 2;
  const cutMethodLabel =
    cutKey === 'nominal'
      ? tStr('cutNominal')
      : cutKey === 'full_kerf'
      ? tStr('cutOffset')
      : tStr('cutShared');

  const nomW = summaryDims.nomWidth || summaryDims.width;
  const nomD = summaryDims.nomDepth || summaryDims.depth;
  const nomH = summaryDims.nomHeight || summaryDims.height;

  const svg2DPlan = buildShopDrawing2DSvg(pieces, L, W, cnc);
  const archPlansAndSectionsHtml = buildArchitecturalPlansAndSectionsHtml(
    pieces,
    summaryDims,
    cfg,
    T,
    K,
    relOffset
  );

  const rowsHtml = pieces
    .map((p, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const [pNomW, pNomH] = p.nominalBox || [0, 0];
      const [offW, offH] = p.offsetBox || [0, 0];
      return `
        <tr>
          <td><strong>#${num}</strong></td>
          <td><span style="display:inline-block;width:10px;height:10px;background:${p.color};border:1px solid #141414;margin-right:6px;"></span><strong>${p.name}</strong></td>
          <td>${Math.round(pNomW)} × ${Math.round(pNomH)} × ${T} mm</td>
          <td><strong>${offW.toFixed(1)} × ${offH.toFixed(1)} × ${T} mm</strong></td>
        </tr>
      `;
    })
    .join('');

  shopDrawingSheet.innerHTML = `
    <div class="shop-header-banner">
      <div class="shop-banner-main">
        <h2>WOOD-X // ${tabTitle.toUpperCase()}</h2>
        <p style="margin-top:4px;color:#141414;">
          <strong>${summaryDims.width} × ${summaryDims.depth} × ${summaryDims.height} mm</strong>
          <span style="margin-left:10px;color:#666;">(NOMINAL: ${nomW} × ${nomD} × ${nomH} mm · ${tStr('jointFitOk')})</span>
        </p>
      </div>
      <div class="shop-banner-specs">
        <div class="shop-spec-cell">
          <span>${tStr('boardLbl').toUpperCase()}</span>
          <strong>${L} × ${W} × ${T} mm</strong>
        </div>
        <div class="shop-spec-cell">
          <span>${tStr('bitOffset').toUpperCase()} &amp; ${tStr('cutMethod').toUpperCase()}</span>
          <strong>${K.toFixed(0)} mm (-${relOffset.toFixed(0)} mm) · ${cutMethodLabel}</strong>
        </div>
      </div>
    </div>

    <!-- FULL-WIDTH LARGE 2D CUTTING PLAN WITH ALL DIMENSIONS -->
    <div class="shop-view-box" style="margin-bottom:16px;">
      <div class="shop-view-title">
        <span>01 // ${tStr('boardPlan')} — ALL PART DIMENSIONS (MM)</span>
        <span>${L} × ${W} × ${T} MM (${pieces.length} PARTS)</span>
      </div>
      <div class="shop-view-body" style="padding:10px;">
        ${svg2DPlan}
      </div>
    </div>

    <div class="shop-view-box" style="margin-bottom:16px;">
      <div class="shop-view-title">
        <span>01.B // ${tStr('iso3D')}</span>
        <span>${summaryDims.width} × ${summaryDims.depth} × ${summaryDims.height} MM</span>
      </div>
      <div class="shop-view-body" style="padding:10px;">
        ${
          snapshotAssembled3D
            ? `<img src="${snapshotAssembled3D}" alt="3D View" class="shop-3d-snapshot" style="max-height:300px;" />`
            : ''
        }
      </div>
    </div>

    ${archPlansAndSectionsHtml}

    <div class="shop-table-wrap">
      <div class="shop-view-title">
        <span>04 // ${tStr('cutList')}</span>
        <span>MM</span>
      </div>
      <table class="shop-table">
        <thead>
          <tr>
            <th>${tStr('partCol')}</th>
            <th>${tStr('nameCol')}</th>
            <th>${tStr('nomCol')}</th>
            <th>${tStr('finCol')}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
  `;
  return snapshotAssembled3D;
}

function openShopDrawingModal() {
  syncKerfDisplay();
  buildShopDrawingBlueprint();
  shopDrawingModal.hidden = false;
}

document.getElementById('btnOpenShopDrawing').addEventListener('click', () => {
  openShopDrawingModal();
});

document.getElementById('btnCloseShopModal').addEventListener('click', () => {
  shopDrawingModal.hidden = true;
});

const btnShareShopLinkEl = document.getElementById('btnShareShopLink');
if (btnShareShopLinkEl) {
  btnShareShopLinkEl.addEventListener('click', () => {
    copyAndShowShareToast(generateShareableURL(true));
  });
}

const btnShopDownloadDXFEl = document.getElementById('btnShopDownloadDXF');
if (btnShopDownloadDXFEl) {
  btnShopDownloadDXFEl.addEventListener('click', () => {
    downloadCurrentDxfFile();
  });
}

document.getElementById('btnPrintShopPDF').addEventListener('click', () => {
  buildShopDrawingBlueprint();
  window.print();
});

function downloadShopDrawingHtmlFile() {
  const baseSnapshot3D = buildShopDrawingBlueprint();
  const cfg = TYPOLOGY_CONFIG[state.typology];
  const savedKerf = state.kerfWidth;
  const savedCutKey = getActiveCutMethodKey();
  const cutMethods = ['shared', 'full_kerf', 'nominal'];

  // Pre-build complete interactive sheet HTML (2D board SVG + 4 plan sections + 2 vertical sections + parts table)
  // AND 1:1 CNC DXF files for every combination of Bit (6, 10, 12 mm) x Cut Method (shared, full_kerf, nominal)
  // so the factory can switch BOTH the CNC Bit and the Cutting Method live inside this single HTML file!
  const factoryPackages = {};
  for (const bitVal of WOODX_CONFIG.allowedBitsMm) {
    for (const cKey of cutMethods) {
      state.kerfWidth = bitVal;
      setActiveCutMethodKey(cKey);
      rebuildSceneAndSheet();
      buildShopDrawingBlueprint(baseSnapshot3D);
      const { dxf, filename } = generateCurrentDxfContentAndFilename();
      const pkgKey = `${bitVal}_${cKey}`;
      factoryPackages[pkgKey] = {
        bit: bitVal,
        cutMethod: cKey,
        dxfFilename: filename,
        dxfContent: dxf,
        sheetHtml: shopDrawingSheet.innerHTML
      };
    }
  }

  // Restore original state
  state.kerfWidth = savedKerf;
  setActiveCutMethodKey(savedCutKey);
  syncKerfDisplay();
  rebuildSceneAndSheet();
  buildShopDrawingBlueprint(baseSnapshot3D);

  const studioEditUrl = generateShareableURL(false);
  const embeddedPackagesJson = JSON.stringify(factoryPackages).replace(/<\//g, '<\\/');

  const standaloneHtml = `<!DOCTYPE html>
<html lang="${state.lang}">
<head>
  <meta charset="UTF-8" />
  <title>WOOD-X Interactive Factory Blueprint & DXF — ${cfg.title} (${state.sheetL}x${state.sheetW}mm)</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; background: #F5F1E8; color: #141414; margin: 20px; }
    .print-bar { max-width: 1290px; margin: 0 auto 14px; display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; align-items: center; background: #141414; color: #FFF; padding: 10px 16px; font-family: 'JetBrains Mono', monospace; font-size: 11.5px; }
    .print-bar-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .bit-group { display: inline-flex; background: #262626; border: 1px solid #555; }
    .bit-btn { background: transparent; color: #DDD; border: none; padding: 6px 10px; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; cursor: pointer; }
    .bit-btn.active { background: #1E6B45; color: #FFF; }
    .print-btn { background: #B38B6D; color: #141414; border: none; padding: 7px 14px; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-block; }
    .dxf-btn { background: #C83228; color: #FFF; border: none; padding: 7px 14px; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; cursor: pointer; }
    .studio-btn { background: #2B2B2B; color: #FFF; border: 1px solid #666; padding: 6px 12px; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-decoration: none; }
    .shop-sheet { background: #FFF; border: 2px solid #141414; padding: 22px; max-width: 1290px; margin: 0 auto; }
    .shop-header-banner { display: grid; grid-template-columns: 1.5fr 1fr; border: 1.5px solid #141414; margin-bottom: 16px; }
    .shop-banner-main { padding: 12px 16px; border-right: 1.5px solid #141414; }
    .shop-banner-main h2 { margin: 0; font-size: 18px; }
    .shop-banner-main p { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #555; margin: 4px 0 0; }
    .shop-banner-specs { display: grid; grid-template-columns: repeat(2, 1fr); font-family: 'JetBrains Mono', monospace; font-size: 11px; }
    .shop-spec-cell { padding: 8px 12px; border-bottom: 1px solid #D8D3C8; border-right: 1px solid #D8D3C8; }
    .shop-spec-cell span { display: block; font-size: 9px; color: #808080; }
    .shop-grid-views { display: grid; grid-template-columns: 1.35fr 0.85fr; gap: 16px; margin-bottom: 16px; }
    .shop-view-box { border: 1.5px solid #141414; background: #FAF8F3; display: flex; flex-direction: column; }
    .shop-view-title { background: #141414; color: #FFF; font-family: 'JetBrains Mono', monospace; font-size: 10.5px; font-weight: 700; padding: 6px 12px; display: flex; justify-content: space-between; }
    .shop-view-body { padding: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; flex: 1; }
    .shop-3d-snapshot { width: 100%; max-height: 295px; object-fit: contain; border: 1px solid #D8D3C8; }
    .arch-plans-wrap { border: 1.5px solid #141414; margin-bottom: 16px; background: #FFF; }
    .arch-plans-4col { display: grid; grid-template-columns: repeat(2, 1fr); border-bottom: 1px solid #D8D3C8; }
    .arch-plans-4col .arch-plan-cell { border-bottom: 1px solid #141414; }
    .arch-plans-4col .arch-plan-cell:nth-child(2n) { border-right: none; }
    .arch-plan-cell { border-right: 1px solid #141414; padding: 12px; background: #FAF8F3; display: flex; flex-direction: column; }
    .arch-plan-cell:last-child { border-right: none; }
    .arch-plan-cell-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #D8D3C8; }
    .arch-plan-badge { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; font-weight: 700; color: #141414; }
    .arch-plan-cut-tag { font-family: 'JetBrains Mono', monospace; font-size: 9.5px; font-weight: 700; padding: 2px 6px; background: #141414; color: #FFF; }
    .arch-sections-2col { display: grid; grid-template-columns: 1fr 1fr; }
    .shop-table-wrap { border: 1.5px solid #141414; margin-bottom: 16px; }
    .shop-table { width: 100%; border-collapse: collapse; font-family: 'JetBrains Mono', monospace; font-size: 11px; }
    .shop-table th { background: #EFECE4; text-align: left; padding: 7px 10px; border-bottom: 1.5px solid #141414; border-right: 1px solid #D8D3C8; font-size: 10px; }
    .shop-table td { padding: 6px 10px; border-bottom: 1px solid #D8D3C8; border-right: 1px solid #D8D3C8; }
    @media print { .print-bar { display: none; } body { margin: 0; background: #FFF; } @page { size: A3 landscape; margin: 10mm; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <span>WOOD-X × HERSO // INTERACTIVE FACTORY CONSOLE (PLANS + BIT + CUT METHOD + 1:1 DXF)</span>
    <div class="print-bar-actions">
      <div class="bit-group" title="HERSO CNC Bit Diameter">
        <button type="button" class="bit-btn ${savedKerf === 6 ? 'active' : ''}" onclick="setFactoryBit(6)" id="btnBit6">6mm</button>
        <button type="button" class="bit-btn ${savedKerf === 10 ? 'active' : ''}" onclick="setFactoryBit(10)" id="btnBit10">10mm</button>
        <button type="button" class="bit-btn ${savedKerf === 12 ? 'active' : ''}" onclick="setFactoryBit(12)" id="btnBit12">12mm</button>
        <button type="button" class="bit-btn ${savedKerf === 16 ? 'active' : ''}" onclick="setFactoryBit(16)" id="btnBit16">16mm</button>
      </div>
      <div class="bit-group" title="HERSO Cutting Method">
        <button type="button" class="bit-btn ${savedCutKey === 'shared' ? 'active' : ''}" onclick="setFactoryCut('shared')" id="btnCut_shared">${tStr('cutShared')}</button>
        <button type="button" class="bit-btn ${savedCutKey === 'full_kerf' ? 'active' : ''}" onclick="setFactoryCut('full_kerf')" id="btnCut_full_kerf">${tStr('cutOffset')}</button>
        <button type="button" class="bit-btn ${savedCutKey === 'nominal' ? 'active' : ''}" onclick="setFactoryCut('nominal')" id="btnCut_nominal">${tStr('cutNominal')}</button>
      </div>
      <button type="button" class="dxf-btn" onclick="downloadEmbeddedDxf()">DOWNLOAD 1:1 CNC .DXF</button>
      <a class="studio-btn" href="${studioEditUrl}" target="_blank" rel="noopener">3D/2D STUDIO</a>
      <button type="button" class="print-btn" onclick="window.print()">SAVE PDF</button>
    </div>
  </div>
  <div class="shop-sheet" id="interactiveShopSheet">${shopDrawingSheet.innerHTML}</div>
  <script>
    const PACKAGES = ${embeddedPackagesJson};
    let activeBit = ${savedKerf};
    let activeCut = '${savedCutKey}';

    function refreshFactorySheet() {
      [6, 10, 12, 16].forEach(b => {
        const btn = document.getElementById('btnBit' + b);
        if (btn) btn.classList.toggle('active', b === activeBit);
      });
      ['shared', 'full_kerf', 'nominal'].forEach(c => {
        const btn = document.getElementById('btnCut_' + c);
        if (btn) btn.classList.toggle('active', c === activeCut);
      });
      const pkg = PACKAGES[activeBit + '_' + activeCut];
      if (!pkg) return;
      const sheetEl = document.getElementById('interactiveShopSheet');
      if (sheetEl) {
        sheetEl.innerHTML = pkg.sheetHtml;
      }
    }

    function setFactoryBit(bit) {
      activeBit = bit;
      refreshFactorySheet();
    }

    function setFactoryCut(cutMode) {
      activeCut = cutMode;
      refreshFactorySheet();
    }

    function downloadEmbeddedDxf() {
      const pkg = PACKAGES[activeBit + '_' + activeCut] || PACKAGES['6_shared'];
      const blob = new Blob([pkg.dxfContent], { type: 'application/dxf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pkg.dxfFilename;
      a.click();
      URL.revokeObjectURL(url);
    }
  </script>
</body>
</html>`;
  const filename = `wood-x-shop-drawing-${state.typology}-${state.sheetL}x${state.sheetW}mm.html`;
  downloadBlob(standaloneHtml, filename, 'text/html');
  return filename;
}

document.getElementById('btnDownloadShopHTML').addEventListener('click', () => {
  downloadShopDrawingHtmlFile();
});

// ============================================================================
// MULTI-LAYER 1:1 MILLIMETER CNC DXF EXPORTER
// ============================================================================
function generateCurrentDxfContentAndFilename() {
  const L = state.sheetL;
  const W = state.sheetW;
  const pieces = currentPiecesData;
  const cnc = currentCncAnalysis || buildCncFabricationAnalysis(pieces, L, W, state.kerfWidth, state.kerfMode);

  let dxf = '';
  dxf += '0\nSECTION\n2\nHEADER\n';
  dxf += '9\n$INSUNITS\n70\n4\n';
  dxf += '0\nENDSEC\n';

  const layers = [
    { name: '00_STOCK_BOARD', color: 8 },
    { name: '01_CUT_INTERIOR_SHARED', color: 1 },
    { name: '02_CUT_INTERIOR_HOLES', color: 3 },
    { name: '03_CUT_EXTERIOR_PERIMETER', color: 5 },
    { name: '04_PART_OFFSET_CONTOURS', color: 2 },
    { name: '05_PART_LABELS', color: 7 }
  ];

  dxf += '0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n' + layers.length + '\n';
  layers.forEach((lay) => {
    dxf += `0\nLAYER\n2\n${lay.name}\n70\n0\n62\n${lay.color}\n6\nCONTINUOUS\n`;
  });
  dxf += '0\nENDTAB\n0\nENDSEC\n';

  dxf += '0\nSECTION\n2\nENTITIES\n';

  const appendPolylineToDxf = (pts, layerName, closed = false) => {
    if (!pts || pts.length < 2) return;
    const count = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < count; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      dxf += `0\nLINE\n8\n${layerName}\n10\n${x1.toFixed(3)}\n20\n${y1.toFixed(3)}\n30\n0.0\n11\n${x2.toFixed(3)}\n21\n${y2.toFixed(3)}\n31\n0.0\n`;
    }
  };

  appendPolylineToDxf(rectPoly(-L / 2, -W / 2, L / 2, W / 2), '00_STOCK_BOARD', true);

  cnc.interiorSharedPolylines.forEach((chain) => {
    appendPolylineToDxf(chain, '01_CUT_INTERIOR_SHARED', false);
  });

  cnc.interiorHoleLoops.forEach(({ pts }) => {
    appendPolylineToDxf(pts, '02_CUT_INTERIOR_HOLES', true);
  });

  cnc.exteriorPolylines.forEach((chain) => {
    appendPolylineToDxf(chain, '03_CUT_EXTERIOR_PERIMETER', false);
  });

  pieces.forEach((p) => {
    appendPolylineToDxf(p.offsetPoints2D || p.points2D, '04_PART_OFFSET_CONTOURS', true);
    const holes = p.offsetHoles2D || p.holes2D;
    if (holes) {
      holes.forEach((h) => appendPolylineToDxf(h, '04_PART_OFFSET_CONTOURS', true));
    }
  });

  pieces.forEach((p, idx) => {
    const cx = p.points2D.reduce((s, pt) => s + pt[0], 0) / p.points2D.length;
    const cy = p.points2D.reduce((s, pt) => s + pt[1], 0) / p.points2D.length;
    const [offW, offH] = p.offsetBox || [0, 0];
    const numStr = String(idx + 1).padStart(2, '0');
    const labelText = `#${numStr} ${p.name} (${offW.toFixed(1)}x${offH.toFixed(1)}mm)`;
    dxf += `0\nTEXT\n8\n05_PART_LABELS\n10\n${cx.toFixed(2)}\n20\n${cy.toFixed(2)}\n30\n0.0\n40\n14.0\n1\n${labelText}\n`;
  });

  dxf += '0\nENDSEC\n0\nEOF\n';

  const filename = `wood-x-${state.typology}-${L}x${W}mm-kerf${state.kerfWidth.toFixed(1)}mm-cnc-layers.dxf`;
  return { dxf, filename };
}

function downloadCurrentDxfFile() {
  const { dxf, filename } = generateCurrentDxfContentAndFilename();
  downloadBlob(dxf, filename, 'application/dxf');
  return filename;
}

document.getElementById('btnExportDXF').addEventListener('click', () => {
  downloadCurrentDxfFile();
});

// ============================================================================
// SEND TO FACTORY (HERO) — MATERIAL REQUIRED, EXECUTION DIMENSIONS & EMAIL DISPATCH
// ============================================================================
const factoryModal = document.getElementById('factoryModal');
const inputFactoryEmail = document.getElementById('inputFactoryEmail');
if (inputFactoryEmail) {
  inputFactoryEmail.value = WOODX_CONFIG.factoryEmail;
}
const inputClientName = document.getElementById('inputClientName');
const inputClientEmail = document.getElementById('inputClientEmail');
const inputOrderQty = document.getElementById('inputOrderQty');
const inputDeliveryCity = document.getElementById('inputDeliveryCity');
const textareaFactoryDossier = document.getElementById('textareaFactoryDossier');
const factoryMaterialSummaryCards = document.getElementById('factoryMaterialSummaryCards');
const lblTargetFactoryEmail = document.getElementById('lblTargetFactoryEmail');
const factoryStatusBanner = document.getElementById('factoryStatusBanner');

const MATERIAL_LABELS = {
  butcher: 'Multi-Strip Laminated Wood (Tablero Alistonado)',
  birch: 'Natural Birch Plywood (Contrachapado de Abedul)',
  charcoal: 'Anthracite Grey Laminated Board',
  forest: 'Architectural Forest Green Laminated Board',
  walnut: 'Dark Espresso Walnut Panel'
};

function getRequiredBoardsInfo(L, W, qty = 1) {
  const stdArea = 2440 * 1220;
  const boardArea = L * W;
  const stdSheetsPerUnit =
    L === 2440 && W === 1220
      ? 1
      : L === 2440 && W === 2440
      ? 2
      : Number((boardArea / stdArea).toFixed(2));
  const totalStdSheets = Number((stdSheetsPerUnit * qty).toFixed(2));
  const sheetTypeDesc =
    L === 2440 && W === 1220
      ? '1× Standard 122×244 cm Sheet (2440 × 1220 mm)'
      : L === 2440 && W === 2440
      ? '2× Standard 122×244 cm Sheets (2440 × 2440 mm)'
      : `${L} × ${W} mm (${stdSheetsPerUnit}× Std 122×244 cm equiv.)`;
  return {
    stdSheetsPerUnit,
    totalStdSheets,
    sheetTypeDesc,
    totalAreaM2: ((boardArea * qty) / 1e6).toFixed(2),
    totalVolumeM3: ((boardArea * state.thickness * qty) / 1e9).toFixed(3),
    approxWeightKg: (((boardArea * state.thickness * qty) / 1e9) * 650).toFixed(1)
  };
}

function updateSidebarFactorySummary() {
  const el = document.getElementById('sidebarFactorySpec');
  if (!el) return;
  const L = state.sheetL;
  const W = state.sheetW;
  const T = state.thickness;
  const targetEmail = inputFactoryEmail ? inputFactoryEmail.value.trim() || WOODX_CONFIG.factoryEmail : WOODX_CONFIG.factoryEmail;
  el.innerHTML = `
    <span><strong>${L}×${W}×${T} mm</strong> → ${targetEmail}</span>
  `;
}

function buildFactoryExecutionDossier() {
  const cfg = TYPOLOGY_CONFIG[state.typology];
  const L = state.sheetL;
  const W = state.sheetW;
  const T = state.thickness;
  const K = state.kerfWidth;
  const pieces = currentPiecesData;
  const dims = currentSummaryDims || { width: 0, depth: 0, height: 0, primaryHeight: 0 };

  const qty = Math.max(1, parseInt(inputOrderQty ? inputOrderQty.value : '1', 10) || 1);
  const clientName = (inputClientName && inputClientName.value.trim()) || 'WOOD-X Client';
  const clientEmail = (inputClientEmail && inputClientEmail.value.trim()) || '-';
  const deliveryNotes = (inputDeliveryCity && inputDeliveryCity.value.trim()) || '-';
  const factoryEmail = (inputFactoryEmail && inputFactoryEmail.value.trim()) || WOODX_CONFIG.factoryEmail;

  if (lblTargetFactoryEmail) lblTargetFactoryEmail.textContent = factoryEmail;

  const relOffset =
    state.fitCompMode === 'expand_nominal'
      ? 0
      : state.kerfMode === 'full_kerf'
      ? K
      : K / 2;

  const bInfo = getRequiredBoardsInfo(L, W, qty);
  const shareBlueprintUrl = generateShareableURL(true);
  const { dxf: dxfContent, filename: dxfFilename } = generateCurrentDxfContentAndFilename();
  const htmlPlanFilename = `wood-x-shop-drawing-${state.typology}-${L}x${W}mm.html`;
  const locTitle = (I18N[state.lang] && I18N[state.lang].tabs && I18N[state.lang].tabs[state.typology]) || cfg.title;
  const cutKey = getActiveCutMethodKey();
  const cutMethodLabel =
    cutKey === 'nominal'
      ? tStr('cutNominal')
      : cutKey === 'full_kerf'
      ? tStr('cutOffset')
      : tStr('cutShared');

  if (factoryMaterialSummaryCards) {
    factoryMaterialSummaryCards.innerHTML = `
      <div class="factory-mat-pill">
        <span>BOARD (${qty}×)</span>
        <strong>${bInfo.totalStdSheets}× (${L}×${W}×${T} mm)</strong>
      </div>
      <div class="factory-mat-pill">
        <span>SIZE (MM)</span>
        <strong>${dims.width} × ${dims.depth} × ${dims.height} mm</strong>
      </div>
      <div class="factory-mat-pill">
        <span>BIT &amp; CUT METHOD</span>
        <strong>${K.toFixed(0)} mm (-${relOffset.toFixed(0)} mm) · ${cutMethodLabel}</strong>
      </div>
    `;
  }

  const subject = `[WOOD-X × HERSO] ${locTitle} (${qty}x) — ${L}x${W}x${T}mm`;

  // Clean, minimal email with 1 single interactive link + 1 single self-contained HTML file
  const body = `HERSO — WOOD-X PRODUCTION ORDER
--------------------------------------------------
1. INTERACTIVE HERSO BLUEPRINT & 1:1 CNC .DXF:
${shareBlueprintUrl}
(Open this link or the attached ${htmlPlanFilename} to select Bit 6/10/12/16mm, select Cut Method, view Plans & download the 1:1 .DXF)

2. CLIENT:
${clientName} (${clientEmail}) | Qty: ${qty} | Notes: ${deliveryNotes}

3. MATERIAL & EXECUTION SIZE:
- Model: ${locTitle}
- Board: ${L} × ${W} × ${T} mm (${bInfo.totalStdSheets}× std 122×244 cm)
- Execution Size: ${dims.width} × ${dims.depth} × ${dims.height} mm (Nominal: ${dims.nomWidth || dims.width} × ${dims.nomDepth || dims.depth} × ${dims.nomHeight || dims.height} mm)
- Default Cut Setup: Bit ${K.toFixed(0)} mm (-${relOffset.toFixed(0)} mm) · ${cutMethodLabel}
--------------------------------------------------`;

  const compactMailBody = body;

  if (textareaFactoryDossier) {
    textareaFactoryDossier.value = body;
  }

  return { factoryEmail, clientName, clientEmail, qty, cfg, L, W, T, K, bInfo, dims, shareBlueprintUrl, subject, body, compactMailBody, dxfContent, dxfFilename, htmlPlanFilename };
}

function openFactoryModal() {
  buildFactoryExecutionDossier();
  if (factoryStatusBanner) factoryStatusBanner.hidden = true;
  factoryModal.hidden = false;
}

['btnOpenFactoryModal', 'btnSidebarSendFactory', 'btnShopSendFactory'].forEach((id) => {
  const btn = document.getElementById(id);
  if (btn) {
    btn.addEventListener('click', () => openFactoryModal());
  }
});

document.getElementById('btnCloseFactoryModal').addEventListener('click', () => {
  factoryModal.hidden = true;
});

[inputFactoryEmail, inputClientName, inputClientEmail, inputOrderQty, inputDeliveryCity].forEach((inp) => {
  if (inp) {
    inp.addEventListener('input', () => {
      buildFactoryExecutionDossier();
      updateSidebarFactorySummary();
    });
  }
});

document.getElementById('btnFactoryDlDXF').addEventListener('click', () => {
  const fname = downloadCurrentDxfFile();
  if (factoryStatusBanner) {
    factoryStatusBanner.hidden = false;
    factoryStatusBanner.innerHTML = `<strong>CNC DXF Downloaded:</strong> <code>${fname}</code> ready to attach to the factory email.`;
  }
});

document.getElementById('btnFactoryDlPDF').addEventListener('click', () => {
  buildShopDrawingBlueprint();
  window.print();
});

document.getElementById('btnFactoryDlHTML').addEventListener('click', () => {
  const fname = downloadShopDrawingHtmlFile();
  if (factoryStatusBanner) {
    factoryStatusBanner.hidden = false;
    factoryStatusBanner.innerHTML = `<strong>Architectural Blueprint Downloaded:</strong> <code>${fname}</code> ready to attach or print to PDF.`;
  }
});

document.getElementById('btnFactoryCopySpec').addEventListener('click', () => {
  const { body } = buildFactoryExecutionDossier();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(body).catch(() => {});
  }
  if (textareaFactoryDossier) textareaFactoryDossier.select();
  if (factoryStatusBanner) {
    factoryStatusBanner.hidden = false;
    factoryStatusBanner.innerHTML = `<strong>Execution Dossier Copied!</strong> Full material &amp; dimension specification copied to clipboard.`;
  }
});

// Direct HTTP Email Dispatch via FormSubmit AJAX + Single Interactive HTML Blueprint Download + Mailto Fallback:
const btnFactoryDirectSend = document.getElementById('btnFactoryDirectSend');
if (btnFactoryDirectSend) {
  btnFactoryDirectSend.addEventListener('click', async () => {
    const info = buildFactoryExecutionDossier();
    // Download ONLY the single all-in-one interactive HTML file (which embeds all plans, bit/cut-method switchers & 1:1 DXF!)
    downloadShopDrawingHtmlFile();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(info.body).catch(() => {});
    }

    if (factoryStatusBanner) {
      factoryStatusBanner.hidden = false;
      factoryStatusBanner.innerHTML = `<strong>Sending Order to ${info.factoryEmail}...</strong> (Downloaded interactive <code>${info.htmlPlanFilename}</code> with embedded 1:1 DXF)`;
    }

    try {
      const resp = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(info.factoryEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          _subject: info.subject,
          _template: 'box',
          interactive_factory_link: info.shareBlueprintUrl,
          client: `${info.clientName} (${info.clientEmail})`,
          quantity: `${info.qty}`,
          furniture_model: info.cfg.title,
          board_required: `${info.bInfo.totalStdSheets}x (${info.L}x${info.W}x${info.T} mm)`,
          execution_size: `${info.dims.width} x ${info.dims.depth} x ${info.dims.height} mm`,
          order_summary: info.body,
          cnc_dxf_filename: info.dxfFilename,
          cnc_dxf_1to1_content: info.dxfContent
        })
      });

      if (resp.ok) {
        if (factoryStatusBanner) {
          factoryStatusBanner.innerHTML = `
            <strong>Order Sent to ${info.factoryEmail}!</strong><br/>
            Also downloaded <code>${info.htmlPlanFilename}</code> (open it to switch Bit, Cut Method &amp; download the 1:1 <code>.DXF</code>).
          `;
        }
        return;
      }
    } catch (_) {
      // Fallback to mailto below if offline or blocked
    }

    const mailtoUrl = `mailto:${encodeURIComponent(info.factoryEmail)}?subject=${encodeURIComponent(info.subject)}&body=${encodeURIComponent(info.compactMailBody)}`;
    window.location.href = mailtoUrl;

    if (factoryStatusBanner) {
      factoryStatusBanner.innerHTML = `
        <strong>Email Opened for ${info.factoryEmail}!</strong><br/>
        Attach the downloaded interactive file <code>${info.htmlPlanFilename}</code> (which contains all Plans + 1:1 DXF) and press Send.
      `;
    }
  });
}

document.getElementById('btnFactorySendMailto').addEventListener('click', () => {
  const { factoryEmail, subject, body, compactMailBody, htmlPlanFilename } = buildFactoryExecutionDossier();
  downloadShopDrawingHtmlFile();

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(body).catch(() => {});
  }

  const mailtoUrl = `mailto:${encodeURIComponent(factoryEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(compactMailBody)}`;
  const mailLink = document.createElement('a');
  mailLink.href = mailtoUrl;
  document.body.appendChild(mailLink);
  mailLink.click();
  document.body.removeChild(mailLink);

  if (factoryStatusBanner) {
    factoryStatusBanner.hidden = false;
    factoryStatusBanner.innerHTML = `
      <strong>Email App Opened for ${factoryEmail}!</strong><br/>
      Attach the single downloaded file <code>${htmlPlanFilename}</code> (includes Plans, Bit/Cut Method selector &amp; 1:1 DXF) and press Send.
    `;
  }
});

document.getElementById('btnFactorySendGmail').addEventListener('click', () => {
  const { factoryEmail, subject, compactMailBody, htmlPlanFilename } = buildFactoryExecutionDossier();
  downloadShopDrawingHtmlFile();

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(factoryEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(compactMailBody)}`;
  window.open(gmailUrl, '_blank', 'noopener');

  if (factoryStatusBanner) {
    factoryStatusBanner.hidden = false;
    factoryStatusBanner.innerHTML = `
      <strong>Gmail Opened for ${factoryEmail}!</strong><br/>
      Attach the single downloaded file <code>${htmlPlanFilename}</code> (includes Plans, Bit/Cut Method selector &amp; 1:1 DXF) and click Send.
    `;
  }
});

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================================================
// RESIZE & RENDER LOOP
// ============================================================================
function handleResize() {
  const rect = container3D.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
  renderer.setSize(rect.width, rect.height);
}

window.addEventListener('resize', handleResize);

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  update3DPinPosition();
}

loadStateFromURL();
applyLanguageUI();
handleResize();
rebuildSceneAndSheet();
animate();
if (shouldAutoOpenShopFromURL) {
  setTimeout(() => openShopDrawingModal(), 250);
}
