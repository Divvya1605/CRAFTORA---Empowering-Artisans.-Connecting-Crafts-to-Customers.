/**
 * Product Categories inspired by IndiaHandmade (https://www.indiahandmade.com/)
 * Structured for dependent dropdowns (Main Category -> Subcategory -> Suggested Product Types).
 */

export const CRAFT_CATEGORIES = [
  {
    id: 'HOME AND LIVING',
    label: 'Home and Living',
    subcategories: [
      'Home Décor',
      'Lamps and Lighting',
      'Kitchen and Dining',
      'Home Furnishings',
      'Wooden Handicrafts',
      'Bamboo Handicrafts',
      'Metal Wares',
      'Paintings',
      'Idols and Figurines',
      'Carpets and Rugs',
      'Baskets and Utility Products',
      'Bedsheets',
      'Cushion Covers',
      'Mirrors',
      'Vases',
    ],
  },
  {
    id: 'WOMEN',
    label: 'Women',
    subcategories: [
      'Sarees',
      'Dress Materials',
      'Kurtis',
      'Kurta Sets',
      'Dupattas',
      'Shawls',
      'Jewellery',
      'Earrings',
      'Bangles',
      'Necklaces',
      'Handbags',
      'Potli Bags',
      'Ethnic Footwear',
    ],
  },
  {
    id: 'MEN',
    label: 'Men',
    subcategories: [
      'Kurtas',
      'Dhoti',
      'Lungi',
      'Handloom Shirts',
      'Jackets',
      'Shawls',
      'Wallets',
      'Belts',
      'Accessories',
      'Ethnic Footwear',
    ],
  },
  {
    id: 'KIDS',
    label: 'Kids',
    subcategories: [
      'Kids Ethnic Wear',
      'Traditional Dresses',
      'Handmade Toys',
      'Kids Accessories',
    ],
  },
  {
    id: 'FURNITURE',
    label: 'Furniture',
    subcategories: [
      'Wooden Chairs',
      'Dining Tables',
      'Cabinets',
      'Bedside Tables',
      'Sofa Sets',
      'Outdoor Furniture',
    ],
  },
  {
    id: 'SPECIAL COLLECTIONS',
    label: 'Special Collections',
    subcategories: [
      'GI Tagged Products',
      'ODOP Products',
      'Traditional Indian Art',
      'Regional Handicrafts',
    ],
  },
];

export const SUBCATEGORY_PRODUCT_TYPES = {
  Sarees: ['Handloom Cotton Saree', 'Handpainted Silk Saree', 'Block Print Saree', 'Zari Border Saree'],
  'Lamps and Lighting': ['Terracotta Table Lamp', 'Bamboo Pendant Light', 'Brass Oil Lamp', 'Handpainted Lantern'],
  'Baskets and Utility Products': ['Cane Woven Basket', 'Bamboo Laundry Hamper', 'Sabai Grass Organizer'],
  Earrings: ['Crochet Shell Earrings', 'Terracotta Jhumkas', 'Meenakari Studs'],
  Bangles: ['Bidri Silver-Inlay Bangles', 'Lac Painted Bangles', 'Brass Kada'],
  'Wooden Handicrafts': ['Wooden Jewellery Box', 'Carved Spice Box', 'Wall Plaque'],
  Paintings: ['Traditional Madhubani Painting', 'Pattachitra Scroll', 'Warli Folk Art'],
  'Idols and Figurines': ['Handmade Ganesha Figurine', 'Dhokra Brass Idol', 'Terracotta Deity'],
  'Wooden Chairs': ['Handcrafted Teak & Cane Chair', 'Carved Accent Chair', 'Folding Charpai Stool'],
  Kurtas: ['Handwoven Cotton Kurta', 'Chikankari Kurta', 'Khadi Short Kurta'],
  'Handloom Shirts': ['Ajrakh Printed Men\'s Shirt', 'Ikat Handloom Shirt', 'Kalamkari Casual Shirt'],
  Dhoti: ['Traditional Silk Dhoti', 'Handloom Cotton Veshti', 'Zari Border Dhoti'],
  Wallets: ['Handcrafted Leather Wallet', 'Block-Printed Fabric Wallet'],
  'Handmade Toys': ['Handmade Wooden Elephant Toy', 'Handmade Fabric Doll', 'Channapatna Lacquer Toy'],
  'Kids Ethnic Wear': ['Handwoven Cotton Kids Kurta', 'Kids Kurta Pyjama Set'],
  'Traditional Dresses': ['Traditional Kids Lehenga', 'Traditional Kids Ethnic Dress', 'Pattu Pavadai Set'],
  'GI Tagged Products': ['Blue Pottery Decorative Vase', 'Banarasi Handloom Silk Saree', 'Madhubani Silk Saree'],
  'Traditional Indian Art': ['Warli Tribal Art Painting', 'Pattachitra Traditional Artwork', 'Traditional Madhubani Painting'],
  'Regional Handicrafts': ['Kutch Embroidery Wall Hanging', 'Bastar Dhokra Craft'],
};

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const CRAFT_CLASSIFICATIONS = ['Handmade', 'Handloom'];

export const CRAFT_TECHNIQUES = [
  'Madhubani Handpainting',
  'Ajrakh Resist Block Printing',
  'Pit-Loom Handweaving',
  'Wheel-Thrown & Carved Terracotta',
  'Split-Bamboo Basketry',
  'Cane & Rattan Weaving',
  'Hand Crochet & Shell Work',
  'Bidriware Silver Inlay',
  'Sheesham Wood Carving & Brass Inlay',
  'Dhokra Lost-Wax Casting',
  'Natural Pigment Folk Art',
  'Traditional Joinery & Cane Weaving',
];

export function getSubcategoriesByCategory(categoryIdOrLabel) {
  const found = CRAFT_CATEGORIES.find(
    (cat) =>
      cat.id.toLowerCase() === String(categoryIdOrLabel).toLowerCase() ||
      cat.label.toLowerCase() === String(categoryIdOrLabel).toLowerCase()
  );
  return found ? found.subcategories : [];
}
