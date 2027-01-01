'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
new Function(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'));
new Function(fs.readFileSync(path.join(__dirname,'../calc-engine.js'),'utf8'));
const page=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.ok(page.indexOf('calc-engine.js')<page.indexOf('app.js'),'calculation engine must load before app');
const css=fs.readFileSync(path.join(__dirname,'../style.css'),'utf8');
assert.ok(css.includes('.rebar-editor{'),'reinforcement editor must have a distinct visual section');
assert.ok(css.includes('.rebar-row{'),'each reinforcement row must be visually grouped');
assert.ok(css.includes('.price-panel{'),'unit prices must be visually separated from quantities');
assert.ok(css.includes('@media(max-width:650px){')&&css.includes('.workspace-card{padding:14px}'),'calculator workspace must have a mobile layout');
assert.ok(css.includes('.fields>.field{'),'calculator input fields must have consistent visual grouping');
assert.equal([...page.matchAll(/data-stage="[^"]+"/g)].length,7,'home page must have seven ordered construction stages');
assert.equal([...page.matchAll(/class="tool-group-head" role="button" tabindex="0"/g)].length,7,'each construction category must be an accessible home-page entry');
assert.equal([...page.matchAll(/class="stage-icon stage-icon-(prep|foundation|structure|masonry|technical|finishing|management)"/g)].length,7,'each home stage must have its own vivid SVG icon');

const toolButtons=[...page.matchAll(/<button class="tool[^"]*" data-tool="([^"]+)"/g)];
assert.equal(toolButtons.length,14,'all fourteen calculator tools must be visible in the grouped home page');
assert.equal(new Set(toolButtons.map(x=>x[1])).size,14,'calculator tool IDs must be unique');
assert.equal([...page.matchAll(/<span class="tool-icon"><svg/g)].length,14,'each calculator tool must have a dedicated icon');
assert.equal([...page.matchAll(/<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">/g)].length,14,'decorative tool icons must be hidden from assistive technology');

const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
assert.ok(sw.includes('./calc-engine.js'),'offline cache must include calculation engine');
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
assert.ok(app.includes('function simplifyCalculatorInputs()')&&app.includes('advancedKeys')&&app.includes("root.appendChild(details)"),'calculator forms must place optional technical inputs and reinforcement editors behind a progressive-disclosure panel');
assert.ok(app.includes('foundation-rebar-tools')&&app.includes('foundation-connect-tools')&&!app.includes('foundation-connect-tools" open'),'numbered footing reinforcement and connection controls must be collapsed until requested');
assert.ok(css.includes('.foundation-number-panel>.project-grid-plan{order:2}')&&css.includes('.foundation-number-panel>.foundation-rebar-tools{order:4}'),'numbered footing plan must appear before optional editing tools');
assert.ok(page.includes('class="advanced-inputs position-advanced"')&&page.includes('class="project-samples-tools"'),'optional 3D coordinates and demo tools must not clutter the primary screens');
assert.ok(app.includes('class="grid-optional-settings"')&&app.includes('grid-optional-fields'),'default footing dimensions must be grouped as optional project setup settings');
assert.ok(app.includes('class="price-book-group" open')&&app.includes('Prix essentiels')&&app.includes('Prix du fer par diamètre'),'price book must show common material prices first and collapse supplementary prices');
assert.ok(css.includes('.advanced-inputs>summary')&&css.includes('.grid-optional-settings>summary')&&css.includes('@media(max-width:520px)'), 'progressive-disclosure controls must be visibly styled and responsive');

assert.ok(app.includes('const paths=[]')&&app.includes('last.ids[last.ids.length-1]===pair[0]')&&app.includes('next.connections.push(path)'),'consecutive numbered footing pairs must be merged into one continuous tie-beam path');
assert.ok(app.includes("path.ids.length>2")&&app.includes('قواعد المسار المستمر على نفس المنسوب'),'continuous tie-beam paths must validate the level of every footing');


// Numbered footing workflow: bulk boundary assignment and ordered connections use IDs.
const foundationParserStart=app.indexOf('function foundationNumberList(');
const foundationParserEnd=app.indexOf('\nfunction ',foundationParserStart+20);
assert.ok(foundationParserStart>=0&&foundationParserEnd>foundationParserStart,'numbered footing ID parser must exist');
const foundationNumberList=new Function(app.slice(foundationParserStart,foundationParserEnd)+'; return foundationNumberList;')();
assert.deepEqual(foundationNumberList('1.2.3.4',16),[1,2,3,4],'dot-separated IDs must support bulk boundary assignment');
assert.deepEqual(foundationNumberList('1-2-3-4',16),[1,2,3,4],'hyphen-separated IDs must preserve connection order');
assert.deepEqual(foundationNumberList('10-11-12',16),[10,11,12],'multi-digit footing IDs must remain intact when explicitly separated');
assert.equal(foundationNumberList('1.2.2.4',16),null,'duplicate footing IDs must be rejected');
assert.equal(foundationNumberList('1.2.17',16),null,'unknown footing IDs must be rejected');
assert.ok(app.includes('data-foundation-boundary')&&app.includes('data-foundation-connect')&&app.includes('data-foundation-layout-save'),'numbered footing panel must provide bulk boundary, connection, and save actions');
assert.ok(app.includes('data-foundation-no-axes')&&app.includes("p.workflowStage='foundation';activeProjectView='foundation'"),'numbered footing workflow must continue to foundations without requiring an axis grid');
assert.ok(app.includes("projectGridMarkup(p)+(p.grid?.x?.length&&p.grid?.y?.length?projectFoundationNumberMarkup(p):'')")&&css.includes('.project-workflow-mode>.project-grid-setup:not(.foundation-number-panel){display:none!important}'),'project setup must lead with site, axes, column and footing dimensions; numbered footing edits appear after grid save');
assert.ok(app.includes("next.foundations=next.foundations.map(f=>set.has(f.id)?{...f,boundary:mode}:f)"),'bulk boundary changes must affect only the selected footing IDs');
// Connection input now uses explicit table pairs; compact chain parsing is no longer required.
const numberedShapesStart=app.indexOf('function projectGridLinkedShapes(p,items,colors){');
const numberedShapesEnd=app.indexOf('\nfunction projectDrawing2DHtml(p){',numberedShapesStart);
const tieBeamSectionStart=app.indexOf('function projectTieBeamSection(p,a,b){');
const tieBeamSectionEnd=app.indexOf('\nfunction projectGridLinkedShapes(p,items,colors){',tieBeamSectionStart);
const numberedProjectTieBeamSection=new Function(app.slice(tieBeamSectionStart,tieBeamSectionEnd)+'; return projectTieBeamSection;')();
const numberedProjectGridLinkedShapes=new Function('projectTieBeamSection',app.slice(numberedShapesStart,numberedShapesEnd)+'; return projectGridLinkedShapes;')(numberedProjectTieBeamSection);
const numberedLayout={foundationLayout:{foundations:[1,2,3,4].map((id)=>({id,x:id*2,y:2,L:1.8,W:1.8,H:.5,boundary:'inside'})),connections:[{ids:[1,2,3,4],type:'strip',width:.3,height:.4}]}};
const numberedModel=numberedProjectGridLinkedShapes(numberedLayout,[],{foundations:'#8b9bb0',beam:'#3c91b8'});
assert.equal(numberedModel.shapes.filter(s=>s.item.gridKind==='foundation').length,4,'four numbered footings must be drawn independently');
assert.equal(numberedModel.shapes.filter(s=>s.item.gridKind==='strip').length,3,'a 1-2-3-4 continuous strip must create three consecutive segments');
assert.ok(numberedModel.shapes.filter(s=>s.item.gridKind==='strip').every(s=>Math.abs(s.z+.5)<1e-9&&Math.abs(s.L-2)<1e-9),'continuous footing segments must connect consecutive footing centers at the footing base elevation');
const tieBeamLayout={grid:{columnWidthM:.3,columnLengthM:.4},foundationLayout:{foundations:[
 {id:1,x:1.35,y:2.2,axisX:1,axisY:2,L:1.8,W:1.8,H:.5},
 {id:2,x:5.25,y:2.2,axisX:5,axisY:2,L:1.8,W:1.8,H:.5}
],connections:[{ids:[1,2],type:'tieBeam',width:.3,height:.65,levelDatum:'footing-bottom'}]}};
const tieBeamModel=numberedProjectGridLinkedShapes(tieBeamLayout,[],{foundations:'#8b9bb0',beam:'#3c91b8'});
const numberedTieBeam=tieBeamModel.shapes.find(s=>s.item.gridKind==='beam');
assert.ok(numberedTieBeam,'a numbered tie beam must be generated');
assert.ok(Math.abs(numberedTieBeam.z+.5)<1e-9,'tie-beam underside must match the footing underside elevation');
assert.ok(Math.abs(numberedTieBeam.H-.65)<1e-9,'tie-beam height is independent of footing thickness');
assert.ok(Math.abs(numberedTieBeam.L-4.3)<1e-9&&Math.abs((numberedTieBeam.x+numberedTieBeam.L/2)-3)<1e-9,'tie beam must run from the first outer column face to the second outer column face using fixed axes, regardless of shifted footing centres');
assert.ok(app.includes('sx0=ax+ux*trim,sy0=ay+uy*trim,ex0=bx-ux*trim,ey0=by-uy*trim'),'2D tie beam must extend from outer column face to outer column face');

assert.ok(app.includes('z:footing.z+footing.H')&&app.includes('const baseZ=beamTop!==null?beamTop:(neck?neck.z+neck.H:0);'),'foundation necks must start at the footing top, while main columns start at the top of linked ground beams when present');
assert.ok(app.includes("document.body.classList.add('home-categories-mode')")&&app.includes("document.body.classList.add('stage-detail-mode')"),'home must show category tiles and open a dedicated stage page');
assert.ok(!css.includes('.prices-mode .top,.prices-mode .bottom-nav'),'prices page must keep the bottom navigation visible');
assert.ok(css.includes('.prices-mode main{padding-top:12px!important;padding-bottom:calc(100px + env(safe-area-inset-bottom))!important}'),'prices page content must leave room for the fixed bottom navigation');
assert.ok(css.includes('.save-prices{width:100%;margin-top:16px;min-height:50px;background:linear-gradient(135deg,#ffd54a,#f5b800)!important;'),'save prices button must use a yellow high-contrast style');
assert.ok(page.includes('id="pricesBackHome"'),'prices page must include a dedicated home return button');
assert.ok(app.includes("back.onclick=showTools"),'prices page back button must return directly to the home categories');
assert.ok(css.includes('.prices-back{display:flex;')&&css.includes('touch-action:manipulation'),'prices back button must be visible and tappable');
assert.ok(app.includes("back.addEventListener('click'")&&app.includes("event.stopPropagation();showTools();"),'each dynamically created stage back button must own a direct click handler');
assert.ok(app.includes("target.prepend(back)"),'stage back button must be inserted before the stage content');
assert.ok(css.includes('.stage-back{position:relative;z-index:5;')&&css.includes('touch-action:manipulation'),'stage back button must remain visible and tappable on mobile');
assert.ok(css.includes('.home-categories-mode .tool-group-grid{display:none!important}')&&css.includes('.stage-detail-mode .tool-group-grid{display:grid}'),'home hides calculator tools until a category is opened');
assert.ok(app.includes("tieBar:\"الكادرات\""),'Arabic reinforcement UI must call ties Kader');
assert.ok(app.includes("tieRegionLength:'طول منطقة الكادرات (م)'"),'Arabic tie-zone label must use Kader');
assert.ok(app.includes("tieSpacing:'المسافة القصوى بين الكادرات (سم)'"),'Arabic spacing label must use Kader');
assert.ok(app.includes("tieCover:'غطاء الكادر (سم)'"),'Arabic cover label must use Kader');
assert.ok(app.includes("tieBar:'Cadres'"),'French reinforcement UI must use Cadre');
assert.ok(!app.includes('الكانات')&&!app.includes('كانات')&&!app.includes('الكانة')&&!app.includes('كانة'),'legacy Arabic tie terminology must not remain in the UI');
assert.ok(!app.includes("L’cadre")&&!app.includes("d’cadres"),'French Cadre labels must use correct grammar');
assert.ok(app.includes('volume calculé est celui d’un prisme rectangulaire')||app.includes('الحجم المحسوب متوازي مستطيلات فقط'),'foundation takeoff must disclose its rectangular-prism limitation');
assert.ok(app.includes('ما يتحققش من مقاومة القص أو التثبيت أو أطوال التراكب حسب الكود'),'beam and column takeoff must disclose missing structural checks');
assert.ok(app.includes('يُخصم 5 سم إجمالاً مرة واحدة من كل بُعد')&&app.includes('30×30 سم يصبح 25×25 سم')&&app.includes('ضلع الكادر الصغير'),'column large-cadre deduction must be 5 cm total per dimension (30x30 -> 25x25), and small-cadre geometry must be explained');
assert.ok(app.includes("cover.value='5'")&&app.includes("width-coverCm/100,height-coverCm/100"),'large column cadre must use the confirmed 5 cm total deduction on each concrete dimension');
assert.ok(app.includes('لا تترك امتداد الخطافات صفراً')&&app.includes('ne laissez pas les crochets à zéro'),'automatic tie cut length must require user-entered hook extensions in both languages');
assert.ok(app.includes("r.autoCutLength>0&&((tool==='column'&&r.kind==='tieSmall')||r.coverCm>0)&&r.hookExtensionsCm>0"),'automatic double-cadre small rows must not require a hidden cover field, while all tie rows still require hook extensions');
assert.ok(app.includes('لتجنب احتساب الخرسانة مرتين')&&app.includes('éviter les doubles comptages'),'beam and column takeoff must warn about concrete overlap double-counting');
assert.ok(app.includes('spacing.hidden=!tie'),'tie spacing input must be hidden for ordinary longitudinal bars');
assert.ok(app.includes("let wasTie=isTieKind(kind.value)" )&&app.includes("qty.value=isTie?'':String(tool==='foundations'?5:tool==='column'?8:2)"),'switching between cadre and longitudinal bar must reset quantity instead of reusing the auto-count');
assert.ok(app.includes("const concreteBase=tool==='beam'?vals.length*vals.width*vals.height*multiplier:tool==='column'?vals.length*vals.width*vals.height*multiplier"),'beam and column concrete quantities must multiply length × width × height and count exactly once');
assert.ok(app.includes("column:{unit:'kg',keys:['length','width','height','count']")&&app.includes("column:['elementStage','length','width','height','count','concreteWaste','concreteDeductionM3']"),'column inputs must be ordered and labeled as length, width, then height');
assert.ok(app.includes("if(tool==='column'&&(vals.length<=0||vals.width<=0||vals.height<=0"),'column validation must use length, width and height');
assert.ok(app.includes('const stockCuts=Array.isArray(r.stockCutLengths)&&r.stockCutLengths.length?r.stockCutLengths:[r.length],physicalPerBar=stockCuts.reduce((sum,x)=>sum+x,0),len=r.qty*physicalPerBar*multiplier'),'reinforcement weight and length must include every commercial cut segment and lap exactly once');
assert.ok(app.includes('allocateSavedRebar(p,record)')&&app.includes('rebarOffcutsByDiameter'),'saved project calculations must persist rebar remnants by diameter');
assert.ok(app.includes('const stockRows=rows.flatMap(row=>(Array.isArray(row.stockCutLengths)&&row.stockCutLengths.length?row.stockCutLengths:[row.length]).map(length=>({...row,length})))'),'saved project offcut allocation must consume all 12m segments of long beam bars');assert.ok(app.includes('physicalLength=stockCuts.reduce((sum,x)=>sum+x,0)')&&app.includes('spliceLapCount')&&app.includes('م تركيب + ')&&app.includes('m posé + ')&&app.includes('pieces*physicalLength'),'printable project rebar details must distinguish installed length from lap overlap and total the actual commercial cut lengths');assert.ok(app.includes('طول التركيب / تفاصيل القص')&&app.includes('إجمالي الحديد المقطوع'),'Arabic project report headings must clearly identify installed length and actual cut steel total');
assert.ok(app.includes('CalcEngine.allocateProjectRebar(stockRows,Number(record.vals.count||1),p.rebarOffcutsByDiameter||{})'),'saved reinforcement must use the validated atomic multi-diameter allocator');
assert.ok(app.includes('if(!save())')&&app.includes('p.items=previousItems'),'failed local storage writes must roll back saved project items and rebar stock');
assert.ok(app.includes('projectAllocation:true')&&app.includes('!out.projectAllocation'),'project stock reuse must price only newly purchased commercial bars, including when no new bar is needed');
assert.ok(app.includes('projectOffcutSummary(p)'),'saved projects must show remaining rebar stock');
assert.ok(app.includes('reinforcementRowsSummary=tool===\'foundations\'?\'\':rows.map'),'columns and beams must show each reinforcement row count, diameter, and unit cut length');
assert.ok(app.includes('CalcEngine.allocateProjectRebar(stockRows,Number(record.vals.count||1),p.rebarOffcutsByDiameter||{})'),'all reinforced elements must reuse and update project offcuts by diameter');
assert.ok(app.includes("' — عدد قضبان 12م التي يجب قصها: '")&&app.includes('offcutPiecesText(plan.offcutsM)'),'foundation result must show commercial 12m bar count and offcut piece counts with lengths');
assert.ok(app.includes('g.count+\' قطعة × \'+fmt(g.lengthM)+\'م\''),'project rebar stock must group offcuts by diameter, piece count, and length');


// Automatic A/B/C/D setback keeps column axes fixed and matches opposite sides.
const sideHelpersStart=app.indexOf('function projectFoundationAxis(');
const sideHelpersEnd=app.indexOf('\nfunction projectFoundationNumberMarkup(',sideHelpersStart);
assert.ok(sideHelpersStart>=0&&sideHelpersEnd>sideHelpersStart,'automatic footing side helpers must exist');
const sideHelpers=new Function(app.slice(sideHelpersStart,sideHelpersEnd)+'; return {projectFoundationAxis,projectFoundationSideIds,projectMoveFoundationSide,projectOppositeFoundationPairs};')();
const edgeFootings=[
 {id:1,x:2,y:13.5,axisX:2,axisY:14,L:1.8,W:1,H:.5},
 {id:2,x:8,y:13.5,axisX:8,axisY:14,L:1.8,W:1,H:.5},
 {id:3,x:2,y:.5,axisX:2,axisY:0,L:1.8,W:1,H:.5},
 {id:4,x:8,y:.5,axisX:8,axisY:0,L:1.8,W:1,H:.5}
];
assert.deepEqual(sideHelpers.projectFoundationSideIds(edgeFootings,'A'),[1,2],'A must identify the +Y/front row');
assert.deepEqual(sideHelpers.projectFoundationSideIds(edgeFootings,'B'),[3,4],'B must identify the -Y/rear row');
assert.deepEqual(sideHelpers.projectFoundationSideIds(edgeFootings,'C'),[2,4],'C must identify the +X/right row');
assert.deepEqual(sideHelpers.projectFoundationSideIds(edgeFootings,'D'),[1,3],'D must identify the -X/left row');
const movedA=sideHelpers.projectMoveFoundationSide(edgeFootings,'A',10,14);
assert.deepEqual(movedA.invalid,[],'front side foundations should fit within the plot');
assert.ok(movedA.foundations.filter(f=>[1,2].includes(f.id)).every(f=>Math.abs(f.axisY-14)<1e-9&&Math.abs(f.y-13.5)<1e-9),'moving side A must preserve column Y axes and place footing edges inside the front boundary');
assert.deepEqual(sideHelpers.projectOppositeFoundationPairs(movedA.foundations,'A').pairs,[[1,3],[2,4]],'A footings must pair with B footings on matching X axes');
assert.deepEqual(sideHelpers.projectOppositeFoundationPairs(edgeFootings,'C').pairs,[[4,3],[2,1]],'C footings must pair with D footings on matching Y axes');
assert.ok(app.includes('data-foundation-plan-svg')&&app.includes('data-foundation-drag')&&app.includes('finishFoundationDrag'),'foundation panel must support direct drag positioning of numbered footings');
assert.ok(app.includes('foundation-drag-hint')&&app.includes('fn-ox-')&&app.includes('data-foundation-layout-save'),'dragged footing offsets must be reviewable and explicitly saved');
assert.ok(app.includes('data-foundation-strip-add')&&app.includes('fn-strip-ids'),'user must be able to create a continuous footing from any ordered footing IDs');
assert.ok(app.includes('data-foundation-axis-x')&&app.includes('data-foundation-axis-y')&&app.includes('f.axisX=axisX;f.axisY=axisY'),'dragging must retain each column axis independently from its footing centre');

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
assert.ok(app.includes("voile:['length','height','width','count','voileOpenings','concreteWaste','concreteDeductionM3']"),'voile must have dedicated geometric inputs');
assert.ok(app.includes('noteVoile'),'voile calculation limitations must be disclosed');
assert.ok(app.includes('مساحة الفتحات في الفوال الواحد')&&app.includes('Surface des ouvertures par voile'),'voile openings input must be defined per repeated wall, matching quantity multiplication');
assert.ok(app.includes('function breakdownText('),'every calculator must provide a visible calculation breakdown');
assert.ok(app.includes("lang==='ar'?'طبقة الضغط: ':'Table de compression: '")&&app.includes("lang==='ar'?'الأعصاب: ':'Nervures: '") ,'ribbed slab volume breakdown must be localized in Arabic and French');
assert.ok(app.includes("lang==='ar'?'طبقة الضغط: ':'Table de compression: '")&&app.includes("lang==='ar'?'الأعصاب: ':'Nervures: '") ,'ribbed slab volume breakdown must be localized in Arabic and French');
assert.ok(app.includes('عرض النائمة × عدد الدرجات')&&app.includes('giron × nombre de marches'),'stair breakdown must show the full horizontal run used in the step volume');
assert.ok(app.includes("const concrete=['foundations','concrete','slab','stair','beam','column','voile'].includes(tool)?concreteBase*(1+vals.concreteWaste/100):concreteBase"),'foundation and voile concrete waste must be included with reinforcement');
const C=require('../calc-engine.js');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t, a+' != '+b);
near(C.prismVolume(2,3,.2,4),4.8);const concreteAdjustment=C.concreteVolumeTakeoff(10,1,5);assert.deepEqual(concreteAdjustment,{grossM3:10,deductionM3:1,netM3:9,wasteM3:.45,totalM3:9.45,wastePercent:5});assert.throws(()=>C.concreteVolumeTakeoff(10,10.1,0),'concrete overlap deduction cannot exceed gross volume');assert.throws(()=>C.concreteVolumeTakeoff(10,0,101),'concrete waste must stay within 0–100 percent');const excavation=C.excavationTakeoff(2,3,1,2,3);near(excavation.excavationM3,12);near(excavation.backfillM3,9);const ribbed=C.ribbedSlabTakeoff(5,4,.25,.06,.12,10,1);near(ribbed.volume,5*4*.06+10*5*.12*(.25-.06));const ribbedTwo=C.ribbedSlabTakeoff(5,4,.25,.06,.12,10,2);near(ribbedTwo.toppingVolume,2*5*4*.06);near(ribbedTwo.ribsVolume,2*10*5*.12*(.25-.06));near(ribbedTwo.volume,2*ribbed.volume);assert.throws(()=>C.ribbedSlabTakeoff(5,4,.25,.25,.12,10,1));assert.throws(()=>C.ribbedSlabTakeoff(5,4,.25,.06,.12,0,1));assert.throws(()=>C.ribbedSlabTakeoff(5,4,.25,.06,.12,10,1.5));assert.throws(()=>C.ribbedSlabTakeoff(5,1,.25,.06,.12,10,1),'rib widths cannot exceed slab width');
const voile=C.voileTakeoff(4,3,.2,2,1,5); near(voile.grossArea,12); near(voile.netArea,11); near(voile.netVolume,4.4); near(voile.concreteVolume,4.62); near(voile.wasteVolume,.22); assert.throws(()=>C.voileTakeoff(4,3,.2,1,12,0)); assert.throws(()=>C.voileTakeoff(4,3,.2,0,1,0)); assert.throws(()=>C.voileTakeoff(4,3,.2,1,1,101));
const stair=C.stairTakeoff({width:1,rise:2.8,going:.28,steps:10,waist:.15,landing:1.2,count:1});
near(stair.volume,1*Math.hypot(2.8,2.8)*.15+1*(.28*10)*2.8/2+1*1.2*.15);near(stair.waistVolume,Math.hypot(2.8,2.8)*.15);near(stair.stepsVolume,1*(.28*10)*2.8/2);near(stair.landingVolume,1.2*.15);const stairTwo=C.stairTakeoff({width:1.2,rise:3,going:.3,steps:10,waist:.18,landing:1.5,count:2});near(stairTwo.stepsVolume,2*1.2*(.3*10)*3/2);near(stairTwo.volume,2*(1.2*Math.hypot(3,3)*.18+1.2*(.3*10)*3/2+1.2*1.5*.18));assert.equal('formwork' in stair,false);
const wall=C.wallTakeoff({length:5,height:3,openings:2,wallDepth:.2,brickL:.3,brickH:.2,brickD:.1,joint:.01,waste:5});
near(wall.netArea,13);
assert.equal(wall.bricks,210);
near(wall.mortarVolume,13*.2-wall.theoreticalBricks*.3*.2*.1);assert.throws(()=>C.wallTakeoff({length:5,height:3,wallDepth:.08,brickL:.3,brickH:.2,brickD:.1,joint:.01}));assert.throws(()=>C.wallTakeoff({length:5,height:3,wallDepth:-.2,brickL:.3,brickH:.2,brickD:-.1,joint:.01}));assert.throws(()=>C.wallTakeoff({length:5,height:3,wallDepth:.2,brickL:.3,brickH:.2,brickD:.1,joint:.2}));
near(C.barMassKg(12,10),Math.PI*144/4*.00785*10);near(C.tieCutLength(.3,.5,3,8,24),1.568);assert.throws(()=>C.tieCutLength(.3,.5,3,8,0),'automatic tie cutting length must include a positive hook extension');assert.throws(()=>C.tieCutLength(.1,.1,5,12,20));const ties=C.countTies(1.2,15);
assert.equal(ties.count,9); near(ties.actualSpacingCm,15);
assert.throws(()=>C.countTies(10000,0.01),'tie count must be bounded');
assert.throws(()=>C.countTies(1,15,1),'shared boundary flag must be boolean');
const columnZones=C.columnTieZones(3);assert.deepEqual(columnZones.map(z=>z.key),['bottom','middle','top']);near(columnZones[0].lengthM,.8);near(columnZones[1].lengthM,1.4);near(columnZones[2].lengthM,.8);assert.deepEqual(columnZones.map(z=>z.count),[9,10,8]);assert.equal(columnZones.reduce((n,z)=>n+z.count,0),27,'3m column must have 27 unique cadre positions with each shared boundary counted exactly once');assert.deepEqual(columnZones.map(z=>z.spacingCm),[10,15,10]);assert.equal(columnZones[0].sharedBoundaryAlreadyCounted,false);assert.equal(columnZones[1].sharedBoundaryAlreadyCounted,true);assert.equal(columnZones[2].sharedBoundaryAlreadyCounted,true);assert.throws(()=>C.columnTieZones(1.75),'column must be tall enough for a distinct middle cadre zone');
const exactTies=C.countTies(1,20);assert.equal(exactTies.count,6);near(exactTies.actualSpacingCm,20);
const exactShared=C.countTies(1,20,true);assert.equal(exactShared.count,5);near(exactShared.actualSpacingCm,20);
const sharedTies=C.countTies(1.2,15,true);
assert.equal(sharedTies.baseCount,9); assert.equal(sharedTies.count,8); near(sharedTies.actualSpacingCm,15);
const ties2=C.countTies(1.25,15);
assert.equal(ties2.count,10); assert.ok(ties2.actualSpacingCm<=15);
const plan=C.cutPlan([7,5,4,4],12);assert.deepEqual(plan.barCutsM,[[7,5],[4,4]],'each 12m commercial bar must expose its exact cut pattern');
assert.equal(plan.bars,2); near(plan.requiredM,20); near(plan.offcutTotalM,4);assert.deepEqual(plan.barLoadsM,[12,8]);const stringPlan=C.cutPlan(['7','5','4','4'],'12');near(stringPlan.requiredM,20);assert.equal(stringPlan.bars,2);
assert.deepEqual(C.summarizeOffcuts(Array(20).fill(1)),[{lengthM:1,count:20}],'twenty one-metre offcuts must be tracked as twenty separate pieces');
assert.deepEqual(C.summarizeOffcuts([1,1,0.5,2,0.5]),[{lengthM:2,count:1},{lengthM:1,count:2},{lengthM:0.5,count:2}]);
assert.throws(()=>C.summarizeOffcuts([12]));
const multiDia=C.allocateProjectRebar([{diameter:12,qty:1,length:5},{diameter:10,qty:1,length:4}],2,{'12':[6],'10':[4,4]});
assert.equal(multiDia.allocations.length,2);
const dia12=multiDia.allocations.find(x=>x.diameter===12),dia10=multiDia.allocations.find(x=>x.diameter===10);
assert.equal(dia12.pieces,2);assert.equal(dia12.reusedOffcutCount,1);assert.equal(dia12.newBars,1);near(dia12.reusedLengthM,5);
assert.equal(dia10.pieces,2);assert.equal(dia10.reusedOffcutCount,2);assert.equal(dia10.newBars,0);near(dia10.reusedLengthM,8);
assert.deepEqual(multiDia.stockByDiameter['10'],[]);assert.deepEqual(multiDia.stockByDiameter['12'],[7,1]);
const originalStock={'12':[6],'10':[4,4]};
assert.throws(()=>C.allocateProjectRebar([{diameter:12,qty:1,length:5},{diameter:10,qty:1,length:13}],2,originalStock));
assert.deepEqual(originalStock,{'12':[6],'10':[4,4]},'failed multi-diameter allocation must not mutate project stock');
assert.throws(()=>C.allocateProjectRebar([{diameter:12,qty:6000,length:1}],2,{}),'total piece count must be bounded');
const projectCuts=C.allocateProjectCuts([5,4,4],12,[6,3]);
assert.equal(projectCuts.newBars,1);
assert.equal(projectCuts.reusedOffcutCount,1);
near(projectCuts.reusedLengthM,5);
assert.deepEqual(projectCuts.remainingOffcutsM,[4,3,1]);
assert.throws(()=>C.allocateProjectCuts([7],12,[13]));
assert.throws(()=>C.allocateProjectCuts([13],12,[6]));
const finish=C.finishTakeoff({area:10,tileL:.5,tileW:.5,waste:10,coats:2,coverage:8,plasterThickness:1.5});
assert.equal(finish.tiles,44); near(finish.paintLitres,2.5); near(finish.plasterM3,.15);
near(C.laborCost(2,500,3),3000);const drainage=C.drainageTakeoff(20,2,10);near(drainage.totalLength,22);near(drainage.dropM,.4);const networks=C.networkTakeoff(30,40,5);near(networks.pipeM,31.5);near(networks.cableM,42);assert.throws(()=>C.drainageTakeoff(0,2,0));assert.throws(()=>C.drainageTakeoff(20,0,0));assert.throws(()=>C.networkTakeoff(0,0,0));
assert.throws(()=>C.wallTakeoff({length:2,height:2,openings:5,brickL:.3,brickH:.2}));
assert.throws(()=>C.cutPlan([13],12));assert.throws(()=>C.cutPlan(Array(10001).fill(1),12));assert.throws(()=>C.prismVolume(2,3,.2,1.5));assert.throws(()=>C.stairTakeoff({width:1,rise:2,going:.3,steps:8,waist:.15,count:1.5}));assert.throws(()=>C.finishTakeoff({area:5,coats:1.5,coverage:8}));
const costFn=app.slice(app.indexOf('function calculateCost('),app.indexOf('\nfunction stageOptions'));
assert.ok(costFn.includes('String(raw).trim()'), 'numeric prices imported from backups must be accepted safely');
assert.ok(costFn.includes('if(!Number.isFinite(quantity)||quantity<=0)continue'),'zero or unavailable quantities must not require a unit price');
assert.ok(costFn.includes("unit:'bars'"),'reinforcement must be costed by commercial bars');
assert.ok(costFn.includes("kind==='foundations'&&d[0]==='concrete'?(out.extra2Label==='concreteVolume'?out.extra2:out.main):out[d[2]]"),'foundation concrete cost must use total concrete volume, not waste volume alone');
assert.ok(app.includes("price-bar-'+p.diameter"),'reinforcement prices must be separated by diameter');
const projectListFn=app.slice(app.indexOf('function renderProjects()'),app.indexOf('\nfunction esc(s)'));
assert.ok(projectListFn.includes('project-name-card')&&!projectListFn.includes("t('projectCost')")&&!projectListFn.includes('projectMaterialsMarkup'),'the home project list must show project names only, without calculation summaries');
assert.ok(app.includes('const costLines=(x.cost?.lines||[]).map(v=>'),'in-app project dossier must show cost line breakdown');
assert.ok(app.includes('function renderProjectDetail(index)'),'projects must open a dedicated full-detail dossier');
assert.ok(app.includes('projectMaterialsMarkup(p,index)')&&app.includes('projectBudgetMarkup(p,index)'),'project dossier must include material needs and budget details');
assert.ok(!/foundations:\[\['concrete'[^\n]*priceSteel/.test(app),'foundation steel must not be priced by kilogram');

const foundationColumn=C.foundationColumnTakeoff({lengthM:.3,widthM:.3,concreteHeightM:1.2,verticalBarLengthM:1.4,verticalBarsPerColumn:4,foundationCount:2,barDiameterMm:12,starterBendCm:70,tieDiameterMm:8,tieSpacingCm:15,tieCoverCm:3,tieHookExtensionsCm:24});assert.equal(foundationColumn.starterBarsPerColumn,4);assert.equal(foundationColumn.starterBarsTotal,8);near(foundationColumn.starterLengthM,2.1);assert.equal(foundationColumn.tiesPerColumn,9);assert.equal(foundationColumn.tiesTotal,18);near(foundationColumn.tieActualSpacingCm,15);near(foundationColumn.concretePerColumnM3,.108);near(foundationColumn.concreteTotalM3,.216);near(foundationColumn.tieLengthM,1.168);assert.throws(()=>C.foundationColumnTakeoff({lengthM:.3,widthM:.3,concreteHeightM:1.2,verticalBarLengthM:1.4,verticalBarsPerColumn:4,foundationCount:2,barDiameterMm:12,starterBendCm:70,tieDiameterMm:8,tieSpacingCm:0,tieCoverCm:3,tieHookExtensionsCm:24}));assert.throws(()=>C.foundationColumnTakeoff({lengthM:.3,widthM:.3,concreteHeightM:1.2,verticalBarLengthM:11.5,verticalBarsPerColumn:4,foundationCount:2,barDiameterMm:12,starterBendCm:70,tieDiameterMm:8,tieSpacingCm:15,tieCoverCm:3,tieHookExtensionsCm:24}));
const foundationGrid=C.foundationGridTakeoff(2,1.8,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,deductionCm:5,bendLengthCm:20});
assert.equal(foundationGrid.bars[0].qty,13);near(foundationGrid.bars[0].baseLength,1.95);near(foundationGrid.bars[0].length,2.35);near(foundationGrid.bars[0].hookLength,.4);near(foundationGrid.bars[0].actualSpacing,175/12);near(foundationGrid.bars[0].regionLength,1.75);near(foundationGrid.bars[1].actualSpacing,19.5);near(foundationGrid.bars[1].regionLength,1.95);
assert.equal(foundationGrid.bars[1].qty,11);near(foundationGrid.bars[1].baseLength,1.75);near(foundationGrid.bars[1].length,2.15);assert.equal(foundationGrid.totalPieces,24);
const twoFootings=C.foundationGridTakeoff(2,1.8,2,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,deductionCm:5,bendLengthCm:20});assert.equal(twoFootings.totalPieces,48);
const longStrip=C.foundationGridTakeoff(15,1.8,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,deductionCm:5,bendLengthCm:20,allowLap:true,lapLengthCm:60});assert.equal(longStrip.bars[0].cutLengths.length,2);near(longStrip.bars[0].cutLengths[0],12);near(longStrip.bars[0].cutLengths[1],3.95);near(longStrip.bars[0].installedLength,15.35);near(longStrip.bars[0].length,15.95);assert.equal(longStrip.bars[0].lapCount,1);assert.equal(longStrip.totalPieces,longStrip.bars[0].qty*2+longStrip.bars[1].qty);assert.throws(()=>C.foundationGridTakeoff(15,1.8,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,deductionCm:5,bendLengthCm:20,allowLap:true,lapLengthCm:0}));assert.throws(()=>C.foundationGridTakeoff(15,1.8,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,deductionCm:5,bendLengthCm:20,allowLap:false,lapLengthCm:60}));
assert.throws(()=>C.foundationGridTakeoff(2,1.8,1,{diameterX:12,diameterY:10,spacingXcm:0,spacingYcm:20}));
assert.throws(()=>C.foundationGridTakeoff(2,1.8,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,deductionCm:250}));
assert.ok(app.includes('foundationGridTakeoff'),'foundations must use automatic two-direction reinforcement takeoff');assert.ok(app.includes('foundationColumnTakeoff')&&app.includes('foundationColumnSummary'),'foundations must include pedestal starter bars, ties and concrete');assert.ok(app.includes('foundationStarterBend')&&app.includes("'70'"),'foundation starter bars must add the editable 70 cm bend');
assert.ok(app.includes("tool==='foundations'&&k==='foundationAxis'?")&&app.includes('option value="combined"')&&app.includes('option value="y"'),'foundation form must expose combined footings and the strip direction selector');
assert.ok(app.includes("combinedFooting:{tool:'foundations',view:'foundation',foundationType:'combined',foundationAxis:'x'}")&&app.includes("stripFootingY:{tool:'foundations',view:'foundation',foundationType:'strip',foundationAxis:'y'"),'foundation workflow must offer combined footings and strip footings across the building width');assert.ok(app.includes('<details class="foundation-add-menu"><summary class="primary">')&&app.includes('＋ إضافة قاعدة أو عنصر أساس')&&app.includes('data-project-calc="stripFootingY"'),'foundation choices must be grouped under one clear add-foundation control');
assert.ok(app.includes("const sync=()=>calculate()")&&app.includes("diaY.addEventListener('change',sync)")&&app.includes("spaceY.addEventListener('input',sync)"),'foundation reinforcement diameters and spacing must be independently editable in X and Y');
assert.ok(app.includes('coverDeductionCm')&&app.includes('bendLengthCm'),'foundation length deduction and bends must be explicit inputs');
assert.ok(app.includes('lapLengthCm')&&app.includes("allowLap:vals.foundationType==='strip'"),'long strip foundations must use a user-entered designed lap');
assert.ok(app.includes('foundationGridSummary'),'foundation result must report bar counts by direction');
assert.ok(app.includes('عدد القضبان في الأساس الواحد')&&app.includes('طول القضيب الواحد بعد الثنيات'),'foundation result must show integer bar count and unit cut length per foundation');
assert.ok(app.includes('كمية خرسانة الأساس الواحد')&&app.includes('كمية خرسانة كامل الأساسات'),'foundation result must show concrete volume per foundation and total');
assert.ok(app.includes('عدد قضبان 12م التي يجب قصها')&&app.includes('عدد القطع المتبقية من جميع عمليات القص'),'foundation result must show commercial 12m bars to cut and total leftover pieces');
assert.ok(app.includes('طول القضيب الواحد بعد الثنيات')&&app.includes('تقسيم القضيب الواحد للقص'),'foundation result must distinguish installed bar length from commercial cut segments');
assert.ok(app.includes("hints.join(tool==='foundations'?'\\n':' · ')"),'foundation result must display each quantity on a separate line');


assert.ok(app.includes("tool==='foundations'?fmt(out.extra2)+' m³'"),'foundation results must show concrete volume as the primary result');
assert.ok(!app.includes("كمية الحديد الإجمالية:"),'foundation results must not lead with decimal steel mass instead of workshop bar counts');
assert.ok(app.includes("foundations:['foundationType','foundationAxis','length','width','height','count','barDiameterX','barSpacingX','barDiameterY','barSpacingY','lapLengthCm','concreteWaste','concreteDeductionM3']")&&app.includes("const runIsY=vals.foundationAxis==='y'"),'foundation form must expose axis-specific inputs and calculate strip footings along either building axis');
assert.ok(app.includes("coverDeductionCm:5,bendLengthCm:20,lapLengthCm:0,concreteWaste:0"),'foundation agreed bend, deduction and lap defaults must be explicit');
assert.ok(app.includes('function renderPriceBook()')&&app.includes("$('#priceBookFields')")&&app.includes("closest('#savePriceBook')")&&app.includes("'priceCementBag'")&&app.includes("'priceSand'")&&app.includes("'priceGravel'")&&app.includes("'priceBlock20x30'")&&app.includes("'priceFormwork'")&&app.includes("'priceWaterproofing'"),'the separate reusable price book must cover common construction materials and allow editing');
assert.ok(app.includes("'حديد قطر Ø'+d+' — سعر القضيب 12 متر'")&&app.includes("'Fer Ø'+d+' — Prix de la barre 12 m'")&&app.includes("'price-bar-'+d"),'each saved rebar price field must display its own diameter and 12m bar label in Arabic and French');
assert.ok(app.includes("'price-bar-'+d"),'each rebar diameter must keep a distinct saved price key');
assert.ok(app.includes("document.addEventListener('click',event=>")&&app.includes("closest('#savePriceBook')")&&app.includes("status.textContent=t('pricesSaved')"),'price saving must use a resilient delegated click handler and show visible confirmation');
assert.ok(css.includes('.price-book-status{'),'saved prices must show an inline confirmation message');
assert.ok(app.includes("priceBook[d[1]]")&&app.includes("priceBook['price-bar-'+p.diameter]"),'all calculation costs must read saved prices from the central price book');
assert.ok(page.includes('id="pricesSection"')&&page.includes('id="navPrices"'),'the material price book must have its own navigation page');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must be bumped for the latest installed-app report and concrete updates');
assert.ok(page.includes('style.css?v=226'),'the installed app must request the versioned premium theme stylesheet');
assert.ok(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes("'./style.css?v=226'"),'offline app shell must precache the exact versioned stylesheet URL requested by the page');
assert.ok(css.includes('--lux-gold:#b18a43')&&css.includes('Enforce the charcoal + champagne-gold identity'),'the charcoal and gold theme must be enforced after all legacy styles');

assert.ok(app.includes("const stageIcons={setup:")&&app.includes('class="project-step-icon"'),'every project workflow stage must display a dedicated icon');
assert.ok(app.includes('data-project-step=')&&app.includes('aria-current=')&&app.includes("querySelectorAll('[data-project-step]')")&&app.includes('activeProjectView=b.dataset.projectStep'),'all project stages must render as accessible buttons and support stage navigation');
assert.ok(app.includes("const ready={setup:true,foundation:complete.setup,groundBeams:complete.foundation,columns:complete.groundBeams,stair:complete.columns,roof:complete.stair}"),'project calculations must still respect construction prerequisites');
assert.ok(css.includes('.project-step-icon svg')&&css.includes('.project-stage-lock'),'project stage icons and prerequisite messages must be styled');

assert.ok(app.includes('data-project-page-back')&&app.includes('data-project-lang')&&app.includes('function toggleLanguage()')&&app.includes('data-project-lang-3d'),'project pages must provide back navigation and Arabic/French switching, including the 3D page');
assert.ok(app.includes("dataset.projectPage=activeProjectView")&&css.includes('.project-workflow-mode>.project-grid-setup{display:none!important}')&&css.includes('.project-setup-mode>.project-workflow{display:none!important}')&&css.includes('.project-setup-mode>.project-grid-setup{display:block!important}')&&css.includes('#projectDetailOverview.project-setup-mode>.project-detail-toolbar')&&css.includes('#projectDetailOverview.project-setup-mode>.project-detail-section'),'axis setup must show only the plot form, and saved projects must open the separate calculation stages page');
assert.ok(app.includes("p.workflowStage='foundation';activeProjectView='foundation';renderProjectDetail(index)")&&app.includes("if(!xs||!ys||!section||"),'saving the plot with axis distribution and column section must open the foundation calculations page with the stage icons visible');
assert.ok(app.includes('data-project-delete=')&&app.includes('function deleteProject(index)')&&app.includes('const removed=projects.splice(index,1)[0]'),'project details and project list must share safe deletion of the selected project only');
assert.ok(app.includes('لا يمكن التراجع عن هذا الحذف')&&app.includes('if(!save()){projects.splice(index,0,removed);renderProjects();return;}'),'project deletion must require explicit confirmation and restore data if saving fails');
assert.ok(app.includes("showProjectList();")&&app.includes("renderProjects();window.scrollTo")&&css.includes('.project-delete-button'),'successful deletion must return to the refreshed project list and show a styled delete control');
assert.ok(app.includes('project-longpress-hint')&&app.includes('setTimeout(()=>{holdTimer=null;longPressed=true;')&&app.includes('deleteProject(Number(card.dataset.projectOpen))'),'holding a project card must request deletion after a long press');


assert.ok(app.includes('function foundationProjectSummary(p)'),'projects must aggregate all saved foundation calculations');
assert.ok(app.includes('total.concreteM3+=savedConcreteVolume(item)'),'foundation summary must sum concrete volume');
assert.ok(app.includes('total.weightKg+=Number(s.weightKg||0)'),'foundation summary must sum reinforcement mass');
assert.ok(app.includes('total.costDA+=Number(s.costDA??item.cost?.total??0)'),'foundation summary must sum saved costs');
assert.ok(app.includes('foundationProjectSummaryText(p)'),'foundation summary must remain available inside the opened project dossier');
assert.ok(css.includes('.foundation-summary{'),'foundation summary must have a distinct compact panel');

assert.ok(app.includes("localStorage.getItem('3r-prices')")&&app.includes("localStorage.setItem('3r-prices'"),'unit prices must persist locally between tools and sessions');
assert.ok(app.includes("prices:priceBook")&&app.includes("version:2"),'version 2 backups must include the saved unit price book');
assert.ok(app.includes("function printProjectReport(p)")&&app.includes("data-project-report")&&app.includes("data-project-report]"),'each opened project must offer a printable structured report');
assert.ok(app.includes('const concreteByTool=Object.values(items.reduce(')&&app.includes("Détail du béton par étape et élément")&&app.includes("تفصيل الخرسانة حسب المرحلة والعنصر")&&app.includes("x.stage||x.details?.elementStage||x.details?.foundationType||x.tool")&&app.includes("fmt(x.volume)+' m³</td>"),'printable project report must break concrete quantities down by structural element in Arabic and French');
assert.ok(app.includes("result:tool==='foundations'?fmt(o.extra2)+' m³'"),'saved foundation result must use concrete volume as its primary result');
assert.ok(app.includes("const runIsY=vals.foundationAxis==='y',runM=runIsY?vals.width:vals.length")&&app.includes("tooLongRun&&(vals.foundationType!=='strip'||vals.lapLengthCm<=0)")&&app.includes("installedCross>12+1e-9"),'foundation inputs must validate the selected strip axis and designed lap before calculating');
assert.ok(app.includes("let out;try{if(['foundations','beam','column','voile'].includes(tool))")&&app.includes("catch(error){invalid();return}if(['foundations','concrete','slab','stair','beam','column','voile'].includes(tool))")&&app.includes('if(!Number.isFinite(out.main))'),'calculation engine errors must become visible validation states, not uncaught UI exceptions');
assert.throws(()=>C.foundationGridTakeoff(13,1,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20}), 'isolated foundation bars longer than 12m must be rejected without a designed lap');
assert.throws(()=>C.foundationGridTakeoff(2,13,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,allowLap:true,lapLengthCm:60}), 'transverse bars cannot silently use the longitudinal strip lap');
assert.throws(()=>C.foundationGridTakeoff(2,1.8,10001,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20}), 'foundation quantity must remain bounded');
assert.ok(app.includes("['foundations','concrete','slab','stair'].includes(record.tool)&&o.label==='volume'"),'foundation, concrete, slab and stair volumes must be included while excavation is excluded from project concrete totals');
assert.ok(app.includes("if(!confirm(message))return;")&&app.includes("data-project-delete"),'deleting a project from its dossier must require explicit confirmation in the UI');
assert.ok(app.includes('function projectLedgerMarkup(p,projectIndex)')&&app.includes("data-del-item=\"'+projectIndex+':'+i+'\""),'projects must expose an individual saved-calculation ledger');
assert.ok(app.includes('function deleteSavedItem(projectIndex,itemIndex)')&&app.includes('stockBefore:allocations?stockBefore:null'),'individual rebar calculation deletion must restore its recorded pre-allocation stock snapshot');
assert.ok(app.includes('laterRebarExists')&&app.includes('stockHistoryRequired'),'deleting a rebar calculation must be blocked when later allocations or missing stock history make rollback unsafe');
assert.ok(app.includes("data-project-rename")&&app.includes("const name=prompt(t('nameProject'),project.name)"),'project names must remain editable inside the project dossier');
assert.ok(app.includes('const grouped=Object.values(items.reduce(')&&app.includes('groupedRows'),'project report must group costs and incomplete pricing by work item');
assert.ok(app.includes("function syncColumnMainBarLength()")&&app.includes("height+1.2"),'column main vertical bar length must automatically equal concrete height plus 1.20m');
assert.ok(app.includes("طول القضيب الطولي المحسوب (ارتفاع الخرسانة + 120 سم)")&&app.includes("ارتفاع العمود الخرساني (م)")&&app.includes("عرض العمود الخرساني (م)")&&app.includes("طول العمود الخرساني (م)"),'column form must clearly label concrete dimensions and the derived vertical bar length');
assert.ok(app.includes("syncColumnSmallTieDimensions();syncColumnMainBarLength();"),'column vertical bar length must refresh whenever concrete height changes');
console.log('3R-CALCULE calculation tests: PASS');

