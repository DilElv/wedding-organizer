import type { CSSProperties } from "react";
import type { ThemeLayoutProps } from "../../kit/types";
import { useMotion } from "../../kit/motion";
import styles from "./theme.module.css";

const ART = "/auto-flex/royal-malay-heritage/";

// Coordinates refer to the same garden throughout, in widths/heights of the
// unzoomed portrait view. Only the lens moves, never the staircase or house.
export const shots = {
  gate:       ["Gerbang",          .56, .455, 1.12],
  welcome:    ["Sambutan",       -.144, .517, 2.76],
  house:      ["Rumah Melayu",    .674, .506, 1.31],
  invitation: ["Undangan",        .633, .546, 1.17],
  groom:      ["Mempelai pria",   .433, .688, 2.10],
  bride:      ["Mempelai wanita", .857, .688, 2.10],
  date:       ["Tanggal",         .934, .555, 2.07],
  schedule:   ["Acara",          -.446, .571, 1.55],
  contact:    ["Kontak",         -.717, .688, 2.65],
  location:   ["Lokasi",         -.622, .664, 2.40],
  rsvp:       ["RSVP & ucapan",   .831, .517, 1.86],
  gallery:    ["Galeri",          .541, .498, 1.31],
  gift:       ["Hadiah",         -.668, .668, 2.16],
  closing:    ["Salam penutup",   .271, .262, 1.58],
  final:      ["Kedua mempelai",  .395, .491, 1],
  end:        ["Gerbang penutup", .56, .455, 1.12],
} as const;
export type Scene = keyof typeof shots;
export const sceneOrder = Object.keys(shots) as Scene[];

/** Camera transformations operate in viewport space, not the individual
 * image's bounding box. The horizon and architecture share one focal plane. */
export function World({ model, focus, scene }: Pick<ThemeLayoutProps, "model"> & { focus: string | null; scene: Scene }) {
  const { parallax, intensity } = useMotion();
  const [, x, y, zoom] = shots[scene];
  const plane = (depth: number): CSSProperties => {
    const shift = parallax ? (depth - .55) * intensity : 0;
    const z = zoom + (zoom - 1) * shift * .22;
    return { transform: `translate3d(${(.5 - x) * z * 100}%,${(.5 - y) * z * 100}%,0) scale(${z})` };
  };
  const [groom, bride] = model.people;
  const pair = model.cover && (scene === "final" || (!groom.photo && !bride.photo && scene === "invitation"));
  return <div className={styles.world} data-af-part="garden" aria-hidden="true">
    <div className={styles.layer} style={plane(.15)}><img className={styles.sky} alt="" src={`${ART}sky.webp`}/></div>
    <div className={styles.layer} style={plane(.25)}>
      <img className={styles.palms} alt="" src={`${ART}coconut-palms.png`}/>
      <img className={styles.grove} alt="" src={`${ART}coconut-palms.png`}/>
    </div>
    <div className={styles.layer} style={plane(.4)}>
      <img className={styles.tree} alt="" src={`${ART}shade-tree.png`}/>
      <img className={styles.thicket} alt="" src={`${ART}shade-tree.png`}/>
    </div>
    <div className={styles.layer} style={plane(.55)}>
      <div className={styles.grass}/>
      <img className={styles.house} alt="" src={`${ART}malay-house.png`} fetchPriority="high"/>
      <img className={styles.stairs} alt="" src={`${ART}wooden-staircase.png`}/>
      <img className={styles.hedge} alt="" src={`${ART}rose-bed.png`}/>
    </div>
    <div className={styles.layer} style={plane(.8)}>
      <img className={styles.drape} alt="" src={`${ART}welcome-drape.png`}/>
      <img className={styles.bush} alt="" src={`${ART}rose-bed.png`}/>
    </div>
    <div className={styles.layer} style={plane(.85)}>
      <img className={styles.table} alt="" src={`${ART}banquet-table.png`}/>
      <img className={styles.tableRose} alt="" src={`${ART}rose-bed.png`}/>
    </div>
    <div className={styles.layer} style={plane(.89)}>
      <div className={styles.couple} data-pair={!!pair}>
        {model.people.map((person, i) => <figure key={person.gender} data-portrait={person.gender}>
          {model.withPhotos && person.photo ? <Portrait src={person.photo}/> : <span>{model.initials[i]}</span>}
        </figure>)}
        {model.cover && <figure data-portrait="couple"><Portrait src={model.cover} focus={focus}/></figure>}
      </div>
    </div>
    <div className={styles.layer} style={plane(1)}>
      <img className={styles.roses} src={`${ART}rose-bed.png`} alt=""/>
      <img className={styles.leftRose} src={`${ART}rose-bed.png`} alt=""/>
    </div>
  </div>;
}

// Uploaded cutouts and ordinary photos are both converted to WebP by saveMedia.
// Sample the edges locally; opaque or cross-origin media gets a soft portrait crop.
function Portrait({ src, focus }: { src: string; focus?: string | null }) {
  return <img key={src} src={src} alt="" style={{ objectPosition: focus || "50% 35%" }} onLoad={({ currentTarget: image }) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 12;
    const context = canvas.getContext("2d");
    if (!context) return;
    try {
      context.drawImage(image, 0, 0, 12, 12);
      const pixels = context.getImageData(0, 0, 12, 12).data;
      if ([0, 11, 132, 143].filter(i => pixels[4 * i + 3] < 80).length >= 2) image.dataset.cutout = "true";
    } catch { /* Browser cannot sample remote media. */ }
  }}/>;
}

export function Gates() {
  return <div className={styles.gates} aria-hidden="true">
    {(["left", "right"] as const).map(side => <div className={styles.leaf} key={side} data-leaf={side}>
      <div className={styles.timber} style={{ backgroundImage: `url(${ART}gate-${side}.png)` }}/>
      <img className={styles.iron} src={`${ART}gate-${side}.png`} alt="" fetchPriority="high"/>
      <div className={styles.post}/>
      <img className={styles.vine} alt="" src={`${ART}rose-bed.png`}/>
    </div>)}
  </div>;
}
