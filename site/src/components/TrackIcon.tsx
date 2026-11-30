import type { Track } from "../content";

/** The track's icon from the original cyberdatacon.com. Decorative: the track
 *  name next to it is the label, so the image itself has empty alt text. */
export function TrackIcon({ track }: { track: Track }) {
  return <img className="track-icon" src={track.badge} alt="" width={72} height={72} loading="lazy" />;
}
