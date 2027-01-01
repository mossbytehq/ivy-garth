/*
 * Demonstration data only.
 * Every product record, item number, price and minimum below is fictional and was written
 * for this concept. Nothing here comes from the Ivy Garth catalogue.
 */
window.IVY = (function () {
  'use strict';

  const LICENCES = {
    'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
    'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
    'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
    'Public domain': ''
  };

  // key: [Wikimedia Commons path, photographer, licence, object-position, subject]
  const PHOTOS = {
    greenhouse: ['2/20/Greenhouses_in_qom_13.jpg', 'Mostafameraji', 'CC BY-SA 4.0', '50% 60%', 'Greenhouse interior'],
    plugs: ['0/09/Plants_in_seed_tray_2.jpg', 'Pascal Kings', 'CC BY 4.0', '50% 50%', 'Seedlings in plug trays'],
    sprouts: ['1/13/Plants_in_seed_tray.jpg', 'Pascal Kings', 'CC BY 4.0', '50% 60%', 'Seedlings at tray level'],
    field: ['c/c5/Maize_sprouting_early_01.jpg', 'Jozef020', 'CC BY-SA 4.0', '50% 60%', 'Crop rows after emergence'],
    hero: ['e/ed/%C3%89chinac%C3%A9e_pourpre_%28Echinacea_purpurea%29_%282%29.jpg', 'Gzen92', 'CC BY-SA 4.0', '52% 50%', 'Echinacea purpurea'],
    echinacea: ['a/a4/%C3%89chinac%C3%A9e_pourpre_%28Echinacea_purpurea%29_%281%29.jpg', 'Gzen92', 'CC BY-SA 4.0', '45% 50%', 'Echinacea purpurea'],
    lavender: ['3/36/Lavande_off_FR_2012.jpg', 'JLPC', 'CC BY-SA 3.0', '50% 50%', 'Lavandula angustifolia'],
    rudbeckia: ['2/20/Highbanks_-_Rudbeckia_subtomentosa_1.jpg', 'Sixflashphoto', 'CC BY-SA 4.0', '50% 50%', 'Rudbeckia subtomentosa'],
    foxglove: ['7/7b/Digitalis_purpurea_-_Panoramic_trail_-_Northern_Black_Forest_01.jpg', 'H. Zell', 'CC BY-SA 3.0', '50% 62%', 'Digitalis purpurea'],
    columbine: ['0/0d/Aquilegia_vulgaris_Gemeindealpe_01.JPG', 'Uoaei1', 'CC BY-SA 4.0', '50% 50%', 'Aquilegia vulgaris'],
    zinnia: ['6/6e/Zinnienbl%C3%BCte_Zinnia_elegans_stack15_20190722-RM-7222254.jpg', 'Ermell', 'CC BY-SA 4.0', '50% 50%', 'Zinnia elegans'],
    cosmos: ['1/1e/Blueten_002_2021_08_23.jpg', 'Friedrich Haag', 'CC BY-SA 4.0', '50% 50%', 'Cosmos bipinnatus'],
    petunia: ['1/19/%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B3%D0%BE%D1%84._%D0%9F%D0%B5%D1%82%D1%83%D0%BD%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3%D1%81%D0%BA%D0%BE%D0%BC_02.jpg', 'Екатерина Борисова', 'CC BY-SA 4.0', '50% 50%', 'Petunia'],
    snapdragon: ['a/ab/Antirrhinum_majus_San_Antonio.jpg', 'Ianaré Sévi', 'CC BY-SA 3.0', '50% 45%', 'Antirrhinum majus'],
    marigold: ['1/1f/French_marigold_garden_2009_G1.jpg', 'George Chernilevsky', 'Public domain', '50% 50%', 'Tagetes patula'],
    kale: ['3/35/Different_colours_of_Kale_Flower_%28Brassica_oleracea%29.jpg', 'Sarbjit Bahga', 'CC BY-SA 4.0', '45% 50%', 'Brassica oleracea'],
    basil: ['1/1e/Ocimum_basilicum_CG_NBG_LR.jpg', 'PumpkinSky', 'CC BY-SA 4.0', '50% 50%', 'Ocimum basilicum'],
    thyme: ['7/7e/THYMUS_VULGARIS_-_AGUDA_-_IB-910_%28Tim%C3%B3%29.JPG', 'Isidre blanc', 'CC BY-SA 4.0', '35% 50%', 'Thymus vulgaris'],
    chives: ['c/cd/Allium_schoenoprasum_kz02.jpg', 'Krzysztof Ziarnek, Kenraiz', 'CC BY-SA 4.0', '50% 50%', 'Allium schoenoprasum'],
    sage: ['9/93/20260614_Salvia_officinalis_03.jpg', 'Flocci Nivis', 'CC BY 4.0', '50% 50%', 'Salvia officinalis'],
    fescue: ['6/64/Der_Blauschwingel%2C_lat._Festuca_glauca_02.jpg', 'Plenuska', 'CC BY-SA 4.0', '50% 50%', 'Festuca glauca'],
    fountain: ['0/0a/Pennisetum_alopecuroides_%28Lampenpoetsersgras%29_02.JPG', 'Dominicus Johannes Bergsma', 'CC BY-SA 3.0', '45% 50%', 'Pennisetum alopecuroides'],
    feather: ['6/61/Nassella_tenuissima_Los_Angeles.jpg', 'Downtowngal', 'CC BY-SA 4.0', '75% 50%', 'Nassella tenuissima'],
    maiden: ['8/8c/Miscanthus-sinensis_winter.jpg', 'MaedaAkihiko', 'CC BY-SA 4.0', '50% 50%', 'Miscanthus sinensis'],
    switchgrass: ['2/23/Panicum_virgatum_%27Apache_rose%27_IMG_8666.jpg', 'Don McCulley', 'CC BY-SA 4.0', '50% 50%', 'Panicum virgatum'],
    tomato: ['d/d8/Solanum_lycopersicum_%27Brandywine_Red%27_%28tomato%29%2C_ripe_fruits_on_the_vine_%28SaatPilot%29.jpg', 'Steffen Bauer SaatPilot', 'CC BY 4.0', '50% 50%', 'Solanum lycopersicum'],
    pepper: ['1/11/Capsicum_annuum_var._Fiesta_-_MHNT.jpg', 'PierreSelim', 'CC BY 3.0', '50% 45%', 'Capsicum annuum'],
    lettuce: ['7/7b/Lactuca_sativa_%27Ashbrook%27.jpg', 'DeFacto', 'CC BY-SA 4.0', '50% 50%', 'Lactuca sativa'],
    cucumber: ['2/22/Melbourne_%28AU%29%2C_Queen_Victoria_Market_--_2019_--_1543.jpg', 'Dietmar Rabich', 'CC BY-SA 4.0', '50% 50%', 'Cucumis sativus']
  };

  const CATEGORIES = [
    { id: 'perennials', name: 'Perennials' },
    { id: 'annuals', name: 'Annuals' },
    { id: 'herbs', name: 'Herbs' },
    { id: 'grasses', name: 'Ornamental Grasses' },
    { id: 'vegetables', name: 'Vegetables' }
  ];

  const CONDITIONS = [
    { id: 'sun', name: 'Full sun' },
    { id: 'shade', name: 'Part shade' },
    { id: 'dry', name: 'Dry soil' },
    { id: 'moist', name: 'Moist soil' },
    { id: 'container', name: 'Containers' }
  ];

  // zone: [min, max] USDA, or null when grown as an annual. height: inches.
  // pack / packPrice: standard package. perM: price per 1,000 seeds. min: volume minimum in seeds.
  const p = (no, name, latin, cat, photo, zone, height, cond, season, temp, days, light, plug, note, pack, packPrice, perM, min) =>
    ({ id: 's' + no, no: 'S-' + no, name, latin, cat, photo, zone, height, cond, season, temp, days, light, plug, note, pack, packPrice, perM, min });

  const PRODUCTS = [
    p(1101, 'Purple Coneflower', 'Echinacea purpurea', 'perennials', 'echinacea', [3, 8], [24, 48], ['sun', 'dry'], 'Blooms midsummer to early fall', '65–70°F', '10–20 days', 'Cover lightly', '5–7 weeks', 'Keep the medium evenly moist until radicles emerge, then let it dry slightly between waterings.', 500, 8, 12, 2000),
    p(1108, 'English Lavender', 'Lavandula angustifolia', 'perennials', 'lavender', [5, 9], [12, 24], ['sun', 'dry', 'container'], 'Blooms early to midsummer', '65–70°F', '14–21 days', 'Barely cover; light helps', '6–8 weeks', 'Expect staggered emergence. Reduce moisture as soon as seedlings are standing.', 500, 9.5, 14.5, 2000),
    p(1115, 'Sweet Black-Eyed Susan', 'Rudbeckia subtomentosa', 'perennials', 'rudbeckia', [4, 9], [36, 60], ['sun', 'moist'], 'Blooms midsummer to fall', '68–72°F', '14–21 days', 'Cover lightly', '5–7 weeks', 'A period of cold, moist conditioning can make emergence more even.', 500, 7.5, 11, 2000),
    p(1122, 'Common Foxglove', 'Digitalis purpurea', 'perennials', 'foxglove', [4, 9], [36, 60], ['shade', 'moist'], 'Blooms late spring to early summer', '60–68°F', '7–14 days', 'Do not cover; needs light', '5–6 weeks', 'Very fine seed. Water from below or mist. All parts of the plant are toxic if eaten.', 1000, 6, 4.5, 5000),
    p(1129, 'European Columbine', 'Aquilegia vulgaris', 'perennials', 'columbine', [3, 8], [18, 24], ['shade', 'moist'], 'Blooms mid to late spring', '65–70°F', '21–30 days', 'Barely cover; light helps', '7–9 weeks', 'Three to four weeks of cold, moist conditioning before sowing improves uniformity.', 250, 7, 18, 1000),

    p(2103, 'Common Zinnia', 'Zinnia elegans', 'annuals', 'zinnia', null, [24, 36], ['sun'], 'Blooms summer to frost', '70–75°F', '4–7 days', 'Cover to ¼ inch', '3–4 weeks', 'Resents root disturbance. Transplant young and keep foliage dry.', 250, 6.5, 17, 1000),
    p(2110, 'Garden Cosmos', 'Cosmos bipinnatus', 'annuals', 'cosmos', null, [36, 60], ['sun', 'dry'], 'Blooms summer to frost', '68–72°F', '5–10 days', 'Cover lightly', '3–4 weeks', 'Hold back on feed. Rich conditions push foliage ahead of flower.', 500, 7, 9.5, 2000),
    p(2117, 'Garden Petunia', 'Petunia × atkinsiana', 'annuals', 'petunia', null, [10, 14], ['sun', 'container'], 'Blooms late spring to frost', '72–76°F', '7–10 days', 'Do not cover; needs light', '5–6 weeks', 'Dust-fine seed. Maintain high humidity until cotyledons expand.', 1000, 11, 8, 5000),
    p(2124, 'Snapdragon', 'Antirrhinum majus', 'annuals', 'snapdragon', null, [18, 36], ['sun', 'shade'], 'Blooms spring and fall', '65–70°F', '8–14 days', 'Do not cover; needs light', '5–6 weeks', 'Grow on cool after emergence for sturdier stems.', 1000, 9, 6, 5000),
    p(2131, 'French Marigold', 'Tagetes patula', 'annuals', 'marigold', null, [8, 12], ['sun', 'dry', 'container'], 'Blooms late spring to frost', '70–75°F', '5–7 days', 'Cover lightly', '3–4 weeks', 'Quick and even in warm media. Avoid overwatering at the cotyledon stage.', 500, 8.5, 13, 2000),
    p(2138, 'Ornamental Kale', 'Brassica oleracea', 'annuals', 'kale', null, [10, 15], ['sun', 'moist', 'container'], 'Colors in cool fall weather', '65–70°F', '4–8 days', 'Cover lightly', '3–4 weeks', 'Foliage color develops once night temperatures fall below about 50°F.', 500, 10, 16, 2000),

    p(3102, 'Sweet Basil', 'Ocimum basilicum', 'herbs', 'basil', null, [18, 24], ['sun', 'container'], 'Harvest from early summer', '70–75°F', '5–10 days', 'Cover lightly', '3–4 weeks', 'Keep warm throughout. Chilling injury can start below about 50°F.', 1000, 6, 4, 5000),
    p(3109, 'Common Thyme', 'Thymus vulgaris', 'herbs', 'thyme', [5, 9], [6, 12], ['sun', 'dry', 'container'], 'Blooms early summer', '65–70°F', '10–21 days', 'Barely cover; light helps', '5–7 weeks', 'Sow several seeds per cell for a full finished pot.', 1000, 7, 5, 5000),
    p(3116, 'Chives', 'Allium schoenoprasum', 'herbs', 'chives', [3, 9], [12, 18], ['sun', 'shade', 'container'], 'Blooms late spring', '60–70°F', '7–14 days', 'Cover to ¼ inch', '5–6 weeks', 'Multi-sow 10 to 15 seeds per cell to produce a clump.', 1000, 6.5, 4.5, 5000),
    p(3123, 'Garden Sage', 'Salvia officinalis', 'herbs', 'sage', [5, 8], [18, 30], ['sun', 'dry'], 'Blooms early summer', '65–70°F', '10–21 days', 'Cover lightly', '4–6 weeks', 'Let the surface dry between waterings once established.', 250, 6, 16, 1000),

    p(4104, 'Blue Fescue', 'Festuca glauca', 'grasses', 'fescue', [4, 8], [8, 12], ['sun', 'dry', 'container'], 'Evergreen in mild winters', '65–70°F', '10–21 days', 'Barely cover; light helps', '6–8 weeks', 'Seed-grown plants vary in blueness. Multi-sow for density.', 500, 8, 11.5, 2000),
    p(4111, 'Fountain Grass', 'Pennisetum alopecuroides', 'grasses', 'fountain', [6, 9], [24, 36], ['sun', 'moist'], 'Plumes late summer to fall', '70–75°F', '14–21 days', 'Cover lightly', '6–8 weeks', 'Warm-season grass. Check regional planting guidance before production.', 250, 9, 24, 1000),
    p(4118, 'Mexican Feather Grass', 'Nassella tenuissima', 'grasses', 'feather', [7, 10], [18, 24], ['sun', 'dry'], 'Plumes early to midsummer', '65–70°F', '7–14 days', 'Barely cover; light helps', '5–7 weeks', 'Self-seeds freely and is restricted in some regions. Check before production.', 500, 9, 13, 2000),
    p(4125, 'Maiden Grass', 'Miscanthus sinensis', 'grasses', 'maiden', [5, 9], [48, 72], ['sun', 'moist'], 'Plumes late summer to winter', '70–75°F', '14–21 days', 'Cover lightly', '7–9 weeks', 'Considered invasive in parts of the US. Check regional guidance before production.', 250, 9.5, 25, 1000),
    p(4132, 'Switchgrass', 'Panicum virgatum', 'grasses', 'switchgrass', [4, 9], [36, 60], ['sun', 'dry', 'moist'], 'Airy panicles from midsummer', '70–75°F', '14–21 days', 'Cover to ¼ inch', '6–8 weeks', 'Fresh seed is often dormant. Two to four weeks of cold, moist conditioning helps.', 500, 7.5, 10, 2000),

    p(5105, 'Beefsteak Tomato', 'Solanum lycopersicum', 'vegetables', 'tomato', null, [48, 72], ['sun', 'moist'], 'Harvest mid to late summer', '70–80°F', '5–10 days', 'Cover to ¼ inch', '5–6 weeks', 'Lower the temperature after emergence to keep transplants compact.', 250, 8, 22, 1000),
    p(5112, 'Chile Pepper', 'Capsicum annuum', 'vegetables', 'pepper', null, [12, 24], ['sun', 'container'], 'Harvest mid to late summer', '75–85°F', '8–14 days', 'Cover to ¼ inch', '6–8 weeks', 'Bottom heat makes the biggest difference to speed and evenness.', 250, 8.5, 24, 1000),
    p(5119, 'Leaf Lettuce', 'Lactuca sativa', 'vegetables', 'lettuce', null, [6, 12], ['sun', 'shade', 'moist', 'container'], 'Harvest spring and fall', '60–68°F', '3–7 days', 'Barely cover; light helps', '3–4 weeks', 'Germination drops sharply in hot media, generally above about 80°F.', 1000, 5.5, 3.5, 5000),
    p(5126, 'Garden Cucumber', 'Cucumis sativus', 'vegetables', 'cucumber', null, [48, 72], ['sun', 'moist'], 'Harvest from midsummer', '75–85°F', '4–7 days', 'Cover to ½ inch', '2–3 weeks', 'Sow in larger cells and transplant before roots bind. Height shown is trellised.', 250, 9, 26, 1000)
  ];

  const BASE = 'https://upload.wikimedia.org/wikipedia/commons/';
  const photoUrl = (key, width) => {
    const path = PHOTOS[key][0];
    return BASE + 'thumb/' + path + '/' + width + 'px-' + path.split('/').pop();
  };
  const photoPage = (key) => 'https://commons.wikimedia.org/wiki/File:' + PHOTOS[key][0].split('/').pop();

  return { LICENCES, PHOTOS, CATEGORIES, CONDITIONS, PRODUCTS, photoUrl, photoPage };
})();
