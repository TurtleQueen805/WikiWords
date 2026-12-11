/* Player names: fun two-word names (kid-safe), and typed real names for rooms that allow them. */

const MP_ADJ = [
  "Happy",
  "Speedy",
  "Sleepy",
  "Brave",
  "Clever",
  "Sunny",
  "Jolly",
  "Mighty",
  "Cosmic",
  "Fuzzy",
  "Zippy",
  "Lucky",
  "Bouncy",
  "Sparkly",
  "Chill",
  "Witty",
];
const MP_ANI = [
  "Turtle",
  "Otter",
  "Panda",
  "Fox",
  "Koala",
  "Penguin",
  "Owl",
  "Llama",
  "Dolphin",
  "Hedgehog",
  "Narwhal",
  "Gecko",
  "Badger",
  "Puffin",
  "Axolotl",
  "Capybara",
];

export const funName = (n: unknown) => {
  const m = /^([A-Za-z]+) ([A-Za-z]+)$/.exec(String(n || ""));
  return !!m && MP_ADJ.includes(m[1]) && MP_ANI.includes(m[2]);
};
export const cleanReal = (n: unknown) => {
  const s = String(n || "")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
  return /^[\p{L}\p{N} .'-]{1,16}$/u.test(s) ? s : "";
};
export const rndName = () =>
  MP_ADJ[(Math.random() * MP_ADJ.length) | 0] + " " + MP_ANI[(Math.random() * MP_ANI.length) | 0];
