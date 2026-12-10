'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
new Function(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'));
new Function(fs.readFileSync(path.join(__dirname,'../calc-engine.js'),'utf8'));
const page=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.ok(page.indexOf('calc-engine.js')<page.indexOf('app.js'),'calculation engine must load before app');
assert.equal([...page.matchAll(/data-stage="[^"]+"/g)].length,7,'home page must have seven ordered construction stages');
const toolButtons=[...page.matchAll(/<button class="tool[^"]*" data-tool="([^"]+)"/g)];
assert.equal(toolButtons.length,13,'all thirteen calculator tools must be visible in the grouped home page');
assert.equal(new Set(toolButtons.map(x=>x[1])).size,13,'calculator tool IDs must be unique');
assert.equal([...page.matchAll(/<span class="tool-icon"><svg/g)].length,13,'each calculator tool must have a dedicated icon');
assert.equal([...page.matchAll(/<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">/g)].length,13,'decorative tool icons must be hidden from assistive technology');

const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
assert.ok(sw.includes('./calc-engine.js'),'offline cache must include calculation engine');
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const toolIds=[...page.matchAll(/data-tool="([^"]+)"/g)].map(x=>x[1]);
const defaultsStart=app.indexOf('const fieldDefaults={');
const specsStart=app.indexOf('const specs={');
const defaultsBlock=app.slice(defaultsStart,app.indexOf('\\nfunction stageOptions',defaultsStart));
const specsBlock=app.slice(specsStart,app.indexOf('\\nconst fieldDefaults=',specsStart));
assert.ok(defaultsStart>=0&&specsStart>=0&&defaultsBlock.length>0&&specsBlock.length>0,'all calculator definitions must exist');
for(const id of toolIds){
  assert.ok(defaultsBlock.includes(id+':['),'missing input fields for icon '+id);
  assert.ok(specsBlock.includes(id+':{'),'missing calculation for icon '+id);
}
assert.ok(app.includes('function breakdownText('),'every calculator must provide a visible calculation breakdown');
assert.ok(app.includes("tool==='foundations'?concreteBase*(1+vals.concreteWaste/100)"),'foundation concrete waste must be included with reinforcement');
const C=require('../calc-engine.js');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t, a+' != '+b);
near(C.prismVolume(2,3,.2,4),4.8);const excavation=C.excavationTakeoff(2,3,1,2,3);near(excavation.excavationM3,12);near(excavation.backfillM3,9);const ribbed=C.ribbedSlabTakeoff(5,4,.25,.06,.12,10,1);near(ribbed.volume,5*4*.06+10*5*.12*(.25-.06));assert.throws(()=>C.ribbedSlabTakeoff(5,1,.25,.06,.12,10,1),'rib widths cannot exceed slab width');
const stair=C.stairTakeoff({width:1,rise:2.8,going:.28,steps:10,waist:.15,landing:1.2,count:1});
near(stair.volume,1*Math.hypot(2.8,2.8)*.15+1*2.8*2.8/2+1*1.2*.15);near(stair.waistVolume,Math.hypot(2.8,2.8)*.15);near(stair.stepsVolume,2.8*2.8/2);near(stair.landingVolume,1.2*.15);assert.equal('formwork' in stair,false);
const wall=C.wallTakeoff({length:5,height:3,openings:2,wallDepth:.2,brickL:.3,brickH:.2,brickD:.1,joint:.01,waste:5});
near(wall.netArea,13);
assert.equal(wall.bricks,210);
near(wall.mortarVolume,13*.2-wall.theoreticalBricks*.3*.2*.1);assert.throws(()=>C.wallTakeoff({length:5,height:3,wallDepth:.08,brickL:.3,brickH:.2,brickD:.1,joint:.01}));assert.throws(()=>C.wallTakeoff({length:5,height:3,wallDepth:-.2,brickL:.3,brickH:.2,brickD:-.1,joint:.01}));assert.throws(()=>C.wallTakeoff({length:5,height:3,wallDepth:.2,brickL:.3,brickH:.2,brickD:.1,joint:.2}));
near(C.barMassKg(12,10),Math.PI*144/4*.00785*10);near(C.tieCutLength(.3,.5,3,8,24),1.568);
near(C.tieCutLength(.3,.5,3,8,24),1.568);assert.throws(()=>C.tieCutLength(.1,.1,5,12,20));const ties=C.countTies(1.2,15);
assert.equal(ties.count,9); near(ties.actualSpacingCm,15);
const sharedTies=C.countTies(1.2,15,true);
assert.equal(sharedTies.baseCount,9); assert.equal(sharedTies.count,8); near(sharedTies.actualSpacingCm,15);
const ties2=C.countTies(1.25,15);
assert.equal(ties2.count,10); assert.ok(ties2.actualSpacingCm<=15);
const plan=C.cutPlan([7,5,4,4],12);
assert.equal(plan.bars,2); near(plan.requiredM,20); near(plan.offcutTotalM,4);assert.deepEqual(plan.barLoadsM,[12,8]);const stringPlan=C.cutPlan(['7','5','4','4'],'12');near(stringPlan.requiredM,20);assert.equal(stringPlan.bars,2);
const finish=C.finishTakeoff({area:10,tileL:.5,tileW:.5,waste:10,coats:2,coverage:8,plasterThickness:1.5});
assert.equal(finish.tiles,44); near(finish.paintLitres,2.5); near(finish.plasterM3,.15);
near(C.laborCost(2,500,3),3000);const drainage=C.drainageTakeoff(20,2,10);near(drainage.totalLength,22);near(drainage.dropM,.4);const networks=C.networkTakeoff(30,40,5);near(networks.pipeM,31.5);near(networks.cableM,42);
assert.throws(()=>C.wallTakeoff({length:2,height:2,openings:5,brickL:.3,brickH:.2}));
assert.throws(()=>C.cutPlan([13],12));assert.throws(()=>C.cutPlan(Array(10001).fill(1),12));assert.throws(()=>C.prismVolume(2,3,.2,1.5));assert.throws(()=>C.stairTakeoff({width:1,rise:2,going:.3,steps:8,waist:.15,count:1.5}));assert.throws(()=>C.finishTakeoff({area:5,coats:1.5,coverage:8}));
const costFn=app.slice(app.indexOf('function calculateCost('),app.indexOf('\nfunction stageOptions'));
assert.ok(costFn.includes('if(!Number.isFinite(quantity)||quantity<=0)continue'),'zero or unavailable quantities must not require a unit price');
assert.ok(costFn.includes("unit:'bars'"),'reinforcement must be costed by commercial bars');
assert.ok(costFn.includes("kind==='foundations'&&d[0]==='concrete'?(out.extra2Label==='concreteVolume'?out.extra2:out.main):out[d[2]]"),'foundation concrete cost must use total concrete volume, not waste volume alone');
assert.ok(app.includes("price-bar-'+p.diameter"),'reinforcement prices must be separated by diameter');
assert.ok(app.includes("t('projectCost')"),'saved projects must display total cost');
assert.ok(app.includes("c.label+': '+fmt(c.quantity)+' × '+fmt(c.unitPrice)+' = '+fmt(c.amount)"),'saved project details must show cost line breakdown');
assert.ok(!/foundations:\[\['concrete'[^\n]*priceSteel/.test(app),'foundation steel must not be priced by kilogram');
console.log('3R-CALCULE calculation tests: PASS');

assert.equal([...page.matchAll(/id="stage-(prep|foundation|structure|masonry|technical|finishing|management)"/g)].length,7,'each construction stage must have a unique navigation target');
assert.equal([...page.matchAll(/class="stage-nav"/g)].length,1,'home page must provide one stage navigation bar');
for(const id of ['prep','foundation','structure','masonry','technical','finishing','management']){
  assert.ok(page.includes('href="#stage-'+id+'"'),'missing quick navigation link for '+id);
}
