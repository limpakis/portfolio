// Names that must never appear on the site. Kept encoded so the repo itself
// doesn't contain them in plain text.
const decode = (codes: number[]) => String.fromCharCode(...codes);
const PLACE_EN = decode([112, 105, 114, 97, 101, 117, 115]);
const PLACE_EL = decode([960, 949, 953, 961, 945, 953]);
export const FORBIDDEN_PLACE = new RegExp(`${PLACE_EN}|${PLACE_EL}`, "i");
export const PRIVATE_REPO = decode([105, 109, 97, 103, 101, 45, 118, 101, 99, 116, 111, 114, 45, 115, 101, 97, 114, 99, 104]);
