"use client";

import { Mail } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ThemeLayoutProps } from '../../kit/types';
import { useMotion } from '../../kit/motion';
import { ReferenceAsset, ReferenceGarden, blushAssets } from './reference-assets';
import styles from './reference.module.css';

export function BlushNumericDate({ event }: Pick<ThemeLayoutProps, 'event'>) {
  const parts = new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: event.timezone }).formatToParts(new Date(event.eventDate));
  return <>{['day', 'month', 'year'].map(type => parts.find(part => part.type === type)?.value).join(' . ')}</>;
}

type OpeningProps = Pick<ThemeLayoutProps, 'model' | 'event' | 'recipient' | 'opening' | 'opened' | 'onOpen'>;

export function OpeningCopy({ props, hero = false }: { props: OpeningProps; hero?: boolean }) {
  const { model, event, recipient, opening, onOpen } = props;
  const bride = model.people.find(person => person.gender === 'wanita')!;
  const groom = model.people.find(person => person.gender === 'pria')!;
  const positions = hero ? blushAssets.positioning.heroLiveStackReferenceY : blushAssets.positioning.coverLiveStackReferenceY;
  const anchor = (y: number) => ({ top: `${y / 812 * 100}%` } as CSSProperties);
  const nameStyle = (name: string) => ({ '--name-scale': Math.max(.45, Math.min(1, 9 / Array.from(name.trim()).length)) } as CSSProperties);
  return <div className={`${styles.openingCopy} ${hero ? styles.heroCopy : styles.coverCopy}`} data-af-part={hero ? 'hero-copy' : 'cover-copy'}>
    <div className={styles.anchor} style={anchor(hero ? blushAssets.positioning.heroLiveStackReferenceY.scriptKicker : blushAssets.positioning.coverLiveStackReferenceY.kicker)} data-anchor="kicker"><p>{hero ? 'The Wedding of' : 'THE WEDDING OF'}</p></div>
    <div className={styles.anchor} style={anchor(positions.firstDisplayName)} data-anchor="first-name"><h1 style={nameStyle(bride.nickname)}>{bride.nickname}</h1></div>
    <div className={styles.anchor} style={anchor(positions.ampersand)} data-anchor="ampersand"><p className={styles.ampersand}>&amp;</p></div>
    <div className={styles.anchor} style={anchor(positions.secondDisplayName)} data-anchor="second-name"><p className={styles.displayName} style={nameStyle(groom.nickname)}>{groom.nickname}</p></div>
    <div className={styles.anchor} style={anchor(positions.date)} data-anchor="date"><p className={styles.numericDate}><BlushNumericDate event={event}/></p></div>
    {hero ? <div className={`${styles.anchor} ${styles.cue}`} style={anchor(blushAssets.positioning.heroLiveStackReferenceY.scrollCue)} data-anchor="scroll-cue"><a href="#af-quote" aria-label="Gulir ke undangan"><svg width="28" height="46" viewBox="0 0 28 46" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><rect x="2" y="1" width="24" height="43" rx="12"/><path d="M14 25v14m-5-5 5 5 5-5"/></svg></a></div>
      : <>
        <div className={`${styles.anchor} ${styles.recipient}`} style={anchor(blushAssets.positioning.coverLiveStackReferenceY.recipient)} data-anchor="recipient"><div><p>Kepada Yth.<br/>Bapak/Ibu/Saudara/i</p>{recipient !== 'Tamu Undangan' && <strong>{recipient}</strong>}</div></div>
        <div className={`${styles.anchor} ${styles.entry}`} style={anchor(blushAssets.positioning.coverLiveStackReferenceY.button)} data-anchor="entry"><button type="button" className={styles.button} onClick={onOpen} disabled={opening}><Mail size={16}/><span>BUKA UNDANGAN</span></button></div>
      </>}
  </div>;
}

export function ReferenceOpening(props: OpeningProps) {
  const { opened, opening, onOpen } = props;
  const { enabled } = useMotion();
  return <>
    <div className={`${styles.coverPanel} ${opening && enabled ? styles.coverRising : ''}`} aria-hidden={opened && !opening ? true : undefined}>
      <ReferenceGarden scene="S01"/><OpeningCopy props={props}/>
    </div>
    {opening && enabled && <div className={styles.revealStage} data-opening-timeline aria-hidden="true">
      <div className={styles.passage}><ReferenceGarden scene="S03"/></div>
      <ReferenceAsset id="curtain-left" className={styles.curtainLeft}/>
      <ReferenceAsset id="curtain-right" className={styles.curtainRight}/>
      <ReferenceAsset id="curtain-swag" className={styles.curtainSwag}/>
    </div>}
    {opening && <button type="button" className={styles.skip} onClick={onOpen}>Lewati animasi</button>}
  </>;
}
