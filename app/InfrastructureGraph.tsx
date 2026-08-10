"use client";

import { useEffect, useRef, useState } from "react";
import {
  siAmazonaws,
  siAmazonrds,
  siAmazons3,
  siDatadog,
  siGithub,
  siGithubactions,
  siKubernetes,
  siTerraform,
  type SimpleIcon,
} from "simple-icons-legacy";
import { select } from "d3-selection";
import { drag } from "d3-drag";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import { BrandSymbol } from "./BrandMarks";

type NodeKind = "source" | "delivery" | "service" | "runtime" | "data" | "evidence";
type GraphNode = SimulationNodeDatum & {
  id: string;
  label: string;
  kind: NodeKind;
  lane: number;
  row: number;
  detail: string;
  icon?: SimpleIcon;
  brandColor?: string;
};
type GraphLink = SimulationLinkDatum<GraphNode> & {
  source: string | GraphNode;
  target: string | GraphNode;
  flow: "context" | "delivery" | "control" | "evidence";
};
type InspectorItem = Pick<GraphNode,"label"|"detail"> & { kind: NodeKind | "finding" };
type ActionItem = { id:string; nodeId:string; label:string; detail:string; tag:string; dx:number; dy:number };

const nodes: GraphNode[] = [
  { id:"github", label:"GitHub", kind:"source", lane:0, row:1, detail:"Repository context, ownership, pull requests, and customer-owned infrastructure as code.", icon:siGithub, brandColor:"#181717" },
  { id:"terraform", label:"Terraform", kind:"source", lane:0, row:3, detail:"Illustrative infrastructure as code linked to the repository and validated before cloud changes.", icon:siTerraform, brandColor:"#844FBA" },
  { id:"actions", label:"CI / CD", kind:"delivery", lane:1, row:2, detail:"Validation, tests, builds, and deployment workflow for approved repository changes.", icon:siGithubactions, brandColor:"#2088FF" },
  { id:"identity", label:"Identity", kind:"service", lane:2, row:1, detail:"Distinct identities and scoped roles establish who can inspect, propose, approve, and execute." },
  { id:"planner", label:"Planner", kind:"service", lane:2, row:2, detail:"Builds reviewable Plans from current context, desired transition, risk, cost, and success criteria." },
  { id:"graph", label:"Infra graph", kind:"data", lane:2, row:4, detail:"The living model of declared, observed, operational, and organizational state, continuously reconciled with provenance and freshness." },
  { id:"policy", label:"Policy", kind:"service", lane:3, row:1, detail:"Evaluates environment, scope, actor, risk, reversibility, timing, and cost outside the model." },
  { id:"executor", label:"Executor", kind:"service", lane:3, row:2, detail:"Runs bounded Tool Calls through scoped credentials after policy permits the Run." },
  { id:"verifier", label:"Verifier", kind:"service", lane:3, row:3, detail:"Checks external state against success criteria established before execution." },
  { id:"aws", label:"AWS", kind:"runtime", lane:4, row:0, detail:"Illustrative cloud account holding the runtime, data, and storage services below. The product model remains cloud agnostic.", icon:siAmazonaws, brandColor:"#FF9900" },
  { id:"runtime", label:"Kubernetes", kind:"runtime", lane:4, row:1, detail:"Compute. The illustrative runtime for the small-scale SaaS topology, and the surface most Runs act on.", icon:siKubernetes, brandColor:"#326CE5" },
  { id:"postgres", label:"RDS Postgres", kind:"data", lane:4, row:2, detail:"Data. Durable application state, where reversibility and recovery weigh heaviest on the policy decision.", icon:siAmazonrds, brandColor:"#527FFF" },
  { id:"storage", label:"S3", kind:"data", lane:4, row:3, detail:"Storage. Object data whose access scope and retention are part of the declared state Superinfra verifies.", icon:siAmazons3, brandColor:"#569A31" },
  { id:"datadog", label:"Datadog", kind:"evidence", lane:5, row:1, detail:"Runtime telemetry enters as Connected System evidence and supports independent Verification.", icon:siDatadog, brandColor:"#632CA6" },
  { id:"feed", label:"Evidence feed", kind:"evidence", lane:5, row:3, detail:"The chronology of context, Plans, policy decisions, Tool Calls, Verification, and outcomes." },
];

