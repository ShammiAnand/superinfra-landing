from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.platypus import (
    BaseDocTemplate, Frame, PageBreak, PageTemplate, Paragraph, Spacer,
    Table, TableStyle, KeepTogether, Flowable
)

OUTPUT = Path(__file__).resolve().parents[1] / "public" / "superinfra-whitepaper.pdf"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

PURPLE = colors.HexColor("#6650E8")
PURPLE_DARK = colors.HexColor("#4634B9")
INK = colors.HexColor("#17131F")
MUTED = colors.HexColor("#676170")
LINE = colors.HexColor("#DDD8E7")
LAVENDER = colors.HexColor("#EEEAFD")
LIME = colors.HexColor("#DFFF67")
PAPER = colors.HexColor("#FBFAFF")
GREEN = colors.HexColor("#466F59")

font_regular = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
font_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
if Path(font_regular).exists():
    pdfmetrics.registerFont(TTFont("SuperSans", font_regular))
    pdfmetrics.registerFont(TTFont("SuperSans-Bold", font_bold))
    REGULAR, BOLD = "SuperSans", "SuperSans-Bold"
else:
    REGULAR, BOLD = "Helvetica", "Helvetica-Bold"

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="PaperTitle", fontName=BOLD, fontSize=31, leading=33, textColor=INK, spaceAfter=8))
styles.add(ParagraphStyle(name="PaperSubtitle", fontName=REGULAR, fontSize=14, leading=20, textColor=PURPLE_DARK, spaceAfter=22))
styles.add(ParagraphStyle(name="H1x", fontName=BOLD, fontSize=19, leading=23, textColor=INK, spaceBefore=18, spaceAfter=10, keepWithNext=1))
styles.add(ParagraphStyle(name="H2x", fontName=BOLD, fontSize=12, leading=15, textColor=PURPLE_DARK, spaceBefore=12, spaceAfter=6, keepWithNext=1))
styles.add(ParagraphStyle(name="Bodyx", fontName=REGULAR, fontSize=9.3, leading=14.2, textColor=INK, spaceAfter=8))
styles.add(ParagraphStyle(name="Smallx", fontName=REGULAR, fontSize=7.5, leading=11, textColor=MUTED, spaceAfter=5))
styles.add(ParagraphStyle(name="Labelx", fontName=BOLD, fontSize=7, leading=9, textColor=PURPLE_DARK, tracking=1.2, spaceAfter=6))
styles.add(ParagraphStyle(name="Calloutx", fontName=REGULAR, fontSize=12, leading=18, textColor=INK, leftIndent=10, rightIndent=10, alignment=TA_LEFT))
styles.add(ParagraphStyle(name="Centerx", fontName=REGULAR, fontSize=8, leading=11, textColor=MUTED, alignment=TA_CENTER))


class ControlLoop(Flowable):
    def __init__(self, width=160*mm, height=45*mm):
        super().__init__(); self.width = width; self.height = height
    def draw(self):
        c = self.canv
        labels = ["Trigger", "Plan", "Policy", "Execute", "Verify", "Evidence", "Graph"]
        gap = self.width / (len(labels) - 1)
        y = self.height / 2
        c.setStrokeColor(LINE); c.setLineWidth(1.2); c.line(8*mm, y, self.width-8*mm, y)
        for i, label in enumerate(labels):
            x = i * gap
            r = 7*mm if label == "Graph" else 5.4*mm
            c.setFillColor(PURPLE if label == "Graph" else colors.white)
            c.setStrokeColor(PURPLE); c.circle(x, y, r, fill=1, stroke=1)
            c.setFillColor(colors.white if label == "Graph" else INK)
            c.setFont(BOLD, 5.5 if label != "Evidence" else 5)
            c.drawCentredString(x, y-1.8, label)
        c.setFillColor(MUTED); c.setFont(REGULAR, 6.5)
        c.drawString(0, 5, "Intent enters")
        c.drawRightString(self.width, 5, "Verified reality returns")


