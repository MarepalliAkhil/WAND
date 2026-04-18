export const spellDictionary = [
  {
    id: 1,
    name: "Lumos Maxima",
    category: "Light & Display",
    description: "Generates a blinding flash of digital light, maximizing screen brightness instantly.",
    actionText: "Screen brightness maxed via Lumos Maxima."
  },
  {
    id: 2,
    name: "Nox",
    category: "Light & Display",
    description: "Extinguishes all digital luminescence, plunging the interface into deep dark mode.",
    actionText: "Dark mode initiated via Nox."
  },
  {
    id: 3,
    name: "Alohomora",
    category: "Utility",
    description: "Unlocks encrypted files and bypasses basic digital barricades.",
    actionText: "File unlocked via Alohomora."
  },
  {
    id: 4,
    name: "Reparo",
    category: "Utility",
    description: "Instantly debugs minor syntax errors and mends broken directory links.",
    actionText: "Syntax errors mended via Reparo."
  },
  {
    id: 5,
    name: "Accio Data",
    category: "Web & Apps",
    description: "Summons remote JSON payloads via asynchronous fetching.",
    actionText: "API payload summoned via Accio."
  },
  {
    id: 6,
    name: "Portus",
    category: "Web & Apps",
    description: "Transforms a standard div into an interactive routing portal.",
    actionText: "Portkey generated via Portus."
  },
  {
    id: 7,
    name: "Imperio",
    category: "System Control",
    description: "Grants absolute administrative control over background system processes.",
    actionText: "System process overridden via Imperio."
  },
  {
    id: 8,
    name: "Obliviate",
    category: "System Control",
    description: "Erases browser cache, cookies, and local storage without a trace.",
    actionText: "Local storage wiped via Obliviate."
  },
  {
    id: 9,
    name: "Expecto Patronum",
    category: "Special Effects",
    description: "Conjures a powerful guardian firewall to repel malicious cyber-dementors.",
    actionText: "Firewall conjured via Expecto Patronum."
  },
  {
    id: 10,
    name: "Protego Totalum",
    category: "Special Effects",
    description: "Envelops the application in a glowing, impenetrable magical shield animation.",
    actionText: "Shield animated via Protego Totalum."
  }
];

// Helper to group spells by category for formatting Grimoire pages
export const getCategorizedSpells = () => {
  const categories = {};
  spellDictionary.forEach(spell => {
    if (!categories[spell.category]) {
      categories[spell.category] = [];
    }
    categories[spell.category].push(spell);
  });
  return categories;
};
