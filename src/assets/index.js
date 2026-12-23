// Central list of the site's artwork.
// Drop an approved file into src/assets/brand or src/assets/images with the
// name below (any of .webp, .avif, .jpg, .png, .svg) and it is used
// automatically. A missing file gives null, and the page shows a placeholder.
const files = import.meta.glob('./{brand,images}/*.{webp,avif,jpg,jpeg,png,svg}', {
  eager: true,
  import: 'default',
})

function find(folder, name) {
  const key = Object.keys(files).find((path) => path.startsWith(`./${folder}/${name}.`))
  return key ? files[key] : null
}

export const assets = {
  logo: find('brand', 'logo'),
  heroDesktop: find('images', 'hero-desktop'),
  heroMobile: find('images', 'hero-mobile'),
  categoryPizza: find('images', 'category-pizza'),
  categoryWings: find('images', 'category-wings'),
  categoryHoagies: find('images', 'category-hoagies'),
  dailySpecials: find('images', 'daily-specials'),
  catering: find('images', 'catering'),
}

const dishPhotos = {
  'classic margherita': 'classic-margherita',
  'pepperoni feast': 'category-pizza',
  'smoky bbq chicken': 'smoky-bbq-chicken',
  'jalapeno fiery tikka': 'jalapeno-fiery-tikka',
  'truffle mushroom & olive': 'truffle-mushroom-olive',
  'four cheese bianca': 'four-cheese-bianca',
  'cheesy garlic breadsticks': 'cheesy-garlic-breadsticks',
  'stuffed crust dip duo': 'stuffed-crust-dip-duo',
}

export function localDishPhoto(name) {
  const key = name.trim().toLowerCase()
  return Object.hasOwn(dishPhotos, key) ? find('images', dishPhotos[key]) : null
}