def draw_brand_mark(c, x, y, size=9*mm, fill=PURPLE, shape="rounded"):
    c.saveState()
    c.setFillColor(fill)
    if shape == "round":
        c.circle(x + size/2, y + size/2, size/2, fill=1, stroke=0)
    else:
        c.roundRect(x, y, size, size, size*.25, fill=1, stroke=0)
    c.setFillColor(colors.white)
    bar_w = size*.12
    for offset, height in ((.25,.28),(.45,.58),(.65,.42)):
        c.roundRect(x+size*offset, y+size*.22, bar_w, size*height, bar_w/2, fill=1, stroke=0)
    c.restoreState()


class BrandFamily(Flowable):
    def __init__(self, width=164*mm, height=24*mm):
        super().__init__(); self.width=width; self.height=height
    def draw(self):
        c=self.canv
        items=[("CONTROL PLANE",PURPLE,"rounded"),("GOVERNED RUN",INK,"round"),("VERIFIED EVIDENCE",GREEN,"rounded")]
        step=self.width/3
        for i,(label,color,shape) in enumerate(items):
            x=i*step
            draw_brand_mark(c,x,5*mm,9*mm,color,shape)
            c.setFillColor(MUTED);c.setFont(BOLD,6.5);c.drawString(x+13*mm,8.3*mm,label)


def p(text, style="Bodyx"):
    return Paragraph(text, styles[style])


def bullet(text):
    return Paragraph("<font color='#6650E8'>•</font> " + text, styles["Bodyx"])


def section(title, number=None):
    label = f"{number}  " if number else ""
    return Paragraph(label + title, styles["H1x"])


def header_footer(canvas, doc):
    canvas.saveState()
    w, h = A4
    canvas.setStrokeColor(LINE); canvas.setLineWidth(.5)
    canvas.line(22*mm, h-16*mm, w-22*mm, h-16*mm)
    draw_brand_mark(canvas,22*mm,h-14.2*mm,6*mm)
    canvas.setFont(BOLD, 7); canvas.setFillColor(PURPLE_DARK)
    canvas.drawString(30*mm, h-12*mm, "SUPERINFRA")
    canvas.setFont(REGULAR, 7); canvas.setFillColor(MUTED)
    canvas.drawRightString(w-22*mm, h-12*mm, "PRODUCT WHITEPAPER  |  VERSION 1.0")
    canvas.line(22*mm, 15*mm, w-22*mm, 15*mm)
    canvas.drawString(22*mm, 10.5*mm, "Conceptual architecture  |  founders@superinfra.tech")
    canvas.drawRightString(w-22*mm, 10.5*mm, str(doc.page))
    canvas.restoreState()


class PaperDoc(BaseDocTemplate):
    def __init__(self, filename):
        super().__init__(filename, pagesize=A4, leftMargin=22*mm, rightMargin=22*mm, topMargin=22*mm, bottomMargin=21*mm,
                         title="Superinfra: Closed-loop infrastructure operations", author="Superinfra")
        frame = Frame(self.leftMargin, self.bottomMargin, self.width, self.height, id="main")
        self.addPageTemplates(PageTemplate(id="paper", frames=[frame], onPage=header_footer))


story = []
story += [Spacer(1, 8*mm), BrandFamily(height=18*mm), Spacer(1, 5*mm), p("SUPERINFRA  /  PRODUCT WHITEPAPER", "Labelx"),
          p("Closed-loop infrastructure<br/>operations", "PaperTitle"),
          p("A control plane for continuously understanding infrastructure, governing agentic work, and verifying real-world outcomes.", "PaperSubtitle")]

meta = Table([[p("STATUS", "Labelx"), p("VERSION", "Labelx"), p("DATE", "Labelx")],
              [p("Conceptual architecture", "Bodyx"), p("1.0", "Bodyx"), p("3 August 2026", "Bodyx")]],
             colWidths=[55*mm, 35*mm, 55*mm])
