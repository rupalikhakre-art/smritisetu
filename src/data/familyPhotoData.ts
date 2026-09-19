/**
 * familyPhotoData.ts — Demo family member profiles for the
 * "Mukh Chinibo" (Recognise the Face) Photo & Video Game — Game 5
 * ─────────────────────────────────────────────────────────────────
 * In production, caregivers upload real family photos/short video clips
 * via the caregiver portal. For this prototype we use:
 *  - Emoji-style avatar initials with rich gradients
 *  - A simulated "video" panel that animates the avatar with a speaking
 *    caption (since we cannot embed real video in a demo build)
 *  - 3 memory cue "clues" shown one at a time before the reveal
 *
 * Each member has:
 *  - name, regionalName, relation, initials, avatar gradient
 *  - 3 progressively easier photo/video clues (shown as captions on the avatar)
 *  - A fun fact that appears after the reveal
 */

export interface FamilyPhotoMember {
  id: string;
  name: string;
  regionalName: string;
  relation: string;
  relationAssamese: string;
  initials: string;
  avatarGradient: string;   // Tailwind gradient classes
  emoji: string;            // A characteristic emoji for the person
  /** 3 clues, easiest last — shown one at a time */
  clues: {
    en: string;
    as: string;
  }[];
  /** Short video caption — shown while the "video" animation plays */
  videoCaption: {
    en: string;
    as: string;
  };
  /** Fun fact revealed after correct answer */
  funFact: string;
}

export const DEMO_PHOTO_MEMBERS: FamilyPhotoMember[] = [
  {
    id: 'fp-bikram',
    name: 'Bikram Baruah',
    regionalName: 'বিক্ৰম বৰুৱা',
    relation: 'Son',
    relationAssamese: 'পুত্ৰ',
    initials: 'BB',
    avatarGradient: 'from-sky-400 to-sky-600',
    emoji: '👨‍💼',
    clues: [
      { en: 'This person works at a bank in Guwahati.', as: 'এই মানুহজন গুৱাহাটীত বেংকত কাম কৰে।' },
      { en: 'He visits you every Sunday with sweets.', as: 'তেওঁ প্ৰতি দেওবাৰে মিঠাই লৈ আহে।' },
      { en: 'He has short hair and always wears a white shirt.', as: 'তেওঁৰ চুটি চুলি আৰু সদায় বগা চাৰ্ট পিন্ধে।' },
    ],
    videoCaption: {
      en: '"Maa, I am Bikram. I just came to see how you are doing!"',
      as: '"মা, মই বিক্ৰম। তোমাক চাবলৈ আহিছোঁ!"',
    },
    funFact: 'Bikram loves cooking fish curry for you on holidays 🐟',
  },
  {
    id: 'fp-junmoni',
    name: 'Junmoni Saikia',
    regionalName: 'জুনমণি শইকীয়া',
    relation: 'ASHA Worker',
    relationAssamese: 'স্বাস্থ্যকৰ্মী',
    initials: 'JS',
    avatarGradient: 'from-emerald-400 to-teal-600',
    emoji: '👩‍⚕️',
    clues: [
      { en: 'This person wears a green sari and carries a medicine bag.', as: 'এই মানুহজনী সেউজীয়া চাদৰ পিন্ধে আৰু ঔষধৰ বেগ লৈ আহে।' },
      { en: 'She checks your blood pressure every week.', as: 'তেওঁ প্ৰতি সপ্তাহত তোমাৰ ৰক্তচাপ পৰীক্ষা কৰে।' },
      { en: 'She always greets you warmly and asks about your medicine.', as: 'তেওঁ সদায় উষ্ণতাৰে অভিনন্দন জনায় আৰু ঔষধৰ বিষয়ে সুধিয়ে।' },
    ],
    videoCaption: {
      en: '"Namaskar Ananya Baideo! I am Junmoni, your health worker. How are you feeling today?"',
      as: '"নমস্কাৰ অনন্যা বাইদেউ! মই জুনমণি, আপোনাৰ স্বাস্থ্যকৰ্মী।"',
    },
    funFact: 'Junmoni has been your health worker for 3 years and remembers your birthday 💚',
  },
  {
    id: 'fp-priya',
    name: 'Priya Baruah',
    regionalName: 'প্ৰিয়া বৰুৱা',
    relation: 'Granddaughter',
    relationAssamese: 'নাতিনী',
    initials: 'PB',
    avatarGradient: 'from-pink-400 to-rose-500',
    emoji: '👧',
    clues: [
      { en: 'This person loves to draw pictures of birds and trees.', as: 'এই মানুহজনী চৰাই আৰু গছৰ ছবি আঁকিবলৈ ভাল পায়।' },
      { en: 'She calls you "Aita" and brings you sweets from school.', as: 'তেওঁ তোমাক "আইতা" বোলে আৰু স্কুলৰ পৰা মিঠাই আনে।' },
      { en: 'She is the youngest in the family and always has her hair in two braids.', as: 'তেওঁ পৰিয়ালৰ কনিষ্ঠ সদস্য আৰু সদায় দুটা বিনুনি কৰে।' },
    ],
    videoCaption: {
      en: '"Aita! It is me Priya! I drew a picture of our house for you!"',
      as: '"আইতা! মই প্ৰিয়া! তোমাৰ বাবে আমাৰ ঘৰৰ ছবি আঁকিলোঁ!"',
    },
    funFact: 'Priya always saves the first sweet she gets for her Aita 🍬',
  },
  {
    id: 'fp-hemanta',
    name: 'Hemanta Devi',
    regionalName: 'হেমন্ত দেৱী',
    relation: 'Neighbour & Friend',
    relationAssamese: 'চুবুৰীয়া',
    initials: 'HD',
    avatarGradient: 'from-amber-400 to-orange-500',
    emoji: '👵',
    clues: [
      { en: 'This person lives in the house next door and has a mango tree.', as: 'এই মানুহজনী কাষৰ ঘৰত থাকে আৰু তেওঁৰ আম গছ আছে।' },
      { en: 'She shares her home-made rice cakes with you every Bihu.', as: 'তেওঁ প্ৰতি বিহুতে নিজে বনোৱা পিঠা ভাগ কৰি দিয়ে।' },
      { en: 'She has silver hair and always wears a yellow mekhela chador.', as: 'তেওঁৰ রূপালী চুলি আৰু সদায় হালধীয়া মেখেলা চাদৰ পিন্ধে।' },
    ],
    videoCaption: {
      en: '"Ananya! Come sit with me. I made fresh jolpan for both of us!"',
      as: '"অনন্যা! আহা বহা। মই দুয়ো জনৰ বাবে জলপান বনালোঁ!"',
    },
    funFact: 'Hemanta and you have been friends for over 30 years 🌻',
  },
];

/** Returns all members in random order */
export function getShuffledPhotoMembers(): FamilyPhotoMember[] {
  return [...DEMO_PHOTO_MEMBERS].sort(() => Math.random() - 0.5);
}

