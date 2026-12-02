/* Deterministic CMS tests. All GitHub calls and directory writes use in-memory fixtures. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const data=JSON.parse(read('assets/js/data/content.json'));
const storage=new Map();
let simulated;
const sandbox={window:{},URL,TextEncoder,TextDecoder,Uint8Array,Map,Set,Object,JSON,Blob,crypto:crypto.webcrypto,AbortController,setTimeout,clearTimeout,btoa,atob,sessionStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)},fetch:(...args)=>simulated(...args)};
for(const file of ['content-model','admin-repository'])vm.runInNewContext(read(`assets/js/${file}.js`),sandbox);
const M=sandbox.window.PortfolioContentModel,R=sandbox.window.PortfolioCMSRepository;
const json=value=>JSON.parse(JSON.stringify(value));
const roundTrip={window:{}};
for(const [file,code] of M.serializeAll(data))if(file.endsWith('.js'))vm.runInNewContext(code,roundTrip,{filename:file});
assert.deepStrictEqual(json(roundTrip.window.PORTFOLIO_DATA),data);
const legacy = json(data);
delete legacy.careerTimeline;
delete legacy.courses;
delete legacy.workshops;
for (const item of legacy.experience) delete item.id;
// Legacy snapshots identified workshops in the training array by their title prefix.
const legacyTraining = M.newItem('training');
const legacyWorkshop = M.newItem('workshops');
legacyWorkshop.title = M.bilingual('Workshop migrasi');
legacy.training = [legacyTraining, legacyWorkshop];
delete legacy.ui.viewCourses;
M.validate(legacy);
assert.equal(legacy.careerTimeline.length, legacy.experience.length);
assert.equal(legacy.careerTimeline[0].experienceId, legacy.experience[0].id);
assert.deepStrictEqual(json(legacy.workshops), json([legacyWorkshop]));
assert.deepStrictEqual(json(legacy.training), json([legacyTraining]));
assert.equal(legacy.ui.viewCourses.en, 'View Courses ({count})');
const missingLink = json(data);
missingLink.careerTimeline[0].experienceId = 'missing';
assert.throws(() => M.validate(missingLink), /Pemetaan Career Timeline/);
const insecureCertificate = json(data);
insecureCertificate.training[0].certificateUrl = 'http://example.com/certificate';
assert.throws(() => M.validate(insecureCertificate), /URL HTTPS/);
const hostile=json(data);hostile.profile.bio.id='</script><img src=x onerror="alert(1)"> ` ${alert(1)} \\ Unicode 日本語';
const code=M.serializeSection('about',hostile);assert(!code.includes('</script>'));assert(!code.includes('<img'));
assert.throws(()=>M.validate(JSON.parse('{"__proto__":{}}')));
for(const unsafe of ['../x','assets/images/gallery/../../secret','assets/images/gallery/a.svg','assets/documents/private.pdf','assets/js/main.js'])assert.equal(M.allowedPath(unsafe),false);
assert(M.allowedPath('assets/images/gallery/normal-1.webp'));assert(M.allowedPath('assets/documents/cv.pdf'));
const initial=new Map([...M.serializeAll(data)].map(([file,text])=>[file,{text,sha:crypto.createHash('sha256').update(text).digest('hex')}]));
let fixtures,heads,calls,failPut,conflictAfterUploads;
function reset(){fixtures=new Map([['main',new Map(initial)]]);heads=new Map([['main','initial-head']]);calls=[];failPut=false;conflictAfterUploads=false;storage.set(R.TOKEN_KEY,crypto.randomUUID());}
const response=(status,value)=>({status,ok:status>=200&&status<300,json:async()=>value,blob:async()=>new Blob([value])});
simulated=async(url,options)=>{
  assert(url.startsWith('https://api.github.com/'));assert(options.headers.Authorization.startsWith('Bearer '));assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
  const endpoint=new URL(url);const route=endpoint.pathname;const body=options.body?JSON.parse(options.body):null;calls.push({method:options.method,path:route,body});
  if(route==='/user')return response(200,{login:'fixture-user'});
  if(route==='/repos/fixture-owner/portfolio')return response(200,{permissions:{push:true},archived:false});
  if(route.includes('/git/commits/'))return response(200,{tree:{sha:'root'}});
  if(route.includes('/git/trees/')){
    const treeName=route.split('/').at(-1);
    const files=fixtures.get('main');
    const trees={
      root:[{path:'assets',type:'tree',sha:'assets'}],
      assets:[{path:'images',type:'tree',sha:'images'},{path:'documents',type:'tree',sha:'documents'}],
      images:[{path:'gallery',type:'tree',sha:'gallery'}],
      gallery:[],
      documents:[{path:'cv.pdf',type:'blob',mode:'100644',sha:files.get('assets/documents/cv.pdf')?.sha}]
    };
    return response(200,{tree:trees[treeName],truncated:false});
  }
  if(route.includes('/git/ref/heads/'))return response(200,{object:{sha:heads.get(route.split('/heads/')[1])}});
  if(route.endsWith('/git/refs')&&options.method==='POST'){const branch=body.ref.replace('refs/heads/','');fixtures.set(branch,new Map(fixtures.get('main')));heads.set(branch,body.sha);return response(201,{});}
  if(route.includes('/git/refs/heads/')){const branch=route.split('/heads/')[1];if(options.method==='DELETE'){fixtures.delete(branch);heads.delete(branch);return response(204);}
    assert.equal(options.method,'PATCH');assert.equal(body.force,false);if(heads.get('main')!=='initial-head')return response(409,{});const staging=[...heads].find(([key,sha])=>key.startsWith('cms-publish-')&&sha===body.sha)?.[0];assert(staging);fixtures.set('main',new Map(fixtures.get(staging)));heads.set('main',body.sha);return response(200,{});}
  if(route.includes('/contents/')){const file=route.split('/contents/')[1];const branch=options.method==='PUT'?body.branch:endpoint.searchParams.get('ref');const files=fixtures.get(branch);const previous=files.get(file);
    if(options.method==='GET')return previous?response(200,{sha:previous.sha,encoding:'base64',content:Buffer.from(previous.text).toString('base64')}):response(404,{});
    assert.equal(options.method,'PUT');assert(branch.startsWith('cms-publish-'));assert.equal(body.sha,previous?.sha);if(failPut)return response(403,{});
    const decoded=Buffer.from(body.content,'base64');const text=decoded.toString('utf8');const sha=crypto.createHash('sha256').update(decoded).digest('hex');files.set(file,{text,sha});heads.set(branch,sha);if(conflictAfterUploads)heads.set('main','external-change');return response(200,{content:{sha},commit:{sha}});
  }
  throw Error('Unexpected fixture endpoint: '+route);
};
async function run(){
  reset();let client=R.github({owner:'fixture-owner',repo:'portfolio',branch:'main'});const connected=await client.connect();assert.deepStrictEqual(json(connected.data),data);
  assert.equal([...heads.keys()].length,1,'Login probe should be cleaned');
  const edited=json(data);edited.profile.bio.id='CMS round-trip é 日本語';let result=await client.publish(M.serializeAll(edited));assert.equal(result.count,2);assert.equal([...heads.keys()].length,1);assert.equal(JSON.parse(fixtures.get('main').get(M.contentPath).text).profile.bio.id,edited.profile.bio.id);
  assert.equal(calls.filter(call=>call.method==='PATCH').length,1,'One atomic target ref update');
  reset();fixtures.get('main').set('assets/documents/cv.pdf',{text:'old PDF',sha:'old-cv'});
  client=R.github({owner:'fixture-owner',repo:'portfolio',branch:'main'});await client.connect();
  const newImage='assets/images/gallery/new-image.webp';
  result=await client.publish(new Map([[newImage,new Uint8Array([1,2,3])],['assets/documents/cv.pdf',new Uint8Array([4,5,6])]]));
  assert.equal(result.count,2);
  assert(!calls.some(call=>call.method==='GET'&&call.path.endsWith(newImage)),'New assets should not produce a 404 during publish');
  assert.equal(calls.find(call=>call.method==='PUT'&&call.path.endsWith('/cv.pdf')).body.sha,'old-cv');
  reset();client=R.github({owner:'fixture-owner',repo:'portfolio',branch:'main'});await client.connect();heads.set('main','external-change');await assert.rejects(()=>client.publish(M.serializeAll(edited)),/Branch telah berubah/);assert.equal(calls.filter(call=>call.method==='PUT').length,0);
  reset();client=R.github({owner:'fixture-owner',repo:'portfolio',branch:'main'});await client.connect();failPut=true;await assert.rejects(()=>client.publish(M.serializeAll(edited)),/Akses ditolak/);assert.equal(heads.get('main'),'initial-head');assert.equal([...heads.keys()].length,1);
  reset();client=R.github({owner:'fixture-owner',repo:'portfolio',branch:'main'});await client.connect();conflictAfterUploads=true;await assert.rejects(()=>client.publish(M.serializeAll(edited)),/Branch tujuan berubah/);assert.equal(calls.filter(call=>call.method==='PATCH').length,0);assert.equal([...heads.keys()].length,1);
  storage.clear();await assert.rejects(()=>client.connect(),/Sesi berakhir/);
  const disk=new Map([...M.serializeAll(data)]);const handles={name:'in-memory-project',async getDirectoryHandle(name){return directory(name);}};
  function directory(prefix){return{async getDirectoryHandle(name){return directory(prefix+'/'+name);},async getFileHandle(name){const key=prefix+'/'+name;return{async getFile(){if(!disk.has(key))throw Error('missing');return{text:async()=>disk.get(key)};},async createWritable(){let pending;return{async write(value){pending=value;},async close(){disk.set(key,pending);},async abort(){}};}};}};}
  const local=await R.local(handles);result=await local.publish(M.serializeAll(edited));assert.equal(result.count,2);assert.equal(JSON.parse(disk.get(M.contentPath)).profile.bio.id,edited.profile.bio.id);
  disk.set('assets/js/data/about.js','changed outside CMS');await assert.rejects(()=>local.publish(M.serializeAll(data)),/File lokal berubah/);
  console.log('PASS CMS: 9-module JSON round-trip, hostile-text serialization, path validation, write probe/cleanup, atomic publish, branch conflicts, denied writes, token removal, local save/conflict. All API/filesystem writes mocked.');
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});
