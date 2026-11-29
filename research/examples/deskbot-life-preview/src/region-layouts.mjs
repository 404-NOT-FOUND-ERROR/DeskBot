// Footprints in map units, shared by content validation and camera framing.
export const regionLayouts = {
  town: { width: 73, depth: 39 },
  woodland: { width: 38, depth: 32 },
  harbor: { width: 34, depth: 24 },
  snowfield: { width: 40, depth: 31 }
};

export const landmarkKinds = [
  "waypost", "leaf-stone", "light-rack", "garden", "square", "market", "homes",
  "desk-home", "workshop", "road-stop", "wind-shelter", "return-deck",
  "ferry-dock", "tide-shop", "bubble-garden", "snow-stop", "star-post", "ice-house"
];

export const placeEmblems = ["wetland", "kitchen", "woodland", "town", "harbor", "snowfield"];

export const vehicleKinds = {
  "post-cart": { name: "林叶邮车", surfaces: ["cobble", "boardwalk"] },
  "shell-skiff": { name: "贝壳浮舟", surfaces: ["water"] }
};
