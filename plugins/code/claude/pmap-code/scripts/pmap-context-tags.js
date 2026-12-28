#!/usr/bin/env node
var c=require("./pmap-lib-PGVEKLHC.js"),h=require("./pmap-lib-VPOZIRJJ.js"),p=require("./pmap-lib-RV3U4MMW.js"),m=require("./pmap-lib-T2LXGE6B.js"),f=require("./pmap-lib-CPNGBCPD.js"),u=require("./pmap-lib-II2OCUXN.js"),a=require("./pmap-lib-LFUPIDS2.js"),d=require("./pmap-lib-BLYWXSE7.js"),y=require("./pmap-lib-GZILL237.js"),C=require("./pmap-lib-WRTEK6XT.js"),x=require("./pmap-lib-GJ7H2FAX.js"),v=require("./pmap-lib-7OWE35GT.js"),S=require("./pmap-lib-VS5JZBBG.js");function l(){let t=process.argv.slice(2),e={configPath:".provenmap/config.json",cacheFile:"context-tags-cache.json",noCache:!1};for(let s=0;s<t.length;s++)switch(t[s]){case"--config":e.configPath=t[++s];break;case"--cache-file":e.cacheFile=t[++s];break;case"--no-cache":e.noCache=!0;break;case"--help":console.log(`
CodePlugin ContextTags CLI - Fetch the org ContextTag vocabulary from server

Usage: node pmap-context-tags.js [options]

Options:
  --config <path>      Config file path (default: .provenmap/config.json)
  --cache-file <name>  Cache file name (default: context-tags-cache.json)
  --no-cache           Bypass cache, always fetch from server
  --help               Show this help message

Output: JSON with the available context tags. Use the "name" values verbatim
in an insight/node/edge "tags" array \u2014 an insight push rejects unlisted names,
a node/edge push creates them (reuse a listed name that means the same thing).
`),process.exit(0)}return e}async function g(){let t=l(),e={success:!1};try{let s;try{let{config:o,source:r}=(0,a.m)();s=o,e.configSource=r.source}catch(o){e.error=o instanceof Error?o.message:"Failed to read config",e.errorCode=1,console.log(JSON.stringify(e,null,2)),process.exit(1)}let n=new a.E(s.bindingToken,s.apiSecret,s.baseUrl);try{let o;if(t.noCache)o=await n.getContextTags(),e.cacheStatus="bypassed";else{let r=new c.la(process.cwd(),{fileName:t.cacheFile}),i=r.isValid();o=await r.getTags(n),e.cacheStatus=i?"hit":"miss"}e.success=!0,e.tags=o,e.tagNames=o.map(r=>r.name),console.log(JSON.stringify(e,null,2)),process.exit(0)}catch(o){o instanceof a.B?(e.error=`API error (${o.statusCode}): ${o.message}`,o.response&&(e.error+=` - ${JSON.stringify(o.response)}`),o.errorType==="auth_invalid"&&(e.errorType="auth_invalid")):e.error=o instanceof Error?o.message:"Unknown API error",e.errorCode=2,console.log(JSON.stringify(e,null,2)),process.exit(2)}}catch(s){e.error=s instanceof Error?s.message:"Unexpected error",e.errorCode=1,console.log(JSON.stringify(e,null,2)),process.exit(1)}}g();
