type MarkPurpose = "control" | "run" | "evidence";

export function BrandSymbol({ purpose="control", label }: { purpose?:MarkPurpose; label?:string }) {
  return <span className={`purpose-mark purpose-${purpose}`} aria-label={label} role={label?"img":undefined}>
    <span className="purpose-glyph" aria-hidden="true"><i /><i /><i /></span>
    {label?<span>{label}</span>:null}
  </span>;
}

export function BrandWordmark({ compact=false }: { compact?:boolean }) {
  return <span className={`brand-wordmark ${compact?"compact":""}`}><BrandSymbol /><span>superinfra</span></span>;
}