assert.equal([...page.matchAll(/id="stage-(prep|foundation|structure|masonry|technical|finishing|management)"/g)].length,7,'each construction stage must have a unique navigation target');
assert.equal([...page.matchAll(/class="stage-nav"/g)].length,1,'home page must provide one stage navigation bar');
for(const id of ['prep','foundation','structure','masonry','technical','finishing','management']){
  assert.ok(page.includes('href="#stage-'+id+'"'),'missing quick navigation link for '+id);
}

assert.ok(app.includes('function editSavedItem(projectIndex,itemIndex)'),'saved calculations must be editable from the project ledger');
assert.ok(app.includes('data-edit-item=')&&app.includes("root.querySelectorAll('[data-edit-item]')"),'project ledger must expose a working edit action');
assert.ok(app.includes('p.items[editingTarget.itemIndex]=savedItem'),'saving an edited calculation must replace the original record, not duplicate it');
assert.ok(app.includes("item.stockBefore||p.items.slice(0,itemIndex).some(x=>Array.isArray(x.rebarAllocation)"),'rebar edits must guard stock history and newer dependent allocations');
assert.ok(css.includes('.ledger-actions{')&&css.includes('.edit-mode-note{'),'edit actions and edit mode must be styled');

assert.ok(app.includes('function projectBudgetMarkup(p,i)'),'projects must show budget and actual expense summaries');
assert.ok(app.includes('function setProjectBudget(index)')&&app.includes('function addProjectExpense(index)'),'project budget and expense actions must be implemented');
assert.ok(app.includes('function deleteProjectExpense(index,itemIndex)'),'actual expenses must be individually removable');
assert.ok(app.includes('data-budget=')&&app.includes('data-expense-add=')&&app.includes('data-expense-del='),'budget controls must be wired in project cards');
assert.ok(app.includes('remainingBudget')&&app.includes('budgetUsed'),'budget metrics must be translated');
assert.ok(css.includes('.budget-metrics{')&&css.includes('.budget-track{'),'budget panel must be responsive and styled');