// The fragmented state: the same systems wired point to point, with no single
// place where context, decisions, and evidence meet.
const links: GraphLink[] = [
  { source:"github", target:"actions", flow:"delivery" }, { source:"github", target:"terraform", flow:"context" },
  { source:"actions", target:"terraform", flow:"delivery" }, { source:"actions", target:"runtime", flow:"delivery" },
  { source:"terraform", target:"aws", flow:"delivery" }, { source:"terraform", target:"postgres", flow:"delivery" },
  { source:"terraform", target:"storage", flow:"delivery" }, { source:"aws", target:"runtime", flow:"context" },
  { source:"aws", target:"postgres", flow:"context" }, { source:"aws", target:"storage", flow:"context" },
  { source:"runtime", target:"postgres", flow:"context" }, { source:"runtime", target:"storage", flow:"context" },
  { source:"runtime", target:"datadog", flow:"evidence" }, { source:"postgres", target:"datadog", flow:"evidence" },
  { source:"aws", target:"datadog", flow:"evidence" }, { source:"datadog", target:"feed", flow:"evidence" },
  { source:"identity", target:"policy", flow:"control" }, { source:"planner", target:"policy", flow:"control" },
  { source:"policy", target:"executor", flow:"control" }, { source:"executor", target:"terraform", flow:"delivery" },
  { source:"executor", target:"runtime", flow:"control" }, { source:"executor", target:"verifier", flow:"control" },
  { source:"aws", target:"verifier", flow:"evidence" }, { source:"verifier", target:"feed", flow:"evidence" },
  { source:"github", target:"graph", flow:"context" }, { source:"terraform", target:"graph", flow:"context" },
  { source:"datadog", target:"graph", flow:"context" }, { source:"planner", target:"graph", flow:"context" },
];

// The orchestrated state: one closed loop. Every node earns its place on the
// path from trigger to verified, reconciled outcome.
const orchestratedLinks: GraphLink[] = [
  { source:"github", target:"actions", flow:"delivery" },
  { source:"terraform", target:"planner", flow:"context" },
  { source:"actions", target:"planner", flow:"context" },
  { source:"graph", target:"planner", flow:"context" },
  { source:"identity", target:"policy", flow:"control" },
  { source:"planner", target:"policy", flow:"control" },
  { source:"policy", target:"executor", flow:"control" },
  { source:"executor", target:"aws", flow:"control" },
  { source:"aws", target:"runtime", flow:"delivery" },
  { source:"aws", target:"postgres", flow:"delivery" },
  { source:"aws", target:"storage", flow:"delivery" },
  { source:"runtime", target:"verifier", flow:"evidence" },
  { source:"datadog", target:"verifier", flow:"evidence" },
  { source:"verifier", target:"feed", flow:"evidence" },
  { source:"verifier", target:"graph", flow:"evidence" },
];

const actionItems: ActionItem[] = [
  { id:"drift", nodeId:"terraform", label:"Declared and observed state disagree", detail:"A Finding can become a Trigger. Superinfra can open a governed Run to inspect the drift, propose a Plan, apply policy, verify the outcome, and reconcile the graph.", tag:"DRIFT", dx:26, dy:-18 },
  { id:"owner", nodeId:"runtime", label:"This service needs an owner", detail:"Missing organizational context stays visible. Superinfra asks only the focused question needed to establish accountable ownership before consequential work proceeds.", tag:"OWNER", dx:25, dy:-21 },
  { id:"cost", nodeId:"aws", label:"This footprint may be oversized", detail:"A cost anomaly can create a Trigger. The resulting Run must show expected cost, risk, recovery, and success criteria before any right-sizing action.", tag:"COST", dx:25, dy:-18 },
  { id:"signal", nodeId:"datadog", label:"A signal worth investigating", detail:"Operational evidence becomes useful when it is attached to service context. Superinfra can turn this signal into a Run instead of another lonely alert.", tag:"SIGNAL", dx:-28, dy:-20 },
];

