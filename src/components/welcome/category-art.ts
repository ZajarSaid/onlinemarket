// Row-major order of the nine photos in category-examples.webp.
const subjects = [
  /\b(shirts?|tshirts?|tops?|blouses?|mashati|shati)\b/,
  /\b(bags?|handbags?|purses?|mikoba|mkoba)\b/,
  /\b(dress|dresses|gauni|magauni)\b/,
  /\b(jeans?|trousers?|denim|pants|suruali)\b/,
  /\b(shoes?|sneakers?|footwear|viatu|kiatu)\b/,
  /\b(jackets?|coats?|outerwear|koti|makoti)\b/,
  /\b(shorts|kaptula)\b/,
  /\b(skirts?|sketi)\b/,
  /\b(accessories|belts?|sunglasses|jewellery|jewelry|vifaa)\b/,
];

export function artworkPosition(name: string) {
  const label = name.toLowerCase();
  const index = subjects.findIndex(pattern => pattern.test(label));
  if (index < 0) return null;
  // Slight inset to keep adjacent tiles outside the frame.
  const positions = ["0.5%", "50%", "99.5%"];
  return positions[index % 3] + " " + positions[Math.floor(index / 3)];
}
