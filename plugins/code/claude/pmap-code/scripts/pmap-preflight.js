#!/usr/bin/env node
var n=require("./pmap-lib-GTN6KGK2.js"),d=require("./pmap-lib-5PJUTZX7.js"),h=require("./pmap-lib-KDZALVXL.js"),l=require("./pmap-lib-CPNGBCPD.js"),p=require("./pmap-lib-664ONWNP.js"),i=require("./pmap-lib-SBOOBC5D.js"),o=require("./pmap-lib-N35KXH42.js"),u=require("./pmap-lib-7OWE35GT.js"),m=require("./pmap-lib-VL7TIZUB.js");function c(){let e=process.argv.slice(2),r={refresh:!1,repair:!0,scheduled:null};for(let s=0;s<e.length;s++)switch(e[s]){case"--refresh":r.refresh=!0;break;case"--no-repair":r.repair=!1;break;case"--scheduled":{let t=e[++s]??"";(0,o.ta)(t)||(console.log(JSON.stringify({success:!1,error:`--scheduled takes one of: ${o.sa.join(", ")}`,exitCode:2})),process.exit(2)),r.scheduled=t;break}case"--help":console.log(`
ProvenMap Preflight CLI

Gates board-touching commands on binding truth: connected, identity, branch,
binding scope, local state.

Usage: node pmap-preflight.js [options]

Options:
  --refresh      Bypass the cached binding lock and re-fetch identity
  --no-repair    Inspect only \u2014 report what would be healed, write nothing
  --scheduled <analyze|monitor|ground|aspects>
                 Open an unattended run that reads the pinned branch's tip from a scratch
                 checkout at .provenmap/worktrees/@pinned (the checkout's branch is not consulted)
  --help         Show this help message

Exit codes:
  0   Proceed
  1   Not connected, or credentials rejected
  2   Binding could not be verified; with --scheduled, also a pinned branch origin would not serve
  11  Branch mismatch
`),process.exit(0)}return r}async function a(){let e=c();(0,i.v)(process.cwd()),e.repair&&(0,o.Da)(process.cwd());let r=await(0,n.Ib)({refresh:e.refresh,repair:e.scheduled?!0:e.repair,scheduled:e.scheduled});console.log(JSON.stringify(r,null,2)),process.exit(r.exitCode)}a();
