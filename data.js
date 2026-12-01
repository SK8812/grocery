// Product Categories & Complete Household Grocery Catalog
window.GROCERY_CATEGORIES = [
  { id: 'all', labelEn: 'All Items', labelTa: 'அனைத்தும்', icon: 'layout-grid', color: 'emerald' },
  { id: 'dal-pulses', labelEn: 'Dal & Pulses', labelTa: 'பருப்பு வகைகள்', icon: 'wheat', color: 'amber' },
  { id: 'rice-flours', labelEn: 'Rice & Mixes', labelTa: 'அரிசி & மாவு', icon: 'package', color: 'stone' },
  { id: 'oils-beverages', labelEn: 'Oil & Beverages', labelTa: 'எண்ணெய் & பானம்', icon: 'coffee', color: 'yellow' },
  { id: 'spices-pantry', labelEn: 'Spices & Pantry', labelTa: 'மசாலா & அப்பளம்', icon: 'flame', color: 'orange' },
  { id: 'cleaning-home', labelEn: 'Cleaning & Home', labelTa: 'சுத்தம் & வீட்டுப் பொருட்கள்', icon: 'sparkles', color: 'sky' },
  { id: 'personal-care', labelEn: 'Personal Care', labelTa: 'தனிப்பட்ட பராமரிப்பு', icon: 'heart', color: 'rose' },
  { id: 'pooja-items', labelEn: 'Pooja & Spiritual', labelTa: 'பூஜை பொருட்கள்', icon: 'sun', color: 'purple' }
];

window.UNIT_OPTIONS = [
  { value: 'kg', label: 'kg', group: 'weight' },
  { value: 'g', label: 'g (gram)', group: 'weight' },
  { value: 'L', label: 'L (litre)', group: 'volume' },
  { value: 'ml', label: 'ml', group: 'volume' },
  { value: 'pcs', label: 'qty (pcs)', group: 'count' },
  { value: 'pack', label: 'pack', group: 'count' }
];

window.QUICK_PRESETS = {
  weight: [
    { qty: 100, unit: 'g', label: '100g' },
    { qty: 250, unit: 'g', label: '250g' },
    { qty: 500, unit: 'g', label: '500g' },
    { qty: 1, unit: 'kg', label: '1 kg' },
    { qty: 2, unit: 'kg', label: '2 kg' }
  ],
  volume: [
    { qty: 250, unit: 'ml', label: '250ml' },
    { qty: 500, unit: 'ml', label: '500ml' },
    { qty: 1, unit: 'L', label: '1 L' },
    { qty: 2, unit: 'L', label: '2 L' }
  ],
  count: [
    { qty: 1, unit: 'pcs', label: '1' },
    { qty: 2, unit: 'pcs', label: '2' },
    { qty: 3, unit: 'pcs', label: '3' },
    { qty: 1, unit: 'pack', label: '1 pack' },
    { qty: 2, unit: 'pack', label: '2 packs' }
  ]
};

window.CATEGORY_IMAGES = {
  'dal-pulses': 'images/dal-pulses.jpg',
  'rice-flours': 'images/rice-grains.jpg',
  'oils-beverages': 'images/oils-beverages.jpg',
  'spices-pantry': 'images/spices-mixes.jpg',
  'cleaning-home': 'images/cleaning-home.jpg',
  'personal-care': 'images/personal-care.jpg',
  'pooja-items': 'images/pooja-items.jpg'
};

window.DEFAULT_CUSTOMER_INFO = {
  name: 'C. PRABAHARAN',
  customerId: '1794',
  phone: '9751551723',
  includeInExport: true
};

