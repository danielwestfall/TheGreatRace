// What the streets of the new cities are made of. The places themselves are in js/custom.js.
const ASIA = (() => {
  // How the way up and the high path look in each city. Anywhere else it is a market stall and a tiled roof.
  const DECKS = { hkCity: ['crates', 'tile'], sgOldCity: ['crates', 'tile'], sgNewCity: ['planter', 'skyway'], myPenangCity: ['stall', 'tile'], myKLCity: ['car', 'train'], eraModernCity: ['car', 'train'], eraOldCity: ['crates', 'tram'],
    idSelatCity: ['crates', 'tile'], idSingkawangCity: ['crates', 'tile'], idSemarangCity: ['stall', 'tile'], phBinondoCity: ['crates', 'tile'], phBanaue: ['ladder', 'terrace'], khTonleSap: ['ladder', 'stilt'], khPhnomPenhCity: ['stall', 'tile'] };
  // What is in the way in each city: t = traffic coming at you, c = a stack on the ground, n = a load that goes up and down on a rope, or a drone.
  const STREET = { sgOldCity: ['trishaw', 'sacks', 'net'], sgNewCity: ['scooter', 'orchids', 'drone'], myPenangCity: ['trishaw', 'durians', 'net'], myKLCity: ['scooter', 'durians', 'drone'], hkCity: ['taxi', 'steamers', 'net'], taipeiCity: ['scooter', 'steamers', 'drone'],
    idSelatCity: ['becak', 'buckets', 'lamps'], idSingkawangCity: ['scooter', 'drums', 'lamps'], idSemarangCity: ['becak', 'baskets', 'lamps'], phBinondoCity: ['jeepney', 'tikoy', 'lamps'], phBanaue: ['bale', 'sheaves', 'net'], khTonleSap: ['scooter', 'fish', 'fishnet'], khPhnomPenhCity: ['tuktuk', 'baskets', 'lamps'] };
  const street = (bg, k) => (STREET[bg] || ['trishaw', 'sacks', 'net'])['KCN'.indexOf(k)];
  return { STREET, street, deck: (bg, up) => (DECKS[bg] || ['stall', 'tile'])[up ? 1 : 0] };
})();
