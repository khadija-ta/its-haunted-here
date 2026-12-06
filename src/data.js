// Fixed lists the site uses. Stories themselves come from the database.
// Story types: 'folklore' | 'encounter' | 'legend'

// `bounds` = rough box around each city: [[south, west], [north, east]].
// Stories can only be pinned inside it.
export const CITIES = {
  'ann-arbor': { name: 'Ann Arbor', center: [42.2808, -83.743], zoom: 16, bounds: [[42.22, -83.8], [42.325, -83.67]] },
  lahore: { name: 'Lahore', center: [31.5700, 74.3310], zoom: 16, bounds: [[31.38, 74.2], [31.64, 74.48]] }, // center is between the Walled City and Mall Road
}

export const PLACE_TYPES = ['Old tree', 'Graveyard', 'Haveli / old house', 'Historic site', 'Campus', 'Restaurant / shop', 'Street / road', 'Other']
export const TIMES_OF_DAY = ['Dawn', 'Morning', 'Afternoon', 'Dusk', 'Evening', 'Night', 'Middle of the night']

export const STORY_TYPES = {
  folklore: { label: 'Local folklore' },
  encounter: { label: 'Personal encounter' },
  legend: { label: 'Invented legend' },
}

// "What happened" tags. `urdu` labels are shown on Lahore stories only.
export const TAGS = {
  whispers: { label: 'Whispers', urdu: 'سرگوشیاں', roman: 'sargoshiyan' },
  footsteps: { label: 'Footsteps on stairs or roof' },
  voice: { label: 'A voice calling your name' },
  knocking: { label: 'Knocking' },
  laughter: { label: 'Laughter or giggling' },
  cold: { label: 'Cold spot' },
  touch: { label: 'Unseen touch' },
  pressed: { label: 'Pressed down in sleep', urdu: 'بختک', roman: 'bakhtak' },
  watched: { label: 'Feeling watched' },
  moving: { label: 'Things moving or falling' },
  doors: { label: 'Doors opening or closing' },
  lights: { label: 'Lights or electronics acting up' },
  food: { label: 'Food spoiling fast' },
  smell: { label: 'Strange smell' },
  figure: { label: 'A figure' },
  animals: { label: 'Animals acting strange' },
}

// Tag groups, in the order they appear on the Post form
export const TAG_GROUPS = [
  { label: 'Sounds', ids: ['whispers', 'footsteps', 'voice', 'knocking', 'laughter'] },
  { label: 'Body', ids: ['cold', 'touch', 'pressed', 'watched'] },
  { label: 'Surroundings', ids: ['moving', 'doors', 'lights', 'food', 'smell'] },
  { label: 'Sightings', ids: ['figure', 'animals'] },
]
