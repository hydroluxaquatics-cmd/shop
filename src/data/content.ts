import { CareGuide, CustomerReview, FaqItem } from '../types';

export const INITIAL_REVIEWS: CustomerReview[] = [];

export const CARE_GUIDES: CareGuide[] = [
  {
    id: 'guide-setup',
    stepNumber: '01',
    title: 'Setting Up Your 4-in-1 Tank',
    duration: '30 min setup',
    difficulty: 'Beginner Friendly',
    summary:
      'Place your tank safely, set the heater in °C, turn on the oxygen pump, and set your day-and-night LED timer before adding fish.',
    hardwareFocus: 'Aquarium · Oxygen · Light · Heater',
    steps: [
      {
        id: 'setup-1',
        heading: 'Put the Tank on a Flat Spot Away from Direct Sun',
        instruction:
          'Place the tank on a flat, sturdy table away from windows so direct sunlight does not heat the water or grow green algae.',
        targetMetric: 'Flat level · Out of direct sun',
      },
      {
        id: 'setup-2',
        heading: 'Fill & Remove Chlorine Before Plugging In',
        instruction:
          'Add rinsed gravel or sand, fill with room-temperature tap water mixed with water conditioner, and make sure the back pump is underwater before turning power on.',
        targetMetric: '0 Chlorine · Water conditioner added',
      },
      {
        id: 'setup-3',
        heading: 'Set Heater to 25°C & Turn On Gentle Bubbles',
        instruction:
          'Set the Water Heater controller between 24°C–26°C for most tropical fish and adjust the Oxygen Pump dial for steady, calm bubbles.',
        targetMetric: '25°C ± 1°C · Calm ripples',
      },
      {
        id: 'setup-4',
        heading: 'Start with 6 Hours of LED Light Per Day',
        instruction:
          'Run the Aquarium LED Light at medium brightness for 6 hours daily during week one so good bacteria grow before algae appears.',
        targetMetric: '6 hrs/day · Medium brightness',
      },
    ],
  },
  {
    id: 'guide-cycling',
    stepNumber: '02',
    title: 'Getting Your Water Safe for Fish',
    duration: '3–6 weeks',
    difficulty: 'Essential Step',
    summary:
      'Grow good filter bacteria first so toxic fish waste (ammonia & nitrite) breaks down cleanly before adding livestock.',
    hardwareFocus: 'Filter Sponge · Oxygen Pump',
    steps: [
      {
        id: 'cycle-1',
        heading: 'Keep Oxygen & Heater Running 24/7',
        instruction:
          'Beneficial filter bacteria need dissolved oxygen and multiply fastest around 26°C—keep your air pump and heater running day and night.',
        targetMetric: '24/7 Oxygen · 26°C',
      },
      {
        id: 'cycle-2',
        heading: 'Add Starter Bacteria & Small Ammonia Source',
        instruction:
          'Dose starter filter bacteria and add a tiny pinch of fish food every few days to feed Nitrosomonas and Nitrospira bacteria inside the sponge filter.',
        targetMetric: '1.0–2.0 ppm starter ammonia',
      },
      {
        id: 'cycle-3',
        heading: 'Confirm Safe Water Readings Before Fish',
        instruction:
          'Test twice weekly with liquid drop reagents. When ammonia and nitrite read 0 ppm for 24+ hours and nitrate stays under 40 ppm, your cycle is complete.',
        targetMetric: '0 Ammonia · 0 Nitrite · <40 ppm Nitrate',
      },
    ],
  },
  {
    id: 'guide-acclimation',
    stepNumber: '03',
    title: 'Adding New Fish Safely & Feeding',
    duration: '45 min arrival',
    difficulty: 'Beginner Friendly',
    summary:
      'Match water temperature slowly when bringing fish home, then feed small clean portions so the water stays clear.',
    hardwareFocus: 'Lighting · Heating',
    steps: [
      {
        id: 'acc-1',
        heading: 'Dim the LED Bar & Float the Bag',
        instruction:
          'Switch the LED Light Bar to soft blue mode to keep new fish calm and float the sealed plastic bag in the tank for 15 minutes to match temperature.',
        targetMetric: '15 min temp match',
      },
      {
        id: 'acc-2',
        heading: 'Mix Tank Water Slowly into the Bag',
        instruction:
          'Open the bag and add 60 ml (about 4 tablespoons) of tank water every 10 minutes for 30 minutes, then gently net the fish into the tank—do not pour store bag water in.',
        targetMetric: '30 min slow mix',
      },
      {
        id: 'acc-3',
        heading: 'Follow the Two-Minute Feeding Rule',
        instruction:
          'Feed small pinches once or twice daily that fish finish within two minutes. Leftover food rots quickly and clouds the water.',
        targetMetric: '1–2 feedings/day · <2 min',
      },
    ],
  },
  {
    id: 'guide-weekly',
    stepNumber: '04',
    title: '15-Minute Weekly Cleaning Routine',
    duration: '15 min / week',
    difficulty: 'Ongoing Care',
    summary:
      'Keep your water crystal clear and your fish happy with a quick weekly refresh that protects good filter bacteria.',
    hardwareFocus: 'Aquarium · Filter',
    steps: [
      {
        id: 'wk-1',
        heading: 'Change 25% Water & Clean Gravel',
        instruction:
          'Remove a quarter of the tank water weekly and refill with clean, dechlorinated water at roughly the same °C temperature.',
        targetMetric: '25% weekly change',
      },
      {
        id: 'wk-2',
        heading: 'Rinse Filter Sponges in Old Tank Water Only',
        instruction:
          'Squeeze the filter sponge gently in your bucket of old tank water—never wash it under raw tap water, which kills good bacteria.',
        targetMetric: 'No tap-water rinse',
      },
      {
        id: 'wk-3',
        heading: 'Wipe Glass & Check Bubbles and °C Display',
        instruction:
          'Wipe the inside glass with a soft pad and double-check that fine air bubbles and your digital °C heater reading look steady.',
        targetMetric: 'Crystal clarity · Steady °C',
      },
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-4',
    category: 'Sizing & Finishes',
    question: 'Are the frame finishes waterproof, and can I customize the LED light color?',
    answer:
      'Yes! All tank frames and cabinet stands come in water-resistant factory finishes. Our standalone Aquarium LED Light Bar includes 3-mode White + Blue double-color lighting out of the box, plus an optional Built-in Adjustable WRGB upgrade (+₱280) with a 24-key wireless remote and built-in auto day/night sensor.',
  },
  {
    id: 'faq-7',
    category: 'Shipping & Warranty',
    question: 'How do you make sure glass tanks do not break during delivery?',
    answer:
      'Every tank ships inside double-walled cartons with thick corner foam guards. Orders ₱2,000+ get FREE safe standard shipping, and if any glass arrives cracked or chipped, send a photo within 48 hours for a free replacement.',
  },
  {
    id: 'faq-6',
    category: 'Fish Care',
    question: 'How long should I wait before putting fish in a brand-new tank?',
    answer:
      'Cycle the tank for 3 to 6 weeks (see Guide 02) until ammonia and nitrite both test at 0 ppm. Using bottled starter bacteria speeds up colonization and prevents New Tank Syndrome.',
  },
  {
    id: 'faq-9',
    category: 'Shipping & Warranty',
    question: 'How much is shipping, how long does delivery take, and do you accept COD?',
    answer:
      'Standard Delivery is ₱120 nationwide (FREE on orders ₱2,000+) and takes 2–3 days in Metro Manila, 2–4 days in Provincial Luzon, and 4–7 days in Visayas & Mindanao. Fast Express Delivery is ₱250 for 1–2 day Metro Manila & nearby Luzon arrival. Cash on Delivery (COD) and cards are accepted.',
  },
  {
    id: 'faq-2',
    category: 'All-in-One Kits',
    question: 'Is this easy to set up if I have never owned fish before?',
    answer:
      'Yes! The filter, heater, and air pump slot right into the back compartment with no complicated plumbing. Just follow Guide 01 in our Care Guides tab to fill the tank and plug everything in.',
  },
  {
    id: 'faq-5',
    category: 'Fish Care',
    question: 'Should I leave the oxygen pump and heater plugged in all day and night?',
    answer:
      'Yes. Leave both your °C heater and oxygen pump running 24/7. The heater turns itself on and off automatically to hold a steady temperature (around 25°C–26°C), and overnight bubbles keep oxygen high while lights are off.',
  },
  {
    id: 'faq-1',
    category: 'All-in-One Kits',
    question: 'What comes inside every HydroLux All-in-One Tank?',
    answer:
      'Every All-in-One tank includes 4 matching parts: (1) an extra-clear glass tank with a built-in back filter and foam mat, (2) a bright LED light bar with timer, (3) a quiet oxygen air pump with airstone, and (4) a shatter-resistant °C water heater made to fit your tank size.',
  },
  {
    id: 'faq-8',
    category: 'Shipping & Warranty',
    question: 'What does the warranty cover?',
    answer:
      'Your LED light, oxygen pump, and digital °C heater are covered by a 1-year local replacement warranty, and the glass tank silicone seams are covered by a 3-year no-leak guarantee.',
  },
  {
    id: 'faq-3',
    category: 'Sizing & Finishes',
    question: 'What tank size should I buy for my first fish?',
    answer:
      'Pick 19L (5 Gal) or 38L (10 Gal) for a single Betta fish or small shrimp. Pick 75L (20 Gal) or 151L (40 Gal) if you want a group of peaceful fish like tetras, guppies, or rasboras—bigger tanks stay cleaner and are actually easier for beginners.',
  },
];