meta.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),LAVENDER),("BOX",(0,0),(-1,-1),.7,LINE),("INNERGRID",(0,0),(-1,-1),.5,LINE),
                               ("LEFTPADDING",(0,0),(-1,-1),9),("RIGHTPADDING",(0,0),(-1,-1),9),("TOPPADDING",(0,0),(-1,-1),8),("BOTTOMPADDING",(0,0),(-1,-1),8)]))
story += [meta, Spacer(1, 13*mm), p("ABSTRACT", "Labelx"),
          p("Superinfra is an AI-native control plane through which human-led, agent-operated teams understand and run infrastructure across their existing clouds, repositories, infrastructure-as-code systems, observability products, incident tools, knowledge sources, and collaboration software."),
          p("Its central abstraction is a governed Run. Any operational Trigger becomes a Run with an explicit Intent, a reviewable Plan, a policy decision, bounded execution, independent Verification, and durable Evidence. Each verified outcome is reconciled into a live Infrastructure Graph. The result is a closed loop between what an Organization knows, what it wants, what changed, and what is actually true."),
          Spacer(1, 8*mm), ControlLoop(), Spacer(1, 6*mm),
          p("This whitepaper describes the intended product model. It is not a representation that every capability is implemented today.", "Smallx"), PageBreak()]

story += [section("The infrastructure operating gap", "1"),
          p("Cloud infrastructure became programmable without becoming coherent. An ordinary change may require a developer request, repository inspection, Terraform planning, cloud access, policy review, cost estimation, deployment, monitoring, documentation, and an audit record. Each system sees a fragment. The operator supplies the missing context manually."),
          p("AI accelerates the production of code and operational suggestions, but it does not remove the need for control. Google's 2025 DORA research found high AI adoption alongside lower trust and a continuing negative relationship between AI adoption and delivery stability. The relevant conclusion for infrastructure is that AI amplifies the surrounding system. Testing, internal context, version control, feedback loops, and a high-quality platform determine whether speed becomes value or instability."),
          p("The missing product is not another isolated generator. It is a control plane that maintains context continuously, constrains what agents may do, makes work reviewable, verifies the external outcome, and learns from an evidence-rich operating history."),
          Spacer(1, 4*mm),
          Table([[p("THE PROBLEM", "Labelx"), p("THE CONTROL-PLANE RESPONSE", "Labelx")],
                 [p("Context is distributed across code, cloud state, telemetry, tickets, documentation, and people."), p("Continuous Knowledge Onboarding maintains one evidence-backed Infrastructure Graph.")],
                 [p("Agents can produce change faster than organizations can govern or verify it."), p("Every Trigger becomes a policy-governed Run with bounded execution and independent Verification.")],
                 [p("Command success is commonly treated as outcome success."), p("Success criteria are established before execution and checked against the real system.")]], colWidths=[82*mm,82*mm], style=[("BACKGROUND",(0,0),(-1,0),LAVENDER),("GRID",(0,0),(-1,-1),.5,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),8),("RIGHTPADDING",(0,0),(-1,-1),8),("TOPPADDING",(0,0),(-1,-1),8),("BOTTOMPADDING",(0,0),(-1,-1),8)]),
          section("The operating model", "2"), ControlLoop(),
          p("Trigger", "H2x"), p("A Trigger is anything that begins operational work: a human instruction, new repository, pull request, developer ticket, scheduled obligation, incident, alert, drift finding, cost anomaly, policy violation, or event from a Connected System."),
          p("Run and Intent", "H2x"), p("The Run is the governed unit of work. It establishes an Intent, the desired outcome inferred by Superinfra or confirmed by a person, and binds together every consequential decision and action until the work is verified or safely terminated.")]