assert.ok(app.includes('function buildMaterialNeeds(record,allocations)'), 'saved calculations must produce structured material requirements');assert.ok(app.includes('let concrete=Number(out.concreteAdjustment?.totalM3||0);')&&app.includes('concreteM3:o.concreteAdjustment?.totalM3??'), 'every saved structural calculation must persist the same adjusted concrete volume in material needs and its summary, including beams and columns');
assert.ok(app.includes("if(tool==='slab')return v.elementStage==='ribbedSlabStage'?CalcEngine.ribbedSlabTakeoff(v.length,v.width,v.height,v.toppingThickness,v.ribWidth,v.ribCount,v.count).volume:CalcEngine.prismVolume(v.length,v.width,v.height,v.count)"),'legacy solid and ribbed slabs must both recalculate their concrete volumes using the saved slab type and dimensions');assert.ok(app.includes('function savedConcreteComponents(item)')&&app.includes("add('footing',footing);add('neck',neck);add('deduction',deduction);add('waste',adjustment.wasteM3)")&&app.includes('const concreteComponentRows=componentTotals.map'), 'project concrete report must break down footing bases, foundation necks, slab topping/ribs, stair components and concrete waste without double-counting');assert.ok(app.includes('في كادرات الأعمدة يبدأ مجموع امتداد الخطافين بـ15 سم قابلة للتعديل')&&app.includes('Pour les cadres de poteaux, la somme des deux crochets est initialisée à 15 cm et reste modifiable'),'column cadre hook defaults must be documented accurately in Arabic and French');assert.ok(app.includes('const cutEntries=Object.entries(cutRows[key]||{})')&&app.includes('تفصيل قص قضبان 12م'),'column reports must preserve exact 12m cut details for every reinforcement category');assert.ok(app.includes("concreteDeductionM3:'حجم التداخلات المخصومة في هذا الحساب فقط (م³)'")&&app.includes("concreteDeductionM3:'Volume des intersections à déduire pour ce calcul uniquement (m³)'"),'concrete overlap deductions must be explicitly scoped to the current calculation in Arabic and French');assert.ok(app.includes('لا تخصم نفس منطقة الالتقاء مرة أخرى في حساب عنصر آخر')&&app.includes('Ne déduisez pas la même jonction dans un autre élément'),'concrete guidance must warn against subtracting the same intersection twice across saved elements');assert.ok(app.includes("k==='concreteDeductionM3'?'0'")&&app.includes("'concreteDeductionM3']"),'concrete overlap deduction must default to zero and be included in saved calculation inputs');assert.ok(app.includes('function concreteGrossVolume(tool,v)')&&app.includes('function concreteAdjustmentFor(tool,v)')&&app.includes('CalcEngine.concreteVolumeTakeoff(gross,Number(v.concreteDeductionM3||0),waste)'),'saved concrete totals must consistently subtract overlaps before applying waste');assert.ok(app.includes("add('deduction',deduction)")&&app.includes("deduction:'خصم تداخلات الخرسانة'")&&app.includes("deduction:'Déduction des intersections'"),'printable concrete breakdown must show overlap deductions as a negative component');assert.ok(app.includes("if(Number(vals.concreteDeductionM3||0)>gross+1e-9)")&&app.includes("out.concreteAdjustment=adjustment"),'concrete deduction must be rejected when it exceeds the gross volume and applied to displayed results');assert.ok(app.includes("waste=['foundations','concrete','slab','stair','beam','column','voile'].includes(tool)?Number(v.concreteWaste||0):0")&&app.includes("k==='concreteWaste'?'0'")&&app.includes("slab:['elementStage','length','width','height','count','toppingThickness','ribWidth','ribCount','concreteWaste','concreteDeductionM3']")&&app.includes("stair:['width','rise','going','steps','waist','landing','count','concreteWaste','concreteDeductionM3']")&&app.includes("beam:['elementStage','length','width','height','count','concreteWaste','concreteDeductionM3']")&&app.includes("column:['elementStage','length','width','height','count','concreteWaste','concreteDeductionM3']"),'every structural concrete takeoff must expose an optional zero-default reserve and apply it after overlap deductions');assert.ok(app.includes("add('landing',x.landingVolume);add('deduction',deduction);add('waste',adjustment.wasteM3)")&&app.includes("add('base',adjustment.grossM3);add('deduction',deduction);add('waste',adjustment.wasteM3)"),'slab, stair, beam and column component reports must show the added concrete reserve separately');assert.ok(app.includes('ويمكن إدخال نسبة احتياط الخرسانة حسب ظروف الصب')&&app.includes('يمكن إدخال نسبة احتياط الخرسانة وخصم التداخلات')&&app.includes('Seules les intersections propres à ce calcul sont déduites, puis la réserve béton est ajoutée'),'concrete guidance must match the optional reserve and overlap-deduction controls');assert.ok(app.includes('function savedConcreteVolume(item)')&&app.includes("if(tool==='beam'||tool==='column')return CalcEngine.prismVolume(v.length,v.width,v.height,v.count)")&&app.includes("if(tool==='stair')return CalcEngine.stairTakeoff(v).volume")&&app.includes("if(tool==='voile')return CalcEngine.voileTakeoff(v.length,v.height,v.width,v.count,v.voileOpenings,0).netVolume"),'project concrete totals must recalculate beams, columns, stairs and voiles from saved dimensions when legacy summaries are missing');assert.ok(app.includes("Number(v.foundationColumnTakeoff?.concreteTotalM3||0)>0?Number(v.foundationColumnTakeoff.concreteTotalM3)")&&app.includes("total.concreteM3+=savedConcreteVolume(item)"),'legacy foundation reports and material needs must include saved foundation-neck concrete');assert.ok(app.includes("const totalConcrete=items.reduce((s,x)=>s+savedConcreteVolume(x),0)")&&app.includes("const concreteByTool=Object.values(items.reduce((acc,x)=>{const volume=savedConcreteVolume(x)"),'project report total and element-by-element concrete breakdown must use the same recalculated concrete volumes');
assert.ok(app.includes("if(tool==='foundations'){out={main:savedConcreteVolume(item),label:'volume'};}")&&app.includes("if(Array.isArray(item.materialNeeds)){const needs=item.materialNeeds.filter(n=>n.key!=='concrete:m3'),volume=savedConcreteVolume(item)"),'legacy material requirements must recalculate foundation concrete including saved necks and refresh old concrete entries');
assert.ok(app.includes('function projectMaterialTotals(p)'), 'project material requirements must aggregate saved calculations');
assert.ok(app.includes('function setMaterialPurchased(index,key)'), 'project material purchases must be editable');
assert.ok(app.includes('materialNeeds:buildMaterialNeeds(record,allocations)'), 'saved records must persist material requirements');
assert.ok(app.includes("concreteM3:o.concreteAdjustment?.totalM3??(o.extra2Label==='concreteVolume'?o.extra2:"), 'foundation concrete must be included in project concrete summary');
assert.ok(app.includes("add('rebar:'+x.diameter+':bar12'"), 'rebar requirements must be grouped by diameter and 12m commercial bars');
assert.ok(app.includes("data-material-buy"), 'project material table must expose purchase editing');
assert.ok(css.includes('.project-materials{')&&css.includes('.materials-table-wrap{'), 'material table must be responsive');
assert.ok(app.includes('const faceRecords=[]')&&app.includes('depthX>=0?{ids:[1,2,6,5]')&&app.includes('depthY>=0?{ids:[3,2,6,7]'),'3D concrete elements must render the two camera-facing adjacent sides as independently sortable prism faces');
assert.ok(app.includes('data-model-zoom=')&&app.includes('data-model-reset'),'3D model must provide zoom in, zoom out, and fit-to-view controls');
assert.ok(app.includes("modelViewMode='structure'")&&app.includes("data-model-view=\"structure\"")&&app.includes("k==='slab'&&!modelShowSlab")&&app.includes('data-model-slab'),'the default structural view must expose the frame without a roof slab and allow the slab to be toggled');
assert.ok(app.includes('data-model-view="interior"')&&app.includes("modelViewMode==='interior'")&&app.includes("!['slab','voile','strip','foundation','foundationNeck'].includes(k)"),'interior mode must remove the roof slab and rear enclosure to expose the inside frame');
assert.ok(app.includes('data-model-view="foundations"')&&app.includes("['foundation','foundationNeck','redress','strip'].includes(k)"),'foundation view must isolate footing and redressement connections');
assert.ok(app.includes('data-model-view="roof"')&&app.includes("['roofBeamStage','roofColumnStage','upperColumnStage','roofSlabStage','solidSlabStage','ribbedSlabStage'].includes(stage)"),'roof view must show the selected roof frame and its solid or ribbed covering slab');
assert.ok(app.includes('data-model-labels')&&app.includes('modelShowLabels=false'),'3D labels must be hidden by default to reduce visual clutter and can be toggled on');
assert.ok(app.includes('faceRecords.sort((a,b)=>a.depth-b.depth||a.order-b.order)')&&app.includes('cameraDepth'),'3D visible faces must be painter-sorted by camera-space depth, not by whole-solid screen midpoint');
assert.ok(app.includes('data-model-svg')&&app.includes("addEventListener('pointermove'")&&app.includes('modelPanX'),'3D model must support touch/mouse drag panning at every zoom level');
assert.ok(app.includes('depthX>=0?{ids:[1,2,6,5]'),'3D renderer must select the visible X face from the camera angle');
assert.ok(app.includes('depthY>=0?{ids:[3,2,6,7]'),'3D renderer must select the adjacent visible Y face, not two opposite X faces');
assert.ok(app.includes('poly(pts,shadeHex(s.color,f.shade),stroke)')&&app.includes('poly(topPts,s.color,stroke)')&&app.includes('labelRecords.join(\'\')'),'3D concrete bodies must render shaded opaque prism faces and optional labels above the model');
assert.ok(sw.includes('3r-calcule-pwa-v270'), 'offline cache version must match the current PWA release');

assert.ok(app.includes('function projectPurchaseRows(p)'), 'purchase list must calculate shortages from requirements and recorded purchases');
assert.ok(app.includes('toBuy:Math.max(0,needed-bought)'), 'purchase list must never show negative buy quantities');
assert.ok(app.includes("data-project-purchase-list")&&app.includes("root.querySelector('[data-project-purchase-list]')"), 'each opened project must expose a wired printable purchase-list action');
assert.ok(app.includes('function printProjectPurchaseList(p)')&&app.includes('window.print()'), 'purchase list must support printing and PDF export');
assert.ok(app.includes("isBeam?beamCadreTableHtml(rows,Number(vals.count||1),out):columnSummaryTableHtml(summary)"), 'beam print report must use the same print flow and include the four beam takeoff tables');
assert.ok(app.includes("tool==='beam'?beamCadreTableHtml(vals.reinforcementRows||[],Number(vals.count||1),out):'';"), 'beam result table must use the beam count directly and include the material summary');
assert.ok(app.includes("if(printButton){printButton.hidden=!['column','beam'].includes(tool)"), 'print result action must be available for both columns and beams');
assert.ok(app.includes('@page{size:A4;margin:14mm}'), 'column and beam print reports must use A4 page sizing');
assert.ok(app.includes("Number(a.key.split(':')[1])-Number(b.key.split(':')[1])"), 'rebar purchase rows must be sorted by diameter');
assert.ok(app.includes('data.legacy?'), 'purchase list must warn about legacy calculations with incomplete material details');
assert.ok(css.includes('.purchase-list-button{')&&css.includes('@media(max-width:520px){.purchase-list-button'), 'purchase-list action must adapt to mobile layouts');
assert.ok(sw.includes('3r-calcule-pwa-v270'), 'offline cache must be bumped for v87');
assert.ok(app.includes('data-project-page-back')&&app.includes("root.querySelector('[data-project-page-back]')"), 'project pages must expose a working previous-page control');
assert.ok(app.includes('data-project-lang')&&app.includes("root.querySelector('[data-project-lang]')")&&app.includes("function toggleLanguage()"), 'project workspace must expose a working Arabic/French language switch');
assert.ok(app.includes("dataset.projectPage=activeProjectView"), 'project workspace must track the active page');
assert.ok(css.includes('.project-workflow-mode>.project-grid-setup{display:none!important}')&&css.includes('.project-workflow-mode>.project-detail-section'), 'project workflow pages must hide unrelated long-form sections');


