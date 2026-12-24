import {readFileSync as read,writeFileSync as write,cpSync,mkdirSync,existsSync,rmSync} from 'node:fs';
const src=n=>read('public/'+n+'.js','utf8');
function cut(n,a,b){
 const s=src(n),i=s.indexOf(a),j=s.indexOf(b,i+1);
 if(i<0||j<=i)throw Error('Missing shared block '+a);
 return s.slice(i,j)
}
// Compile shared game rules without DOM startup or evaluating received code.
const shared=[
 cut('paths','const paths5','function ability5'),src('dao'),cut('character','const slots','function stats()'),
 cut('character','function stacks','function tile'),cut('character','function weak','function hubAction'),
 cut('idle','function daily','let pulseAt'),cut('idle','const gifts','const realms'),
 src('tower'),src('fight'),src('sim')
].join('\n');
const hub=cut('character',' let s=state,g=s.gear',' mark();update(true);renderHub()').replace("$('#result').textContent='Túi đầy. Hãy mặc hoặc tách trang bị trước.';return","return 'Túi đầy'");
const forge=cut('cultivation'," else if(a==='equip')"," if(changed){mark()");
const idle=cut('idle'," if(a.startsWith('mission'))"," mark();update(true);paint();");
const core=read('server/game.js','utf8').replace('/*RULES*/',()=>shared).replace('/*HUB*/',()=>hub).replace('/*FORGE*/',()=>forge).replace('/*IDLE*/',()=>idle);
const worker=core+'\n'+read('server/worker.js','utf8').replace('/*HTML*/',()=>JSON.stringify(read('public/index.html','utf8')));
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/server',{recursive:true});
cpSync('public','dist/client',{recursive:true});
cpSync('drizzle','dist/.openai/drizzle',{recursive:true});
if(existsSync('.openai/hosting.json'))cpSync('.openai/hosting.json','dist/.openai/hosting.json');
write('dist/server/index.js',worker);
