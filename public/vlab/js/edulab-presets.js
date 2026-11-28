/* EduLab: ready-made benches for school lessons. `?preset=<name>` puts the lesson's apparatus and
   chemicals on the empty bench; the student assembles and runs the experiment. Used by the
   Grade 7 chemistry lessons (src/data/grade7Chemistry). Each item is [equipment id, x, y]. */
(function () {
  var PRESETS = {
    // Practical 4: laboratory stand, spirit lamp, gas burner, heating a test tube.
    'g7-apparatus': [
      ['IronSupportWithClamp', 170, 390], ['AlcoholBurner', 330, 390], ['Match', 330, 480], ['BunsenBurner', 450, 360],
      ['TestTubeRack', 545, 390], ['BigTestTube', 600, 250], ['TestTubeHolder', 450, 220], ['H2O', 720, 250],
    ],
    // Practical 6: cleaning contaminated table salt by dissolving, filtering and evaporating.
    'g7-salt': [
      ['IronSupportWithRing', 150, 390], ['AlcoholBurner', 300, 390], ['Match', 300, 480], ['SmallBeaker', 420, 390],
      ['BigBeaker', 540, 390], ['GlassBar', 650, 340], ['FunnelBig', 300, 90], ['QualitativeFilterPaper', 600, 150],
      ['EvaporatingDish', 640, 240], ['NaCl%75&SiO2%5&CaCl2%0.5&MgCl2%1&Na2SO4%1', 770, 390], ['H2O', 880, 230],
    ],
    // Topic 7: ice melts, water boils, iodine sublimes.
    'g7-states': [
      ['IronSupportWithRing', 150, 390], ['AsbestosFreeWireGauze', 290, 220], ['AlcoholBurner', 300, 390], ['Match', 300, 480],
      ['BigBeaker', 440, 390], ['Thermometer', 440, 240], ['H2O', 560, 390], ['BigTestTube', 560, 220], ['I2', 680, 390],
    ],
    // Topic 8: signs of a chemical change (gas, precipitate, colour).
    'g7-phenomena': [
      ['TestTubeRack', 20, 390], ['SmallTestTube', 120, 220], ['SmallTestTube', 200, 220], ['SmallTestTube', 280, 220],
      ['CaCO3', 490, 390], ['HCl_lx', 600, 390], ['CuSO4_aq', 710, 390], ['NaOH_aq', 820, 390], ['C20H14O4', 710, 200],
    ],
    // Topic 2: the starch and iodine "secret message".
    'g7-starch': [
      ['TestTubeRack', 20, 390], ['SmallTestTube', 160, 220], ['SmallTestTube', 260, 220],
      ['(C6H10O5)n%1&H2O%99', 500, 390], ['I2', 620, 390], ['H2O', 740, 390],
    ],
    // Practical 9: charcoal glows and burns.
    'g7-burning': [
      ['AlcoholBurner', 220, 390], ['Match', 220, 480], ['CrucibleTong', 340, 240], ['CombustionSpoon', 440, 240],
      ['EvaporatingDish', 380, 390], ['C_b', 540, 390], ['GasCollectingBottle', 660, 360], ['O2', 760, 390], ['Ca(OH)2_l', 760, 190],
    ],
    // Topic 17: diffusion of potassium permanganate in water.
    'g7-diffusion': [['BigBeaker', 250, 390], ['BigBeaker', 420, 390], ['LabSpoon', 340, 200], ['KMnO4', 580, 390], ['H2O', 700, 390]],
    // Topic 18: iron and sulfur, mixture and compound.
    'g7-compound': [
      ['TestTubeRack', 20, 390], ['BigTestTube', 230, 240], ['TestTubeHolder', 360, 200], ['LabSpoon', 500, 200],
      ['AlcoholBurner', 520, 390], ['Match', 520, 480], ['Fe', 650, 390], ['S', 770, 390],
    ],
    // Topic 19: weighing 0.1 mol of table salt.
    'g7-weigh': [['ElectronicBalance', 300, 390], ['WeighingPaper', 480, 200], ['LabSpoon', 620, 200], ['NaCl', 620, 390]],
    // Topic 22: copper, magnesium and zinc reactions.
    'g7-equations': [
      ['AlcoholBurner', 160, 390], ['Match', 160, 480], ['CrucibleTong', 300, 200], ['CopperWire', 420, 200], ['MagnesiumRibbon', 540, 200],
      ['TestTubeRack', 280, 390], ['SmallTestTube', 660, 200], ['Zn', 760, 390], ['HCl_lx', 870, 390],
    ],
    // Chapter III: lithium, sodium and potassium in water.
    'g7-alkali': [
      ['SmallBeaker', 180, 390], ['SmallBeaker', 330, 390], ['SmallBeaker', 480, 390], ['Forceps', 180, 200], ['ADropper', 330, 200],
      ['Li', 620, 390], ['Na', 750, 390], ['K', 880, 390], ['H2O', 640, 140], ['C20H14O4', 780, 140],
    ],
    // Chapter IV: oxygen from potassium chlorate, without and with a catalyst.
    'g7-catalyst': [
      ['AlcoholBurner', 520, 390], ['Match', 520, 480], ['BigTestTube', 150, 220], ['BigTestTube', 300, 220], ['TestTubeHolder', 420, 200],
      ['KClO3', 660, 390], ['MnO2', 780, 390], ['WoodenStick', 880, 330],
    ],
    // Chapter IV: a candle under a beaker.
    'g7-candle': [['Candle', 250, 390], ['Match', 400, 390], ['BigBeaker', 540, 390]],
    // Chapter IV: oxygen from potassium permanganate, collected over water.
    'g7-oxygen': [
      ['IronSupportWithClamp', 150, 390], ['AlcoholBurner', 300, 390], ['Match', 300, 480], ['BigTestTube', 420, 220], ['CatheterAndPlugGroup', 540, 200],
      ['Flume', 480, 390], ['GasCollectingBottle', 660, 390], ['KMnO4', 820, 390], ['H2O', 790, 140], ['WoodenStick', 660, 330],
    ],
    // Chapter IV: charcoal, sulfur and iron wire burning in oxygen.
    'g7-burn-oxygen': [
      ['AlcoholBurner', 160, 390], ['Match', 160, 480], ['CombustionSpoon', 280, 220], ['C_b', 300, 390], ['S', 410, 390], ['IronWire', 400, 200],
      ['O2', 530, 390], ['O2', 660, 390], ['O2', 790, 390],
    ],
    // Chapter IV: copper(II) oxide from copper and from basic copper carbonate.
    'g7-oxides': [
      ['IronSupportWithClamp', 150, 390], ['AlcoholBurner', 300, 390], ['Match', 300, 480], ['BigTestTube', 400, 220], ['CatheterAndPlugGroup', 520, 200],
      ['SmallBeaker', 450, 390], ['Ca(OH)2_l', 580, 390], ['Cu2(OH)2CO3', 710, 390], ['CopperWire', 860, 250], ['CrucibleTong', 740, 200],
    ],
    // Chapter V: hydrogen from zinc and acid, then copper(II) oxide.
    'g7-hydrogen': [
      ['IronSupportWithClamp', 150, 390], ['AlcoholBurner', 300, 390], ['Match', 300, 480], ['BigTestTube', 420, 220], ['CatheterAndPlugGroup', 540, 200],
      ['SmallTestTube', 860, 220], ['Zn', 520, 390], ['HCl_lx', 640, 390], ['CuO', 760, 390],
    ],
    // Chapter V: acids with indicators, an oxide, an alkali and a carbonate.
    'g7-acids': [
      ['TestTubeRack', 20, 390], ['SmallTestTube', 120, 200], ['SmallTestTube', 200, 200], ['SmallTestTube', 280, 200], ['H2O', 500, 200],
      ['HCl_lx', 500, 390], ['H2SO4_lx', 610, 390], ['NaOH_aq', 720, 390], ['CuO', 830, 390], ['CaCO3', 720, 200], ['C20H14O4', 610, 200], ['UniversalPhIndicatorPaper', 200, 100],
    ],
    // Chapter V: magnesium, zinc and copper in hydrochloric acid.
    'g7-metals': [
      ['TestTubeRack', 20, 390], ['SmallTestTube', 120, 200], ['SmallTestTube', 200, 200], ['SmallTestTube', 280, 200],
      ['Mg', 500, 390], ['Zn', 610, 390], ['Cu', 720, 390], ['HCl_lx', 830, 390],
    ],
    // Chapter VI: electrolysis of water in the Hofmann apparatus.
    'g7-electrolysis': [['HoffmanElectrolyticDevice', 300, 320], ['H2O', 560, 390], ['H2SO4_lx', 680, 390], ['ADropper', 560, 200]],
    // Chapter VI: what dissolves in water.
    'g7-dissolving': [
      ['BigBeaker', 180, 390], ['BigBeaker', 330, 390], ['BigBeaker', 480, 390], ['GlassBar', 600, 330],
      ['C12H22O11', 720, 390], ['NaCl', 830, 390], ['沙子', 720, 200], ['H2O', 830, 140], ['LabSpoon', 400, 200],
    ],
    // Chapter VI: a metal oxide and a non-metal oxide with water.
    'g7-water-oxides': [
      ['TestTubeRack', 20, 390], ['SmallTestTube', 120, 200], ['SmallTestTube', 200, 200], ['SmallTestTube', 280, 200],
      ['CaO', 520, 390], ['P2O5', 640, 390], ['H2O', 760, 390], ['C20H14O4', 520, 140], ['UniversalPhIndicatorPaper', 640, 100],
    ],
    // Chapter VI: neutralising sodium hydroxide with hydrochloric acid.
    'g7-neutralisation': [['ConicalFlask250ml', 250, 390], ['ADropper', 400, 200], ['NaOH_aq', 450, 390], ['HCl_lx', 570, 390], ['C20H14O4', 690, 390]],
    // Chapter VI: filtering muddy water.
    'g7-purify': [
      ['IronSupportWithRing', 150, 390], ['BigBeaker', 320, 390], ['BigBeaker', 470, 390], ['GlassBar', 580, 330],
      ['FunnelBig', 300, 200], ['QualitativeFilterPaper', 640, 150], ['泥土', 700, 390], ['H2O', 820, 390],
    ],
    // Chapter VII: tests for starch and protein.
    'g7-food': [
      ['TestTubeRack', 20, 390], ['SmallTestTube', 120, 200], ['SmallTestTube', 240, 200],
      ['(C6H10O5)n%1&H2O%99', 500, 390], ['I2', 620, 390], ['鸡蛋清', 740, 390], ['NaOH_aq', 500, 140], ['CuSO4_aq', 640, 140],
    ],
    // Chapter VII: testing apple juice.
    'g7-apple': [
      ['TestTubeRack', 20, 390], ['SmallTestTube', 120, 200], ['SmallTestTube', 200, 200],
      ['ApplePigment', 500, 390], ['NaOH_aq', 620, 390], ['UniversalPhIndicatorPaper', 560, 120],
    ],
    // Chapter VIII: soaking up spilled oil.
    'g7-oil-spill': [['HugeBeaker', 250, 390], ['H2O', 540, 390], ['植物油', 660, 390], ['Forceps', 420, 200], ['Cotton', 780, 390]],
  };

  var name = new URLSearchParams(window.location.search).get('preset');
  var items = name && PRESETS[name];
  if (!items) return;

  fetch('libs/chem/allEquipmentMessage.json')
    .then(function (r) { return r.json(); })
    .then(function (groups) {
      var byId = {};
      groups.forEach(function (g) {
        (g.equipments || []).forEach(function (e) { if (!byId[e.eqName]) byId[e.eqName] = e; });
      });
      var tries = 0;
      var timer = setInterval(function () {
        var main = window.chemicalMain;
        if (++tries > 240) clearInterval(timer);
        if (!main || !main.creationComplete || !window.NBCommand) return;
        clearInterval(timer);
        items.forEach(function (item) {
          try {
            main.execute(window.NBCommand.ADD_EQUIPMENT, { pos: { x: item[1], y: item[2] }, data: byId[item[0]] || { eqName: item[0] } });
          } catch (error) {
            console.warn('EduLab preset: could not add ' + item[0], error);
          }
        });
      }, 500);
    });
})();