const laneLabels = ["VCS + IAC", "DELIVERY", "CONTROL PLANE", "AGENCY", "CLOUD + DATA", "EVIDENCE"];
const fragmentedLayout: Record<string, [number, number]> = {
  github:[.10,.25], terraform:[.18,.72], actions:[.31,.15], identity:[.68,.12],
  planner:[.40,.47], policy:[.61,.38], executor:[.78,.57], verifier:[.57,.74],
  aws:[.88,.19], runtime:[.83,.38], postgres:[.71,.85], storage:[.48,.90],
  graph:[.16,.44], datadog:[.93,.49], feed:[.80,.87],
};

export default function InfrastructureGraph() {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const positionsRef = useRef<Record<string, [number, number]>>({});
  const [selected, setSelected] = useState<InspectorItem>(nodes.find((node) => node.id === "planner") ?? nodes[0]);
  const [hovered, setHovered] = useState<InspectorItem | null>(null);
  const [organized, setOrganized] = useState(false);

  useEffect(() => {
    if (!svgRef.current || !wrapRef.current) return;
    const svg = select(svgRef.current);
    const wrapper = wrapRef.current;
    const draw = () => {
      const width = wrapper.clientWidth;
      const compact = width < 720;
      // Six lanes side by side collapse into unreadable slivers on a phone, so
      // narrow screens transpose the layout: each lane becomes a full-width band
      // and the flow reads top to bottom instead of left to right.
      const stacked = width < 640;
      const height = stacked ? 760 : compact ? 600 : Math.max(470, Math.min(560, width * .52));
      const marginX = stacked ? 30 : compact ? 50 : 58;
      const laneGap = (width - marginX * 2) / 5;
      const rowGap = (height - 110) / 4;
      const bandTop = 22;
      const bandGap = (height - bandTop - 30) / laneLabels.length;

      // Position within a band: nodes are spread evenly across the width rather
      // than parked on their desktop row, so no band is left with holes in it.
      const slot = new Map<string, [number, number]>();
      if (stacked) {
        const byLane = new Map<number, GraphNode[]>();
        for (const node of nodes) byLane.set(node.lane, [...(byLane.get(node.lane) ?? []), node]);
        for (const list of byLane.values()) {
          list.sort((a, b) => a.row - b.row);
          list.forEach((node, i) => slot.set(node.id, [i, list.length]));
        }
      }
      const bandCentre = (lane: number) => bandTop + (lane + .5) * bandGap;
      svg.attr("viewBox", `0 0 ${width} ${height}`).attr("height", height);
      svg.selectAll("*").remove();
      const graphNodes: GraphNode[] = nodes.map((node) => {
        const saved = positionsRef.current[node.id];
        const fallback = fragmentedLayout[node.id];
        return { ...node, x:saved?.[0] ?? fallback[0]*width, y:saved?.[1] ?? fallback[1]*height };
      });
      const graphLinks = (organized?orchestratedLinks:links).map((link) => ({ ...link }));
      const defs = svg.append("defs");
      defs.append("marker").attr("id","arrow-control").attr("viewBox","0 -5 10 10").attr("refX",15).attr("refY",0).attr("markerWidth",4).attr("markerHeight",4).attr("orient","auto")
        .append("path").attr("d","M0,-4L9,0L0,4").attr("fill","#85799a");
      if (organized) {
        if (stacked) {
          svg.append("g").selectAll("rect").data(laneLabels).join("rect").attr("class","cluster-zone")
            .attr("x",8).attr("y",(_,i)=>bandTop+i*bandGap+3).attr("width",width-16).attr("height",bandGap-6).attr("rx",12);
          svg.append("g").selectAll("text").data(laneLabels).join("text").attr("class","lane-label")
            .attr("x",16).attr("y",(_,i)=>bandTop+i*bandGap+15).attr("text-anchor","start").text((d)=>d);
        } else {
        svg.append("g").selectAll("rect").data(laneLabels).join("rect").attr("class","cluster-zone").attr("x",(_,i)=>Math.max(8,marginX+i*laneGap-laneGap*.43)).attr("y",12).attr("width",laneGap*.86).attr("height",height-34).attr("rx",12);
        svg.append("g").selectAll("text").data(laneLabels).join("text").attr("class","lane-label").attr("x",(_,i)=>marginX+i*laneGap).attr("y",29).attr("text-anchor","middle").text((d)=>d);
        }
        if (!stacked) svg.append("g").selectAll("line").data(laneLabels).join("line").attr("class","lane-guide").attr("x1",(_,i)=>marginX+i*laneGap).attr("x2",(_,i)=>marginX+i*laneGap).attr("y1",42).attr("y2",height-32);
      }
      const link = svg.append("g").selectAll("path").data(graphLinks).join("path").attr("class",(d)=>`topology-link ${d.flow}`).attr("marker-end","url(#arrow-control)");
      const node = svg.append("g").selectAll<SVGGElement,GraphNode>("g").data(graphNodes).join("g")
        .attr("class",(d)=>`topology-node ${d.kind}`).attr("role","button").attr("tabindex",0).attr("aria-label",(d)=>`${d.label}: ${d.detail}`)
        .on("click",(_,d)=>setSelected(d)).on("keydown",(event,d)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setSelected(d);}})
        .on("pointerenter",(_,d)=>setHovered(d)).on("pointerleave",()=>setHovered(null))
        .on("focus",(_,d)=>setHovered(d)).on("blur",()=>setHovered(null));
      node.append("circle").attr("r",(d)=>d.kind==="service"?18:15);
      node.append("circle").attr("class","topology-ring").attr("r",(d)=>d.kind==="service"?23:20);
      node.filter((d)=>Boolean(d.icon)).append("path").attr("class","topology-brand").attr("d",(d)=>d.icon?.path??"").attr("fill",(d)=>d.brandColor??"currentColor").attr("transform","translate(-6.6,-6.6) scale(.55)");
      node.filter((d)=>!d.icon).append("text").attr("class","topology-glyph").attr("text-anchor","middle").attr("dy",".34em").text((d)=>d.label.split(" ").map((word)=>word[0]).join("").slice(0,2).toUpperCase());
      node.append("text").attr("class","topology-label").attr("text-anchor","middle").attr("y",35).text((d)=>d.label);
      const action = svg.append("g").attr("class","action-layer").selectAll<SVGGElement,ActionItem>("g").data(organized?actionItems:[]).join("g")
        .attr("class","action-marker").attr("role","button").attr("tabindex",0).attr("aria-label",(d)=>`${d.tag}: ${d.label}`)
        .on("click",(_,d)=>setSelected({label:d.label,detail:d.detail,kind:"finding"}))
        .on("keydown",(event,d)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setSelected({label:d.label,detail:d.detail,kind:"finding"});}})
        .on("pointerenter",(_,d)=>setHovered({label:d.label,detail:d.detail,kind:"finding"})).on("pointerleave",()=>setHovered(null))
        .on("focus",(_,d)=>setHovered({label:d.label,detail:d.detail,kind:"finding"})).on("blur",()=>setHovered(null));
      action.append("circle").attr("class","action-hit").attr("r",16);
      action.append("circle").attr("class","action-halo").attr("r",10);
      action.append("circle").attr("class","action-dot").attr("r",4);
      action.append("text").attr("class","action-tag").attr("x",9).attr("y",3).text((d)=>d.tag);
      const targetX=(d:GraphNode)=>{
        if(!organized) return fragmentedLayout[d.id][0]*width;
        if(stacked){const[i,n]=slot.get(d.id)??[0,1];return marginX+(i+.5)*((width-marginX*2)/n);}
        return marginX+d.lane*laneGap;
      };
      const targetY=(d:GraphNode)=>{
        if(!organized) return fragmentedLayout[d.id][1]*height;
        if(stacked) return bandCentre(d.lane)+6;
        return 64+d.row*rowGap;
      };
      const simulation=forceSimulation(graphNodes).force("link",forceLink<GraphNode,GraphLink>(graphLinks).id((d)=>d.id).distance(compact?70:90).strength(.08)).force("charge",forceManyBody().strength(compact?-70:-105)).force("collide",forceCollide<GraphNode>().radius(stacked?30:39)).force("x",forceX<GraphNode>(targetX).strength(.92)).force("y",forceY<GraphNode>(targetY).strength(.92));
      node.call(drag<SVGGElement,GraphNode>().on("start",(event,d)=>{if(!event.active)simulation.alphaTarget(.18).restart();d.fx=d.x;d.fy=d.y;}).on("drag",(event,d)=>{d.fx=event.x;d.fy=event.y;}).on("end",(event,d)=>{if(!event.active)simulation.alphaTarget(0);d.fx=null;d.fy=null;}));
      simulation.on("tick",()=>{
        link.attr("d",(d)=>{const a=d.source as GraphNode,b=d.target as GraphNode,x1=a.x??0,y1=a.y??0,x2=b.x??0,y2=b.y??0,bend=Math.max(18,Math.abs(x2-x1)*.18);return `M${x1},${y1} C${x1+bend},${y1} ${x2-bend},${y2} ${x2},${y2}`;});
        node.attr("transform",(d)=>{const x=Math.max(34,Math.min(width-34,d.x??0)),y=Math.max(58,Math.min(height-42,d.y??0));positionsRef.current[d.id]=[x,y];return `translate(${x},${y})`;});
        const byId=new Map(graphNodes.map((d)=>[d.id,d]));
        action.attr("transform",(d)=>{const target=byId.get(d.nodeId);return `translate(${(target?.x??0)+d.dx},${(target?.y??0)+d.dy})`;});
      });
      return()=>simulation.stop();
    };
    let cleanup=draw(); let resizeFrame=0;
    const observer=new ResizeObserver(()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{cleanup?.();cleanup=draw();});});
    observer.observe(wrapper);
    return()=>{observer.disconnect();cancelAnimationFrame(resizeFrame);cleanup?.();};
  },[organized]);

  return <div className={`topology-shell ${organized?"is-organized":"is-fragmented"}`} id="interactive-graph">
    <div className="topology-toolbar"><div className="topology-mode">{organized?<BrandSymbol purpose="control" label="Superinfra control plane" />:<span className="status-dot" />} {organized?"SUPERINFRA ORCHESTRATED":"FRAGMENTED TOOL STATE"}</div><div className="topology-tools"><div className="topology-legend"><span><i className="legend-control" />Control</span><span><i className="legend-context" />Context</span><span><i className="legend-evidence" />Evidence</span></div><button type="button" className="simplify-button" aria-pressed={organized} onClick={()=>setOrganized((value)=>!value)}>{organized?"Show fragmented state":"Simplify with Superinfra"}</button></div></div>
    <div className="topology-wrap" ref={wrapRef}><svg ref={svgRef} aria-label="Interactive small-scale SaaS infrastructure topology" /><div className="topology-hint">Drag nodes or use Tab and Enter to inspect</div></div>
    <div className="topology-state"><span>{organized?"LESS SPAGHETTI, MORE SIGNAL":"DISCONNECTED CONTEXT"}</span><p>{organized?`${orchestratedLinks.length} meaningful flows replace ${links.length} point-to-point connections. The glowing dots are Findings Superinfra can turn into governed Runs.`:"The same systems are present, but ownership, dependencies, and operational signals are difficult to follow."}</p></div>
    <div className="topology-inspector" aria-live="polite"><div><span>{hovered?"PREVIEW":"SELECTED"}</span><b>{(hovered??selected).label}</b></div><p>{(hovered??selected).detail}</p><small>{(hovered??selected).kind.toUpperCase()}</small></div>
  </div>;
}
