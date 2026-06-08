import { pexels } from '@/data/images';
import type { ContentItem } from '@/types';

export const accessoryItems: ContentItem[] = [
  {
    id: 'acc-peak-design-everyday',
    type: 'accessory',
    title: 'Peak Design Everyday Backpack 30L',
    subtitle: 'Camera Bag · 30L Capacity',
    description:
      'An iconic camera backpack with FlexFold dividers, weatherproof construction, and dual side access — the ultimate bag for photographers on the go.',
    imageUrl: pexels(996512),
    category: 'bag',
    brand: 'Peak Design',
    featured: true,
    specifications: [
      { label: 'Capacity', value: '30L' },
      { label: 'Material', value: 'Weatherproof 400D nylon' },
      { label: 'Dividers', value: '3 FlexFold dividers' },
      { label: 'Laptop', value: 'Up to 15"' },
      { label: 'Weight', value: '1.74kg' },
      { label: 'Access', value: 'Dual side + top' },
    ],
    facts: [
      { id: 'f1', title: 'FlexFold system', description: 'Origami-inspired dividers that fold for custom configurations.' },
      { id: 'f2', title: 'Lifetime warranty', description: 'Peak Design stands behind their products forever.' },
    ],
    timeline: [
      { year: 2017, title: 'Everyday Backpack launched', description: 'Kickstarter-funded design becomes industry standard.' },
    ],
    tags: ['bag', 'backpack', 'peak-design', 'travel', 'weatherproof'],
    trivia: [
      { question: 'What material is the bag made from?', answer: 'Weatherproof 400D nylon' },
    ],
    relatedIds: ['acc-peak-design-tripod'],
  },
  {
    id: 'acc-peak-design-tripod',
    type: 'accessory',
    title: 'Peak Design Travel Tripod',
    subtitle: 'Carbon Fiber Tripod · Compact',
    description:
      'A revolutionary travel tripod that folds to the diameter of a water bottle, with quick-deploy legs and a low-profile ball head — the best travel tripod ever made.',
    imageUrl: pexels(1766838),
    category: 'tripod',
    brand: 'Peak Design',
    featured: true,
    specifications: [
      { label: 'Material', value: 'Carbon fiber' },
      { label: 'Max Height', value: '152.4cm' },
      { label: 'Folded', value: '39.1cm' },
      { label: 'Weight', value: '1.27kg' },
      { label: 'Load', value: '9.1kg' },
      { label: 'Head', value: 'Low-profile ball head' },
    ],
    facts: [
      { id: 'f1', title: 'Ultra-compact', description: 'Folds to just 7.9cm diameter — size of a water bottle.' },
      { id: 'f2', title: 'Quick deploy', description: 'Set up in seconds with one-handed leg locks.' },
    ],
    timeline: [
      { year: 2019, title: 'Travel Tripod launched', description: 'After 4 years of development.' },
    ],
    tags: ['tripod', 'carbon-fiber', 'peak-design', 'travel', 'compact'],
    trivia: [
      { question: 'What is the folded length of this tripod?', answer: '39.1cm' },
    ],
    relatedIds: ['acc-peak-design-everyday'],
  },
  {
    id: 'acc-dji-rsc3',
    type: 'accessory',
    title: 'DJI RS 3',
    subtitle: 'Camera Gimbal · 3kg Payload',
    description:
      'A lightweight 3-axis gimbal with auto-locking axes, Bluetooth shutter control, and a 1.8" OLED touchscreen — perfect for hybrid shooters.',
    imageUrl: pexels(1983037),
    category: 'gimbal',
    brand: 'DJI',
    featured: true,
    specifications: [
      { label: 'Payload', value: '3kg' },
      { label: 'Weight', value: '1.3kg' },
      { label: 'Battery', value: '12 hours' },
      { label: 'Screen', value: '1.8" OLED touchscreen' },
      { label: 'Axes', value: '3-axis with auto-lock' },
      { label: 'Charging', value: '18W fast charge' },
    ],
    facts: [
      { id: 'f1', title: 'Auto-locking axes', description: 'Axes automatically lock/unlock with a button press.' },
      { id: 'f2', title: 'Bluetooth shutter', description: 'Control camera shutter wirelessly.' },
    ],
    timeline: [
      { year: 2022, title: 'RS 3 launched', description: 'Successor to the RSC 2.' },
    ],
    tags: ['gimbal', 'dji', 'stabilizer', 'video', '3-axis'],
    trivia: [
      { question: 'What is the maximum payload capacity?', answer: '3kg' },
    ],
    relatedIds: ['camera-sony-a7iv', 'camera-canon-r6ii'],
  },
  {
    id: 'acc-dji-mic2',
    type: 'accessory',
    title: 'DJI Mic 2',
    subtitle: 'Wireless Microphone · 2TX + 1RX',
    description:
      'A compact wireless microphone system with 32-bit float recording, 250m range, and intelligent noise cancelling — essential for content creators.',
    imageUrl: pexels(273209),
    category: 'microphone',
    brand: 'DJI',
    featured: true,
    specifications: [
      { label: 'Transmitters', value: '2' },
      { label: 'Receiver', value: '1 (dual channel)' },
      { label: 'Range', value: '250m' },
      { label: 'Recording', value: '32-bit float' },
      { label: 'Battery', value: '6 hours (18h with case)' },
      { label: 'Noise Cancel', value: 'Intelligent ANC' },
    ],
    facts: [
      { id: 'f1', title: '32-bit float', description: 'Virtually impossible to clip audio — recover any level in post.' },
      { id: 'f2', title: 'Internal recording', description: 'Each transmitter records backup audio.' },
    ],
    timeline: [
      { year: 2024, title: 'DJI Mic 2 released', description: 'Major upgrade with 32-bit float.' },
    ],
    tags: ['microphone', 'wireless', 'dji', 'audio', 'content-creator'],
    trivia: [
      { question: 'What is the wireless range of DJI Mic 2?', answer: '250m' },
    ],
    relatedIds: ['acc-dji-rsc3'],
  },
  {
    id: 'acc-sandisk-extreme-pro',
    type: 'accessory',
    title: 'SanDisk Extreme PRO SDXC 128GB',
    subtitle: 'Memory Card · UHS-I · 200MB/s',
    description:
      'A high-performance SD card with 200MB/s read and 90MB/s write speeds, V30/U3 rating — reliable storage for 4K video and burst shooting.',
    imageUrl: pexels(1595391),
    category: 'memory-card',
    brand: 'SanDisk',
    specifications: [
      { label: 'Capacity', value: '128GB' },
      { label: 'Read Speed', value: '200MB/s' },
      { label: 'Write Speed', value: '90MB/s' },
      { label: 'Class', value: 'V30 / U3 / UHS-I' },
      { label: 'Video', value: '4K UHD ready' },
      { label: 'Durability', value: 'Water/temperature proof' },
    ],
    facts: [
      { id: 'f1', title: 'Industry standard', description: 'Most popular SD card among photographers.' },
    ],
    timeline: [
      { year: 2022, title: '200MB/s version released', description: 'Faster read speeds with new controller.' },
    ],
    tags: ['memory-card', 'sd', 'sandisk', 'storage', '4k'],
    trivia: [
      { question: 'What is the maximum read speed?', answer: '200MB/s' },
    ],
    relatedIds: [],
  },
  {
    id: 'acc-sony-cfa',
    type: 'accessory',
    title: 'Sony TOUGH CFexpress Type A 160GB',
    subtitle: 'Memory Card · CFexpress · 900MB/s',
    description:
      "Sony's ultra-fast CFexpress Type A card with 900MB/s write speeds and rugged TOUGH construction — for the most demanding professional workflows.",
    imageUrl: pexels(2101541),
    category: 'memory-card',
    brand: 'Sony',
    featured: true,
    specifications: [
      { label: 'Capacity', value: '160GB' },
      { label: 'Read Speed', value: '950MB/s' },
      { label: 'Write Speed', value: '900MB/s' },
      { label: 'Type', value: 'CFexpress Type A' },
      { label: 'Video', value: '8K ready' },
      { label: 'Build', value: 'TOUGH monolithic design' },
    ],
    facts: [
      { id: 'f1', title: 'TOUGH build', description: '18x stronger than standard cards, bend-proof.' },
      { id: 'f2', title: '8K capable', description: 'Sustained write speeds for 8K video recording.' },
    ],
    timeline: [
      { year: 2021, title: 'TOUGH CFexpress A launched', description: "Sony's fastest card format." },
    ],
    tags: ['memory-card', 'cfexpress', 'sony', 'professional', '8k'],
    trivia: [
      { question: 'How much stronger is the TOUGH design vs standard cards?', answer: '18x stronger' },
    ],
    relatedIds: ['camera-sony-a1', 'camera-sony-a7iv'],
  },
  {
    id: 'acc-smallhd-502',
    type: 'accessory',
    title: 'SmallHD 502 Ultra Bright',
    subtitle: 'Field Monitor · 5" · 1080p',
    description:
      'A professional 5" field monitor with 1000-nit brightness, focus assist tools, and LUT support — essential for video shooters who need accurate monitoring.',
    imageUrl: pexels(3807277),
    category: 'monitor',
    brand: 'SmallHD',
    specifications: [
      { label: 'Size', value: '5"' },
      { label: 'Resolution', value: '1920x1080' },
      { label: 'Brightness', value: '1000 nits' },
      { label: 'Input', value: 'HDMI' },
      { label: 'Features', value: 'Focus peaking, zebras, LUTs' },
      { label: 'Build', value: 'Aluminum body' },
    ],
    facts: [
      { id: 'f1', title: 'Sunlight readable', description: '1000-nit brightness for outdoor shooting.' },
    ],
    timeline: [
      { year: 2020, title: '502 Ultra Bright released', description: 'Brightest 5" monitor from SmallHD.' },
    ],
    tags: ['monitor', 'field-monitor', 'smallhd', 'video', 'hdmi'],
    trivia: [
      { question: 'What is the brightness of this monitor?', answer: '1000 nits' },
    ],
    relatedIds: ['acc-dji-rsc3'],
  },
  {
    id: 'acc-manfrotto-055',
    type: 'accessory',
    title: 'Manfrotto 055 Carbon Fiber Tripod',
    subtitle: 'Professional Tripod · 9kg Load',
    description:
      "Manfrotto's legendary professional tripod with carbon fiber legs, 90° column system, and 9kg load capacity — the studio and landscape photographer's choice.",
    imageUrl: pexels(1366919),
    category: 'tripod',
    brand: 'Manfrotto',
    specifications: [
      { label: 'Material', value: 'Carbon fiber' },
      { label: 'Max Height', value: '178cm' },
      { label: 'Min Height', value: '9cm' },
      { label: 'Weight', value: '2.1kg' },
      { label: 'Load', value: '9kg' },
      { label: 'Column', value: '90° horizontal' },
    ],
    facts: [
      { id: 'f1', title: '90° column', description: 'Center column swings horizontal for macro and overhead shots.' },
      { id: 'f2', title: 'Italian design', description: 'Made in Italy with premium craftsmanship.' },
    ],
    timeline: [
      { year: 2014, title: '055 Carbon launched', description: 'Carbon fiber version of the classic.' },
    ],
    tags: ['tripod', 'manfrotto', 'carbon-fiber', 'professional', 'studio'],
    trivia: [
      { question: 'What is the maximum load capacity?', answer: '9kg' },
    ],
    relatedIds: ['acc-peak-design-tripod'],
  },
  {
    id: 'acc-hoya-hd-mkii',
    type: 'accessory',
    title: 'Hoya HD Mk II UV Filter 77mm',
    subtitle: 'UV Filter · Multi-Coated',
    description:
      'A premium multi-coated UV filter with hardened glass and slim frame — protects your lens while maintaining maximum image quality.',
    imageUrl: pexels(996512),
    category: 'filter',
    brand: 'Hoya',
    specifications: [
      { label: 'Size', value: '77mm' },
      { label: 'Coating', value: '8-layer multi-coating' },
      { label: 'Glass', value: 'Hardened optical glass' },
      { label: 'Frame', value: 'Slim aluminum' },
      { label: 'Transmission', value: '99.3%' },
      { label: 'Protection', value: 'UV + scratch' },
    ],
    facts: [
      { id: 'f1', title: 'Hardened glass', description: '4x stronger than standard filter glass.' },
    ],
    timeline: [
      { year: 2019, title: 'HD Mk II released', description: 'Improved coating and glass.' },
    ],
    tags: ['filter', 'uv', 'hoya', 'protection', 'multi-coated'],
    trivia: [
      { question: 'How many layers of coating does this filter have?', answer: '8 layers' },
    ],
    relatedIds: [],
  },
  {
    id: 'acc-nikon-mb-n11',
    type: 'accessory',
    title: 'Nikon MB-N11 Battery Grip',
    subtitle: 'Battery Grip · Nikon Z8/Z9',
    description:
      'An official battery grip for Nikon Z8/Z9 with vertical controls, dual EN-EL15 batteries, and weather sealing — doubles your shooting time.',
    imageUrl: pexels(1766838),
    category: 'battery-grip',
    brand: 'Nikon',
    specifications: [
      { label: 'Compatibility', value: 'Nikon Z8, Z9' },
      { label: 'Batteries', value: '2x EN-EL15c' },
      { label: 'Controls', value: 'Vertical shutter + dial' },
      { label: 'Sealing', value: 'Weather sealed' },
      { label: 'USB', value: 'USB-C charging' },
      { label: 'Weight', value: '390g' },
    ],
    facts: [
      { id: 'f1', title: 'Double battery life', description: 'Holds two batteries for extended shooting.' },
    ],
    timeline: [
      { year: 2023, title: 'MB-N11 launched', description: 'Grip for Z8 release.' },
    ],
    tags: ['battery-grip', 'nikon', 'z8', 'z9', 'vertical'],
    trivia: [
      { question: 'How many batteries does this grip hold?', answer: '2x EN-EL15c' },
    ],
    relatedIds: ['camera-nikon-z8'],
  },
];