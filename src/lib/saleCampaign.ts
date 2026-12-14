export function isDecemberSale(name: string) {
  return /(?:^|\W)12[./-]12(?:\W|$)/.test(name);
}
