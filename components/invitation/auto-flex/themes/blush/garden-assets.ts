/** Shared by the public garden, theme thumbnail and editable Canvas library. */
export const BLUSH_GARDEN_VERSION = "garden-4";

export const BLUSH_GARDEN_MOTION_ASSETS = new Set<string>([
  "climbing-roses", "hanging-branches", "bouquet-mauve", "bouquet-ivory",
  "silk-ribbon", "pressed-flowers", "garden-border",
]);

export const BLUSH_GARDEN_ASSETS = [
  { key: "floral-arch", label: "Gerbang mawar", width: 600, height: 800, category: "bingkai" },
  { key: "garden-gazebo", label: "Gazebo taman", width: 800, height: 600, category: "latar" },
  { key: "climbing-roses", label: "Mawar merambat", width: 300, height: 900, category: "bunga" },
  { key: "hanging-branches", label: "Ranting menggantung", width: 1000, height: 400, category: "rangkaian" },
  { key: "bouquet-mauve", label: "Bouquet mauve", width: 600, height: 600, category: "rangkaian" },
  { key: "bouquet-ivory", label: "Bouquet ivory", width: 720, height: 600, category: "rangkaian" },
  { key: "silk-ribbon", label: "Pita sutra", width: 900, height: 300, category: "hiasan" },
  { key: "wax-seal", label: "Wax seal rose", width: 420, height: 420, category: "hiasan" },
  { key: "pressed-flowers", label: "Pressed flowers", width: 500, height: 700, category: "bunga" },
  { key: "pond-garden", label: "Kolam taman", width: 960, height: 600, category: "latar" },
  { key: "garden-border", label: "Hamparan bunga", width: 960, height: 360, category: "rangkaian" },
  { key: "window-relief", label: "Relief jendela", width: 640, height: 800, category: "bingkai" },
  { key: "entrance-card", label: "Kartu undangan ivory", width: 640, height: 800, category: "pernikahan" },
] as const;
