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
