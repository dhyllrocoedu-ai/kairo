import { pexels } from '@/data/images';
import type { ContentItem } from '@/types';

export const lensItems: ContentItem[] = [
  {
    id: 'lens-sony-2470gm2',
    type: 'lens',
    title: 'Sony FE 24-70mm f/2.8 GM II',
    subtitle: 'Standard Zoom · Sony E-mount',
    description:
      "Sony's flagship standard zoom delivers exceptional sharpness and beautiful bokeh in a compact, lightweight design — the workhorse lens for professionals.",
    imageUrl: pexels(1766838),
    category: 'zoom',
    brand: 'Sony',
    featured: true,
    specifications: [
      { label: 'Mount', value: 'Sony E-mount' },
      { label: 'Focal Length', value: '24-70mm' },
      { label: 'Aperture', value: 'f/2.8 constant' },
      { label: 'Elements', value: '20 elements / 15 groups' },
      { label: 'Weight', value: '695g' },
      { label: 'Filter', value: '82mm' },
    ],
    facts: [
      { id: 'f1', title: 'GM quality', description: 'G Master series with XA elements for supreme resolution.' },
      { id: 'f2', title: 'Compact design', description: '20% lighter than the previous generation.' },
    ],
    timeline: [
      { year: 2022, title: 'GM II released', description: 'Second generation with improved optics and lighter build.' },
    ],
    tags: ['zoom', 'sony', 'standard', 'professional', 'gm'],
    trivia: [
      { question: 'What does GM stand for in Sony lenses?', answer: 'G Master' },
      { question: 'What is the filter size of this lens?', answer: '82mm' },
    ],
    relatedIds: ['camera-sony-a1', 'camera-sony-a7iv', 'lens-sony-70200gm2'],
  },
  {
    id: 'lens-canon-rf50',
    type: 'lens',
    title: 'Canon RF 50mm f/1.2L USM',
    subtitle: 'Prime · Canon RF-mount',
    description:
      'A legendary 50mm prime with an ultra-fast f/1.2 aperture, delivering creamy bokeh and stunning low-light performance for Canon R system users.',
    imageUrl: pexels(1983037),
    category: 'prime',
    brand: 'Canon',
    featured: true,
    specifications: [
      { label: 'Mount', value: 'Canon RF-mount' },
      { label: 'Focal Length', value: '50mm' },
      { label: 'Aperture', value: 'f/1.2' },
      { label: 'Elements', value: '15 elements / 9 groups' },
      { label: 'Weight', value: '950g' },
      { label: 'Filter', value: '77mm' },
    ],
    facts: [
      { id: 'f1', title: 'f/1.2 legend', description: 'One of the fastest autofocus lenses ever made.' },
      { id: 'f2', title: 'L-series build', description: 'Weather-sealed construction for professional use.' },
    ],
    timeline: [
      { year: 2018, title: 'RF 50mm f/1.2L launched', description: 'First lens to showcase RF mount potential.' },
    ],
    tags: ['prime', 'canon', '50mm', 'fast-aperture', 'bokeh'],
    trivia: [
      { question: 'What is the maximum aperture of this lens?', answer: 'f/1.2' },
      { question: 'What mount does this lens use?', answer: 'Canon RF-mount' },
    ],
    relatedIds: ['camera-canon-r5', 'camera-canon-r6ii', 'lens-canon-rf2470'],
  },
  {
    id: 'lens-nikon-z70200',
    type: 'lens',
    title: 'Nikon Z 70-200mm f/2.8 VR S',
    subtitle: 'Telephoto Zoom · Nikon Z-mount',
    description:
      "Nikon's professional telephoto zoom with vibration reduction and a fast f/2.8 aperture — essential for sports, wildlife, and events.",
    imageUrl: pexels(273209),
    category: 'telephoto',
    brand: 'Nikon',
    specifications: [
      { label: 'Mount', value: 'Nikon Z-mount' },
      { label: 'Focal Length', value: '70-200mm' },
      { label: 'Aperture', value: 'f/2.8 constant' },
      { label: 'VR', value: 'Up to 5.5 stops' },
      { label: 'Weight', value: '1360g' },
      { label: 'Filter', value: '77mm' },
    ],
    facts: [
      { id: 'f1', title: 'S-Line optics', description: "Nikon's highest optical standard for Z-mount lenses." },
    ],
    timeline: [
      { year: 2020, title: 'Z 70-200mm launched', description: 'First pro telephoto for Z system.' },
    ],
    tags: ['telephoto', 'zoom', 'nikon', 'sports', 'wildlife'],
    trivia: [
      { question: 'How many stops of VR does this lens provide?', answer: 'Up to 5.5 stops' },
    ],
    relatedIds: ['camera-nikon-z8'],
  },
  {
    id: 'lens-sigma-35art',
    type: 'lens',
    title: 'Sigma 35mm f/1.4 DG DN Art',
    subtitle: 'Wide Prime · Sony E / L-mount',
    description:
      "Sigma's Art series 35mm delivers exceptional sharpness and character at a fraction of the price of native lenses — a favorite among enthusiasts.",
    imageUrl: pexels(996512),
    category: 'wide-angle',
    brand: 'Sigma',
    featured: true,
    specifications: [
      { label: 'Mount', value: 'Sony E / L-mount' },
      { label: 'Focal Length', value: '35mm' },
      { label: 'Aperture', value: 'f/1.4' },
      { label: 'Elements', value: '15 elements / 11 groups' },
      { label: 'Weight', value: '645g' },
      { label: 'Filter', value: '67mm' },
    ],
    facts: [
      { id: 'f1', title: 'Art series DNA', description: 'Designed for maximum optical performance over compactness.' },
    ],
    timeline: [
      { year: 2021, title: 'DG DN version released', description: 'Mirrorless-optimized redesign.' },
    ],
    tags: ['prime', 'sigma', '35mm', 'wide-angle', 'art'],
    trivia: [
      { question: 'What does DG DN stand for?', answer: 'Full-frame mirrorless optimized' },
    ],
    relatedIds: ['camera-sony-a7iv', 'camera-sony-a1'],
  },
  {
    id: 'lens-fuji-56f12',
    type: 'lens',
    title: 'Fujifilm XF 56mm f/1.2 R WR',
    subtitle: 'Portrait Prime · Fujifilm X-mount',
    description:
      'The ultimate portrait lens for Fujifilm shooters — an 85mm equivalent with f/1.2 aperture for dreamy subject separation and beautiful skin tones.',
    imageUrl: pexels(1366919),
    category: 'prime',
    brand: 'Fujifilm',
    specifications: [
      { label: 'Mount', value: 'Fujifilm X-mount' },
      { label: 'Focal Length', value: '56mm (85mm eq.)' },
      { label: 'Aperture', value: 'f/1.2' },
      { label: 'Elements', value: '11 elements / 8 groups' },
      { label: 'Weight', value: '445g' },
      { label: 'Filter', value: '62mm' },
    ],
    facts: [
      { id: 'f1', title: 'Portrait perfection', description: 'Designed specifically for flattering portrait rendering.' },
    ],
    timeline: [
      { year: 2022, title: 'WR version launched', description: 'Weather-resistant update to the classic.' },
    ],
    tags: ['prime', 'fujifilm', 'portrait', '85mm', 'fast-aperture'],
    trivia: [
      { question: 'What is the full-frame equivalent focal length?', answer: '85mm' },
    ],
    relatedIds: ['camera-fujifilm-xt5'],
  },
  {
    id: 'lens-laowa-24probe',
    type: 'lens',
    title: 'Laowa 24mm f/14 2x Macro Probe',
    subtitle: 'Specialty Macro · Various Mounts',
    description:
      'A unique probe-style macro lens with 2x magnification and a long, slender barrel — perfect for creative close-ups of insects, flowers, and textures.',
    imageUrl: pexels(1595391),
    category: 'macro',
    brand: 'Laowa',
    specifications: [
      { label: 'Mount', value: 'Sony E / Canon RF / Nikon Z' },
      { label: 'Focal Length', value: '24mm' },
      { label: 'Aperture', value: 'f/14' },
      { label: 'Magnification', value: '2x' },
      { label: 'Length', value: '40cm probe' },
      { label: 'Focus', value: 'Manual only' },
    ],
    facts: [
      { id: 'f1', title: 'Probe design', description: 'Long barrel lets you get close without disturbing subjects.' },
    ],
    timeline: [
      { year: 2018, title: 'Probe lens launched', description: 'Venus Optics introduces unique macro solution.' },
    ],
    tags: ['macro', 'laowa', 'specialty', 'probe', 'creative'],
    trivia: [
      { question: 'What is the maximum magnification of this lens?', answer: '2x' },
    ],
    relatedIds: [],
  },
  {
    id: 'lens-sony-135gm',
    type: 'lens',
    title: 'Sony FE 135mm f/1.8 GM',
    subtitle: 'Telephoto Prime · Sony E-mount',
    description:
      "Sony's masterful 135mm portrait lens with an ultra-fast f/1.8 aperture — widely regarded as one of the sharpest lenses ever made.",
    imageUrl: pexels(2101541),
    category: 'telephoto',
    brand: 'Sony',
    featured: true,
    specifications: [
      { label: 'Mount', value: 'Sony E-mount' },
      { label: 'Focal Length', value: '135mm' },
      { label: 'Aperture', value: 'f/1.8' },
      { label: 'Elements', value: '13 elements / 10 groups' },
      { label: 'Weight', value: '950g' },
      { label: 'Filter', value: '82mm' },
    ],
    facts: [
      { id: 'f1', title: 'Award-winning', description: 'Winner of multiple lens of the year awards.' },
      { id: 'f2', title: 'XD Linear Motors', description: 'Fast, quiet AF with two XD linear motors.' },
    ],
    timeline: [
      { year: 2019, title: '135mm GM launched', description: 'Sony enters the 135mm arena.' },
    ],
    tags: ['prime', 'sony', 'telephoto', 'portrait', 'gm', 'sharp'],
    trivia: [
      { question: 'How many XD Linear Motors does this lens have?', answer: 'Two' },
    ],
    relatedIds: ['camera-sony-a1', 'camera-sony-a7iv', 'lens-sony-2470gm2'],
  },
  {
    id: 'lens-canon-rf85',
    type: 'lens',
    title: 'Canon RF 85mm f/1.2L USM',
    subtitle: 'Portrait Prime · Canon RF-mount',
    description:
      "Canon's legendary 85mm portrait lens with f/1.2 aperture — the gold standard for portrait photographers seeking ultimate subject separation.",
    imageUrl: pexels(3807277),
    category: 'prime',
    brand: 'Canon',
    featured: true,
    specifications: [
      { label: 'Mount', value: 'Canon RF-mount' },
      { label: 'Focal Length', value: '85mm' },
      { label: 'Aperture', value: 'f/1.2' },
      { label: 'Elements', value: '13 elements / 9 groups' },
      { label: 'Weight', value: '1195g' },
      { label: 'Filter', value: '82mm' },
    ],
    facts: [
      { id: 'f1', title: 'Blue Spectrum Refractive', description: 'BR optics eliminate chromatic aberration even at f/1.2.' },
    ],
    timeline: [
      { year: 2019, title: 'RF 85mm f/1.2L launched', description: 'The portrait king arrives for RF.' },
    ],
    tags: ['prime', 'canon', '85mm', 'portrait', 'fast-aperture', 'l-series'],
    trivia: [
      { question: 'What special optical element reduces chromatic aberration?', answer: 'Blue Spectrum Refractive (BR) optics' },
    ],
    relatedIds: ['camera-canon-r5', 'camera-canon-r6ii', 'lens-canon-rf50'],
  },
  {
    id: 'lens-tamron-2875g2',
    type: 'lens',
    title: 'Tamron 28-75mm f/2.8 Di III VXD G2',
    subtitle: 'Standard Zoom · Sony E-mount',
    description:
      "Tamron's second-generation 28-75mm offers incredible value with sharp optics, fast VXD autofocus, and a lightweight build — the best budget standard zoom.",
    imageUrl: pexels(1766838),
    category: 'zoom',
    brand: 'Tamron',
    specifications: [
      { label: 'Mount', value: 'Sony E-mount' },
      { label: 'Focal Length', value: '28-75mm' },
      { label: 'Aperture', value: 'f/2.8 constant' },
      { label: 'Elements', value: '17 elements / 15 groups' },
      { label: 'Weight', value: '540g' },
      { label: 'Filter', value: '67mm' },
    ],
    facts: [
      { id: 'f1', title: 'Best value', description: 'Half the price of Sony GM with 90% of the performance.' },
      { id: 'f2', title: 'VXD motor', description: 'Voice-coil motor for fast, silent AF.' },
    ],
    timeline: [
      { year: 2021, title: 'G2 released', description: 'Complete redesign with improved optics and AF.' },
    ],
    tags: ['zoom', 'tamron', 'standard', 'budget', 'value'],
    trivia: [
      { question: 'What does VXD stand for?', answer: 'Voice-coil eXtreme-torque Drive' },
    ],
    relatedIds: ['camera-sony-a7iv', 'lens-sony-2470gm2'],
  },
  {
    id: 'lens-nikon-z50',
    type: 'lens',
    title: 'Nikon Z 50mm f/1.2 S',
    subtitle: 'Standard Prime · Nikon Z-mount',
    description:
      "Nikon's ultra-fast 50mm for the Z system — a no-compromise standard prime with S-Line optical excellence and beautiful rendering.",
    imageUrl: pexels(1983037),
    category: 'prime',
    brand: 'Nikon',
    specifications: [
      { label: 'Mount', value: 'Nikon Z-mount' },
      { label: 'Focal Length', value: '50mm' },
      { label: 'Aperture', value: 'f/1.2' },
      { label: 'Elements', value: '17 elements / 15 groups' },
      { label: 'Weight', value: '1090g' },
      { label: 'Filter', value: '82mm' },
    ],
    facts: [
      { id: 'f1', title: 'Multi-focus system', description: 'Two AF drive units for precise focus control.' },
    ],
    timeline: [
      { year: 2020, title: 'Z 50mm f/1.2 launched', description: "Nikon's fastest Z lens." },
    ],
    tags: ['prime', 'nikon', '50mm', 'fast-aperture', 's-line'],
    trivia: [
      { question: 'What is the weight of this lens?', answer: '1090g' },
    ],
    relatedIds: ['camera-nikon-z8', 'lens-nikon-z70200'],
  },
  {
    id: 'lens-sony-1635gm',
    type: 'lens',
    title: 'Sony FE 16-35mm f/2.8 GM',
    subtitle: 'Wide-Angle Zoom · Sony E-mount',
    description:
      "Sony's professional wide-angle zoom with G Master quality — essential for landscape, architecture, and interior photography.",
    imageUrl: pexels(996512),
    category: 'wide-angle',
    brand: 'Sony',
    featured: true,
    specifications: [
      { label: 'Mount', value: 'Sony E-mount' },
      { label: 'Focal Length', value: '16-35mm' },
      { label: 'Aperture', value: 'f/2.8 constant' },
      { label: 'Elements', value: '16 elements / 13 groups' },
      { label: 'Weight', value: '680g' },
      { label: 'Filter', value: '82mm' },
    ],
    facts: [
      { id: 'f1', title: 'XA elements', description: 'Extreme Aspherical elements for corner-to-corner sharpness.' },
    ],
    timeline: [
      { year: 2017, title: '16-35mm GM launched', description: 'First wide-angle G Master zoom.' },
    ],
    tags: ['zoom', 'sony', 'wide-angle', 'landscape', 'gm'],
    trivia: [
      { question: 'What is the widest focal length of this lens?', answer: '16mm' },
    ],
    relatedIds: ['camera-sony-a1', 'camera-sony-a7iv', 'lens-sony-2470gm2'],
  },
  {
    id: 'lens-canon-rf1535',
    type: 'lens',
    title: 'Canon RF 15-35mm f/2.8L IS USM',
    subtitle: 'Wide-Angle Zoom · Canon RF-mount',
    description:
      "Canon's ultra-wide L-series zoom with image stabilization — the widest f/2.8 zoom in the RF lineup, perfect for dramatic landscapes and interiors.",
    imageUrl: pexels(1366919),
    category: 'wide-angle',
    brand: 'Canon',
    specifications: [
      { label: 'Mount', value: 'Canon RF-mount' },
      { label: 'Focal Length', value: '15-35mm' },
      { label: 'Aperture', value: 'f/2.8 constant' },
      { label: 'IS', value: '5 stops' },
      { label: 'Weight', value: '840g' },
      { label: 'Filter', value: '82mm' },
    ],
    facts: [
      { id: 'f1', title: 'IS in ultra-wide', description: 'Rare image stabilization in an f/2.8 ultra-wide zoom.' },
    ],
    timeline: [
      { year: 2019, title: 'RF 15-35mm launched', description: 'First ultra-wide L zoom for RF.' },
    ],
    tags: ['zoom', 'canon', 'wide-angle', 'landscape', 'l-series'],
    trivia: [
      { question: 'How many stops of IS does this lens provide?', answer: '5 stops' },
    ],
    relatedIds: ['camera-canon-r5', 'lens-canon-rf2470'],
  },
];