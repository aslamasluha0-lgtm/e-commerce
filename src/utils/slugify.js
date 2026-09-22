// Turn a product name into a URL-friendly slug, e.g. "MacBook Air" -> "macbook-air".
const slugify = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export default slugify