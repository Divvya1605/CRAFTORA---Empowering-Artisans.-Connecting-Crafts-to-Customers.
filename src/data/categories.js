export const categories = [
  { id: 'pottery', name: 'Pottery', regions: 'Jaipur & Kutch', image: '/images/category-pottery.jpg', alt: 'Indian pottery and clay vessels' },
  { id: 'handloom', name: 'Handloom', regions: 'Varanasi & Chanderi', image: '/images/category-handloom.jpg', alt: 'Handloom silk and cotton textiles' },
  { id: 'woodcraft', name: 'Woodcraft', regions: 'Channapatna & Saharanpur', image: '/images/category-woodcraft.jpg', alt: 'Hand-carved Indian woodcraft' },
  { id: 'jewelry', name: 'Jewelry', regions: 'Jaipur & Cuttack', image: '/images/category-jewelry.jpg', alt: 'Handcrafted Indian Kundan and silver jewelry' },
  { id: 'paintings', name: 'Paintings', regions: 'Mithila & Patangarh', image: '/images/category-paintings.jpg', alt: 'Madhubani and Gond folk paintings' },
  { id: 'home-decor', name: 'Home Decor', regions: 'Bastar & Assam', image: '/images/category-home-decor.jpg', alt: 'Handmade Indian home decor and Dhokra brass' },
]

export const getCategory = (id) => categories.find((c) => c.id === id)
