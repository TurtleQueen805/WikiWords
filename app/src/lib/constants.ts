/* Fixed data: word lists, starter puzzles, packs, colours. Carried over from the single-file app. */
import type { Article } from "./types";

export const COLORS = [
  "#ff4fa3",
  "#3de0ff",
  "#8cf56b",
  "#ffd23f",
  "#b98cff",
  "#ff8a3d",
  "#4dffc3",
  "#ff6b6b",
  "#7aa2ff",
  "#f9a8ff",
];

// Word-count slider: the grid size and directions grow with the number of words.
export const CHECKPOINTS = [
  { v: 8, name: "Chill" },
  { v: 12, name: "Classic" },
  { v: 16, name: "Tricky" },
  { v: 20, name: "Tough" },
  { v: 25, name: "Epic" },
];
export const COUNT_MIN = 5,
  COUNT_MAX = 30;

export const SAMPLES = [
  "Minecraft",
  "Taylor Swift",
  "Black hole",
  "Ancient Egypt",
  "Basketball",
  "Harry Potter",
  "Volcano",
  "Solar System",
];

export const FALLBACK: Article = {
  title: "Apollo 11",
  text: "Apollo 11 was the American spaceflight that first landed humans on the Moon. Commander Neil Armstrong and lunar module pilot Buzz Aldrin landed the lunar module Eagle on July 20, 1969, while Michael Collins stayed in lunar orbit aboard the command module Columbia. Armstrong became the first person to step onto the lunar surface, and Aldrin joined him about twenty minutes later. NASA launched the mission on a Saturn V rocket from Kennedy Space Center in Florida. The landing site was a flat plain called the Sea of Tranquility. Armstrong and Aldrin collected lunar rock samples, set up science experiments and planted an American flag. The astronauts returned to Earth and splashed down in the Pacific Ocean, where the aircraft carrier Hornet recovered them. Apollo 11 fulfilled a goal that President John F. Kennedy set in 1961 during the Space Race with the Soviet Union. Mission Control in Houston guided the astronauts throughout the flight. Neil Armstrong said one small step for man. Buzz Aldrin and Neil Armstrong spent about two hours outside the Eagle. Michael Collins orbited alone in Columbia.",
};

export const STARTERS: Article[] = [
  FALLBACK,
  {
    title: "Honey bee",
    text: "The honey bee is a flying insect that lives in large colonies inside a hive. Each colony has one queen, thousands of female worker bees and a few hundred male drones. Worker bees collect nectar and pollen from flowers, and they turn nectar into honey to feed the colony through winter. While they visit flowers, honey bees carry pollen from plant to plant, which helps apples, almonds, blueberries and many other crops grow. Bees build honeycomb from wax made in their own bodies, and each six-sided cell can hold honey, pollen or a growing larva. A worker bee tells her sisters where food is by doing a waggle dance that points toward the flowers. Beekeepers keep honey bees in wooden hives and collect extra honey and beeswax. The queen lays up to two thousand eggs a day. Honey bees face threats from Varroa mites, pesticides and the loss of wild flowers. The western honey bee came from Europe, Africa and Asia and now lives on every continent except Antarctica. Worker bees guard the hive, clean cells and fan their wings to cool the honeycomb. Pollen gives bees protein, while nectar and honey give them energy.",
  },
  {
    title: "Volcano",
    text: "A volcano is an opening in the crust of a planet where molten rock, ash and gases escape from below the surface. Molten rock underground is called magma, and once it reaches the surface it is called lava. Many volcanoes form where tectonic plates pull apart or push together, such as around the Pacific Ring of Fire. Others, like the volcanoes of Hawaii, form over hot spots deep in the mantle. Mauna Loa in Hawaii is one of the largest volcanoes on Earth, and Olympus Mons on Mars is the tallest known volcano in the Solar System. Some volcanoes erupt gently with rivers of lava, while others explode and send ash clouds high into the sky. The eruption of Mount Vesuvius in the year 79 buried the Roman towns of Pompeii and Herculaneum. Krakatoa erupted in 1883 with one of the loudest sounds ever recorded. Scientists called volcanologists watch for earthquakes, gas and swelling ground to warn people before an eruption. Volcanic ash makes soil rich, so farmers often grow crops near volcanoes. Iceland, Indonesia, Japan and Italy all have active volcanoes. Lava cools into rocks such as basalt, pumice and obsidian.",
  },
  {
    title: "Solar System",
    text: "The Solar System is the Sun and everything that orbits it, including eight planets, dwarf planets, moons, asteroids and comets. The four inner planets, Mercury, Venus, Earth and Mars, are small and rocky. The four outer planets, Jupiter, Saturn, Uranus and Neptune, are giant worlds made mostly of gas and ice. Jupiter is the largest planet, and its Great Red Spot is a storm bigger than Earth. Saturn is famous for its bright rings of ice and rock. Between Mars and Jupiter lies the asteroid belt, and beyond Neptune lies the Kuiper belt, home to the dwarf planet Pluto. The Sun holds more than ninety nine percent of the mass of the Solar System, and its gravity keeps the planets in their orbits. Earth is the only planet known to have life and liquid water on its surface. Venus is the hottest planet because its thick clouds trap heat. Mars has the giant volcano Olympus Mons and the deep canyon Valles Marineris. Comets travel from the distant Oort cloud and grow glowing tails when they come close to the Sun. Space probes such as Voyager, Cassini and New Horizons have visited the outer planets.",
  },
];