story += [p("Plan", "H2x"), p("A Plan is a reviewable proposal containing current context, desired transition, dependencies, expected cost, risk and blast radius, proposed infrastructure-as-code or system changes, tests, recovery approach, and explicit success criteria."),
          p("Policy decision", "H2x"), p("Approval Policies evaluate the Run. Environment, resource scope, risk class, actor, action type, cost, timing, and separation-of-duties requirements determine whether the Run is blocked, routed for approval, or permitted to execute autonomously."),
          p("Execution", "H2x"), p("Infrastructure Agents reason about bounded parts of the Run and invoke approved tools within scoped credentials. Deterministic systems execute material actions. Superinfra captures each consequential Tool Call, the authority under which it ran, the input scope, and the outcome."),
          p("Independent Verification", "H2x"), p("Execution success and outcome success are different. Verification evaluates the real system against success criteria established before execution. The verifier does not accept the executing agent's assertion as proof."),
          p("Evidence and reconciliation", "H2x"), p("Evidence preserves what the Run understood, proposed, authorized, changed, and verified. A Verified Run reconciles the new state into the Infrastructure Graph. Divergence remains visible as a Finding rather than being hidden behind a completed status."),
          section("The knowledge model", "3"),
          p("Continuous Knowledge Onboarding", "H2x"), p("Superinfra treats onboarding as a permanent operating function. Connectors synchronize changes continuously. Structured facts and unstructured knowledge are related into a usable model. Provenance and freshness remain attached to important claims. Contradictions and missing ownership become explicit work."),
          p("The Infrastructure Graph spans four kinds of state:", "H2x")]

state_table = Table([
    [p("STATE", "Labelx"), p("EXAMPLES", "Labelx"), p("WHAT THE GRAPH PRESERVES", "Labelx")],
    [p("Declared"), p("Terraform, OpenTofu, Helm, repository configuration"), p("What code says should exist, including version and source")],
    [p("Observed"), p("AWS, Azure, GCP, Kubernetes, runtime APIs"), p("What providers report exists now, with freshness")],
    [p("Operational"), p("Health, incidents, alerts, deployment history"), p("How infrastructure is behaving and changing")],
    [p("Organizational"), p("Owners, policies, tickets, documentation, approvals"), p("Why it exists, who is accountable, and which rules apply")],
], colWidths=[30*mm,61*mm,73*mm])
state_table.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),LAVENDER),("GRID",(0,0),(-1,-1),.5,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),7),("RIGHTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),7),("BOTTOMPADDING",(0,0),(-1,-1),7)]))
story += [state_table, Spacer(1, 8*mm)]
story += [p("Findings become work, not wallpaper", "H2x"),
          p("When declared and observed state disagree, an owner is missing, or an operational signal needs attention, the graph preserves the mismatch as a Finding. A person can inspect it or start a governed Run from that exact context. Superinfra does not quietly edit the diagram until reality looks tidy."),
          BrandFamily(), Spacer(1, 5*mm)]

story += [section("Safe agency", "4"),
          p("Agents reason; deterministic systems execute and verify", "H2x"),
          p("An AI model is useful where infrastructure work is ambiguous: interpreting a developer request, connecting symptoms to recent changes, selecting relevant knowledge, proposing alternatives, or responding to a bounded exception. Deterministic systems are preferable where repeatability matters: policy evaluation, credential scope, schema validation, infrastructure-as-code planning, test execution, state comparison, evidence capture, and billing."),
          p("Superinfra combines these strengths rather than pretending that an AI system is deterministic. The agent loop is observable and evaluated. Tool access is allow-listed and scoped. Secrets are handled outside normal model context wherever possible. Material side effects require a policy decision. Verification checks the external result."),
          p("Three Trust Modes", "H2x")]

trust = Table([
    [p("OBSERVE", "Labelx"), p("APPROVE", "Labelx"), p("AUTONOMOUS", "Labelx")],
    [p("Understand without changing"), p("Prepare, then ask"), p("Act inside policy")],
    [p("Superinfra discovers, explains, and recommends. Connectors used for action remain disabled."), p("Superinfra constructs the complete Plan and routes it to authorized people before execution."), p("Superinfra executes without case-by-case approval, but only inside explicit scope and risk boundaries.")]
], colWidths=[54.5*mm]*3)
trust.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),colors.white),("BACKGROUND",(2,0),(2,-1),LIME),("GRID",(0,0),(-1,-1),.6,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),9),("RIGHTPADDING",(0,0),(-1,-1),9),("TOPPADDING",(0,0),(-1,-1),9),("BOTTOMPADDING",(0,0),(-1,-1),9)]))
story += [trust, Spacer(1, 5*mm), p("Trust Mode is not global. A customer can make routine development provisioning Autonomous, production resizing Approve, and identity-policy changes Observe. Both solo founders and regulated enterprises use the same control model."),
          p("Data and tenancy", "H2x"), p("The product necessarily processes authorized customer data to provide context and operate infrastructure. Its obligation is minimization and control, not an inaccurate claim that data is never read. The intended model is least-privilege Connectors, tenant isolation, encryption, customer content excluded from shared-model training, human access disabled by default, configurable retention, secret redaction, regional processing, private inference options, and complete attribution of agent access to a Run and policy decision."),
          p("Security properties must be demonstrated through design review, automated isolation tests, threat modeling, independent assessment, incident readiness, and an explicit claims register. This document does not claim that Superinfra is currently certified or audited.")]

