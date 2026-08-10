type MarkPurpose = "control" | "run" | "evidence";

export function BrandSymbol({ purpose="control", label }: { purpose?:MarkPurpose; label?:string }) {
  return <span className={`purpose-mark purpose-${purpose}`} aria-label={label} role={label?"img":undefined}>
    <span className="purpose-glyph" aria-hidden="true"><i /><i /><i /></span>
    {label?<span>{label}</span>:null}
  </span>;
}

/**
 * The logo: the three purpose marks set as a triangle in a circle. Sourced from
 * the generated asset rather than redrawn here, so the site, the favicon, and
 * the social exports are all the same artwork.
 */
export function BrandLogo({ size=40 }: { size?:number }) {
  // The ink circle, not the paper one: the page background is paper, so the
  // light variant's container would vanish and leave three floating marks.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="brand-logo" src="/assets/logo-dark.svg" alt="" width={size} height={size} />;
}

export function BrandWordmark({ compact=false }: { compact?:boolean }) {
  return <span className={`brand-wordmark ${compact?"compact":""}`}><BrandLogo size={compact?30:40} /><span>superinfra</span></span>;
}
