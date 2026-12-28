import type { Metin } from './tr';

export const en: Metin = {
  dil: 'en',
  dilAdi: 'English',
  digerDil: { kod: 'TR', ad: 'Türkçe', etiket: 'Türkçe sürüme geçin' },
  yerel: 'en-GB',
  icerigeGec: 'Skip to content',

  seo: {
    ana: { baslik: 'Nova Home: Your home is ready before you are', aciklama: 'Smart home sets that bring lights, heating and the door lock into one app. No drilling, and everything moves with you.' },
    urunler: { baslik: 'Smart home products: bulb, plug, lock, thermostat | Nova Home', aciklama: 'Nova Bulb, Nova Plug, Nova Lock, Nova Thermostat and Nova Pendant. Compare prices and start with a single device.' },
    sarkit: { baslik: 'Nova Pendant smart pendant lamp | Nova Home', aciklama: 'A pendant lamp that switches on at sunset, with adjustable brightness and light colour. Fits your existing ceiling rose in ten minutes.' },
    tur: { baslik: 'House tour: from evening to night | Nova Home', aciklama: 'Scroll to walk through the house and see what the lights, the plug and the thermostat do over one evening.' },
    tasarla: { baslik: 'Design your home: rooms, colours, furniture | Nova Home', aciklama: 'Choose the number of rooms, pick walls, floors and furniture, then walk through the home you designed in 3D.' },
    enerji: { baslik: 'Energy use, room by room | Nova Home', aciklama: 'See daily, weekly and monthly electricity use for every room, and switch off devices on standby with one tap.' },
    kisiler: { baslik: 'Who’s home? | Nova Home', aciklama: 'See who has left, who is back and when the house was empty. The heating turns itself down while nobody is in.' },
    iletisim: { baslik: 'Contact and common questions | Nova Home', aciklama: 'Write to Nova Home support about setup, orders or returns, or read answers to the most common questions.' },
    hakkinda: { baslik: 'About, returns and privacy | Nova Home', aciklama: 'About the Nova Home project, the store, returns and warranty, privacy and cookies, plus image and font credits.' },
    yok: { baslik: 'Page not found | Nova Home', aciklama: 'The Nova Home page you are looking for may have moved or been removed.' },
  },
  paylasimAlt: 'Nova Home: cutaway drawing of a house with its evening lights on',

  menu: {
    tasarla: 'Design', koyuMod: 'Dark mode', kisiler: 'Who’s home?',
    ana: 'Main menu', yol: 'Breadcrumb', urunler: 'Products', setler: 'Sets', nasil: 'How it works', destek: 'Support',
    yazin: 'Write to us', hesap: 'Home and people', sepet: 'Open basket', ac: 'Open menu', kapat: 'Close menu', geri: 'Go back', logo: 'Nova Home, home page',
    kategoriler: [
      { cizim: 'ampul', ad: 'Lighting', metin: 'Bulb, pendant, light strip', sayfa: 'sarkit', bolum: '' },
      { cizim: 'priz', ad: 'Plugs and energy', metin: 'Smart plug, meter', sayfa: 'urunler', bolum: 'nova-priz' },
      { cizim: 'kilit', ad: 'Doors and security', metin: 'Lock, door sensor', sayfa: 'urunler', bolum: 'nova-kilit' },
      { cizim: 'termostat', ad: 'Heating', metin: 'Thermostat, radiator valve', sayfa: 'urunler', bolum: 'nova-termostat' },
    ],
    mobil: [
      { ikon: 'house', ad: 'My home', sayfa: 'ana', bolum: '' },
      { ikon: 'sofa', ad: 'Rooms', sayfa: 'ana', bolum: 'odalar' },
      { ikon: 'lightbulb', ad: 'Devices', sayfa: 'ana', bolum: 'cihazlar' },
      { ikon: 'zap', ad: 'Energy', sayfa: 'enerji', bolum: '' },
      { ikon: 'users', ad: 'Who’s home?', sayfa: 'kisiler', bolum: '' },
      { ikon: 'drafting-compass', ad: 'Design your home', sayfa: 'tasarla', bolum: '' },
      { ikon: 'play', ad: 'House tour', sayfa: 'tur', bolum: '' },
      { ikon: 'shield-check', ad: 'Security', sayfa: 'ana', bolum: 'guvenlik' },
      { ikon: 'shopping-bag', ad: 'Shop', sayfa: 'urunler', bolum: '' },
      { ikon: 'headphones', ad: 'Support', sayfa: 'iletisim', bolum: '' },
    ],
    hesapAdi: 'Elif Yılmaz', hesapEv: 'Renting, home of 3', cihazEkle: 'Add a device',
  },

  bildirim: {
    ac: 'Open notifications', baslik: 'Notifications', kapat: 'Close notifications',
    liste: [
      { ikon: 'lock', baslik: 'Front door locked', metin: '18:31, Elif' },
      { ikon: 'plug', baslik: 'TV on standby', metin: 'You can switch off its plug at night' },
      { ikon: 'thermometer', baslik: 'Home reached 21 degrees', metin: '18:12, coming home setting' },
    ],
  },

  altlik: {
    metin: 'Lights, heating and the door lock in one app.\nFor renters and owners alike.',
    gruplar: [
      { ad: 'Products', linkler: [
        { ad: 'Lighting', sayfa: 'sarkit', bolum: '' }, { ad: 'Plugs and energy', sayfa: 'urunler', bolum: 'nova-priz' },
        { ad: 'Doors and security', sayfa: 'urunler', bolum: 'nova-kilit' }, { ad: 'Heating', sayfa: 'urunler', bolum: 'nova-termostat' }] },
      { ad: 'Support', linkler: [
        { ad: 'Setup guide', sayfa: 'sarkit', bolum: 'kurulum' }, { ad: 'Returns and warranty', sayfa: 'hakkinda', bolum: 'iade' },
        { ad: 'Common questions', sayfa: 'iletisim', bolum: 'sorular' }, { ad: 'Contact', sayfa: 'iletisim', bolum: '' }] },
      { ad: 'Nova Home', linkler: [
        { ad: 'About us', sayfa: 'hakkinda', bolum: '' }, { ad: 'Stores', sayfa: 'hakkinda', bolum: 'magazalar' },
        { ad: 'Privacy', sayfa: 'hakkinda', bolum: 'gizlilik' }, { ad: 'Cookie choices', sayfa: 'hakkinda', bolum: 'cerezler' }] },
    ],
    telif: '© 2026 Nova Home. A student project, not a real brand.',
    dilEtiketi: 'Language',
  },

  ev: {
    selam: { sabah: 'Good morning, Elif', aksam: 'Good evening, Elif', gece: 'Good night, Elif' },
    odalar: { cati: 'Attic', yatak: 'Bedroom', cocuk: 'Kids’ room', salon: 'Living room', mutfak: 'Kitchen' },
    odaIsigi: '{oda} light', evEtiketi: 'Cutaway of the house, room lights',
    isikAcik: '{n} lights on', isikYok: 'lights off', kapiKilitli: 'door locked', kapiAcik: 'door unlocked', isi: 'Home {n}°',
    salonDurum: { acik: '{n}° · light on', kapali: '{n}° · light off' },
    giris: 'Front door', kilitli: 'Locked', acik: 'Unlocked',
    senaryolar: 'Scenes', senaryo: { sabah: 'Morning', aksam: 'Evening', gece: 'Night' },
    gunOynat: 'Play the day', gunDurdur: 'Pause',
    cihazlar: 'Devices',
    cihaz: {
      sarkit: { ad: 'Nova Pendant', acik: 'Living room, {n}%', kapali: 'Living room, off', sayfa: 'sarkit', bolum: '' },
      priz: { ad: 'Nova Plug', acik: 'Kitchen, 46 W', kapali: 'Kitchen, 0 W', sayfa: 'enerji', bolum: '' },
      termostat: { ad: 'Nova Thermostat', acik: 'Target {n}°', kapali: 'Off', sayfa: 'urunler', bolum: 'nova-termostat' },
      kilit: { ad: 'Nova Lock', acik: 'Locked', kapali: 'Unlocked', sayfa: 'kisiler', bolum: '' },
    },
    cihazAnahtari: '{ad} on',
    ornek: 'This is a sample home. Tap the rooms, scenes and switches to try it.',
  },

  ana: {
    slaytEtiketi: 'Highlights', slayt: 'Slide {n}',
    baslik: 'Home, ready\nbefore you are.',
    metin: 'Lights, heating and the door lock in one app.\nNo drilling, and it all moves with you.',
    baslik2: 'Let the lamp\ngreet the evening.',
    metin2: 'A pendant lamp that switches on at sunset.\nIt dims itself through the night, so you can forget it.',
    setleriInceleyin: 'See the sets', nasilCalisir: 'How it works', lambaAlt: 'Ribbed glass pendant lamp glowing warm white in a dark room',
    villa: {
      tasarla: 'Design your own home', baslik: 'The door is open, come in', metin: 'This house runs on Nova Home. Circle it, walk around the garden, then go in and look at every room.',
      etiket: 'Smart villa in 3D', tuval: '3D villa. Use the arrow keys to turn or walk, plus and minus to zoom.',
      gir: 'Step Inside', cik: 'Go outside', cevre: 'Circle the house', yuru: 'Walk the garden', gezinme: 'How to move', odalarEtiketi: 'Rooms',
      yaklas: 'Zoom in', uzaklas: 'Zoom out', tamEkran: 'Full screen', kucult: 'Leave full screen', ileri: 'Walk forward', geri: 'Walk back', sol: 'Turn left', sag: 'Turn right',
      baslat: 'Open the villa', hazirlaniyor: 'Getting the villa ready', acilmadi: 'Your browser could not open the 3D villa. The picture shows the house in the evening.', gorsel: 'Modern villa with a pool and garden, lit up in the evening',
      ipucu: { dondur: 'Drag to circle the house. Get closer and the way in appears.', yuru: 'Tap where you want to go, or walk with W, A, S and D.', ic: 'Pick a room, or tap the floor to walk. Drag to look around.' },
      odalar: {
        hol: { ad: 'Hall', metin: 'Nova Lock opens as your phone gets close, and the hall light comes on.' },
        salon: { ad: 'Living room', metin: 'Nova Pendant switches itself on at sunset.' },
        mutfak: { ad: 'Kitchen', metin: 'Nova Thermostat warms the kitchen before coffee.' },
        calisma: { ad: 'Study', metin: 'Nova Plug measures what the desk uses.' },
        yatak: { ad: 'Bedroom', metin: 'One tap turns off every light in the house.' },
        cocuk: { ad: 'Kids’ room', metin: 'Nova Bulb dims slowly at bedtime.' },
        banyo: { ad: 'Bathroom', metin: 'The heating goes up in the morning and down when you leave.' },
      },
    },
    gun: {
      baslik: 'An ordinary day at home', metin: 'You set it up once. Time, location and movement take care of the rest.',
      anlar: [
        { foto: 'mutfak', alt: 'White kitchen with a wooden worktop and a light on above the hob', saat: '07:00', baslik: 'The kitchen warms up before coffee', metin: 'The thermostat starts half an hour before you wake, and the light comes up slowly.' },
        { foto: 'sarkit', alt: 'Pendant lamps of different sizes glowing in the dark', saat: '18:30', baslik: 'Open the door and the light is on', metin: 'When your phone gets close to home, the door unlocks and the hall and living room light up.' },
        { foto: 'yatak', alt: 'Bedside lamp glowing softly next to a bed with a mosquito net', saat: '23:00', baslik: 'One tap and the house sleeps', metin: 'Lights go out, the door locks, and plugs for devices on standby switch off.' },
      ],
    },
    enerji: { baslik: 'See the winter bill\nroom by room', metin: 'Check every day how much each room uses. No need to wait for the bill before turning the heating down in an empty room.', dugme: 'Explore energy', kart: 'This week', not: 'Sample data, 3-room flat' },
    setler: {
      baslik: 'A set for your home', metin: 'Devices come paired out of the box. Add whatever you like later.',
      dugme: 'View the set', tekTek: '{tutar} if bought separately', kazanc: 'You pay {tutar} less with the set.', ekle: 'Add set to basket', kapat: 'Close window', adet: 'Quantity: {n}',
    },
    guvenlik: {
      baslik: 'Know who is\nat the door', alt: 'White-columned veranda with a stone floor and a row of potted plants',
      maddeler: [
        { ikon: 'lock', baslik: 'Locks when the door closes', metin: 'If it is left ajar, your phone lets you know.' },
        { ikon: 'user', baslik: 'A key for everyone', metin: 'Permanent access for your child, two hours for the plumber.' },
        { ikon: 'shield-check', baslik: 'Records stay at home', metin: 'Only you can see the entry log.' },
      ],
    },
    urunler: { baslik: 'Start with one device', tumu: 'All products' },
    evde: { metin: 'Your home knows who left and who is back. When the last person leaves, it turns the heating down.', link: 'Edit people' },
    kiraci: { baslik: 'Renting? No problem.', metin: 'None of our products need wiring or building work.\nTake them down when you move and set them up again in ten minutes.', link: 'See the renter set', alt: 'Two-seat fabric sofa in sunlight on a wooden floor' },
  },

  urun: {
    ampul: { ad: 'Nova Bulb', metin: 'E27 fitting, warm to cool white', yan: 'Light the hallway at the same time' },
    priz: { ad: 'Nova Plug', metin: 'Measures use, switches off remotely', yan: 'Switch off the TV corner at night' },
    kilit: { ad: 'Nova Lock', metin: 'Fits your existing lock, no drilling', yan: '' },
    termostat: { ad: 'Nova Thermostat', metin: 'Runs the boiler by room temperature', yan: 'Set the heating along with the light' },
    sarkit: { ad: 'Nova Pendant', metin: 'Switches itself on at sunset', yan: '' },
  },
  set: {
    baslangic: { ad: 'Starter', metin: 'If you want to try it first', sepetAdi: 'Starter set' },
    kiraci: { ad: 'Renter', metin: 'Take it with you when you move', sepetAdi: 'Renter set' },
    aile: { ad: 'Family', metin: 'Heating, lights and door together', sepetAdi: 'Family set' },
  },
  urunler: { baslik: 'Products', metin: 'Every device works on its own. If you have more than one, the app keeps them all in the same home.', ekle: 'Add to basket', incele: 'View product', setCagri: 'Want a few together?', setLink: 'Compare the sets' },

  sarkit: {
    yol: ['Products', 'Lighting'], ad: 'Nova Pendant',
    durum: { acik: 'Living room, on since sunset', kapali: 'Living room, off' }, anahtar: 'Nova Pendant on',
    ozet: 'A pendant lamp that comes on by itself in the evening and sets its brightness to suit the day.',
    kargo: 'Free delivery, 30-day returns',
    parlaklik: 'Brightness', yuzde: '{n}%', renk: 'Light colour', renkler: { sicak: 'Warm', dogal: 'Neutral', soguk: 'Cool' },
    zaman: 'Turn on at sunset', zamanNot: 'Turns off at 23:00', senaryoEkle: 'Add to a scene', senaryoVar: 'Remove from Evening scene', senaryoEklendi: 'Nova Pendant added to the Evening scene.', senaryoCikti: 'Nova Pendant removed from the Evening scene.',
    adet: 'Quantity', azalt: 'Decrease quantity', artir: 'Increase quantity', ekle: 'Add to basket',
    guvence: [{ ikon: 'shield-check', metin: '2-year warranty' }, { ikon: 'wifi', metin: 'No hub needed, your home Wi-Fi is enough' }, { ikon: 'door-open', metin: 'Fits the ceiling rose, no drilling' }],
    kutu: 'In the box', kutuMetin: 'Pendant body, 1.5 m adjustable cable,\nceiling rose, mounting key',
    galeri: 'Product photos',
    fotolar: [
      { ad: 'lamba', alt: 'Nova Pendant glowing warm white in a dark room' }, { ad: 'doku', alt: 'Horizontal ribbed texture on the lamp body' },
      { ad: 'aski', alt: 'The lamp’s hanger and ceiling fitting' }, { ad: 'mutfak2', alt: 'Kitchen with a pendant lamp hanging above the island' },
    ],
    fotoDugme: 'Lamp',
    kurulum: { baslik: 'Set up in ten minutes', adimlar: [
      { baslik: 'Switch off the fuse', metin: 'Take down the old lamp and leave the wiring connector free.' },
      { baslik: 'Fit the pendant', metin: 'Push in the connector, then twist the ceiling rose to lock it.' },
      { baslik: 'Pick the room in the app', metin: 'The lamp finds itself. Add it to a room and set your evening time.' } ] },
    teknik: { baslik: 'Technical\ndetails', satirlar: [['Power', '9 W, 806 lumens'], ['Colour temperature', '2200 K – 6500 K'], ['Size', 'Ø 32 cm, 24 cm high'], ['Connection', '2.4 GHz Wi-Fi, Matter'], ['Voice assistant', 'Google Assistant, Siri, Alexa']] },
    birlikte: 'What goes with it?',
  },

  tur: {
    etiket: 'House tour', evIsi: 'Home {n}°', duraklar: 'Tour stops', durdur: 'Pause motion', oynat: 'Resume motion',
    dur: [
      { yer: 'Outside', baslik: 'Step inside', metin: 'Scroll to walk through the rooms, from evening to night.', link: { ad: 'Skip the tour, see the sets', sayfa: 'ana', bolum: 'setler' }, dugme: 'Start the tour' },
      { yer: 'Living room', baslik: 'The living room lights up for you', metin: 'Your phone gets close to home and the light comes on. No feeling for a switch in the dark.', link: { ad: 'See Nova Pendant', sayfa: 'sarkit', bolum: '' }, dugme: 'Living room light' },
      { yer: 'Kitchen', baslik: 'The kitchen tells you what it uses', metin: 'Nova Plug measures consumption, so you can keep your eyes on the stove.', link: { ad: 'See the energy screen', sayfa: 'enerji', bolum: '' }, dugme: 'Kitchen light' },
      { yer: 'Kids’ room', baslik: 'The kids’ room dims slowly', metin: 'Nova Bulb fades at bedtime and leaves a starry night light on the wall.', link: { ad: 'See Nova Bulb', sayfa: 'urunler', bolum: 'nova-ampul' }, dugme: 'Kids’ room light' },
      { yer: 'Attic', baslik: 'No light forgotten in the attic', metin: 'If a light stays on where nobody is, the app tells you and you switch it off from there.', link: { ad: 'Try the sample home', sayfa: 'ana', bolum: 'odalar' }, dugme: 'Attic light' },
      { yer: 'Bedroom', baslik: 'The bedroom stays cool', metin: 'Nova Thermostat lowers the heating to 18 degrees at night and raises it before you wake.', link: { ad: 'See Nova Thermostat', sayfa: 'urunler', bolum: 'nova-termostat' }, dugme: 'Change the heating' },
      { yer: 'Night', baslik: 'One tap and the house sleeps', metin: 'Lights go off and the door locks. It is snowing outside and safe inside.', link: { ad: 'Choose a set for your home', sayfa: 'ana', bolum: 'setler' }, dugme: '' },
    ],
  },

  tasarla: {
    baslik: 'Design your own home', metin: 'Choose how many rooms you want, furnish each one to your taste, then walk in through the front door.',
    sahne: 'Three-dimensional view of the home you designed', tuval: 'Three-dimensional home. Use the arrow keys to turn or walk, plus and minus to zoom.', hazirlaniyor: 'Building your home', acilmadi: 'Your browser could not open the 3D home. You can keep making choices on the floor plan.', gorsel: 'Three-dimensional view of a furnished home from above',
    gorunumler: 'View', gorunum: { plan: 'From above', dis: 'From outside', ic: 'Walk inside' }, zaman: 'Time of day', zamanlar: { sabah: 'Daytime', aksam: 'Evening' },
    yaklas: 'Zoom in', uzaklas: 'Zoom out', ileri: 'Walk forward', geri: 'Walk back', sol: 'Turn left', sag: 'Turn right',
    ipucu: { plan: 'Drag to turn the home, tap the room you want to furnish.', dis: 'Drag to look around the outside.', ic: 'Tap the floor to walk, drag to look around.' },
    adimlar: 'Design steps', adim: { odalar: 'Rooms', dekor: 'Decoration', dis: 'Exterior' },
    odaSayisi: 'How many rooms?', toplam: '{n} rooms, {m} m²', dolu: 'A home can have up to 10 rooms.', planEtiketi: 'Floor plan. Choose a room to furnish.', azalt: 'Fewer: {ad}', artir: 'More: {ad}',
    tur: { salon: 'Living room', mutfak: 'Kitchen', yemek: 'Dining room', yatak: 'Bedroom', cocuk: 'Children’s room', calisma: 'Study', banyo: 'Bathroom' }, hol: 'Hall', teras: 'Terrace',
    tarzBaslik: 'Give the whole home a style', tarz: { sicak: 'Warm', sade: 'Plain', dogal: 'Natural', koyu: 'Dark' }, odaBaslik: 'Furnish room by room', odaSec: 'Room to furnish',
    boy: 'Room size', boylar: ['Small', 'Medium', 'Large'], yer: 'Room position', sola: 'Move left', saga: 'Move right', karsi: 'Move across', gir: 'Enter this room',
    duvar: 'Wall colour', zemin: 'Floor', kumas: 'Fabric', ahsap: 'Furniture', esya: 'Items', cephe: 'Facade', cati: 'Roof', bahce: 'Garden', havuz: 'Pool', agac: 'Trees',
    renk: { beyaz: 'White', krem: 'Cream', pudra: 'Powder pink', kiremit: 'Terracotta', adacayi: 'Sage', cam: 'Pine green', gok: 'Sky blue', gece: 'Night blue', murdum: 'Plum', antrasit: 'Charcoal', gri: 'Grey', hardal: 'Mustard', siyah: 'Black', ceviz: 'Walnut', mese: 'Oak' },
    zeminler: { mese: 'Light oak', parke: 'Oak parquet', koyu: 'Dark parquet', karo: 'White tile', terra: 'Terracotta', mermer: 'Marble', beton: 'Concrete', hali: 'Carpet' },
    cepheler: { siva: 'White render', sedir: 'Cedar', tas: 'Stone', beton: 'Raw concrete', murdum: 'Plum render' }, catilar: { duz: 'Flat roof', besik: 'Gable roof' },
    esyalar: { kanepe: 'Sofa', sehpa: 'Coffee table', tv: 'Television', kitaplik: 'Bookcase', berjer: 'Armchair', lambader: 'Floor lamp', hali: 'Rug', tablo: 'Picture', perde: 'Curtains', bitki: 'Plant', ada: 'Kitchen island', sarkit: 'Pendant lights', masa: 'Table', konsol: 'Sideboard', yatak: 'Bed', komodin: 'Bedside tables', gardirop: 'Wardrobe', ayna: 'Dresser and mirror', cadir: 'Play tent', raf: 'Bookshelf', oyuncak: 'Toys', kuvet: 'Bath', dus: 'Shower', lavabo: 'Basin', klozet: 'Toilet', havlu: 'Towel' },
    paylas: 'Copy the link', kopyalandi: 'Link copied. Whoever opens it sees the same home.', kopyalanamadi: 'The link could not be copied. You can share the address in the address bar.', indir: 'Download a picture', sifirla: 'Start over', sifirlandi: 'The home is back to its first state.', dosyaAdi: 'nova-home-my-home', geriAl: 'Undo', kayit: 'Your design is saved in this browser automatically.',
    gerekli: 'What does this home need?', gerekliMetin: 'Worked out from your rooms. Every room gets a light, the entrance a lock, and one thermostat covers the home.', gerekliToplam: 'Total', sepete: 'Add everything to the basket',
  },

  enerji: {
    baslik: 'Energy', donemEtiketi: 'Period',
    donemler: {
      gun: { ad: 'Day', toplam: 6, not: '0.4 kWh less than yesterday', cubuk: [['00', 0.4], ['04', 0.3], ['08', 1.1], ['12', 0.8], ['16', 1.3], ['20', 2.1]], oda: [2.6, 2, 1.4] },
      hafta: { ad: 'Week', toplam: 42, not: '3 kWh less than last week', cubuk: [['Mon', 5.2], ['Tue', 6.1], ['Wed', 5.8], ['Thu', 6.6], ['Fri', 5.4], ['Sat', 7.2], ['Sun', 5.7]], oda: [18, 14, 10] },
      ay: { ad: 'Month', toplam: 178, not: '11 kWh less than last month', cubuk: [['Wk 1', 46], ['Wk 2', 45], ['Wk 3', 45], ['Wk 4', 42]], oda: [76, 60, 42] },
    },
    grafik: 'Energy use, kWh', odalarBaslik: 'By room', odalar: ['Living room', 'Kitchen', 'Bedroom'],
    oneri: 'TV on standby', oneriMetin: 'You can switch off its plug at night', oneriDugme: 'Switch off at night',
    oneriTamam: 'TV plug scheduled', oneriTamamMetin: 'It will stay off from 00:00 to 07:00', oneriGeri: 'Remove schedule',
    ornek: 'Sample data, 3-room flat',
  },

  kisiler: {
    adDegistir: 'change name', degistirBaslik: 'Change the name', degistirKaydet: 'Save name', degisti: 'Name changed to {ad}.', cikar: 'Take off the list', cikarildi: '{ad} is off the list.',
    gun: { baslik: 'Watch the day', metin: 'Move the time and see who is home and who is out.', saat: 'Time', ic: 'Home', dis: 'Out', bos: 'Empty, door locked, 17°', dolu: '{n} home, 21°', oynat: 'Play the day', durdur: 'Pause' },
    baslik: 'Who’s home?', ekleAc: 'Add a person', sayi: '{n} people home', disarida: '{ad} is out', herkesEvde: 'Everyone is home', bugun: 'Today',
    evde: 'Home', dista: 'Out', henuz: 'No entry recorded yet',
    liste: [
      { id: 'elif', ad: 'Elif', saat: 'Left 08:15, back 18:30', cikis: 8.25, donus: 18.5 },
      { id: 'ada', ad: 'Ada', saat: 'Left 08:00, back 17:00', cikis: 8, donus: 17 },
      { id: 'deniz', ad: 'Deniz', saat: 'Left 08:40, not back yet', cikis: 8.667, donus: null },
    ],
    bos: 'The house was empty 08:40 – 17:00', bosMetin: 'Heating waited at 17 degrees',
    haber: 'Tell me when Deniz is back', haberVar: 'Remove alert', haberTamam: 'You will get a notification when Deniz is home.', haberKalkti: 'Alert for Deniz removed.',
    ekleBaslik: 'Add a person', ekleAd: 'Name', ekleKaydet: 'Add to the list', ekleHata: 'Enter the name of the person you want to add.', eklendi: '{ad} added to the list.', kapat: 'Close window',
    ornek: 'People and times are samples. Names you type stay in this browser only.',
  },

  iletisim: {
    anaSayfa: 'Home', sayfa: 'Contact',
    baslik: 'Tell us where\nyou got stuck', metin: 'Setup, an order or a return. Write on a weekday and we reply the same day.',
    kanallar: [
      { ikon: 'phone', deger: '0850 000 00 00', not: 'Weekdays 09:00 – 18:00', link: 'tel:+908500000000' },
      { ikon: 'mail', deger: 'destek@novahome.example', not: 'You can attach photos', link: 'mailto:destek@novahome.example' },
      { ikon: 'map-pin', deger: 'Örnek Mah. Deneme Cad. No: 1, Antalya', not: 'Store: every day 10:00 – 20:00', link: '' },
    ],
    form: {
      baslik: 'Leave a message', ad: 'Full name', adOrnek: 'Elif Yılmaz', telefon: 'Phone (optional)', telefonOrnek: '05xx xxx xx xx', eposta: 'Email', epostaOrnek: 'elif@example.com',
      konu: 'Topic', konular: ['Setup help', 'Order', 'Returns and warranty', 'Something else'], mesaj: 'Your message', mesajOrnek: 'The thermostat can’t find the boiler, the screen says E2.',
      onay: ['I have read the privacy notice', ' and you may contact me.'], gonder: 'Send message', gonderiliyor: 'Sending…',
      hata: { ad: 'Enter your first and last name.', telefon: 'Enter 11 digits starting with 05, or leave this empty.', epostaBos: 'Enter your email address so we can reply.', eposta: 'The address needs an @ and a domain, for example elif@example.com.', mesaj: 'Describe the problem in at least 10 characters.', onay: 'Accept the privacy notice to send your message.' },
      tamam: 'We have your message', tamamMetin: 'Thank you, {ad}. We will reply to {eposta}.', tamamNot: 'This is a student project, so the message does not reach a real team.', yeni: 'Write another message',
    },
    soruBaslik: 'Check here\nfirst',
    sorular: [
      ['Do the lights work if the internet is down?', 'Yes. Your wall switch and saved schedules work without internet.'],
      ['Will it leave marks in a rented home?', 'No. The lock fits your existing lock and the pendant uses the ceiling rose already there. You take them down when you move.'],
      ['Can I give family members separate access?', 'Yes. You give each person their own access and choose how long it lasts.'],
      ['What if the door lock battery runs out?', 'The app warns you when the battery is low. Your own key always works.'],
    ],
  },

  sepet: { baslik: 'Your basket', kapat: 'Close basket', bos: 'Your basket is empty. You can start with one device or a set.', bosLink: 'See products', toplam: 'Total', not: 'This is a student project, no payment is taken.', azalt: 'Decrease {ad} quantity', artir: 'Increase {ad} quantity' },

  hakkinda: {
    baslik: 'About Nova Home',
    giris: 'Nova Home is a fictional smart home brand that brings lights, heating, plugs and the door lock into one app. Türkan Beyza Çifçi designed it for the Graphic Animation 1 course and turned it into a working website as a final project.',
    bolumler: [
      { id: 'magazalar', baslik: 'Stores', metin: ['Sample store: Örnek Mah. Deneme Cad. No: 1, Antalya. Open every day 10:00 – 20:00. The address and hours were written for the project, there is no real store.'] },
      { id: 'iade', baslik: 'Returns and warranty', metin: ['Products can be returned within 30 days and delivery is free. Every device has a 2-year warranty.', 'These terms are part of the design. Nothing is sold on this site.'] },
      { id: 'gizlilik', baslik: 'Privacy notice', metin: ['What you write in the contact form is not sent or saved anywhere. It is gone when you close the page.', 'Your basket, the sample home’s lights and any people you add are kept only in your own browser.'] },
      { id: 'cerezler', baslik: 'Cookie choices', metin: ['The site uses no cookies and does not measure visitors. You can clear what is stored in your browser with the button below.'] },
    ],
    sil: 'Clear stored data', silindi: 'Nova Home data in this browser has been cleared.',
    kaynakVilla: 'The villa on the home page and most of the furniture on the design page were modelled for this project in Blender and lit with Cycles. Furniture, plants, textures and skies come from Poly Haven and ambientCG under the CC0 licence. It is drawn in the browser with three.js (MIT).',
    kaynak: 'Image and font credits', kaynakMetin: 'Photos come from the Open Images dataset under the CC BY 2.0 licence. They were cropped and converted to WebP/AVIF.', kaynakFont: 'Fonts: Bricolage Grotesque and Instrument Sans (SIL Open Font License 1.1). Icons: Lucide (ISC). The house cutaway and product drawings were made for this project.', yazar: 'photo by',
  },

  yok: { baslik: 'The light is off in this room', metin: 'The page you are looking for may have moved or never existed. Switch on the lights, or head back to the home page.', ana: 'Back to home page', urunler: 'See products', hepsi: 'All the lights are on. The page still isn’t here.' },
};
