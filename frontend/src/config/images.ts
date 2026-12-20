/**
 * Centralized Campus Photography Configuration
 *
 * All images point to actual Bengal College of Engineering and Technology (BCET)
 * photographs stored under `frontend/public/images/`.
 *
 * To replace or add photographs later, update the files in `public/images/`
 * and adjust the entries below — every section (Hero, Welcome, Gallery, Login)
 * reads from this single module.
 */

export interface CampusPhoto {
  id: string;
  src: string;
  alt: string;
  label: string;
  caption: string;
  aspect: 'wide' | 'landscape' | 'classic';
  objectPosition?: string;
}

export const CAMPUS_IMAGES = {
  campusAerial: {
    id: 'campus-aerial',
    src: '/images/bcet-campus-aerial.jpg',
    alt: 'Aerial view of Bengal College of Engineering and Technology main entrance gate and campus avenue in Durgapur',
    label: 'Campus Aerial View',
    caption: 'Elevated view of the BCET main entrance gate, academic blocks, and tree-lined campus avenue.',
    aspect: 'wide' as const,
    objectPosition: 'center center',
  },
  mainGate: {
    id: 'main-gate',
    src: '/images/bcet-main-gate.jpg',
    alt: 'Main entrance gate of Bengal College of Engineering and Technology, Bidhan Nagar, Durgapur',
    label: 'Main Entrance Gate',
    caption: 'The main entrance archway welcoming students and visitors to BCET, Bidhan Nagar, Durgapur.',
    aspect: 'classic' as const,
    objectPosition: 'center 35%',
  },
  cstBlock: {
    id: 'cst-block',
    src: '/images/bcet-cst-block.jpg',
    alt: 'Computer Science and Technology Block at Bengal College of Engineering and Technology',
    label: 'Computer Science & Technology Block',
    caption: 'The Computer Science and Technology academic building framed by campus greenery.',
    aspect: 'landscape' as const,
    objectPosition: 'center 30%',
  },
  centralLibrary: {
    id: 'central-library',
    src: '/images/bcet-central-library.jpg',
    alt: 'Central Library building at Bengal College of Engineering and Technology',
    label: 'Central Library',
    caption: 'The BCET Central Library building serving students, researchers, and faculty.',
    aspect: 'classic' as const,
    objectPosition: 'center 35%',
  },
} satisfies Record<string, CampusPhoto>;

export const HERO_SLIDES: CampusPhoto[] = [
  CAMPUS_IMAGES.campusAerial,
  CAMPUS_IMAGES.centralLibrary,
  CAMPUS_IMAGES.cstBlock,
  CAMPUS_IMAGES.mainGate,
];

export const GALLERY_PHOTOS: CampusPhoto[] = [
  CAMPUS_IMAGES.campusAerial,
  CAMPUS_IMAGES.centralLibrary,
  CAMPUS_IMAGES.cstBlock,
  CAMPUS_IMAGES.mainGate,
];

export const LOGIN_SLIDES: CampusPhoto[] = [
  CAMPUS_IMAGES.mainGate,
  CAMPUS_IMAGES.centralLibrary,
  CAMPUS_IMAGES.cstBlock,
];