assert.ok(app.includes('function purchasePriceId(key)'), 'purchase cost must map each material to its saved unit price');
assert.ok(app.includes('function projectPurchaseEstimate(data)'), 'purchase list must estimate remaining material costs');
assert.ok(app.includes('missingCount')&&app.includes('estimate.complete'), 'missing prices must mark the estimate incomplete');
assert.ok(app.includes("priceConcrete")&&app.includes("priceBrick")&&app.includes("priceMortar")&&app.includes("pricePipe")&&app.includes("priceCable")&&app.includes("priceTile")&&app.includes("pricePaint")&&app.includes("pricePlaster"), 'all material types must use existing unit-price fields');
assert.ok(app.includes("price-bar-'+match[1]"), 'rebar prices must match the 12m bar diameter');
assert.ok(app.includes('estimateHtml')&&app.includes("Prix unitaire")&&app.includes("Coût estimatif"), 'print list must show unit prices and estimated subtotals');
assert.ok(sw.includes('3r-calcule-pwa-v270'), 'offline cache must be bumped for v87');

assert.ok(app.includes('الأسعار مأخوذة من لوحة أسعار الوحدة المحفوظة على هذا الهاتف')&&app.includes('prix proviennent du référentiel local enregistré sur cet appareil'), 'purchase estimate must disclose its local saved price source');

assert.ok(app.includes('function registerProjectPurchase(index)'), 'project purchase register action must exist');
assert.ok(app.includes('function deleteProjectPurchase(index,itemIndex)'), 'purchase log deletion must exist');
assert.ok(app.includes('p.purchaseLog.push(record)'), 'purchase records must persist in each project');
assert.ok(app.includes('p.materialPurchases[item.key]=oldQty+quantity'), 'purchase registration must update aggregate purchased quantities');
assert.ok(app.includes('oldQty-Number(record.quantity||0)'), 'deleting a purchase must reverse its purchased quantity');
assert.ok(app.includes("(p.purchaseLog||[]).reduce((n,x)=>n+Number(x.amountDA||0),0)"), 'actual project budget must include priced material purchases');
assert.ok(app.includes('سجل المشتريات')&&app.includes('السعر غير مسجل'), 'purchase history must show records with missing prices clearly');
assert.ok(app.includes('data-purchase-add')&&app.includes('data-purchase-del'), 'purchase register controls must be wired');
assert.ok(sw.includes('3r-calcule-pwa-v270'), 'offline cache must be bumped for purchase ledger');

assert.ok(app.includes('dateParts=/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/')&&app.includes('check.getFullYear()===year&&check.getMonth()===month-1&&check.getDate()===day'), 'purchase register must validate calendar dates using local date parts without UTC shifts');
assert.ok(app.includes('now.getFullYear()')&&app.includes('now.getMonth()+1')&&app.includes('now.getDate()'), 'purchase date default must use the phone local date');
assert.ok(!app.includes("new Date(cleanDate+'T00:00:00').toISOString()"), 'purchase date validation must not convert local dates to UTC');
assert.ok(app.includes("(p.purchaseLog||[]).reduce((n,x)=>n+Number(x.amountDA||0),0)"), 'priced purchases must be included in actual budget totals');
assert.ok(app.includes("(p.purchaseLog||[]).map(x=>'<tr>"), 'printable project report must include purchase records');
assert.ok(app.includes('بعض المشتريات بلا سعر')&&app.includes('المجموع الفعلي جزئي'), 'unpriced purchases must be disclosed as excluded from actual totals');

assert.ok(typeof C.diamondTieSide==='function','double-cadre side helper must be exported');
near(C.diamondTieSide(.25,.25),Math.SQRT2*.125);
near(C.rectangularTieCutLength(.25,.25,20),1.20);
near(C.rectangularTieCutLength(.10,.10,20),.60);
near(C.diamondTieSide(.25,.20),Math.hypot(.125,.10));
assert.throws(()=>C.diamondTieSide(0,.25));
assert.ok(app.includes('syncColumnSmallTieDimensions')&&app.includes('ضلع الكادر الصغير المربع (م) — يطبق على المناطق الثلاث')&&!app.includes('diamondTieSide(width-deduction,height-deduction)'),'column small cadre must be a separately entered square with equal sides, not a derived diamond');
assert.ok(app.includes('syncColumnTieZones')&&app.includes('columnTieZones(height)'),'column cadres must be auto-distributed into bottom, middle and top zones');
assert.ok(app.includes('syncBeamReinforcementDimensions') && ['bottom','top','tie','epingle'].every(k => app.includes("addRebarRow('"+k+"')")), 'beam calculator must show bottom/top bars, main cadres and linking epingles');
assert.ok(app.includes('طول العارضة − 5 سم + 27 سم لكل جهة')&&app.includes("space.value='13'")&&app.includes("hookExtensionsCm=tool==='beam'&&kind==='epingle'?15:Number(row.querySelector('.bar-hook-ext')?.value||0)")&&app.includes("hookField.hidden=kind!=='tie'"),'beam longitudinal bars use the agreed 5cm deduction and 27cm bends; cadres use 13cm spacing with drawing-based hooks, while epingles use the confirmed 15cm formula');
assert.ok(app.includes('كادر Ø8؛ أبعاد القفص الصافية = أبعاد الخرسانة ناقص 5 سم إجمالاً')&&app.includes('يربط القضيب الأوسط العلوي بالقضيب الأوسط السفلي'),'beam screen must explain the Ø8 cadre sizing and the epingle connection');
assert.ok(app.includes("for(let i=0;i<3;i++)addRebarRow('tieLarge')")&&app.includes("for(let i=0;i<3;i++)addRebarRow('tieSmall')"),'column page must create three automatic zones for each cadre type');
assert.ok(app.includes("label+' — العدد في العمود الواحد: '")&&app.includes("label+' — العدد في جميع الأعمدة: '")&&app.includes('خرسانة العمود الواحد')&&app.includes('خرسانة جميع الأعمدة'),'column result must separately show large and small cadre quantities and concrete per column and total');assert.ok(app.includes("r.zone||'منطقة غير محددة'")&&app.includes("r.zone||'Zone non précisée'"),'cadre report must show bottom, middle and top zones separately with quantity and cut length');assert.ok(app.includes("zoneRows[key].push({zone:field,detail:value})")&&app.includes("zoneRows[key].map(x=>'<tr>'+cell(x.zone)+cell(x.detail)+'</tr>')"),'printable column results must visibly render separate rows for bottom, middle and top cadre zones');
assert.ok(typeof CalcEngine.epingleCutLength==='function','epingle cut length helper must be exported');
assert.ok(Math.abs(CalcEngine.epingleCutLength(0.30)-0.65)<1e-9,'epingle length must use (concrete beam height − 5 cm) × 2 + 15 cm total hooks');
assert.ok(Math.abs(CalcEngine.epingleCutLength(0.35)-0.75)<1e-9,'35 cm concrete beam height must produce a 75 cm epingle');
assert.ok(app.includes("['tieLarge'")&&app.includes("['tieSmall'")&&app.includes("['epingle'"),'column double cadres and beam epingle must be separate reinforcement rows');


const serviceWorker=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
assert.match(serviceWorker,/3r-calcule-pwa-v270/,'PWA cache version must advance whenever deployed application assets change');
assert.ok(app.includes("renderProjects();renderPriceBook();const status=$('#priceBookStatus')"),'changing language must always rerender the dynamic material price page and refresh its confirmation');
assert.ok(app.includes('تفاصيل قص الحديد والكادرات')&&app.includes('خطة القضبان التجارية 12م والبقايا'),'project report must expose individual reinforcement cuts and 12m stock/offcut allocation');
assert.ok(app.includes('reusedLengthM')&&app.includes('producedOffcutsM'),'project report must show reused steel length and new offcuts');

// Long strip foundations use the agreed 3m lap default when a straight bar exceeds 12m.
assert.ok(app.includes('function syncFoundationStripLapDefault()')&&app.includes("lap.value='300';lap.dataset.autoDefault='1'"),'long strip footing lap must default to 300cm and remain editable');
assert.ok(app.includes("lapLengthCm:'طول التراكب (سم) — افتراضي 300 سم للأساس الشريطي الطويل'"),'foundation form must disclose the agreed 3m long-strip splice default');
const longStripThreeMetre=C.foundationGridTakeoff(15,1.8,1,{diameterX:12,diameterY:10,spacingXcm:15,spacingYcm:20,deductionCm:5,bendLengthCm:20,allowLap:true,lapLengthCm:300});
assert.deepEqual(longStripThreeMetre.bars[0].cutLengths,[12,6.35]);
near(longStripThreeMetre.bars[0].installedLength,15.35);
near(longStripThreeMetre.bars[0].length-3,15.35);

// Unspecified column and foundation tie hooks must be entered from the approved detail, never silently assumed.
assert.ok(app.includes('function syncColumnTieHooks()')&&app.includes('syncColumnTieHooks();'),'column hook extensions must be synchronized by cadre type across the three zones');
assert.ok(app.includes("hookExtensionsCm=tool==='beam'&&kind==='epingle'?15:Number(row.querySelector('.bar-hook-ext')?.value||0)")&&app.includes("hookField.hidden=kind!=='tie'")&&app.includes("hooks.readOnly=false"),'column and beam main-cadre hook extensions must be visible and editable; the confirmed 15cm total is reserved for beam epingles');
assert.ok(app.includes("tool==='column'&&['tieLarge','tieSmall'].includes(initialKind)?'15'")&&!app.includes("hooks.value=hooks.value||'15'"),'column large and small cadres must default to the agreed 15 cm total hook/bend allowance');
assert.ok(app.includes("vals.foundationColumnEnabled=[vals.foundationColumnHeight,vals.foundationStarterLength,vals.foundationStarterBars,vals.foundationTieSpacing].some(x=>x>0)"),'default 30cm neck dimensions alone must not force an incomplete foundation-neck calculation');
assert.ok(app.includes("['foundationTieHooks','number','']"),'foundation tie hook extensions must be blank until read from the approved detail');
assert.ok(app.includes("['foundationTieCover','number','']"),'foundation tie cover must be blank until read from the approved detail');
assert.throws(()=>C.foundationColumnTakeoff({lengthM:.3,widthM:.3,concreteHeightM:1.2,verticalBarLengthM:1.4,verticalBarsPerColumn:4,foundationCount:1,barDiameterMm:12,starterBendCm:70,tieDiameterMm:8,tieSpacingCm:15,tieHookExtensionsCm:24}),'foundation tie cover must not receive an undocumented default');
assert.throws(()=>C.foundationColumnTakeoff({lengthM:.3,widthM:.3,concreteHeightM:1.2,verticalBarLengthM:1.4,verticalBarsPerColumn:4,foundationCount:1,barDiameterMm:12,starterBendCm:70,tieDiameterMm:8,tieSpacingCm:15,tieCoverCm:3}),'foundation tie hooks must not receive an undocumented default');

// Long beam bars are divided into 12m commercial pieces with a 3m lap centered on a column axis.
const beamBar15=C.splitLongBarForStock(15,12,300);
assert.deepEqual(beamBar15.cutLengthsM,[12,6]);
assert.equal(beamBar15.lapCount,1);
near(beamBar15.physicalLengthM-3*beamBar15.lapCount,15);
const beamBar125=C.splitLongBarForStock(12.5,12,300);
assert.deepEqual(beamBar125.cutLengthsM,[12,3.5]);
near(beamBar125.physicalLengthM-beamBar125.lapLengthM*beamBar125.lapCount,12.5);
const beamBar22=C.splitLongBarForStock(22,12,300);
assert.deepEqual(beamBar22.cutLengthsM,[12,12,4]);
assert.equal(beamBar22.lapCount,2);
near(beamBar22.physicalLengthM-3*beamBar22.lapCount,22);
const beamBar12=C.splitLongBarForStock(12,12,300);
assert.deepEqual(beamBar12.cutLengthsM,[12]);
assert.equal(beamBar12.lapCount,0);
assert.throws(()=>C.splitLongBarForStock(13,12,0),'long bars must not be silently split without a designed lap');
assert.ok(app.includes('CalcEngine.splitLongBarForStock(length,12,300)'),'beam longitudinal bars longer than 12m must be split with 3m column-centered laps');
assert.ok(app.includes('stockCutLengths:splicePlan.cutLengthsM')&&app.includes('spliceLapLengthCm'),'commercial cuts and splice data must be persisted with the saved beam calculation');
assert.ok(app.includes('تقسيم القص من قضبان 12م')&&app.includes('1.50 م قبل محور العمود + 1.50 م بعده'),'beam report must show the actual 12m cuts and the 1.5m + 1.5m splice around the column axis');

// Double-cadre column rows are pooled by diameter and cut from 12m commercial bars.
// Beam reinforcement defaults: a 30x30 cm concrete section yields a 25x25 cm cage.
assert.ok(Math.abs(C.tieCutLength(.30,.30,2.1,8,15)-1.15)<1e-9,'beam main cadre must be 25x25 cm with 15 cm total hook allowance (115 cm cut)');
assert.ok(Math.abs(C.epingleCutLength(.30)-0.65)<1e-9,'beam linking epingle must use concrete height minus 5 cm, doubled, plus 15 cm total hooks (65 cm cut)');
assert.equal(C.countTies(4,13).count,32,'beam cadres and linking epingles must be counted at maximum 13 cm spacing');
assert.ok(Math.abs((4-0.05+0.27+0.27)-4.49)<1e-9,'beam longitudinal bar length must deduct 5 cm and add 27 cm at each end');

const largeCadreLength=C.rectangularTieCutLength(.25,.25,15);assert.ok(Math.abs(largeCadreLength-1.15)<1e-9,'25x25 cm cadre plus 15 cm total hooks must produce a 115 cm cut length');
const smallCadreSide=C.diamondTieSide(.25,.25);
const smallCadreLength=C.rectangularTieCutLength(smallCadreSide,smallCadreSide,15);assert.ok(Math.abs(smallCadreLength-(4*smallCadreSide+0.15))<1e-9,'small square cadre must add the same 15 cm total hooks');
const doubleCadreRows=[{diameter:8,qty:27,length:largeCadreLength},{diameter:8,qty:27,length:smallCadreLength}];
const doubleCadrePlan=C.allocateProjectRebar(doubleCadreRows,1,{});
assert.equal(doubleCadrePlan.allocations.length,1,'large and small cadres of the same diameter must share the same cutting pool');
assert.equal(doubleCadrePlan.allocations[0].pieces,54,'both cadre rows must be included in the commercial-bar cut list');
assert.ok(doubleCadrePlan.allocations[0].newBars>0,'double-cadre cuts must allocate commercial 12m bars');
assert.ok(doubleCadrePlan.allocations[0].remainingOffcutsM.every(x=>x>0&&x<12),'remaining stock must be tracked as reusable offcuts shorter than 12m');
const doubleCadreWithOffcut=C.allocateProjectRebar(doubleCadreRows,1,{'8':[1.3]});
assert.equal(doubleCadreWithOffcut.allocations[0].reusedOffcutCount,1,'available same-diameter offcuts must be consumed before new 12m bars');
assert.ok(doubleCadreWithOffcut.allocations[0].newBars<=doubleCadrePlan.allocations[0].newBars,'using an existing offcut must not increase new commercial-bar purchases');

// Column result must distinguish vertical bars, cadre cutting and pooled 12m stock by diameter.
assert.ok(app.includes('القضبان الطولية — العدد في العمود الواحد:')&&app.includes('القضبان الطولية — القطر: Ø')&&app.includes('column-takeoff-grid'),'column report must show longitudinal count and diameter in a structured table');
assert.ok(app.includes('القضبان الطولية — عدد قضبان 12م اللازمة للقص:')&&app.includes('القضبان الطولية — البقايا بعد القص:')&&app.includes('المتبقي '),'column report must show longitudinal 12m bar requirement and measured offcuts');
assert.ok(app.includes("label+' — المقاس: '")&&app.includes("label+' — عدد قضبان 12م اللازمة للقص: '")&&app.includes("ar?'الكادرات الكبيرة':'Grands cadres'"),'large cadres must have a separate takeoff with size, quantities and 12m bars');
assert.ok(app.includes("ar?'الكادرات الصغيرة':'Petits cadres'"),'small cadres must have a separate takeoff with size, quantities and 12m bars');
assert.ok(app.includes('Grands cadres')&&app.includes('Petits cadres'),'French report must keep large and small cadre tables separate');
assert.ok(app.includes('إجمالي قضبان 12م بعد تجميع جميع القطع — Ø'),'column report must also show the optimized pooled 12m bar total');
assert.ok(app.includes('تكلفة الخرسانة: ')&&app.includes('تكلفة الحديد: '),'column result must separate concrete and rebar costs');

// Column report table is printable and remains attached to saved project calculations.
assert.ok(app.includes('columnSummaryTableHtml')&&app.includes('column-takeoff-grid')&&!app.includes('column-cut-details')&&app.includes("section('large'")&&app.includes("section('small'"),'column calculation results must render as dedicated multi-column tables for longitudinal bars and both cadre types');
assert.ok(app.includes('const cutEntries=Object.entries(cutRows[key]||{})')&&app.includes('تفصيل قص قضبان 12م')&&app.includes('barCutsM.forEach'), 'column reports must show the exact pieces cut from every 12m bar and the remaining length');
assert.ok(app.includes('barCutsM:plan.barCutsM')&&app.includes('تفصيل القص: '),'foundation reinforcement stock summary must list exact cuts from every 12m bar by diameter');
assert.ok(app.includes('تفصيل قص قضبان 12م')&&app.includes('barCutsM.forEach'),'column results must retain the newly added detailed commercial-bar cutting tables');
assert.ok(app.includes('printColumnResult')&&app.includes('window.print()'),'column result must offer a dedicated print report');
assert.ok(app.includes("columnTable:record.tool==='column'")&&app.includes('data-print-column'),'column report must be persisted and printable from the saved project detail');
assert.ok(app.includes("split('\\n')"),'column summary rows must split on real newline characters for table rendering');
assert.ok(fs.readFileSync(path.join(__dirname,'../style.css'),'utf8').includes('.save-calc{background:linear-gradient(135deg,#f7d77b,#e8b84b 58%,#d9a536)'),'save calculation button must use the shared gold style across every calculator');

assert.ok(app.includes("if(select&&(kind==='tieLarge'||kind==='tieSmall'))select.value='8'"),'column large and small cadres must always use Ø8mm independently of longitudinal bar diameter');
assert.ok(app.includes("n===(['tieLarge','tieSmall','tie','epingle'].includes(initialKind)?8:12)"),'all cadres and épingles must default to Ø8mm while longitudinal bars default to Ø12mm');
assert.ok(app.includes("tool==='column'?8:2"),'column reinforcement must default to eight longitudinal bars');
assert.ok(app.includes('4 زوايا + 4 أواسط')&&app.includes('4 في الزوايا و4 في منتصف الأضلاع'),'eight-bar column layout must explain four corner bars and four side-middle bars');
assert.ok(app.includes('ضلع الكادر الصغير المربع (م) — يطبق على المناطق الثلاث')&&!app.includes('CalcEngine.diamondTieSide(width-deduction,height-deduction)'),'small column cadre must be one separately entered square dimension shared across the three zones, never an inferred diamond');
assert.ok(!app.includes('يُحسب ضلع الكادر الصغير آلياً')&&!app.includes('Le côté du petit cadre à quatre côtés égaux est calculé automatiquement')&&!app.includes('initialisés à 20 cm au total'),'reinforcement guidance must not claim an inferred diamond or undocumented default hook lengths');
assert.ok(app.includes('ضلع الكادر الصغير المربع')&&app.includes('height.value=side>0?String(side):\'\''),'small square cadre side must be mirrored into equal width and height');
assert.ok(app.includes('columnSmallRow.width>=columnLargeRow.width-0.05-1e-9')&&app.includes('Math.abs(columnSmallRow.width-columnSmallRow.height)>1e-8'),'small square cadre must be smaller than the outer cage and have equal sides');
assert.ok(app.includes('مجموع امتداد خطافي الكادر من المخطط (سم) — أدخل القيمة'),'column cadre hook extension must be visible and editable instead of hidden');
assert.ok(app.includes("/^(?:القطر|قطر الحديد|diamètre)$/i"),'longitudinal diameter must be parsed into the takeoff table in Arabic and French');
const cutParser=/(?:المستعمل|utilisé)\s*([\d.,]+)\s*(?:م|m)?\s*[؛;]\s*(?:المتبقي|reste)\s*([\d.,]+)/i;
assert.deepEqual('المستعمل 3.25 م؛ المتبقي 8.75 م'.match(cutParser)?.slice(1),['3.25','8.75'],'Arabic cut detail must parse used and remaining lengths');
assert.deepEqual('utilisé 3.25 m ; reste 8.75 m'.match(cutParser)?.slice(1),['3.25','8.75'],'French cut detail must parse used and remaining lengths');
assert.ok(fs.readFileSync(path.join(__dirname,'../style.css'),'utf8').includes('.column-takeoff-grid,.column-cut-details{width:100%!important;min-width:0!important;table-layout:fixed!important'),'printed A4 column takeoff tables must fit the page width');

