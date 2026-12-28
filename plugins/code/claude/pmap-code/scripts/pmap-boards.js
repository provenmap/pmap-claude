#!/usr/bin/env node
var O=Object.create;var y=Object.defineProperty;var N=Object.getOwnPropertyDescriptor;var C=Object.getOwnPropertyNames;var D=Object.getPrototypeOf,P=Object.prototype.hasOwnProperty;var J=(s,e)=>{for(var r in e)y(s,r,{get:e[r],enumerable:!0})},w=(s,e,r,t)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of C(e))!P.call(s,o)&&o!==r&&y(s,o,{get:()=>e[o],enumerable:!(t=N(e,o))||t.enumerable});return s};var B=(s,e,r)=>(r=s!=null?O(D(s)):{},w(e||!s||!s.__esModule?y(r,"default",{value:s,enumerable:!0}):r,s)),E=s=>w(y({},"__esModule",{value:!0}),s);var I={};J(I,{assembleEnsureBoardsResult:()=>$});module.exports=E(I);var d=require("./pmap-lib-PGVEKLHC.js"),W=require("./pmap-lib-VPOZIRJJ.js"),z=require("./pmap-lib-RV3U4MMW.js"),j=require("./pmap-lib-T2LXGE6B.js"),K=require("./pmap-lib-CPNGBCPD.js"),i=require("./pmap-lib-II2OCUXN.js"),m=require("./pmap-lib-LFUPIDS2.js"),_=require("./pmap-lib-BLYWXSE7.js"),q=require("./pmap-lib-GZILL237.js"),Y=require("./pmap-lib-WRTEK6XT.js"),G=require("./pmap-lib-GJ7H2FAX.js"),H=require("./pmap-lib-7OWE35GT.js"),k=require("./pmap-lib-VS5JZBBG.js"),S=B(require("fs")),R=B(require("path"));function A(){let s=process.argv.slice(2),e={configPath:".provenmap/config.json",ensureBoardsPath:null,checkScope:!1,pruneForeign:!1,pruneDelete:!1,reset:!1,dryRun:!1};for(let r=0;r<s.length;r++)switch(s[r]){case"--config":e.configPath=s[++r];break;case"--ensure-boards":e.ensureBoardsPath=s[++r];break;case"--check-scope":e.checkScope=!0;break;case"--prune-foreign":e.pruneForeign=!0;break;case"--delete":e.pruneDelete=!0;break;case"--reset":e.reset=!0;break;case"--dry-run":e.dryRun=!0;break;case"--host":e.host=s[++r];break;case"--domain":e.domain=s[++r];break;case"--help":console.log(`
CodePlugin Boards CLI - Fetch boards, ensure child boards, and manage binding scope

Usage: node pmap-boards.js [options]

Options:
  --config <path>              Config file path (default: .provenmap/config.json)
  --ensure-boards <path>       Manifest path \u2014 create missing child boards
  --check-scope                Report which local boards belong to this binding's tree (no network)
  --prune-foreign              Archive local boards outside this binding's tree (no network)
  --delete                     With --prune-foreign: delete files instead of archiving
  --reset                      Delete every analysis-derived artifact, keeping auth/binding/config (no network)
  --dry-run                    With --reset: report what would be deleted without deleting it
  --host <h>                   Plugin host (claude|codex|cursor) stamped on the push identity
  --domain <d>                 Plugin domain (code|connect) stamped on the push identity
  --help                       Show this help message

Mode 1 \u2014 Fetch boards (default):
  Fetches all boards from the server and outputs JSON.

Mode 2 \u2014 Ensure boards (--ensure-boards <manifest>):
  Reads manifest, compares to server, creates missing child boards.
  Manifest boards outside this binding's tree are skipped (reported as skippedForeign).

Mode 3 \u2014 Binding scope (--check-scope / --prune-foreign):
  Local-only. Detects boards in the manifest that don't belong to the bound
  board's tree. --prune-foreign archives that residue to
  ${i.fa}/ (reversible; --delete removes it). When the
  ANALYSED boards on disk were built for a different board than the bound
  one, both modes report the mismatch and change nothing: reconnect to that
  board with /login switch, or rebuild for this one with /analyze --clean.

Mode 4 \u2014 Reset analysis state (--reset):
  Local-only. Deletes every analysis-derived artifact under .provenmap/ so the
  next analysis runs from scratch: board JSONs, the manifest, per-board stores,
  tree-plan.json, plan-run.json, group-plan.json, styling/, coverage.json,
  insights/ context packs and dispatch-log.jsonl. Deliberately KEPT \u2014 config
  and binding (auth), role-archetype-map.json (pinned typing decisions), the
  archetype lock and proposals (server records; dropping the lock would block
  /analyze under a strict gate), skeletons/ (self-invalidating cache) and
  everything captured by hand (inspections/, intents/, aspects/, discover/,
  monitoring/, build/). --dry-run reports without deleting.
`),process.exit(0)}return(0,j.a)({host:e.host,domain:e.domain}),e}function $(s,e,r,t){if(r.length===0)return{success:!0,created:[],existing:s.filter(u=>e.has(u)),errors:[]};let o=t?.errors??[],n=o.length===0;return{success:n,errorCode:n?void 0:2,created:t?.created??[],existing:t?.existing??[],errors:o}}function M(s){let e=[];for(let r of new i.I(s).listBoards()){let t=R.join(s,r.analysisFile);if(!S.existsSync(t))continue;let o;try{o=JSON.parse(S.readFileSync(t,"utf-8"))}catch{continue}o.metadata?.origin!=="server-mirror"&&e.push({boardSlug:r.boardSlug,drillDowns:(0,d.gb)(o)})}return e}function T(s,e){let r=s.map(t=>{let o=t.parentNodeSlug?`\`${t.parentBoardSlug}\` / node \`${t.parentNodeSlug}\``:`\`${t.parentBoardSlug}\``,n=e[t.boardSlug];return`- \`${t.boardSlug}\` \u2014 was the drill-down of ${o}${n?` \u2014 ${n}`:""}`});return`\u26A0\uFE0F **${s.length} orphaned child board(s)** \u2014 still on the server, but the latest analysis of their parent no longer drills into them:
`+r.join(`
`)+"\n\nA sync replaces board data, never boards. Delete them on the platform if the drill-down is gone for good, or re-declare the drill-down (`layerBoardSlug`) on the parent node and re-run `/sync`."}async function U(){let s=A(),e={success:!1};if(s.reset){let r=(0,d.yb)(process.cwd(),{dryRun:s.dryRun});e.reset=r,e.success=!0;let t=r.dryRun?"Would delete":"Deleted",o=[];r.removed.length===0?o.push("\u2705 **Nothing to reset** \u2014 no analysis-derived state under `.provenmap/`."):(o.push(`\u2705 **${t} ${r.removed.length} analysis artifact(s)** \u2014 the next analysis runs from scratch.`),o.push(r.removed.map(n=>`- \`.provenmap/${n}\``).join(`
`))),r.kept.length>0&&o.push("**Kept** (auth, binding, config, your own decisions, server records, hand-captured work): "+r.kept.map(n=>`\`${n}\``).join(", ")),e.display=o.join(`

`),console.log(JSON.stringify(e,null,2)),process.exit(0)}try{let r;try{let{config:o,source:n}=(0,m.m)();r=o,e.configSource=n.source}catch(o){e.error=o instanceof Error?o.message:"Failed to read config",e.errorCode=1,console.log(JSON.stringify(e,null,2)),process.exit(1)}if(s.checkScope||s.pruneForeign){let o=new i.I,n=(0,i.la)(r,o,process.cwd(),(0,i.oa)()),u=(0,i.ha)(process.cwd(),n.boundBoardSlug).map(({boardSlug:a,links:l})=>({boardSlug:a,links:l}));e.bindingScope={status:n.status,boundBoardSlug:n.boundBoardSlug,inScopeBoards:n.inScopeSlugs,foreignBoards:n.foreignSlugs,mismatchedBoards:n.mismatch?.analysedSlugs??[],residueBoards:n.residueSlugs,carriedOverEvidence:u};let h=a=>a.map(l=>`\`${l}\``).join(", ");if(n.mismatch)e.display=n.mismatch.display,s.pruneForeign&&(e.error=n.mismatch.display,e.errorCode=3,console.log(JSON.stringify(e,null,2)),process.exit(3));else if(s.pruneForeign){let a=(0,i.ma)(o,n.residueSlugs,process.cwd(),s.pruneDelete?"delete":"archive");e.pruned=a.pruned,e.archivedTo=a.archivedTo,e.display=a.pruned.length===0?`\u2705 **Nothing to prune** \u2014 all local boards belong to \`${n.boundBoardSlug}\`'s tree.`:s.pruneDelete?`\u2705 **Deleted ${a.pruned.length} stale board(s)** from a previous binding: ${h(a.pruned)}.`:`\u2705 **Archived ${a.pruned.length} stale board(s)** from a previous binding to \`${i.fa}/\`: ${h(a.pruned)}.`}else{let a=n.status==="rebind"&&n.previousStamp?`This project was re-bound (previously board \`${n.previousStamp.boardSlug}\`). `:"",l=[];for(let c of u)l.push(`**${c.links} evidence link(s) recorded against the previous board \`${c.boardSlug}\`** \u2014 the next /sync carries them into \`${n.boundBoardSlug}\`.`);n.residueSlugs.length>0&&l.push(`\u26A0\uFE0F **${n.residueSlugs.length} stale local board(s) from a previous binding**: ${h(n.residueSlugs)}.

${a}These are outside the tree of the bound board \`${n.boundBoardSlug}\` \u2014 /sync refuses them and the server rejects pushes at them. Run \`pmap-boards.js --prune-foreign\` to archive them to \`${i.fa}/\` (add \`--delete\` to remove instead).`),e.display=l.length===0?`\u2705 **Binding scope OK** \u2014 all ${n.inScopeSlugs.length} local board(s) belong to \`${n.boundBoardSlug}\`'s tree.`:l.join(`

`)}e.success=!0,console.log(JSON.stringify(e,null,2)),process.exit(0)}let t=new m.E(r.bindingToken,r.apiSecret,r.baseUrl);try{let o=await t.getBoards();e.boardUrls=Object.fromEntries(o.map(u=>[u.boardSlug,u.viewUrl??null]));let n=(0,d.db)(o,r.boardSlug);if(s.ensureBoardsPath){S.existsSync(s.ensureBoardsPath)||(e.error=`Manifest not found: ${s.ensureBoardsPath}`,e.errorCode=1,console.log(JSON.stringify(e,null,2)),process.exit(1));let u=S.readFileSync(s.ensureBoardsPath,"utf-8"),h=JSON.parse(u),a=Object.values(h.boards),l=new Map(a.map(p=>[p.boardSlug,p.parentBoardSlug])),c={},g=[];for(let p of a)(0,i.ia)(p.boardSlug,r.boardSlug,l)?c[p.boardSlug]=p:g.push(p.boardSlug);g.length>0&&(e.skippedForeign=g,console.error(`[pmap-boards] warning: ${g.length} manifest board(s) outside this binding's tree skipped (${g.join(", ")}) \u2014 run --prune-foreign to clean up.`));let x={...h,boards:c},{missing:v,skippedIncomplete:f}=(0,d.fb)(n,x);f.length>0&&(e.skippedIncomplete=f,console.error(`[pmap-boards] warning: ${f.length} manifest board(s) missing parent info skipped (${f.map(p=>`${p.boardSlug}: missing ${p.missingField}`).join(", ")}) \u2014 re-run the analysis that produced the manifest to backfill parent info.`));let F=v.length>0?await t.createBoards(v):null,b=$(Object.keys(c),new Set(n.bySlug.keys()),v,F);e.success=b.success,b.errorCode!==void 0&&(e.errorCode=b.errorCode),e.created=b.created,e.existing=b.existing,e.errors=b.errors}else{let u=n.rootBoard,h=(0,d.eb)(o,r.boardSlug);e.success=!0,e.boardCount=o.length,e.rootBoard=u,e.childBoards=h,e.boards=o;let a=M(process.cwd()),l=[],c=(0,d.ib)(o,r.boardSlug,a);c.length>0&&(e.redirectedDrillDowns=c,l.push((0,d.jb)(c,"analyze")));let g=(0,d.hb)(o,r.boardSlug,a);g.length>0&&(e.orphanedChildBoards=g,l.push(T(g,e.boardUrls))),l.length>0&&(e.display=l.join(`

`))}e.success||(e.errorCode=2),console.log(JSON.stringify(e,null,2)),process.exit(e.success?0:2)}catch(o){o instanceof m.B?(e.error=`API error (${o.statusCode}): ${o.message}`,o.response&&(e.error+=` - ${JSON.stringify(o.response)}`),o.errorType==="auth_invalid"&&(e.errorType="auth_invalid")):e.error=o instanceof Error?o.message:"Unknown API error",e.errorCode=2,console.log(JSON.stringify(e,null,2)),process.exit(2)}}catch(r){e.error=r instanceof Error?r.message:"Unexpected error",e.errorCode=1,console.log(JSON.stringify(e,null,2)),process.exit(1)}}typeof k.a<"u"&&typeof module<"u"&&k.a.main===module&&U();0&&(module.exports={assembleEnsureBoardsResult});
