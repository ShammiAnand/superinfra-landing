import InfrastructureGraph from "./InfrastructureGraph";
import KeyboardShortcuts from "./KeyboardShortcuts";
import { BrandSymbol, BrandWordmark } from "./BrandMarks";

export default function Home() {
  return (
    <main>
      <KeyboardShortcuts />
      <nav className="nav shell" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="Superinfra home">
          <BrandWordmark />
        </a>
        <div className="nav-links">
          <a href="#system">System</a>
          <a href="#trust">Trust</a>
          <a href="#whitepaper">Whitepaper</a>
          <a href="#about">About</a>
        </div>
        <a className="button button-small" href="mailto:founders@superinfra.tech?subject=Superinfra%20private%20beta"><span className="cta-long">Join the private beta</span><span className="cta-short">Join beta</span> <kbd>E</kbd></a>
      </nav>

      <section className="hero shell" id="top">
        <div className="eyebrow"><span className="status-dot" /> Development underway · Private beta</div>
        <h1>Infrastructure,<br /><span>under control.</span></h1>
        <p className="hero-copy">
          The AI-native control plane for human-led, agent-operated infrastructure.
          One live model. Governed execution. Independently verified outcomes.
        </p>
        <div className="hero-actions">
          <a className="button" id="hero-whitepaper-download" href="/superinfra-whitepaper.pdf" download="Superinfra-Product-Whitepaper.pdf">Download the whitepaper <kbd>W</kbd></a>
          <a className="button button-secondary" href="mailto:founders@superinfra.tech?subject=Superinfra%20private%20beta">Email the founders <kbd>E</kbd></a>
          <a className="text-link" href="#interactive-graph">Explore the topology <kbd>G</kbd></a>
        </div>

        <InfrastructureGraph />
      </section>

      <section className="section shell" id="system">
        <div className="section-heading">
          <p className="kicker">THE CLOSED LOOP</p>
          <h2>From signal to<br />verified reality.</h2>
          <p>Not another agent that writes Terraform. A control plane that understands why, governs how, and proves what happened.</p>
        </div>
        <div className="loop-flow" aria-label="Superinfra closed loop">
          {[["01","Trigger"],["02","Plan"],["03","Govern"],["04","Execute"],["05","Verify"],["06","Reconcile"]].map(([number,title], index) => (
            <div key={number}><span>{number}</span><b>{title}</b>{index < 5 ? <i aria-hidden="true" /> : null}</div>
          ))}
        </div>
        <div className="purpose-lockups" aria-label="Superinfra product marks">
          <BrandSymbol purpose="control" label="Control plane" />
          <BrandSymbol purpose="run" label="Governed Run" />
          <BrandSymbol purpose="evidence" label="Verified evidence" />
        </div>
      </section>

      <section className="trust section" id="trust">
        <div className="shell">
          <div className="section-heading horizontal">
            <div><p className="kicker">PROGRESSIVE TRUST</p><h2>Autonomy<br />on your terms.</h2></div>
            <p>Start with visibility. Expand authority by environment, resource, and Run family. Policy stays outside the model at every level.</p>
          </div>
          <div className="trust-grid">
            <article><span className="mode-number">01</span><div className="mode-tag">READ</div><h3>Observe</h3><p>Build the graph, expose drift and risk, and generate plans without write access.</p><small>READ ONLY</small></article>
            <article><span className="mode-number">02</span><div className="mode-tag">ASK</div><h3>Approve</h3><p>Agents prepare the work. Your policies and people authorize material changes.</p><small>HUMAN GATE</small></article>
            <article><span className="mode-number">03</span><div className="mode-tag">ACT</div><h3>Autonomous</h3><p>Policy-bound agents execute and verify within the authority you explicitly grant.</p><small>GOVERNED AGENCY</small></article>
          </div>
        </div>
      </section>

      <section className="principles shell section">
        <div className="principle-main">
          <p className="kicker">BUILT FOR CONSEQUENCE</p>
          <blockquote>“Agents reason. Deterministic systems execute and verify.”</blockquote>
        </div>
        <div className="principle-list">
          <div><span>01</span><h3>IaC-first, not IaC-only</h3><p>Lasting change produces maintainable, customer-owned infrastructure as code.</p></div>
          <div><span>02</span><h3>Evidence over confidence</h3><p>A Run completes only when external state satisfies predeclared success criteria.</p></div>
          <div><span>03</span><h3>Least privilege by design</h3><p>Identity, scope, tools, budgets, and side effects remain bounded and attributable.</p></div>
        </div>
      </section>

      <section className="whitepaper-section shell" id="whitepaper">
        <div className="paper-preview" aria-hidden="true">
          <div className="paper-page paper-back" />
          <div className="paper-page paper-front">
            <BrandWordmark compact /><small>PRODUCT WHITEPAPER</small>
            <h3>Closed-loop<br />infrastructure<br />operations</h3>
            <p>A control plane for continuously understanding infrastructure, governing agentic work, and verifying real-world outcomes.</p>
            <div className="paper-loop"><i /><i /><i /><i /><i /><i /><b>Graph</b></div>
            <footer><span>Conceptual architecture</span><span>Version 1.0</span></footer>
          </div>
        </div>
        <div className="paper-copy">
          <p className="kicker">PRODUCT WHITEPAPER · VERSION 1.0</p>
          <h2>The operating model,<br />in full.</h2>
          <p>A research-style account of the intended Superinfra architecture: the governed Run, Infrastructure Graph, Trust Modes, safe agency, Verification, product boundaries, and the compounding system.</p>
          <p className="paper-status">Pre-launch conceptual architecture. This document does not represent that every capability is implemented today.</p>
          <a className="button" id="whitepaper-download" href="/superinfra-whitepaper.pdf" download="Superinfra-Product-Whitepaper.pdf">Download the whitepaper <kbd>W</kbd></a>
        </div>
      </section>

      <section className="cta shell" id="about">
        <div className="cta-grid" aria-hidden="true" />
        <p className="kicker">THE NEXT INFRASTRUCTURE TEAM</p>
        <h2>Human-led.<br /><span>Agent-operated.</span></h2>
        <p>Make infrastructure of any scale operable by the smallest capable team.</p>
        <a className="button light" href="mailto:founders@superinfra.tech?subject=Superinfra%20private%20beta">Email the founders <kbd>E</kbd></a>
      </section>

      <footer className="footer shell">
        <a className="brand" href="#top"><BrandWordmark /></a>
        <p>Serious infrastructure deserves a serious control plane.</p>
        <div>
          <a className="social" href="https://www.linkedin.com/company/superinfratech" target="_blank" rel="noopener noreferrer" aria-label="Superinfra on LinkedIn">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z"/></svg>
            LinkedIn
          </a>
          <a href="mailto:founders@superinfra.tech">founders@superinfra.tech</a>
          <span>© 2026 Superinfra</span>
        </div>
      </footer>
    </main>
  );
}