assert.ok(app.includes("function beamCadreTableHtml(rows,multiplier,out={})")&&app.includes("per:'العدد في العارضة الواحدة'")&&app.includes("'عدد العوارض'")&&app.includes("'العدد الإجمالي'"),'beam cadre table must clearly show per-beam count, beam count and total count');
assert.ok(app.includes('const cutDetails=record.plan.barCutsM.map')&&app.includes('تفصيل قص كل قضيب 12م'),'beam reports must show exact 12m cutting patterns and offcuts for longitudinal bars, cadres and épingles');
assert.ok(app.includes("const per=items.reduce((n,r)=>n+Number(r.qty||0),0)")&&app.includes("total=per*multiplier"),'beam cadre total must multiply the calculated cadre count by the entered beam count');

assert.ok(app.includes("tool==='beam'?Number(r.length).toFixed(2):fmt(r.length)"),'beam longitudinal bar lengths must display rounded to exactly two decimal places');
assert.ok(app.includes("const lengths=[...new Set(items.map(r=>Number(r.length).toFixed(2)+' م'))].join('؛ ');"),'all beam table cut lengths must display exactly two decimal places in metres');
assert.ok(app.includes("columnTable.hidden=!(tool==='column'&&out.columnTakeoffSummary)&&tool!=='beam';"),'beam takeoff table must always be visible after a valid beam calculation');
const indexHtml=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.ok(indexHtml.includes('class="result"><div><small data-i="result">')&&indexHtml.includes('</span></div><div id="columnResultTable" class="column-result-wrap" hidden></div>'),'takeoff report container must be outside the compact result flex row so it has full width');
assert.ok(fs.readFileSync(path.join(__dirname,'../style.css'),'utf8').includes('.column-result-wrap[hidden]{display:none!important}'),'takeoff report must have explicit visible/hidden layout rules');
assert.ok(app.includes("makeSection('bottom',labels.bottom)")&&app.includes("makeSection('top',labels.top)")&&app.includes("makeSection('tie',labels.tie)")&&app.includes("makeSection('epingle',labels.epingle)"),'beam result must provide separate professional tables for bottom/top bars, main cadres and linking epingles');
assert.ok(app.includes("stock:'Barres de 12m à couper'")&&app.includes("offcutPiecesText(record.plan.offcutsM)"),'each beam reinforcement table must show commercial 12m bars and remaining offcuts');

// Beam material cost summary must show commercial 12m bars by diameter and concrete volume/pricing.
assert.ok(app.includes('function beamMaterialsCostTableHtml(out={})'),'beam report must include a dedicated material quantity and cost summary');
assert.ok(app.includes("priceBook['price-bar-'+p.diameter]")&&app.includes('out.stockByDiameter||[]'),'beam summary must price 12m bars separately for every steel diameter');
assert.ok(app.includes('priceBook.priceConcrete')&&app.includes("ar?'الخرسانة':'Béton'"),'beam summary must show concrete volume and its unit price');
assert.ok(app.includes("beamCadreTableHtml(vals.reinforcementRows||[],Number(vals.count||1),out)")&&app.includes('beamCadreTableHtml(rows,Number(vals.count||1),out)'),'beam material summary must appear both on screen and in the printable report');


// Incremental project model: saved calculation geometry and placement must persist and render.
assert.ok(app.includes('function projectModel3DHtml(p)')&&app.includes("projectModel3DHtml(p)"),'saved project detail must render the incremental geometric model');
assert.ok(app.includes("position:{x:Number($('#modelX')?.value||0),y:Number($('#modelY')?.value||0),z:Number($('#modelZ')?.value||0),modelRole:$('#modelRole')?.value||'',allowOutsideXMin:!!$('#allowOutsideXMin')?.checked,allowOutsideXMax:!!$('#allowOutsideXMax')?.checked,allowOutsideYMin:!!$('#allowOutsideYMin')?.checked,allowOutsideYMax:!!$('#allowOutsideYMax')?.checked}"),'every saved calculation must retain placement, structural role, and independent footing overhang choices');
assert.ok(app.includes("data-model-rotate")&&app.includes('projectModelAngle'),'project model must support changing its viewing angle');
assert.ok(app.includes("z:Number(pos.z||0)-(item.tool==='excavation'?H:0)"),'excavation geometry must extend downward from the entered ground elevation');
assert.ok(app.includes('const placementGroups=new Map()')&&app.includes('const stacked='),'model must detect elements sharing identical placement coordinates');
assert.ok(indexHtml.includes('id="modelX"')&&indexHtml.includes('id="modelY"')&&indexHtml.includes('id="modelZ"'),'calculator must collect all three placement coordinates');
assert.ok(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes('3r-calcule-pwa-v270'),'service worker cache must refresh for the new model feature');

// Project axis grid: unequal spacings define column intersections and feed the 3D model.
assert.ok(app.includes('function parseGridSpacing(value)')&&app.includes('function projectGridMarkup(p)'), 'project must provide a compact unequal-spacing axis-grid editor');
assert.ok(app.includes('const sx=v=>pad+(v-minX)*scale,sy=v=>pad+(maxY-v)*scale'), 'setup grid preview must preserve mathematical +Y-up coordinates');
assert.ok(app.includes('const minX=Math.min(0,...planShapes.map(v=>v.x))')&&app.includes('maxX=Math.max(siteWidth,xOuter,...planShapes.map(v=>v.x+v.L))')&&app.includes('const minY=Math.min(0,...planShapes.map(v=>v.y))')&&app.includes('maxY=Math.max(siteLength,yOuter,...planShapes.map(v=>v.y+v.W))'), 'setup preview viewport must include every full footing extent and the entire property');
assert.ok(app.includes("fill=\"none\" stroke=\"#29445f\" stroke-width=\"2.2\"" )&&app.includes("stroke=\"#b18a43\" stroke-width=\"1.6\" stroke-dasharray=\"5 3\""), 'setup preview must distinguish the property boundary from the building grid boundary');
const gridMarkupStart=app.indexOf('function projectGridMarkup(p){');
const planShapesIndex=app.indexOf('const planShapes=projectGridLinkedShapes',gridMarkupStart);
const viewportBoundsIndex=app.indexOf('const minX=Math.min(0,...planShapes.map',gridMarkupStart);
assert.ok(planShapesIndex>=0&&viewportBoundsIndex>planShapesIndex, 'setup viewport bounds must be computed only after linked shapes exist');
assert.ok(app.includes("+Y · '+(ar?'الواجهة':'Façade')"), 'setup preview must label +Y as the front façade');
assert.ok(app.includes("−Y · '+(ar?'الخلف':'Arrière')"), 'setup preview must label −Y as the rear');
assert.ok(app.includes('>+X</text>')&&app.includes('>−X</text>'), 'setup preview must show positive X right and negative X left');
assert.ok(app.includes('project-grid-directions')&&css.includes('.project-grid-directions{'), 'setup page must display a clear Arabic/French axis direction legend');
assert.ok(app.includes("العرض الإجمالي على محور X")&&app.includes("الطول الإجمالي على محور Y")&&app.includes("Largeur totale sur X")&&app.includes("Longueur totale sur Y"), 'grid dimensions must identify X as width and Y as length in Arabic and French');
assert.ok(app.includes('من اليسار إلى اليمين +X')&&app.includes('من الخلف إلى الواجهة +Y'), 'Arabic axis spacing fields must explain the positive X and Y directions');
assert.ok(app.includes('gauche → droite +X')&&app.includes('arrière → façade +Y'), 'French axis spacing fields must explain the positive X and Y directions');
assert.ok(app.includes('columnWidthM:widthCm/100')&&app.includes('columnLengthM:lengthCm/100')&&app.includes('columnHeightM:Number(old?.columnHeightM||0)'), 'grid must persist the requested column section while preserving legacy optional height data');
assert.ok(!app.includes('id="gridColumnHeight"'), 'plot setup must not ask for column height');
assert.ok(app.includes("gridGenerated:true,gridKind:'column',gridLabel:n.label"), 'grid intersections must generate columns in the 3D model');
assert.ok(app.includes('data-grid-save')&&app.includes('data-grid-clear'), 'project grid editor must save and clear its layout');
assert.ok(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes('3r-calcule-pwa-v270'), 'service worker cache must advance for the axis grid feature');

 // Grid-linked structural model regression tests.
assert.ok(app.includes('function projectGridLinkedShapes(p,items,colors)'), 'project grid must generate connected structural geometry');
assert.ok(app.includes('const siteX=Number(p.site?.width)||geometry.xOuter,siteY=Number(p.site?.length)||geometry.yOuter'), 'footing placement must use the actual plot width and length');
assert.ok(app.includes('const footingAt=(cx,cy,L,W,requiredX=Lc,requiredY=Wc,permission={})=>')&&app.includes('if(x<0&&!permission.allowOutsideXMin)x=0;')&&app.includes('if(x+L>siteX&&!permission.allowOutsideXMax)x=siteX-L;')&&app.includes('if(y<0&&!permission.allowOutsideYMin)y=0;')&&app.includes('if(y+W>siteY&&!permission.allowOutsideYMax)y=siteY-W;'), 'footings must shift inward only on edges where the user has not allowed an overhang');
assert.ok(app.includes('if(cx-requiredX/2 < -e||cx+requiredX/2 > siteX+e||cy-requiredY/2 < -e||cy+requiredY/2 > siteY+e)'), 'column and foundation neck sections must also fit within property boundaries');
assert.ok(app.includes("axis==='y'?Number(d.width):Number(d.length)")&&app.includes("axis==='y'?Number(d.length):Number(d.width)"), 'continuous footing geometry must respect the selected X or Y direction');
assert.ok(app.includes('rawX=Number(item.position?.x||0),rawY=Number(item.position?.y||0)')&&app.includes('const px=rawX,py=rawY')&&app.includes('x:px,y:py,z:Number(item.position?.z??-H)')&&app.includes("gridLabel:'Voile arrière · côté −Y'")&&app.includes('x:0,y:0,z:Number(item.position?.z||0)'), 'continuous footing must preserve its saved lower-left origin and the legacy rear wall must remain on the negative Y boundary');
assert.ok(app.includes('الواجهة الأمامية ثابتة جهة +Y')&&app.includes("facadeDirection:'y-max'"), 'the project setup must display a fixed positive Y frontage');
assert.ok(app.includes('columnX:n.x,columnY:n.y'), 'eccentric footing movement must never move its column away from its saved grid axis');
assert.ok(app.includes('const n=nodes[k++],rect=footingAt(n.x,n.y,L,W,Math.max(Lc,Number(d.foundationColumnEnabled===true?d.foundationColumnLength:0)||0),Math.max(Wc,Number(d.foundationColumnEnabled===true?d.foundationColumnWidth:0)||0),item.position||{})')&&app.includes('allFit){result.push(...pending)'), 'ordinary isolated footing groups must apply their saved edge-overhang permissions');
assert.ok(app.includes('Number.isFinite(footing.columnX)?footing.columnX:footing.x+footing.L/2'), 'foundation necks must remain centered on the original column axis after footing shift');
assert.ok(app.includes("p.facadeDirection='y-max'")&&app.includes("facadeDirection:'y-max'"), 'front facade must always be the positive Y boundary');

assert.ok(app.includes("x.tool==='foundations'&&['isolated','isolatedGroup'].includes(x.details?.foundationType)"), 'only isolated foundations may be distributed across grid intersections');
assert.ok(app.includes('total===nodes.length')&&app.includes('z:-H'), 'isolated foundations must be placed below matching grid columns when counts match');
assert.ok(app.includes('const spans=[]')&&app.includes('beamStageGroups')&&app.includes('beamCount!==spans.length'), 'each saved beam level must require a complete one-to-one match with its own grid spans');
assert.ok(app.includes('beamsLinked:Object.values(beamStageLinks).some(Boolean)'), '3D model status must report when any structural beam level is linked');
assert.ok(app.includes("x.tool==='foundations'||x.tool==='beam'||x.tool==='slab'"), 'unlinked floor and roof slabs must be included in the 3D model warning');
assert.ok(app.includes("gridKind:'beam'")&&app.includes("gridKind:'foundation'"), 'automatically linked beams and foundations must be identifiable in the 3D model');
assert.ok(app.includes('gridLinkManual'), 'model must warn when foundation or beam quantities do not match the grid');
assert.ok(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes('3r-calcule-pwa-v270'), 'service worker cache must advance for structural linking');


// Dedicated 3D project page consumes saved calculation dimensions and concrete/rebar totals.
assert.ok(app.includes('id="project3DPage"')&&app.includes('data-project-3d-open')&&app.includes('data-project-3d-back'),'3D model must live on its own project page with navigation back to project details');
assert.ok(app.includes('project3DTitle:"مشروع ثلاثي الأبعاد"')&&app.includes("project3DTitle:'Projet en 3D'"),'dedicated 3D project page must have Arabic and French labels');
assert.ok(app.includes("fmt(concrete)+' m³</b>")&&app.includes("fmt(steel)+' kg</b>")&&app.includes('projectModel3DHtml(p)'),'3D page must read concrete and rebar totals from saved project calculations');
assert.ok(app.includes("activeProjectView==='3d'")&&app.includes('projectGridMarkup(p)'),'3D page must retain the project axis setup and model after updates');
assert.ok(app.includes("root.querySelectorAll('[data-project-3d-open]')")&&app.includes("b.addEventListener('click',()=>{activeProjectView='3d';renderProjectDetail(index)")&&app.includes("root.querySelector('[data-project-3d-back]')")&&app.includes("activeProjectView=p.workflowStage||'setup';renderProjectDetail(index)"), 'all 3D open buttons and the back button must switch project views');
assert.ok(app.includes("root.querySelector('[data-grid-save]')")&&app.includes("root.querySelectorAll('[data-model-rotate]')"), '3D page must retain grid editing and model rotation controls');
assert.ok(app.includes("root.querySelectorAll('[data-del-item]')")&&app.includes("root.querySelectorAll('[data-edit-item]')"), 'project calculation editing and deletion must remain available');



// One-tap sample project: 10m frontage x 15m depth, 4x4 column grid, 30x30cm columns, 3m height.
assert.ok(app.includes('function createAminDemoProject()'), 'the project list must offer the Amine demo project');
assert.ok(app.includes("if(saved.grid?.originX===undefined||saved.grid?.originY===undefined)"), 'existing Amine demo projects must migrate to the corrected outer dimensions without deleting saved calculations');
assert.ok(app.includes("x:[3.23,3.24,3.23],y:[4.9,4.9,4.9],originX:0.15,originY:0.15"), 'Amine demo column axes must be inset by half a column so the outside footprint is exactly 10m by 15m');
assert.ok(app.includes('xOuter:xTotal+columnWidthM,yOuter:yTotal+columnLengthM')&&app.includes('fmt(xOuter)')&&app.includes('fmt(yOuter)'), 'grid plan must report outside face-to-face dimensions, not axis spacing');
assert.ok(app.includes('function projectGridGeometry(g)')&&app.includes('originX===undefined?columnWidthM/2'), 'all project grids must default their column axes to half-section offsets');
assert.ok(app.includes('const geometry=projectGridGeometry(g),xs=geometry.xPositions,ys=geometry.yPositions'), '3D columns, footings and beams must share the same grid coordinates');
assert.ok(app.includes('width="\'+(xOuter*scale)'), 'the top plan must draw the exact outside building boundary');
assert.ok(app.includes('originX:widthCm/200,originY:lengthCm/200'), 'saving an edited grid must preserve face-to-face outer dimensions');
assert.ok(app.includes('const decimalComma=raw.includes(\';\')'), 'grid spacing input must support decimal commas with semicolon separators');
const spacingStart=app.indexOf('function parseGridSpacing(value){');
const spacingEnd=app.indexOf('\n}',spacingStart)+2;
const spacingSource=app.slice(spacingStart,spacingEnd);
assert.ok(spacingSource, 'grid spacing parser must be available');
const parseGridSpacing=new Function(spacingSource+'; return parseGridSpacing;')();
assert.deepEqual(parseGridSpacing('3.23, 3.24, 3.23'),[3.23,3.24,3.23],'grid spacing parser must accept comma-separated decimal-point values');
assert.deepEqual(parseGridSpacing('3,23; 3,24; 3,23'),[3.23,3.24,3.23],'grid spacing parser must accept decimal-comma values separated by semicolons');
const geometryStart=app.indexOf('function gridAxisLabel(index){');
const geometryEnd=app.indexOf('\nfunction projectGridMarkup',geometryStart);
const geometrySource=app.slice(geometryStart,geometryEnd);
const projectGridGeometry=new Function(geometrySource+'; return projectGridGeometry;')();
const amineGeometry=projectGridGeometry({x:[3.23,3.24,3.23],y:[4.9,4.9,4.9],originX:0.15,originY:0.15,columnWidthM:0.30,columnLengthM:0.30,columnHeightM:3});
assert.equal(amineGeometry.xPositions.length*amineGeometry.yPositions.length,16,'Amine grid must create exactly sixteen column positions');
assert.ok(Math.abs(amineGeometry.xOuter-10)<1e-9&&Math.abs(amineGeometry.yOuter-15)<1e-9,'Amine column faces must fit exactly within the 10m by 15m footprint');
assert.ok(Math.abs(amineGeometry.xPositions[0]-0.15)<1e-9&&Math.abs(amineGeometry.yPositions[0]-0.15)<1e-9,'outer column axes must be offset by half the column section');
const projectGridFitsSite=new Function(geometrySource+'; return projectGridFitsSite;')();
const gridFitSample={x:[3.23,3.24,3.23],y:[4.9,4.9,4.9],originX:0.15,originY:0.15,columnWidthM:0.30,columnLengthM:0.30};
assert.equal(projectGridFitsSite(gridFitSample,{width:10,length:15}),true,'10m X by 15m Y grid must fit the matching property');
assert.equal(projectGridFitsSite({...gridFitSample,x:[3.24,3.24,3.23,0.01]},{width:10,length:15}),false,'grid X footprint must not exceed the property width');
assert.equal(projectGridFitsSite({...gridFitSample,y:[4.9,4.9,4.9,0.01]},{width:10,length:15}),false,'grid Y footprint must not exceed the property length');
assert.equal(projectGridFitsSite(gridFitSample,{width:9.99,length:15}),false,'a column face beyond the X property boundary must be rejected');
assert.ok(app.includes("projectGridFitsSite(candidateGrid,{width:siteWidth,length:siteLength})")&&app.includes("alert(t('gridExceedsSite'))"),'saving the grid must reject axes or column faces extending beyond the property');
assert.ok(app.includes('gridExceedsSite:"توزيع المحاور يتجاوز حدود القطعة')&&app.includes("gridExceedsSite:'Le quadrillage dépasse les limites du terrain."),'property-boundary validation must explain the issue in Arabic and French');

assert.ok(app.includes('columnWidthCm:30,columnLengthCm:30,columnWidthM:0.30,columnLengthM:0.30,columnHeightM:3'), 'Amine demo must configure 16 columns of 30x30cm and 3m height');
assert.ok(app.includes("$('#createAminDemo').onclick=createAminDemoProject"), 'the Amine demo button must create/open the saved example');
assert.ok(page.includes('id="createAminDemo"'), 'the project list must expose the Amine demo button');
assert.ok(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes('3r-calcule-pwa-v270'), 'service worker cache must advance for the Amine demo project');


// Structural layout roles: eccentric frontage footings, their one-to-one interior partners,
// redressement beams, and the rear strip footing / voile are linked explicitly, not by item order.
assert.ok(app.includes('sideEccentric')&&app.includes('centralFooting')&&app.includes('redressBeam'),'3D model must expose explicit structural placement roles');
assert.ok(app.includes('rearStrip')&&app.includes('rearVoile'),'3D model must support the rear 10m strip footing and voile');
assert.ok(app.includes("sideEccentric")&&app.includes("centralFooting"),'side and central footing roles must be available');
assert.ok(app.includes("gridKind:'redress'"),'redressement beams must be separate model elements');
assert.ok(app.includes('modelRole:$(\'#modelRole\')?.value||\'\''),'saved calculation must retain its 3D structural role');
assert.ok(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes('3r-calcule-pwa-v270'),'service worker cache must advance for structural model roles');

// Structural model geometry regression coverage