story += [section("A complete example", "5"),
          p("Consider a new GitHub monorepo with a Node.js backend and React frontend. The Organization already has one production service in AWS, a Terraform repository convention, a staging Approval Policy, and Datadog connected for health signals."),
          p("USER INTENT", "Labelx"), p("Create a production-ready staging environment for this repository, following existing conventions and right-sized for expected usage.", "Calloutx"), Spacer(1, 4*mm)]
example_steps = [
    ("Repository Trigger", "The new repository updates the graph. Superinfra identifies application components, build requirements, and relevant organizational ownership."),
    ("Context assembly", "The Run relates the repository to existing AWS topology, Terraform modules, naming standards, deployment workflow, policy, and recent operating history."),
    ("Desired state", "Superinfra adapts the Organization's convention. If a required element has no precedent, it selects an Infrastructure Blueprint and marks the new decision."),
    ("Visual Plan", "The customer sees proposed topology, estimated cost, infrastructure-as-code diff, risks, tests, recovery approach, and success criteria."),
    ("Policy", "The staging scope permits automatic execution under a cost ceiling, but a proposed public endpoint causes an authorized security review."),
    ("Execution", "Constrained tools create a repository change, run validation and tests, apply the approved configuration, and deploy the application."),
    ("Verification", "Independent checks confirm expected resources, reachability, health signals, access policy, and approved cost range."),
    ("Reconciliation", "The Run becomes a Verified Run. The graph shows the new environment and dependencies; the Operations Feed preserves approvals, Tool Calls, results, and Evidence."),
]
for i, (name, text) in enumerate(example_steps, 1):
    story.append(KeepTogether([p(f"{i:02d}  {name}", "H2x"), p(text)]))
story += [p("If Verification fails, the Run does not become successful merely because deployment completed. It follows the approved recovery approach, preserves partial state, and either restores the prior state or creates a clearly owned exception. The graph remains an account of reality.")]

