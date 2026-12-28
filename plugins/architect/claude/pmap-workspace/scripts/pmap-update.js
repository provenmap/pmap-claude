#!/usr/bin/env node
var d=Object.defineProperty;var v=Object.getOwnPropertyDescriptor;var b=Object.getOwnPropertyNames;var S=Object.prototype.hasOwnProperty;var w=(e,t)=>{for(var r in t)d(e,r,{get:t[r],enumerable:!0})},A=(e,t,r,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of b(t))!S.call(e,a)&&a!==r&&d(e,a,{get:()=>t[a],enumerable:!(s=v(t,a))||s.enumerable});return e};var x=e=>A(d({},"__esModule",{value:!0}),e);var C={};w(C,{HOST_ADAPTERS:()=>m});module.exports=x(C);var $=require("./pmap-lib-T2LXGE6B.js"),J=require("./pmap-lib-GZILL237.js"),H=require("./pmap-lib-WRTEK6XT.js"),L=require("./pmap-lib-GJ7H2FAX.js"),T=require("./pmap-lib-7OWE35GT.js"),h=require("./pmap-lib-VS5JZBBG.js"),k=require("child_process"),m={claude:{parseList(e){if(!Array.isArray(e))throw new Error(`expected a JSON array, got ${f(e)}`);return e.map(t=>({id:String(t.id??""),version:String(t.version??""),scope:t.scope,refreshable:!0}))},refreshArgs:(e,t)=>["plugin","marketplace","update",t],applyArgs:e=>["plugin","update",e.id,"--scope",e.scope??"user"],installHint:e=>`/plugin install ${e}@<marketplace>`,hasScopes:!0},codex:{parseList(e){let t=e?.installed;if(!Array.isArray(t))throw new Error(`expected an object with an "installed" array, got ${f(e)}`);return t.map(r=>({id:String(r.pluginId??""),version:String(r.version??""),refreshable:r.marketplaceSource?.sourceType==="git"}))},refreshArgs:(e,t)=>e.refreshable?["plugin","marketplace","upgrade",t]:null,applyArgs:e=>["plugin","add",e.id],installHint:e=>`codex plugin add ${e}@<marketplace>`,hasScopes:!1}};function f(e){return e===null?"null":Array.isArray(e)?"an array":typeof e!="object"?typeof e:`an object with keys: ${Object.keys(e).join(", ")||"(none)"}`}function N(){let e=process.argv.slice(2),t={host:"",pluginName:"",hostName:""};for(let r=0;r<e.length;r++)switch(e[r]){case"--host":t.host=e[++r];break;case"--plugin-name":t.pluginName=e[++r];break;case"--host-name":t.hostName=e[++r];break;case"--help":console.log(`
CodePlugin Update CLI

Updates this plugin via the host's own plugin manager (marketplace refresh +
scoped update), looking up the installed marketplace/scope instead of
guessing them.

Usage: node pmap-update.js --host <claude|codex|cursor> --plugin-name <name> --host-name <label>

Output: JSON to stdout with a \`display\` field of ready-to-show markdown.
`),process.exit(0)}return t}function l(e,t,r,s){e.success=!1,e.status="error",e.error=t,e.errorCode=r,e.display=s??`\u274C **Update failed** \u2014 ${t}`,console.log(JSON.stringify(e,null,2)),process.exit(r)}function g(e,t){let r=(0,k.spawnSync)((0,$.b)(e),t,{encoding:"utf-8"});if(r.error)return{code:1,output:`Could not run \`${e}\`: ${r.error.message}`};let s=[r.stdout,r.stderr].filter(Boolean).join(`
`).trim();return{code:r.status??1,output:s}}function y(e,t,r,s){let a=g(e,["plugin","list","--json"]);a.code!==0&&l(s,`\`${e} plugin list --json\` failed: ${a.output}`,4);let o;try{o=t.parseList(JSON.parse(a.output))}catch(i){l(s,`\`${e} plugin list --json\` returned unusable output (${i.message}): ${a.output}`,4)}let c=`${r}@`,u=o.find(i=>i.id?.startsWith(c));if(!u){let i=o.map(n=>n.id).join(", ")||"(none)",p=t.hasScopes?" across every scope":"";l(s,`"${r}" is not currently installed${t.hasScopes?" under any scope":""}.`,2,`\u274C **"${r}" isn't installed** \u2014 checked \`${e} plugin list\`${p} and found no match.

Currently installed: ${i}

If it's installed under a different name/marketplace, update it directly with that host's plugin manager. Otherwise install it first: \`${t.installHint(r)}\`.`)}return u}function j(e,t){return{success:!0,status:"manual",display:`**${t} has no marketplace or update command** \u2014 there's nothing to run automatically.

Rebuild the plugin from source (\`yarn build\` in plugins) or pull the latest release, then re-copy it over the local install:

\`\`\`bash
cp -r ${e} ~/.cursor/plugins/local/${e}
\`\`\`

Then restart ${t}.`}}function O(){let{host:e,pluginName:t,hostName:r}=N(),s={success:!1};(!e||!t||!r)&&l(s,"Missing required --host, --plugin-name, or --host-name.",4),e==="cursor"&&(console.log(JSON.stringify(j(t,r),null,2)),process.exit(0));let a=m[e];a||l(s,`Unsupported host "${e}" \u2014 expected claude, codex, or cursor.`,4);let o=y(e,a,t,s),c=o.id.split("@")[1];s.oldVersion=o.version;let u=a.refreshArgs(o,c);if(u){let n=g(e,u);n.code!==0&&l(s,`marketplace refresh failed: ${n.output}`,1,`\u274C **Marketplace refresh failed** for \`${c}\`:

\`\`\`
${n.output}
\`\`\``)}let i=g(e,a.applyArgs(o));if(i.code!==0){let n=o.scope?` (scope: ${o.scope})`:"";l(s,`plugin update failed: ${i.output}`,3,`\u274C **Update failed** for \`${t}\`${n}:

\`\`\`
${i.output}
\`\`\``)}let p=y(e,a,t,s);s.newVersion=p.version,s.success=!0,p.version!==o.version?(s.status="updated",s.display=`\u2705 **Updated \`${t}\`: ${o.version} \u2192 ${p.version}.**

Restart ${r} to load it.`):(s.status="already-latest",s.display=`\u2705 **\`${t}\` is already on the latest version (${o.version}).**`),console.log(JSON.stringify(s,null,2)),process.exit(0)}typeof h.a<"u"&&typeof module<"u"&&h.a.main===module&&O();0&&(module.exports={HOST_ADAPTERS});
