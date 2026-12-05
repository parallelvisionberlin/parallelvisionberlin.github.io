// Native-size delivery derivatives. The approved source PNGs are preserved separately.
const references = new Map([
  ['sleek-straight', 'Sleek Straight', 'hairstyle', './visuals/beauty/references/hair/01-sleek-straight.webp'],
  ['brushed-back', 'Brushed Back', 'hairstyle', './visuals/beauty/references/hair/02-brushed-back.webp'],
  ['wet-look', 'Wet Look', 'hairstyle', './visuals/beauty/references/hair/03-wet-look.webp'],
  ['finger-waves', 'Finger Waves', 'hairstyle', './visuals/beauty/references/hair/04-finger-waves.webp'],
  ['high-ponytail', 'High Ponytail', 'hairstyle', './visuals/beauty/references/hair/05-high-ponytail.webp'],
  ['sleek-bun', 'Sleek Bun', 'hairstyle', './visuals/beauty/references/hair/06-sleek-bun.webp'],
  ['soft-waves', 'Soft Waves', 'hairstyle', './visuals/beauty/references/hair/07-soft-waves.webp'],
  ['tousled', 'Tousled', 'hairstyle', './visuals/beauty/references/hair/08-tousled.webp'],
  ['90s-blowout', '90s Blowout', 'hairstyle', './visuals/beauty/references/hair/09-90s-blowout.webp'],
  ['defined-curls', 'Defined Curls', 'hairstyle', './visuals/beauty/references/hair/10-defined-curls.webp'],
  ['natural-afro', 'Natural Afro', 'hairstyle', './visuals/beauty/references/hair/11-natural-afro.webp'],
  ['windblown', 'Windblown', 'hairstyle', './visuals/beauty/references/hair/12-windblown.webp'],
  ['blunt-bob', 'Blunt Bob', 'hairstyle', './visuals/beauty/references/hair/13-blunt-bob.webp'],
  ['french-bob', 'French Bob', 'hairstyle', './visuals/beauty/references/hair/14-french-bob.webp'],
  ['pixie-cut', 'Pixie Cut', 'hairstyle', './visuals/beauty/references/hair/15-pixie-cut.webp'],
  ['wolf-cut', 'Wolf Cut', 'hairstyle', './visuals/beauty/references/hair/16-wolf-cut.webp'],
  ['curtain-bangs', 'Curtain Bangs', 'hairstyle', './visuals/beauty/references/hair/17-curtain-bangs.webp'],
  ['buzz-cut', 'Buzz Cut', 'hairstyle', './visuals/beauty/references/hair/18-buzz-cut.webp'],
  ['hollywood-waves', 'Hollywood Waves', 'hairstyle', './visuals/beauty/references/hair/19-hollywood-waves.webp'],
  ['undone-updo', 'Undone Updo', 'hairstyle', './visuals/beauty/references/hair/20-undone-updo.webp'],
  ['cornrows', 'Cornrows', 'hairstyle', './visuals/beauty/references/hair/21-cornrows.webp'],
  ['long-braids', 'Long Braids', 'hairstyle', './visuals/beauty/references/hair/22-long-braids.webp'],
  ['architectural-updo', 'Architectural Updo', 'hairstyle', './visuals/beauty/references/hair/23-architectural-updo.webp'],
  ['60s-bouffant', '60s Bouffant', 'hairstyle', './visuals/beauty/references/hair/24-60s-bouffant.webp'],
  ['platinum-blonde', 'Platinum Blonde', 'color', './visuals/beauty/references/hair/25-platinum-blonde.webp'],
  ['rich-copper', 'Rich Copper', 'color', './visuals/beauty/references/hair/26-rich-copper.webp'],
  ['jet-black', 'Jet Black', 'color', './visuals/beauty/references/hair/27-jet-black.webp'],
  ['honey-blonde', 'Honey Blonde', 'color', './visuals/beauty/references/hair/28-honey-blonde.webp'],
  ['silver', 'Silver', 'color', './visuals/beauty/references/hair/29-silver.webp'],
  ['dusty-pink', 'Dusty Pink', 'color', './visuals/beauty/references/hair/30-dusty-pink.webp']
].map(([id, label, type, image]) => [id, {id, label, type, image}]));

export function hairGenerationReference(id, type) {
  if (id === 'keep') return null;
  const reference = references.get(id);
  if (!reference || reference.type !== type) throw Error('The selected hair reference is unavailable.');
  return reference;
}