story += [section("Greenfield and brownfield", "6")]
gb = Table([
    [p("DIMENSION", "Labelx"), p("GREENFIELD ORGANIZATION", "Labelx"), p("BROWNFIELD ORGANIZATION", "Labelx")],
    [p("Starting knowledge"), p("Repositories, requirements, a few explicit choices"), p("Cloud state, infrastructure as code, multiple tools, documents, history, and tacit conventions")],
    [p("Primary value"), p("Opinionated Blueprints, fast delivery, maintainable infrastructure as code, early governance"), p("Reconciliation, ownership, drift, standardized Plans, safe change across fragmentation")],
    [p("Human questions"), p("Only material cost, compliance, risk, and product choices"), p("Contradictions, unsupported exceptions, unclear ownership, and convention precedence")],
    [p("First proof"), p("A verified environment created from application context"), p("A trustworthy graph plus a verified change that respects existing practice")],
], colWidths=[35*mm,64.5*mm,64.5*mm])
gb.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),LAVENDER),("GRID",(0,0),(-1,-1),.5,LINE),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),7),("RIGHTPADDING",(0,0),(-1,-1),7),("TOPPADDING",(0,0),(-1,-1),7),("BOTTOMPADDING",(0,0),(-1,-1),7)]))
story += [gb, p("The internal model and Run lifecycle remain the same. The difference is where the initial context comes from and how much reconciliation is required before action."),
          section("Product boundaries", "7"),
          bullet("Superinfra does not replace AWS, Azure, GCP, GitHub, Terraform, Datadog, PagerDuty, Jira, or every connected product. It orchestrates their capabilities through one control plane."),
          bullet("It does not rebuild a raw metrics, logs, and traces platform in P1. It relates observability evidence to infrastructure context and Runs."),
          bullet("It does not silently convert an editable graph into unreviewed production state. Graph actions create governed Runs."),
          bullet("It does not require one model provider. Managed inference, bring-your-own-key, and private model endpoints sit behind the same agent runtime."),
          bullet("It does not promise that all Connectors have equal depth. Discovery, graph, planning, execution, and Verification coverage must be stated separately."),
          bullet("It does not use customer content to train shared models."),
          section("Expansion of the loop", "8"),
          p("The initial control plane supports provisioning, change, developer requests, drift, configuration risk, and the contextual work required to operate them. Later products reuse the same primitives rather than forming disconnected modules."),
          p("P2 - Recurring operational intelligence", "H2x"), p("Continuous cost optimization and rightsizing; AI-assisted incident diagnosis and remediation; all governed through Trust Modes and Verified Runs."),
          p("P3 - High-risk operations", "H2x"), p("Advanced security automation, runtime response, and cross-cloud migration using the accumulated graph, Desired State Model, policies, and Evidence.")]

story += [section("The compounding system", "9"),
          p("The durable product is not any one model call. It is the interaction between an Organization-specific context graph, a versioned desired state, policy-bound tool access, outcome-labeled Run traces, reusable Blueprints, and a record of trusted execution."),
          p("That system improves locally as it learns the customer's conventions and history. It improves generally through platform-authored evaluations, reusable integrations, and privacy-safe aggregate performance signals, not by pooling customer content into an unrestricted training corpus. As trust grows, more Runs move from Observe to Approve to Autonomous. The control plane becomes both more useful and more deeply embedded in daily infrastructure work."),
          Spacer(1, 6*mm),
          Table([[p("MISSION", "Labelx")],[p("Make infrastructure of any scale operable by the smallest capable team.", "Calloutx")]], colWidths=[164*mm], style=[("BACKGROUND",(0,0),(-1,-1),LIME),("BOX",(0,0),(-1,-1),.7,colors.HexColor("#B9D04B")),("LEFTPADDING",(0,0),(-1,-1),14),("RIGHTPADDING",(0,0),(-1,-1),14),("TOPPADDING",(0,0),(-1,-1),12),("BOTTOMPADDING",(0,0),(-1,-1),12)]),
          section("Sources", None),
          p("1. HashiCorp, 2024 State of Cloud Strategy. Vendor-sponsored survey of nearly 1,200 respondents; used as directional evidence for skills, waste, automation, and platform-standardization gaps.", "Smallx"),
          p("2. Google Cloud DORA, 2025 State of AI-assisted Software Development; see also the official announcement. Used for evidence on AI adoption, trust, platform context, and stability.", "Smallx"),
          p("3. Stack Overflow Developer Survey 2025. Used in the supporting research note for developer trust and security signals.", "Smallx"),
          p("4. Rootly, How to leave PagerDuty without missing a page; Rootly vs. PagerDuty. First-party vendor positioning, observed 3 August 2026.", "Smallx")]

doc = PaperDoc(str(OUTPUT))
doc.build(story)
print(OUTPUT)
