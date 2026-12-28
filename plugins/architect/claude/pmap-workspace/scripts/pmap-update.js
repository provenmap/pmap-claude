#!/usr/bin/env node
var d=Object.defineProperty;var v=Object.getOwnPropertyDescriptor;var b=Object.getOwnPropertyNames;var S=Object.prototype.hasOwnProperty;var w=(e,t)=>{for(var s in t)d(e,s,{get:t[s],enumerable:!0})},A=(e,t,s,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of b(t))!S.call(e,a)&&a!==s&&d(e,a,{get:()=>t[a],enumerable:!(r=v(t,a))||r.enumerable});return e};var x=e=>A(d({},"__esModule",{value:!0}),e);var C={};w(C,{HOST_ADAPTERS:()=>f});module.exports=x(C);var $=require("./pmap-lib-KDZALVXL.js"),J=require("./pmap-lib-N35KXH42.js"),H=require("./pmap-lib-7OWE35GT.js"),h=require("./pmap-lib-VL7TIZUB.js"),k=require("child_process"),f={claude:{parseList(e){if(!Array.isArray(e))throw new Error(`expected a JSON array, got ${m(e)}`);return e.map(t=>({id:String(t.id??""),version:String(t.version??""),scope:t.scope,refreshable:!0}))},refreshArgs:(e,t)=>["plugin","marketplace","update",t],applyArgs:e=>["plugin","update",e.id,"--scope",e.scope??"user"],installHint:e=>`/plugin install ${e}@<marketplace>`,hasScopes:!0},codex:{parseList(e){let t=e?.installed;if(!Array.isArray(t))throw new Error(`expected an object with an "installed" array, got ${m(e)}`);return t.map(s=>({id:String(s.pluginId??""),version:String(s.version??""),refreshable:s.marketplaceSource?.sourceType==="git"}))},refreshArgs:(e,t)=>e.refreshable?["plugin","marketplace","upgrade",t]:null,applyArgs:e=>["plugin","add",e.id],installHint:e=>`codex plugin add ${e}@<marketplace>`,hasScopes:!1}};function m(e){return e===null?"null":Array.isArray(e)?"an array":typeof e!="object"?typeof e:`an object with keys: ${Object.keys(e).join(", ")||"(none)"}`}function N(){let e=process.argv.slice(2),t={host:"",pluginName:"",hostName:""};for(let s=0;s<e.length;s++)switch(e[s]){case"--host":t.host=e[++s];break;case"--plugin-name":t.pluginName=e[++s];break;case"--host-name":t.hostName=e[++s];break;case"--help":console.log(`
CodePlugin Update CLI

Updates this plugin via the host's own plugin manager (marketplace refresh +
scoped update), looking up the installed marketplace/scope instead of
guessing them.

Usage: node pmap-update.js --host <claude|codex|cursor> --plugin-name <name> --host-name <label>

Output: JSON to stdout with a \`display\` field of ready-to-show markdown.
`),process.exit(0)}return t}function l(e,t,s,r){e.success=!1,e.status="error",e.error=t,e.errorCode=s,e.display=r??`\u274C **Update failed** \u2014 ${t}`,console.log(JSON.stringify(e,null,2)),process.exit(s)}function g(e,t){let s=(0,k.spawnSync)((0,$.b)(e),t,{encoding:"utf-8"});if(s.error)return{code:1,output:`Could not run \`${e}\`: ${s.error.message}`};let r=[s.stdout,s.stderr].filter(Boolean).join(`
`).trim();return{code:s.status??1,output:r}}function y(e,t,s,r){let a=g(e,["plugin","list","--json"]);a.code!==0&&l(r,`\`${e} plugin list --json\` failed: ${a.output}`,4);let o;try{o=t.parseList(JSON.parse(a.output))}catch(n){l(r,`\`${e} plugin list --json\` returned unusable output (${n.message}): ${a.output}`,4)}let c=`${s}@`,u=o.find(n=>n.id?.startsWith(c));if(!u){let n=o.map(i=>i.id).join(", ")||"(none)",p=t.hasScopes?" across every scope":"";l(r,`"${s}" is not currently installed${t.hasScopes?" under any scope":""}.`,2,`\u274C **"${s}" isn't installed** \u2014 checked \`${e} plugin list\`${p} and found no match.

Currently installed: ${n}

If it's installed under a different name/marketplace, update it directly with that host's plugin manager. Otherwise install it first: \`${t.installHint(s)}\`.`)}return u}function j(e,t){return{success:!0,status:"manual",display:`**${t} has no marketplace or update command** \u2014 there's nothing to run automatically.

Rebuild the plugin from source (\`yarn build\` in plugins) or pull the latest release, then re-copy it over the local install:

\`\`\`bash
cp -r ${e} ~/.cursor/plugins/local/${e}
\`\`\`

Then restart ${t}.`}}function O(){let{host:e,pluginName:t,hostName:s}=N(),r={success:!1};(!e||!t||!s)&&l(r,"Missing required --host, --plugin-name, or --host-name.",4),e==="cursor"&&(console.log(JSON.stringify(j(t,s),null,2)),process.exit(0));let a=f[e];a||l(r,`Unsupported host "${e}" \u2014 expected claude, codex, or cursor.`,4);let o=y(e,a,t,r),c=o.id.split("@")[1];r.oldVersion=o.version;let u=a.refreshArgs(o,c);if(u){let i=g(e,u);i.code!==0&&l(r,`marketplace refresh failed: ${i.output}`,1,`\u274C **Marketplace refresh failed** for \`${c}\`:

\`\`\`
${i.output}
\`\`\``)}let n=g(e,a.applyArgs(o));if(n.code!==0){let i=o.scope?` (scope: ${o.scope})`:"";l(r,`plugin update failed: ${n.output}`,3,`\u274C **Update failed** for \`${t}\`${i}:

\`\`\`
${n.output}
\`\`\``)}let p=y(e,a,t,r);r.newVersion=p.version,r.success=!0,p.version!==o.version?(r.status="updated",r.display=`\u2705 **Updated \`${t}\`: ${o.version} \u2192 ${p.version}.**

Restart ${s} to load it.`):(r.status="already-latest",r.display=`\u2705 **\`${t}\` is already on the latest version (${o.version}).**`),console.log(JSON.stringify(r,null,2)),process.exit(0)}typeof h.a<"u"&&typeof module<"u"&&h.a.main===module&&O();0&&(module.exports={HOST_ADAPTERS});
