// Default sample family. Each person:
//   id      unique string
//   name    display name
//   gender  "m" | "f" | "x"
//   born    optional string (year or date)
//   died    optional string
//   photo   optional image URL / emoji
//   note    optional short note
//   parent  id of the blood-line parent this person descends from (null for roots)
//   spouse  id of the partner attached to this person (optional)
//
// Children are linked via `parent` to the blood-line parent only. A spouse is
// attached with `spouse`; their shared children still point to the blood parent.
window.DEFAULT_FAMILY = [
  { id: "g1",  name: "Dada Ji",      gender: "m", born: "1940", died: "2015", parent: null, spouse: "g2", note: "Family elder" },
  { id: "g2",  name: "Dadi Ji",      gender: "f", born: "1945", parent: null },

  { id: "f1",  name: "Abbu",         gender: "m", born: "1968", parent: "g1", spouse: "f2" },
  { id: "f2",  name: "Ammi",         gender: "f", born: "1972", parent: null },
  { id: "f3",  name: "Chacha",       gender: "m", born: "1971", parent: "g1", spouse: "f4" },
  { id: "f4",  name: "Chachi",       gender: "f", born: "1975", parent: null },
  { id: "f5",  name: "Phupho",       gender: "f", born: "1974", parent: "g1" },

  { id: "c1",  name: "Sulman",       gender: "m", born: "1996", parent: "f1", note: "That's me" },
  { id: "c2",  name: "Bhai",         gender: "m", born: "1999", parent: "f1" },
  { id: "c3",  name: "Behan",        gender: "f", born: "2002", parent: "f1" },
  { id: "c4",  name: "Cousin Ali",   gender: "m", born: "2001", parent: "f3" },
  { id: "c5",  name: "Cousin Sara",  gender: "f", born: "2004", parent: "f3" }
];
