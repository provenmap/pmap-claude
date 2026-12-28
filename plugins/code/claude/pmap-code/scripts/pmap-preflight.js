#!/usr/bin/env node
var n=require("./pmap-lib-PGVEKLHC.js"),d=require("./pmap-lib-VPOZIRJJ.js"),p=require("./pmap-lib-RV3U4MMW.js"),h=require("./pmap-lib-T2LXGE6B.js"),l=require("./pmap-lib-CPNGBCPD.js"),u=require("./pmap-lib-II2OCUXN.js"),i=require("./pmap-lib-LFUPIDS2.js"),m=require("./pmap-lib-BLYWXSE7.js"),o=require("./pmap-lib-GZILL237.js"),f=require("./pmap-lib-WRTEK6XT.js"),g=require("./pmap-lib-GJ7H2FAX.js"),b=require("./pmap-lib-7OWE35GT.js"),w=require("./pmap-lib-VS5JZBBG.js");function c(){let e=process.argv.slice(2),r={refresh:!1,repair:!0,scheduled:null};for(let t=0;t<e.length;t++)switch(e[t]){case"--refresh":r.refresh=!0;break;case"--no-repair":r.repair=!1;break;case"--scheduled":{let s=e[++t]??"";(0,o.X)(s)||(console.log(JSON.stringify({success:!1,error:`--scheduled takes one of: ${o.W.join(", ")}`,exitCode:2})),process.exit(2)),r.scheduled=s;break}case"--help":console.log(`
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
`),process.exit(0)}return r}async function a(){let e=c();(0,i.q)(process.cwd()),e.repair&&(0,o.fa)(process.cwd());let r=await(0,n.xb)({refresh:e.refresh,repair:e.scheduled?!0:e.repair,scheduled:e.scheduled});console.log(JSON.stringify(r,null,2)),process.exit(r.exitCode)}a();
