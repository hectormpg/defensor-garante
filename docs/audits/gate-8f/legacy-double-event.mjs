import { build } from 'vite';
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2] ?? 'C:/Desarrollo/Defensor_gmni_reference');
const head=execFileSync('git',['-c','safe.directory='+root.replaceAll('\\','/'),'-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.equal(head,'a46623138de15472696a136cbb27c464b780a501');
const viewer=path.join(root,'src/components/DocumentViewer.tsx').replaceAll('\\','/');
const field=path.join(root,'src/components/DocumentFieldInteractive.tsx');
const names=new Set();
for(const f of [viewer,field]) for(const m of readFileSync(f,'utf8').matchAll(/import\s*\{([^}]+)\}\s*from\s*'lucide-react'/g)) for(const n of m[1].split(',').map(n=>n.trim()).filter(Boolean)) names.add(n);
const entry=`
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {DocumentViewer} from '${viewer}';
function Harness(){
 const [ids,setIds]=useState(new Set());
 return <DocumentViewer dossier={{id:'fixture',fields:[{id:'field',name:'Fixture',value:'Synthetic text',ruleId:'fixture'}],orderNumber:1,documentType:'Fixture',documentFolio:'fixture',title:'Fixture'}} redactedIds={ids} onToggleField={id=>{window.calls.push(id);setIds(prev=>{const next=new Set(prev);if(next.has(id))next.delete(id);else next.add(id);return next;});}} isSubmitted={false} evaluation={null} onSelectFieldForExplanation={()=>{}} />;
}
window.calls=[];createRoot(document.getElementById('root')).render(<Harness/>);
`;
const result=await build({configFile:false,define:{'process.env.NODE_ENV':JSON.stringify('production')},resolve:{alias:{'react-dom/client':path.resolve('node_modules/react-dom/client.js'),react:path.resolve('node_modules/react')}},build:{write:false,lib:{entry:'legacy-fixture.tsx',formats:['iife'],name:'LegacyFixture'}},plugins:[{name:'presentation-only-stubs',resolveId(id){if(id.endsWith('legacy-fixture.tsx'))return '\0legacy-fixture.tsx';if(/lucide-react|domain\/assetRegistry|knowledge\/rules/.test(id))return '\0fixture:'+id;},load(id){if(id==='\0legacy-fixture.tsx')return entry;if(!id.startsWith('\0fixture:'))return;const a={path:id.slice(9)};return a.path==='lucide-react'?[...names].map(n=>'export const '+n+'=()=>null;').join('\n'):a.path.includes('assetRegistry')?'export const preloadDocumentAssets=()=>{};export const DOCUMENT_ASSET_REGISTRY={};export const getDocumentAsset=()=>null;':'export const getSemanticRedactionLabel=()=>"campo";';
}}]});
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',error=>console.error(error));
 await page.setContent('<div id="root"></div>');
 await page.addScriptTag({content:(Array.isArray(result)?result[0]:result).output.find(item=>item.type==='chunk').code});
 const button=page.locator('[data-field-id="field"]');
 await button.click();
 await page.waitForTimeout(100);
 const calls=await page.evaluate(()=>window.calls);
 assert.deepEqual(calls,['field','field']);
 console.log(JSON.stringify({originalHead:head,fixture:'unmodified DocumentViewer + DocumentFieldInteractive; icons/assets/rules stubbed',gesture:'one primary mouse click',toggleCalls:calls.length,defectReproduced:true}));
}finally{await browser.close();}
