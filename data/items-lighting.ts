import { pexels } from '@/data/images';
import type { ContentItem } from '@/types';

export const lightingItems: ContentItem[] = [
  {
    id: 'light-godox-ad200pro',
    type: 'lighting',
    title: 'Godox AD200Pro',
    subtitle: 'Portable Strobe · 200Ws',
    description:
      'A versatile 200Ws portable strobe with interchangeable heads, HSS up to 1/8000s, and built-in 2.4G wireless — the go-to flash for location photographers.',
    imageUrl: pexels(996512),
    category: 'strobe',
    brand: 'Godox',
    featured: true,
    specifications: [
      { label: 'Power', value: '200Ws' },
      { label: 'Guide Number', value: 'GN 60 (m ISO 100)' },
      { label: 'HSS', value: 'Up to 1/8000s' },
      { label: 'Recycle Time', value: '0.01-2.1s' },
      { label: 'Battery', value: '2900mAh Li-ion' },
      { label: 'Weight', value: '560g (with battery)' },
    ],
    facts: [
      { id: 'f1', title: 'Interchangeable heads', description: 'Speedlight and bare bulb heads included.' },
      { id: 'f2', title: '500 full-power flashes', description: 'Battery lasts for 500 pops at full power.' },
    ],
    timeline: [
      { year: 2018, title: 'AD200Pro launched', description: 'Upgrade from AD200 with improved stability.' },
    ],
    tags: ['strobe', 'godox', 'portable', 'flash', 'location'],
    trivia: [
      { question: 'What is the maximum power output?', answer: '200Ws' },
      { question: 'How many full-power flashes per battery charge?', answer: '500' },
    ],
    relatedIds: ['light-godox-v1', 'light-godox-ad600pro'],
  },
  {
    id: 'light-godox-ad600pro',
    type: 'lighting',
    title: 'Godox AD600Pro',
    subtitle: 'Portable Strobe · 600Ws',
    description:
      'A powerful 600Ws monolight with consistent output, fast recycling, and TTL/HSS support — studio power in a portable package.',
    imageUrl: pexels(1766838),
    category: 'strobe',
    brand: 'Godox',
    featured: true,
    specifications: [
      { label: 'Power', value: '600Ws' },
      { label: 'Power Range', value: '1/256 to 1/1' },
      { label: 'HSS', value: 'Up to 1/8000s' },
      { label: 'Recycle Time', value: '0.01-0.9s' },
      { label: 'Battery', value: '2600mAh Li-ion' },
      { label: 'Weight', value: '2.6kg (with battery)' },
    ],
    facts: [
      { id: 'f1', title: 'Color stable', description: '±75K color temperature stability across power range.' },
      { id: 'f2', title: 'LED modeling lamp', description: '38W LED modeling lamp for preview.' },
    ],
    timeline: [
      { year: 2019, title: 'AD600Pro released', description: 'Pro version with improved consistency.' },
    ],
    tags: ['strobe', 'godox', '600ws', 'studio', 'portable'],
    trivia: [
      { question: 'What is the color temperature stability?', answer: '±75K' },
    ],
    relatedIds: ['light-godox-ad200pro', 'light-godox-v1'],
  },
  {
    id: 'light-godox-v1',
    type: 'lighting',
    title: 'Godox V1',
    subtitle: 'Round Head Speedlight · 76Ws',
    description:
      'A revolutionary round-head speedlight with natural light falloff, magnetic modifier system, and Li-ion battery — redefining on-camera flash.',
    imageUrl: pexels(1983037),
    category: 'speedlight',
    brand: 'Godox',
    featured: true,
    specifications: [
      { label: 'Power', value: '76Ws' },
      { label: 'Guide Number', value: 'GN 28 (m ISO 100)' },
      { label: 'HSS', value: 'Up to 1/8000s' },
      { label: 'Recycle Time', value: '0.01-1.5s' },
      { label: 'Battery', value: '2600mAh Li-ion' },
      { label: 'Head', value: 'Round head design' },
    ],
    facts: [
      { id: 'f1', title: 'Round head', description: 'Creates natural, pleasing light falloff vs rectangular heads.' },
      { id: 'f2', title: 'Magnetic modifiers', description: 'Quick-attach system for domes, grids, and gels.' },
    ],
    timeline: [
      { year: 2019, title: 'V1 launched', description: 'First round-head speedlight from Godox.' },
    ],
    tags: ['speedlight', 'godox', 'round-head', 'on-camera', 'magnetic'],
    trivia: [
      { question: 'What makes the V1 head design unique?', answer: 'Round head for natural light falloff' },
    ],
    relatedIds: ['light-godox-ad200pro', 'light-godox-ad600pro'],
  },
  {
    id: 'light-profoto-a1x',
    type: 'lighting',
    title: 'Profoto A1X',
    subtitle: 'Premium Speedlight · 76Ws',
    description:
      "Profoto's flagship on-camera flash with AirTTL, round head, and premium build quality — the world's smallest studio flash.",
    imageUrl: pexels(273209),
    category: 'speedlight',
    brand: 'Profoto',
    specifications: [
      { label: 'Power', value: '76Ws' },
      { label: 'Guide Number', value: 'GN 28 (m ISO 100)' },
      { label: 'HSS', value: 'Up to 1/8000s' },
      { label: 'Recycle Time', value: '0.05-1.0s' },
      { label: 'Battery', value: 'Li-ion' },
      { label: 'Wireless', value: 'Profoto AirTTL' },
    ],
    facts: [
      { id: 'f1', title: 'AirTTL built-in', description: 'Seamless integration with Profoto ecosystem.' },
      { id: 'f2', title: 'Premium build', description: 'Swedish engineering with exceptional quality.' },
    ],
    timeline: [
      { year: 2019, title: 'A1X released', description: 'Improved version of the original A1.' },
    ],
    tags: ['speedlight', 'profoto', 'premium', 'airttl', 'round-head'],
    trivia: [
      { question: 'What wireless system does the A1X use?', answer: 'Profoto AirTTL' },
    ],
    relatedIds: ['light-profoto-b10'],
  },
  {
    id: 'light-profoto-b10',
    type: 'lighting',
    title: 'Profoto B10',
    subtitle: 'Compact Monolight · 250Ws',
    description:
      'A compact, battery-powered monolight with continuous LED, AirTTL, and smartphone control — studio quality anywhere.',
    imageUrl: pexels(1595391),
    category: 'strobe',
    brand: 'Profoto',
    featured: true,
    specifications: [
      { label: 'Power', value: '250Ws' },
      { label: 'Power Range', value: '10 stops' },
      { label: 'HSS', value: 'Up to 1/8000s' },
      { label: 'LED', value: 'Continuous LED light' },
      { label: 'Battery', value: 'Li-ion (200 full pops)' },
      { label: 'Weight', value: '1.5kg' },
    ],
    facts: [
      { id: 'f1', title: 'Dual purpose', description: 'Both flash and continuous LED for video.' },
      { id: 'f2', title: 'Smartphone control', description: 'Control via Profoto Camera app.' },
    ],
    timeline: [
      { year: 2018, title: 'B10 launched', description: 'Smallest Profoto monolight.' },
    ],
    tags: ['strobe', 'profoto', 'compact', 'led', 'battery'],
    trivia: [
      { question: 'How many stops of power range does the B10 have?', answer: '10 stops' },
    ],
    relatedIds: ['light-profoto-a1x'],
  },
  {
    id: 'light-putil-60d',
    type: 'lighting',
    title: 'Aputure Amaran 60d',
    subtitle: 'LED Monolight · 60W',
    description:
      'A compact, affordable daylight LED monolight with Bowens mount — perfect for content creators and small studio setups.',
    imageUrl: pexels(2101541),
    category: 'continuous',
    brand: 'Aputure',
    specifications: [
      { label: 'Power', value: '60W' },
      { label: 'Color Temp', value: '5600K' },
      { label: 'CRI', value: '96+' },
      { label: 'Mount', value: 'Bowens' },
      { label: 'Weight', value: '1.1kg' },
      { label: 'Power Source', value: 'AC adapter or V-mount' },
    ],
    facts: [
      { id: 'f1', title: 'Bowens mount', description: 'Compatible with hundreds of modifiers.' },
      { id: 'f2', title: 'Ultra-compact', description: 'Fits in a small camera bag.' },
    ],
    timeline: [
      { year: 2021, title: 'Amaran 60d released', description: 'Budget-friendly LED option.' },
    ],
    tags: ['continuous', 'led', 'aputure', 'budget', 'content-creator'],
    trivia: [
      { question: 'What is the CRI rating of this light?', answer: '96+' },
    ],
    relatedIds: ['light-aputure-300d'],
  },
  {
    id: 'light-aputure-300d',
    type: 'lighting',
    title: 'Aputure LS 300d II',
    subtitle: 'LED Monolight · 300W',
    description:
      "Aputure's flagship daylight LED with incredible output, quiet cooling, and Bowens compatibility — the industry standard for video production.",
    imageUrl: pexels(3807277),
    category: 'continuous',
    brand: 'Aputure',
    featured: true,
    specifications: [
      { label: 'Power', value: '300W' },
      { label: 'Color Temp', value: '5600K' },
      { label: 'CRI', value: '96+' },
      { label: 'TLCI', value: '98+' },
      { label: 'Mount', value: 'Bowens' },
      { label: 'Noise', value: '< 30dB' },
    ],
    facts: [
      { id: 'f1', title: 'Industry standard', description: 'Used in professional film and YouTube productions worldwide.' },
      { id: 'f2', title: 'Whisper quiet', description: 'Under 30dB noise level for recording.' },
    ],
    timeline: [
      { year: 2020, title: '300d II released', description: 'Improved output and cooling.' },
    ],
    tags: ['continuous', 'led', 'aputure', 'professional', 'video'],
    trivia: [
      { question: 'What is the noise level of this light?', answer: 'Under 30dB' },
    ],
    relatedIds: ['light-putil-60d'],
  },
  {
    id: 'light-nanlite-forza-60',
    type: 'lighting',
    title: 'Nanlite Forza 60',
    subtitle: 'LED Monolight · 60W',
    description:
      'An ultra-portable daylight LED with impressive output for its size, battery operation, and Bowens mount — ideal for run-and-gun filmmakers.',
    imageUrl: pexels(1366919),
    category: 'continuous',
    brand: 'Nanlite',
    specifications: [
      { label: 'Power', value: '60W' },
      { label: 'Color Temp', value: '5600K' },
      { label: 'CRI', value: '95+' },
      { label: 'Mount', value: 'Bowens' },
      { label: 'Weight', value: '0.86kg' },
      { label: 'Battery', value: 'NP-F or V-mount' },
    ],
    facts: [
      { id: 'f1', title: 'Ultra-lightweight', description: 'Under 1kg including control box.' },
    ],
    timeline: [
      { year: 2020, title: 'Forza 60 launched', description: 'Nanlite enters compact LED market.' },
    ],
    tags: ['continuous', 'led', 'nanlite', 'portable', 'battery'],
    trivia: [
      { question: 'What is the weight of the Forza 60?', answer: '0.86kg' },
    ],
    relatedIds: ['light-putil-60d', 'light-aputure-300d'],
  },
  {
    id: 'light-godox-slr60',
    type: 'lighting',
    title: 'Godox SL-60W',
    subtitle: 'LED Video Light · 60W',
    description:
      'An affordable COB LED video light with Bowens mount, remote control, and quiet fan — the best entry-level continuous light for creators.',
    imageUrl: pexels(996512),
    category: 'continuous',
    brand: 'Godox',
    specifications: [
      { label: 'Power', value: '60W' },
      { label: 'Color Temp', value: '5600K' },
      { label: 'CRI', value: '95+' },
      { label: 'Mount', value: 'Bowens' },
      { label: 'Remote', value: 'Included' },
      { label: 'Fan Noise', value: '< 30dB' },
    ],
    facts: [
      { id: 'f1', title: 'Best budget LED', description: 'Incredible value for beginner content creators.' },
    ],
    timeline: [
      { year: 2019, title: 'SL-60W released', description: 'Godox enters LED video market.' },
    ],
    tags: ['continuous', 'led', 'godox', 'budget', 'entry-level'],
    trivia: [
      { question: 'What mount does this light use?', answer: 'Bowens mount' },
    ],
    relatedIds: ['light-putil-60d', 'light-nanlite-forza-60'],
  },
  {
    id: 'light-neewer-660-led',
    type: 'lighting',
    title: 'Neewer 660 LED Panel',
    subtitle: 'Bi-Color LED Panel · 40W',
    description:
      'A versatile bi-color LED panel with adjustable color temperature, barn doors, and diffuser — great for interviews and product photography.',
    imageUrl: pexels(1766838),
    category: 'led-panel',
    brand: 'Neewer',
    specifications: [
      { label: 'Power', value: '40W' },
      { label: 'Color Temp', value: '3200K-5600K' },
      { label: 'CRI', value: '90+' },
      { label: 'LEDs', value: '660 SMD LEDs' },
      { label: 'Dimming', value: '0-100%' },
      { label: 'Power', value: 'AC adapter or NP-F' },
    ],
    facts: [
      { id: 'f1', title: 'Bi-color', description: 'Adjustable from warm tungsten to daylight.' },
    ],
    timeline: [
      { year: 2018, title: '660 LED released', description: 'Popular budget panel light.' },
    ],
    tags: ['led-panel', 'bi-color', 'neewer', 'budget', 'interview'],
    trivia: [
      { question: 'How many LEDs does this panel have?', answer: '660 SMD LEDs' },
    ],
    relatedIds: ['light-godox-slr60'],
  },
];