const linkedStart=app.indexOf('function projectGridLinkedShapes(p,items,colors){');
const linkedEnd=app.indexOf('\nfunction projectModel3DHtml',linkedStart);
const linkedSource=app.slice(linkedStart,linkedEnd);
const gridAxisLabelStart=app.indexOf('function gridAxisLabel(index){');
const gridAxisLabelEnd=app.indexOf('\nfunction projectGridGeometry',gridAxisLabelStart);
const gridAxisLabelFn=new Function(app.slice(gridAxisLabelStart,gridAxisLabelEnd)+'; return gridAxisLabel;')();
const projectGridLinkedShapes=new Function('projectGridGeometry','gridAxisLabel',linkedSource+'; return projectGridLinkedShapes;')(projectGridGeometry,gridAxisLabelFn);
const structuralGrid={x:[3.23,3.24,3.23],y:[4.9,4.9,4.9],originX:0.15,originY:0.15,columnWidthM:0.3,columnLengthM:0.3,columnHeightM:3};
const structuralItems=[
 {tool:'foundations',position:{modelRole:'sideEccentric'},details:{count:8,length:1.8,width:1.8,height:0.5}},
 {tool:'foundations',position:{modelRole:'centralFooting'},details:{count:8,length:1.8,width:1.8,height:0.5}},
 {tool:'beam',position:{modelRole:'redressBeam'},details:{count:8,width:0.3,height:0.5}},
 {tool:'foundations',position:{modelRole:'rearStrip',x:0,y:0},details:{length:10,width:0.8,height:0.5,foundationAxis:'x'}},
 {tool:'voile',position:{modelRole:'rearVoile'},details:{length:10,width:0.2,height:2.8}}
];
const linked=projectGridLinkedShapes({grid:structuralGrid,site:{width:10,length:15}},structuralItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const defaultStrip=linked.shapes.find(s=>s.item.gridKind==='strip');
assert.ok(defaultStrip&&Math.abs(defaultStrip.x)<1e-9&&Math.abs(defaultStrip.y)<1e-9&&Math.abs(defaultStrip.L-10)<1e-9&&Math.abs(defaultStrip.W-0.8)<1e-9, 'X-axis strip footing must use the shared lower-left origin and span horizontally across the full 10m site width');
const verticalStrip=projectGridLinkedShapes({grid:structuralGrid,site:{width:10,length:15}},[{tool:'foundations',position:{modelRole:'rearStrip',x:0,y:0},details:{length:15,width:0.8,height:0.5,foundationAxis:'y'}}],{column:'#1',foundations:'#2',beam:'#3',voile:'#4'}).shapes.find(s=>s.item.gridKind==='strip');
assert.ok(verticalStrip&&Math.abs(verticalStrip.x)<1e-9&&Math.abs(verticalStrip.y)<1e-9&&Math.abs(verticalStrip.L-0.8)<1e-9&&Math.abs(verticalStrip.W-15)<1e-9,'Y-axis strip footing must use the same lower-left origin and span vertically across the 15m site length');
assert.ok(app.includes('x:Number(item.position.x),y:Number(item.position.y)'),'2D fallback elements must use the same saved lower-left origin as the 3D model');
// Interior footing placement must scale with every internal X-axis line, not assume exactly two.
const wideGrid={...structuralGrid,x:[3.23,3.24,3.23,3.20]};
const wideItems=[
 {tool:'foundations',position:{modelRole:'sideEccentric'},details:{count:8,length:1.8,width:1.8,height:0.5}},
 {tool:'foundations',position:{modelRole:'centralFooting'},details:{count:12,length:1.8,width:1.8,height:0.5}},
 {tool:'beam',position:{modelRole:'redressBeam'},details:{count:8,width:0.3,height:0.5}}
];
const wideLinked=projectGridLinkedShapes({grid:wideGrid},wideItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
assert.equal(wideLinked.shapes.filter(s=>s.item.gridKind==='foundation'&&s.side).length,8,'side footings must still map to both exterior grid lines');
assert.equal(wideLinked.shapes.filter(s=>s.item.gridKind==='foundation'&&s.centralIndex!==undefined).length,12,'all internal footings must map when the grid has three internal X-axis lines');
assert.equal(wideLinked.shapes.filter(s=>s.item.gridKind==='redress').length,8,'redressement beams must still connect each exterior footing to its nearest internal footing on a wider grid');
 
// Full-perimeter mode: 4x4 column grid => 12 edge/corner footings, 4 internal footings,
// and 16 independent inward redressement links (two links at each corner).
const perimeterItems=[
 {tool:'foundations',position:{modelRole:'sideEccentric'},details:{count:12,length:1.8,width:1.8,height:0.5}},
 {tool:'foundations',position:{modelRole:'centralFooting'},details:{count:4,length:1.8,width:1.8,height:0.5}},
 {tool:'beam',position:{modelRole:'redressBeam'},details:{count:16,width:0.3,height:0.5}}
];
const perimeterLinked=projectGridLinkedShapes({grid:structuralGrid,site:{width:10,length:15}},perimeterItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const perimeterFootings=perimeterLinked.shapes.filter(s=>s.item.gridKind==='foundation');
const perimeterBeams=perimeterLinked.shapes.filter(s=>s.item.gridKind==='redress');
assert.equal(perimeterFootings.filter(s=>s.side).length,12,'all four plot edges including corners must receive their perimeter footing');
assert.equal(perimeterFootings.filter(s=>s.centralIndex!==undefined).length,4,'only fully internal grid nodes are central footings in full-perimeter mode');
assert.equal(perimeterBeams.length,16,'redressement must link each edge node inward, including both directions at each corner');
assert.ok(perimeterFootings.every(s=>s.x>=-1e-7&&s.y>=-1e-7&&s.x+s.L<=10+1e-7&&s.y+s.W<=15+1e-7),'default full-perimeter footings must stay inside the property when no overhang is allowed');
assert.ok(perimeterBeams.every(s=>s.L>0&&s.W>0),'each perimeter redressement beam must have a positive X/Y footprint');

// Redressement geometry must be tied to the two real column/neck axes and use
// the saved beam section; test both perpendicular corner links and straight links.
for(const beam of perimeterBeams){
 const [start,end]=[beam.gridStart,beam.gridEnd];
 assert.ok(start&&end&&beam.connectedFootingLabels?.length===2,'each redressement must preserve both actual connection axes');
 const dx=Math.abs(end.x-start.x),dy=Math.abs(end.y-start.y);
 assert.ok((dx>0&&dy===0)||(dy>0&&dx===0),'redressement must follow exactly one grid axis');
 assert.ok(Math.abs(beam.H-0.5)<1e-9,'redressement depth must equal the saved beam height');
 if(dx>0){
  assert.ok(Math.abs(beam.x-(Math.min(start.x,end.x)-0.15))<1e-9&&Math.abs(beam.L-(dx+0.3))<1e-9,'X redressement must extend to both column faces');
  assert.ok(Math.abs(beam.W-0.3)<1e-9&&Math.abs(beam.y-(start.y-0.15))<1e-9,'X redressement must keep the saved width centered on its axis');
 }else{
  assert.ok(Math.abs(beam.y-(Math.min(start.y,end.y)-0.15))<1e-9&&Math.abs(beam.W-(dy+0.3))<1e-9,'Y redressement must extend to both column faces');
  assert.ok(Math.abs(beam.L-0.3)<1e-9&&Math.abs(beam.x-(start.x-0.15))<1e-9,'Y redressement must keep the saved width centered on its axis');
 }
 const connectedFootings=beam.connectedFootingLabels.map(label=>perimeterFootings.find(s=>s.item.gridLabel===label));
 assert.ok(connectedFootings.every(s=>s),'legacy redressement must resolve both actual connected footings');
 assert.ok(connectedFootings.every(s=>Math.abs(beam.z-s.z)<1e-9),'without necks, redressement beam underside must align with the actual footing underside');
}

const equalNeckPerimeterItems=[
 {tool:'foundations',position:{modelRole:'sideEccentric'},details:{count:12,length:1.8,width:1.8,height:0.3,foundationColumnLength:0.3,foundationColumnWidth:0.3,foundationColumnHeight:0.7}},
 {tool:'foundations',position:{modelRole:'centralFooting'},details:{count:4,length:1.8,width:1.8,height:0.3,foundationColumnLength:0.3,foundationColumnWidth:0.3,foundationColumnHeight:0.7}},
 {tool:'beam',position:{modelRole:'redressBeam'},details:{count:16,width:0.3,height:0.4}}
];
const equalNeckPerimeter=projectGridLinkedShapes({grid:structuralGrid,site:{width:10,length:15}},equalNeckPerimeterItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const equalNeckRedress=equalNeckPerimeter.shapes.filter(s=>s.item.gridKind==='redress');
const equalNeckShapes=equalNeckPerimeter.shapes.filter(s=>s.item.gridKind==='foundationNeck');
assert.equal(equalNeckRedress.length,16,'equal-height necks must produce every planned redressement link');
for(const beam of equalNeckRedress){
 const [a,b]=beam.connectedFootingLabels;
 const neckA=equalNeckShapes.find(n=>n.item.gridLabel===a);
 const neckB=equalNeckShapes.find(n=>n.item.gridLabel===b);
 assert.ok(neckA&&neckB,'each redressement beam must connect two existing foundation necks');
 assert.ok(Math.abs(beam.z-(neckA.z-0.3))<1e-9&&Math.abs(beam.z-(neckB.z-0.3))<1e-9,'redressement beam underside must align with the footing underside');
 assert.ok(Math.abs((beam.z+beam.H)- (neckA.z+0.1))<1e-9&&Math.abs((beam.z+beam.H)-(neckB.z+0.1))<1e-9,'a 40 cm beam over a 30 cm footing must rise 10 cm above the footing top');
 assert.ok(beam.z<neckA.z&&beam.z+beam.H>neckA.z&&beam.z<neckB.z&&beam.z+beam.H>neckB.z,'redressement beam must overlap both necks while starting at the footing underside');
 const dx=Math.abs(beam.gridEnd.x-beam.gridStart.x),dy=Math.abs(beam.gridEnd.y-beam.gridStart.y);
 if(dx>0){
  assert.ok(Math.abs(beam.x-Math.min(neckA.x,neckB.x))<1e-9&&Math.abs(beam.x+beam.L-Math.max(neckA.x+neckA.L,neckB.x+neckB.L))<1e-9,`X redressement must reach neck faces: beam=${beam.x},${beam.x+beam.L}; necks=${neckA.x},${neckA.x+neckA.L};${neckB.x},${neckB.x+neckB.L}; labels=${a}|${b}`);
 }else{
  assert.ok(Math.abs(beam.y-Math.min(neckA.y,neckB.y))<1e-9&&Math.abs(beam.y+beam.W-Math.max(neckA.y+neckA.W,neckB.y+neckB.W))<1e-9,'Y redressement must reach the actual neck faces, including necks wider than columns');
 }
}

const unequalNeckPerimeterItems=[
 {tool:'foundations',position:{modelRole:'sideEccentric'},details:{count:12,length:1.8,width:1.8,height:0.5,foundationColumnLength:0.3,foundationColumnWidth:0.3,foundationColumnHeight:0.7}},
 {tool:'foundations',position:{modelRole:'centralFooting'},details:{count:4,length:1.8,width:1.8,height:0.5,foundationColumnLength:0.3,foundationColumnWidth:0.3,foundationColumnHeight:0.9}},
 {tool:'beam',position:{modelRole:'redressBeam'},details:{count:16,width:0.3,height:0.5}}
];
const unequalNeckPerimeter=projectGridLinkedShapes({grid:structuralGrid,site:{width:10,length:15}},unequalNeckPerimeterItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const unequalNeckRedress=unequalNeckPerimeter.shapes.filter(s=>s.item.gridKind==='redress');
assert.equal(unequalNeckRedress.length,8,'redressement beams between unequal-height footing necks must be omitted, while the eight level corner-to-edge links remain');
assert.ok(unequalNeckRedress.every(s=>s.connectedFootingLabels?.length===2&&s.gridStart&&s.gridEnd),'each remaining redressement beam must retain its two actual footing connection points');


assert.ok(perimeterFootings.every(s=>Number.isInteger(s.i)&&Number.isInteger(s.j)),'every generated perimeter footing must retain both original grid indices');
const cornerFootings=perimeterFootings.filter(s=>(s.side==='L'||s.side==='R')&&(s.axisIndex===0||s.axisIndex===3));
assert.equal(cornerFootings.length,4,'each of the four plot corners must be represented exactly once');
for(const corner of cornerFootings){
 const nextY=corner.axisIndex===0?1:2,nextX=corner.i===0?1:2;
 const adjacentY=perimeterFootings.find(s=>s.side===corner.side&&s.axisIndex===nextY);
 const adjacentX=perimeterFootings.find(s=>s.i===nextX&&s.j===corner.j&&(s.side==='B'||s.side==='F'));
 assert.ok(adjacentY&&adjacentX,'each corner must find both perpendicular adjacent edge footings');
 const pairY=perimeterBeams.find(s=>s.item.gridLabel===corner.item.gridLabel+' ↔ '+adjacentY.item.gridLabel);
 const pairX=perimeterBeams.find(s=>s.item.gridLabel===corner.item.gridLabel+' ↔ '+adjacentX.item.gridLabel);
 assert.ok(pairY&&pairX,'each corner must have two distinct perpendicular redressement links');
 assert.ok(Math.abs(pairY.x-(corner.columnX-0.15))<1e-9&&Math.abs(pairY.L-0.3)<1e-9&&Math.abs(pairY.y-Math.min(corner.columnY,adjacentY.columnY)+0.15)<1e-9&&Math.abs(pairY.W-(Math.abs(corner.columnY-adjacentY.columnY)+0.3))<1e-9,'corner Y-link must span the exact two column faces');
 assert.ok(Math.abs(pairX.x-Math.min(corner.columnX,adjacentX.columnX)+0.15)<1e-9&&Math.abs(pairX.L-(Math.abs(corner.columnX-adjacentX.columnX)+0.3))<1e-9&&Math.abs(pairX.y-(corner.columnY-0.15))<1e-9&&Math.abs(pairX.W-0.3)<1e-9,'corner X-link must span the exact two column faces');
}
const overhangItems=[
 {...perimeterItems[0],position:{modelRole:'sideEccentric',allowOutsideXMin:true,allowOutsideXMax:true,allowOutsideYMin:true,allowOutsideYMax:true}},
 perimeterItems[1],
 perimeterItems[2]
];
const overhangModel=projectGridLinkedShapes({grid:structuralGrid,site:{width:10,length:15}},overhangItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const overhangFootings=overhangModel.shapes.filter(s=>s.item.gridKind==='foundation'&&s.side);
assert.equal(overhangFootings.length,12,'explicitly permitted perimeter overhangs must not disable grid-linked footing generation');
assert.ok(overhangFootings.some(s=>s.x<0)&&overhangFootings.some(s=>s.x+s.L>10)&&overhangFootings.some(s=>s.y<0)&&overhangFootings.some(s=>s.y+s.W>15),'all four explicitly permitted edge overhangs must remain visible in their true geometry');



// Foundation-neck regression: dimensions are read from saved foundation calculation details, not defaults.
const neckItems=[
 {tool:'foundations',stage:'footingStage',position:{modelRole:'sideEccentric'},details:{count:8,length:1.8,width:1.8,height:0.5,foundationColumnEnabled:false,foundationColumnLength:0.3,foundationColumnWidth:0.3,foundationColumnHeight:0.75}},
 {tool:'foundations',stage:'footingStage',position:{modelRole:'centralFooting'},details:{count:8,length:1.8,width:1.8,height:0.5,foundationColumnEnabled:true,foundationColumnLength:0.3,foundationColumnWidth:0.3,foundationColumnHeight:0.75}},
 {tool:'beam',stage:'groundBeamStage',details:{count:8,length:3.23,width:0.3,height:0.5,elementStage:'groundBeamStage'}},
 {tool:'beam',stage:'groundBeamStage',details:{count:4,length:3.24,width:0.3,height:0.5,elementStage:'groundBeamStage'}},
 {tool:'beam',stage:'groundBeamStage',details:{count:12,length:4.9,width:0.3,height:0.5,elementStage:'groundBeamStage'}},
 {tool:'column',stage:'groundColumnStage',details:{count:16,length:0.35,width:0.4,height:3.2,elementStage:'groundColumnStage'}}
];
const withNecks=projectGridLinkedShapes({grid:structuralGrid},neckItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const necks=withNecks.shapes.filter(s=>s.item.gridKind==='foundationNeck');
assert.equal(necks.length,16,'each saved footing calculation must generate one foundation neck per footing');
assert.ok(necks.every(n=>Math.abs(n.L-0.3)<1e-9&&Math.abs(n.W-0.3)<1e-9&&Math.abs(n.H-0.75)<1e-9),'foundation neck dimensions must come directly from saved foundationColumn fields');
assert.ok(necks.every(n=>Math.abs(n.z)<1e-9),'foundation necks must start at the top face of their matching footing');
assert.ok(necks.every(n=>Math.abs(n.x+n.L/2-n.columnX)<1e-9&&Math.abs(n.y+n.W/2-n.columnY)<1e-9),'foundation necks must be centered on their matching grid column axes');
const ambiguousGrid={x:[3.2,3.2,3.2],y:[3.2,3.2,3.2],originX:0.2,originY:0.2,columnWidthM:0.4,columnLengthM:0.4,columnHeightM:3};
const ambiguousBeamModel=projectGridLinkedShapes({grid:ambiguousGrid},[{tool:'beam',stage:'groundBeamStage',position:{x:0,y:0,z:0},details:{count:24,length:3.2,width:0.3,height:0.4,elementStage:'groundBeamStage'}}],{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
assert.equal(ambiguousBeamModel.shapes.filter(s=>s.item.gridKind==='beam').length,0,'equal X/Y spans must not be auto-assigned from length alone');
assert.equal(ambiguousBeamModel.beamStageLinks.ground,false,'ambiguous beam orientation must be reported as unlinked instead of guessed');
const groundBeams=withNecks.shapes.filter(s=>s.item.gridKind==='beam');
assert.equal(groundBeams.length,24,'saved ground-beam calculations must map to every grid span');
assert.ok(groundBeams.every(b=>Math.abs(b.z-0.75)<1e-9),'ground beams must sit at the top level of matching foundation necks');
const unevenNeckItems=neckItems.map((item,index)=>index===1?{...item,details:{...item.details,foundationColumnHeight:0.9}}:item);
const unevenNeckModel=projectGridLinkedShapes({grid:structuralGrid},unevenNeckItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
assert.equal(unevenNeckModel.shapes.filter(x=>x.item.gridKind==='beam').length,16,'only the sixteen ground-beam spans whose two connected foundation neck tops remain level may be drawn; spans touching the raised neck must be omitted rather than assigned an invented zero elevation');
const explicitUnevenBeamItems=unevenNeckItems.map(item=>item.tool==='beam'?{...item,position:{z:0.1}}:item);
const explicitUnevenModel=projectGridLinkedShapes({grid:structuralGrid},explicitUnevenBeamItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
assert.equal(explicitUnevenModel.shapes.filter(x=>x.item.gridKind==='beam').length,16,'only the sixteen spans whose connected neck elevations are compatible with the saved beam elevation may be drawn; incompatible spans must be omitted');

const mainColumns=withNecks.shapes.filter(s=>s.item.gridKind==='column');
assert.equal(mainColumns.length,16,'saved ground-column calculations must map to all sixteen grid nodes');
assert.ok(mainColumns.every(c=>Math.abs(c.L-0.35)<1e-9&&Math.abs(c.W-0.4)<1e-9&&Math.abs(c.H-3.2)<1e-9),'main-column dimensions and height must come from the saved ground-column calculation');
assert.ok(mainColumns.every(c=>Math.abs(c.z-1.25)<1e-9),'main columns must start above the saved ground beams');
assert.ok(withNecks.linkedItems.has(neckItems[5]),'saved ground-column calculation must be marked as linked to the 3D model');
const editedColumnItems=neckItems.map(x=>x.tool==='column'?{...x,details:{...x.details,length:0.45,height:3.4}}:x);
const editedModel=projectGridLinkedShapes({grid:structuralGrid},editedColumnItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const editedColumns=editedModel.shapes.filter(s=>s.item.gridKind==='column');
assert.ok(editedColumns.every(c=>Math.abs(c.L-0.45)<1e-9&&Math.abs(c.H-3.4)<1e-9),'editing and resaving column dimensions must immediately update the generated 3D columns');
const upperItems=[...neckItems,
 {tool:'column',stage:'upperColumnStage',position:{z:4.8},details:{count:16,length:0.3,width:0.35,height:2.9,elementStage:'upperColumnStage'}},
 {tool:'column',stage:'roofColumnStage',position:{z:7.7},details:{count:16,length:0.3,width:0.35,height:0.8,elementStage:'roofColumnStage'}}
];
const upperModel=projectGridLinkedShapes({grid:structuralGrid},upperItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
const upperShapes=upperModel.shapes.filter(x=>x.item.gridKind==='column'&&x.item.details?.elementStage==='upperColumnStage');
const roofShapes=upperModel.shapes.filter(x=>x.item.gridKind==='column'&&x.item.details?.elementStage==='roofColumnStage');
assert.equal(upperShapes.length,16,'upper-floor columns must use saved dimensions and the explicit saved Z level');
assert.equal(roofShapes.length,16,'roof columns must use saved dimensions and the explicit saved Z level');
const roofBeamItems=[
 {tool:'beam',stage:'roofBeamStage',position:{z:7.7},details:{count:8,length:3.23,width:0.3,height:0.45,elementStage:'roofBeamStage'}},
 {tool:'beam',stage:'roofBeamStage',position:{z:7.7},details:{count:4,length:3.24,width:0.3,height:0.45,elementStage:'roofBeamStage'}},
 {tool:'beam',stage:'roofBeamStage',position:{z:7.7},details:{count:12,length:4.9,width:0.3,height:0.45,elementStage:'roofBeamStage'}}
];
const roofBeamModel=projectGridLinkedShapes({grid:structuralGrid},roofBeamItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4',slab:'#5'});
const roofBeams=roofBeamModel.shapes.filter(x=>x.item.gridKind==='beam');
assert.equal(roofBeams.length,24,'roof beams must map to all spans of the 4 by 4 grid');
assert.ok(roofBeams.every(x=>Math.abs(x.z-7.7)<1e-9),'roof beams must use their saved elevation, not a guessed ground-floor height');
assert.ok(app.includes("modelViewMode==='roof'")&&app.includes("'roofSlabStage'")&&app.includes('faceRecords.sort((a,b)=>a.depth-b.depth||a.order-b.order)'),'roof inspection mode must expose roof beams separately from the slab while visible faces are sorted by camera depth');
const combinedStageItems=[...neckItems.slice(0,6),...roofBeamItems];
const combinedStageModel=projectGridLinkedShapes({grid:structuralGrid},combinedStageItems,{column:'#1',foundations:'#2',beam:'#3',voile:'#4',slab:'#5'});
const combinedGroundBeams=combinedStageModel.shapes.filter(x=>x.item.gridKind==='beam'&&x.item.details?.elementStage==='groundBeamStage');
const combinedRoofBeams=combinedStageModel.shapes.filter(x=>x.item.gridKind==='beam'&&x.item.details?.elementStage==='roofBeamStage');
assert.equal(combinedGroundBeams.length,24,'ground beams must remain linked when roof beams are also saved in the same project');
assert.equal(combinedRoofBeams.length,24,'roof beams must link to a fresh copy of the grid spans, independent of ground beams');
assert.ok(combinedGroundBeams.every(x=>Math.abs(x.z-0.75)<1e-9)&&combinedRoofBeams.every(x=>Math.abs(x.z-7.7)<1e-9),'each beam level must retain its own saved or neck-derived elevation');
assert.ok(combinedStageModel.linkedItems.has(neckItems[2])&&combinedStageModel.linkedItems.has(roofBeamItems[0]),'both ground and roof beam calculation records must be marked linked');

const slabItem={tool:'slab',stage:'roofSlabStage',position:{z:8.15},details:{count:1,length:15,width:10,height:0.18,elementStage:'roofSlabStage'}};
const slabModel=projectGridLinkedShapes({grid:structuralGrid},[slabItem],{column:'#1',foundations:'#2',beam:'#3',voile:'#4',slab:'#5'});
const slabShape=slabModel.shapes.find(x=>x.item.gridKind==='slab');
assert.ok(slabShape,'a saved roof slab matching the 10 by 15 metre grid must be linked');
assert.ok(Math.abs(slabShape.L-10)<1e-9&&Math.abs(slabShape.W-15)<1e-9&&Math.abs(slabShape.z-8.15)<1e-9&&Math.abs(slabShape.H-0.18)<1e-9,'roof slab must use the project footprint, saved thickness and explicit Z level');
const noLevelSlab=projectGridLinkedShapes({grid:structuralGrid},[{...slabItem,position:{z:0}}],{column:'#1',foundations:'#2',beam:'#3',voile:'#4',slab:'#5'});
assert.equal(noLevelSlab.shapes.filter(x=>x.item.gridKind==='slab').length,0,'slabs without explicit elevation must not be placed at an assumed level');
assert.ok(upperShapes.every(x=>Math.abs(x.z-4.8)<1e-9&&Math.abs(x.H-2.9)<1e-9),'upper columns must start at their saved level without guessed storey heights');
assert.ok(roofShapes.every(x=>Math.abs(x.z-7.7)<1e-9&&Math.abs(x.H-0.8)<1e-9),'roof columns must start at their saved roof level');
const upperWithoutLevel=projectGridLinkedShapes({grid:structuralGrid},[{tool:'column',stage:'upperColumnStage',position:{z:0},details:{count:16,length:0.3,width:0.35,height:2.9,elementStage:'upperColumnStage'}}],{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
assert.equal(upperWithoutLevel.shapes.filter(x=>x.item.gridKind==='column'&&x.item.details?.elementStage==='upperColumnStage').length,0,'upper columns without an explicit saved level must not be placed at an assumed elevation');
const noNeckData=projectGridLinkedShapes({grid:structuralGrid},[
 {tool:'foundations',position:{modelRole:'sideEccentric'},details:{count:8,length:1.8,width:1.8,height:0.5}}
],{column:'#1',foundations:'#2',beam:'#3',voile:'#4'});
assert.equal(noNeckData.shapes.filter(s=>s.item.gridKind==='foundationNeck').length,0,'missing saved neck dimensions must not create a guessed neck');

const sideShapes=linked.shapes.filter(s=>s.item.gridKind==='foundation'&&s.side);
const centralShapes=linked.shapes.filter(s=>s.item.gridKind==='foundation'&&s.centralIndex!==undefined);
const leftSide=sideShapes.filter(s=>s.side==='L'),rightSide=sideShapes.filter(s=>s.side==='R');
const redressShapes=linked.shapes.filter(s=>s.item.gridKind==='redress');
const stripShape=linked.shapes.find(s=>s.item.gridKind==='strip');
const voileShape=linked.shapes.find(s=>s.item.gridKind==='voile');
const columnShapes=linked.shapes.filter(s=>s.item.gridKind==='column');
assert.equal(columnShapes.length,0,'main columns must not be previewed before saved ground-column calculations');
assert.ok(sideShapes.every(f=>{
 const neck=necks.find(n=>n.item.gridLabel===f.item.gridLabel);
 return !!neck&&neck.x>=f.x-1e-9&&neck.y>=f.y-1e-9&&neck.x+neck.L<=f.x+f.L+1e-9&&neck.y+neck.W<=f.y+f.W+1e-9&&Math.abs(f.z+f.H-neck.z)<1e-9;
}),'each eccentric foundation neck must sit fully over its footing, with its base at the footing top');
assert.ok(sideShapes.every(f=>{
 const neck=necks.find(n=>n.item.gridLabel===f.item.gridLabel);
 if(!neck)return false;
 const footingCenter=f.x+f.L/2,neckCenter=neck.x+neck.L/2;
 return Math.abs(neckCenter-footingCenter)>0.5&&
  (f.side==='L'?neckCenter<footingCenter:neckCenter>footingCenter);
}),'eccentric foundation necks must retain the outward column offset on side footings');
assert.ok(withNecks.shapes.filter(s=>s.item.gridKind==='foundationNeck'&&s.item.gridLabel.includes('E')).every(n=>{
 const f=sideShapes.find(x=>x.item.gridLabel===n.item.gridLabel);
 return !!f&&Math.abs(n.x+n.L/2-(f.x+f.L/2))>0.5&&
  (f.side==='L'?n.x+n.L/2<f.x+f.L/2:n.x+n.L/2>f.x+f.L/2);
}),'A and D foundation necks must retain the same eccentric axis as their side columns');
assert.ok(app.includes("const eccentricMarkers=modelViewMode==='foundations'?shapes.filter")&&app.includes("stroke-dasharray=\"5 4\"")&&app.includes("faces+eccentricMarkers"),'foundation view must visibly mark the eccentric offset between side footing centers and A/D column axes');
assert.ok(centralShapes.every(f=>{
 const label=String.fromCharCode(65+f.centralIndex)+'-'+(f.axisIndex+1);
 const neck=necks.find(c=>String(c.item.gridLabel||'').startsWith(label+' ·'));
 return !!neck&&Math.abs(neck.x+neck.L/2-f.columnX)<1e-9&&Math.abs(neck.y+neck.W/2-f.columnY)<1e-9&&neck.x>=f.x-1e-9&&neck.y>=f.y-1e-9&&neck.x+neck.L<=f.x+f.L+1e-9&&neck.y+neck.W<=f.y+f.W+1e-9&&Math.abs(f.z+f.H-neck.z)<1e-9;
}),'central and front/rear eccentric foundation necks must stay on their saved column axes and fully over their footings');
assert.ok(app.includes('const renderShapes=shapes.filter(visibleInMode)')&&app.includes('faceRecords.sort((a,b)=>a.depth-b.depth||a.order-b.order)'),'3D rendering must depth-sort individual visible faces after applying the selected inspection view');
assert.ok(app.includes('const shadeHex=(hex,delta)=>')&&app.includes('shadeHex(s.color,f.shade)')&&app.includes('sideDefs=[depthX>=0?{ids:[1,2,6,5],shade:-34}:{ids:[0,3,7,4],shade:-34},depthY>=0?{ids:[3,2,6,7],shade:-18}:{ids:[0,1,5,4],shade:-18}]'),'3D concrete faces must use opaque angle-selected adjacent prism faces, never alpha transparency');
assert.ok(!app.includes("s.color+'cc'")&&!app.includes("s.color+'99'"),'3D structural faces must not use translucent hex-alpha fills');
assert.equal(sideShapes.length,8,'eight side eccentric footings must be placed');
assert.equal(leftSide.length,4,'four left side eccentric footings');
assert.equal(rightSide.length,4,'four right side eccentric footings');
assert.ok([...sideShapes,...centralShapes].every(f=>f.x>=-1e-9&&f.y>=-1e-9&&f.x+f.L<=10+1e-9&&f.y+f.W<=15+1e-9), 'every linked footing, including front and rear rows and all four corners, must remain inside the property');
assert.ok(centralShapes.filter(f=>f.axisIndex===0).every(f=>Math.abs(f.y)<1e-9), 'rear (-Y) internal footings must align their rear edge with the property line');
assert.ok(centralShapes.filter(f=>f.axisIndex===3).every(f=>Math.abs(f.y+f.W-15)<1e-9), 'front (+Y) internal footings must align their front edge with the property line');
assert.ok(sideShapes.filter(f=>f.axisIndex===0).every(f=>Math.abs(f.y)<1e-9)&&sideShapes.filter(f=>f.axisIndex===3).every(f=>Math.abs(f.y+f.W-15)<1e-9), 'corner footings must be shifted inward on both intersecting property edges');
assert.ok([...sideShapes,...centralShapes].every(f=>Math.abs(f.columnX-(f.side==='L'?0.15:f.side==='R'?9.85:f.columnX))<1e-9&&Number.isFinite(f.columnY)), 'footing movement must preserve the saved column axes');
assert.ok(stripShape&&Math.abs(stripShape.y)<1e-9&&voileShape&&Math.abs(voileShape.y)<1e-9, 'rear strip footing and rear wall must start at the negative Y property edge');
assert.ok(leftSide.every(s=>Math.abs(s.x)<1e-9&&Math.abs(s.x+s.L-1.8)<1e-9),'left side footings align to x=0 and extend inward');
assert.ok(rightSide.every(s=>Math.abs(s.x+s.L-10)<1e-9&&Math.abs(s.x-8.2)<1e-9),'right side footings align to x=10 and extend inward');
assert.equal(centralShapes.length,8,'eight central footings must occupy the two inner column lines');
assert.ok(centralShapes.every(s=>Math.abs(s.x+s.L/2-(structuralGrid.originX+(s.centralIndex===1?3.23:3.23+3.24)))<1e-9),'central footings remain centered on inner columns');
assert.equal(redressShapes.length,8,'eight one-to-one redressement beams connect side footings to adjacent central footings');
assert.ok(redressShapes.every(s=>s.L>0&&Math.abs(s.W-0.3)<1e-9),'redressement beams span horizontally');
assert.ok(redressShapes.every(s=>{const side=sideShapes.find(f=>f.item.gridLabel===s.item.gridLabel.split(' ↔ ')[0]),central=centralShapes.find(f=>f.item.gridLabel===s.item.gridLabel.split(' ↔ ')[1]);return !!side&&!!central&&Math.abs(s.x-(Math.min(side.columnX,central.columnX)-structuralGrid.columnWidthM/2))<1e-9&&Math.abs(s.x+s.L-(Math.max(side.columnX,central.columnX)+structuralGrid.columnWidthM/2))<1e-9;}),'redressement beams must overlap the full column faces at both ends so the rendered connection has no visible gap');
assert.ok(redressShapes.every(s=>{const side=sideShapes.find(f=>f.item.gridLabel===s.item.gridLabel.split(' ↔ ')[0]),central=centralShapes.find(f=>f.item.gridLabel===s.item.gridLabel.split(' ↔ ')[1]);return !!side&&!!central&&Math.abs(Math.min(s.x,s.x+s.L)-(Math.min(side.columnX,central.columnX)-structuralGrid.columnWidthM/2))<1e-9&&Math.abs(Math.max(s.x,s.x+s.L)-(Math.max(side.columnX,central.columnX)+structuralGrid.columnWidthM/2))<1e-9&&Math.abs(s.y+s.W/2-side.columnY)<1e-9&&Math.abs(side.columnY-central.columnY)<1e-9;}),'redressement beams must reach the side and inner column axes, not stop at footing edges');
assert.ok(structuralItems.every(x=>linked.linkedItems.has(x)),'all explicitly positioned structural items must be marked as linked');

assert.ok(app.includes("function createTest1014Project()"),'10 x 14 verification project creator must exist');
assert.ok(app.includes("x:[3.23,3.24,3.23]")&&app.includes("y:[4.56,4.57,4.57]"),'10 x 14 project grid spacings must sum to 9.70 m by 13.70 m');
assert.ok(app.includes("demoKey:key")&&app.includes("name:'اختبار شامل 10 × 14 م — أبعاد افتراضية'"),'the verification project must be separately named and idempotent');
assert.ok(page.includes('id="createTest1014"'),'projects page must expose the 10 x 14 verification project action');

assert.ok(app.includes("testOnly:true")&&app.includes("name:'اختبار شامل 10 × 14 م — أبعاد افتراضية'"),'the sample project must be explicitly marked as a test-only project');
assert.ok(app.includes("length:1.60,width:1.60,height:0.45,count:8")&&app.includes("length:1.50,width:1.50,count:8"),'sample side and central footing dimensions must be recorded separately');
assert.ok(app.includes("foundationColumnHeight:0.70")&&app.includes("height:0.40,count:8"),'sample neck and redressement beam dimensions must be recorded');
assert.ok(app.includes("length:14,width:10,height:0.18,count:1"),'sample 10 x 14 roof slab must be recorded');


// Guided project workflow regression checks.
assert.ok(app.includes('function projectWorkflowMarkup(p,index)'), 'each project must expose the ordered setup/foundation/ground-beam/column/roof workflow');
assert.ok(app.includes("activeProjectView=projects[index].workflowStage||'setup'"), 'opening a saved project must resume its saved workflow stage');
assert.ok(app.includes("p.workflowStage='foundation'"), 'saving the plot and axes must advance the project to foundations');
assert.ok(app.includes("data-project-calc=\"groundBeam\"")&&app.includes("elementStage:'groundBeamStage'"), 'ground beam workflow must open the beam calculator with the ground-beam stage selected');
assert.ok(app.includes("data-project-calc=\"column\"")&&app.includes("elementStage:'groundColumnStage'"), 'column workflow must open the column calculator with ground-column stage selected');
assert.ok(app.includes("data-project-calc=\"roofBeam\"")&&app.includes("data-project-calc=\"roofSlab\""), 'roof workflow must offer roof beams and roof slab calculations');
assert.ok(app.includes("data-project-calc=\"stair\"")&&app.includes("stair:{tool:'stair',view:'stair'"),'guided project workflow must place stair calculation after columns and before the roof');
assert.ok(app.includes("data-roof-type=\"solid\"")&&app.includes("data-roof-type=\"hourdis\"")&&app.includes("p.roofType==='hourdis'?'ribbedSlabStage':'solidSlabStage'"),'roof workflow must let the user choose solid reinforced concrete or hourdis with compression slab');
assert.ok(app.includes("hasRoofBeams&&hasRoofSlab"),'roof stage is complete only after both roof beams and the selected slab are saved');
assert.ok(app.includes("if(groundColumnsValid){")&&app.includes("never preview columns from grid defaults"),'main columns must not be drawn from grid defaults before their calculation is saved');

assert.ok(app.includes("activeProjectIndex!==null?projects[activeProjectIndex]:projects[0]"), 'a calculation launched from a project must save into that exact project');
assert.ok(app.includes("returnToProjectWorkflow(savedIndex)"), 'saving a calculation must return to the same project workflow');
assert.ok(app.includes("projectGridLinkedShapes(p,p.items||[]"), 'the 2D plan must refresh from saved structural calculations');
assert.ok(app.includes("activeProjectView==='3d'?'':' hidden'"), 'the 3D project view must stay hidden until explicitly opened');

assert.ok(app.includes('function showCalculator(fromProject=false)')&&app.includes('showCalculator(true)'), 'leaving a project must clear its save target while project calculators preserve it');

assert.ok(app.includes('data-project-calc="redressBeam"')&&app.includes("modelRole:'redressBeam'"), 'foundation workflow must include dedicated redressement beam calculations');
assert.ok(app.includes('data-project-calc="stripFooting"')&&app.includes("foundationType:'strip'"), 'foundation workflow must include dedicated continuous footing calculations');

assert.ok(app.includes("if($('#modelRole'))$('#modelRole').value=cfg.modelRole||''"), 'switching project calculation types must reset stale model-role selection');

assert.ok(app.includes('data-project-calc="sideFooting"')&&app.includes("modelRole:'sideEccentric'")&&app.includes('data-project-calc="centralFooting"')&&app.includes("modelRole:'centralFooting'"), 'foundation workflow must distinguish eccentric side footings from central footings');

assert.ok(app.includes(`data-project-open="'+i+'"`)&&app.includes("showProjectDetail(Number(card.dataset.projectOpen))"), 'tapping a project card must open that project');


// Project-first landing screen: plot setup first, workflow icons only after save.
assert.ok(app.includes("function showTools(){showProjectsPage();}"),'the home navigation must return to the project list');
assert.ok(app.includes('class="project project-name-card" data-project-open=')&&app.includes("showProjectDetail(Number(card.dataset.projectOpen))"),'the landing screen must show project names that open their own project');
assert.ok(app.includes("projectWorkflowMarkup(p,index)+projectGridMarkup(p)+(p.grid?.x?.length&&p.grid?.y?.length?projectFoundationNumberMarkup(p):'')"),'project setup must open first; numbered footing controls appear only after the axes are saved');
assert.ok(css.includes('.project-setup-mode>.project-workflow{display:none!important}')&&css.includes('.project-workflow-mode>.project-workflow{display:block!important}')&&css.includes('.project-setup-mode>.project-grid-setup{display:block!important}'), 'plot setup must hide stage icons and show only the plot form; workflow mode must show stage icons');
assert.ok(app.includes("activeProjectView='foundation';renderProjectDetail(index)")&&app.includes("if(!xs||!ys||!section||"), 'saving the plot with axes and column section must navigate to the separate foundation workflow');
assert.ok(!app.includes('id="gridColumnHeight"'), 'the initial plot page must ask for column section only, not column height');
assert.ok(app.includes('data-scroll-grid')&&app.includes("root.querySelector('.project-grid-setup')?.scrollIntoView"), 'workflow retains the setup navigation hook without showing it on the plot page');

assert.ok(app.includes("+' / 6</small>"),'project workflow progress must count all six stages');
assert.ok(css.includes('.project-step:nth-child(1) .project-step-icon')&&css.includes('.project-detail-title{')&&css.includes('.project-calculation{')&&css.includes('.budget-metrics{'), 'project pages and stage icons must use the refreshed visual system');

assert.ok(css.includes('--lux-gold:#b18a43')&&css.includes('--lux-black:#17191c'),'premium charcoal and gold theme must be present');
assert.ok(css.includes('.project-step .project-step-icon')&&css.includes('background:linear-gradient(145deg,#fffdf8,#f1e6ce)'),'workflow icons must use restrained gold styling');
assert.ok(css.includes('.save-calc{background:linear-gradient(100deg,#202124,#80612f)'),'primary save action must use black and gold');

assert.ok(app.includes('data-project-workspace-lang')&&app.includes("language.onclick=toggleLanguage"), 'project calculator must expose an in-workspace language switch');
assert.ok(app.includes("!document.body.classList.contains('calculator-mode')"), 'changing language inside a calculator must not navigate away from the current calculation');
assert.ok(app.includes("back.onclick=()=>returnToProjectWorkflow(index)"), 'project calculator must expose a working return-to-project action');
assert.ok(css.includes('.workspace-nav [data-project-workspace-lang]'), 'project calculator language switch must have visible styling');

assert.ok(app.includes("const values=inCalculator?[...document.querySelectorAll('#workspaceCard input,#workspaceCard select,#workspaceCard textarea')]"), 'language switching inside a calculator must preserve entered form values');

assert.ok(app.includes('data-project-3d-open>▦')&&app.includes('فتح الرسم 2D و3D'),'workflow pages must expose a clear 2D/3D drawing button');
assert.ok(app.includes('function projectDrawing2DHtml(p)')&&app.includes('projectDrawing2DHtml(p)+projectModel3DHtml(p)'),'the drawing page must display both the 2D plan and 3D model');
assert.ok(app.includes('const minX=Math.min(0,...drawItems.map(v=>v.x))')&&app.includes('maxY=Math.max(siteW,yOuter,...drawItems.map(v=>v.y+v.W))'), '2D plan viewport must expand to include plot boundaries and all out-of-bound elements');
assert.ok(app.includes('const positional=(p.items||[]).filter')&&app.includes('يوجد \'+unplaced+\' عنصر محفوظ لم يُحدَّد موقعه'), '2D plan must draw saved elements with coordinates and warn about unplaced calculations instead of guessing');
assert.ok(app.includes("root.querySelectorAll('[data-project-3d-open]').forEach"),'the drawing button in the workflow must open the drawing page');


const linkedShapes=app.slice(app.indexOf('function projectGridLinkedShapes(p,items,colors){'),app.indexOf('function projectDrawing2DHtml(p){'));
assert.ok(linkedShapes.includes('rawX=Number(item.position?.x||0),rawY=Number(item.position?.y||0)')&&linkedShapes.includes('const px=rawX,py=rawY')&&linkedShapes.includes('x:px,y:py,z:Number(item.position?.z??-H)'),'strip foundations must honor their saved plan origin in both X and Y');

assert.ok(page.includes('id="allowOutsideXMin"')&&page.includes('id="allowOutsideXMax"')&&page.includes('id="allowOutsideYMin"')&&page.includes('id="allowOutsideYMax"'),'foundation form must expose independent overhang permissions for all four plot edges');
assert.ok(app.includes('allowOutsideXMin:!!$(\'#allowOutsideXMin\')?.checked')&&app.includes('allowOutsideYMax:!!$(\'#allowOutsideYMax\')?.checked'),'each footing calculation must persist its selected overhang permissions');
assert.ok(app.includes('position[key]===true'),'editing a saved footing must restore its overhang permissions');
const drawing2D=app.slice(app.indexOf('function projectDrawing2DHtml(p){'),app.indexOf('function projectModel3DHtml(p){'));
assert.ok(drawing2D.includes('const sx=v=>pad+(v-minX)*scale,sy=v=>pad+(maxY-v)*scale'),'2D plan must map positive Y upward');
assert.ok(drawing2D.includes("+Y · '")&&drawing2D.includes("−Y · '")&&drawing2D.includes(">+X</text>")&&drawing2D.includes(">−X</text>"),'2D plan must label all four coordinate directions');
assert.ok(drawing2D.includes('Les semelles dépassant la parcelle')&&drawing2D.includes('const minX=Math.min(0,...drawItems.map(v=>v.x))'),'2D viewport must expand to show complete footings outside plot boundaries');
assert.ok(!drawing2D.includes('clipPath')&&!drawing2D.includes('planClip'),'2D drawing must not visually clip footing geometry');

 
// The 3D orientation compass must follow the same projection as the model at every rotation.
const compassStart=app.indexOf('function projectModelAxisCompass(');
const compassEnd=app.indexOf('\nfunction projectModel3DHtml',compassStart);
const compassSource=app.slice(compassStart,compassEnd);
assert.ok(compassSource,'3D axis compass helper must exist');
const projectModelAxisCompass=new Function(compassSource+'; return projectModelAxisCompass;')();
const compass45=projectModelAxisCompass(45,100,100,30);
assert.ok(compass45.includes('class="model-axis-compass"')&&['>+X</text>','>−X</text>','>+Y</text>','>−Y</text>','>+Z</text>','>−Z</text>'].every(label=>compass45.includes(label)),'3D compass must label both directions of all three axes');
assert.ok(compass45.includes('x2="100" y2="130"')&&compass45.includes('x2="70" y2="100"'),'at 45 degrees the compass must project +X downward and +Y left, matching the 3D camera transform');
const compass0=projectModelAxisCompass(0,100,100,30),compass90=projectModelAxisCompass(90,100,100,30),compass180=projectModelAxisCompass(180,100,100,30),compass270=projectModelAxisCompass(270,100,100,30);
const axisLineEnds=svg=>[...svg.matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g)].map(m=>m.slice(1).map(Number));
assert.ok(axisLineEnds(compass0)[0][2]>100&&axisLineEnds(compass0)[0][3]>100,'at zero rotation +X must project right and down');
assert.ok(axisLineEnds(compass90)[0][2]<100&&axisLineEnds(compass90)[0][3]>100,'at 90 degrees +X must project left and down');
assert.ok(axisLineEnds(compass180)[0][2]<100&&axisLineEnds(compass180)[0][3]<100,'at 180 degrees +X must project left and up');
assert.ok(axisLineEnds(compass270)[0][2]>100&&axisLineEnds(compass270)[0][3]<100,'at 270 degrees +X must project right and up');
assert.ok([compass0,compass90,compass180,compass270].every(svg=>['>+X</text>','>−X</text>','>+Y</text>','>−Y</text>','>+Z</text>','>−Z</text>'].every(label=>svg.includes(label))),'all rotation states must retain positive and negative axis labels');
assert.ok(app.includes('const axisCompass=projectModelAxisCompass(projectModelAngle,width-64,height-58,30)')&&app.includes("+faces+eccentricMarkers+axisCompass+'</svg>"),'the live 3D model must display the compass and update it with model rotation');

 
// Numbered footing workflow: bulk creation, per-number boundary permissions, and explicit coordinates.
assert.ok(app.includes('function foundationNumberList(raw,maxId)')&&app.includes("text.split(/[.,،;؛\\s]+/)"),'numbered footing input must accept dot-separated number lists such as 1.2.3.4');
assert.ok(app.includes('data-foundation-create')&&app.includes("next.foundations.push({id:id++,x:null,y:null,L,W,H,boundary:'inside'})"),'bulk footing creation must assign stable sequential numbers without inventing positions');
assert.ok(app.includes('data-foundation-boundary')&&app.includes("set.has(f.id)?{...f,boundary:mode}:f"),'boundary mode must apply only to the selected footing numbers');
assert.ok(app.includes("raw===undefined||String(raw).trim()===''")&&app.includes("return NaN"),'blank X/Y coordinates must be rejected rather than silently converted to zero');
assert.ok(app.includes('data-foundation-connect')&&app.includes('const paths=[]')&&app.includes('last.ids[last.ids.length-1]===pair[0]')&&app.includes('next.connections.push(path)'),'consecutive table rows must save as one continuous numbered footing path');
assert.ok(app.includes("['groundBeamStage','tieBeamStage','numberedTieBeam'].includes(stage)"),'the 3D foundations view must display numbered tie beams as well as grid tie beams');

assert.ok(app.includes('function projectNumberedFoundationDrawing2D(p)')&&app.includes('projectNumberedFoundationDrawing2D(p);'),'numbered footing layout must appear on the project 2D drawing even when the project has no grid axes');
assert.ok(app.includes("gridKind:'foundation',gridLabel:'F'+f.id")&&app.includes("z:-H,L,W,H"),'numbered footing positions must become 3D foundation solids at the footing base level');
assert.ok(app.includes("stage:type==='strip'?'numberedStrip':'numberedTieBeam'")&&app.includes('rotation,color:type==='),'numbered connections must create correctly oriented 3D tie-beam or strip-foundation solids');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must be bumped for the numbered footing drawing and 3D integration');


assert.ok(app.includes('function projectTieBeamSection(p,a,b)')&&app.includes('beamLength=type===\'beam\'?length-trimA-trimB:length')&&app.includes('L:beamLength,W:width'),'numbered 3D tie beams must extend between the two outer column faces');
assert.ok(app.includes('sx0=ax-ux*trim,sy0=ay-uy*trim,ex0=bx+ux*trim,ey0=by+uy*trim')&&app.includes('sx0+nx,sy0+ny')&&app.includes('projectTieBeamSection(p,a,b)'),'numbered 2D tie beams must extend between the two outer column faces using the same column section');
assert.ok(app.includes('عارضة الربط تمتد من الوجه الخارجي للعمود الأول إلى الوجه الخارجي للعمود الثاني')&&app.includes('Les longrines vont de la face extérieure du premier poteau à la face extérieure du second'),'the drawing legend must describe the outer-face tie beam connection');
assert.ok(app.includes("if(unauthorized.length){alert(")&&app.includes("return}\n  p.foundationLayout=next;if(!save())"),'a footing that crosses an unapproved property edge must not be saved');
assert.ok(!app.includes("const numberedLayout=p.foundationLayout||{},numberedFoundations=numberedLayout.foundations||[];"),'the 3D model must not duplicate numbered footing solids already supplied by projectGridLinkedShapes');
assert.ok(app.includes("z:-H,L,W,H,color:colors.foundations")&&app.includes('footingBottomZ=-Number(a.H)')&&app.includes('z:footingBottomZ'),'numbered footing and tie-beam geometry must use the same footing-bottom elevation, with independent beam height');
assert.ok(app.includes("const numbered=projectNumberedFoundationDrawing2D(p);return numbered||")&&app.includes("gridRect+axes+elements+direction+'</svg></div>"),'the numbered plan must appear without axes and must not be duplicated when the axis drawing exists');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must be refreshed after boundary validation and model deduplication');

// Axis-driven footing placement: saved grid intersections create the numbered footing centers automatically.
assert.ok(app.includes('gridGeometry.xPositions.flatMap')&&app.includes('gridGeometry.yPositions.map'),'numbered footing centers must come from every saved X/Y axis intersection');
assert.ok(app.includes('autoFromGrid:true')&&app.includes('centerSource:\'grid\'')&&app.includes('axisLabel:node.label'),'each generated footing must retain its grid-derived center and axis label');
assert.ok(app.includes('id="gridFootingL"')&&app.includes('id="gridFootingW"')&&app.includes('id="gridFootingH"'),'the project setup page must collect footing dimensions before saving the plan');
assert.ok(app.includes('id="fn-x-')&&app.includes('id="fn-y-')&&app.includes('readonly aria-label="X مركز القاعدة من المحاور"'),'axis-derived footing centers must be displayed read-only instead of requesting manual coordinates');
assert.ok(app.includes('numberedFootingConcrete')&&app.includes('Number(f.L)*Number(f.W)*Number(f.H)'),'project totals and printable report must include concrete volume of numbered footings');

// Tie-beam safety: reject different footing bottom levels and coincident consecutive centers.
assert.ok(app.includes("type==='tieBeam'&&selected.some(pair=>Math.abs(Number(pair[0].H)-Number(pair[1].H))>1e-6)"),'tie beams must not be generated across different footing bottom levels');
assert.ok(app.includes("Math.hypot(Number(pair[1].x)-Number(pair[0].x),Number(pair[1].y)-Number(pair[0].y))<1e-7"),'connection chains must reject consecutive footings with coincident centers');
assert.ok(app.includes("levelDatum:type==='tieBeam'?'footing-bottom':'axis'"),'saved tie beams must record the footing-bottom vertical datum');

// Numbered footing reinforcement regression: each footing is calculated from its own dimensions and saved cut/stock plan.
assert.ok(app.includes('data-foundation-rebar-all'),'all numbered footings must be calculated from one shared reinforcement action');
assert.ok(app.includes('CalcEngine.foundationGridTakeoff(Number(target.L),Number(target.W),layerCount,{diameterX:diameterMm,diameterY:diameterMm,spacingXcm:15,spacingYcm:15,deductionCm:5,bendLengthCm:20,stockLengthM:12})'),'each numbered footing must use the shared diameter, selected layer count, 15cm spacing, 5cm total deduction and 20cm bends');
assert.ok(app.includes('id="fn-global-diameter"')&&app.includes('id="fn-global-mesh"')&&app.includes('data-foundation-rebar-all'),'numbered footing reinforcement must use one global diameter and one global mesh selection for every footing');
assert.ok(app.includes("diameterMm=Number(root.querySelector('#fn-global-diameter')?.value)")&&app.includes("layerCount=mesh==='top-bottom'?2:1")&&app.includes('spacingXcm:15,spacingYcm:15'),'all numbered footings must use the common diameter, selected one/two mesh layers, and fixed 15 cm spacing');
assert.ok(app.includes("row.direction==='gridX'")&&app.includes('row.installedLength')&&app.includes('row.qty'),'each numbered footing must display automatic X/Y bar counts and individual installed cut lengths, not only a total weight');
assert.ok(app.includes('خصم 2.5 سم من كل جهة')&&app.includes('ثنية 20 سم عند كل طرف')&&app.includes('Espacement 15 cm dans les deux directions'),'numbered footing panel must disclose the automatic cut-length rule');
assert.ok(app.includes('target.reinforcement={calculated:true,diameterMm,diameterX:diameterMm,diameterY:diameterMm,mesh,layerCount,spacingXcm:15,spacingYcm:15,deductionCm:5,bendLengthCm:20,stockLengthM:12'),'saved numbered footing reinforcement must retain the global diameter, mesh layers and fixed spacing');
assert.ok(app.includes("f.reinforcement?.weightKg"),'numbered footing reinforcement weight must contribute to project steel totals');
assert.ok(app.includes("'rebar:'+x.diameter+':bar12'"),'numbered footing 12m bars must contribute to project material requirements');

assert.ok(app.includes("numberedCuts.forEach((cuts,d)=>{const plan=CalcEngine.cutPlan(cuts,12)"),'numbered footing cuts must be optimized together by diameter across the project instead of summing isolated bar counts');

assert.ok(app.includes('geometryChanged?{reinforcement:null}:{}'),'changing footing dimensions must invalidate the previously calculated footing reinforcement');


// 2D connection geometry: rotated tie-beams and strip foundations must use their real plan angle.
assert.ok(app.includes("const rotation=Number(v.rotation||0)*180/Math.PI,transform=rotation?' transform=\"rotate('"),'the 2D plan must rotate connected beams to match their real X/Y direction');
assert.ok(app.includes("const rotation=Math.atan2(dy,dx)"),'connection direction must be derived from the actual footing-center coordinates');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must match the accurate 2D connection rendering');

assert.ok(app.includes('sameDimensions&&prior.reinforcement?{reinforcement:prior.reinforcement}:{}'),'unchanged footing dimensions must preserve the already calculated reinforcement when the grid is saved again');

 
// Eccentric footing geometry: the column axis is immutable while the footing centre follows explicit offsets.
assert.ok(app.includes("axisX:node.x,axisY:node.y,offsetX,offsetY,positionMode:offsetX||offsetY?'eccentric':'centered',x:node.x+offsetX,y:node.y+offsetY"),'generated footings must retain grid axes separately from their shifted concrete centre');
assert.ok(app.includes("id=\"fn-ox-'+f.id+'\"")&&app.includes("id=\"fn-oy-'+f.id+'\""),'each numbered footing must expose explicit X and Y eccentric offsets');
assert.ok(app.includes("x=axisX+offsetX,y=axisY+offsetY"),'saving footing offsets must derive the concrete centre from the fixed axis');
assert.ok(app.includes("axisX<x-L/2-1e-7||axisX>x+L/2+1e-7||axisY<y-W/2-1e-7||axisY>y+W/2+1e-7"),'a footing must continue to contain its column axis after eccentric displacement');
assert.ok(app.includes("Math.abs(ax-f.x)>1e-7||Math.abs(ay-f.y)>1e-7"),'2D drawing must show the offset between the footing centre and the fixed column axis');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must match eccentric footing geometry');

assert.ok(app.includes("s.item.stage==='numberedFooting'")&&app.includes("project(ax,ay,z)"),'3D foundations view must show the fixed column axis separately from an eccentric numbered footing centre');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must match 3D eccentric footing markers');

assert.ok(app.includes("axisX:Number.isFinite(Number(f.axisX))?Number(f.axisX):x,axisY:Number.isFinite(Number(f.axisY))?Number(f.axisY):y"),'3D footing geometry must retain the real fixed column-axis coordinates for eccentricity markers');

assert.ok(app.includes("type==='beam'?(Number.isFinite(Number(a.axisX))?Number(a.axisX):Number(a.x))"),'3D tie beams must use the fixed column axes rather than shifted eccentric footing centres');
assert.ok(app.includes("c.type==='tieBeam'?(Number.isFinite(Number(a.axisX))?Number(a.axisX):Number(a.x))"),'2D tie beams must use the fixed column axes rather than shifted eccentric footing centres');
assert.ok(app.includes("القاعدة الشريطية تصل بين مركزي القاعدتين"),'the 2D plan must distinguish tie-beam axis connections from strip-footing centre connections');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must match tie-beam axis alignment');

// Numbered tie-beam pairing and section display regressions.
assert.ok(app.includes("eccentric(pair[0])===eccentric(pair[1])"),'a numbered tie beam must connect exactly one eccentric side footing and one centered footing');
assert.ok(app.includes("positionMode==='eccentric'"),'tie-beam validation must use the saved eccentric footing designation');
assert.ok(app.includes("Math.round(Number(c.width)*100)+' × '+Math.round(Number(c.height)*100)+' cm"),'saved tie-beam section width and height must be shown in the connection summary');
assert.ok(app.includes("Math.round(Number(c.width)*100)+'×'+Math.round(Number(c.height)*100)+' cm"),'2D tie-beam plan must label the actual section width and height');


// v256: numbered footing details stay collapsed by default to keep the workflow compact.
assert.match(app, /foundation-edit-tools/);
assert.match(app, /قائمة اختيارية ومطوية/);


// v258: named sides A/B/C/D are handled by axis-aware movement and opposite-side matching.
assert.ok(app.includes('function projectFoundationSideIds(')&&app.includes("if(side==='A')y=siteL-W/2")&&app.includes("if(side==='D')x=L/2"),'all four property sides must shift their footing footprints inward on the correct axis');
assert.ok(app.includes('return{...f,axisX,axisY,x,y,offsetX:x-axisX,offsetY:y-axisY'),'side movement must preserve the saved column axes while storing both footing offsets');
assert.ok(app.includes('data-foundation-plan-svg')&&app.includes('finishFoundationDrag')&&app.includes('f.offsetX=f.x-axisX'),'foundation positions must be adjusted by dragging while column axes stay fixed');
assert.ok(!app.includes('data-foundation-side-auto')&&!app.includes('fn-side-select'),'manual dragging must replace the automatic A/B/C/D side selector');
assert.ok(app.includes('data-foundation-guide')&&app.includes('data-foundation-layout-save'),'dragging must show a guide and require an explicit save');

// v259: touch dragging must not be cancelled by vertical browser panning; pointer movement and release are tracked at window level.
assert.ok(css.includes('touch-action:none!important')&&css.includes('overscroll-behavior:contain'),'the numbered footing plan must disable browser touch gestures while dragging');
assert.ok(app.includes("window.addEventListener('pointermove',ev=>{")&&app.includes("window.addEventListener('pointerup',finishFoundationDrag)"),'foundation drag must continue tracking pointer movement and release even when the pointer leaves the SVG');
assert.ok(app.includes("try{foundationPlanSvg.setPointerCapture(ev.pointerId)}catch{}"),'pointer capture failure must not abort drag initialization');
 assert.ok(app.includes("if(!d.lockAxis){if(Math.hypot(rawDx,rawDy)<.025)return;d.lockAxis=Math.abs(rawDx)>=Math.abs(rawDy)?'x':'y';}")&&app.includes("const dx=d.lockAxis==='x'?rawDx:0,dy=d.lockAxis==='y'?rawDy:0"),'footing dragging must choose one movement axis once and keep it locked for the whole gesture');
 assert.ok(app.includes('Math.max(d.axisX-L/2,L/2)')&&app.includes('Math.min(d.axisX+L/2,siteW-L/2)')&&app.includes('Math.max(d.axisY-W/2,W/2)')&&app.includes('Math.min(d.axisY+W/2,siteL-W/2)'),'dragging must clamp the complete footing inside all property boundaries');
assert.ok(sw.includes('3r-calcule-pwa-v270'),'offline cache must refresh the corrected touch dragging behavior');

assert.ok(app.includes('svgH=Math.max(460,Math.ceil(svgW*Math.max(.1,siteL)/Math.max(.1,siteW)))'),'numbered footing SVG must use a portrait viewBox matching the plot aspect ratio');
assert.ok(app.includes('clip-path="url(#foundation-site-clip)"'),'grid axes must be clipped to the property boundary');
assert.ok(css.includes('width:100%;min-width:0;max-width:100%;height:auto;max-height:none'),'numbered footing plan must use the full phone width without a forced 720px crop');



assert.ok(page.includes('data-i="quickHeightAuto"')&&!page.includes('id="quickGroundHeight"')&&!page.includes('id="quickUpperHeight"'),'quick project asks only for plot dimensions, floor count, garage count and entrance; heights are automatic');
assert.ok(app.includes("const groundH=garages>0?4.20:3.20,upperH=3.00")&&app.includes("modelRole:'quickFrameBeam'")&&app.includes("const connections=[];for(let i=0;i<=xBays;i++)"),'quick project must generate automatic storey heights, frame beams and continuous foundation tie-beam runs');
assert.ok(app.includes("modelRole:'quickUpperColumn'")&&app.includes("p.grid&&item.tool==='column'&&!item.position?.modelRole"),'upper-storey columns in quick projects must render individually at every grid node');

// v269 professional polish: keyboard focus, disabled controls, collapsible detail hierarchy and responsive project actions.
assert.ok(css.includes('--focus-ring')&&css.includes('button:focus-visible,a:focus-visible,input:focus-visible'),'interactive controls must have a consistent visible keyboard focus');
assert.ok(css.includes('.advanced-inputs>summary:after')&&css.includes('.advanced-inputs[open]>summary:after'),'advanced options must have a clear collapsed/expanded affordance');
assert.ok(css.includes('.project-actions{flex-wrap:wrap;justify-content:flex-end}')&&css.includes('.project-actions{width:100%;justify-content:flex-start}'),'project actions must remain usable on narrow screens');
assert.ok(css.includes('.price-book-group>summary')&&css.includes('.price-book-group[open]>summary'),'material price groups must have a clear disclosure header');
assert.ok(sw.includes('3r-calcule-pwa-v270')&&sw.includes('style.css?v=226'),'PWA cache must refresh the professional interface refinement');