// All 32 items transcribed from the handwritten Tamil/English grocery list + 10 extra pantry essentials
window.INITIAL_CATALOG = [
  // --- From Handwritten List (inDefaultList: true) ---
  { id: 'toor-dal', nameEn: 'Toor Dal', nameTa: 'துவரம் பருப்பு', category: 'dal-pulses', image: 'images/dal-pulses.jpg', defaultQty: 2, defaultUnit: 'kg', note: '', inDefaultList: true },
  { id: 'urad-dal', nameEn: 'Urad Dal', nameTa: 'உளுத்தம் பருப்பு', category: 'dal-pulses', image: 'images/dal-pulses.jpg', defaultQty: 2, defaultUnit: 'kg', note: '', inDefaultList: true },
  { id: 'moong-dal', nameEn: 'Moong Dal', nameTa: 'பாசிப்பருப்பு', category: 'dal-pulses', image: 'images/dal-pulses.jpg', defaultQty: 500, defaultUnit: 'g', note: '1/2 kg', inDefaultList: true },
  { id: 'samba-vathal', nameEn: 'Samba Dried Red Chillies', nameTa: 'சம்பா வத்தல்', category: 'spices-pantry', image: 'images/dal-pulses.jpg', defaultQty: 500, defaultUnit: 'g', note: '1/2 kg', inDefaultList: true },
  { id: 'pori-kadalai', nameEn: 'Roasted Gram Dal', nameTa: 'பொரிகடலை', category: 'dal-pulses', image: 'images/dal-pulses.jpg', defaultQty: 1, defaultUnit: 'kg', note: '', inDefaultList: true },
  { id: 'appalam', nameEn: 'Appalam / Papad Bundle', nameTa: 'அப்பளகட்டு', category: 'spices-pantry', image: 'images/spices-mixes.jpg', defaultQty: 2, defaultUnit: 'pack', note: 'Medium Size', inDefaultList: true },
  { id: 'lizol', nameEn: 'Lizol Floor Cleaner', nameTa: 'லைசால்', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 500, defaultUnit: 'ml', note: '', inDefaultList: true },
  { id: 'harpic', nameEn: 'Harpic Toilet Cleaner', nameTa: 'ஹார்பிக்', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 2, defaultUnit: 'pcs', note: '500 ml bottle', inDefaultList: true },
  { id: 'phenyle', nameEn: 'Phenyle Floor Disinfectant', nameTa: 'பினாயில்', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 1, defaultUnit: 'pcs', note: '', inDefaultList: true },
  { id: 'odonil', nameEn: 'Odonil Air Freshener', nameTa: 'ஓடோனில்', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 1, defaultUnit: 'pcs', note: '', inDefaultList: true },
  { id: 'hamam-soap', nameEn: 'Hamam Bath Soap', nameTa: 'ஹமாம் சோப்', category: 'personal-care', image: 'images/personal-care.jpg', defaultQty: 3, defaultUnit: 'pcs', note: '100g', inDefaultList: true },
  { id: 'old-cinthol', nameEn: 'Old Cinthol Soap', nameTa: 'ஓல்ட் சிந்தால் சோப்', category: 'personal-care', image: 'images/personal-care.jpg', defaultQty: 1, defaultUnit: 'pcs', note: '100g', inDefaultList: true },
  { id: 'fair-lovely', nameEn: 'Glow & Lovely Cream', nameTa: 'பேரன் லவ்லி', category: 'personal-care', image: 'images/personal-care.jpg', defaultQty: 50, defaultUnit: 'g', note: '', inDefaultList: true },
  { id: 'deepam-oil', nameEn: 'Deepam Lamp Oil', nameTa: 'தீபம் விளக்கேற்றும் எண்ணெய்', category: 'pooja-items', image: 'images/pooja-items.jpg', defaultQty: 1, defaultUnit: 'L', note: '', inDefaultList: true },
  { id: 'mysore-sandal-dhoop', nameEn: 'Mysore Sandal Dhoop', nameTa: 'மைசூர் சாண்டல் தூப்', category: 'pooja-items', image: 'images/pooja-items.jpg', defaultQty: 3, defaultUnit: 'pack', note: '', inDefaultList: true },
  { id: 'golden-kewra', nameEn: 'Golden Kewra Incense', nameTa: 'கோல்டன் கேவுரா', category: 'pooja-items', image: 'images/pooja-items.jpg', defaultQty: 3, defaultUnit: 'pack', note: '', inDefaultList: true },
  { id: 'camphor', nameEn: 'Camphor (Soodam)', nameTa: 'சூடம்', category: 'pooja-items', image: 'images/pooja-items.jpg', defaultQty: 1, defaultUnit: 'pack', note: '', inDefaultList: true },
  { id: 'gold-winner', nameEn: 'Gold Winner Sunflower Oil', nameTa: 'கோல்டு வின்னர் எண்ணெய்', category: 'oils-beverages', image: 'images/oils-beverages.jpg', defaultQty: 2, defaultUnit: 'L', note: '', inDefaultList: true },
  { id: 'good-knight', nameEn: 'Good Knight Activ+ Refill', nameTa: 'குட்நைட் ஆக்டிவ்', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 2, defaultUnit: 'pack', note: '2 Pack', inDefaultList: true },
  { id: 'mtr-gulab-jamun', nameEn: 'MTR Gulab Jamun Mix', nameTa: 'குலோப் ஜாம் மாவு பாக்கெட் (MTR)', category: 'rice-flours', image: 'images/spices-mixes.jpg', defaultQty: 1, defaultUnit: 'pack', note: 'MTR', inDefaultList: true },
  { id: 'aachi-hing', nameEn: 'Aachi Asafoetida Powder', nameTa: 'ஆச்சி பெருங்காய தூள்', category: 'spices-pantry', image: 'images/spices-mixes.jpg', defaultQty: 100, defaultUnit: 'g', note: '', inDefaultList: true },
  { id: 'idli-rice', nameEn: 'Gundu Malligai Idli Rice', nameTa: 'குண்டு மல்லிகை இட்லி அரிசி', category: 'rice-flours', image: 'images/rice-grains.jpg', defaultQty: 10, defaultUnit: 'kg', note: '', inDefaultList: true },
  { id: 'basmati-rice', nameEn: 'India Gate Basmati Rice', nameTa: 'இந்தியா கேட் பாஸ்மதி ரைஸ்', category: 'rice-flours', image: 'images/rice-grains.jpg', defaultQty: 1, defaultUnit: 'kg', note: '', inDefaultList: true },
  { id: 'carefree-large', nameEn: 'Carefree Sanitary Pads', nameTa: 'கேர்ஃப்ரீ', category: 'personal-care', image: 'images/personal-care.jpg', defaultQty: 1, defaultUnit: 'pack', note: 'Large', inDefaultList: true },
  { id: 'sensodyne', nameEn: 'Sensodyne Toothpaste', nameTa: 'சென்சோடைன் பேஸ்ட்', category: 'personal-care', image: 'images/personal-care.jpg', defaultQty: 1, defaultUnit: 'pcs', note: '100g', inDefaultList: true },
  { id: 'clinic-plus', nameEn: 'Clinic Plus Shampoo', nameTa: 'கிளினிக் பிளஸ் சாம்பு', category: 'personal-care', image: 'images/personal-care.jpg', defaultQty: 100, defaultUnit: 'ml', note: '', inDefaultList: true },
  { id: 'surf-excel-liquid', nameEn: 'Surf Excel Liquid Top Load', nameTa: 'சர்ஃப் எக்ஸெல் லிக்விட்', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 2, defaultUnit: 'L', note: 'Top Load', inDefaultList: true },
  { id: '3-roses-tea', nameEn: '3 Roses Tea Powder', nameTa: '3 ரோஸஸ் டீ தூள்', category: 'oils-beverages', image: 'images/oils-beverages.jpg', defaultQty: 250, defaultUnit: 'g', note: '1/4 kg', inDefaultList: true },
  { id: 'livista-coffee', nameEn: 'Livista Coffee Powder', nameTa: 'லிவிஸ்டா காபி தூள்', category: 'oils-beverages', image: 'images/oils-beverages.jpg', defaultQty: 100, defaultUnit: 'g', note: '', inDefaultList: true },
  { id: 'complan-kesar', nameEn: 'Complan Kesar Badam', nameTa: 'காம்ப்ளான் கேசர் பாதாம்', category: 'oils-beverages', image: 'images/oils-beverages.jpg', defaultQty: 500, defaultUnit: 'g', note: '1/2 kg', inDefaultList: true },
  { id: 'dustbin-medium', nameEn: 'Dust Bin Cover (Medium)', nameTa: 'குப்பை பை (நடுத்தரம்)', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 2, defaultUnit: 'pack', note: 'Medium Size', inDefaultList: true },
  { id: 'dustbin-large', nameEn: 'Dust Bin Cover (Large)', nameTa: 'குப்பை பை (பெரியது)', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 1, defaultUnit: 'pack', note: 'Large Size', inDefaultList: true },
  { id: 'hand-wash', nameEn: 'Liquid Hand Wash', nameTa: 'ஹேண்ட் வாஷ்', category: 'personal-care', image: 'images/personal-care.jpg', defaultQty: 1, defaultUnit: 'pcs', note: '', inDefaultList: true },

  // --- Extra Everyday Household Essentials (ready to add anytime) ---
  { id: 'chana-dal', nameEn: 'Chana Dal (Bengal Gram)', nameTa: 'கடலை பருப்பு', category: 'dal-pulses', image: 'images/dal-pulses.jpg', defaultQty: 1, defaultUnit: 'kg', note: '', inDefaultList: false },
  { id: 'ponni-rice', nameEn: 'Ponni Boiled Rice', nameTa: 'பொன்னி புழுங்கல் அரிசி', category: 'rice-flours', image: 'images/rice-grains.jpg', defaultQty: 25, defaultUnit: 'kg', note: '', inDefaultList: false },
  { id: 'wheat-atta', nameEn: 'Whole Wheat Atta', nameTa: 'கோதுமை மாவு', category: 'rice-flours', image: 'images/rice-grains.jpg', defaultQty: 5, defaultUnit: 'kg', note: '', inDefaultList: false },
  { id: 'gingelly-oil', nameEn: 'Gingelly (Sesame) Oil', nameTa: 'நல்லெண்ணெய்', category: 'oils-beverages', image: 'images/oils-beverages.jpg', defaultQty: 1, defaultUnit: 'L', note: '', inDefaultList: false },
  { id: 'turmeric-powder', nameEn: 'Turmeric Powder', nameTa: 'மஞ்சள் தூள்', category: 'spices-pantry', image: 'images/spices-mixes.jpg', defaultQty: 250, defaultUnit: 'g', note: '', inDefaultList: false },
  { id: 'tamarind', nameEn: 'Seedless Tamarind', nameTa: 'புளி', category: 'spices-pantry', image: 'images/spices-mixes.jpg', defaultQty: 1, defaultUnit: 'kg', note: '', inDefaultList: false },
  { id: 'crystal-salt', nameEn: 'Crystal Sea Salt', nameTa: 'கல் உப்பு', category: 'spices-pantry', image: 'images/spices-mixes.jpg', defaultQty: 1, defaultUnit: 'kg', note: '', inDefaultList: false },
  { id: 'white-sugar', nameEn: 'White Sugar', nameTa: 'சர்க்கரை', category: 'spices-pantry', image: 'images/spices-mixes.jpg', defaultQty: 2, defaultUnit: 'kg', note: '', inDefaultList: false },
  { id: 'dishwash-gel', nameEn: 'Vim Dishwash Gel', nameTa: 'விம் பாத்திரம் கழுவும் ஜெல்', category: 'cleaning-home', image: 'images/cleaning-home.jpg', defaultQty: 500, defaultUnit: 'ml', note: '', inDefaultList: false },
  { id: 'vibhuti-kumkum', nameEn: 'Vibhuti & Kumkum Set', nameTa: 'விபூதி & குங்குமம்', category: 'pooja-items', image: 'images/pooja-items.jpg', defaultQty: 1, defaultUnit: 'pack', note: '', inDefaultList: false }
];
