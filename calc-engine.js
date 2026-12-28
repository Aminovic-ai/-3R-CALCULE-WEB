(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(root) root.CalcEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const finite=(x)=>Number.isFinite(Number(x));
  const positive=(x)=>finite(x)&&Number(x)>0;
  function concreteVolumeTakeoff(grossM3,deductionM3=0,wastePercent=0){
    if(![grossM3,deductionM3,wastePercent].every(finite)||grossM3<0||deductionM3<0||deductionM3>grossM3+1e-9||wastePercent<0||wastePercent>100) throw new RangeError('Invalid concrete volume adjustment');
    const netM3=Math.max(0,Number(grossM3)-Number(deductionM3));
    const wasteM3=netM3*Number(wastePercent)/100;
    return {grossM3:Number(grossM3),deductionM3:Number(deductionM3),netM3,wasteM3,totalM3:netM3+wasteM3,wastePercent:Number(wastePercent)};
  }
  function prismVolume(length,width,height,count=1){
    if(![length,width,height,count].every(finite)||[length,width,height].some(x=>x<0)||count<1||!Number.isInteger(count)) throw new RangeError('Invalid prism dimensions');
    return length*width*height*count;
  }
  function excavationTakeoff(length,width,depth,count=1,occupiedVolume=0){
    const excavationM3=prismVolume(length,width,depth,count);
    if(!finite(occupiedVolume)||occupiedVolume<0||occupiedVolume>excavationM3) throw new RangeError('Invalid occupied excavation volume');
    return {excavationM3,backfillM3:excavationM3-occupiedVolume};
  }
  function ribbedSlabTakeoff(length,width,totalDepth,toppingThickness,ribWidth,ribCount,count=1){
    if(![length,width,totalDepth,toppingThickness,ribWidth,ribCount,count].every(finite)||length<=0||width<=0||toppingThickness<=0||totalDepth<=toppingThickness||ribWidth<=0||ribWidth*ribCount>width+1e-9||!Number.isInteger(ribCount)||ribCount<1||!Number.isInteger(count)||count<1) throw new RangeError('Invalid ribbed slab dimensions');
    const topping=length*width*toppingThickness;
    const ribs=ribCount*length*ribWidth*(totalDepth-toppingThickness);
    return {volume:(topping+ribs)*count,toppingVolume:topping*count,ribsVolume:ribs*count};
  }
  function stairTakeoff(v){
    const {width,rise,going,steps,waist,landing=0,count=1}=v;
    if(![width,rise,going,steps,waist,landing,count].every(finite)||width<=0||rise<=0||going<=0||waist<=0||steps<1||!Number.isInteger(steps)||landing<0||count<1||!Number.isInteger(count)) throw new RangeError('Invalid stair dimensions');
    const run=going*steps, slope=Math.hypot(rise,run);
    const waistVolume=width*slope*waist;
    const stepsVolume=width*run*rise/2;
    const landingVolume=width*landing*waist;
    return {volume:(waistVolume+stepsVolume+landingVolume)*count,waistVolume:waistVolume*count,stepsVolume:stepsVolume*count,landingVolume:landingVolume*count};
  }
  function wallTakeoff(v){
    const {length,height,openings=0,wallDepth=0,brickL,brickH,brickD=0,joint=0,waste=0}=v;
    if(![length,height,openings,wallDepth,brickL,brickH,brickD,joint,waste].every(finite)||length<=0||height<=0||openings<0||openings>length*height||brickL<=0||brickH<=0||joint<0||joint>=brickL||joint>=brickH||waste<0||waste>100||wallDepth<0||brickD<0||((wallDepth>0)!==(brickD>0))) throw new RangeError('Invalid wall dimensions');
    const netArea=length*height-openings;
    const moduleArea=(brickL+joint)*(brickH+joint);
    const theoreticalBricks=netArea/moduleArea;
    const bricks=Math.ceil(theoreticalBricks*(1+waste/100));
    let mortarVolume=null;
    if(wallDepth>0){
      if(brickD<=0||brickD>wallDepth) throw new RangeError('Brick thickness cannot exceed wall thickness');
      mortarVolume=Math.max(0,netArea*wallDepth-theoreticalBricks*brickL*brickH*brickD);
    }
    return {netArea,theoreticalBricks,bricks,mortarVolume};
  }
  function voileTakeoff(lengthM,heightM,thicknessM,count=1,openingsM2=0,wastePercent=0){
    if(![lengthM,heightM,thicknessM,count,openingsM2,wastePercent].every(finite)||lengthM<=0||heightM<=0||thicknessM<=0||!Number.isInteger(count)||count<1||openingsM2<0||openingsM2>=lengthM*heightM||wastePercent<0||wastePercent>100) throw new RangeError('Invalid voile dimensions');
    const grossArea=lengthM*heightM,netArea=grossArea-openingsM2,netVolume=netArea*thicknessM*count;
    return {grossArea,netArea,netVolume,concreteVolume:netVolume*(1+wastePercent/100),wasteVolume:netVolume*wastePercent/100};
  }
  function barMassKg(diameterMm,lengthM){
    if(!positive(diameterMm)||!finite(lengthM)||lengthM<0) throw new RangeError('Invalid rebar dimensions');
    return lengthM*(Math.PI*diameterMm*diameterMm/4)*0.00785;
  }
  function diamondTieSide(widthM,heightM){
    if(![widthM,heightM].every(finite)||widthM<=0||heightM<=0) throw new RangeError('Invalid double-cadre dimensions');
    return Math.hypot(Number(widthM)/2,Number(heightM)/2);
  }
  function rectangularTieCutLength(widthM,heightM,hookExtensionsCm){
    if(![widthM,heightM,hookExtensionsCm].every(finite)||widthM<=0||heightM<=0||hookExtensionsCm<=0) throw new RangeError('Invalid rectangular tie dimensions');
    return 2*(Number(widthM)+Number(heightM))+Number(hookExtensionsCm)/100;
  }
  function tieCutLength(widthM,heightM,coverCm,diameterMm,hookExtensionsCm=0){
    if(![widthM,heightM,coverCm,diameterMm,hookExtensionsCm].every(finite)||widthM<=0||heightM<=0||coverCm<0||diameterMm<=0||hookExtensionsCm<=0) throw new RangeError('Invalid tie dimensions');
    const axisOffset=coverCm/100+diameterMm/2000;
    const clearWidth=widthM-2*axisOffset,clearHeight=heightM-2*axisOffset;
    if(clearWidth<=0||clearHeight<=0) throw new RangeError('Tie cover exceeds section');
    return 2*(clearWidth+clearHeight)+hookExtensionsCm/100;
  }
  function epingleCutLength(concreteHeightM){
    if(!positive(concreteHeightM)||Number(concreteHeightM)<=0.05) throw new RangeError('Invalid concrete height for epingle');
    return 2*(Number(concreteHeightM)-0.05)+0.15;
  }
  function columnTieZones(heightM,endZoneLengthM=0.8,endSpacingCm=10,middleSpacingCm=15){
    if(![heightM,endZoneLengthM,endSpacingCm,middleSpacingCm].every(finite)||endZoneLengthM<=0||endSpacingCm<=0||middleSpacingCm<=0||heightM<=2*endZoneLengthM+middleSpacingCm/100) throw new RangeError('Invalid column tie zones');
    const middleLengthM=Number(heightM)-2*Number(endZoneLengthM);
    const definitions=[
      {key:'bottom',lengthM:Number(endZoneLengthM),spacingCm:Number(endSpacingCm),sharedBoundaryAlreadyCounted:false},
      {key:'middle',lengthM:middleLengthM,spacingCm:Number(middleSpacingCm),sharedBoundaryAlreadyCounted:true},
      {key:'top',lengthM:Number(endZoneLengthM),spacingCm:Number(endSpacingCm),sharedBoundaryAlreadyCounted:true}
    ];
    return definitions.map(zone=>{const count=countTies(zone.lengthM,zone.spacingCm,zone.sharedBoundaryAlreadyCounted);const deductions=zone.sharedBoundaryAlreadyCounted?1:0;return {...zone,...count,count:Math.max(1,count.baseCount-deductions),sharedBoundaryDeducted:deductions>0};});
  }
  function countTies(regionLengthM,maxSpacingCm,sharedBoundaryAlreadyCounted=false){
    if(!positive(regionLengthM)||!positive(maxSpacingCm)||typeof sharedBoundaryAlreadyCounted!=='boolean') throw new RangeError('Invalid tie zone');
    const baseCount=Math.ceil(regionLengthM/(maxSpacingCm/100)-1e-9)+1;
    const count=Math.max(1,baseCount-(sharedBoundaryAlreadyCounted?1:0));
    if(count>10000) throw new RangeError('Too many ties in zone');
    return {count,baseCount,sharedBoundaryDeducted:sharedBoundaryAlreadyCounted,actualSpacingCm:baseCount>1?regionLengthM/(baseCount-1)*100:0};
  }
  function foundationColumnTakeoff(options={}) {
    const {lengthM,widthM,concreteHeightM,verticalBarLengthM,verticalBarsPerColumn,foundationCount,barDiameterMm=12,starterBendCm=70,tieDiameterMm=8,tieSpacingCm,tieCoverCm,tieHookExtensionsCm,tieBendCorrectionCm=0}=options;
    const allowed=[6,8,10,12,14,16,18,20,22,25,28,32];
    if (![lengthM,widthM,concreteHeightM,verticalBarLengthM,verticalBarsPerColumn,foundationCount,barDiameterMm,starterBendCm,tieDiameterMm,tieSpacingCm,tieCoverCm,tieHookExtensionsCm,tieBendCorrectionCm].every(finite) || !positive(lengthM)||!positive(widthM)||!positive(concreteHeightM)||!positive(verticalBarLengthM)||!Number.isInteger(verticalBarsPerColumn)||verticalBarsPerColumn<1||verticalBarsPerColumn>50||!Number.isInteger(foundationCount)||foundationCount<1||foundationCount>10000||!allowed.includes(Number(barDiameterMm))||!allowed.includes(Number(tieDiameterMm))||starterBendCm<=0||starterBendCm>300||tieSpacingCm<=0||tieCoverCm<=0||tieHookExtensionsCm<=0||Math.abs(tieBendCorrectionCm)>300) throw new RangeError('Invalid foundation column inputs');
    const starterLengthM=verticalBarLengthM+starterBendCm/100;
    if(starterLengthM>12+1e-9) throw new RangeError('Foundation starter bar exceeds 12 m');
    const ties=countTies(concreteHeightM,tieSpacingCm);
    const tieLengthM=tieCutLength(widthM,lengthM,tieCoverCm,tieDiameterMm,tieHookExtensionsCm)+tieBendCorrectionCm/100;
    if(tieLengthM>12+1e-9||ties.count*foundationCount>10000||verticalBarsPerColumn*foundationCount>10000) throw new RangeError('Foundation column reinforcement exceeds limits');
    const concretePerColumnM3=lengthM*widthM*concreteHeightM;
    return {starterLengthM,starterBendCm,starterVerticalLengthM:verticalBarLengthM,starterBarsPerColumn:verticalBarsPerColumn,starterBarsTotal:verticalBarsPerColumn*foundationCount,starterDiameterMm:Number(barDiameterMm),tiesPerColumn:ties.count,tiesTotal:ties.count*foundationCount,tieActualSpacingCm:ties.actualSpacingCm,tieSpacingCm,tieLengthM,tieDiameterMm:Number(tieDiameterMm),tieCoverCm,tieHookExtensionsCm,tieBendCorrectionCm,concretePerColumnM3,concreteTotalM3:concretePerColumnM3*foundationCount,foundationCount};
  }
  function foundationGridTakeoff(lengthM,widthM,count,options={}) {
    const {diameterX=12,diameterY=12,spacingXcm,spacingYcm,deductionCm=5,bendLengthCm=20,bendCorrectionCm=0,stockLengthM=12,allowLap=false,lapLengthCm=0}=options;
    const allowed=[6,8,10,12,14,16,18,20,22,25,28,32];
    if (![lengthM,widthM,count,diameterX,diameterY,spacingXcm,spacingYcm,deductionCm,bendLengthCm,bendCorrectionCm,stockLengthM,lapLengthCm].every(finite) || lengthM<=0 || widthM<=0 || !Number.isInteger(count) || count<1 || count>10000 || !allowed.includes(Number(diameterX)) || !allowed.includes(Number(diameterY)) || spacingXcm<=0 || spacingYcm<=0 || deductionCm<0 || deductionCm>=Math.min(lengthM,widthM)*100 || bendLengthCm<0 || stockLengthM!==12 || lapLengthCm<0 || lapLengthCm>=1200) throw new RangeError('Invalid foundation reinforcement inputs');
    const deductionM=deductionCm/100, bendM=bendLengthCm/100, lapM=lapLengthCm/100;
    const make=(direction,runM,distributionM,diameter,spacingCm)=>{
      const clearRun=runM-deductionM, clearDistribution=distributionM-deductionM;
      if(clearRun<=0 || clearDistribution<=0) throw new RangeError('Invalid foundation clear dimensions');
      const qty=Math.ceil(clearDistribution/(spacingCm/100)-1e-9)+1;
      if(!Number.isSafeInteger(qty) || qty<2 || qty>10000) throw new RangeError('Invalid foundation bar count');
      const actualSpacingCm=clearDistribution/(qty-1)*100, baseLength=clearRun, installedLength=baseLength+2*bendM+Number(bendCorrectionCm)/100;
      let cutLengths=[installedLength],lapCount=0;
      if(installedLength>stockLengthM+1e-9){
        if(!allowLap || direction!=='gridX' || lapM<=0) throw new RangeError('Only the longitudinal bars of a strip foundation may use a designed lap');
        const segmentCount=Math.ceil((installedLength-lapM)/(stockLengthM-lapM)-1e-12);
        if(!Number.isSafeInteger(segmentCount)||segmentCount<2||segmentCount>100) throw new RangeError('Invalid lap segmentation');
        const finalLength=installedLength-stockLengthM*(segmentCount-1)+lapM*(segmentCount-1);
        cutLengths=Array(segmentCount-1).fill(stockLengthM).concat(finalLength);
        if(cutLengths.some(x=>!positive(x)||x>stockLengthM+1e-9)) throw new RangeError('Invalid commercial bar cuts');
        lapCount=segmentCount-1;
      }
      const cutLength=cutLengths.reduce((sum,x)=>sum+x,0);
      return {kind:direction,direction,diameter:Number(diameter),qty,length:cutLength,cutLengths,installedLength,lapLength:lapM,lapLengthCm,lapCount,baseLength,anchorageLength:0,hookLength:2*bendM,spacing:spacingCm,actualSpacing:actualSpacingCm,regionLength:clearDistribution,sharedBoundary:false,bendEachEndCm:bendLengthCm,bendCorrectionCm:Number(bendCorrectionCm),deductionCm};
    };
    const bars=[make('gridX',lengthM,widthM,diameterX,spacingXcm),make('gridY',widthM,lengthM,diameterY,spacingYcm)];
    return {bars,count,totalPieces:bars.reduce((sum,row)=>sum+row.qty*row.cutLengths.length*count,0),physicalBars:bars.reduce((sum,row)=>sum+row.qty*count,0),totalLengthM:bars.reduce((sum,row)=>sum+row.qty*row.length*count,0)};
  }
  function splitLongBarForStock(installedLengthM,stockLengthM=12,lapLengthCm=300){
    if(![installedLengthM,stockLengthM,lapLengthCm].every(finite)||!positive(installedLengthM)||!positive(stockLengthM)||!Number.isFinite(lapLengthCm)||lapLengthCm<0) throw new RangeError('Invalid long-bar splice inputs');
    const lapM=Number(lapLengthCm)/100;
    if(installedLengthM<=stockLengthM+1e-9) return {installedLengthM:Number(installedLengthM),lapLengthM:0,lapLengthCm:0,lapCount:0,cutLengthsM:[Number(installedLengthM)],physicalLengthM:Number(installedLengthM)};
    if(lapM<=0||lapM>=stockLengthM) throw new RangeError('A designed lap is required for bars longer than stock length');
    const segmentCount=Math.ceil((Number(installedLengthM)-lapM)/(stockLengthM-lapM)-1e-12);
    if(!Number.isSafeInteger(segmentCount)||segmentCount<2||segmentCount>100) throw new RangeError('Invalid long-bar splice segmentation');
    const finalLength=Number(installedLengthM)-(segmentCount-1)*(stockLengthM-lapM);
    const cutLengthsM=Array(segmentCount-1).fill(stockLengthM).concat(finalLength);
    if(cutLengthsM.some(x=>!positive(x)||x>stockLengthM+1e-9)) throw new RangeError('Invalid commercial-bar segment length');
    return {installedLengthM:Number(installedLengthM),lapLengthM:lapM,lapLengthCm:Number(lapLengthCm),lapCount:segmentCount-1,cutLengthsM,physicalLengthM:cutLengthsM.reduce((sum,x)=>sum+x,0)};
  }
  function cutPlan(cutLengthsM,stockLengthM=12){
    const stock=Number(stockLengthM);
    if(!Array.isArray(cutLengthsM)||cutLengthsM.length>10000||!positive(stock)||cutLengthsM.some(x=>!positive(x)||Number(x)>stock+1e-9)) throw new RangeError('Invalid cutting list');
    const sorted=cutLengthsM.map(Number).sort((a,b)=>b-a),bins=[];
    for(const cut of sorted){
      let best=-1,bestRemainder=Infinity;
      for(let i=0;i<bins.length;i++){
        const rem=stock-bins[i].used;
        if(rem>=cut-1e-9&&rem-cut<bestRemainder){best=i;bestRemainder=rem-cut;}
      }
      if(best<0) bins.push({used:cut,cuts:[cut]}); else {bins[best].used+=cut;bins[best].cuts.push(cut);}
    }
    const offcuts=bins.map(x=>Math.max(0,stock-x.used)).filter(x=>x>1e-6);
    return {bars:bins.length,requiredM:sorted.reduce((a,b)=>a+b,0),offcutsM:offcuts,offcutTotalM:offcuts.reduce((a,b)=>a+b,0),barLoadsM:bins.map(x=>x.used),barCutsM:bins.map(x=>x.cuts.slice()),utilization:bins.length?sorted.reduce((a,b)=>a+b,0)/(bins.length*stock):0};
  }
  function allocateProjectCuts(cutLengthsM,stockLengthM=12,availableOffcutsM=[]){
    const stock=Number(stockLengthM);
    if(!Array.isArray(cutLengthsM)||!Array.isArray(availableOffcutsM)||cutLengthsM.length>10000||!positive(stock)||cutLengthsM.some(x=>!positive(x)||Number(x)>stock+1e-9)||availableOffcutsM.some(x=>!positive(x)||Number(x)>=stock-1e-9)) throw new RangeError('Invalid project cutting stock');
    const oldBins=availableOffcutsM.map((length,index)=>({used:0,capacity:Number(length),old:true,index}));
    const newBins=[];
    const sorted=cutLengthsM.map(Number).sort((a,b)=>b-a);
    for(const cut of sorted){
      let best=-1,bestRemainder=Infinity;
      for(let i=0;i<oldBins.length;i++){
        const rem=oldBins[i].capacity-oldBins[i].used;
        if(rem>=cut-1e-9&&rem-cut<bestRemainder){best=i;bestRemainder=rem-cut;}
      }
      if(best>=0){oldBins[best].used+=cut;continue;}
      best=-1;bestRemainder=Infinity;
      for(let i=0;i<newBins.length;i++){
        const rem=stock-newBins[i].used;
        if(rem>=cut-1e-9&&rem-cut<bestRemainder){best=i;bestRemainder=rem-cut;}
      }
      if(best>=0)newBins[best].used+=cut;else newBins.push({used:cut});
    }
    const remainingOld=oldBins.filter(x=>x.capacity-x.used>1e-6).map(x=>Number((x.capacity-x.used).toFixed(6)));
    const produced=newBins.map(x=>Number((stock-x.used).toFixed(6))).filter(x=>x>1e-6);
    const reusedCuts=oldBins.reduce((sum,x)=>sum+x.used,0);
    return {newBars:newBins.length,reusedOffcutCount:oldBins.filter(x=>x.used>0).length,reusedLengthM:reusedCuts,remainingOffcutsM:[...remainingOld,...produced].sort((a,b)=>b-a),producedOffcutsM:produced,requiredM:sorted.reduce((a,b)=>a+b,0)};
  }
  function allocateProjectRebar(rows,count=1,availableOffcutsByDiameter={}){
    if(!Array.isArray(rows)||rows.length<1||!Number.isInteger(count)||count<1||count>10000||!availableOffcutsByDiameter||typeof availableOffcutsByDiameter!=='object'||Array.isArray(availableOffcutsByDiameter)) throw new RangeError('Invalid project reinforcement allocation');
    const byDiameter={},nextStock={...availableOffcutsByDiameter};
    let totalPieces=0;
    for(const row of rows){
      const diameter=Number(row?.diameter),quantity=Number(row?.qty),length=Number(row?.length);
      const pieces=quantity*count;
      if(!positive(diameter)||!Number.isSafeInteger(quantity)||quantity<1||!positive(length)||length>12+1e-9||!Number.isSafeInteger(pieces)||pieces<1) throw new RangeError('Invalid project reinforcement row');
      totalPieces+=pieces;
      if(!Number.isSafeInteger(totalPieces)||totalPieces>10000) throw new RangeError('Too many project reinforcement pieces');
      const key=String(diameter);
      if(!byDiameter[key])byDiameter[key]=[];
      for(let i=0;i<pieces;i++)byDiameter[key].push(length);
    }
    const allocations=[];
    for(const [diameter,cuts] of Object.entries(byDiameter)){
      const previous=nextStock[diameter]??[];
      if(!Array.isArray(previous))throw new RangeError('Invalid diameter offcut stock');
      const plan=allocateProjectCuts(cuts,12,previous);
      nextStock[diameter]=plan.remainingOffcutsM;
      allocations.push({diameter:Number(diameter),pieces:cuts.length,requiredM:plan.requiredM,newBars:plan.newBars,reusedOffcutCount:plan.reusedOffcutCount,reusedLengthM:plan.reusedLengthM,producedOffcutsM:plan.producedOffcutsM,remainingOffcutsM:plan.remainingOffcutsM});
    }
    return {stockByDiameter:nextStock,allocations};
  }
  function summarizeOffcuts(offcutsM){
    if(!Array.isArray(offcutsM)||offcutsM.some(x=>!positive(x)||Number(x)>=12)) throw new RangeError('Invalid offcut list');
    const counts=new Map();
    for(const value of offcutsM){const length=Number((Number(value)).toFixed(6));counts.set(length,(counts.get(length)||0)+1);}
    return [...counts.entries()].map(([lengthM,count])=>({lengthM,count})).sort((a,b)=>b.lengthM-a.lengthM);
  }
  function finishTakeoff(v){
    const {area,tileL=0,tileW=0,waste=0,coats=0,coverage=0,plasterThickness=0}=v;
    if(![area,tileL,tileW,waste,coats,coverage,plasterThickness].every(finite)||area<0||waste<0||waste>100||coats<0||!Number.isInteger(coats)||plasterThickness<0||(tileL>0)!==(tileW>0)||(coats>0&&!positive(coverage))) throw new RangeError('Invalid finish inputs');
    return {tiles:tileL>0?Math.ceil(area*(1+waste/100)/(tileL*tileW)):0,paintLitres:coverage>0?area*coats/coverage:0,plasterM3:area*plasterThickness/100};
  }
  function drainageTakeoff(pipeLength,slopePercent,reservePercent=0){
    if(![pipeLength,slopePercent,reservePercent].every(finite)||pipeLength<=0||slopePercent<=0||slopePercent>100||reservePercent<0||reservePercent>100) throw new RangeError('Invalid drainage inputs');
    return {totalLength:pipeLength*(1+reservePercent/100),dropM:pipeLength*slopePercent/100};
  }
  function networkTakeoff(pipeLength,cableLength,reservePercent=0){
    if(![pipeLength,cableLength,reservePercent].every(finite)||pipeLength<0||cableLength<0||(pipeLength===0&&cableLength===0)||reservePercent<0||reservePercent>100) throw new RangeError('Invalid network inputs');
    return {pipeM:pipeLength*(1+reservePercent/100),cableM:cableLength*(1+reservePercent/100)};
  }
  function laborCost(workers,wage,days){
    if(![workers,wage,days].every(finite)||workers<0||wage<0||days<0||!Number.isInteger(workers)) throw new RangeError('Invalid labor inputs');
    return workers*wage*days;
  }
  return {concreteVolumeTakeoff,prismVolume,diamondTieSide,rectangularTieCutLength,columnTieZones,splitLongBarForStock,foundationGridTakeoff,foundationColumnTakeoff,excavationTakeoff,ribbedSlabTakeoff,voileTakeoff,tieCutLength,epingleCutLength,stairTakeoff,wallTakeoff,barMassKg,countTies,cutPlan,allocateProjectCuts,allocateProjectRebar,summarizeOffcuts,finishTakeoff,drainageTakeoff,networkTakeoff,laborCost};
});