export const STOP = new Set<string>(
  "a about above across after afterwards again against all almost alone along already also although always am among amongst an and another any anyhow anyone anything anyway anywhere are around as at back be became because become becomes becoming been before beforehand behind being below beside besides between beyond both but by can cannot could did do does doing done down due during each either else elsewhere enough even ever every everyone everything everywhere except few first for former formerly from further get gets give given gives go goes going gone got had has have having he hence her here hereby herein hers herself him himself his how however i if in indeed instead into is it its itself just keep last later latter least less made make makes making many may me meanwhile might mine more moreover most mostly much must my myself namely near nearly neither never nevertheless new next no nobody none nor not nothing now nowhere of off often on once one only onto or other others otherwise our ours ourselves out over own part per perhaps please put quite rather really said same say says see seem seemed seeming seems several she should show since so some somehow someone something sometime sometimes somewhere still such take taken than that the their theirs them themselves then thence there thereafter thereby therefore therein these they thing things this those though through throughout thus to together too took toward towards under until up upon us use used uses using very via was way we well were what whatever when whence whenever where whereas whereby wherein whether which while who whoever whole whom whose why will with within without would yet you your yours yourself yourselves two three four five six seven eight nine ten eleven twelve twenty thirty hundred thousand million billion second third early late called known including include includes included like large small great high long born died year years time times day days people person name named period number left right largest major main various based following total approximately roughly century centuries january february march april june july august september october november december monday tuesday wednesday thursday friday saturday sunday retrieved archived original isbn doi pmid issn press university journal edit cite citation needed wikipedia article references external links notes further reading pdf html www http https com org page pages vol pp ed eds et al accessed archive help category categories list jstor oclc bibcode wayback machine according although became began began however including".split(
    /\s+/,
  ),
);

export const PRAISE = ["Nice!", "Boom!", "Got it!", "Sharp eyes!", "Yesss!", "Nailed it!", "On fire 🔥", "Too easy!"];

/* Effect styles: how selecting and solving look. Switch with the Effects dropdown. */
export const EFFECTS = {
  bubble: "Bubble pop",
  neon: "Neon glow",
  pixel: "Pixel burst",
  confetti: "Confetti",
  wave: "Wave flip",
} as const;
export type Effect = keyof typeof EFFECTS;
