// The streets, rivers and journeys that are laid out square by square, and the seasons they can have.
// Every line is one course, checked by tests/perfect-run.js: each animal can run it with no bump, every gift and the treasure card.
// If you change a line, run that check again. The letters are explained at lay() in js/lab.js.
const COURSES = (() => {
  const SEASONS = {
    spring: { name: 'Spring', kind: 'fair', look: 'petal', d: 'A soft wind blows from behind. Jump while the petals fly, and it carries you.' },
    dusty: { name: 'Dusty spring', kind: 'dust', d: 'Walls of dust roll in. Press Cover up just before one reaches you.' },
    rainy: { name: 'Rainy season', kind: 'flood', d: 'The water rises and falls. Get up on a roof, a stall or a hill before it does.' },
    hot: { name: 'Hot season', kind: 'heat', d: 'The sun dries you out. Stay with the shade, and drink from the jars for a burst of speed.' },
    autumn: { name: 'Autumn', kind: 'fair', look: 'leaf', d: 'Leaves blow past from behind. Jump with them, and the wind carries you.' },
    winter: { name: 'Snowy winter', kind: 'snow', d: 'Keep warm. Pass close to the fires, jump the drifts and stay low when the wind howls.' },
    night: { name: 'Desert night', kind: 'night', d: 'Dark and cold. Run from fire to fire: each one warms you and lights up the way.' },
    foggy: { name: 'Foggy winter', kind: 'fog', d: 'You see only a little way. Take the lanterns.' }
  };
  // One street is chosen for each race. '' is a course with no season.
  const MAPS = {
    'boat-storm': { '': ['....aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|.re.r.e.W..o.We..pW..r.e.W.z.o.W.e..G..e.W..e.'] },
    'boat-carp': { '': ['..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaallll|..W.o.W.e.r.W.eW.o.W.eW.r.W..G.e.G.u.s..'] },
    'boat-dragon': { '': ['..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|.re.W.q.o.e.W.q.o.er..W.e.q.o..W.qe.o.r.'] },
    'boat-mazu': { '': ['..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|.rx..W.eo.x.zW..e.o..G.er.xW.z.e.W.eo.r...'] },
    'boat-immortals': { '': ['..aaaaaaannnnnnnnaaaaaaiiiiiaaaaaa|...W.o.W..j.q.u.j..W.p.W.r.e.r.W.G.We.r.b.'] },
    'sg-old': { '': ['........wwwwwww|..NeCeseeBeBqBeNeKep.dttt.KepeK.', '........wwwwwww|..seN.KeeBeBqBeCep.N.dttt.Kesep.', '........wwwwwww|..N.p.KeeBeBqBeseNeK.dttt.Ces.K.'], rainy: ['........wwwwwww|..N.oeCeeBeBqBeNeoeN.dttt.N.oeC.', '........wwwwwww|..NeoeCeeBeBqBeN.oeN.dttt.NeC.N.', '........wwwwwww|..o.C.oeeBeBqBeN.NeN.dttt.N.C.o.'], hot: ['........wwwwwww|..NeCepeeBeBqBeNeKes.dttt.KeseK.', '........wwwwwww|..peN.KeeBeBqBeCes.N.dttt.Kepes.', '........wwwwwww|..N.s.KeeBeBqBepeNeK.dttt.Cep.K.'] },
    'sg-new': { '': ['..NeCe.Rtttt.seNeKe.Rttttt.peKe.', '..seN..Rtttt.KeCep..Rttttt.NeK..', '..N.p..Rtttt.KeseNe.Rttttt.KeCe.'], rainy: ['..N.oe.Rtttt.CeNeoe.Rttttt.Neoe.', '..o.C..Rtttt.oeN.Ne.Rttttt.Neo..', '..oeNe.Rtttt.C.N.o..Rttttt.Neo..'], hot: ['..NeCe.Rtttt.peNeKe.Rttttt.seKe.', '..N.Ce.Rtttt.peKes..Rttttt.KeN..', '..peN..Rtttt.KeCes..Rttttt.NeK..'] },
    'my-penang': { '': ['..NeCe.PPPPP.seNeKep.PPPPPP.Kep.', '..seN..PPPPP.KeCep.N.PPPPPP.Kes.', '..N.p..PPPPP.KeseNeK.PPPPPP.Ces.'], rainy: ['..N.oe.PPPPP.CeNeoeN.PPPPPP.N.o.', '..Neoe.PPPPP.CeN.oeN.PPPPPP.NeC.', '..N.oe.PPPPP.NeCeoeN.PPPPPP.oeN.'], hot: ['..NeCe.PPPPP.peNeKes.PPPPPP.Kes.', '..N.Ce.PPPPP.peKes.K.PPPPPP.Nep.', '..peN..PPPPP.KeCes.N.PPPPPP.Kep.'] },
    'my-kl': { '': ['..NeCe.dtttt.seNeKe.PPPPPPP.peK.', '..N.Ce.dtttt.seKep..PPPPPPP.KeN.', '..seN..dtttt.KeCep..PPPPPPP.NeK.'], rainy: ['..N.oe.dtttt.CeNeoe.PPPPPPP.Neo.', '..o.C..dtttt.oeN.Ne.PPPPPPP.Neo.', '..oeNe.dtttt.C.N.o..PPPPPPP.Neo.'], hot: ['..NeCe.dtttt.peNeKe.PPPPPPP.seK.', '..N.Ce.dtttt.peKes..PPPPPPP.KeN.', '..peN..dtttt.KeCes..PPPPPPP.NeK.'] },
    'hong-kong': { '': ['..NeCe.dDDDDDD.seNeK.dDDDDDDD.p.', '..N.Ce.dDDDDDD.seKep.dDDDDDDD.K.', '..peC..dDDDDDD.N.KeN.dDDDDDDD.s.'], rainy: ['..N.oe.dDDDDDD.CeNeo.dDDDDDDD.N.', '..oeNe.dDDDDDD.C.N.o.dDDDDDDD.N.', '..oeNe.dDDDDDD.oeC.N.dDDDDDDD.N.'], hot: ['..NeCe.dDDDDDD.peNeK.dDDDDDDD.s.', '..N.Ce.dDDDDDD.peKes.dDDDDDDD.K.', '..Kes..dDDDDDD.N.KeN.dDDDDDDD.C.'], spring: ['..NeCe.dDDDDDD.seNeK.dDDDDDDD.p.', '..N.Ce.dDDDDDD.seKep.dDDDDDDD.K.', '..peC..dDDDDDD.N.KeN.dDDDDDDD.s.'] },
    'taipei': { '': ['..Ne.S.C.N.Ces.dtttt.Ne.S.K.C.K.', '..se.S.C.N.N.K.dtttt.Ce.S.K.C.p.', '..N..S.C.N.p.K.dtttt.se.S.K.C.N.'], rainy: ['..N..S.C.N.oeC.dtttt.Ne.S.K.C.o.', '..o..S.C.N.C.o.dtttt.Ne.S.K.C.N.', '..oe.S.C.N.NeC.dtttt.N..S.K.C.o.'], hot: ['..Ne.S.C.N.Cep.dtttt.Ne.S.K.C.K.', '..pe.S.C.N.N.K.dtttt.Ce.S.K.C.s.', '..N..S.C.N.s.K.dtttt.pe.S.K.C.N.'], spring: ['..Ne.S.C.N.Ces.dtttt.Ne.S.K.C.K.', '..se.S.C.N.N.K.dtttt.Ce.S.K.C.p.', '..N..S.C.N.p.K.dtttt.se.S.K.C.N.'] }
  };
  // Journeys: up to five places, one after another, each in a season of its own.
  const RUNS = [
    { id: 'singapore', name: 'Singapore, 70 years apart', d: 'Trishaws and cargo boats in the heat and the rain, then on to the steel trees of today.',
      legs: [['sg-old', 'hot', '........wwwwwww|..NeCepeeBeBqBeNeKes.dttt.KeseK.'], ['sg-old', 'rainy', '........wwwwwww|..N.oeCeeBeBqBeNeoeN.dttt.N.oeC.'], ['sg-new', 'rainy', '..N.oe.Rtttt.CeNeoe.Rttttt.Neoe.'], ['sg-new', '', '..NeCe.Rtttt.seNeKe.Rttttt.peKe.']] },
    { id: 'lions', name: 'The lion dance road', d: 'From Penang to Kuala Lumpur and Singapore, leaping from post to post.',
      legs: [['my-penang', '', '..NeCe.PPPPP.seNeKep.PPPPPP.Kep.'], ['my-penang', 'rainy', '..N.oe.PPPPP.CeNeoeN.PPPPPP.N.o.'], ['my-kl', 'hot', '..NeCe.dtttt.peNeKe.PPPPPPP.seK.'], ['my-kl', '', '..NeCe.dtttt.seNeKe.PPPPPPP.peK.'], ['sg-new', '', '..seN..Rtttt.KeCep..Rttttt.NeK..']] },
    { id: 'desert', name: 'A day and a night in the desert', d: 'Shade at noon, dust in the evening, and then from fire to fire in the dark.',
      legs: [['cn-mingsha', 'hot', '....lll.....llll....lll|..rere.pe.b.o.re.r.o..r.'], ['cn-mingsha', 'dusty', '....lll.....llll....llll|..eo.rere.re.r.re.r.rer.'], ['cn-mingsha', 'night', '....llll....llll....llll|.fbe.c.refb.r.r.fre.cer.']] },
    { id: 'fuji', name: 'One mountain, four seasons', d: 'The same tea fields below Mount Fuji, all year round.',
      legs: [['jp-fuji', 'spring', '..erepepe.b.p.oe..p..b..'], ['jp-fuji', 'hot', '..r.oe.reeep.p.o.e.p.b..'], ['jp-fuji', 'autumn', '..p.rep.re.peer..rep.re.'], ['jp-fuji', 'winter', '.fep.r.rfeeo..berfre.be.']] },
    { id: 'silk', name: 'Along the Silk Road', d: 'From the old city of Chang’an to the steppe: heat, dust, and the first snow.',
      legs: [['time-changan', 'autumn', '..r.b..rer..oeeo.re.p.p.'], ['cn-danxia', 'hot', '....lll.....llll....llll|..ser.r.r.rerere..b.r.r.'], ['cn-mingsha', 'dusty', '....llll....lll.....lll|..re.re.b.eperepe.r.r.r.'], ['kz-charyn', 'hot', '....lll.....lll.....llll|..be.r..o.b.r.eoe.r.rer.'], ['kz-steppe', 'winter', '.fep..refo.o..bfpeer.b..']] },
    { id: 'rain', name: 'Chase the rain', d: 'Four wet seasons, in India, Thailand, China and Japan. Get up high before the water does.',
      legs: [['bd-ganga', 'rainy', '...........aaaaaaaaa|...dttre..o.o.oeoe.Weer.'], ['th-sukhothai', 'rainy', '...dttr.r.dttreo.dttree.'], ['river', 'rainy', '...........aaaaaaaaa|...dttreoeo.W.qeereW.o..'], ['jp-bamboo', 'rainy', '...dttrer.dttree.dttr.o.']] },
    { id: 'snow', name: 'The great snow run', d: 'Winter from the Altai mountains to the Sea of Japan. Keep warm by the fires.',
      legs: [['mn-altai', 'winter', '....lll.....llll....lll|.fr.r.ererefoerefr.b.o..'], ['cn-harbin', 'winter', '.foeoeepfr.b.er.refreoe.'], ['ko-seorak', 'winter', '....llll....llll....llll|.fbeee.ofpe.r.o.rf.oere.'], ['jp-shirakawa', 'winter', '.fo.oerefo.o..reeofoe.p.']] },
    { id: 'shade', name: 'Follow the shade', d: 'The hottest time of the year in four places. Drink when you can.',
      legs: [['bd-bodhgaya', 'hot', '..pere.oereoe.beoe.pe.r.'], ['th-river', 'hot', '......aaaaaaaaaaaaaa|..r.oeWe..W..qe.o.r.oep.'], ['mn-gobi', 'hot', '....lll.....lll.....lll|..er.rer..beere.r.per.r.'], ['cn-mingsha', 'hot', '....llll....lll.....lll|..r.eer.s.r.reep.r.r..r.']] },
    { id: 'legends', name: 'New Year in every legend', d: 'A long tour with nine stops, each from a different telling of the race.',
      legs: [['river', 'spring', '......aaaaaaaaaaaaaa|..r.r.W.r.W.W.ree.qerer.'], ['vn-hoian', 'rainy', '...dttrer.dttrer.dttre..'], ['ln-mekong', 'hot', '......aaaaaaaaaaaaaa|..repere.o.ere.q.Weo.p..'], ['bd-ganga', 'foggy', '......aaaaaaaaaaaaaa|..r.peereW.eW.We.ereo...'], ['bo-peaks', 'winter', '....llll....llll....lll|.fr.oerefbee.r..rfo.r.e.'], ['kz-steppe', 'dusty', '..rer..ce.r..be.r.reep..'], ['mn-steppe', 'autumn', '..oep.o.o..p.rer.pepeo..'], ['ko-hanok', 'winter', '.freeofoeeoere.rfree.r..'], ['jp-river', 'spring', '......aaaaaaaaaaaaaa|..s.reeW..Weo.W.We.Wep..']] }
  ];
  const read = map => { const [cells, base = ''] = map.split('|').reverse(); return { base: base.padEnd(cells.length, '.'), cells, len: 680 + cells.length * 150 }; };
  return { SEASONS, RUNS, of: id => MAPS[id], read };
})();
