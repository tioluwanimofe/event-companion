/** The CyberDataCon name, drawn in type (no image to load or break).
 *  CYBER and CON in cyan, DATA in red, like the logo. */
export function Wordmark({ size = "md", tagline = false }: { size?: "md" | "xl"; tagline?: boolean }) {
  return (
    <span className={`wordmark wordmark--${size}`}>
      <span className="wordmark__name">CYBER<span className="wordmark__data">DATA</span>CON</span>
      {tagline && <span className="wordmark__tagline">The Awakening</span>}
    </span>
  );
}
