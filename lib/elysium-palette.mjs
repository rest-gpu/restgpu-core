/** REST/Elysium palette. Legacy class names remain for captured layout compatibility. */
export const elysiumColors = {
  121513: "111c27",
  c8f25a: "a9d8ff",
  "4f7a00": "246493",
  "2f7d16": "246493",
  ecf8dc: "e7f4ff",
  eef9d2: "e7f4ff",
  "4f8a00": "2875a8",
  "74b20a": "3595c9",
  "9bd41f": "73c7ef",
  "3f6d00": "245f8a",
  "5a8f00": "3283b5",
  "86cc23": "6fcde8",
  "5ea814": "2b84b7",
  "6fb51c": "57b3df",
  d6f6a0: "d7eeff",
  cfe646: "a9d8ff",
  "76c629": "6fcde8",
  b2e65a: "c6eaff",
  "5aad2a": "4da9d4",
  "88d034": "80ceee",
  b8ee62: "a9d8ff",
  e2f9a8: "def3ff",
  "9fe070": "b9e2fa",
  dcf68f: "d7eeff",
  "8fd94a": "7dc6ed",
  "7d9645": "528eaf",
  e2ff9a: "dbf3ff",
  f1fbc4: "eef8ff",
  f0f2ed: "edf3f8",
  f6f7f4: "f5f8fb",
  edefea: "eaf0f5",
  dcdfd8: "d8e2eb",
  c3c8c0: "bfccd7",
  "9ba39d": "96a7b5",
  "737b75": "708292",
  "5c645e": "586b7d",
  "3f4741": "3c5060",
  "2a302b": "293e4d",
  "1b1f1c": "1a2b38",
  "0c0e0d": "0b1720",
  "080a09": "08131c",
  "07110b": "091725",
};

export function applyElysiumPalette(source) {
  return source
    .replace(/#([0-9a-f]{6})([0-9a-f]{2})?\b/gi, (hex, color, alpha = "") =>
      elysiumColors[color.toLowerCase()]
        ? "#" + elysiumColors[color.toLowerCase()] + alpha
        : hex,
    )
    .replace(
      /lab\(90\.37\d*% -29\.6709 65\.9261?(?:\/([.\d]+))?\)/g,
      (_, alpha) =>
        alpha ? "rgb(169 216 255 / " + alpha + ")" : "rgb(169 216 255)",
    );
}
