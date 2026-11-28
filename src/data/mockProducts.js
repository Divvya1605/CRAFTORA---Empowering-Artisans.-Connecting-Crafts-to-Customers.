// Schema: id, name, categoryId, craft (technique), artisanId, state, city, price (INR), image, gallery,
// badges, material, dimensions, craftingTime, description, story, passportId, stock, addedAt, featuredRank, tags
// Plus M3 shared contract fields: category, artisanName
import { getCategory } from './categories.js'
import { getArtisan } from './mockArtisans.js'

const rawProducts = [
  {
    id: 'jaipur-blue-pottery-vase', name: 'Jaipur Hand-Painted Blue Pottery Vase', shortName: 'Jaipur Blue Pottery Vase',
    categoryId: 'pottery', craft: 'Blue Pottery', artisanId: 'ramesh-kumhar', state: 'Rajasthan', city: 'Jaipur',
    price: 2450, image: '/images/product-jaipur-vase.jpg', gallery: ['/images/product-jaipur-vase.jpg', '/images/product-cobalt-vessels.jpg', '/images/workshop-sanganer.jpg', '/images/product-tableware.jpg'],
    badges: ['GI-Tagged', 'Handmade'], material: 'Quartz Stone, Glass & Cobalt Glaze', dimensions: 'Height 24 cm × Diameter 14 cm',
    craftingTime: '9 Days (Hand-molded & Kiln-fired)', passportId: 'CR-JPR-2026-042', stock: 8, addedAt: '2026-10-12', featuredRank: 1,
    tags: ['home decor', 'housewarming', 'gift', 'blue', 'vase', 'floral'],
    description: 'Hand-molded without a single ounce of clay, this luminous Jaipur Blue Pottery vase is shaped from Egyptian quartz stone paste, powdered glass, and Multani mitti. Each floral arabesque is freehand-painted with natural cobalt oxide and fired once at 850°C.',
  },
  {
    id: 'chanderi-silk-cotton-stole', name: 'Chanderi Silk-Cotton Stole', shortName: 'Chanderi Silk Stole',
    categoryId: 'handloom', craft: 'Pit-Loom Weaving', artisanId: 'meera-devi', state: 'Uttar Pradesh', city: 'Varanasi',
    price: 3200, image: '/images/product-chanderi-stole.jpg', gallery: ['/images/product-chanderi-stole.jpg', '/images/category-handloom.jpg'],
    badges: ['Handmade'], material: 'Silk-cotton with real zari border', dimensions: '210 cm × 70 cm',
    craftingTime: '6 Days on the pit loom', passportId: 'CR-VNS-2026-018', stock: 12, addedAt: '2026-10-28', featuredRank: 2,
    tags: ['wedding', 'gift', 'textile', 'stole', 'wearable', 'festive'],
    description: 'A featherlight stole woven on a pit loom with a fine zari border. The sheer silk-cotton ground drapes softly and keeps its shape across seasons of wear.',
  },
  {
    id: 'bastar-dhokra-brass-deer', name: 'Bastar Dhokra Brass Deer', shortName: 'Dhokra Brass Deer',
    categoryId: 'home-decor', craft: 'Lost-Wax Casting', artisanId: 'sukdev-baghel', state: 'Chhattisgarh', city: 'Bastar',
    price: 1850, image: '/images/product-dhokra-deer.jpg', gallery: ['/images/product-dhokra-deer.jpg', '/images/category-home-decor.jpg'],
    badges: ['Handmade', 'Tribal Art'], material: 'Recycled brass', dimensions: 'Height 18 cm × Length 15 cm',
    craftingTime: '12 Days (Wax modelling, casting & finishing)', passportId: 'CR-BSR-2026-031', stock: 5, addedAt: '2026-09-30', featuredRank: 3,
    tags: ['home decor', 'gift', 'wedding', 'brass', 'tribal', 'animal', 'minimalist'],
    description: 'A standing deer cast in brass by the lost-wax method. Because the clay mould is broken to free the figure, this deer is one of a kind, with fine textured lines that are traced by hand in wax.',
  },
  {
    id: 'channapatna-rosewood-bowl', name: 'Channapatna Rosewood Bowl', shortName: 'Rosewood Bowl',
    categoryId: 'woodcraft', craft: 'Lacquer Woodturning', artisanId: 'imran-pasha', state: 'Karnataka', city: 'Channapatna',
    price: 1390, image: '/images/product-rosewood-bowl.jpg', gallery: ['/images/product-rosewood-bowl.jpg', '/images/product-lacquer-box.jpg'],
    badges: ['GI-Tagged', 'Handmade'], material: 'Seasoned wood with natural lac finish', dimensions: 'Diameter 16 cm × Height 7 cm',
    craftingTime: '4 Days (Turned, lacquered & burnished)', passportId: 'CR-CHN-2026-009', stock: 20, addedAt: '2026-11-05', featuredRank: 4,
    tags: ['wedding', 'gift', 'tableware', 'kitchen', 'wooden', 'minimalist', 'home decor'],
    description: 'A serving bowl turned on a hand-operated lathe and finished with heat-fused natural lac. The surface is smooth, vegetable-dyed and made to be used at the table.',
  },
  {
    id: 'madhubani-tree-of-life', name: 'Madhubani Tree of Life Painting', shortName: 'Madhubani Tree of Life',
    categoryId: 'paintings', craft: 'Natural Pigment Art', artisanId: 'sita-devi', state: 'Bihar', city: 'Madhubani',
    price: 4100, image: '/images/product-madhubani-tree.jpg', gallery: ['/images/product-madhubani-tree.jpg', '/images/category-paintings.jpg'],
    badges: ['GI-Tagged', 'Handmade'], material: 'Natural pigments on handmade paper', dimensions: '56 cm × 38 cm, unframed',
    craftingTime: '15 Days', passportId: 'CR-MDB-2026-022', stock: 2, addedAt: '2026-08-18', featuredRank: 5,
    tags: ['wall art', 'gift', 'housewarming', 'folk', 'painting', 'traditional'],
    description: 'A Tree of Life composition drawn with a bamboo twig and filled with fine hatching. The colours come from plant and mineral pigments.',
  },
  {
    id: 'meenakari-kundan-jhumkas', name: 'Meenakari Kundan Jhumkas', shortName: 'Kundan Jhumkas',
    categoryId: 'jewelry', craft: 'Meenakari Kundan', artisanId: 'farooq-khan', state: 'Rajasthan', city: 'Jaipur',
    price: 1250, image: '/images/product-kundan-jhumkas.jpg', gallery: ['/images/product-kundan-jhumkas.jpg', '/images/category-jewelry.jpg'],
    badges: ['Handmade'], material: 'Silver-plated base, kundan stones, enamel', dimensions: 'Length 5.5 cm',
    craftingTime: '5 Days', passportId: 'CR-JPR-2026-057', stock: 15, addedAt: '2026-11-15', featuredRank: 6,
    tags: ['wedding', 'gift', 'jewellery', 'earrings', 'festive', 'bride'],
    description: 'Dome-shaped jhumkas with hand-set kundan stones and enamel on the reverse. Light enough for a full day of wear, and finished with pearl drops.',
  },
  {
    id: 'cobalt-clay-vessel-set', name: 'Cobalt & Clay Vessel Set', shortName: 'Cobalt & Clay Vessel Set',
    categoryId: 'pottery', craft: 'Blue Pottery', artisanId: 'ramesh-kumhar', state: 'Rajasthan', city: 'Jaipur',
    price: 3800, image: '/images/product-cobalt-vessels.jpg', gallery: ['/images/product-cobalt-vessels.jpg', '/images/product-jaipur-vase.jpg'],
    badges: ['GI-Tagged', 'Set of 3'], material: 'Quartz Stone, Glass & Cobalt Glaze', dimensions: 'Tallest 20 cm, set of 3',
    craftingTime: '14 Days', passportId: 'CR-JPR-2026-044', stock: 4, addedAt: '2026-10-02', featuredRank: 7,
    tags: ['home decor', 'housewarming', 'gift', 'blue', 'set'],
    description: 'Three vessels in graduated sizes, painted in a shared cobalt and turquoise motif. Display them together or on separate shelves.',
  },
  {
    id: 'royal-mughal-floral-urn', name: 'Royal Mughal Floral Urn', shortName: 'Royal Mughal Floral Urn',
    categoryId: 'pottery', craft: 'Blue Pottery', artisanId: 'ramesh-kumhar', state: 'Rajasthan', city: 'Jaipur',
    price: 4650, image: '/images/product-mughal-urn.jpg', gallery: ['/images/product-mughal-urn.jpg', '/images/product-cobalt-vessels.jpg'],
    badges: ['GI-Tagged', 'Limited Edition'], material: 'Quartz Stone, Glass & Cobalt Glaze', dimensions: 'Height 32 cm × Diameter 20 cm',
    craftingTime: '18 Days', passportId: 'CR-JPR-2026-051', stock: 3, addedAt: '2026-11-20', featuredRank: 8,
    tags: ['home decor', 'housewarming', 'luxury', 'blue', 'heirloom', 'traditional'],
    description: 'A limited-edition urn with a Mughal floral border painted by Ramesh. Made in a run of only twelve.',
  },
  {
    id: 'banarasi-brocade-dupatta', name: 'Banarasi Brocade Dupatta', shortName: 'Banarasi Brocade Dupatta',
    categoryId: 'handloom', craft: 'Pit-Loom Weaving', artisanId: 'meera-devi', state: 'Uttar Pradesh', city: 'Varanasi',
    price: 5400, image: '/images/product-banarasi-dupatta.jpg', gallery: ['/images/product-banarasi-dupatta.jpg', '/images/product-chanderi-stole.jpg'],
    badges: ['GI-Tagged', 'Handmade'], material: 'Pure silk with zari brocade', dimensions: '230 cm × 90 cm',
    craftingTime: '14 Days', passportId: 'CR-VNS-2026-026', stock: 3, addedAt: '2026-09-12', featuredRank: 9,
    tags: ['wedding', 'festive', 'heirloom', 'textile', 'luxury', 'traditional'],
    description: 'A silk dupatta with a brocade border woven on the pit loom. It takes two weavers to throw the shuttle for the wide zari pallu.',
  },
  {
    id: 'lacquer-keepsake-box', name: 'Lacquer Keepsake Box', shortName: 'Lacquer Keepsake Box',
    categoryId: 'woodcraft', craft: 'Lacquer Woodturning', artisanId: 'imran-pasha', state: 'Karnataka', city: 'Channapatna',
    price: 1650, image: '/images/product-lacquer-box.jpg', gallery: ['/images/product-lacquer-box.jpg', '/images/product-rosewood-bowl.jpg'],
    badges: ['GI-Tagged', 'Handmade'], material: 'Seasoned wood, vegetable-dyed lac', dimensions: 'Diameter 11 cm × Height 8 cm',
    craftingTime: '5 Days', passportId: 'CR-CHN-2026-014', stock: 14, addedAt: '2026-08-30', featuredRank: 10,
    tags: ['gift', 'wedding', 'wooden', 'keepsake', 'minimalist'],
    description: 'A lidded box turned from a single block, with banded lac colours. Good for jewellery, spices or small keepsakes.',
  },
  {
    id: 'silver-meenakari-necklace', name: 'Silver Meenakari Necklace', shortName: 'Silver Meenakari Necklace',
    categoryId: 'jewelry', craft: 'Meenakari Kundan', artisanId: 'farooq-khan', state: 'Rajasthan', city: 'Jaipur',
    price: 2900, image: '/images/product-meenakari-necklace.jpg', gallery: ['/images/product-meenakari-necklace.jpg', '/images/product-kundan-jhumkas.jpg'],
    badges: ['Handmade'], material: 'Silver-plated base, enamel, kundan stones', dimensions: 'Length 42 cm with adjustable cord',
    craftingTime: '8 Days', passportId: 'CR-JPR-2026-063', stock: 6, addedAt: '2026-10-22', featuredRank: 11,
    tags: ['wedding', 'gift', 'jewellery', 'festive', 'bride', 'necklace'],
    description: 'A collar-style necklace with floral Meenakari panels, bordered with kundan. It pairs with the Kundan Jhumkas.',
  },
  {
    id: 'gond-forest-painting', name: 'Gond Forest Painting', shortName: 'Gond Forest Painting',
    categoryId: 'paintings', craft: 'Natural Pigment Art', artisanId: 'anita-tekam', state: 'Madhya Pradesh', city: 'Patangarh',
    price: 3600, image: '/images/product-gond-painting.jpg', gallery: ['/images/product-gond-painting.jpg', '/images/product-madhubani-tree.jpg'],
    badges: ['Handmade'], material: 'Natural pigments on handmade paper', dimensions: '50 cm × 35 cm, unframed',
    craftingTime: '10 Days', passportId: 'CR-PTG-2026-011', stock: 4, addedAt: '2026-11-08', featuredRank: 12,
    tags: ['wall art', 'gift', 'housewarming', 'folk', 'painting', 'nature'],
    description: 'A forest scene of birds and trees built from lines, dots and dashes. Each Gond painting is composed directly on the paper without sketching.',
  },
  {
    id: 'dhokra-brass-lamp', name: 'Dhokra Brass Lamp', shortName: 'Dhokra Brass Lamp',
    categoryId: 'home-decor', craft: 'Lost-Wax Casting', artisanId: 'sukdev-baghel', state: 'Chhattisgarh', city: 'Bastar',
    price: 2200, image: '/images/product-dhokra-lamp.jpg', gallery: ['/images/product-dhokra-lamp.jpg', '/images/product-dhokra-deer.jpg'],
    badges: ['Handmade', 'Tribal Art'], material: 'Recycled brass', dimensions: 'Height 22 cm × Base 12 cm',
    craftingTime: '10 Days', passportId: 'CR-BSR-2026-038', stock: 7, addedAt: '2026-09-22', featuredRank: 13,
    tags: ['home decor', 'housewarming', 'gift', 'brass', 'tribal', 'lamp', 'minimalist'],
    description: 'A table lamp cast in Dhokra brass with a tribal lattice pattern. It is wired for a standard Indian bulb holder, and the brass takes on a soft patina with use.',
  },
  {
    id: 'madhubani-peacock-canvas', name: 'Madhubani Hand-Painted Peacock Canvas', shortName: 'Madhubani Peacock Canvas',
    categoryId: 'paintings', craft: 'Natural Pigment Art', artisanId: 'sita-devi', state: 'Bihar', city: 'Madhubani',
    price: 3450, image: '/images/product-madhubani-peacock.jpg', gallery: ['/images/product-madhubani-peacock.jpg', '/images/product-madhubani-tree.jpg'],
    badges: ['GI-Tagged', 'Handmade'], material: 'Natural pigments on handmade paper', dimensions: '60 cm × 45 cm, unframed',
    craftingTime: '12 Days', passportId: 'CR-MDB-2026-035', stock: 5, addedAt: '2026-11-22', featuredRank: 14,
    tags: ['wall art', 'gift', 'housewarming', 'folk', 'painting', 'traditional', 'peacock'],
    description: 'An auspicious Madhubani canvas featuring royal peacocks and sacred lotus motifs. Painted with dual-line precision and vegetable dyes on handmade paper.',
  },
]

export const products = rawProducts.map((p) => ({
  ...p,
  category: p.category || getCategory(p.categoryId)?.name || p.craft || 'Handicrafts',
  artisanName: p.artisanName || getArtisan(p.artisanId)?.name || 'Craftora Artisan',
}))

export const getProduct = (id) => products.find((p) => p.id === id)
export const getProductsByArtisan = (artisanId) => products.filter((p) => p.artisanId === artisanId)
export const getRelatedProducts = (product, limit = 3) => {
  const same = products.filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
  const rest = products.filter((p) => p.id !== product.id && p.categoryId !== product.categoryId)
  return [...same, ...rest].slice(0, limit)
}
