#!/usr/bin/env node
var c=require("./pmap-lib-GTN6KGK2.js"),h=require("./pmap-lib-5PJUTZX7.js"),p=require("./pmap-lib-KDZALVXL.js"),f=require("./pmap-lib-CPNGBCPD.js"),m=require("./pmap-lib-664ONWNP.js"),r=require("./pmap-lib-SBOOBC5D.js"),u=require("./pmap-lib-N35KXH42.js"),d=require("./pmap-lib-7OWE35GT.js"),y=require("./pmap-lib-VL7TIZUB.js");function l(){let a=process.argv.slice(2),e={configPath:".provenmap/config.json",cacheFile:"context-tags-cache.json",noCache:!1};for(let o=0;o<a.length;o++)switch(a[o]){case"--config":e.configPath=a[++o];break;case"--cache-file":e.cacheFile=a[++o];break;case"--no-cache":e.noCache=!0;break;case"--help":console.log(`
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
`),process.exit(0)}return e}async function g(){let a=l(),e={success:!1};try{let o;try{let{config:s,source:t}=(0,r.l)();o=s,e.configSource=t.source}catch(s){e.error=s instanceof Error?s.message:"Failed to read config",e.errorCode=1,console.log(JSON.stringify(e,null,2)),process.exit(1)}let n=new r.J(o.bindingToken,o.apiSecret,o.baseUrl);try{let s;if(a.noCache)s=await n.getContextTags(),e.cacheStatus="bypassed";else{let t=new c.ka(process.cwd(),{fileName:a.cacheFile}),i=t.isValid();s=await t.getTags(n),e.cacheStatus=i?"hit":"miss"}e.success=!0,e.tags=s,e.tagNames=s.map(t=>t.name),console.log(JSON.stringify(e,null,2)),process.exit(0)}catch(s){s instanceof r.G?(e.error=`API error (${s.statusCode}): ${s.message}`,s.response&&(e.error+=` - ${JSON.stringify(s.response)}`),s.errorType==="auth_invalid"&&(e.errorType="auth_invalid")):e.error=s instanceof Error?s.message:"Unknown API error",e.errorCode=2,console.log(JSON.stringify(e,null,2)),process.exit(2)}}catch(o){e.error=o instanceof Error?o.message:"Unexpected error",e.errorCode=1,console.log(JSON.stringify(e,null,2)),process.exit(1)}}g();
