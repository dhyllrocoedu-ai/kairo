import { pexels } from '@/data/images';
import type { ContentItem } from '@/types';

export const cameraItems: ContentItem[] = [
  {
    id: 'camera-sony-a7iv',
    type: 'camera',
    title: 'Sony A7 IV',
    subtitle: 'Full-Frame Mirrorless · Sony',
    description:
      'The Sony A7 IV is a versatile full-frame mirrorless camera with a 33MP sensor, advanced autofocus, and 4K 60p video — a hybrid powerhouse for photographers and videographers.',
    imageUrl: pexels(1766838),
    category: 'mirrorless',
    brand: 'Sony',
    featured: true,
    specifications: [
      { label: 'Sensor', value: '33MP Full-Frame CMOS' },
      { label: 'ISO Range', value: '100–51200' },
      { label: 'AF Points', value: '759 phase-detect' },
      { label: 'Video', value: '4K 60p 10-bit' },
      { label: 'Burst', value: '10 fps' },
      { label: 'Stabilization', value: '5-axis IBIS' },
    ],
    facts: [
      { id: 'f1', title: 'Hybrid champion', description: 'Equally capable for stills and video with dedicated S-Cinetone color science.' },
      { id: 'f2', title: 'Real-time Eye AF', description: 'AI-powered eye detection for humans, animals, and birds.' },
    ],
    timeline: [
      { year: 2021, title: 'A7 IV launched', description: 'Successor to the popular A7 III.' },
    ],
    tags: ['mirrorless', 'sony', 'full-frame', 'hybrid', 'autofocus'],
  },
  {
    id: 'camera-canon-r5',
    type: 'camera',
    subtitle: 'Full-Frame Mirrorless · Canon',
    title: 'Canon EOS R5',
    description:
      'Canon\'s flagship mirrorless with a 45MP sensor, 8K video recording, and industry-leading Dual Pixel CMOS AF II — built for professionals.',
    imageUrl: pexels(1983037),
    category: 'mirrorless',
    brand: 'Canon',
    featured: true,
    specifications: [
      { label: 'Sensor', value: '45MP Full-Frame CMOS' },
      { label: 'ISO Range', value: '100–51200' },
      { label: 'AF Points', value: '1,053 areas' },
      { label: 'Video', value: '8K 30p / 4K 120p' },
      { label: 'Burst', value: '20 fps (electronic)' },
      { label: 'Stabilization', value: 'Up to 8 stops IBIS' },
    ],
    facts: [
      { id: 'f1', title: '8K pioneer', description: 'First Canon camera to offer 8K RAW video recording.' },
    ],
    timeline: [
      { year: 2020, title: 'R5 launched', description: 'Canon\'s mirrorless flagship arrives.' },
    ],
    tags: ['mirrorless', 'canon', 'full-frame', '8k', 'professional'],
  },
  {
    id: 'camera-nikon-z8',
    type: 'camera',
    title: 'Nikon Z8',
    subtitle: 'Full-Frame Mirrorless · Nikon',
    description:
      'The Z8 packs the flagship Z9\'s stacked sensor and processing into a smaller body, delivering 45MP stills and 8K video with blackout-free shooting.',
    imageUrl: pexels(273209),
    category: 'mirrorless',
    brand: 'Nikon',
    featured: true,
    specifications: [
      { label: 'Sensor', value: '45.7MP Stacked CMOS' },
      { label: 'ISO Range', value: '64–25600' },
      { label: 'AF Points', value: '493 phase-detect' },
      { label: 'Video', value: '8K 60p / 4K 120p' },
      { label: 'Burst', value: '20 fps (RAW)' },
      { label: 'Stabilization', value: '6-axis IBIS' },
    ],
    facts: [
      { id: 'f1', title: 'No mechanical shutter', description: 'Fully electronic shutter with zero blackout.' },
    ],
    timeline: [
      { year: 2023, title: 'Z8 launched', description: 'Baby Z9 brings flagship power to more users.' },
    ],
    tags: ['mirrorless', 'nikon', 'full-frame', 'stacked-sensor', '8k'],
  },
  {
    id: 'camera-fujifilm-xt5',
    type: 'camera',
    title: 'Fujifilm X-T5',
    subtitle: 'APS-C Mirrorless · Fujifilm',
    description:
      'Fujifilm\'s X-T5 combines classic dial-based controls with a 40MP X-Trans sensor, beloved for its film simulations and retro design.',
    imageUrl: pexels(996512),
    category: 'mirrorless',
    brand: 'Fujifilm',
    specifications: [
      { label: 'Sensor', value: '40MP APS-C X-Trans' },
      { label: 'ISO Range', value: '125–12800' },
      { label: 'AF Points', value: '425 phase-detect' },
      { label: 'Video', value: '6.2K 30p' },
      { label: 'Burst', value: '15 fps' },
      { label: 'Film Sims', value: '19 modes' },
    ],
    facts: [
      { id: 'f1', title: 'Film simulations', description: 'Legendary color science with Classic Chrome, Acros, and more.' },
      { id: 'f2', title: 'Dial-based design', description: 'Dedicated ISO, shutter speed, and exposure compensation dials.' },
    ],
    timeline: [
      { year: 2022, title: 'X-T5 launched', description: 'Return to photography-first design.' },
    ],
    tags: ['mirrorless', 'fujifilm', 'aps-c', 'film-simulation', 'retro'],
  },
  {
    id: 'camera-hasselblad-x2d',
    type: 'camera',
    title: 'Hasselblad X2D 100C',
    subtitle: 'Medium Format Mirrorless · Hasselblad',
    description:
      'A 100MP medium format mirrorless with 16-bit color and Hasselblad Natural Color Solution — the ultimate tool for studio and landscape photographers.',
    imageUrl: pexels(1366919),
    category: 'medium-format',
    brand: 'Hasselblad',
    featured: true,
    specifications: [
      { label: 'Sensor', value: '100MP Medium Format CMOS' },
      { label: 'ISO Range', value: '64–25600' },
      { label: 'Color Depth', value: '16-bit' },
      { label: 'Dynamic Range', value: '15 stops' },
      { label: 'Stabilization', value: '5-axis IBIS' },
      { label: 'Storage', value: '1TB internal SSD' },
    ],
    facts: [
      { id: 'f1', title: 'HNCS color', description: 'Hasselblad Natural Color Solution delivers unmatched color accuracy.' },
    ],
    timeline: [
      { year: 2023, title: 'X2D 100C launched', description: '100MP medium format with built-in SSD.' },
    ],
    tags: ['medium-format', 'hasselblad', '100mp', 'studio', 'landscape'],
  },
  {
    id: 'camera-ricoh-griii',
    type: 'camera',
    title: 'Ricoh GR III',
    subtitle: 'APS-C Compact · Ricoh',
    description:
      'The ultimate street photography camera — a pocketable APS-C compact with a sharp 28mm f/2.8 lens and snap focus for decisive moments.',
    imageUrl: pexels(1595391),
    category: 'compact',
    brand: 'Ricoh',
    specifications: [
      { label: 'Sensor', value: '24MP APS-C CMOS' },
      { label: 'Lens', value: '18.3mm f/2.8 (28mm eq.)' },
      { label: 'ISO Range', value: '100–102400' },
      { label: 'AF', value: 'Hybrid + Snap Focus' },
      { label: 'Stabilization', value: '3-axis SR' },
      { label: 'Weight', value: '257g' },
    ],
    facts: [
      { id: 'f1', title: 'Snap Focus', description: 'Pre-set focus distance for instant zone focusing — street photography gold.' },
      { id: 'f2', title: 'Pocket power', description: 'Full APS-C sensor in a jacket-pocket body.' },
    ],
    timeline: [
      { year: 2019, title: 'GR III launched', description: 'Redesigned from the ground up.' },
    ],
    tags: ['compact', 'ricoh', 'aps-c', 'street', 'pocketable'],
  },
  {
    id: 'camera-leica-q3',
    type: 'camera',
    title: 'Leica Q3',
    subtitle: 'Full-Frame Compact · Leica',
    description:
      'A luxury full-frame compact with a fixed Summilux 28mm f/1.7 lens and 60MP sensor — crafted for photographers who value image quality above all.',
    imageUrl: pexels(2101541),
    category: 'compact',
    brand: 'Leica',
    featured: true,
    specifications: [
      { label: 'Sensor', value: '60MP Full-Frame BSI CMOS' },
      { label: 'Lens', value: 'Summilux 28mm f/1.7 ASPH' },
      { label: 'ISO Range', value: '50–100000' },
      { label: 'Video', value: '8K 30p' },
      { label: 'EVF', value: '5.76M-dot OLED' },
      { label: 'Build', value: 'Magnesium alloy' },
    ],
    facts: [
      { id: 'f1', title: 'Leica look', description: 'Legendary rendering with micro-contrast and smooth bokeh.' },
    ],
    timeline: [
      { year: 2023, title: 'Q3 launched', description: '60MP sensor and 8K video in the Q line.' },
    ],
    tags: ['compact', 'leica', 'full-frame', 'luxury', 'fixed-lens'],
  },
  {
    id: 'camera-dji-mavic3',
    type: 'camera',
    title: 'DJI Mavic 3 Pro',
    subtitle: 'Drone Camera · DJI',
    description:
      'A triple-camera drone system with a Hasselblad main camera, offering 4/3 CMOS sensor and 5.1K video for aerial cinematography.',
    imageUrl: pexels(3807277),
    category: 'drone',
    brand: 'DJI',
    specifications: [
      { label: 'Main Sensor', value: '4/3 CMOS 20MP Hasselblad' },
      { label: 'Tele Cameras', value: '70mm + 166mm' },
      { label: 'Video', value: '5.1K 50p / 4K 120p' },
      { label: 'Flight Time', value: '43 minutes' },
      { label: 'Range', value: '15 km' },
      { label: 'Obstacle Avoidance', value: 'Omnidirectional' },
    ],
    facts: [
      { id: 'f1', title: 'Hasselblad color', description: 'HNCS brings Hasselblad color science to aerial imaging.' },
    ],
    timeline: [
      { year: 2023, title: 'Mavic 3 Pro launched', description: 'Triple-camera aerial system.' },
    ],
    tags: ['drone', 'dji', 'aerial', 'hasselblad', 'cinematography'],
  },
];