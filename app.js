(()=>{
'use strict';
const $=s=>document.querySelector(s);let lang='ar',tool='excavation',projects=[];
try{projects=JSON.parse(localStorage.getItem('3r-projects')||'[]');if(!Array.isArray(projects))projects=[]}catch{projects=[]}
let last=null,deferred=null,priceBook={},editingTarget=null,activeProjectIndex=null,activeProjectView='setup',projectModelAngle=0,modelZoom=1,modelPanX=0,modelPanY=0,modelViewMode='structure',modelShowLabels=false,modelShowSlab=false;
try{const savedPrices=JSON.parse(localStorage.getItem('3r-prices')||'{}');if(savedPrices&&typeof savedPrices==='object'&&!Array.isArray(savedPrices))priceBook=savedPrices}catch{}
const legacyPriceKeys={priceExcavation:'price-excavation',priceBackfill:'price-backfill',priceConcrete:'price-concrete',pricePipe:'price-pipe',priceBrick:'price-brick',priceMortar:'price-mortar',priceBar:'price-bar',priceTile:'price-tile',pricePaint:'price-paint',pricePlaster:'price-plaster',priceCable:'price-cable'};for(const [current,legacy] of Object.entries(legacyPriceKeys)){if(priceBook[current]===undefined&&priceBook[legacy]!==undefined)priceBook[current]=priceBook[legacy];delete priceBook[legacy];}
const dict={
ar:{elementStage:'مرحلة العنصر',footingStage:'القواعد المنفردة',stripStage:'الأساسات الشريطية',pileCapStage:'قبعات الخوازيق',miscConcreteStage:'خرسانة عامة',roofSlabStage:'بلاطة السطح',floorSlabStage:'بلاطة طابق',solidSlabStage:'بلاطة مصمتة',ribbedSlabStage:'بلاطة أعصاب',groundBeamStage:'عارضة أرضية / ربط',tieBeamStage:'عارضة ربط',mainBeamStage:'عارضة رئيسية',secondaryBeamStage:'عارضة ثانوية',roofBeamStage:'عارضة السطح',lintelStage:'عتبة فوق فتحة',starterColumnStage:'أشاير / بداية عمود',groundColumnStage:'عمود الطابق الأرضي',upperColumnStage:'عمود طابق علوي',roofColumnStage:'عمود السطح',gridX:'شبكة اتجاه X',gridY:'شبكة اتجاه Y',topBars:'حديد علوي إضافي',bottomBars:'حديد سفلي',extraBars:'حديد إضافي',tagline:"مساعدك في حسابات البناء",modelPositionTitle:"موقع العنصر داخل المشروع",modelRoleLabel:"دور العنصر في النموذج ثلاثي الأبعاد",modelRoleFront:"قاعدة جانبية لامركزية",modelRoleInner:"قاعدة مركزية",modelRoleRedress:"عارضة ربط Poutre de redressement",modelRoleStrip:"قاعدة شريطية خلفية",modelRoleVoile:"فوال خلفي",modelXLabel:"X — إحداثي نقطة الأصل أفقيًا",modelYLabel:"Y — إحداثي نقطة الأصل طوليًا",modelZLabel:"Z — المنسوب الرأسي",modelPositionHint:"X وY بالمتر وتمثلان نقطة أصل العنصر (الزاوية الخلفية اليسرى في المسقط). استعمل نقطة الأصل نفسها لجميع عناصر المشروع.",footingOutsideTitle:"السماح بخروج القاعدة خارج حدود الأرض",outsideXMin:"−X · اليسار",outsideXMax:"+X · اليمين",outsideYMin:"−Y · الخلف",outsideYMax:"+Y · الواجهة +Y",gridSetupTitle:"توزيع الأعمدة والمحاور",gridXSpacing:"المسافات بين محاور X (من اليسار إلى اليمين +X، متر)",gridYSpacing:"المسافات بين محاور Y (من الخلف إلى الواجهة +Y، متر)",gridColumnSection:"مقطع الأعمدة (سم × سم)",gridColumnHeight:"ارتفاع الأعمدة (متر)",gridSpacingHint:"اكتب المسافات بين المحاور بالمتر. افصل القيم بفاصلة مثل 3.50، 4.20، 3.80؛ وللفاصلة العشرية استعمل فاصلة منقوطة بين القيم مثل 3,50; 4,20.",gridSave:"حفظ التوزيع",gridClear:"حذف التوزيع",gridNotSet:"أدخل المسافات ومقطع العمود وارتفاعه لإنشاء مخطط التوزيع.",gridInvalid:"تحقق من المسافات والمقطع والارتفاع. يجب أن تكون كل القيم أكبر من صفر.",gridExceedsSite:"توزيع المحاور يتجاوز حدود القطعة. يجب أن يكون مجموع X مع مقطع العمود ضمن عرض القطعة، ومجموع Y مع مقطع العمود ضمن طولها.",gridColumnsCount:"عدد مواقع الأعمدة",gridAutoFootings:"توزيع القواعد على مواقع الأعمدة تلقائيًا عند تطابق العدد.",gridAutoBeams:"ربط العوارض بين المحاور تلقائيًا عندما تتطابق أطوالها وأعدادها مع البحور.",gridLinkedFootings:"قواعد موزعة",gridLinkedBeams:"عوارض مربوطة",gridLinkManual:"لم يربط التطبيق بعض العناصر بالشبكة: تحقق من العدد والأبعاد، وأدخل منسوب Z المحفوظ للأعمدة العلوية.",project3DTitle:"مشروع ثلاثي الأبعاد",project3DOpen:"افتح مشروع ثلاثي الأبعاد",project3DBack:"العودة إلى تفاصيل المشروع",project3DIntro:"يجمع هذا النموذج الأبعاد والكميات والحديد من الحسابات المحفوظة في المشروع دون إعادة إدخالها.",demoAmin:'إنشاء مثال أمين (16 عمودًا)',demoTest1014:'إنشاء مشروع اختبار 10 × 14 م (16 عمودًا)',quickTitle:'مشروع سريع ذكي',quickLength:'طول الأرض (م)',quickWidth:'عرض الأرض (م)',quickFloors:'عدد الطوابق فوق الأرضي',quickGarages:'عدد الڨراجات في الواجهة',quickHeightAuto:'يضبط التطبيق ارتفاع الأرضي تلقائيًا ليتناسب مع الڨراجات، ويعتمد ارتفاعًا عاديًا للطوابق العلوية.',quickEntrance:'مدخل مستقل في الواجهة',quickCreate:'إنشاء المخطط الثلاثي الأبعاد',quickNote:'ينشئ توزيعًا تصوريًا للمحاور والأعمدة والقواعد وعوارض الربط وعوارض الطوابق، مع فتحات الواجهة. الأبعاد والمقاطع رمزية وتحتاج إلى مراجعة إنشائية قبل التنفيذ.',quickTestExamples:'أمثلة الاختبار القديمة',quickInvalid:'تحقق من أبعاد الأرض وعدد الطوابق وعدد الڨراجات.',quickGarageSpace:'عرض الواجهة لا يكفي لفتحات الڨراجات والمدخل المختارة. قلّل عدد الفتحات أو زد عرض الأرض.',quickDraftName:'مشروع سريع',quickDraftWarning:'هذا توزيع تصوري آلي. مقاطع الأعمدة وأبعاد القواعد رمزية وليست محسوبة إنشائيًا. يلزم إدخال بيانات التربة والأحمال ومراجعة مهندس إنشائي قبل التنفيذ.',welcome:"حسابات الورشة كامل في بلاصة وحدة",intro:"احسب الكميات والتكاليف ونظّم مراحل المشروع، حتى بلا إنترنت.",projects:'المشاريع',bar:'قضيب الحديد التجاري',offline:'دون إنترنت',workspace:"فضاء الخدمة",navHome:'الرئيسية',navCalc:'الحساب',navProjects:'المشاريع',allStages:'كل المراحل',tools:"اختار واش حاب تحسب",groupPrep:'01 · الأشغال التحضيرية',groupPrepSub:'تهيئة الموقع والحفر والردم قبل بدء التنفيذ.',groupFoundation:'02 · الأساسات',groupFoundationSub:'القواعد والأساسات حسب المخططات المعتمدة.',groupStructure:'03 · الهيكل الخرساني والتسليح',groupStructureSub:'الخرسانة والأعمدة والعوارض والبلاطات والسلالم وحصر الحديد.',groupMasonry:'04 · البناء والجدران',groupMasonrySub:'مساحات الجدران والآجر وخصم الفتحات.',groupTechnical:'05 · الأشغال التقنية والشبكات',groupTechnicalSub:'الصرف الصحي وشبكات الماء والكهرباء.',groupFinishing:'06 · التشطيبات',groupFinishingSub:'التلبيس والطلاء والتبليط وبنود الإنهاء.',groupManagement:'07 · التكاليف والموارد',groupManagementSub:'المواد والعمال والنقل والمصاريف.',install:'تثبيت التطبيق',calculator:'أداة الحساب',backToTools:"ارجع للأدوات",result:"النتيجة التقريبية",saved:"محفوظ في الهاتف",myProjects:'مشاريعي',newProject:"+ زيد مشروع",empty:"مازال ما كاين حتى مشروع. أنشئ أول مشروع تاعك.",safetyTitle:"تنبيه بخصوص السلامة الإنشائية",safety:"الحسابات هاذي تقديرية للكميات والتكاليف فقط. ما تعتمدش عليها باش تحدد أبعاد العناصر الإنشائية ولا التسليح للتنفيذ. لازم مراجعة واعتماد مهندس مؤهل حسب دراسة التربة والأحمال والتنظيمات الجزائرية المعمول بها، ومنها RPA.",local:"المعلومات تاعك محفوظة في هذا الهاتف",exportBackup:"صدّر نسخة احتياطية",importBackup:"استورد نسخة احتياطية",backupDone:'تم استيراد النسخة الاحتياطية',backupInvalid:"الملف ماشي صالح أو ما فيهش مشاريع 3R-CALCULE.",backupConfirm:"راح تتبدل المشاريع الحالية. تحب تكمل؟",saveCalc:"احفظ الحساب في المشروع",saveFirst:"دير الحساب أولاً",nameProject:'اسم المشروع',chooseProject:"اختار رقم المشروع باش تحفظ فيه الحساب:",cancel:'إلغاء',delete:"احذف",deleteConfirm:"تأكيد حذف المشروع وكل الحسابات التابعة له؟",view:"افتح",report:"تقرير وطباعة",rename:"تعديل اسم المشروع",deleteItem:"حذف الحساب",editItem:"تعديل الحساب",editingCalc:"تعديل حساب محفوظ — احفظ بعد المراجعة لتحديث السجل",editBlocked:"لا يمكن تعديل هذا الحساب لأن حسابات حديد أحدث منه تعتمد على مخزون بقاياه. عدّل أحدث حساب حديد أولاً.",deleteItemConfirm:"تحب تحذف هذا الحساب من المشروع؟",stockHistoryRequired:"لا يمكن حذف هذا الحساب القديم بأمان لأن سجل بقايا الحديد السابق غير محفوظ.",laterRebarExists:"احذف أو عالج حسابات الحديد الأحدث أولاً حتى لا يختل مخزون البقايا.",itemDeleted:"تم حذف الحساب من المشروع.",materialsNeedsTitle:"جدول احتياجات المواد",material:"المادة",needed:"الكمية المطلوبة",purchased:"الكمية المشتراة",balance:"الرصيد",purchaseEdit:"تعديل الكمية المشتراة",purchasePrompt:"أدخل إجمالي الكمية المشتراة",purchaseSaved:"تم تحديث المشتريات.",purchaseInvalid:"أدخل كمية صحيحة غير سالبة؛ عدد القضبان يجب أن يكون صحيحاً.",shortage:"نقص",surplus:"فائض",balanced:"متوازن",notPurchased:"لم تسجل مشتريات",reuseNote:"بقايا مستعملة",legacyNeedsNote:"بعض الحسابات القديمة لا تحتوي تفاصيل كافية لحصر المواد.",budgetLabel:"الميزانية المعتمدة (دج)",setBudget:"تحديد الميزانية",addExpense:"إضافة مصروف فعلي",actualExpenses:"المصاريف الفعلية",estimatedCost:"التكلفة التقديرية المحسوبة",remainingBudget:"المتبقي من الميزانية",budgetUsed:"نسبة استهلاك الميزانية",expenseName:"وصف المصروف",expenseAmount:"مبلغ المصروف بالدينار",expenseDate:"تاريخ المصروف",expenseSaved:"تم تسجيل المصروف.",budgetInvalid:"أدخل مبلغاً صحيحاً أكبر من أو يساوي الصفر.",noExpenses:"لا توجد مصاريف فعلية مسجلة.",incompleteItems:"حسابات بتكلفة غير مكتملة",savedMsg:"تحفظ الحساب",noProjects:'أنشئ مشروعاً أولاً',date:'التاريخ',excavation:'الحفر والردم',excavationSub:"حساب حجم الحفر والردم",concrete:'الخرسانة',concreteSub:'أعمدة وعوارض وخرسانة عامة',foundations:'الأساسات',foundationGridTitle:'شبكة تسليح الأساس بالحساب الآلي',foundationGridNote:'اختار قطر الحديد والمسافة القصوى لكل اتجاه. طول القضيب المستقيم = بُعد الخرسانة ناقص 5 سم، ونزيد 20 سم ثنية في كل جهة. إذا كان الأساس الشريطي يحتاج قضيباً أطول من 12م، الافتراضي 300 سم تراكب (150 سم قبل العمود و150 سم بعده، في وسط العمود)، ويمكن تعديله حسب المخطط. التطبيق يحسب القطع والتداخلات وقضبان 12م والبقايا؛ لا تعتمد طول التراكب دون مراجعة التفصيل الإنشائي.',foundationColumnTitle:'تسليح عمود الأساس',foundationColumnNote:'أدخل أبعاد مقطع العمود وارتفاع الخرسانة وطول الجزء الرأسي لحديد الأشاير. يضيف التطبيق ثنية تقريبية 70 سم لكل سيخ (قابلة للتعديل). عدد الكادرات يُحسب من ارتفاع العمود والمسافة القصوى. غطاء الكادر وخطافاته تقديرية ويجب مطابقتها مع المخطط المعتمد.',foundationColumnLength:'طول مقطع العمود (م)',foundationColumnWidth:'عرض مقطع العمود (م)',foundationColumnHeight:'ارتفاع خرسانة عمود الأساس (م)',foundationStarterLength:'الطول الرأسي لحديد الأشاير (م، دون الثنية)',foundationStarterBars:'عدد القضبان الطولية في كل عمود',foundationStarterDiameter:'قطر حديد الأشاير',foundationStarterBend:'طول ثنية الأشاير (سم)',foundationTieDiameter:'قطر الكادرات',foundationTieSpacing:'المسافة القصوى بين الكادرات (سم)',foundationTieCover:'غطاء الكادر (سم)',foundationTieHooks:'مجموع امتدادات خطافي الكادر (سم)',foundationColumnBarsResult:'حديد الأشاير',foundationColumnTiesResult:'كادرات كل عمود',foundationColumnConcreteResult:'خرسانة أعمدة الأساسات',foundationPerColumn:'لكل عمود',foundationAllColumns:'لكل الأعمدة',foundationStarterCut:'طول قص سيخ الأشاير مع الثنية',foundationTieCut:'طول قص الكادر الواحد',barDiameterX:'قطر حديد اتجاه X',barSpacingX:'المسافة بين قضبان X (سم)',barDiameterY:'قطر حديد اتجاه Y',barSpacingY:'المسافة بين قضبان Y (سم)',lapLengthCm:'طول التراكب (سم) — افتراضي 300 سم للأساس الشريطي الطويل',coverDeductionCm:'الخصم من طول القضيب (سم)',bendLengthCm:'طول كل ثنية 90° (سم)',foundationsSub:"قواعد منفردة ومشتركة وشريطية حسب اتجاه المبنى",foundationType:'نوع الأساس',foundationCount:'عدد القواعد أو الشرائط',isolated:'قاعدة منفردة',combined:'قاعدة مشتركة / متصلة',strip:'أساس شريطي مستمر',isolatedGroup:'مجموعة قواعد منفصلة',foundationAxis:'اتجاه امتداد القاعدة الشريطية',axisX:'على اتجاه X (العرض: من اليسار إلى اليمين)',axisY:'على اتجاه Y (الطول: من الخلف إلى الواجهة)',footprint:'مساحة الارتكاز الإجمالية',noteFoundations:"دخل الطول والعرض والسماكة وعدد القواعد، ثم اختار قطر الحديد والمسافة في كل اتجاه. يحسب التطبيق كمية الخرسانة وكمية الحديد بالكيلوغرام وعدد القضبان التجارية 12م لكل قطر. يعتمد مؤقتاً خصم 5 سم من طول القضيب وثنية 90° بطول 20 سم في كل طرف، ويمكن إدخال نسبة احتياط الخرسانة حسب ظروف الصب. الحصر الحالي شبكة سفلية متعامدة فقط؛ الحديد العلوي والإضافي والتفاصيل الخاصة والوصلات تُضاف حسب المخطط المعتمد. في الأساس الشريطي يجب التأكد أن شبكة الاتجاهين مطابقة لتفصيل المخطط؛ هذه أداة حصر وليست تصميماً إنشائياً. الحجم المحسوب متوازي مستطيلات فقط. ما يحسبش ميول القواعد أو خصم الخوازيق أو تفاصيل القواعد الخاصة. ما يتحققش من ضغط التربة أو القص الثاقب أو الانزلاق أو الانقلاب، وما يديرش تصميم إنشائي. استعمل الأبعاد والأطوال من المخطط المعتمد.",slab:'البلاطات والسلالم',slabSub:"حساب مساحة وحجم البلاطة",stair:'السلالم',stairSub:"حساب خرسانة الدروج",beam:'العوارض',beamSub:"أبعاد العارضة وتسليحها حسب أقطار الحديد",voile:'الفوال الخرساني المسلح',voileSub:'حائط خرساني يُصبّ في مكانه وتسليحه',voileThickness:'سماكة الفوال (م)',voileOpenings:'مساحة الفتحات في الفوال الواحد (م²)',column:'الأعمدة',columnSub:"أبعاد العمود وتسليحو حسب أقطار الحديد",reinforcementTitle:"تفاصيل قضبان الحديد",addBar:"زيد نوع ولا قطر آخر",barType:'نوع القضيب',mainBar:'قضبان طولية',tieBar:"الكادرات",barDiameter:'قطر الحديد (مم)',barQty:"عدد القضبان في كل عنصر",barEachLength:"طول القطعة الواحدة (م)",barBaseLength:'الطول المستقيم الأساسي (م)',barLapLength:'مجموع أطوال التراكب (م)',barAnchorLength:'مجموع أطوال التثبيت (م)',barHookLength:'مجموع امتدادات الخطافات (م)',barFinalLength:'طول القص النهائي',barLengthNote:'للقضبان غير الكادرات: طول القص = الطول الأساسي + التراكب + التثبيت + امتدادات الخطافات. أدخل كل إضافة مرة واحدة فقط وفق المخطط؛ لا تكرر طولاً محسوباً ضمن الطول الأساسي. لا يستنتج التطبيق أطوالاً معيارية.',tieRegionLength:'طول منطقة الكادرات (م)',tieSpacing:'المسافة القصوى بين الكادرات (سم)',tieCover:'غطاء الكادر (سم)',tieHooks:'مجموع امتدادات الخطافات (سم)',tieAuto:'عدد الكادرات المحسوب',tieCountSummary:'عدد الكادرات',tieSpacingActual:'المسافة الفعلية',barRowsNote:'أضف سطراً لكل قطر ونوع ومنطقة. للكادرات أدخل طول المنطقة والمسافة القصوى؛ العدد = تقريب للأعلى (طول المنطقة ÷ المسافة) + 1. إذا أدخلت أبعاد المقطع والغطاء ومجموع امتدادات الخطافات الموجب حسب المخطط، يحسب طول القص التقريبي آلياً؛ لا تترك امتداد الخطافات صفراً. إذا لا تريد الحساب الآلي، اترك أبعاد المقطع صفراً وأدخل طول القص يدوياً. لا يشمل تصحيحات أنصاف أقطار الثني أو خصومات الثني. افصل مناطق الوسط والمساند. في الأعمدة: أدخل الطول والعرض الخرسانيين للكادر الكبير. يُخصم 5 سم إجمالاً مرة واحدة من كل بُعد؛ مثال 30×30 سم يصبح 25×25 سم. الكادر الصغير مربع مستقل: أدخل طول ضلعه مرة واحدة ويُطبق على مناطق العمود الثلاث؛ لا يُستنتج من قطر أو معين. تُوزّع الكادرات تلقائياً: 80 سم أسفل كل 10 سم، و80 سم أعلى كل 10 سم، والجزء المتبقي في الوسط كل 15 سم، مع عدم تكرار كادر الحد الفاصل. في كادرات الأعمدة يبدأ مجموع امتداد الخطافين بـ15 سم قابلة للتعديل؛ راجع المخطط. في العوارض أدخل مجموع الخطافات حسب المخطط. طول القص = المحيط + مجموع امتداد الخطافين. لا يشمل تصحيحات أنصاف أقطار الثني أو خصومات الثني؛ أدخل القيم حسب المخطط. في العوارض أدخل كل رابط داخلي أو شكل إضافي في سطر مستقل بطول قصّه. إذا كان كادر الحد الفاصل محسوب ضمن المنطقة السابقة، فعّل خيار خصم كادر الحد في المنطقة التالية؛ وإلا لا تفعّله.',barRowsLongNote:'للقضبان غير الكادرات: طول القص النهائي = الطول الأساسي + التراكب + التثبيت + امتدادات الخطافات. أدخل الإضافات حسب المخطط مرة واحدة فقط؛ لا تُكرر ما هو داخل الطول الأساسي. لا تُفرض قيم معيارية تلقائياً.',rebarWeight:'وزن الحديد التقريبي',rebarLength:'مجموع أطوال الحديد',rebarStock:'قضبان 12م حسب القطر',concreteVolume:'حجم الخرسانة',removeBar:"نحّي",kg:'كغ',invalidBars:"كمّل معلومات كل سطر: القطر والعدد والطول، وتأكد بلي طول القضيب ما يفوتش 12م.",beamCount:'عدد العوارض',columnCount:'عدد الأعمدة',drainage:"صرف المياه",drainageSub:"طول الأنبوب وفرق المستوى",wall:"الحيطان والآجر",wallSub:"مساحة الحيطان وعدد الآجر",steel:'حديد التسليح',steelSub:"قضبان 12م والبقايا",finish:'التشطيبات',finishSub:"الطلاء، التبليط والتلبيس",networks:'الشبكات',networksSub:"الماء، الصرف والكهرباء",cost:'التكاليف والعمال',costSub:"المواد، اليد العاملة والمصاريف",length:'الطول (م)',width:'العرض (م)',depth:'العمق (م)',occupiedVolume:'الحجم المشغول داخل الحفر إجمالاً (م³)',backfill:'حجم الردم النظري',height:'الارتفاع (م)',foundationThickness:'سماكة الأساس (م)',rise:'الارتفاع الكلي للدرج (م)',going:'عرض النائمة (م)',steps:'عدد الدرجات',waist:'سماكة بلاطة الدرج (م)',landing:'طول البسطة (م)',slope:'الميل (%)',diameter:'قطر الأنبوب (مم)',reserve:'احتياط الطول (%)',count:'العدد',openings:'مساحة الأبواب والنوافذ (م²)',brickL:'طول الآجرة (م)',brickH:'ارتفاع الآجرة (م)',joint:'سماكة الفاصل (م)',concreteWaste:'نسبة احتياط الخرسانة (%)',concreteDeductionM3:'حجم التداخلات المخصومة في هذا الحساب فقط (م³)',formwork:'مساحة القوالب الجانبية (م²)',waistVolume:'خرسانة البلاطة المائلة',stepsLandingVolume:'خرسانة الدرجات والبسطة',wallDepth:'سماكة الجدار (م)',brickD:'سماكة الآجرة (م)',mortar:'حجم المونة التقريبي',toppingThickness:'سماكة طبقة الضغط (م)',ribWidth:'عرض العصب (م)',ribCount:'عدد الأعصاب',piece:'أطوال القطع (م × العدد)، مثال 3x4, 2.5x3',pieces:'عدد القطع',barLength:'طول القضيب التجاري (م)',area:'المساحة (م²)',tileL:'طول البلاطة (م)',plasterThickness:'سماكة التلبيس (سم)',tileW:'عرض البلاطة (م)',waste:'نسبة الهدر (%)',coats:'عدد الطبقات',coverage:'تغطية اللتر (م²)',pipe:'طول الأنابيب (م)',cable:'طول الأسلاك (م)',drop:'فرق المنسوب',extra:'احتياط إضافي (%)',materials:'تكلفة المواد (دج)',workers:"عدد العمال",wage:"أجرة العامل في النهار (دج)",days:"عدد الأيام",transport:'النقل (دج)',other:'مصاريف أخرى (دج)',quantity:'الكمية',price:'سعر الوحدة (دج)',volume:'الحجم',netArea:'المساحة الصافية',bricks:'عدد الآجر التقريبي',stockBars:'عدد القضبان 12م',required:'الطول المطلوب',leftover:'الباقي النظري',paint:'لترات الطلاء التقريبية',plasterVolume:'حجم مونة التلبيس',tiles:'عدد البلاط التقريبي',totalPipe:'أنابيب مع الاحتياط',totalCable:'أسلاك مع الاحتياط',labor:'تكلفة العمال',total:'المجموع التقديري',enter:"دخل قيم صحيحة وما تكونش سالبة.",noteExc:'حجم الحفر = الطول × العرض × العمق × العدد. الردم النظري = حجم الحفر ناقص الحجم الإجمالي المشغول بالمنشآت داخل الحفر. لا يشمل ميول جوانب الحفر أو انتفاخ التربة أو معامل الدمك.',noteConcrete:"هذا حساب للحجم الهندسي فقط. دخل الأبعاد المعتمدة من المخططات، ويمكن إدخال نسبة احتياط الخرسانة وخصم التداخلات؛ يجب إدخال التداخلات الخاصة بهذا الحساب فقط، وعدم خصم نفس منطقة الالتقاء في حساب آخر. التطبيق ما يحددش الأبعاد الإنشائية وحدو.",noteSlab:'الحجم = الطول × العرض × السماكة × العدد، ثم يُخصم التداخل الخاص بهذا الحساب فقط وتُضاف نسبة الاحتياط المدخلة. لا تخصم نفس منطقة الالتقاء مرة أخرى في حساب عنصر آخر. لا يشمل الكمرات أو الفتحات ما لم تخصمها.',noteRibbedSlab:'للبلاطة المعصبة: أدخل العمق الكلي في خانة السماكة، وسماكة طبقة الضغط، وعرض العصب وعدد الأعصاب من المخطط. يفترض الحساب أعصاباً بطول البعد المدخل في خانة الطول، ولا يشمل الكمرات أو الفتحات؛ تُخصم فقط التداخلات الخاصة بهذا الحساب، ولا تخصم نفس منطقة الالتقاء في حساب آخر، ثم تُضاف نسبة الاحتياط المدخلة.',noteStair:'حجم الخرسانة مفصول إلى البلاطة المائلة والدرجات والبسطة. تُخصم فقط التداخلات الخاصة بهذا الحساب؛ لا تخصم نفس منطقة الالتقاء في حساب آخر. ثم تُضاف نسبة احتياط الخرسانة المدخلة. المسير الأفقي = عرض النائمة × عدد الدرجات؛ حجم الدرجات الإضافي = العرض × المسير الأفقي × الارتفاع الكلي ÷ 2. يفترض الحساب أن عدد النائمات يساوي عدد الدرجات المدخل وأن سماكة البسطة تساوي سماكة البلاطة المائلة؛ راجع المقطع الفعلي للمخطط. لا يحسب التطبيق مساحة الشدة لأن ذلك يتطلب تحديد أوجه الشدة وطريقة التنفيذ.',noteVoile:'الفوال حائط خرساني مسلح يُصب في الموقع. أدخل طول الحائط وارتفاعه وسماكته وعدده ومساحة الفتحات في الفوال الواحد. أدخل أسطر التسليح الرأسي والأفقي كلٌّ على حدة حسب المخطط، مع القطر والعدد وطول القص والتراكب والتثبيت. حجم الخرسانة = المساحة الصافية × السماكة × العدد، مع احتياط الخرسانة المدخل. خصم التداخلات يخص هذا الحساب وحده؛ لا تخصم نفس منطقة الالتقاء في حساب آخر. لا يحسب التطبيق تلقائياً التوزيع حسب المسافات ولا التحقق من النحافة أو الانبعاج أو القص أو حدود الفتحات أو تفاصيل الربط والتثبيت؛ لا يعتبر تصميماً إنشائياً.',noteBeam:"دخل أبعاد العنصر من المخطط المعتمد ونسبة احتياط الخرسانة عند الحاجة، ومن بعد زيد سطر لكل نوع وقطر: قضبان طولية ولا كادرات. أدخل الحجم الإجمالي للتداخل مع البلاطات أو الأعمدة أو العوارض الأخرى في خانة الخصم مرة واحدة لهذا الحساب، وما تعاودش تخصم نفس الحجم في حساب آخر لتجنب احتساب الخرسانة مرتين. الوزن النظري محسوب من مساحة المقطع الدائري وكثافة الفولاذ 7850 كغ/م³؛ يقدر يختلف على الوزن التجاري الاسمي. عدد قضبان 12م تقريبي. التطبيق ما يتحققش من مقاومة القص أو التثبيت أو أطوال التراكب حسب الكود، وما يديرش تصميم إنشائي.",noteDrain:'فرق المنسوب = طول المسار × الميل ÷ 100. القطر مدخل مرجعي فقط ولا ينفذ التطبيق تحققاً هيدروليكياً؛ اعتمد المخطط والكود.',noteWall:'يخصم مساحة الفتحات. عدد الآجر تقديري باستعمال أبعاد الآجرة والفواصل كوحدة تكرار؛ حجم المونة فرق هندسي تقريبي، ولا يعوض حصر المونة حسب تفاصيل التنفيذ.',noteSteel:'تقدير إجمالي نظري بطول قضيب تجاري 12م. لا يمثل مخطط قص أمثل ولا يحسب التراكب أو الخطافات أو الهدر.',noteFinish:'تقدير مواد أولي؛ راجع استهلاك المنتج الفعلي وتعليمات المصنع وحالة السطح.',noteNetworks:'تقدير أطوال مع احتياط فقط؛ لا يمثل مخطط توزيع أو حساب أقطار أو مقاطع.',noteCost:"التكلفة تقريبية حسب الأسعار اللي دخلتهم، وما تشملش البنود اللي ما دخلتش أسعارها.",unitPriceTitle:"أسعار المواد",pricesPage:"أسعار المواد",pricesIntro:"سجّل أسعار المواد هنا مرة واحدة. تُحفظ على هذا الجهاز وتُستخدم تلقائياً في جميع الحسابات والمشاريع، ويمكنك تحديثها في أي وقت.",pricesAutoUse:"هذا الحساب يستعمل الأسعار المحفوظة تلقائياً. تعديل الأسعار يتم من صفحة أسعار المواد فقط.",projectPriceNote:"التكلفة هنا نتيجة الحساب وليست مكاناً لإدخال أسعار المواد.",actualPurchasePrice:"أدخل السعر الفعلي الذي دفعته في هذه العملية. لا يغيّر هذا السعر قائمة الأسعار المرجعية.",priceMaterials:"أسعار مواد البناء",priceRebar:"أسعار الحديد حسب القطر",savePrices:"حفظ وتحديث الأسعار",pricesSaved:"تم حفظ وتحديث أسعار المواد بنجاح.",openPrices:"إدارة أسعار المواد",priceExcavation:'سعر حفر المتر المكعب',priceBackfill:'سعر ردم المتر المكعب',priceConcrete:'سعر الخرسانة للمتر المكعب',priceSteel:'سعر قضيب الحديد التجاري 12م',pricePipe:'سعر الأنبوب للمتر',priceBrick:'سعر الآجرة الواحدة',priceMortar:'سعر المونة للمتر المكعب',priceBar:'سعر القضيب التجاري الواحد',priceTile:'سعر البلاطة الواحدة',pricePaint:'سعر لتر الطلاء',pricePlaster:'سعر مونة التلبيس للمتر المكعب',priceCable:'سعر السلك للمتر',priceCementBag:'سعر كيس الإسمنت 50 كغ',priceSand:'سعر الرمل للمتر المكعب',priceGravel:'سعر الحصى للمتر المكعب',priceBlock20x30:'سعر الآجر 20×30 للحبة',priceBlock15x20:'سعر الآجر 15×20 للحبة',priceStone:'سعر الحجر للمتر المكعب',priceBindingWire:'سعر سلك الربط للكيلوغرام',priceFormwork:'سعر القوالب للمتر المربع',priceWaterproofing:'سعر العازل المائي للمتر المربع',priceWood:'سعر الخشب للمتر المكعب',priceNails:'سعر المسامير للكيلوغرام',priceLaborM2:'سعر اليد العاملة للمتر المربع',laborAmount:'تكلفة اليد العاملة الإجمالية (دج)',transportAmount:'تكلفة النقل (دج)',otherAmount:'مصاريف إضافية (دج)',costBreakdown:'تفصيل التكلفة',costTotal:'إجمالي التكلفة المحسوبة',projectCost:'تكلفة المشروع',costPartial:"تنبيه: المجموع جزئي خاطر كاين أسعار وحدات ما دخلتهمش.",costNoPrices:"دخل أسعار الوحدات اللي فوق باش تتحسب تكلفة المواد.",daPerM3:'دج/م³',daPerKg:'دج/كغ',daPerM2:'دج/م²',daPerM:'دج/م',daPerUnit:'دج/وحدة',daPerLiter:'دج/لتر',daPerBar:'دج/قضيب',m3:'م³',m2:'م²',bars:'قضيب',unit:'وحدة',liters:'لتر',da:'دج'},
fr:{elementStage:'Étape de l’élément',footingStage:'Semelles isolées',stripStage:'Semelles filantes',pileCapStage:'Têtes de pieux',miscConcreteStage:'Béton divers',roofSlabStage:'Dalle de toiture',floorSlabStage:'Dalle d’étage',solidSlabStage:'Dalle pleine',ribbedSlabStage:'Dalle nervurée',groundBeamStage:'Longrine de fondation',tieBeamStage:'Poutre de chaînage',mainBeamStage:'Poutre principale',secondaryBeamStage:'Poutre secondaire',roofBeamStage:'Poutre de toiture',lintelStage:'Linteau',starterColumnStage:'Attentes de poteau',groundColumnStage:'Poteau du RDC',upperColumnStage:'Poteau d’étage',roofColumnStage:'Poteau de toiture',gridX:'Treillis sens X',gridY:'Treillis sens Y',topBars:'Armatures supérieures',bottomBars:'Armatures inférieures',extraBars:'Armatures complémentaires',tagline:'Assistant de construction et calculs',modelPositionTitle:'Position de l’élément dans le projet',modelRoleLabel:'Rôle de l’élément dans le modèle 3D',modelRoleFront:'Semelle excentrée en façade',modelRoleInner:'Semelle intérieure correspondante',modelRoleRedress:'Poutre de redressement',modelRoleStrip:'Semelle filante arrière',modelRoleVoile:'Voile arrière',modelXLabel:'X — coordonnée d’origine horizontale',modelYLabel:'Y — coordonnée d’origine longitudinale',modelZLabel:'Z — niveau vertical',modelPositionHint:'X et Y en mètres désignent le point d’origine de l’élément (coin arrière gauche en plan). Utilisez la même origine pour tous les éléments du projet.',footingOutsideTitle:'Autoriser le débordement de la semelle hors parcelle',outsideXMin:'−X · Gauche',outsideXMax:'+X · Droite',outsideYMin:'−Y · Arrière',outsideYMax:'+Y · Façade',gridSetupTitle:'Implantation des poteaux et axes',gridXSpacing:'Espacements X (gauche → droite +X, m)',gridYSpacing:'Espacements Y (arrière → façade +Y, m)',gridColumnSection:'Section des poteaux (cm × cm)',gridColumnHeight:'Hauteur des poteaux (m)',gridSpacingHint:'Saisissez les espacements en mètres. Séparez les valeurs par des virgules (3.50, 4.20) ou utilisez le point-virgule avec la virgule décimale (3,50; 4,20).',gridSave:'Enregistrer le plan',gridClear:'Effacer le plan',gridNotSet:'Saisissez les espacements, la section et la hauteur pour créer le plan.',gridInvalid:'Vérifiez les espacements, la section et la hauteur. Toutes les valeurs doivent être positives.',gridExceedsSite:'Le quadrillage dépasse les limites du terrain. X plus la section du poteau doit rester dans la largeur, et Y dans la longueur du terrain.',gridColumnsCount:'Nombre de positions de poteaux',gridAutoFootings:'Répartition automatique des semelles si leur nombre correspond aux poteaux.',gridAutoBeams:'Les poutres ne sont liées automatiquement que si longueur et direction identifient une seule travée ; aucune orientation ambiguë n’est devinée.',gridLinkedFootings:'Semelles réparties',gridLinkedBeams:'Poutres liées',gridLinkManual:'Certaines poutres ne sont pas liées automatiquement : leur longueur seule ne suffit pas à déterminer sûrement l’axe et la position. Les poutres non positionnées ne sont pas dessinées à l’origine ; saisissez leurs vraies coordonnées X et Y.',project3DTitle:'Projet en 3D',project3DOpen:'Ouvrir le projet en 3D',project3DBack:'Retour aux détails du projet',project3DIntro:'Le modèle reprend les dimensions, quantités et armatures des calculs enregistrés, sans nouvelle saisie.',demoAmin:'Créer l’exemple Amine (16 poteaux)',demoTest1014:'Créer le projet test 10 × 14 m (16 poteaux)',quickTitle:'Projet rapide intelligent',quickLength:'Longueur du terrain (m)',quickWidth:'Largeur du terrain (m)',quickFloors:'Étages au-dessus du RDC',quickGarages:'Garages en façade',quickHeightAuto:'La hauteur du RDC est adaptée automatiquement aux garages ; les étages supérieurs gardent une hauteur standard.',quickEntrance:'Entrée indépendante en façade',quickCreate:'Créer le modèle 3D',quickNote:'Génère une implantation conceptuelle des axes, poteaux, semelles, longrines et poutres d’étage, avec les ouvertures de façade. Les sections restent symboliques et doivent être vérifiées par un ingénieur.',quickTestExamples:'Anciens exemples de test',quickInvalid:'Vérifiez les dimensions du terrain, le nombre d’étages et le nombre de garages.',quickGarageSpace:'La façade est trop étroite pour les garages et l’entrée choisis. Réduisez les ouvertures ou augmentez la largeur.',quickDraftName:'Projet rapide',quickDraftWarning:'Cette implantation est conceptuelle. Les sections des poteaux et dimensions des semelles sont symboliques et non calculées. Une étude du sol, des charges et une validation par un ingénieur structure sont nécessaires avant exécution.',welcome:'Tous les calculs de votre chantier au même endroit',intro:'Estimez quantités et coûts, même sans connexion.',projects:'Projets',bar:'Barre commerciale',offline:'Hors ligne',workspace:'Espace de travail',navHome:'Accueil',navCalc:'Calcul',navProjects:'Projets',allStages:'Toutes les étapes',tools:'Choisir un calcul',groupPrep:'01 · Travaux préparatoires',groupPrepSub:'Préparation du site, terrassement et remblai.',groupFoundation:'02 · Fondations',groupFoundationSub:'Semelles et fondations selon les plans validés.',groupStructure:'03 · Structure en béton et armatures',groupStructureSub:'Béton, poteaux, poutres, dalles, escaliers et métrés d’acier.',groupMasonry:'04 · Maçonnerie et murs',groupMasonrySub:'Surfaces des murs, briques et déduction des ouvertures.',groupTechnical:'05 · Lots techniques et réseaux',groupTechnicalSub:'Évacuation, eau et électricité.',groupFinishing:'06 · Finitions',groupFinishingSub:'Enduits, peinture, carrelage et finitions.',groupManagement:'07 · Coûts et ressources',groupManagementSub:'Matériaux, main-d’œuvre, transport et frais.',install:'Installer',calculator:'Outil de calcul',backToTools:'Retour aux outils',result:'Résultat estimatif',saved:'Enregistré sur l’appareil',myProjects:'Mes projets',newProject:'+ Nouveau projet',empty:'Aucun projet. Créez votre premier projet.',safetyTitle:'Sécurité structurelle',safety:'Estimations de quantités et de coûts uniquement. Ne les utilisez pas pour dimensionner les éléments structurels ou leurs armatures. Validation obligatoire par un ingénieur qualifié selon le sol, les charges et les règles algériennes, dont le RPA.',local:'Données enregistrées sur cet appareil',exportBackup:'Exporter une sauvegarde',importBackup:'Importer une sauvegarde',backupDone:'Sauvegarde importée',backupInvalid:'Fichier invalide ou sans projets 3R-CALCULE.',backupConfirm:'Les projets actuels seront remplacés. Continuer ?',saveCalc:'Enregistrer le calcul',saveFirst:'Effectuez un calcul d’abord',nameProject:'Nom du projet',chooseProject:'Choisissez le numéro du projet pour enregistrer le calcul :',cancel:'Annuler',delete:'Supprimer',deleteConfirm:'Supprimer ce projet et tous ses calculs ?',view:'Ouvrir',report:'Rapport / imprimer',rename:'Renommer le projet',deleteItem:'Supprimer le calcul',editItem:'Modifier le calcul',editingCalc:'Modification d’un calcul enregistré — enregistrez après vérification pour mettre à jour le registre',editBlocked:'Ce calcul ne peut pas être modifié car des calculs d’acier plus récents dépendent de ses chutes. Modifiez d’abord le calcul d’acier le plus récent.',deleteItemConfirm:'Supprimer ce calcul du projet ?',stockHistoryRequired:'Impossible de supprimer cet ancien calcul en toute sécurité : l’historique des chutes manque.',laterRebarExists:'Traitez d’abord les calculs d’acier plus récents pour préserver le stock de chutes.',itemDeleted:'Calcul supprimé du projet.',materialsNeedsTitle:'Besoins en matériaux',material:'Matériau',needed:'Quantité requise',purchased:'Quantité achetée',balance:'Solde',purchaseEdit:'Modifier la quantité achetée',purchasePrompt:'Saisir la quantité totale achetée',purchaseSaved:'Achats mis à jour.',purchaseInvalid:'Saisissez une quantité valide non négative ; le nombre de barres doit être entier.',shortage:'Manque',surplus:'Excédent',balanced:'Équilibré',notPurchased:'Aucun achat saisi',reuseNote:'Chutes réutilisées',legacyNeedsNote:'Certains anciens calculs ne contiennent pas assez de détails pour établir les besoins.',budgetLabel:'Budget approuvé (DA)',setBudget:'Définir le budget',addExpense:'Ajouter une dépense réelle',actualExpenses:'Dépenses réelles',estimatedCost:'Coût estimatif calculé',remainingBudget:'Budget restant',budgetUsed:'Taux de consommation du budget',expenseName:'Description de la dépense',expenseAmount:'Montant de la dépense (DA)',expenseDate:'Date de la dépense',expenseSaved:'Dépense enregistrée.',budgetInvalid:'Saisissez un montant valide supérieur ou égal à zéro.',noExpenses:'Aucune dépense réelle enregistrée.',incompleteItems:'Calculs au coût incomplet',savedMsg:'Calcul enregistré',noProjects:'Créez d’abord un projet',date:'Date',excavation:'Terrassement',excavationSub:'Volumes théoriques de fouille et remblai',concrete:'Béton',concreteSub:'Poteaux et poutres, béton général',foundations:'Fondations',foundationGridTitle:'Treillis de fondation — calcul automatique',foundationGridNote:'Choisissez le diamètre et l’espacement maximal dans chaque sens. Longueur droite = dimension du béton moins 5 cm, avec un pli de 20 cm à chaque extrémité. Pour une semelle filante dépassant 12 m, le défaut est de 300 cm de recouvrement (150 cm de chaque côté, centré sur le poteau), modifiable selon le plan. Vérifiez toujours le détail structurel.',foundationColumnTitle:'Ferraillage du poteau de fondation',foundationColumnNote:'Saisissez la section du poteau, la hauteur de béton et la longueur verticale des attentes. Une courbure approximative de 70 cm est ajoutée à chaque barre (modifiable). Le nombre de cadres est calculé selon la hauteur et l’espacement maximal. L’enrobage et les crochets restent à vérifier selon le plan validé.',foundationColumnLength:'Longueur de la section du poteau (m)',foundationColumnWidth:'Largeur de la section du poteau (m)',foundationColumnHeight:'Hauteur de béton du poteau de fondation (m)',foundationStarterLength:'Longueur verticale des attentes (m, hors pli)',foundationStarterBars:'Nombre de barres longitudinales par poteau',foundationStarterDiameter:'Diamètre des attentes',foundationStarterBend:'Longueur du pli des attentes (cm)',foundationTieDiameter:'Diamètre des cadres',foundationTieSpacing:'Espacement maximal des cadres (cm)',foundationTieCover:'Enrobage des cadres (cm)',foundationTieHooks:'Longueur totale des crochets du cadre (cm)',foundationColumnBarsResult:'Attentes',foundationColumnTiesResult:'Cadres par poteau',foundationColumnConcreteResult:'Béton des poteaux de fondation',foundationPerColumn:'Par poteau',foundationAllColumns:'Tous les poteaux',foundationStarterCut:'Longueur de coupe avec pli',foundationTieCut:'Longueur de coupe d’un cadre',barDiameterX:'Diamètre des barres sens X',barSpacingX:'Espacement des barres X (cm)',barDiameterY:'Diamètre des barres sens Y',barSpacingY:'Espacement des barres Y (cm)',lapLengthCm:'Recouvrement (cm) — 300 cm par défaut pour semelle filante longue',coverDeductionCm:'Déduction sur la longueur droite (cm)',bendLengthCm:'Longueur de chaque pli à 90° (cm)',foundationsSub:'Semelles isolées, combinées et filantes',foundationType:'Type de fondation',foundationCount:'Nombre de semelles ou bandes',isolated:'Semelle isolée',combined:'Semelle combinée',strip:'Semelle filante',isolatedGroup:'Groupe de semelles isolées',foundationAxis:'Sens de la semelle filante',axisX:'Axe X (largeur : de gauche à droite)',axisY:'Axe Y (longueur : arrière vers façade)',footprint:'Surface totale d’appui',noteFoundations:'Saisissez la longueur, la largeur, l’épaisseur et le nombre de fondations, puis choisissez le diamètre et l’espacement dans chaque sens. Le calcul affiche le volume de béton, la masse d’acier et le nombre de barres commerciales de 12 m par diamètre. Valeurs provisoires: déduction de 5 cm sur la longueur droite, pli à 90° de 20 cm à chaque extrémité et une réserve de béton réglable selon les conditions de coulage. La déduction d’intersection doit concerner ce calcul uniquement; ne déduisez pas deux fois la même jonction dans un autre élément. Le métré actuel représente uniquement une nappe inférieure orthogonale; les armatures supérieures, supplémentaires, détails spéciaux et recouvrements doivent suivre le plan validé. Pour une semelle filante, vérifier que le treillis correspond au détail du plan. Ce calcul est un métré, pas un dimensionnement. est celui d’un prisme rectangulaire; les semelles inclinées et le volume occupé par les pieux ne sont pas déduits. Aucune vérification de la portance du sol, du poinçonnement, du glissement ou du renversement; ce n’est pas un logiciel de dimensionnement.',slab:'Dalles et escaliers',slabSub:'Surface et volume',stair:'Escaliers',stairSub:'Volume de béton des marches',beam:'Poutres',beamSub:'Dimensions et ferraillage par diamètre',voile:'Voile en béton armé',voileSub:'Mur en béton armé coulé en place',voileThickness:'Épaisseur du voile (m)',voileOpenings:'Surface des ouvertures par voile (m²)',column:'Poteaux',columnSub:'Dimensions et ferraillage par diamètre',reinforcementTitle:'Détail des armatures',addBar:'Ajouter un type / diamètre',barType:'Type de barre',mainBar:'Barres longitudinales',tieBar:'Cadres',barDiameter:'Diamètre acier (mm)',barQty:'Nombre par élément',barEachLength:'Longueur de coupe (m)',barBaseLength:'Longueur droite de base (m)',barLapLength:'Longueur totale des recouvrements (m)',barAnchorLength:'Longueur totale d’ancrage (m)',barHookLength:'Longueur totale des crochets (m)',barFinalLength:'Longueur finale de coupe',barLengthNote:'Pour les barres hors cadres : longueur de coupe = base + recouvrements + ancrage + extensions des crochets. Saisir chaque ajout une seule fois selon le plan; ne pas répéter une longueur déjà incluse dans la base. Aucune longueur normative n’est déduite.',tieRegionLength:'Longueur de la zone des cadres (m)',tieSpacing:'Espacement maximal (cm)',tieCover:'Enrobage du cadre (cm)',tieHooks:'Total des prolongements des crochets (cm)',tieAuto:'Nombre calculé de cadres',tieCountSummary:'Cadres calculés',tieSpacingActual:'Espacement réel',barRowsNote:'Ajoutez une ligne par diamètre, type et zone. Pour les cadres, saisissez la longueur de zone et l’espacement maximal; nombre = plafond(longueur / espacement) + 1. Pour le calcul automatique, saisissez les dimensions, l’enrobage et une somme positive des prolongements de crochets conforme au plan; ne laissez pas les crochets à zéro. Sinon, laissez les dimensions de section à zéro et saisissez manuellement la longueur de coupe. Pour les poteaux, saisissez les dimensions en béton du grand cadre. Une déduction totale de 5 cm est appliquée une seule fois à chaque dimension; un poteau de 30×30 cm donne un grand cadre de 25×25 cm. Le petit cadre est un carré indépendant : saisissez son côté une seule fois, il sera appliqué aux trois zones; il ne provient pas d’une diagonale. Répartition automatique : 80 cm en bas tous les 10 cm, 80 cm en haut tous les 10 cm et la zone centrale tous les 15 cm, sans doublonner les limites. Pour les cadres de poteaux, la somme des deux crochets est initialisée à 15 cm et reste modifiable; vérifiez le plan. Pour les poutres, saisissez la valeur selon le plan. Longueur de coupe = périmètre + somme des deux prolongements. Les corrections de rayon de cintrage et de mandrin ne sont pas incluses; saisissez les valeurs selon le plan. Pour les poutres, saisissez chaque liaison intérieure séparément. Le calcul automatique concerne un cadre rectangulaire simple; saisir chaque épingle ou forme supplémentaire sur une ligne distincte avec sa longueur de coupe.',barRowsLongNote:'Pour les barres hors cadres : coupe finale = base + recouvrements + ancrage + extensions des crochets. Saisir chaque ajout une seule fois selon le plan; ne pas répéter ce qui est déjà inclus dans la base. Aucune valeur normative n’est imposée.',rebarWeight:'Poids estimatif acier',rebarLength:'Longueur totale acier',rebarStock:'Barres de 12m par diamètre',concreteVolume:'Volume béton',removeBar:'Supprimer',kg:'kg',invalidBars:'Complétez chaque ligne: diamètre, quantité et longueur. La longueur unitaire ne doit pas dépasser 12m.',drainage:'Évacuation',drainageSub:'Longueur et dénivelé',wall:'Murs et briques',wallSub:'Surface et nombre de briques',steel:'Acier',steelSub:'Barres de 12m et chutes',finish:'Finitions',finishSub:'Peinture, carrelage, enduit',networks:'Réseaux',networksSub:'Eau, évacuation, électricité',cost:'Coûts et main-d’œuvre',costSub:'Matériaux, ouvriers et frais',length:'Longueur (m)',width:'Largeur (m)',depth:'Profondeur (m)',occupiedVolume:'Volume total occupé dans la fouille (m³)',backfill:'Volume théorique de remblai',height:'Hauteur (m)',foundationThickness:'Épaisseur de la fondation (m)',rise:'Hauteur totale escalier (m)',going:'Giron (m)',steps:'Nombre de marches',waist:'Épaisseur paillasse (m)',landing:'Longueur palier (m)',slope:'Pente (%)',diameter:'Diamètre tuyau (mm)',reserve:'Réserve longueur (%)',count:'Nombre',openings:'Surface des ouvertures (m²)',brickL:'Longueur brique (m)',brickH:'Hauteur brique (m)',joint:'Joint (m)',concreteWaste:'Réserve béton (%)',concreteDeductionM3:'Volume des intersections à déduire pour ce calcul uniquement (m³)',formwork:'Surface de coffrage latéral (m²)',waistVolume:'Béton de la paillasse',stepsLandingVolume:'Béton des marches et du palier',wallDepth:'Épaisseur du mur (m)',brickD:'Épaisseur brique (m)',mortar:'Volume approximatif de mortier',toppingThickness:'Épaisseur de la table de compression (m)',ribWidth:'Largeur de nervure (m)',ribCount:'Nombre de nervures',piece:'Longueurs (m × quantité), ex. 3x4, 2.5x3',pieces:'Nombre de pièces',barLength:'Longueur barre commerciale (m)',area:'Surface (m²)',tileL:'Longueur carreau (m)',plasterThickness:'Épaisseur enduit (cm)',tileW:'Largeur carreau (m)',waste:'Taux de perte (%)',coats:'Nombre de couches',coverage:'Rendement peinture (m²/L)',pipe:'Longueur tuyaux (m)',cable:'Longueur câbles (m)',drop:'Dénivelé',extra:'Réserve supplémentaire (%)',materials:'Coût matériaux (DA)',workers:'Nombre d’ouvriers',wage:'Salaire ouvrier/jour (DA)',days:'Nombre de jours',transport:'Transport (DA)',other:'Autres frais (DA)',quantity:'Quantité',price:'Prix unitaire (DA)',volume:'Volume',netArea:'Surface nette',bricks:'Nombre approximatif de briques',stockBars:'Barres de 12m nécessaires',required:'Longueur nécessaire',leftover:'Chute théorique',paint:'Litres de peinture estimés',plasterVolume:'Volume de mortier d’enduit',tiles:'Nombre de carreaux estimé',totalPipe:'Tuyaux avec réserve',totalCable:'Câbles avec réserve',labor:'Coût main-d’œuvre',total:'Total estimatif',enter:'Saisissez des valeurs valides non négatives.',noteExc:'Fouille = longueur × largeur × profondeur × nombre. Remblai théorique = volume fouillé moins le volume total occupé par les ouvrages enterrés. Talus, foisonnement et compactage exclus.',noteConcrete:'Volume géométrique uniquement. Saisissez une réserve de béton et les intersections propres à ce calcul uniquement; ne déduisez pas une même jonction dans un autre élément. Utilisez les dimensions validées des plans.',noteSlab:'Volume = longueur × largeur × épaisseur × nombre, moins les intersections propres à ce calcul uniquement, puis augmenté de la réserve béton. Ne déduisez pas la même jonction une seconde fois dans un autre élément.',noteRibbedSlab:'Pour une dalle nervurée: saisissez la hauteur totale, l’épaisseur de la table, la largeur et le nombre de nervures selon le plan. Les nervures sont supposées orientées selon la longueur saisie; poutres et ouvertures exclues. Seules les intersections propres à ce calcul sont déduites, puis la réserve béton est ajoutée. Ne déduisez pas une même jonction dans un autre élément.',noteStair:'Le volume est ventilé entre paillasse inclinée, marches et palier, après déduction des intersections propres à ce calcul uniquement et ajout de la réserve béton saisie. Ne déduisez pas la même jonction dans un autre élément. Le giron total = giron × nombre de marches; le volume des marches = largeur × giron total × hauteur totale ÷ 2. Le calcul suppose que le nombre de girons égale le nombre de marches saisi et que le palier a la même épaisseur que la paillasse; vérifiez le plan. La surface de coffrage n’est pas calculée, car elle dépend des faces coffrées et du mode d’exécution.',noteVoile:'Voile en béton armé coulé en place. Saisissez longueur, hauteur, épaisseur, quantité et surface des ouvertures pour un seul voile; cette surface est répétée pour chaque voile identique. Saisissez séparément les armatures verticales et horizontales selon le plan, avec diamètre, quantité et longueurs de coupe, recouvrements et ancrages. Volume = surface nette × épaisseur × quantité, avec réserve béton. La déduction des intersections concerne ce calcul uniquement; ne déduisez pas la même jonction dans un autre élément. Aucun calcul automatique de répartition par espacement ni vérification de stabilité, flambement, cisaillement, ouvertures ou détails de liaison; ce n’est pas un dimensionnement structurel.',noteBeam:'Saisissez les dimensions validées sur plan et la réserve béton si nécessaire, puis une ligne par type et diamètre: barres longitudinales ou cadres. Saisissez le volume total des intersections avec dalles, poteaux ou autres poutres dans le champ de déduction, une seule fois pour ce calcul, sans répéter la même déduction dans un autre calcul pour éviter les doubles comptages. Le poids théorique est calculé à partir de la section circulaire et d’une masse volumique de 7850 kg/m³; il peut différer du poids nominal commercial. Le nombre de barres de 12m est indicatif. Aucune vérification du cisaillement, de l’ancrage ou des recouvrements selon le code; ce n’est pas un logiciel de dimensionnement.',noteDrain:'Dénivelé = longueur × pente ÷ 100. Le diamètre est indicatif; aucune vérification hydraulique n’est effectuée. Suivre le plan et les normes.',noteWall:'Déduction des ouvertures. Nombre de briques estimé selon dimensions et joint saisis.',noteSteel:'Estimation théorique en barres commerciales. Ne constitue pas un plan de coupe et exclut recouvrements et crochets.',noteFinish:'Estimation initiale; vérifier le rendement réel du produit et le support.',noteNetworks:'Longueurs estimées avec réserve; aucun dimensionnement de réseau.',noteCost:'Estimation selon les prix saisis, hors postes non renseignés.',unitPriceTitle:'Prix des matériaux',pricesPage:'Prix des matériaux',pricesIntro:'Enregistrez les prix ici une seule fois. Ils sont conservés sur cet appareil et réutilisés automatiquement dans tous les calculs et projets. Vous pouvez les actualiser à tout moment.',pricesAutoUse:'Ce calcul utilise automatiquement les prix enregistrés. La modification des prix se fait uniquement dans la page des prix des matériaux.',projectPriceNote:'Ce coût est le résultat du calcul, pas un endroit pour saisir les prix des matériaux.',actualPurchasePrice:'Saisissez le prix réellement payé pour cet achat. Cela ne modifie pas le référentiel des prix.',priceMaterials:'Prix des matériaux',priceRebar:'Prix du fer par diamètre',savePrices:'Enregistrer et actualiser les prix',pricesSaved:'Les prix des matériaux ont été enregistrés et actualisés.',openPrices:'Gérer les prix des matériaux',priceExcavation:'Prix du m³ de terrassement',priceBackfill:'Prix du m³ de remblai',priceConcrete:'Prix du m³ de béton',priceSteel:'Prix d’une barre commerciale de 12 m',pricePipe:'Prix du mètre de tuyau',priceBrick:'Prix d’une brique',priceMortar:'Prix du m³ de mortier',priceBar:'Prix d’une barre commerciale',priceTile:'Prix d’un carreau',pricePaint:'Prix du litre de peinture',pricePlaster:'Prix du m³ d’enduit',priceCable:'Prix du mètre de câble',priceCementBag:'Prix du sac de ciment 50 kg',priceSand:'Prix du m³ de sable',priceGravel:'Prix du m³ de gravier',priceBlock20x30:'Prix du parpaing 20×30 (unité)',priceBlock15x20:'Prix du parpaing 15×20 (unité)',priceStone:'Prix du m³ de pierre',priceBindingWire:'Prix du fil à ligaturer (kg)',priceFormwork:'Prix du coffrage au m²',priceWaterproofing:'Prix de l’étanchéité au m²',priceWood:'Prix du bois au m³',priceNails:'Prix des clous au kg',priceLaborM2:'Main-d’œuvre au m²',laborAmount:'Coût total de la main-d’œuvre (DA)',transportAmount:'Coût du transport (DA)',otherAmount:'Frais supplémentaires (DA)',costBreakdown:'Détail du coût',costTotal:'Coût total calculé',projectCost:'Coût du projet',costPartial:'Attention : total partiel, certains prix unitaires ne sont pas renseignés.',costNoPrices:'Saisissez les prix unitaires ci-dessus pour calculer le coût des matériaux.',daPerM3:'DA/m³',daPerKg:'DA/kg',daPerM2:'DA/m²',daPerM:'DA/m',daPerUnit:'DA/unité',daPerLiter:'DA/litre',daPerBar:'DA/barre',m3:'m³',m2:'m²',bars:'barres',unit:'unité',liters:'L',da:'DA'}
};
const t=k=>dict[lang][k]||k,fmt=(n,d=2)=>Number(n).toLocaleString(lang==='ar'?'ar-DZ':'fr-FR',{maximumFractionDigits:d});
const specs={
excavation:{unit:'m3',keys:['length','width','depth','count','occupiedVolume'],calc:v=>{const x=CalcEngine.excavationTakeoff(v.length,v.width,v.depth,v.count,v.occupiedVolume);return{main:x.excavationM3,label:'volume',unit:'m3',extra:x.backfillM3,extraLabel:'backfill',extraUnit:'m3',note:'noteExc'}}},
foundations:{unit:'m3',keys:['foundationType','length','width','height','count','concreteWaste'],calc:v=>({main:CalcEngine.prismVolume(v.length,v.width,v.height,v.count)*(1+v.concreteWaste/100),label:'volume',unit:'m3',extra:v.length*v.width*v.count,extraLabel:'footprint',extraUnit:'m2',extra2:v.length*v.width*v.height*v.count*v.concreteWaste/100,extra2Label:'concreteWaste',extra2Unit:'m3',note:'noteFoundations',layout:t(v.foundationType)})},
concrete:{unit:'m3',keys:['length','width','height','count','concreteWaste'],calc:v=>{const base=CalcEngine.prismVolume(v.length,v.width,v.height,v.count);return{main:base*(1+v.concreteWaste/100),label:'volume',unit:'m3',note:'noteConcrete'}}},
slab:{unit:'m3',keys:['length','width','height','count','elementStage','toppingThickness','ribWidth','ribCount'],calc:v=>{if(v.elementStage==='ribbedSlabStage'){const x=CalcEngine.ribbedSlabTakeoff(v.length,v.width,v.height,v.toppingThickness,v.ribWidth,v.ribCount,v.count);return{main:x.volume,label:'volume',unit:'m3',note:'noteRibbedSlab',layout:(lang==='ar'?'طبقة الضغط: ':'Table de compression: ')+fmt(x.toppingVolume)+' m³ · '+(lang==='ar'?'الأعصاب: ':'Nervures: ')+fmt(x.ribsVolume)+' m³'}}return{main:CalcEngine.prismVolume(v.length,v.width,v.height,v.count),label:'volume',unit:'m3',note:'noteSlab'}}},
stair:{unit:'m3',keys:['width','rise','going','steps','waist','landing','count'],calc:v=>{const x=CalcEngine.stairTakeoff(v);return{main:x.volume,label:'volume',unit:'m3',extra:x.waistVolume,extraLabel:'waistVolume',extraUnit:'m3',extra2:x.stepsVolume+x.landingVolume,extra2Label:'stepsLandingVolume',extra2Unit:'m3',note:'noteStair'}}},
beam:{unit:'kg',keys:['length','width','height','count'],calc:v=>({main:0,label:'rebarWeight',unit:'kg',note:'noteBeam'})},
column:{unit:'kg',keys:['length','width','height','count'],calc:v=>({main:0,label:'rebarWeight',unit:'kg',note:'noteBeam'})},
voile:{unit:'kg',keys:['length','height','width','count','voileOpenings','concreteWaste'],calc:v=>{const x=CalcEngine.voileTakeoff(v.length,v.height,v.width,v.count,v.voileOpenings,v.concreteWaste);return{main:0,label:'rebarWeight',unit:'kg',extra2:x.concreteVolume,extra2Label:'concreteVolume',extra2Unit:'m3',note:'noteVoile'}}},
drainage:{unit:'m',keys:['pipe','slope','diameter','reserve'],calc:v=>{const x=CalcEngine.drainageTakeoff(v.pipe,v.slope,v.reserve);return{main:x.totalLength,label:'totalPipe',unit:'m',extra:x.dropM,extraLabel:'drop',extraUnit:'m',note:'noteDrain'}}},
wall:{unit:'m2',keys:['length','height','openings','wallDepth','brickL','brickH','brickD','joint','waste'],calc:v=>{const x=CalcEngine.wallTakeoff(v);const out={main:x.netArea,label:'netArea',unit:'m2',extra:x.bricks,extraLabel:'bricks',extraUnit:'unit',note:'noteWall'};if(x.mortarVolume!==null){out.extra2=x.mortarVolume;out.extra2Label='mortar';out.extra2Unit='m3';}return out}},
steel:{unit:'bars',keys:['piece','barLength'],calc:v=>({main:0,label:'stockBars',unit:'bars',note:'noteSteel'})},
finish:{unit:'unit',keys:['area','tileL','tileW','waste','coats','coverage','plasterThickness'],calc:v=>{const x=CalcEngine.finishTakeoff(v);return{main:x.tiles,label:'tiles',unit:'unit',extra:x.paintLitres,extraLabel:'paint',extraUnit:'liters',extra2:x.plasterM3,extra2Label:'plasterVolume',extra2Unit:'m3',note:'noteFinish'}}},
networks:{unit:'m',keys:['pipe','cable','extra'],calc:v=>{const x=CalcEngine.networkTakeoff(v.pipe,v.cable,v.extra);return{main:x.pipeM,label:'totalPipe',unit:'m',extra:x.cableM,extraLabel:'totalCable',extraUnit:'m',note:'noteNetworks'}}},
cost:{unit:'da',keys:['materials','workers','wage','days','transport','other'],calc:v=>{const labor=CalcEngine.laborCost(v.workers,v.wage,v.days);return{main:v.materials+labor+v.transport+v.other,label:'total',unit:'da',extra:labor,extraLabel:'labor',extraUnit:'da',note:'noteCost'}}}
};
const fieldDefaults={excavation:['length','width','depth','count','occupiedVolume'],foundations:['foundationType','foundationAxis','length','width','height','count','barDiameterX','barSpacingX','barDiameterY','barSpacingY','lapLengthCm','concreteWaste','concreteDeductionM3'],concrete:['elementStage','length','width','height','count','concreteWaste','concreteDeductionM3'],slab:['elementStage','length','width','height','count','toppingThickness','ribWidth','ribCount','concreteWaste','concreteDeductionM3'],stair:['width','rise','going','steps','waist','landing','count','concreteWaste','concreteDeductionM3'],beam:['elementStage','length','width','height','count','concreteWaste','concreteDeductionM3'],column:['elementStage','length','width','height','count','concreteWaste','concreteDeductionM3'],voile:['length','height','width','count','voileOpenings','concreteWaste','concreteDeductionM3'],drainage:['pipe','slope','diameter','reserve'],wall:['length','height','openings','wallDepth','brickL','brickH','brickD','joint','waste'],steel:['piece','barLength'],finish:['area','tileL','tileW','waste','coats','coverage','plasterThickness'],networks:['pipe','cable','extra'],cost:['materials','workers','wage','days','transport','other']};
const priceDefinitions={
excavation:[['excavation','priceExcavation','main','m3','daPerM3'],['backfill','priceBackfill','extra','m3','daPerM3']],
foundations:[['concrete','priceConcrete','extra2','m3','daPerM3']],
concrete:[['concrete','priceConcrete','main','m3','daPerM3']],
slab:[['concrete','priceConcrete','main','m3','daPerM3']],
stair:[['concrete','priceConcrete','main','m3','daPerM3']],
beam:[['concrete','priceConcrete','extra2','m3','daPerM3']],
column:[['concrete','priceConcrete','extra2','m3','daPerM3']],
voile:[['concrete','priceConcrete','extra2','m3','daPerM3']],
drainage:[['pipe','pricePipe','main','m','daPerM']],
wall:[['brick','priceBrick','extra','unit','daPerUnit'],['mortar','priceMortar','extra2','m3','daPerM3']],
steel:[['bar','priceBar','main','bars','daPerBar']],
finish:[['tile','priceTile','main','unit','daPerUnit'],['paint','pricePaint','extra','liters','daPerLiter'],['plaster','pricePlaster','extra2','m3','daPerM3']],
networks:[['pipe','pricePipe','main','m','daPerM'],['cable','priceCable','extra','m','daPerM']]
};
function priceValue(id){const value=priceBook[id];return value!==undefined&&String(value).trim()!==''&&Number.isFinite(Number(value))&&Number(value)>=0?String(value):''}
function savePriceBook(){try{localStorage.setItem('3r-prices',JSON.stringify(priceBook));return true}catch{alert(lang==='ar'?'تعذر حفظ قائمة الأسعار على هذا الجهاز.':'Impossible d’enregistrer les prix sur cet appareil.');return false}}
function pricePanelMarkup(){return '<div class="price-link-panel"><div><b>'+t('unitPriceTitle')+'</b><small>'+t('pricesAutoUse')+'</small></div><button type="button" id="openPriceBook" class="backup-btn">'+t('openPrices')+'</button></div>'}
function renderPriceBook(){
 const materials=[['priceExcavation','priceExcavation','daPerM3'],['priceBackfill','priceBackfill','daPerM3'],['priceConcrete','priceConcrete','daPerM3'],['pricePipe','pricePipe','daPerM'],['priceBrick','priceBrick','daPerUnit'],['priceMortar','priceMortar','daPerM3'],['priceTile','priceTile','daPerUnit'],['pricePaint','pricePaint','daPerLiter'],['pricePlaster','pricePlaster','daPerM3'],['priceCable','priceCable','daPerM'],['priceCementBag','priceCementBag','daPerUnit'],['priceSand','priceSand','daPerM3'],['priceGravel','priceGravel','daPerM3'],['priceBlock20x30','priceBlock20x30','daPerUnit'],['priceBlock15x20','priceBlock15x20','daPerUnit'],['priceStone','priceStone','daPerM3'],['priceBindingWire','priceBindingWire','daPerKg'],['priceFormwork','priceFormwork','daPerM2'],['priceWaterproofing','priceWaterproofing','daPerM2'],['priceWood','priceWood','daPerM3'],['priceNails','priceNails','daPerKg'],['priceLaborM2','priceLaborM2','daPerM2']];
 const field=(id,label,unit,displayLabel)=>'<div class="field"><label for="pb-'+id+'">'+(displayLabel||t(label))+' <small>('+t(unit)+')</small></label><input id="pb-'+id+'" data-price-id="'+id+'" type="number" min="0" step="any" inputmode="decimal" value="'+priceValue(id)+'" placeholder="0"></div>';
 const rebarDiameters=[6,8,10,12,14,16,18,20,22,25,28,32];
 const rebarFields=rebarDiameters.map(d=>{const label=lang==='ar'?'حديد قطر Ø'+d+' — سعر القضيب 12 متر':'Fer Ø'+d+' — Prix de la barre 12 m';return field('price-bar-'+d,'priceBar','daPerBar',label)}).join('');
 const mainFields=materials.slice(0,6).map(x=>field(...x)).join('');
 const otherFields=materials.slice(6).map(x=>field(...x)).join('');
 $('#priceBookFields').innerHTML=
  '<details class="price-book-group" open><summary><h3>'+(lang==='ar'?'الأسعار الأساسية':'Prix essentiels')+'</h3><small>'+(lang==='ar'?'الأكثر استعمالاً':'Les plus utilisés')+'</small></summary><div class="price-grid">'+mainFields+'</div></details>'+
  '<details class="price-book-group"><summary><h3>'+(lang==='ar'?'مواد إضافية':'Matériaux complémentaires')+'</h3><small>'+(lang==='ar'?'افتح عند الحاجة':'Ouvrir si nécessaire')+'</small></summary><div class="price-grid">'+otherFields+'</div></details>'+
  '<details class="price-book-group"><summary><h3>'+(lang==='ar'?'أسعار الحديد حسب القطر':'Prix du fer par diamètre')+'</h3><small>'+(lang==='ar'?'قضبان بطول 12 متر':'Barres de 12 mètres')+'</small></summary><div class="price-grid rebar-price-grid">'+rebarFields+'</div></details>';
}
function calculateCost(kind,out){
 if(kind==='cost')return{total:out.main,lines:[],entered:1,required:0,complete:true};
 const defs=priceDefinitions[kind]||[],lines=[];
 let total=0,entered=0,required=0,complete=true;
 if(['foundations','beam','column','voile'].includes(kind)){
  const plans=(out.stockByDiameter||[]).filter(p=>Number(p.bars)>0);
  if(!plans.length&&Number(out.main)>0&&!out.projectAllocation){required++;complete=false}
  for(const p of plans){
   required++;
   const raw=priceBook['price-bar-'+p.diameter]??'';
   if(String(raw).trim()===''){complete=false;continue}
   const unitPrice=Number(raw);
   if(!Number.isFinite(unitPrice)||unitPrice<0){complete=false;continue}
   const amount=p.bars*unitPrice;
   lines.push({label:t('priceBar')+' Ø'+p.diameter,quantity:p.bars,unit:'bars',unitPrice,amount});
   total+=amount;entered++;
  }
 }
 for(const d of defs){
  const quantity=Number(kind==='foundations'&&d[0]==='concrete'?(out.extra2Label==='concreteVolume'?out.extra2:out.main):out[d[2]]);
  if(!Number.isFinite(quantity)||quantity<=0)continue;
  required++;
  const raw=priceBook[d[1]]??'';
  if(String(raw).trim()===''){complete=false;continue}
  const unitPrice=Number(raw);
  if(!Number.isFinite(unitPrice)||unitPrice<0){complete=false;continue}
  const amount=quantity*unitPrice;
  lines.push({label:t(d[1]),quantity,unit:d[3],unitPrice,amount});
  total+=amount;entered++;
 }
 for(const [key,label] of [['laborAmount','laborAmount'],['transportAmount','transportAmount'],['otherAmount','otherAmount']]){
  const raw=$('#price-'+key)?.value??'';
  if(String(raw).trim()==='')continue;
  const amount=Number(raw);
  if(Number.isFinite(amount)&&amount>=0){
   lines.push({label:t(label),quantity:1,unit:'da',unitPrice:amount,amount});
   total+=amount;entered++;
  }
 }
 return{total,lines,entered,required,complete};
}
function stageOptions(kind){const groups={foundations:[['footingStage'],['stripStage'],['pileCapStage']],concrete:[['miscConcreteStage']],slab:[['roofSlabStage'],['floorSlabStage'],['solidSlabStage'],['ribbedSlabStage']],beam:[['groundBeamStage'],['tieBeamStage'],['mainBeamStage'],['secondaryBeamStage'],['roofBeamStage'],['lintelStage']],column:[['starterColumnStage'],['groundColumnStage'],['upperColumnStage'],['roofColumnStage']]};return (groups[kind]||[]).map(([v])=>'<option value="'+v+'">'+t(v)+'</option>').join('')}
function renderText(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$('#lang').textContent=lang==='ar'?'Français':'العربية';}
function simplifyCalculatorInputs(){
 const root=$('#fields');if(!root)return;
 const advancedKeys={
  excavation:['occupiedVolume'],
  foundations:['foundationAxis','barDiameterX','barSpacingX','barDiameterY','barSpacingY','lapLengthCm','concreteWaste','concreteDeductionM3'],
  concrete:['concreteWaste','concreteDeductionM3'],
  slab:['toppingThickness','ribWidth','ribCount','concreteWaste','concreteDeductionM3'],
  stair:['landing','concreteWaste','concreteDeductionM3'],
  beam:['concreteWaste','concreteDeductionM3'],
  column:['concreteWaste','concreteDeductionM3'],
  voile:['voileOpenings','concreteWaste','concreteDeductionM3'],
  drainage:['reserve'],
  wall:['wallDepth','brickL','brickH','brickD','joint','waste'],
  finish:['waste','coats','coverage','plasterThickness'],
  networks:['extra'],
  cost:['transport','other']
 };
 const keys=advancedKeys[tool]||[];
 const fields=keys.map(key=>$('#f-'+key)?.closest('.field')).filter(el=>el&&el.parentElement===root);
 const editors=[...root.querySelectorAll(':scope > .rebar-editor')];
 if(!fields.length&&!editors.length)return;
 const details=document.createElement('details');details.className='advanced-inputs';
 const summary=document.createElement('summary');
 summary.innerHTML='<b>'+(lang==='ar'?'إعدادات إضافية (اختياري)':'Réglages supplémentaires (facultatif)')+'</b><small>'+(lang==='ar'?'افتحها عند الحاجة فقط':'À ouvrir si nécessaire')+'</small>';
 details.appendChild(summary);
 if(fields.length){const grid=document.createElement('div');grid.className='advanced-input-grid';fields.forEach(el=>grid.appendChild(el));details.appendChild(grid);}
 if(editors.length){const block=document.createElement('div');block.className='advanced-input-block';const heading=document.createElement('h4');heading.textContent=lang==='ar'?'تفاصيل التسليح والبيانات الفنية':'Détails des armatures et données techniques';block.appendChild(heading);editors.forEach(el=>block.appendChild(el));details.appendChild(block);}
 root.appendChild(details);
}
function drawTool(){const boundaryOptions=$('#footingBoundaryOptions');if(boundaryOptions)boundaryOptions.hidden=tool!=='foundations';for(const key of ['allowOutsideXMin','allowOutsideXMax','allowOutsideYMin','allowOutsideYMax']){const box=$('#'+key);if(box)box.checked=false;}const s=specs[tool];$('#calcTitle').textContent=t(tool);$('#unitPill').textContent=t(s.unit);$('#fields').innerHTML=fieldDefaults[tool].map(k=>tool==='foundations'&&k==='foundationAxis'?'<div class="field"><label for="f-foundationAxis">'+t('foundationAxis')+'</label><select id="f-foundationAxis"><option value="x">'+t('axisX')+'</option><option value="y">'+t('axisY')+'</option></select></div>':k==='elementStage'?'<div class="field"><label for="f-elementStage">'+t(k)+'</label><select id="f-elementStage">'+stageOptions(tool)+'</select></div>':k==='foundationType'?'<div class="field"><label for="f-foundationType">'+t(k)+'</label><select id="f-foundationType"><option value="isolated">'+t('isolated')+'</option><option value="combined">'+t('combined')+'</option><option value="strip">'+t('strip')+'</option><option value="isolatedGroup">'+t('isolatedGroup')+'</option></select></div>':k==='barDiameterX'||k==='barDiameterY'?'<div class="field"><label for="f-'+k+'">'+t(tool==='foundations'&&k==='barDiameterX'?'barDiameter':tool==='foundations'&&k==='barSpacingX'?'barSpacing':k)+'</label><select id="f-'+k+'">'+[6,8,10,12,14,16,18,20,22,25,28,32].map(n=>'<option value="'+n+'" '+(n===(k==='barDiameterY'?10:12)?'selected':'')+'>Ø'+n+'</option>').join('')+'</select></div>':'<div class="field" '+(['toppingThickness','ribWidth','ribCount'].includes(k)?'data-ribbed-field hidden':'')+'><label for="f-'+k+'">'+(tool==='column'&&k==='width'?(lang==='ar'?'عرض العمود الخرساني (م)':'Largeur du poteau en béton (m)'):tool==='column'&&k==='length'?(lang==='ar'?'طول العمود الخرساني (م)':'Longueur du poteau en béton (m)'):tool==='column'&&k==='height'?(lang==='ar'?'ارتفاع العمود الخرساني (م)':'Hauteur du poteau en béton (m)'):tool==='column'&&k==='count'?(lang==='ar'?'عدد الأعمدة':'Nombre de poteaux'):t(tool==='voile'&&k==='width'?'voileThickness':tool==='foundations'&&k==='height'?'foundationThickness':tool==='foundations'&&k==='barSpacingX'?'barSpacing':k))+'</label><input id="f-'+k+'" type="'+(tool==='steel'&&k==='piece'?'text':'number')+'" '+(tool==='steel'&&k==='piece'?'':'min="0" step="any" inputmode="decimal"')+' value="'+(k==='count'&&tool==='foundations'?'1':tool==='foundations'&&(k==='barSpacingX'||k==='barSpacingY')?'15':k==='coverDeductionCm'?'5':k==='bendLengthCm'?'20':k==='lapLengthCm'?'0':k==='concreteDeductionM3'?'0':k==='concreteWaste'?'0':tool==='excavation'&&k==='occupiedVolume'?'0':tool==='wall'?({openings:'0',brickL:'0.30',brickH:'0.20',joint:'0.01',waste:'0'}[k]??''):tool==='slab'&&['toppingThickness','ribWidth','ribCount'].includes(k)?'0':'')+'" placeholder="'+(tool==='steel'&&k==='piece'?'3x4, 2.5x3':'0')+'"></div>').join('');if(tool==='foundations'){
 $('#fields').insertAdjacentHTML('beforeend','<div class="rebar-editor foundation-column-editor"><b>'+t('foundationGridTitle')+'</b><p>'+t('foundationGridNote')+'</p></div><div class="rebar-editor foundation-column-editor"><b>'+t('foundationColumnTitle')+'</b><p>'+t('foundationColumnNote')+'</p><div class="foundation-column-grid">'+[
 ['foundationColumnLength','number','0.30'],['foundationColumnWidth','number','0.30'],['foundationColumnHeight','number','0'],['foundationStarterLength','number','0'],['foundationStarterBars','number','0'],['foundationStarterBend','number','70'],['foundationTieSpacing','number','0'],['foundationTieCover','number',''],['foundationTieHooks','number','']
 ].map(([key,type,value])=>'<div class="field"><label for="f-'+key+'">'+t(key)+'</label><input id="f-'+key+'" type="'+type+'" min="0" step="any" inputmode="decimal" value="'+value+'"></div>').join('')+'<div class="field"><label for="f-foundationStarterDiameter">'+t('foundationStarterDiameter')+'</label><select id="f-foundationStarterDiameter">'+[6,8,10,12,14,16,18,20,22,25,28,32].map(n=>'<option value="'+n+'" '+(n===12?'selected':'')+'>Ø'+n+'</option>').join('')+'</select></div><div class="field"><label for="f-foundationTieDiameter">'+t('foundationTieDiameter')+'</label><select id="f-foundationTieDiameter">'+[6,8,10,12,14,16,18,20,22,25,28,32].map(n=>'<option value="'+n+'" '+(n===8?'selected':'')+'>Ø'+n+'</option>').join('')+'</select></div></div></div>');
}else if(['beam','column','voile'].includes(tool)){$('#fields').insertAdjacentHTML('beforeend','<div class="rebar-editor"><b>'+t('reinforcementTitle')+'</b><p>'+t('barRowsNote')+'</p><p>'+t('barRowsLongNote')+'</p><div id="barRows"></div><button type="button" id="addBarRow" class="backup-btn">＋ '+t('addBar')+'</button></div>');if(tool==='column'){addRebarRow('main');for(let i=0;i<3;i++)addRebarRow('tieLarge');for(let i=0;i<3;i++)addRebarRow('tieSmall');const editor=$('#fields').querySelector('.rebar-editor');editor.classList.add('column-simple');editor.querySelectorAll(':scope > p').forEach(p=>p.hidden=true);$('#addBarRow').hidden=true;for(const row of editor.querySelectorAll('.rebar-row')){row.classList.add('column-simple-row');row.querySelector('.bar-kind').closest('.field').hidden=true;row.querySelector('.bar-zone').closest('.field').hidden=true;row.querySelectorAll('.bar-extra-field,.tie-region-field,.tie-dim-field,.spacing-field,.remove-bar').forEach(el=>el.hidden=true);const kind=row.querySelector('.bar-kind').value;if(kind!=='main'){row.querySelector('.bar-dia').closest('.field').hidden=true;row.querySelector('.bar-qty').readOnly=true;}const qtyLabel=row.querySelector('.qty-field label');const base=row.querySelector('.bar-base-field');const final=row.querySelector('.bar-final-length').closest('.field');if(kind==='main'){qtyLabel.textContent=lang==='ar'?'عدد القضبان الطولية في العمود (4 زوايا + 4 أواسط عند اعتماد 8 قضبان)':'Barres longitudinales par poteau (4 angles + 4 milieux si 8 barres)';final.hidden=true;const note=document.createElement('small');note.className='column-rebar-note';note.textContent=lang==='ar'?'التوزيع المعتمد عند 8 قضبان: 4 في الزوايا و4 في منتصف الأضلاع.':'Répartition pour 8 barres : 4 aux angles et 4 au milieu des côtés.';row.appendChild(note);}else{qtyLabel.textContent=lang==='ar'?(kind==='tieLarge'?'عدد الكادرات الكبيرة (آلي)':'عدد الكادرات الصغيرة المربعة (آلي)'):(kind==='tieLarge'?'Grands cadres (auto)':'Petits cadres carrés (auto)');base.hidden=true;final.querySelector('label').textContent=lang==='ar'?(kind==='tieLarge'?'طول قص الكادر الكبير':'طول قص الكادر الصغير المربع'):(kind==='tieLarge'?'Longueur de coupe grand cadre':'Longueur de coupe petit cadre');const caption=document.createElement('small');caption.className='column-rebar-note';const kindRows=[...editor.querySelectorAll('.rebar-row')].filter(x=>x.querySelector('.bar-kind').value===kind),zoneIndex=kindRows.indexOf(row);const zoneNames=lang==='ar'?['أسفل العمود — 80 سم','وسط العمود','أعلى العمود — 80 سم']:['Bas du poteau — 80 cm','Milieu du poteau','Haut du poteau — 80 cm'];caption.textContent=zoneNames[zoneIndex]||'';row.appendChild(caption);if(kind==='tieSmall'){const sideField=row.querySelectorAll('.tie-dim-field')[0];sideField.hidden=zoneIndex!==0;sideField.querySelector('input').readOnly=zoneIndex!==0;if(zoneIndex===0)sideField.querySelector('label').textContent=lang==='ar'?'ضلع الكادر الصغير المربع (م) — يطبق على المناطق الثلاث':'Côté du petit cadre carré (m) — appliqué aux trois zones';}}}}else if(tool==='beam'){addRebarRow('bottom');addRebarRow('top');addRebarRow('tie');addRebarRow('epingle');const editor=$('#fields').querySelector('.rebar-editor');editor.classList.add('column-simple');editor.querySelectorAll(':scope > p').forEach(p=>p.hidden=true);$('#addBarRow').hidden=true;const labels={length:lang==='ar'?'طول العارضة الخرساني (م)':'Longueur de la poutre en béton (m)',width:lang==='ar'?'عرض مقطع العارضة الخرساني (م)':'Largeur de la section en béton (m)',height:lang==='ar'?'ارتفاع مقطع العارضة الخرساني (م)':'Hauteur de la section en béton (m)'};for(const key of Object.keys(labels)){const label=$('#f-'+key)?.closest('.field')?.querySelector('label');if(label)label.textContent=labels[key];}for(const row of editor.querySelectorAll('.rebar-row')){const kind=row.querySelector('.bar-kind').value;row.classList.add('column-simple-row');const kindField=row.querySelector('.bar-kind').closest('.field');kindField.hidden=true;row.querySelector('.bar-zone').closest('.field').hidden=true;row.querySelectorAll('.bar-extra-field,.tie-region-field,.tie-dim-field,.spacing-field,.remove-bar').forEach(el=>el.hidden=true);row.querySelector('.bar-dia').closest('.field').hidden=kind==='tie'||kind==='epingle';if(kind==='tie'||kind==='epingle')row.querySelector('.bar-base-field').hidden=true;else row.querySelector('.bar-final-length').closest('.field').hidden=true;row.insertAdjacentHTML('afterbegin','<div class="beam-row-title">'+(kind==='bottom'?(lang==='ar'?'القضبان السفلية':'Barres inférieures'):kind==='top'?(lang==='ar'?'القضبان العلوية':'Barres supérieures'):kind==='tie'?(lang==='ar'?'الكادرات الرئيسية':'Cadres principaux'):(lang==='ar'?'البانغلات الرابطة':'Épingles de liaison'))+'</div>');}}else addRebarRow();$('#addBarRow').onclick=()=>addRebarRow();if(tool==='column'){for(const kind of ['tieLarge','tieSmall']){const group=[...$('#barRows').querySelectorAll('.rebar-row')].filter(row=>row.querySelector('.bar-kind').value===kind);const first=group[0];if(first){const hook=first.querySelector('.bar-hook-ext'),field=hook.closest('.field');field.hidden=false;field.querySelector('label').textContent=lang==='ar'?'مجموع امتداد خطافي الكادر من المخطط (سم) — أدخل القيمة':'Longueur totale des crochets du cadre selon le plan (cm) — saisir la valeur';}}syncColumnTieZones();syncColumnLargeTieDimensions();syncColumnSmallTieDimensions();syncColumnTieHooks();}else if(tool==='beam'){syncBeamReinforcementDimensions();}}simplifyCalculatorInputs();$('#fields').insertAdjacentHTML('beforeend',pricePanelMarkup(tool));$('#openPriceBook')?.addEventListener('click',showPricesPage);$('#result').textContent='—';$('#resultHint').textContent='';$('#calcNote').textContent=t(({excavation:'noteExc',foundations:'noteFoundations',concrete:'noteConcrete',slab:'noteSlab',stair:'noteStair',beam:'noteBeam',column:'noteBeam',drainage:'noteDrain',wall:'noteWall',steel:'noteSteel',finish:'noteFinish',networks:'noteNetworks',cost:'noteCost'})[tool]);last=null;if(tool==='foundations'){const dia=$('#f-barDiameterX'),space=$('#f-barSpacingX'),diaY=$('#f-barDiameterY'),spaceY=$('#f-barSpacingY'),type=$('#f-foundationType'),length=$('#f-length'),lap=$('#f-lapLengthCm');const sync=()=>calculate();dia.addEventListener('change',sync);space.addEventListener('input',sync);dia.addEventListener('input',sync);diaY.addEventListener('change',sync);spaceY.addEventListener('input',sync);const lapSync=()=>{const before=lap.value;syncFoundationStripLapDefault();if(lap.value!==before)calculate()};type.addEventListener('input',()=>{const axisField=$('#f-foundationAxis')?.closest('.field');if(axisField)axisField.hidden=type.value!=='strip';lapSync()});type.addEventListener('change',()=>{const axisField=$('#f-foundationAxis')?.closest('.field');if(axisField)axisField.hidden=type.value!=='strip';lapSync()});const axisField=$('#f-foundationAxis')?.closest('.field');if(axisField)axisField.hidden=type.value!=='strip';length.addEventListener('input',lapSync);lap.addEventListener('input',()=>delete lap.dataset.autoDefault);lapSync();sync();}$('#fields').querySelectorAll('input,select').forEach(i=>i.addEventListener('input',()=>{if(i.id.startsWith('price-')){if(i.value.trim()==='')delete priceBook[i.id];else priceBook[i.id]=i.value;savePriceBook()}calculate()}));const stage=$('#f-elementStage');if(tool==='slab'&&stage){const toggle=()=>{const ribbed=stage.value==='ribbedSlabStage';$('#fields').querySelectorAll('[data-ribbed-field]').forEach(el=>el.hidden=!ribbed);if(ribbed){const advanced=$('#fields .advanced-inputs');if(advanced)advanced.open=true;}$('#calcNote').textContent=t(ribbed?'noteRibbedSlab':'noteSlab');calculate()};stage.addEventListener('change',toggle);toggle();}}
function syncFoundationStripLapDefault(){
 if(tool!=='foundations')return;
 const type=$('#f-foundationType'),length=$('#f-length'),lap=$('#f-lapLengthCm');
 if(!type||!length||!lap)return;
 const installed=Number(length.value||0)-0.05+0.40;
 if(type.value==='strip'&&installed>12+1e-9&&(lap.value===''||Number(lap.value)===0||lap.dataset.autoDefault==='1')){
  lap.value='300';lap.dataset.autoDefault='1';
 }else if(lap.dataset.autoDefault==='1'&&(type.value!=='strip'||installed<=12+1e-9)){
  lap.value='0';delete lap.dataset.autoDefault;
 }
}
function addRebarRow(initialKind){
 const root=$('#barRows');if(!root)return;
 const row=document.createElement('div');row.className='rebar-row';
 const opts=tool==='voile'?[['vertical',lang==='ar'?'حديد رأسي':'Armatures verticales'],['horizontal',lang==='ar'?'حديد أفقي':'Armatures horizontales'],['extra',lang==='ar'?'حديد إضافي':'Armatures complémentaires'],['tie',lang==='ar'?'كادرات':'Cadres']]:tool==='foundations'?[['gridX',lang==='ar'?'شبكة اتجاه X':'Nappe sens X'],['gridY',lang==='ar'?'شبكة اتجاه Y':'Nappe sens Y'],['top',lang==='ar'?'حديد علوي إضافي':'Armatures supérieures']]:tool==='column'?[['main',t('mainBar')],['tieLarge',lang==='ar'?'كادر كبير (Cadre grand)':'Cadre extérieur'],['tieSmall',lang==='ar'?'كادر صغير (Cadre petit)':'Cadre intérieur'],['extra',lang==='ar'?'قضبان إضافية':'Barres supplémentaires']]:[['bottom',lang==='ar'?'حديد سفلي':'Armatures inférieures'],['top',lang==='ar'?'حديد علوي':'Armatures supérieures'],['extra',lang==='ar'?'حديد إضافي':'Armatures complémentaires'],['tie',lang==='ar'?'كادر (Cadre)':'Cadre'],['epingle',lang==='ar'?'إيپينگل (Épingle)':'Épingle']];
 row.innerHTML='<div class="field"><label>'+t('barType')+'</label><select class="bar-kind">'+opts.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select></div>'+
 '<div class="field"><label>'+t('barDiameter')+'</label><select class="bar-dia">'+[6,8,10,12,14,16,18,20,22,25,28,32].map(n=>'<option value="'+n+'" '+(n===(['tieLarge','tieSmall','tie','epingle'].includes(initialKind)?8:12)?'selected':'')+'>'+n+' mm</option>').join('')+'</select></div>'+
 '<div class="field"><label>'+(lang==='ar'?'المنطقة / الوصف':'Zone / repère')+'</label><input class="bar-zone" type="text" maxlength="60" placeholder="'+(lang==='ar'?'مثال: وسط العارضة أو عند المساند':'Ex. travée / appui')+'"></div>'+
 '<div class="field qty-field"><label>'+t('barQty')+'</label><input class="bar-qty" type="number" min="1" max="10000" step="1" value="'+(tool==='foundations'?5:tool==='column'?8:2)+'"></div>'+
 '<div class="field tie-region-field" hidden><label>'+t('tieRegionLength')+'</label><input class="bar-region-length" type="number" min="0.01" step="0.01" placeholder="مثال 1.20"></div>'+
 '<div class="field tie-region-field" hidden><label><input class="bar-shared-boundary" type="checkbox"> '+(lang==='ar'?'الكادر عند حد المنطقة محسوب في المنطقة السابقة (اطرح واحد)':'Le cadre à la limite est déjà compté dans la zone précédente (en retirer un)')+'</label></div>'+
 '<div class="field bar-base-field"><label>'+t('barBaseLength')+'</label><input class="bar-len" type="number" min="0.01" step="0.01" placeholder="0"></div>'+ 
 '<div class="field bar-extra-field"><label>'+t('barLapLength')+'</label><input class="bar-lap" type="number" min="0" step="0.01" value="0"></div>'+
 '<div class="field bar-extra-field"><label>'+t('barAnchorLength')+'</label><input class="bar-anchor" type="number" min="0" step="0.01" value="0"></div>'+
 '<div class="field bar-extra-field"><label>'+t('barHookLength')+'</label><input class="bar-hooks" type="number" min="0" step="0.01" value="0"></div>'+
 '<div class="field"><label>'+t('barFinalLength')+' (m)</label><output class="bar-final-length">—</output></div>'+
 '<div class="field tie-dim-field" hidden><label>'+(lang==='ar'?'عرض المقطع (م)':'Largeur de section (m)')+'</label><input class="bar-w" type="number" min="0" step="0.01" placeholder="0.30"></div>'+
 '<div class="field tie-dim-field" hidden><label>'+(lang==='ar'?'ارتفاع المقطع (م)':'Hauteur de section (m)')+'</label><input class="bar-h" type="number" min="0" step="0.01" placeholder="0.50"></div>'+
 '<div class="field tie-dim-field" hidden><label>'+t('tieCover')+'</label><input class="bar-cover" type="number" min="0" step="0.1" value="'+(tool==='column'?'5':'3')+'"></div>'+
 '<div class="field tie-dim-field" hidden><label>'+t('tieHooks')+'</label><input class="bar-hook-ext" type="number" min="0" step="0.1" value="'+(tool==='column'&&['tieLarge','tieSmall'].includes(initialKind)?'15':tool==='column'?'':'0')+'"></div>'+
 '<div class="field spacing-field"><label>'+t('tieSpacing')+'</label><input class="bar-space" type="number" min="0" step="0.1" placeholder="مثال 10 أو 15"></div>'+
 '<button type="button" class="delete remove-bar">'+t('removeBar')+'</button>';
 const kind=row.querySelector('.bar-kind'),qty=row.querySelector('.bar-qty'),region=row.querySelector('.tie-region-field'),spacing=row.querySelector('.spacing-field');
 if(initialKind)kind.value=initialKind;
 const isTieKind=k=>['tie','tieLarge','tieSmall','epingle'].includes(k);
 let wasTie=isTieKind(kind.value);const syncTie=()=>{const tie=isTieKind(kind.value);region.hidden=!tie;spacing.hidden=!tie;row.querySelectorAll('.tie-dim-field').forEach(el=>{el.hidden=!tie;const input=el.querySelector('input');if(input)input.readOnly=false;});row.querySelectorAll('.bar-dim-field').forEach(el=>el.hidden=tie);row.querySelector('.bar-cover').closest('.field').hidden=!tie;if(tool==='column'&&kind.value==='tieLarge'){const dims=row.querySelectorAll('.tie-dim-field');dims[0].querySelector('label').textContent=lang==='ar'?'عرض العمود الخرساني (م)':'Largeur du poteau en béton (m)';dims[1].querySelector('label').textContent=lang==='ar'?'طول العمود الخرساني (م)':'Longueur du poteau en béton (m)';row.querySelector('.bar-cover').closest('.field').querySelector('label').textContent=lang==='ar'?'الخصم الإجمالي من كل بُعد (سم)':'Déduction totale par dimension (cm)';row.querySelector('.bar-cover').value=row.querySelector('.bar-cover').value||'5';}if(tool==='column'&&kind.value==='tieSmall'){const dims=row.querySelectorAll('.tie-dim-field');const sideLabel=lang==='ar'?'ضلع الكادر الصغير المربع — أدخل المقاس (م)':'Côté du petit cadre carré — saisir la dimension (m)';dims[0].querySelector('label').textContent=sideLabel;dims[0].hidden=false;dims[0].querySelector('input').readOnly=false;dims[1].hidden=true;dims[1].querySelector('input').readOnly=true;row.querySelector('.bar-cover').closest('.field').hidden=true;}qty.readOnly=tie;qty.title=tie?t('tieAuto'):'';row.querySelector('.qty-field label').textContent=tie?t('tieAuto'):t('barQty');spacing.querySelector('label').textContent=tie?t('tieSpacing'):(lang==='ar'?'المسافة بين القضبان (سم)':'Espacement entre barres (cm)');row.querySelectorAll('.bar-extra-field').forEach(el=>el.hidden=tie);row.querySelector('.bar-base-field label').textContent=tie?t('barEachLength'):tool==='column'&&kind.value==='main'?(lang==='ar'?'طول القضيب الطولي المحسوب (ارتفاع الخرسانة + 120 سم)':'Longueur de barre verticale calculée (hauteur béton + 120 cm)'):t('barBaseLength');if(tool==='column'&&kind.value==='main'){row.querySelector('.bar-len').readOnly=true;row.querySelector('.bar-len').dataset.columnHeightAuto='1';}else if(tool==='column'&&!tie){row.querySelector('.bar-len').readOnly=false;delete row.querySelector('.bar-len').dataset.columnHeightAuto;}if(tie){qty.value='';row.querySelector('.bar-lap').value='0';row.querySelector('.bar-anchor').value='0';row.querySelector('.bar-hooks').value='0';}};
 kind.addEventListener('change',()=>{const isTie=isTieKind(kind.value);if(isTie!==wasTie){qty.value=isTie?'':String(tool==='foundations'?5:tool==='column'?8:2);wasTie=isTie;}syncTie();calculate()});syncTie();
 root.appendChild(row);
 row.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',calculate));
 row.querySelector('.remove-bar').onclick=()=>{if(root.children.length>1)row.remove();calculate()};
}
function breakdownText(kind,v,out){
 const ar=lang==='ar',m=ar?'التفصيل: ':'Détail : ';
 const n=x=>fmt(x);
 const mul=(...xs)=>xs.map(n).join(' × ');
 let formula='';
 switch(kind){
 case 'excavation': formula=(ar?'الحفر = ':'Excavation = ')+mul(v.length,v.width,v.depth,v.count)+' = '+n(out.main)+' m³; '+(ar?'الردم = الحفر − الحجم المشغول = ':'Remblai = fouille − volume occupé = ')+n(out.main)+' − '+n(v.occupiedVolume)+' = '+n(out.extra)+' m³';break;
 case 'foundations': {const base=v.length*v.width*v.height*v.count,columns=v.foundationColumnTakeoff?.concreteTotalM3||0;formula=(ar?'خرسانة القواعد = L × B × H × N = ':'Béton des semelles = L × l × h × N = ')+mul(v.length,v.width,v.height,v.count)+'؛ '+(ar?'خرسانة أعمدة الأساسات = ':'Béton des poteaux = ')+n(columns)+' m³؛ '+(ar?'المجموع مع الهدر = ':'Total avec pertes = ')+(base+columns)+' × (1 + '+n(v.concreteWaste)+'%) = '+n(out.extra2)+' m³; '+(ar?'وزن الحديد شاملاً الشبكة والأشاير والكادرات = ':'Masse d’acier, treillis, attentes et cadres inclus = ')+n(out.main)+' kg';break;}
 case 'concrete': formula=(ar?'حجم الخرسانة = L × B × H × N × (1 + الهدر٪) = ':'Volume béton = L × l × h × N × (1 + perte%) = ')+mul(v.length,v.width,v.height,v.count)+' × (1 + '+n(v.concreteWaste)+'%) = '+n(out.main)+' m³';break;
 case 'slab': if(v.elementStage==='ribbedSlabStage'){formula=(ar?'طبقة الضغط + الأعصاب = ':'Table de compression + nervures = ')+n(out.main)+' m³; '+(out.layout||'');}else formula=(ar?'حجم البلاطة = L × B × e × N = ':'Dalle = L × l × e × N = ')+mul(v.length,v.width,v.height,v.count)+' = '+n(out.main)+' m³';break;
 case 'stair': formula=(ar?'البلاطة المائلة = العرض × طول الميل × السماكة؛ حجم الدرجات الإضافي = العرض × (عرض النائمة × عدد الدرجات) × الارتفاع الكلي ÷ 2؛ البسطة = العرض × طولها × السماكة. المجموع = ':'Marches = largeur × (giron × nombre de marches) × hauteur totale ÷ 2; paillasse + marches + palier = ')+n(out.main)+' m³';break;
 case 'beam': case 'column': formula=(ar?'الخرسانة = أبعاد المقطع × الطول/الارتفاع × العدد = ':'Béton = section × longueur/hauteur × quantité = ')+n(out.extra2)+' m³; '+(ar?'وزن الحديد = Σ [العدد × طول القص × π × القطر² ÷ 4 × 0.00785] = ':'Masse acier = Σ [qte × longueur × π × Ø² ÷ 4 × 0.00785] = ')+n(out.main)+' kg; '+(ar?'إجمالي الأطوال = ':'Longueur totale = ')+n(out.extra)+' m';break;
 case 'voile': formula=(ar?'حجم الفوال = (الطول × الارتفاع − الفتحات) × السماكة × العدد مع احتياط الخرسانة؛ الحديد حسب أسطر التسليح الرأسي والأفقي والكادرات المدخلة. ':'Voile = (longueur × hauteur − ouvertures) × épaisseur × quantité avec réserve béton; acier selon les lignes de ferraillage saisies. ')+n(out.extra2)+' m³; '+n(out.main)+' kg';break;
 case 'drainage': formula=(ar?'طول الأنبوب مع الاحتياط = L × (1 + الاحتياط٪)؛ فرق المنسوب = L × الميل٪ = ':'Canalisation = L × (1 + réserve%); dénivelé = L × pente% = ')+n(out.main)+' m; '+n(out.extra)+' m';break;
 case 'wall': formula=(ar?'المساحة الصافية = الطول × الارتفاع − الفتحات = ':'Surface nette = longueur × hauteur − ouvertures = ')+n(out.main)+' m²; '+(ar?'الآجر = تقريب للأعلى [المساحة الصافية ÷ ((طول الآجرة + الفاصل) × (ارتفاعها + الفاصل)) × (1 + الهدر٪)] = ':'Briques = plafond [surface / module avec joint × (1 + perte%)] = ')+n(out.extra)+'; '+(ar?'المونة النظرية = ':'Mortier théorique = ')+n(out.extra2||0)+' m³';break;
 case 'steel': formula=(ar?'القضبان التجارية = نتيجة تجميع أطوال القص بخوارزمية تقليل البقايا؛ الطول المطلوب = ':'Barres commerciales = optimisation heuristique des coupes; longueur requise = ')+n(out.extra)+' m; '+(ar?'عدد القضبان = ':'nombre de barres = ')+n(out.main)+'; '+(ar?'البقايا = ':'chutes = ')+n(out.extra2)+' m';break;
 case 'finish': formula=(ar?'البلاط = المساحة × (1 + الهدر٪) ÷ مساحة البلاطة، والطلاء = المساحة × الطبقات ÷ تغطية اللتر، والتلبيس = المساحة × السماكة = ':'Carrelage = surface avec perte / format; peinture = surface × couches / rendement; enduit = surface × épaisseur = ')+n(out.main)+' '+(ar?'بلاطة':'carreaux')+'; '+n(out.extra)+' L; '+n(out.extra2)+' m³';break;
 case 'networks': formula=(ar?'الأنابيب = ':'Tuyaux = ')+n(out.main)+' m; '+(ar?'الأسلاك = ':'câbles = ')+n(out.extra)+' m (مع الاحتياط)';break;
 case 'cost': formula=(ar?'المجموع = المواد + (عدد العمال × الأجرة اليومية × الأيام) + النقل + المصاريف = ':'Total = matériaux + (ouvriers × salaire/jour × jours) + transport + autres = ')+n(out.main)+' دج; '+(ar?'أجرة العمال = ':'Main-d’œuvre = ')+n(out.extra)+' دج';break;
 }
 return m+formula;
}
function syncBeamReinforcementDimensions(){
 if(tool!=='beam')return;
 const length=Number($('#f-length')?.value||0),width=Number($('#f-width')?.value||0),height=Number($('#f-height')?.value||0);
 for(const row of document.querySelectorAll('.rebar-row')){
  const kind=row.querySelector('.bar-kind')?.value,qtyLabel=row.querySelector('.qty-field label'),baseLabel=row.querySelector('.bar-base-field label'),base=row.querySelector('.bar-len'),final=row.querySelector('.bar-final-length')?.closest('.field');
  if(kind==='bottom'||kind==='top'){
   const calculated=length>0?length-0.05+0.54:0;
   if(base){base.value=calculated>0?String(calculated):'';base.readOnly=true;}
   if(baseLabel)baseLabel.textContent=lang==='ar'?'طول القضيب المحسوب (طول العارضة − 5 سم + 27 سم لكل جهة)':'Longueur calculée (longueur poutre − 5 cm + 27 cm à chaque extrémité)';
   if(qtyLabel)qtyLabel.textContent=kind==='bottom'?(lang==='ar'?'عدد القضبان السفلية':'Barres inférieures'):(lang==='ar'?'عدد القضبان العلوية':'Barres supérieures');
   if(final)final.hidden=true;
  }else if(kind==='tie'||kind==='epingle'){
   const dia=row.querySelector('.bar-dia'),w=row.querySelector('.bar-w'),h=row.querySelector('.bar-h'),cover=row.querySelector('.bar-cover'),hooks=row.querySelector('.bar-hook-ext'),space=row.querySelector('.bar-space'),region=row.querySelector('.bar-region-length'),qty=row.querySelector('.bar-qty');
   if(dia)dia.value='8';
   if(w){w.value=width>0?String(width):'';w.readOnly=true;}
   if(h){h.value=height>0?String(height):'';h.readOnly=true;}
   if(cover){cover.value='2.1';cover.readOnly=true;}
   if(hooks){hooks.readOnly=false;const hookField=hooks.closest('.field');hookField.hidden=kind!=='tie';hookField.querySelector('label').textContent=lang==='ar'?'مجموع امتداد خطافي الكادر حسب المخطط (سم)':'Longueur totale des crochets du cadre selon le plan (cm)';}
   if(space){space.value='13';space.readOnly=true;}
   if(region){region.value=length>0?String(length):'';region.readOnly=true;}
   if(qty){qty.readOnly=true;qty.value='';}
   if(qtyLabel)qtyLabel.textContent=kind==='tie'?(lang==='ar'?'عدد الكادرات كل 13 سم (آلي)':'Cadres tous les 13 cm (auto)'):(lang==='ar'?'عدد البانغلات الرابطة بين القضيبين الأوسطين (نفس عدد الكادرات)':'Épingles reliant les deux barres médianes (même nombre que les cadres)');if(kind==='tie'||kind==='epingle'){let note=row.querySelector('.beam-rebar-note');if(!note){note=document.createElement('small');note.className='beam-rebar-note';row.appendChild(note);}note.textContent=kind==='epingle'?(lang==='ar'?'يربط القضيب الأوسط العلوي بالقضيب الأوسط السفلي. طول القص = (ارتفاع الخرسانة − 5 سم) × 2 + 15 سم.':'Relie la barre médiane supérieure à la barre médiane inférieure. Coupe = (hauteur béton − 5 cm) × 2 + 15 cm.'):(lang==='ar'?'كادر Ø8؛ أبعاد القفص الصافية = أبعاد الخرسانة ناقص 5 سم إجمالاً (30×30 يصبح 25×25). التباعد الأقصى 13 سم. أدخل مجموع الخطافات حسب المخطط.':'Cadre Ø8; dimensions nettes = dimensions béton − 5 cm au total (30×30 devient 25×25). Espacement maximal 13 cm. Saisir les crochets selon le plan.');}
   if(baseLabel)baseLabel.textContent=kind==='tie'?(lang==='ar'?'طول الكادر الواحد (م)':'Longueur du cadre (m)'):(lang==='ar'?'طول البانغل الواحد (م)':'Longueur de l’épingle (m)');
   if(base){base.readOnly=true;base.value='';}
   if(final)final.hidden=false;
  }
 }
}
function syncColumnTieZones(){if(tool!=='column')return;const height=Number($('#f-height')?.value||0),rows=[...document.querySelectorAll('.rebar-row')];let zones=[];if(height>1.75){try{zones=CalcEngine.columnTieZones(height)}catch{zones=[]}}for(const kind of ['tieLarge','tieSmall']){const group=rows.filter(row=>row.querySelector('.bar-kind')?.value===kind).slice(0,3);group.forEach((row,index)=>{const zone=zones[index],length=row.querySelector('.bar-region-length'),space=row.querySelector('.bar-space'),shared=row.querySelector('.bar-shared-boundary'),label=row.querySelector('.bar-zone');if(length){length.value=zone?String(zone.lengthM):'';length.readOnly=true;}if(space){space.value=zone?String(zone.spacingCm):'';space.readOnly=true;}if(shared){shared.checked=!!zone?.sharedBoundaryAlreadyCounted;shared.disabled=true;}if(zone)row.dataset.columnZoneKey=zone.key;else delete row.dataset.columnZoneKey;if(label){label.value=zone?(lang==='ar'?({bottom:'أسفل العمود — 80 سم',middle:'وسط العمود',top:'أعلى العمود — 80 سم'}[zone.key]):({bottom:'Bas — 80 cm',middle:'Milieu',top:'Haut — 80 cm'}[zone.key])):'';label.readOnly=true;}});}}
function syncColumnTieHooks(){
 if(tool!=='column')return;
 const rows=[...document.querySelectorAll('.rebar-row')];
 for(const kind of ['tieLarge','tieSmall']){
  const group=rows.filter(row=>row.querySelector('.bar-kind')?.value===kind).slice(0,3);
  const first=group[0]?.querySelector('.bar-hook-ext');
  const value=Number(first?.value||0);
  group.forEach((row,index)=>{const input=row.querySelector('.bar-hook-ext');if(!input)return;if(index===0){input.readOnly=false;}else{input.value=value>0?String(value):'';input.readOnly=true;}});
 }
}
function syncColumnLargeTieDimensions(){if(tool!=='column')return;const width=Number($('#f-width')?.value||0),length=Number($('#f-length')?.value||0);for(const row of document.querySelectorAll('.rebar-row')){if(row.querySelector('.bar-kind')?.value!=='tieLarge')continue;const w=row.querySelector('.bar-w'),h=row.querySelector('.bar-h');if(w){w.value=width>0?String(width):'';w.readOnly=true;}if(h){h.value=length>0?String(length):'';h.readOnly=true;}const cover=row.querySelector('.bar-cover');if(cover){cover.value='5';cover.readOnly=true;}}}
function syncColumnSmallTieDimensions(){if(tool!=='column')return;const group=[...document.querySelectorAll('.rebar-row')].filter(row=>row.querySelector('.bar-kind')?.value==='tieSmall');const side=Number(group[0]?.querySelector('.bar-w')?.value||0);group.forEach((row,index)=>{const width=row.querySelector('.bar-w'),height=row.querySelector('.bar-h');if(index>0&&width){width.value=side>0?String(side):'';width.readOnly=true;}if(height)height.value=side>0?String(side):'';});}
function syncColumnMainBarLength(){if(tool!=='column')return;const height=Number($('#f-height')?.value||0);const main=[...document.querySelectorAll('.rebar-row')].find(row=>row.querySelector('.bar-kind')?.value==='main');if(!main)return;const input=main.querySelector('.bar-len');if(!input)return;input.readOnly=true;input.dataset.columnHeightAuto='1';input.value=height>0?String(height+1.2):'';const label=main.querySelector('.bar-base-field label');if(label)label.textContent=lang==='ar'?'طول القضيب الطولي المحسوب (ارتفاع الخرسانة + 120 سم)':'Longueur de barre verticale calculée (hauteur béton + 120 cm)';}
function syncColumnDiameter(){if(tool!=='column')return;const rows=[...document.querySelectorAll('.rebar-row')];for(const row of rows){const kind=row.querySelector('.bar-kind')?.value;if(kind==='main')continue;const select=row.querySelector('.bar-dia');if(select&&(kind==='tieLarge'||kind==='tieSmall'))select.value='8';const qty=row.querySelector('.bar-qty');if(qty&&['tieLarge','tieSmall'].includes(kind))qty.readOnly=true;}}
function calculate(){syncBeamReinforcementDimensions();syncColumnDiameter();syncColumnTieZones();syncColumnTieHooks();syncColumnLargeTieDimensions();syncColumnSmallTieDimensions();syncColumnMainBarLength();const vals=tool==='foundations'?{coverDeductionCm:5,bendLengthCm:20,lapLengthCm:0,concreteWaste:0}:{};for(const k of fieldDefaults[tool]){const el=$('#f-'+k);if(k==='foundationType'||k==='foundationAxis'||k==='elementStage'){if(!el){last=null;return}vals[k]=el.value;continue}if(tool==='finish'&&k!=='area'&&el&&el.value===''){vals[k]=0;continue}if(!el||(el.value===''&&!(tool==='wall'&&['wallDepth','brickD'].includes(k)))||(k!=='piece'&&(!Number.isFinite(Number(el.value||0))||Number(el.value||0)<0))){$('#result').textContent='—';$('#resultHint').textContent='';last=null;return}vals[k]=k==='piece'?el.value.trim():Number(el.value||0)}if(tool==='foundations'){const read=id=>Number($('#f-'+id)?.value||0);vals.foundationColumnLength=read('foundationColumnLength');vals.foundationColumnWidth=read('foundationColumnWidth');vals.foundationColumnHeight=read('foundationColumnHeight');vals.foundationStarterLength=read('foundationStarterLength');vals.foundationStarterBars=read('foundationStarterBars');vals.foundationStarterBend=read('foundationStarterBend');vals.foundationStarterDiameter=read('foundationStarterDiameter');vals.foundationTieDiameter=read('foundationTieDiameter');vals.foundationTieSpacing=read('foundationTieSpacing');vals.foundationTieCover=read('foundationTieCover');vals.foundationTieHooks=read('foundationTieHooks');vals.foundationColumnEnabled=[vals.foundationColumnHeight,vals.foundationStarterLength,vals.foundationStarterBars,vals.foundationTieSpacing].some(x=>x>0)}// Engineering input validation: reject incomplete geometry instead of silently returning zero.
const invalid=()=>{ $('#result').textContent='—';$('#resultHint').textContent=t('enter');last=null;return true;};
if(['excavation','foundations','concrete','slab'].includes(tool)&&(!Number.isInteger(vals.count)||vals.count<1)) { invalid(); return; }
if(tool==='excavation'&&(vals.length<=0||vals.width<=0||vals.depth<=0)) { invalid(); return; }
if(tool==='excavation'&&vals.occupiedVolume>vals.length*vals.width*vals.depth*vals.count) { invalid(); return; }
if(['foundations','concrete','slab'].includes(tool)&&(vals.length<=0||vals.width<=0||vals.height<=0)) { invalid(); return; }
if(tool==='foundations'){const runIsY=vals.foundationAxis==='y',runM=runIsY?vals.width:vals.length,crossM=runIsY?vals.length:vals.width,installedRun=runM-vals.coverDeductionCm/100+2*vals.bendLengthCm/100,installedCross=crossM-vals.coverDeductionCm/100+2*vals.bendLengthCm/100,tooLongRun=installedRun>12+1e-9;if(!Number.isInteger(vals.count)||vals.count>10000||!['isolated','combined','strip','isolatedGroup'].includes(vals.foundationType)||!['x','y'].includes(vals.foundationAxis)||![6,8,10,12,14,16,18,20,22,25,28,32].includes(vals.barDiameterX)||![6,8,10,12,14,16,18,20,22,25,28,32].includes(vals.barDiameterY)||vals.barSpacingX<=0||vals.barSpacingY<=0||vals.coverDeductionCm<0||vals.coverDeductionCm>=Math.min(vals.length,vals.width)*100||vals.bendLengthCm<0||vals.lapLengthCm<0||vals.lapLengthCm>=1200||(tooLongRun&&(vals.foundationType!=='strip'||vals.lapLengthCm<=0))||installedCross>12+1e-9){invalid();return;}}if(tool==='foundations'&&vals.foundationColumnEnabled){try{vals.foundationColumnTakeoff=CalcEngine.foundationColumnTakeoff({lengthM:vals.foundationColumnLength,widthM:vals.foundationColumnWidth,concreteHeightM:vals.foundationColumnHeight,verticalBarLengthM:vals.foundationStarterLength,verticalBarsPerColumn:vals.foundationStarterBars,foundationCount:vals.count,barDiameterMm:vals.foundationStarterDiameter,starterBendCm:vals.foundationStarterBend,tieDiameterMm:vals.foundationTieDiameter,tieSpacingCm:vals.foundationTieSpacing,tieCoverCm:vals.foundationTieCover,tieHookExtensionsCm:vals.foundationTieHooks})}catch(error){invalid();return}}else if(tool==='foundations')vals.foundationColumnTakeoff=null;
if(tool==='beam'&&(vals.length<=0||vals.width<=0||vals.height<=0||!Number.isInteger(vals.count)||vals.count<1)) { invalid(); return; }
if(tool==='column'&&(vals.length<=0||vals.width<=0||vals.height<=0||!Number.isInteger(vals.count)||vals.count<1)) { invalid(); return; }
if(tool==='voile'&&(vals.length<=0||vals.height<=0||vals.width<=0||vals.voileOpenings<0||vals.voileOpenings>=vals.length*vals.height||!Number.isInteger(vals.count)||vals.count<1||vals.concreteWaste>100)) { invalid(); return; }
if(tool==='slab'&&vals.elementStage==='ribbedSlabStage'&&(!Number.isInteger(vals.ribCount)||vals.ribCount<1||vals.toppingThickness<=0||vals.ribWidth<=0||vals.toppingThickness>=vals.height)) { invalid(); return; }
if(tool==='stair'&&(!Number.isInteger(vals.steps)||vals.steps<1||vals.rise<=0||vals.going<=0||vals.waist<=0||vals.width<=0)) { invalid(); return; }
if(tool==='cost'&&(!Number.isInteger(vals.workers)||vals.workers<0||vals.days<0)) { invalid(); return; }
if(tool==='drainage'&&(vals.pipe<=0||vals.diameter<=0||vals.slope<=0||vals.reserve>100||vals.slope>100)) { invalid(); return; }
if(tool==='networks'&&(vals.extra>100||(vals.pipe<=0&&vals.cable<=0))) { invalid(); return; }
if(tool==='wall'&&(vals.openings>vals.length*vals.height||((vals.wallDepth>0)!==(vals.brickD>0))||vals.brickL<=0||vals.brickH<=0||vals.joint<0||vals.waste>100||(vals.wallDepth>0&&vals.brickD<=0))) { invalid(); return; }
if(tool==='finish'&&((vals.tileL>0)!==(vals.tileW>0)||(vals.coats>0&&vals.coverage<=0)||(vals.coverage>0&&vals.coats<=0)||vals.waste>100)) { invalid(); return; }
if(['foundations','concrete','slab','stair','beam','column','voile'].includes(tool)&&vals.concreteWaste>100) { invalid(); return; }
if(['foundations','concrete','slab','stair','beam','column','voile'].includes(tool)){try{const gross=concreteGrossVolume(tool,vals);if(Number(vals.concreteDeductionM3||0)>gross+1e-9){invalid();return}}catch{invalid();return}}
let out;try{if(['foundations','beam','column','voile'].includes(tool)){const rows=tool==='foundations'?(()=>{const runIsY=vals.foundationAxis==='y',runLength=runIsY?vals.width:vals.length,crossWidth=runIsY?vals.length:vals.width,grid=CalcEngine.foundationGridTakeoff(runLength,crossWidth,vals.count,{diameterX:runIsY?vals.barDiameterY:vals.barDiameterX,diameterY:runIsY?vals.barDiameterX:vals.barDiameterY,spacingXcm:runIsY?vals.barSpacingY:vals.barSpacingX,spacingYcm:runIsY?vals.barSpacingX:vals.barSpacingY,deductionCm:vals.coverDeductionCm,bendLengthCm:vals.bendLengthCm,allowLap:vals.foundationType==='strip',lapLengthCm:vals.lapLengthCm}).bars.flatMap(r=>r.cutLengths.map((length,segmentIndex)=>({...r,direction:r.direction==='gridX'?(runIsY?'gridY':'gridX'):(runIsY?'gridX':'gridY'),kind:r.direction==='gridX'?(runIsY?'gridY':'gridX'):(runIsY?'gridX':'gridY'),length,segmentIndex:segmentIndex+1,segmentCount:r.cutLengths.length})));const c=vals.foundationColumnTakeoff;if(!c)return grid;return grid.concat([{direction:'foundationColumnMain',kind:'main',diameter:c.starterDiameterMm,qty:c.starterBarsPerColumn,length:c.starterLengthM,baseLength:c.starterVerticalLengthM,lapLength:0,anchorageLength:0,hookLength:c.starterBendCm/100,zone:'Foundation column starters'},{direction:'foundationColumnTies',kind:'tie',diameter:c.tieDiameterMm,qty:c.tiesPerColumn,length:c.tieLengthM,baseLength:c.tieLengthM,lapLength:0,anchorageLength:0,hookLength:0,width:vals.foundationColumnWidth,height:vals.foundationColumnLength,coverCm:c.tieCoverCm,hookExtensionsCm:c.tieHookExtensionsCm,autoCutLength:c.tieLengthM,regionLength:vals.foundationColumnHeight,spacing:c.tieSpacingCm,sharedBoundary:false,actualSpacing:c.tieActualSpacingCm,zone:'Foundation column ties'}])})():[...document.querySelectorAll('.rebar-row')].map(row=>{const kind=row.querySelector('.bar-kind').value,isTieKind=['tie','tieLarge','tieSmall','epingle'].includes(kind),regionLength=Number(row.querySelector('.bar-region-length')?.value||0),spacing=Number(row.querySelector('.bar-space').value||0),sharedBoundary=isTieKind&&row.querySelector('.bar-shared-boundary')?.checked===true;const tieCalc=isTieKind&&regionLength>0&&spacing>0?CalcEngine.countTies(regionLength,spacing,sharedBoundary):null;const qty=tieCalc?tieCalc.count:Number(row.querySelector('.bar-qty').value);const qtyInput=row.querySelector('.bar-qty');if(isTieKind)qtyInput.value=qty>0?String(qty):'';const width=Number(row.querySelector('.bar-w').value||0),height=Number(row.querySelector('.bar-h').value||0),coverCm=Number(row.querySelector('.bar-cover')?.value||0),hookExtensionsCm=tool==='beam'&&kind==='epingle'?15:Number(row.querySelector('.bar-hook-ext')?.value||0);let autoCutLength=0;const cutInput=row.querySelector('.bar-len');if(isTieKind&&width>0&&height>0){try{autoCutLength=kind==='epingle'?CalcEngine.epingleCutLength(height):tool==='column'&&kind==='tieLarge'?CalcEngine.rectangularTieCutLength(width-coverCm/100,height-coverCm/100,hookExtensionsCm):tool==='column'&&kind==='tieSmall'?CalcEngine.rectangularTieCutLength(width,height,hookExtensionsCm):CalcEngine.tieCutLength(width,height,coverCm,Number(row.querySelector('.bar-dia').value),hookExtensionsCm);cutInput.value=String(autoCutLength);cutInput.readOnly=true;cutInput.dataset.auto='1';}catch{autoCutLength=-1;cutInput.value='';cutInput.readOnly=true;cutInput.dataset.auto='1';}}else if(isTieKind){if(cutInput.dataset.auto==='1')cutInput.value='';cutInput.readOnly=false;delete cutInput.dataset.auto;}const baseLength=Number(cutInput.value),lapLength=Number(row.querySelector('.bar-lap').value||0),anchorageLength=Number(row.querySelector('.bar-anchor').value||0),hookLength=Number(row.querySelector('.bar-hooks').value||0);const length=baseLength+lapLength+anchorageLength+hookLength;row.querySelector('.bar-final-length').textContent=Number.isFinite(length)&&length>0?fmt(length)+' m':'—';const splicePlan=tool==='beam'&&['bottom','top'].includes(kind)?CalcEngine.splitLongBarForStock(length,12,300):{cutLengthsM:[length],lapCount:0,lapLengthCm:0,physicalLengthM:length};return{kind,diameter:Number(row.querySelector('.bar-dia').value),zone:row.querySelector('.bar-zone')?.value.trim()||'',qty,length,baseLength,lapLength,anchorageLength,hookLength,stockCutLengths:splicePlan.cutLengthsM,spliceLapCount:splicePlan.lapCount,spliceLapLengthCm:splicePlan.lapLengthCm,width:tool==='beam'&&isTieKind?Math.max(0,width-0.05):width,height:tool==='beam'&&isTieKind?Math.max(0,height-0.05):height,coverCm,hookExtensionsCm,autoCutLength,spacing,regionLength,sharedBoundary,actualSpacing:tieCalc?tieCalc.actualSpacingCm:0}});const multiplier=vals.count;const columnLargeRow=tool==='column'?rows.find(r=>r.kind==='tieLarge'):null,columnSmallRow=tool==='column'?rows.find(r=>r.kind==='tieSmall'):null;if(tool==='column'&&columnLargeRow&&columnSmallRow&&(!(columnSmallRow.width>0)||columnSmallRow.width>=columnLargeRow.width-0.05-1e-9||Math.abs(columnSmallRow.width-columnSmallRow.height)>1e-8)){invalid();return}const totalPieces=rows.reduce((n,r)=>n+r.qty*multiplier,0),totalStockCuts=rows.reduce((n,r)=>n+r.qty*multiplier*(Array.isArray(r.stockCutLengths)&&r.stockCutLengths.length?r.stockCutLengths.length:1),0);if(!Number.isSafeInteger(totalStockCuts)||totalStockCuts>10000||!Number.isInteger(multiplier)||multiplier<1||multiplier>10000||!rows.length||rows.some(r=>!(r.diameter>0&&Number.isInteger(r.qty)&&r.qty>0&&r.qty<=10000&&r.baseLength>0&&[r.baseLength,r.lapLength,r.anchorageLength,r.hookLength].every(Number.isFinite)&&[r.baseLength,r.lapLength,r.anchorageLength,r.hookLength].every(x=>x>=0)&&r.length>0&&((Array.isArray(r.stockCutLengths)&&r.stockCutLengths.length>0&&r.stockCutLengths.every(x=>Number.isFinite(x)&&x>0&&x<=12+1e-8))||(!Array.isArray(r.stockCutLengths)&&r.length<=12))&&(!['tie','tieLarge','tieSmall','epingle'].includes(r.kind)||(r.regionLength>0&&r.spacing>0&&r.actualSpacing<=r.spacing+1e-8&&((r.width===0&&r.height===0)||((r.width>0&&r.height>0)&&r.autoCutLength>0&&((tool==='column'&&r.kind==='tieSmall')||r.coverCm>0)&&r.hookExtensionsCm>0))))))||!Number.isSafeInteger(totalPieces)||totalPieces>10000){$('#result').textContent='—';$('#resultHint').textContent=t('invalidBars');last=null;return}let totalLength=0,weight=0;const byDia={};for(const r of rows){const stockCuts=Array.isArray(r.stockCutLengths)&&r.stockCutLengths.length?r.stockCutLengths:[r.length],physicalPerBar=stockCuts.reduce((sum,x)=>sum+x,0),len=r.qty*physicalPerBar*multiplier;totalLength+=len;weight+=CalcEngine.barMassKg(r.diameter,len);const key=String(r.diameter);(byDia[key]||(byDia[key]=[])).push(...Array.from({length:r.qty*multiplier},()=>(Array.isArray(r.stockCutLengths)&&r.stockCutLengths.length?r.stockCutLengths:[r.length])).flat());}const stockByDiameter=Object.entries(byDia).map(([dia,cuts])=>{const plan=CalcEngine.cutPlan(cuts,12);return{diameter:Number(dia),bars:plan.bars,requiredM:plan.requiredM,offcutTotalM:plan.offcutTotalM,offcutsM:plan.offcutsM,barLoadsM:plan.barLoadsM,barCutsM:plan.barCutsM}});const stock=stockByDiameter.map(plan=>{const pieces=offcutPiecesText(plan.offcutsM),cuts=plan.barCutsM.map((bar,i)=>{const used=bar.reduce((n,x)=>n+x,0);return (lang==='ar'?'قضيب '+fmt(i+1,0)+': ':'Barre '+fmt(i+1,0)+': ')+bar.map(x=>fmt(x)+' m').join(' + ')+(lang==='ar'?'؛ المستعمل '+fmt(used)+' م؛ المتبقي '+fmt(Math.max(0,12-used))+' م':' ; utilisé '+fmt(used)+' m ; reste '+fmt(Math.max(0,12-used))+' m')}).join(' | ');return lang==='ar'?'Ø'+plan.diameter+' — عدد قضبان 12م التي يجب قصها: '+fmt(plan.bars,0)+' قضيب؛ القطع المتبقية بعد القص: '+pieces+'؛ تفصيل القص: '+cuts:'Ø'+plan.diameter+' — barres de 12m à couper : '+fmt(plan.bars,0)+'; chutes après coupe : '+pieces+'; détail de coupe : '+cuts}).join('\n');const totalOffcutPieces=stockByDiameter.reduce((sum,plan)=>sum+plan.offcutsM.length,0);const totalNewBars=stockByDiameter.reduce((sum,plan)=>sum+plan.bars,0);const foundationGridSummary=tool==='foundations'?['gridX','gridY'].map(direction=>{
 const group=rows.filter(r=>r.direction===direction);
 if(!group.length)return '';
 const first=group[0],isX=direction==='gridX';
 const name=lang==='ar'?(isX?'قضبان اتجاه X (موازية لطول الأساس)':'قضبان اتجاه Y (موازية لعرض الأساس)'):(isX?'Barres X (parallèles à la longueur)':'Barres Y (parallèles à la largeur)');
 const totalCount=first.qty*multiplier;
 const segments=[...new Map(group.map(r=>[r.segmentIndex,r.length])).entries()].sort((a,b)=>a[0]-b[0]).map(x=>fmt(x[1])+' m');
 const lines=lang==='ar'?[
  name+' — Ø'+first.diameter,
  'عدد القضبان في الأساس الواحد: '+fmt(first.qty,0)+' قضيب',
  'عدد القضبان في كامل الأساسات: '+fmt(totalCount,0)+' قضيب',
  'طول القضيب الواحد بعد الثنيات'+(first.lapCount?' والتراكب':'')+': '+fmt(first.installedLength)+' م',
  (first.cutLengths?.length>1?'تقسيم القضيب الواحد للقص: ':'طول القص للقضيب الواحد: ')+segments.join(' + ')+' م'
 ]:[
  name+' — Ø'+first.diameter,
  'Barres par fondation : '+fmt(first.qty,0),
  'Barres pour toutes les fondations : '+fmt(totalCount,0),
  'Longueur unitaire après pliage'+(first.lapCount?' et recouvrement':'')+' : '+fmt(first.installedLength)+' m',
  'Découpe par barre : '+segments.join(' + ')+' m'
 ];
 return lines.join('\n');
}).filter(Boolean).join('\n'):'';const foundationColumnSummary=tool==='foundations'&&vals.foundationColumnTakeoff?(()=>{const c=vals.foundationColumnTakeoff;return (lang==='ar'?['أعمدة الأساسات — عدد الأعمدة: '+fmt(c.foundationCount,0),'حديد الأشاير: '+fmt(c.starterBarsPerColumn,0)+' لكل عمود × '+fmt(c.foundationCount,0)+' = '+fmt(c.starterBarsTotal,0)+' سيخ Ø'+c.starterDiameterMm,'طول السيخ مع ثنية '+fmt(c.starterBendCm,0)+' سم: '+fmt(c.starterLengthM)+' م','الكادرات: '+fmt(c.tiesPerColumn,0)+' لكل عمود × '+fmt(c.foundationCount,0)+' = '+fmt(c.tiesTotal,0)+' كادر Ø'+c.tieDiameterMm,'المسافة الفعلية بين الكادرات: '+fmt(c.tieActualSpacingCm,1)+' سم','طول قص الكادر الواحد: '+fmt(c.tieLengthM)+' م','خرسانة العمود الواحد: '+fmt(c.concretePerColumnM3)+' م³','خرسانة جميع الأعمدة: '+fmt(c.concreteTotalM3)+' م³']:['Poteaux de fondation — nombre : '+fmt(c.foundationCount,0),'Attentes : '+fmt(c.starterBarsPerColumn,0)+' par poteau × '+fmt(c.foundationCount,0)+' = '+fmt(c.starterBarsTotal,0)+' Ø'+c.starterDiameterMm,'Longueur avec pli de '+fmt(c.starterBendCm,0)+' cm : '+fmt(c.starterLengthM)+' m','Cadres : '+fmt(c.tiesPerColumn,0)+' par poteau × '+fmt(c.foundationCount,0)+' = '+fmt(c.tiesTotal,0)+' Ø'+c.tieDiameterMm,'Espacement réel : '+fmt(c.tieActualSpacingCm,1)+' cm','Longueur de coupe d’un cadre : '+fmt(c.tieLengthM)+' m','Béton par poteau : '+fmt(c.concretePerColumnM3)+' m³','Béton total des poteaux : '+fmt(c.concreteTotalM3)+' m³']).join('\n')})():'';const columnTakeoffSummary=tool==='column'?(()=>{const large=rows.filter(r=>r.kind==='tieLarge'),small=rows.filter(r=>r.kind==='tieSmall'),main=rows.find(r=>r.kind==='main'),perConcrete=vals.length*vals.width*vals.height,totalConcrete=CalcEngine.concreteVolumeTakeoff(perConcrete*multiplier,Number(vals.concreteDeductionM3||0),Number(vals.concreteWaste||0)).totalM3,cm=x=>fmt(x*100,1),groupPlans=items=>{const grouped={};for(const r of items){const key=String(r.diameter);(grouped[key]||(grouped[key]=[])).push(...Array.from({length:r.qty*multiplier},()=>r.length));}return Object.entries(grouped).sort((a,b)=>Number(a[0])-Number(b[0])).map(([diameter,cuts])=>({diameter:Number(diameter),pieces:cuts.length,plan:CalcEngine.cutPlan(cuts,12)}));},lines=[],ar=lang==='ar';const addCadre=(label,items)=>{if(!items.length)return;const qtyPer=items.reduce((n,r)=>n+r.qty,0),qtyTotal=qtyPer*multiplier,dimensions=[...new Set(items.map(r=>((label==='الكادرات الكبيرة'||label==='Grands cadres')?cm(r.width-0.05)+' × '+cm(r.height-0.05):cm(r.width)+' × '+cm(r.height))+' سم'))].join('؛ '),lengths=[...new Set(items.map(r=>cm(r.length)+' سم'))].join('؛ '),plans=groupPlans(items);if(ar){lines.push(label+' — المقاس: '+dimensions,label+' — طول الكادر الواحد: '+lengths,label+' — العدد في العمود الواحد: '+fmt(qtyPer,0),label+' — العدد في جميع الأعمدة: '+fmt(qtyTotal,0));for(const r of items){lines.push(label+' — '+(r.zone||'منطقة غير محددة')+': '+fmt(r.qty,0)+' كادر؛ طول القص '+cm(r.length)+' سم');}for(const p of plans){lines.push(label+' — قطر الحديد: Ø'+p.diameter,label+' — عدد قضبان 12م اللازمة للقص: '+fmt(p.plan.bars,0)+' قضيب',label+' — عدد القطع: '+fmt(p.pieces,0)+'؛ مجموع أطوال القص: '+fmt(p.plan.requiredM)+' م',label+' — البقايا بعد القص: '+offcutPiecesText(p.plan.offcutsM));p.plan.barLoadsM.forEach((used,i)=>lines.push(label+' — القضيب 12م رقم '+fmt(i+1,0)+': المستعمل '+fmt(used)+' م؛ المتبقي '+fmt(Math.max(0,12-used))+' م'));p.plan.barCutsM.forEach((cuts,i)=>lines.push(label+' — قص القضيب 12م رقم '+fmt(i+1,0)+': '+cuts.map(x=>fmt(x)).join(' + ')+' م'));}}else{const fr=label==='الكادرات الكبيرة'?'Grands cadres':'Petits cadres';lines.push(fr+' — dimensions : '+dimensions,fr+' — longueur du cadre : '+lengths,fr+' — par poteau : '+fmt(qtyPer,0),fr+' — total : '+fmt(qtyTotal,0));for(const r of items){lines.push(fr+' — '+(r.zone||'Zone non précisée')+' : '+fmt(r.qty,0)+' cadres ; coupe '+cm(r.length)+' cm');}for(const p of plans){lines.push(fr+' — diamètre : Ø'+p.diameter,fr+' — barres de 12m nécessaires : '+fmt(p.plan.bars,0),fr+' — nombre de pièces : '+fmt(p.pieces,0)+' ; longueur totale : '+fmt(p.plan.requiredM)+' m',fr+' — chutes après coupe : '+offcutPiecesText(p.plan.offcutsM));p.plan.barLoadsM.forEach((used,i)=>lines.push(fr+' — barre 12m n°'+fmt(i+1,0)+' : utilisé '+fmt(used)+' m ; reste '+fmt(Math.max(0,12-used))+' m'));p.plan.barCutsM.forEach((cuts,i)=>lines.push(fr+' — Découpe barre 12m n°'+fmt(i+1,0)+': '+cuts.map(x=>fmt(x)).join(' + ')+' m'));}}};if(ar){lines.push('عدد الأعمدة: '+fmt(multiplier,0));if(main){lines.push('القضبان الطولية — العدد في العمود الواحد: '+fmt(main.qty,0),'القضبان الطولية — العدد في جميع الأعمدة: '+fmt(main.qty*multiplier,0),'القضبان الطولية — القطر: Ø'+main.diameter,'القضبان الطولية — طول القطعة الواحدة: '+fmt(main.length)+' م');for(const p of groupPlans([main])){lines.push('القضبان الطولية — عدد قضبان 12م اللازمة للقص: '+fmt(p.plan.bars,0)+' قضيب','القضبان الطولية — عدد القطع: '+fmt(p.pieces,0),'القضبان الطولية — البقايا بعد القص: '+offcutPiecesText(p.plan.offcutsM));p.plan.barLoadsM.forEach((used,i)=>lines.push('القضبان الطولية — القضيب 12م رقم '+fmt(i+1,0)+': المستعمل '+fmt(used)+' م؛ المتبقي '+fmt(Math.max(0,12-used))+' م'));p.plan.barCutsM.forEach((cuts,i)=>lines.push('القضبان الطولية — قص القضيب 12م رقم '+fmt(i+1,0)+': '+cuts.map(x=>fmt(x)).join(' + ')+' م'));}}}else{lines.push('Nombre de poteaux : '+fmt(multiplier,0));if(main){lines.push('Barres longitudinales — par poteau : '+fmt(main.qty,0),'Barres longitudinales — total : '+fmt(main.qty*multiplier,0),'Barres longitudinales — diamètre : Ø'+main.diameter,'Barres longitudinales — longueur unitaire : '+fmt(main.length)+' m');for(const p of groupPlans([main])){lines.push('Barres longitudinales — barres de 12m nécessaires : '+fmt(p.plan.bars,0),'Barres longitudinales — nombre de pièces : '+fmt(p.pieces,0),'Barres longitudinales — chutes après coupe : '+offcutPiecesText(p.plan.offcutsM));p.plan.barLoadsM.forEach((used,i)=>lines.push('Barres longitudinales — barre 12m n°'+fmt(i+1,0)+' : utilisé '+fmt(used)+' m ; reste '+fmt(Math.max(0,12-used))+' m'));}}}addCadre(ar?'الكادرات الكبيرة':'Grands cadres',large);addCadre(ar?'الكادرات الصغيرة':'Petits cadres',small);for(const p of stockByDiameter){lines.push((ar?'إجمالي قضبان 12م بعد تجميع جميع القطع — Ø':'Total optimisé des barres de 12m après regroupement — Ø')+p.diameter+': '+fmt(p.bars,0)+(ar?' قضيب':' barres'),(ar?'إجمالي البقايا بعد تجميع القص — Ø':'Chutes totales après regroupement — Ø')+p.diameter+': '+offcutPiecesText(p.offcutsM));}lines.push(ar?'خرسانة العمود الواحد: '+fmt(perConcrete)+' م³':'Béton par poteau : '+fmt(perConcrete)+' m³',ar?'خرسانة جميع الأعمدة: '+fmt(totalConcrete)+' م³':'Béton total des poteaux : '+fmt(totalConcrete)+' m³');return lines.join('\n')})():'';const reinforcementRowsSummary=tool==='foundations'?'':rows.map(r=>{const names={main:t('mainBar'),bottom:t('bottomBars'),top:t('topBars'),extra:t('extraBars'),tie:lang==='ar'?'كادر (Cadre)':'Cadre',tieLarge:lang==='ar'?'كادر كبير (Cadre grand)':'Cadre extérieur',tieSmall:lang==='ar'?'كادر صغير (Cadre petit)':'Cadre intérieur',epingle:lang==='ar'?'إيپينگل (Épingle)':'Épingle',vertical:lang==='ar'?'حديد رأسي':'Armatures verticales',horizontal:lang==='ar'?'حديد أفقي':'Armatures horizontales'};const label=names[r.kind]||r.kind;const zone=r.zone?' ('+r.zone+')':'';return label+zone+': '+fmt(r.qty*multiplier,0)+' '+(lang==='ar'?'قضيب':'barres')+' Ø'+r.diameter+' · '+(lang==='ar'?'طول القطعة':'longueur unitaire')+' '+(tool==='beam'?Number(r.length).toFixed(2):fmt(r.length))+'م'}).join(' · ');const tieRows=rows.filter(r=>['tie','tieLarge','tieSmall','epingle'].includes(r.kind));const tieSummary=tool==='foundations'?'':tieRows.length?tieRows.map(r=>(r.zone||({tie:lang==='ar'?'كادر':'Cadre',tieLarge:lang==='ar'?'كادر كبير':'Cadre extérieur',tieSmall:lang==='ar'?'كادر صغير':'Cadre intérieur',epingle:lang==='ar'?'إيپينگل':'Épingle'}[r.kind]||t('tieCountSummary')))+': '+fmt(r.qty*multiplier,0)+' '+(lang==='ar'?'قطعة':'pièces')+' ('+fmt(r.actualSpacing,1)+' cm'+(r.sharedBoundary?(lang==='ar'?'، تم خصم كادر الحد المشترك':' ; limite commune déduite'):'')+')').join(' · '):'';const concreteBase=tool==='beam'?vals.length*vals.width*vals.height*multiplier:tool==='column'?vals.length*vals.width*vals.height*multiplier:tool==='voile'?(vals.length*vals.height-vals.voileOpenings)*vals.width*multiplier:vals.length*vals.width*vals.height*multiplier+(tool==='foundations'?(vals.foundationColumnTakeoff?.concreteTotalM3||0):0);const concrete=['foundations','concrete','slab','stair','beam','column','voile'].includes(tool)?concreteBase*(1+vals.concreteWaste/100):concreteBase;out={main:weight,label:'rebarWeight',unit:'kg',extra:totalLength,extraLabel:'rebarLength',extraUnit:'m',extra2:concrete,extra2Label:'concreteVolume',extra2Unit:'m3',stockByDiameter,note:tool==='foundations'?'noteFoundations':tool==='voile'?'noteVoile':'noteBeam',layout:[stock,foundationGridSummary,foundationColumnSummary,...(tool==='column'?[columnTakeoffSummary]:[columnTakeoffSummary,reinforcementRowsSummary,tieSummary])].filter(Boolean).join(tool==='foundations'?'\n':' · ')};vals.reinforcementRows=rows;if(tool==='column')out.columnTakeoffSummary=columnTakeoffSummary;}else if(tool==='steel'){const cuts=[];for(const token of vals.piece.split(',')){const m=token.trim().match(/^(\d+(?:[.,]\d+)?)(?:\s*x\s*(\d+))?$/i);if(!m){$('#result').textContent='—';$('#resultHint').textContent=t('enter');last=null;return}const len=Number(m[1].replace(',','.')),qty=Number(m[2]||1);if(!(len>0&&qty>0&&qty<=10000)){last=null;$('#result').textContent='—';$('#resultHint').textContent=t('enter');return}if(cuts.length+qty>10000){last=null;$('#result').textContent='—';$('#resultHint').textContent=t('enter');return}for(let i=0;i<qty;i++)cuts.push(len)}const bar=vals.barLength;if(!(bar>0)||cuts.some(x=>x>bar)){last=null;$('#result').textContent='—';$('#resultHint').textContent=t('enter');return}const plan=CalcEngine.cutPlan(cuts,bar);out={main:plan.bars,label:'stockBars',unit:'bars',extra:plan.requiredM,extraLabel:'required',extraUnit:'m',extra2:plan.offcutTotalM,extra2Label:'leftover',extra2Unit:'m',note:'noteSteel',layout:plan.barLoadsM.map((used,i)=>' '+(i+1)+': '+fmt(used)+'/'+fmt(bar)+'m').join(' | ')};vals.parsedCuts=cuts}else {out=specs[tool].calc(vals)}}catch(error){invalid();return}if(['foundations','concrete','slab','stair','beam','column','voile'].includes(tool)){try{const adjustment=concreteAdjustmentFor(tool,vals);if(['foundations','beam','column','voile'].includes(tool))out.extra2=adjustment.totalM3;else out.main=adjustment.totalM3;out.concreteAdjustment=adjustment;}catch{invalid();return}}if(!Number.isFinite(out.main)){last=null;$('#result').textContent='—';return}const cost=calculateCost(tool,out);if(tool==='column'&&out.columnTakeoffSummary){const concreteCost=cost.lines.filter(x=>x.unit==='m3').reduce((n,x)=>n+x.amount,0),ironCost=cost.lines.filter(x=>x.unit==='bars').reduce((n,x)=>n+x.amount,0),costRows=[];if(cost.lines.some(x=>x.unit==='m3'))costRows.push((lang==='ar'?'تكلفة الخرسانة: ':'Coût du béton : ')+fmt(concreteCost)+(lang==='ar'?' دج':' DA'));if(cost.lines.some(x=>x.unit==='bars'))costRows.push((lang==='ar'?'تكلفة الحديد: ':'Coût de l’acier : ')+fmt(ironCost)+(lang==='ar'?' دج':' DA'));if(costRows.length){const previousSummary=out.columnTakeoffSummary;out.columnTakeoffSummary=previousSummary+'\n'+costRows.join('\n');out.layout=out.layout.replace(previousSummary,out.columnTakeoffSummary);}}last={tool,vals,out,cost};$('#result').textContent=tool==='foundations'?fmt(out.extra2)+' m³':fmt(out.main)+' '+t(out.unit);let hints=[];if(tool==='foundations'){hints.push((lang==='ar'?'كمية خرسانة الأساس الواحد: ':'Béton par fondation : ')+fmt(out.extra2/multiplier)+' m³');hints.push((lang==='ar'?'كمية خرسانة كامل الأساسات: ':'Béton total des fondations : ')+fmt(out.extra2)+' m³');hints.push((lang==='ar'?'مجموع قضبان 12م المطلوب قصها: ':'Total des barres de 12m à couper : ')+fmt(totalNewBars,0));hints.push((lang==='ar'?'عدد القطع المتبقية من جميع عمليات القص: ':'Nombre total de chutes : ')+fmt(totalOffcutPieces,0));}else{if(out.extra!==undefined)hints.push(t(out.extraLabel)+': '+fmt(out.extra)+' '+t(out.extraUnit));if(out.extra2!==undefined)hints.push(t(out.extra2Label)+': '+fmt(out.extra2)+' '+t(out.extra2Unit));}if(vals.concreteDeductionM3>0)hints.push((lang==='ar'?'حجم التداخلات الخرسانية المخصوم من إجمالي الحساب: ':'Volume des intersections déduit du calcul : ')+fmt(vals.concreteDeductionM3)+' m³');if(tool!=='beam'){if(out.layout)hints.push(tool==='column'&&out.columnTakeoffSummary?out.layout.split(out.columnTakeoffSummary).join('').trim():out.layout);hints.push(breakdownText(tool,vals,out));if(tool==='column'&&!cost.entered)hints.push(lang==='ar'?'أدخل سعر الخرسانة وسعر قضيب 12م لكل قطر في صفحة أسعار المواد لحساب التكلفة.':'Saisissez le prix du béton et des barres de 12 m par diamètre dans les prix des matériaux.');if(cost.entered){hints.push(t('costBreakdown')+': '+cost.lines.map(x=>x.label+' ('+fmt(x.quantity)+' × '+fmt(x.unitPrice)+' = '+fmt(x.amount)+' دج)').join('؛ '));hints.push(t('costTotal')+': '+fmt(cost.total)+' دج');if(!cost.complete)hints.push(t('costPartial'))}else hints.push(t('costNoPrices'));}$('#resultHint').textContent=hints.join(tool==='foundations'?'\n':' · ');const columnTable=$('#columnResultTable'),printButton=$('#printColumnResult');if(columnTable){columnTable.hidden=!(tool==='column'&&out.columnTakeoffSummary)&&tool!=='beam';columnTable.innerHTML=tool==='column'&&out.columnTakeoffSummary?columnSummaryTableHtml(out.columnTakeoffSummary):tool==='beam'?beamCadreTableHtml(vals.reinforcementRows||[],Number(vals.count||1),out):'';}if(printButton){printButton.hidden=!['column','beam'].includes(tool);printButton.textContent=lang==='ar'?'طباعة النتيجة / حفظ PDF':'Imprimer le résultat / Enregistrer PDF';}}
function save(){try{localStorage.setItem('3r-projects',JSON.stringify(projects));renderProjects();if(activeProjectIndex!==null)renderProjectDetail(activeProjectIndex);return true}catch(e){alert(lang==='ar'?'مساحة التخزين ممتلئة. احذف بعض المشاريع.':'Stockage plein. Supprimez des projets.');return false}}
function foundationProjectSummary(p){
 const items=(p.items||[]).filter(x=>x.tool==='foundations');
 if(!items.length)return null;
 const total={count:0,concreteM3:0,weightKg:0,costDA:0,pieces:{},newBars:{}};
 for(const item of items){
  const s=item.summary||{},details=item.details||{};
  total.count+=Number(details.count||0);
  total.concreteM3+=savedConcreteVolume(item);
  total.weightKg+=Number(s.weightKg||0);
  total.costDA+=Number(s.costDA??item.cost?.total??0);
  for(const row of details.reinforcementRows||[]){
   const dia=String(row.diameter),pieces=Number(row.qty||0)*Number(details.count||1);
   total.pieces[dia]=(total.pieces[dia]||0)+pieces;
  }
  for(const plan of item.rebarAllocation||[]){
   const dia=String(plan.diameter);
   total.newBars[dia]=(total.newBars[dia]||0)+Number(plan.newBars||0);
  }
 }
 return total;
}
function foundationProjectSummaryText(p){
 const s=foundationProjectSummary(p);if(!s)return '';
 const ar=lang==='ar';
 const diameters=Object.keys(s.pieces).sort((a,b)=>Number(a)-Number(b)).map(d=>'Ø'+d+': '+s.pieces[d]+' '+(ar?'قطعة':'pièces')+' / '+(s.newBars[d]||0)+' '+(ar?'قضيب 12م جديد':'barres de 12 m')).join(' · ');
 return '<section class="foundation-summary"><b>'+(ar?'ملخص الأساسات':'Récapitulatif des fondations')+'</b><div>'+(ar?'عدد القواعد/الشرائط المحسوبة: ':'Fondations calculées : ')+fmt(s.count,0)+'</div><div>'+(ar?'الخرسانة الإجمالية: ':'Béton total : ')+fmt(s.concreteM3)+' m³</div><div>'+(ar?'الحديد الإجمالي: ':'Acier total : ')+fmt(s.weightKg)+' kg</div>'+(diameters?'<div>'+(ar?'تفصيل الحديد: ':'Détail acier : ')+esc(diameters)+'</div>':'')+'<strong>'+(ar?'المبلغ الإجمالي: ':'Montant total : ')+fmt(s.costDA)+' DA</strong></section>';
}
function printProjectReport(p){
 if(!p)return;
 const ar=lang==='ar',dir=ar?'rtl':'ltr',currency=ar?'دج':'DA';
 const items=p.items||[];
 const numberedFootingConcrete=(p.foundationLayout?.foundations||[]).reduce((sum,f)=>sum+(Number(f.L)>0&&Number(f.W)>0&&Number(f.H)>0?Number(f.L)*Number(f.W)*Number(f.H):0),0);
 const totalConcrete=items.reduce((s,x)=>s+savedConcreteVolume(x),0)+numberedFootingConcrete;
 const totalSteel=items.reduce((s,x)=>s+Number(x.summary?.weightKg||0),0)+(p.foundationLayout?.foundations||[]).reduce((n,f)=>n+Number(f.reinforcement?.weightKg||0),0);
 const totalCost=items.reduce((s,x)=>s+Number(x.summary?.costDA??x.cost?.total??0),0);
 const actualExpenses=(p.expenses||[]).reduce((n,x)=>n+Number(x.amountDA||0),0)+(p.purchaseLog||[]).reduce((n,x)=>n+Number(x.amountDA||0),0),budget=Number(p.budgetDA||0),budgetHtml='<h2>'+(ar?'الميزانية والمصاريف الفعلية':'Budget et dépenses réelles')+'</h2><div class="summary"><div><b>'+fmt(budget)+' '+currency+'</b><small>'+(ar?'الميزانية المعتمدة':'Budget approuvé')+'</small></div><div><b>'+fmt(actualExpenses)+' '+currency+'</b><small>'+(ar?'المصاريف والمشتريات الفعلية':'Dépenses et achats réels')+'</small></div><div><b>'+(budget>0?fmt(budget-actualExpenses)+' '+currency:'—')+'</b><small>'+(ar?'المتبقي':'Solde')+'</small></div></div><table><thead><tr><th>'+(ar?'وصف المصروف':'Dépense')+'</th><th>'+(ar?'التاريخ':'Date')+'</th><th>'+(ar?'المبلغ':'Montant')+'</th></tr></thead><tbody>'+(((p.expenses||[]).map(x=>'<tr><td>'+esc(x.description||'—')+'</td><td>'+esc(x.date||'')+'</td><td>'+fmt(x.amountDA)+' '+currency+'</td></tr>').join(''))+((p.purchaseLog||[]).map(x=>'<tr><td>'+esc((ar?x.labelAr:x.labelFr)||'')+(x.supplier?' · '+esc(x.supplier):'')+'</td><td>'+esc(x.date||'')+'</td><td>'+(x.amountDA===null||x.amountDA===undefined?(ar?'غير مسعّر':'Non chiffré'):fmt(x.amountDA)+' '+currency)+'</td></tr>').join(''))||'<tr><td colspan="3">'+(ar?'لا توجد مصاريف أو مشتريات مسجلة':'Aucune dépense ou achat')+'</td></tr>')+'</tbody></table>' + (((p.purchaseLog||[]).filter(x=>x.amountDA===null||x.amountDA===undefined).length)?'<p class="warn">'+(ar?'تنبيه: توجد مشتريات دون سعر مسجل؛ المجموع الفعلي جزئي.':'Attention : certains achats n’ont pas de prix ; le total réel est partiel.')+'</p>':'');
 const concreteByTool=Object.values(items.reduce((acc,x)=>{const volume=savedConcreteVolume(x);if(!(volume>0))return acc;const stage=x.stage||x.details?.elementStage||x.details?.foundationType||x.tool||'other',key=(x.tool||'other')+'|'+stage;if(!acc[key])acc[key]={tool:x.tool||'other',stage,count:0,volume:0};acc[key].count++;acc[key].volume+=volume;return acc;},{}));
 const concreteRows=concreteByTool.map(x=>'<tr><td>'+esc(t(x.stage||x.tool))+'</td><td>'+fmt(x.count,0)+'</td><td>'+fmt(x.volume)+' m³</td></tr>').join('');
 const componentTotals=Object.values(items.flatMap(item=>savedConcreteComponents(item).map(component=>({stage:item.stage||item.details?.elementStage||item.details?.foundationType||item.tool||'other',key:component.key,label:component.label,volume:component.volume}))).reduce((acc,x)=>{const key=x.stage+'|'+x.key;if(!acc[key])acc[key]={...x};else acc[key].volume+=x.volume;return acc;},{}));
 const concreteComponentRows=componentTotals.map(x=>'<tr><td>'+esc(t(x.stage))+'</td><td>'+esc(x.label)+'</td><td>'+fmt(x.volume)+' m³</td></tr>').join('');
 const concreteReport=(concreteRows?'<h2>'+(ar?'تفصيل الخرسانة حسب المرحلة والعنصر':'Détail du béton par étape et élément')+'</h2><table><thead><tr><th>'+(ar?'المرحلة / العنصر':'Étape / élément')+'</th><th>'+(ar?'عدد الحسابات':'Calculs')+'</th><th>'+(ar?'حجم الخرسانة':'Volume de béton')+'</th></tr></thead><tbody>'+concreteRows+'</tbody></table>':'')+(concreteComponentRows?'<h3>'+(ar?'تفصيل مكونات كمية الخرسانة':'Détail des composants du béton')+'</h3><table><thead><tr><th>'+(ar?'المرحلة':'Étape')+'</th><th>'+(ar?'مكوّن الخرسانة':'Composant')+'</th><th>'+(ar?'الحجم':'Volume')+'</th></tr></thead><tbody>'+concreteComponentRows+'</tbody></table>':'');
 const materialData=projectMaterialTotals(p),materialRows=materialData.items.map(n=>{const bought=Number(p.materialPurchases?.[n.key]||0),balance=bought-n.quantity;return '<tr><td>'+esc(ar?n.labelAr:n.labelFr)+'</td><td>'+esc(ar?n.unitAr:n.unitFr)+'</td><td>'+fmt(n.quantity,n.key.startsWith('rebar:')?0:3)+'</td><td>'+fmt(bought,n.key.startsWith('rebar:')?0:3)+'</td><td>'+fmt(balance,n.key.startsWith('rebar:')?0:3)+'</td></tr>';}).join(''),materialsReport=materialRows?'<h2>'+(ar?'جدول احتياجات المواد والمشتريات':'Besoins en matériaux et achats')+'</h2><table><thead><tr><th>'+(ar?'المادة':'Matériau')+'</th><th>'+(ar?'الوحدة':'Unité')+'</th><th>'+(ar?'المطلوب':'Requis')+'</th><th>'+(ar?'المشتَرى':'Acheté')+'</th><th>'+(ar?'الرصيد':'Solde')+'</th></tr></thead><tbody>'+materialRows+'</tbody></table>':'';
 const rebarKindLabels={main:ar?'حديد طولي':'Barres longitudinales',bottom:ar?'حديد سفلي':'Armatures inférieures',top:ar?'حديد علوي':'Armatures supérieures',extra:ar?'حديد إضافي':'Armatures complémentaires',tie:ar?'كادر':'Cadre',tieLarge:ar?'كادر كبير':'Grand cadre',tieSmall:ar?'كادر صغير':'Petit cadre',epingle:ar?'إيپينگل':'Épingle',vertical:ar?'حديد رأسي':'Armatures verticales',horizontal:ar?'حديد أفقي':'Armatures horizontales'};
 const rebarCutRows=items.flatMap((item,itemIndex)=>{const details=item.details||{},multiplier=Number(details.count||1);return (details.reinforcementRows||[]).map(r=>{const pieces=Number(r.qty||0)*multiplier,installedLength=Number(r.length||0),stockCuts=Array.isArray(r.stockCutLengths)&&r.stockCutLengths.length?r.stockCutLengths.map(Number):[installedLength],physicalLength=stockCuts.reduce((sum,x)=>sum+x,0),lapLength=Number(r.spliceLapCount||0)*Number(r.spliceLapLengthCm||0)/100,cutDetail=stockCuts.map(x=>fmt(x)+' m').join(' + '),lengthLabel=lapLength>0?(ar?fmt(installedLength)+' م تركيب + '+fmt(lapLength)+' م تراكب؛ القص: '+cutDetail:fmt(installedLength)+' m posé + '+fmt(lapLength)+' m de recouvrement ; coupes : '+cutDetail):cutDetail;return '<tr><td>'+String(itemIndex+1)+'</td><td>'+esc(t(item.tool))+(r.zone?' · '+esc(r.zone):'')+'</td><td>'+esc(rebarKindLabels[r.kind]||r.kind)+'</td><td>Ø'+fmt(r.diameter,0)+'</td><td>'+fmt(pieces,0)+'</td><td>'+esc(lengthLabel)+'</td><td>'+fmt(pieces*physicalLength)+' m</td></tr>';});}).join('');
 const rebarStockRows=items.flatMap((item,itemIndex)=>(item.rebarAllocation||[]).map(plan=>'<tr><td>'+String(itemIndex+1)+'</td><td>Ø'+fmt(plan.diameter,0)+'</td><td>'+fmt(plan.pieces,0)+'</td><td>'+fmt(plan.requiredM)+' m</td><td>'+fmt(plan.newBars,0)+'</td><td>'+fmt(plan.reusedOffcutCount,0)+' ('+fmt(plan.reusedLengthM)+' m)</td><td>'+esc(offcutPiecesText(plan.producedOffcutsM))+'</td></tr>')).join('');
 const rebarReport=(rebarCutRows||rebarStockRows)?'<h2>'+(ar?'تفاصيل قص الحديد والكادرات':'Détail de coupe des armatures et cadres')+'</h2>'+(rebarCutRows?'<table><thead><tr><th>#</th><th>'+(ar?'الحساب / المنطقة':'Calcul / zone')+'</th><th>'+(ar?'نوع الحديد':'Type')+'</th><th>Ø</th><th>'+(ar?'عدد القطع':'Pièces')+'</th><th>'+(ar?'طول التركيب / تفاصيل القص':'Longueur posée / détail de coupe')+'</th><th>'+(ar?'إجمالي الحديد المقطوع':'Total acier coupé')+'</th></tr></thead><tbody>'+rebarCutRows+'</tbody></table>':'')+(rebarStockRows?'<h2>'+(ar?'خطة القضبان التجارية 12م والبقايا':'Plan des barres commerciales de 12m et chutes')+'</h2><table><thead><tr><th>#</th><th>Ø</th><th>'+(ar?'القطع':'Coupes')+'</th><th>'+(ar?'الطول المطلوب':'Longueur requise')+'</th><th>'+(ar?'قضبان جديدة 12م':'Barres neuves 12m')+'</th><th>'+(ar?'بقايا مستعملة':'Chutes réutilisées')+'</th><th>'+(ar?'بقايا جديدة':'Nouvelles chutes')+'</th></tr></thead><tbody>'+rebarStockRows+'</tbody></table>':''):'';
 const grouped=Object.values(items.reduce((acc,x)=>{const key=x.tool||'other';if(!acc[key])acc[key]={tool:key,count:0,cost:0,incomplete:0};acc[key].count++;acc[key].cost+=Number(x.summary?.costDA??x.cost?.total??0);if(x.cost&&x.cost.complete===false)acc[key].incomplete++;return acc;},{}));
 const groupedRows=grouped.map(g=>'<tr><td>'+esc(t(g.tool))+'</td><td>'+g.count+'</td><td>'+fmt(g.cost)+' '+currency+'</td><td>'+(g.incomplete?'<span class="warn">'+g.incomplete+' '+(ar?'غير مكتمل':'incomplet(s)')+'</span>':(ar?'مكتمل':'Complet'))+'</td></tr>').join('');

 const rows=items.map((x,i)=>{
  const costs=(x.cost?.lines||[]).map(c=>esc(c.label)+': '+fmt(c.quantity)+' × '+fmt(c.unitPrice)+' = '+fmt(c.amount)+' '+currency).join('<br>');
  const incomplete=x.cost&&!x.cost.complete?'<span class="warn">'+(ar?'التكلفة غير مكتملة: توجد أسعار ناقصة':'Coût incomplet : prix manquants')+'</span>':'';
  return '<tr><td>'+String(i+1)+'</td><td><b>'+esc(t(x.tool))+'</b>'+(x.stage?' <small>· '+esc(t(x.stage))+'</small>':'')+'<div class="muted">'+esc(x.date?new Date(x.date).toLocaleDateString(ar?'ar-DZ':'fr-FR'):p.date||'')+'</div></td><td>'+esc(x.result||'—')+'</td><td>'+esc(x.extras||'')+'</td><td>'+costs+incomplete+'</td></tr>';
 }).join('');
 const title=ar?'كشف حصر الكميات والتكاليف':'Rapport de métré et des coûts';
 const html='<!doctype html><html lang="'+(ar?'ar':'fr')+'" dir="'+dir+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' - '+esc(p.name)+'</title><style>*{box-sizing:border-box}body{font-family:Arial,Tahoma,sans-serif;color:#172b45;margin:28px;line-height:1.55}header{border-bottom:3px solid #174f91;padding-bottom:14px;margin-bottom:18px}h1{font-size:23px;color:#123b6a;margin:0}h2{font-size:15px;margin:20px 0 8px;color:#174f91}.meta{color:#60748b;font-size:12px;margin-top:5px}.summary{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0}.summary div{border:1px solid #dce6f1;border-radius:9px;padding:12px;background:#f6f9fd}.summary b{display:block;font-size:17px;color:#174f91}.summary small{color:#60748b}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #dce4ed;padding:9px;text-align:start;vertical-align:top}th{background:#edf3fa;color:#173b63}.muted{color:#718197;font-size:10px}.warn{display:block;color:#9b5b14;font-weight:bold;margin-top:5px}.safety{margin-top:20px;padding:10px;border:1px solid #ead9ae;background:#fffaf0;color:#76581d;font-size:10px}.actions{margin:15px 0}.actions button{background:#174f91;color:white;border:0;border-radius:7px;padding:10px 18px;font-weight:bold}@page{size:A4;margin:12mm}@media print{body{margin:0}.actions{display:none}tr{break-inside:avoid}thead{display:table-header-group}}</style></head><body><header><h1>3R-CALCULE · '+esc(title)+'</h1><div class="meta">'+(ar?'المشروع: ':'Projet : ')+esc(p.name)+' · '+(ar?'التاريخ: ':'Date : ')+esc(p.date||'')+'</div></header><div class="summary"><div><b>'+fmt(totalConcrete)+' m³</b><small>'+(ar?'إجمالي الخرسانة':'Béton total')+'</small></div><div><b>'+fmt(totalSteel)+' kg</b><small>'+(ar?'وزن الحديد النظري':'Masse théorique acier')+'</small></div><div><b>'+fmt(totalCost)+' '+currency+'</b><small>'+(ar?'التكلفة المحسوبة':'Coût calculé')+'</small></div></div>'+budgetHtml+concreteReport+materialsReport+rebarReport+'<h2>'+(ar?'ملخص البنود حسب الأداة':'Synthèse des postes par outil')+'</h2><table><thead><tr><th>'+(ar?'البند':'Poste')+'</th><th>'+(ar?'عدد الحسابات':'Calculs')+'</th><th>'+(ar?'التكلفة':'Coût')+'</th><th>'+(ar?'حالة الأسعار':'État des prix')+'</th></tr></thead><tbody>'+(groupedRows||'')+'</tbody></table><h2>'+(ar?'تفاصيل الحسابات':'Détail des calculs')+'</h2><table><thead><tr><th>#</th><th>'+(ar?'البند':'Poste')+'</th><th>'+(ar?'النتيجة':'Résultat')+'</th><th>'+(ar?'تفاصيل الحصر':'Détail du métré')+'</th><th>'+(ar?'التكلفة':'Coût')+'</th></tr></thead><tbody>'+(rows||'<tr><td colspan="5">'+(ar?'لا توجد حسابات محفوظة':'Aucun calcul enregistré')+'</td></tr>')+'</tbody></table><div class="safety">'+(ar?'هذا كشف حصر تقديري للكميات والتكاليف، وليس مخططاً أو تصميماً إنشائياً. يجب مراجعة الأبعاد والتسليح والأسعار واعتمادها قبل التنفيذ.':'Ce rapport est un métré estimatif, pas un plan ni un dimensionnement structurel. Vérifier et valider les dimensions, armatures et prix avant exécution.')+'</div><div class="actions"><button onclick="window.print()">'+(ar?'طباعة / حفظ PDF':'Imprimer / enregistrer PDF')+'</button></div></body></html>';
 const win=window.open('','_blank');
 if(!win){alert(ar?'اسمح بفتح نافذة التقرير من المتصفح.':'Autorisez la fenêtre du rapport dans le navigateur.');return;}
 win.document.open();win.document.write(html);win.document.close();win.focus();
}
function projectLedgerMarkup(p,projectIndex){
 const items=p.items||[],ar=lang==='ar';
 if(!items.length)return '';
 return '<details class="project-ledger"><summary>'+(ar?'دفتر الحسابات':'Registre des calculs')+' · '+items.length+'</summary><div class="ledger-list">'+items.map((x,i)=>'<div class="ledger-row"><div><b>'+esc(t(x.tool))+(x.stage?' · '+esc(t(x.stage)):'')+'</b><small>'+esc(x.result||'—')+' · '+esc(x.date?new Date(x.date).toLocaleDateString(ar?'ar-DZ':'fr-FR'):'')+(x.cost?' · '+fmt(x.cost.total||0)+' DA'+(x.cost.complete===false?' · '+(ar?'سعر ناقص':'prix manquant'):''):'')+'</small></div><div class="ledger-actions"><button type="button" class="view ledger-edit" data-edit-item="'+projectIndex+':'+i+'">'+t('editItem')+'</button><button type="button" class="delete ledger-delete" data-del-item="'+projectIndex+':'+i+'">'+t('deleteItem')+'</button></div></div>').join('')+'</div></details>';
}
function editSavedItem(projectIndex,itemIndex){
 const p=projects[projectIndex],item=p?.items?.[itemIndex];if(!p||!item?.details)return;
 if(Array.isArray(item.rebarAllocation)&&item.rebarAllocation.length&&(!item.stockBefore||p.items.slice(0,itemIndex).some(x=>Array.isArray(x.rebarAllocation)&&x.rebarAllocation.length))){alert(t('editBlocked'));return;}
 editingTarget={projectIndex,itemIndex};
 tool=item.tool;
 document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x.dataset.tool===tool));
 drawTool();
 const vals=item.details||{},position=item.position||{};
 $('#modelX').value=String(position.x??0);$('#modelY').value=String(position.y??0);$('#modelZ').value=String(position.z??0);if($('#modelRole'))$('#modelRole').value=position.modelRole||'';for(const key of ['allowOutsideXMin','allowOutsideXMax','allowOutsideYMin','allowOutsideYMax']){const box=$('#'+key);if(box)box.checked=position[key]===true;}
 for(const key of fieldDefaults[tool]){
  const el=$('#f-'+key);if(!el||vals[key]===undefined)continue;
  el.value=String(vals[key]);
 }
 if(tool==='foundations'){
  $('#f-barDiameterY').value=String(vals.barDiameterY??vals.barDiameterX??12);
  $('#f-barSpacingY').value=String(vals.barSpacingY??vals.barSpacingX??15);
 }
 if(['beam','column','voile'].includes(tool)&&Array.isArray(vals.reinforcementRows)){
  const root=$('#barRows');root.innerHTML='';
  vals.reinforcementRows.forEach(data=>{
   addRebarRow();const row=root.lastElementChild;
   const set=(selector,value)=>{const el=row.querySelector(selector);if(el&&value!==undefined)el.value=String(value)};
   set('.bar-kind',data.kind);row.querySelector('.bar-kind').dispatchEvent(new Event('change'));
   set('.bar-dia',data.diameter);set('.bar-zone',data.zone);set('.bar-qty',data.qty);
   set('.bar-region-length',data.regionLength);set('.bar-shared-boundary',data.sharedBoundary?'on':'off');
   const shared=row.querySelector('.bar-shared-boundary');if(shared)shared.checked=!!data.sharedBoundary;
   set('.bar-len',data.baseLength);set('.bar-lap',data.lapLength);set('.bar-anchor',data.anchorageLength);set('.bar-hooks',data.hookLength);
   set('.bar-w',data.width);set('.bar-h',data.height);set('.bar-cover',data.coverCm);set('.bar-hook-ext',data.hookExtensionsCm);set('.bar-space',data.spacing);
  });
 }
 calculate();showCalculator();$('#calcNote').insertAdjacentHTML('afterbegin','<strong class="edit-mode-note">'+esc(t('editingCalc'))+'</strong><br>');
}
function deleteSavedItem(projectIndex,itemIndex){
 const p=projects[projectIndex],item=p?.items?.[itemIndex];if(!p||!item)return;
 if(!confirm(t('deleteItemConfirm')))return;
 const hasAllocation=Array.isArray(item.rebarAllocation)&&item.rebarAllocation.length>0;
 if(hasAllocation){
  if(p.items.slice(0,itemIndex).some(x=>Array.isArray(x.rebarAllocation)&&x.rebarAllocation.length)){alert(t('laterRebarExists'));return;}
  if(!item.stockBefore||typeof item.stockBefore!=='object'){alert(t('stockHistoryRequired'));return;}
 }
 const oldItems=p.items.slice(),oldStock=p.rebarOffcutsByDiameter;
 p.items.splice(itemIndex,1);
 if(hasAllocation)p.rebarOffcutsByDiameter=JSON.parse(JSON.stringify(item.stockBefore));
 if(!save()){p.items=oldItems;p.rebarOffcutsByDiameter=oldStock;renderProjects();return;}
 alert(t('itemDeleted'));
}
function concreteGrossVolume(tool,v){
 if(tool==='foundations'){
  const footing=CalcEngine.prismVolume(v.length,v.width,v.height,v.count);
  const neck=Number(v.foundationColumnTakeoff?.concreteTotalM3||0)>0?Number(v.foundationColumnTakeoff.concreteTotalM3):(v.foundationColumnEnabled===true?CalcEngine.prismVolume(v.foundationColumnLength,v.foundationColumnWidth,v.foundationColumnHeight,v.count):0);
  return footing+neck;
 }
 if(tool==='concrete')return CalcEngine.prismVolume(v.length,v.width,v.height,v.count);
 if(tool==='slab')return v.elementStage==='ribbedSlabStage'?CalcEngine.ribbedSlabTakeoff(v.length,v.width,v.height,v.toppingThickness,v.ribWidth,v.ribCount,v.count).volume:CalcEngine.prismVolume(v.length,v.width,v.height,v.count);
 if(tool==='stair')return CalcEngine.stairTakeoff(v).volume;
 if(tool==='beam'||tool==='column')return CalcEngine.prismVolume(v.length,v.width,v.height,v.count);
 if(tool==='voile')return CalcEngine.voileTakeoff(v.length,v.height,v.width,v.count,v.voileOpenings,0).netVolume;
 return 0;
}
function concreteAdjustmentFor(tool,v){
 const gross=concreteGrossVolume(tool,v),waste=['foundations','concrete','slab','stair','beam','column','voile'].includes(tool)?Number(v.concreteWaste||0):0;
 return CalcEngine.concreteVolumeTakeoff(gross,Number(v.concreteDeductionM3||0),waste);
}
function savedConcreteVolume(item){
 const v=item?.details||{},tool=item?.tool;
 try{return concreteAdjustmentFor(tool,v).totalM3;}catch{return Number(item?.summary?.concreteM3||0);}
}
function savedConcreteComponents(item){
 const v=item?.details||{},tool=item?.tool,count=Number(v.count||1),ar=lang==='ar',rows=[];
 const add=(key,volume)=>{const q=Number(volume);if(Number.isFinite(q)&&(q>1e-9||(key==='deduction'&&q< -1e-9)))rows.push({key,label:ar?({footing:'خرسانة القواعد',neck:'خرسانة رقاب الأساسات',solid:'خرسانة البلاطة المصمتة',topping:'طبقة الضغط الخرسانية',ribs:'خرسانة الأعصاب',waist:'خرسانة بطن السلم',steps:'خرسانة الدرجات',landing:'خرسانة البسطة',wall:'خرسانة الجدار الخرساني',base:'الخرسانة الأساسية',deduction:'خصم تداخلات الخرسانة',waste:'هدر الخرسانة'}[key]||key):({footing:'Béton des semelles',neck:'Béton des poteaux de fondation',solid:'Béton de dalle pleine',topping:'Béton de la table de compression',ribs:'Béton des nervures',waist:'Béton de la paillasse',steps:'Béton des marches',landing:'Béton du palier',wall:'Béton du voile',base:'Béton brut',deduction:'Déduction des intersections',waste:'Perte de béton'}[key]||key),volume:q});};
 try{
  const adjustment=concreteAdjustmentFor(tool,v),deduction=-adjustment.deductionM3;
  if(tool==='foundations'){
   const footing=CalcEngine.prismVolume(v.length,v.width,v.height,count),neck=adjustment.grossM3-footing;
   add('footing',footing);add('neck',neck);add('deduction',deduction);add('waste',adjustment.wasteM3);
  }else if(tool==='slab'){
   if(v.elementStage==='ribbedSlabStage'){const x=CalcEngine.ribbedSlabTakeoff(v.length,v.width,v.height,v.toppingThickness,v.ribWidth,v.ribCount,count);add('topping',x.toppingVolume);add('ribs',x.ribsVolume);}
   else add('solid',adjustment.grossM3);
   add('deduction',deduction);add('waste',adjustment.wasteM3);
  }else if(tool==='stair'){
   const x=CalcEngine.stairTakeoff(v);add('waist',x.waistVolume);add('steps',x.stepsVolume);add('landing',x.landingVolume);add('deduction',deduction);add('waste',adjustment.wasteM3);
  }else if(tool==='voile'){
   add('wall',adjustment.grossM3);add('deduction',deduction);add('waste',adjustment.wasteM3);
  }else if(tool==='concrete'){
   add('base',adjustment.grossM3);add('deduction',deduction);add('waste',adjustment.wasteM3);
  }else if(tool==='beam'||tool==='column'){
   add('base',adjustment.grossM3);add('deduction',deduction);add('waste',adjustment.wasteM3);
  }
 }catch{return [];}
 return rows;
}
function buildMaterialNeeds(record,allocations){
 const {tool,vals,out}=record,needs=[];
 const add=(key,labelAr,labelFr,unitAr,unitFr,quantity,meta={})=>{const q=Number(quantity);if(Number.isFinite(q)&&q>0)needs.push({key,labelAr,labelFr,unitAr,unitFr,quantity:q,...meta});};
 let concrete=Number(out.concreteAdjustment?.totalM3||0);
 if(!(concrete>0)){
  if(out.extra2Label==='concreteVolume')concrete=out.extra2;
  else if(tool==='foundations'||(['concrete','slab','stair'].includes(tool)&&out.label==='volume'))concrete=out.main;
 }
 add('concrete:m3','الخرسانة الجاهزة','Béton prêt à l’emploi','م³','m³',concrete);
 if(tool==='wall'){
  add('brick:unit','الآجر','Briques','وحدة','unité',out.extra);
  if(out.extra2Label==='mortar')add('mortar:m3','المونة','Mortier','م³','m³',out.extra2);
 }
 if(tool==='drainage')add('pipe:m','أنبوب الصرف','Tuyau d’évacuation','م','m',out.main);
 if(tool==='networks'){
  add('pipe:m','أنابيب الشبكة','Tuyaux réseau','م','m',out.main);
  add('cable:m','الأسلاك الكهربائية','Câbles électriques','م','m',out.extra);
 }
 if(tool==='finish'){
  add('tile:unit','البلاط','Carrelage','وحدة','unité',out.main);
  add('paint:l','الطلاء','Peinture','لتر','L',out.extra);
  add('plaster:m3','مونة التلبيس','Mortier d’enduit','م³','m³',out.extra2);
 }
 (allocations||[]).forEach(x=>add('rebar:'+x.diameter+':bar12','قضبان حديد Ø'+x.diameter+' بطول 12م','Barres acier Ø'+x.diameter+' de 12m','قضيب','barre',x.newBars,{reusedPieces:Number(x.reusedOffcutCount||0),cutPieces:Number(x.pieces||0),requiredLengthM:Number(x.requiredM||0)}));
 return needs;
}
function deriveMaterialNeeds(item){
 if(Array.isArray(item.materialNeeds)){const needs=item.materialNeeds.filter(n=>n.key!=='concrete:m3'),volume=savedConcreteVolume(item);if(volume>0)needs.push({key:'concrete:m3',labelAr:'الخرسانة الجاهزة',labelFr:'Béton prêt à l’emploi',unitAr:'م³',unitFr:'m³',quantity:volume});return needs;}
 const v=item.details||{},tool=item.tool;let out={main:0};
 try{
  if(tool==='foundations'){out={main:savedConcreteVolume(item),label:'volume'};}
  else if(tool==='concrete')out={main:CalcEngine.prismVolume(v.length,v.width,v.height,v.count)*(1+Number(v.concreteWaste||0)/100),label:'volume'};
  else if(tool==='slab'){
   const x=v.elementStage==='ribbedSlabStage'?CalcEngine.ribbedSlabTakeoff(v.length,v.width,v.height,v.toppingThickness,v.ribWidth,v.ribCount,v.count):null;
   out={main:x?x.volume:CalcEngine.prismVolume(v.length,v.width,v.height,v.count),label:'volume'};
  }else if(tool==='stair')out={main:CalcEngine.stairTakeoff(v).volume,label:'volume'};
  else if(tool==='beam')out={main:0,label:'rebarWeight',extra2:CalcEngine.prismVolume(v.length,v.width,v.height,v.count),extra2Label:'concreteVolume'};
  else if(tool==='column')out={main:0,label:'rebarWeight',extra2:CalcEngine.prismVolume(v.length,v.width,v.height,v.count),extra2Label:'concreteVolume'};
  else if(tool==='voile'){const x=CalcEngine.voileTakeoff(v.length,v.height,v.width,v.count,v.voileOpenings,v.concreteWaste);out={main:0,label:'rebarWeight',extra2:x.concreteVolume,extra2Label:'concreteVolume'};}
  else if(tool==='wall'){const x=CalcEngine.wallTakeoff(v);out={main:x.netArea,label:'netArea',extra:x.bricks,extra2:x.mortarVolume,extra2Label:x.mortarVolume===null?'':'mortar'};}
  else if(tool==='drainage'){const x=CalcEngine.drainageTakeoff(v.pipe,v.slope,v.reserve);out={main:x.totalLength,label:'totalPipe'};}
  else if(tool==='networks'){const x=CalcEngine.networkTakeoff(v.pipe,v.cable,v.extra);out={main:x.pipeM,extra:x.cableM};}
  else if(tool==='finish'){const x=CalcEngine.finishTakeoff(v);out={main:x.tiles,extra:x.paintLitres,extra2:x.plasterM3};}
  else return [];
  return buildMaterialNeeds({tool,vals:v,out},item.rebarAllocation);
 }catch{return [];}
}
function projectMaterialTotals(p){
 const totals=new Map();let legacy=0;
 (p.items||[]).forEach(item=>{
  const needs=deriveMaterialNeeds(item);if((!needs.length&&!Array.isArray(item.materialNeeds)&&!item.details)||(Array.isArray(item.details?.reinforcementRows)&&item.details.reinforcementRows.length>0&&!Array.isArray(item.rebarAllocation)))legacy++;
  needs.forEach(n=>{const old=totals.get(n.key)||{...n,quantity:0,reusedPieces:0,cutPieces:0,requiredLengthM:0};old.quantity+=Number(n.quantity||0);old.reusedPieces+=Number(n.reusedPieces||0);old.cutPieces+=Number(n.cutPieces||0);old.requiredLengthM+=Number(n.requiredLengthM||0);totals.set(n.key,old);});
 });
 const numberedCuts=new Map();
 (p.foundationLayout?.foundations||[]).forEach(f=>(f.reinforcement?.rows||[]).forEach(row=>{const d=Number(row.diameter);if(!Number.isFinite(d)||!Array.isArray(row.cutLengths))return;const cuts=numberedCuts.get(d)||[];for(let q=0;q<Number(row.qty||0);q++)cuts.push(...row.cutLengths);numberedCuts.set(d,cuts);}));
 numberedCuts.forEach((cuts,d)=>{const plan=CalcEngine.cutPlan(cuts,12),key='rebar:'+d+':bar12',old=totals.get(key)||{key,labelAr:'قضبان حديد Ø'+d+' بطول 12م',labelFr:'Barres acier Ø'+d+' de 12m',unitAr:'قضيب',unitFr:'barre',quantity:0,reusedPieces:0,cutPieces:0,requiredLengthM:0};old.quantity+=plan.bars;old.cutPieces+=cuts.length;old.requiredLengthM+=plan.requiredM;totals.set(key,old);});
 return {items:[...totals.values()].sort((a,b)=>a.key.localeCompare(b.key)),legacy};
}
function projectMaterialsMarkup(p,index){
 const ar=lang==='ar',data=projectMaterialTotals(p);if(!data.items.length&&!data.legacy)return '';
 const rows=data.items.map(n=>{
  const bought=Number(p.materialPurchases?.[n.key]||0),balance=bought-n.quantity,isBar=n.key.startsWith('rebar:');
  const status=bought===0?t('notPurchased'):Math.abs(balance)<1e-8?t('balanced'):balance<0?t('shortage'):t('surplus');
  const detail=n.reusedPieces?(ar?' · '+t('reuseNote')+': '+n.reusedPieces+' ('+n.cutPieces+' '+(ar?'قطعة قص':'قطعة قص')+')':' · '+t('reuseNote')+': '+n.reusedPieces+' ('+n.cutPieces+' coupes)'):'';
  return '<tr><td><b>'+esc(ar?n.labelAr:n.labelFr)+'</b>'+detail+'</td><td>'+esc(ar?n.unitAr:n.unitFr)+'</td><td>'+fmt(n.quantity,isBar?0:3)+'</td><td>'+fmt(bought,isBar?0:3)+'</td><td class="'+(balance< -1e-8?'material-shortage':balance>1e-8?'material-surplus':'')+'">'+fmt(balance,isBar?0:3)+'<small>'+esc(status)+'</small></td><td><button type="button" class="view" data-material-buy="'+index+':'+n.key+'">'+t('purchaseEdit')+'</button></td></tr>';
 }).join('');
 return '<section class="project-materials"><div class="materials-head"><b>'+t('materialsNeedsTitle')+'</b><small>'+(ar?'الكميات من الحسابات المحفوظة؛ المشتريات تدخلها أنت.':'Quantités issues des calculs enregistrés ; achats saisis manuellement.')+'</small></div><div class="materials-table-wrap"><table class="materials-table"><thead><tr><th>'+t('material')+'</th><th>'+(ar?'الوحدة':'Unité')+'</th><th>'+t('needed')+'</th><th>'+t('purchased')+'</th><th>'+t('balance')+'</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+(data.legacy?'<small class="materials-note">'+t('legacyNeedsNote')+' ('+data.legacy+')</small>':'')+'</section>';
}
function setMaterialPurchased(index,key){
 const p=projects[index];if(!p)return;
 const existing=Number(p.materialPurchases?.[key]||0),isBar=key.startsWith('rebar:');
 const raw=prompt(t('purchasePrompt'),String(existing));if(raw===null)return;
 const value=Number(raw.replace(',','.'));
 if(raw.trim()===''||!Number.isFinite(value)||value<0||(isBar&&!Number.isInteger(value))){alert(t('purchaseInvalid'));return;}
 const previous=p.materialPurchases?{...p.materialPurchases}:null;
 p.materialPurchases=p.materialPurchases||{};p.materialPurchases[key]=value;
 if(!save()){if(previous)p.materialPurchases=previous;else delete p.materialPurchases;renderProjects();return;}
 alert(t('purchaseSaved'));
}
function projectPurchaseRows(p){
 const data=projectMaterialTotals(p);
 return {legacy:data.legacy,items:data.items.map(n=>{
  const bought=Math.max(0,Number(p.materialPurchases?.[n.key]||0)),needed=Math.max(0,Number(n.quantity||0));
  return {...n,bought,toBuy:Math.max(0,needed-bought),surplus:Math.max(0,bought-needed),isBar:n.key.startsWith('rebar:')};
 }).filter(n=>n.toBuy>1e-8).sort((a,b)=>{
  const order=['concrete:','brick:','mortar:','pipe:','cable:','tile:','paint:','plaster:','rebar:'];
  const ai=order.findIndex(x=>a.key.startsWith(x)),bi=order.findIndex(x=>b.key.startsWith(x));
  if(ai!==bi)return ai-bi;
  if(a.key.startsWith('rebar:'))return Number(a.key.split(':')[1])-Number(b.key.split(':')[1]);
  return a.labelAr.localeCompare(b.labelAr);
 })};
}
function purchasePriceId(key){
 const fixed={'concrete:m3':'priceConcrete','brick:unit':'priceBrick','mortar:m3':'priceMortar','pipe:m':'pricePipe','cable:m':'priceCable','tile:unit':'priceTile','paint:l':'pricePaint','plaster:m3':'pricePlaster'};
 if(Object.prototype.hasOwnProperty.call(fixed,key))return fixed[key];
 const match=/^rebar:(6|8|10|12|14|16|18|20|22|25|28|32):bar12$/.exec(key);
 return match?'price-bar-'+match[1]:null;
}
function projectPurchaseEstimate(data){
 let total=0,missingCount=0;
 const items=(data.items||[]).map(n=>{
  const priceId=purchasePriceId(n.key),raw=priceId?priceBook[priceId]:undefined;
  const valid=raw!==undefined&&String(raw).trim()!==''&&Number.isFinite(Number(raw))&&Number(raw)>=0;
  const unitPrice=valid?Number(raw):null,amount=valid?Number(n.toBuy||0)*unitPrice:null;
  if(valid)total+=amount;else missingCount++;
  return {...n,priceId,unitPrice,amount,priced:valid};
 });
 return {items,total,complete:missingCount===0,missingCount,pricedCount:items.length-missingCount};
}
function printProjectPurchaseList(p){
 if(!p)return;
 const ar=lang==='ar',dir=ar?'rtl':'ltr',data=projectPurchaseRows(p),estimate=projectPurchaseEstimate(data);
 const rows=estimate.items.map((n,i)=>'<tr><td>'+String(i+1)+'</td><td><b>'+esc(ar?n.labelAr:n.labelFr)+'</b></td><td>'+esc(ar?n.unitAr:n.unitFr)+'</td><td>'+fmt(n.quantity,n.isBar?0:3)+'</td><td>'+fmt(n.bought,n.isBar?0:3)+'</td><td class="buy">'+fmt(n.toBuy,n.isBar?0:3)+'</td><td>'+(n.priced?fmt(n.unitPrice)+' DA':'—')+'</td><td>'+(n.priced?fmt(n.amount)+' DA':(ar?'غير مسعّر':'Non chiffré'))+'</td></tr>').join('');
 const title=ar?'قائمة شراء مواد المشروع':'Liste d’achat des matériaux du projet';
 const missingNames=estimate.items.filter(n=>!n.priced).map(n=>esc(ar?n.labelAr:n.labelFr)).join(ar?'، ':' ; ');
 const estimateHtml='<section class="estimate"><b>'+(estimate.complete?(ar?'التكلفة التقديرية للمواد المتبقية':'Coût estimatif des matériaux restants'):(ar?'المجموع الجزئي للأسعار المدخلة':'Sous-total des prix renseignés'))+'</b><strong>'+fmt(estimate.total)+' DA</strong>'+(estimate.complete?'':'<div class="warn">'+(ar?'التكلفة غير مكتملة: أدخل أسعار المواد التالية في لوحة أسعار الوحدة: ':'Coût incomplet : renseignez les prix unitaires suivants : ')+missingNames+'</div>')+'</section>';
 const message=data.items.length?(ar?'هذه هي الكميات المتبقية للشراء بعد خصم المشتريات المسجلة.':'Quantités restantes à acheter après déduction des achats enregistrés.'):(ar?'لا توجد كميات ناقصة حسب الحسابات والمشتريات المسجلة.':'Aucune quantité manquante selon les métrés et les achats enregistrés.');
 const html='<!doctype html><html lang="'+(ar?'ar':'fr')+'" dir="'+dir+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' - '+esc(p.name)+'</title><style>*{box-sizing:border-box}body{font-family:Arial,Tahoma,sans-serif;color:#172b45;margin:26px;line-height:1.55}header{border-bottom:3px solid #174f91;padding-bottom:12px;margin-bottom:18px}h1{font-size:22px;color:#123b6a;margin:0}.meta,.note{color:#60748b;font-size:12px;margin-top:5px}.intro{padding:12px;border:1px solid #dce6f1;border-radius:8px;background:#f6f9fd;margin:14px 0;font-size:13px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #dce4ed;padding:10px;text-align:start;vertical-align:middle}th{background:#edf3fa;color:#173b63}.buy{font-weight:bold;color:#123b6a;background:#edf5ff}.estimate{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:14px;margin:14px 0;border:1px solid #c9d9eb;border-radius:9px;background:#f3f7fc}.estimate strong{font-size:20px;color:#123b6a}.warn{flex-basis:100%;color:#9b5b14;font-size:12px}.empty{padding:18px;text-align:center;border:1px dashed #a8bdd3;border-radius:8px;color:#167c65;font-weight:bold}.note{margin-top:14px}.actions{margin:18px 0}.actions button{background:#174f91;color:white;border:0;border-radius:7px;padding:10px 18px;font-weight:bold}@page{size:A4;margin:14mm}@media print{body{margin:0}.actions{display:none}tr{break-inside:avoid}thead{display:table-header-group}}</style></head><body><header><h1>3R-CALCULE · '+esc(title)+'</h1><div class="meta">'+(ar?'المشروع: ':'Projet : ')+esc(p.name)+' · '+(ar?'تاريخ إعداد القائمة: ':'Liste établie le : ')+new Date().toLocaleDateString(ar?'ar-DZ':'fr-FR')+'</div></header><div class="intro">'+message+'</div>'+estimateHtml+(data.items.length?'<table><thead><tr><th>#</th><th>'+(ar?'المادة':'Matériau')+'</th><th>'+(ar?'الوحدة':'Unité')+'</th><th>'+(ar?'الكمية المطلوبة':'Quantité nécessaire')+'</th><th>'+(ar?'المشتَرى':'Acheté')+'</th><th>'+(ar?'المتبقي للشراء':'Reste à acheter')+'</th><th>'+(ar?'سعر الوحدة':'Prix unitaire')+'</th><th>'+(ar?'التكلفة التقديرية':'Coût estimatif')+'</th></tr></thead><tbody>'+rows+'</tbody></table>':'<div class="empty">'+message+'</div>')+(data.legacy?'<p class="note">'+(ar?'تنبيه: توجد حسابات قديمة لا تتوفر لها تفاصيل كافية؛ لم تُدرج ضمن الكميات المؤكدة. عددها: ':'Attention : certains anciens calculs ne contiennent pas assez de détails et ne sont pas inclus dans les quantités confirmées. Nombre : ')+data.legacy+'</p>':'')+'<p class="note">'+(ar?'ملاحظة: الأسعار مأخوذة من لوحة أسعار الوحدة المحفوظة على هذا الهاتف. هذه قائمة تقديرية؛ راجع المخططات والكميات ميدانياً قبل الطلب.':'Note : les prix proviennent du référentiel local enregistré sur cet appareil. Liste indicative ; vérifier les plans et quantités sur chantier avant commande.')+'</p><div class="actions"><button onclick="window.print()">'+(ar?'طباعة / حفظ PDF':'Imprimer / enregistrer PDF')+'</button></div></body></html>';
 const win=window.open('','_blank');if(!win){alert(ar?'اسمح بفتح نافذة قائمة الشراء من المتصفح.':'Autorisez la fenêtre de la liste d’achat dans le navigateur.');return;}
 win.document.open();win.document.write(html);win.document.close();win.focus();
}
function registerProjectPurchase(index){
 const p=projects[index];if(!p)return;
 const data=projectMaterialTotals(p);if(!data.items.length)return;
 const menu=data.items.map((n,j)=>(j+1)+'. '+(lang==='ar'?n.labelAr:n.labelFr)).join('\n');
 const choice=prompt((lang==='ar'?'اختر رقم المادة المراد شراؤها':'Choisissez le numéro du matériau')+'\n'+menu);if(choice===null)return;
 const selected=Number(choice),item=data.items[selected-1];if(!Number.isInteger(selected)||!item)return;
 const rawQty=prompt((lang==='ar'?'الكمية المشتراة':'Quantité achetée'));if(rawQty===null)return;
 const quantity=Number(rawQty.replace(',','.')),isBar=item.key.startsWith('rebar:');
 if(!Number.isFinite(quantity)||quantity<=0||(isBar&&!Number.isInteger(quantity))){alert((lang==='ar'?'تحقق من الكمية والسعر؛ عدد القضبان يجب أن يكون صحيحاً.':'Vérifiez la quantité et le prix ; le nombre de barres doit être entier.'));return;}
 const priceId=purchasePriceId(item.key),saved=priceId?priceBook[priceId]:undefined;
 const rawPrice=prompt((t('actualPurchasePrice')+'\n'+(lang==='ar'?'السعر الفعلي للوحدة بالدينار':'Prix réel par unité en DA')),saved===undefined?'':String(saved));if(rawPrice===null)return;
 const unitPrice=rawPrice.trim()===''?null:Number(rawPrice.replace(',','.'));
 if(unitPrice!==null&&(!Number.isFinite(unitPrice)||unitPrice<0)){alert(t('purchaseLogInvalid'));return;}
 const supplier=prompt((lang==='ar'?'اسم المورد (اختياري)':'Fournisseur (facultatif)'),'')||'';
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');const date=prompt((lang==='ar'?'تاريخ الشراء YYYY-MM-DD':'Date d’achat AAAA-MM-JJ'),today);if(date===null)return;const cleanDate=date.trim(),dateParts=/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(cleanDate);let validDate=false;if(dateParts){const year=Number(dateParts[1]),month=Number(dateParts[2]),day=Number(dateParts[3]),check=new Date(year,month-1,day);validDate=year>=1000&&check.getFullYear()===year&&check.getMonth()===month-1&&check.getDate()===day;}if(!validDate){alert(lang==='ar'?'تاريخ غير صحيح.':'Date invalide.');return;}
 const record={id:'buy-'+Date.now().toString(36),materialKey:item.key,labelAr:item.labelAr,labelFr:item.labelFr,unitAr:item.unitAr,unitFr:item.unitFr,quantity,unitPrice,amountDA:unitPrice===null?null:quantity*unitPrice,supplier:supplier.trim(),date:cleanDate};
 const oldQty=Number(p.materialPurchases?.[item.key]||0);p.materialPurchases=p.materialPurchases||{};p.purchaseLog=p.purchaseLog||[];
 p.materialPurchases[item.key]=oldQty+quantity;p.purchaseLog.push(record);
 if(!save()){p.materialPurchases[item.key]=oldQty;p.purchaseLog.pop();renderProjects();return;}alert((lang==='ar'?'تم تسجيل عملية الشراء.':'Achat enregistré.'));
}
function deleteProjectPurchase(index,itemIndex){
 const p=projects[index],record=p?.purchaseLog?.[itemIndex];if(!record||!confirm((lang==='ar'?'تأكيد حذف عملية الشراء؟':'Confirmer la suppression de cet achat ?')))return;
 const oldQty=Number(p.materialPurchases?.[record.materialKey]||0),old=p.purchaseLog.splice(itemIndex,1)[0];
 p.materialPurchases[record.materialKey]=Math.max(0,oldQty-Number(record.quantity||0));
 if(!save()){p.purchaseLog.splice(itemIndex,0,old);p.materialPurchases[record.materialKey]=oldQty;renderProjects();}
}
function projectBudgetMarkup(p,i){
 const ar=lang==='ar',items=p.items||[],estimated=items.reduce((n,x)=>n+Number(x.summary?.costDA??x.cost?.total??0),0),actual=(p.expenses||[]).reduce((n,x)=>n+Number(x.amountDA||0),0)+(p.purchaseLog||[]).reduce((n,x)=>n+Number(x.amountDA||0),0),budget=Number(p.budgetDA||0),remaining=budget-actual,percent=budget>0?actual/budget*100:null;
 const purchaseRows=(p.purchaseLog||[]).map((x,j)=>'<div class="budget-expense purchase-log-row"><span><b>'+esc(ar?x.labelAr||x.labelFr||'—':x.labelFr||x.labelAr||'—')+'</b> · '+esc(x.date||'')+(x.supplier?' · '+esc(x.supplier):'')+' · '+fmt(x.quantity,x.materialKey&&x.materialKey.startsWith('rebar:')?0:3)+' '+esc(ar?x.unitAr||'':x.unitFr||'')+'</span><b>'+(x.amountDA===null||x.amountDA===undefined?(ar?'السعر غير مسجل':'Prix non renseigné'):fmt(x.amountDA)+' DA')+'</b><button type="button" class="delete" data-purchase-del="'+i+':'+j+'">×</button></div>').join('');
 const expenses=(p.expenses||[]).map((x,j)=>'<div class="budget-expense"><span>'+esc(x.description||'—')+' · '+esc(x.date||'')+'</span><b>'+fmt(x.amountDA)+' DA</b><button type="button" class="delete" data-expense-del="'+i+':'+j+'" aria-label="'+(ar?'حذف المصروف':'Supprimer la dépense')+'">×</button></div>').join('');
 return '<section class="project-budget"><div class="budget-head"><b>'+(ar?'ميزانية المشروع':'Budget du projet')+'</b><div class="budget-actions"><button type="button" class="view" data-budget="'+i+'">'+(ar?'تحديد الميزانية':'Définir le budget')+'</button><button type="button" class="primary" data-expense-add="'+i+'">'+(ar?'إضافة مصروف':'Ajouter dépense')+'</button></div></div><div class="budget-metrics"><div><small>'+(ar?'التكلفة التقديرية المحسوبة':'Coût estimatif calculé')+'</small><b>'+fmt(estimated)+' DA</b></div><div><small>'+(ar?'المصاريف والمشتريات الفعلية':'Dépenses et achats réels')+'</small><b>'+fmt(actual)+' DA</b></div><div><small>'+(ar?'المتبقي من الميزانية':'Budget restant')+'</small><b class="'+(remaining<0?'budget-over':'')+'">'+(budget>0?fmt(remaining)+' DA':(ar?'لم تحدد':'Non défini'))+'</b></div><div><small>'+(ar?'نسبة استهلاك الميزانية':'Consommation du budget')+'</small><b>'+(percent===null?'—':fmt(percent)+'%')+'</b></div></div>'+(budget>0?'<div class="budget-track"><span style="width:'+Math.min(100,Math.max(0,percent))+'%"></span></div>'+(percent>100?'<small class="budget-warning">'+(ar?'تجاوزت المصاريف الميزانية المحددة.':'Les dépenses dépassent le budget défini.')+'</small>':''):'')+'<div class="budget-expenses"><b>'+(ar?'سجل المصاريف':'Registre des dépenses')+'</b>'+(expenses||'<small>'+(ar?'لا توجد مصاريف فعلية مسجلة.':'Aucune dépense enregistrée.')+'</small>')+'</div><div class="budget-expenses"><b>'+(ar?'سجل المشتريات':'Historique des achats')+'</b>'+(purchaseRows||'<small>'+(ar?'لا توجد عمليات شراء مسجلة.':'Aucun achat enregistré.')+'</small>')+'</div>'+((p.purchaseLog||[]).some(x=>x.amountDA===null||x.amountDA===undefined)?'<small class="budget-warning">'+(ar?'بعض المشتريات بلا سعر؛ مجموع المصاريف لا يشملها.':'Certains achats sans prix sont exclus du total des dépenses.')+'</small>':'')+'</section>';
}
function setProjectBudget(index){
 const p=projects[index];if(!p)return;
 const raw=prompt(t('budgetLabel'),p.budgetDA===undefined?'':String(p.budgetDA));if(raw===null)return;
 const amount=Number(raw.replace(',','.'));if(raw.trim()===''||!Number.isFinite(amount)||amount<0){alert(t('budgetInvalid'));return}
 const old=p.budgetDA;p.budgetDA=amount;if(!save()){if(old===undefined)delete p.budgetDA;else p.budgetDA=old;renderProjects();}
}
function addProjectExpense(index){
 const p=projects[index];if(!p)return;
 const description=prompt(t('expenseName'));if(!description||!description.trim())return;
 const raw=prompt(t('expenseAmount'));if(raw===null)return;
 const amount=Number(raw.replace(',','.'));if(raw.trim()===''||!Number.isFinite(amount)||amount<=0){alert(t('budgetInvalid'));return}
 const expense={description:description.trim(),amountDA:amount,date:new Date().toLocaleDateString(lang==='ar'?'ar-DZ':'fr-FR'),createdAt:new Date().toISOString()};
 p.expenses=p.expenses||[];p.expenses.push(expense);if(!save()){p.expenses.pop();renderProjects();return}alert(t('expenseSaved'));
}
function deleteProjectExpense(index,itemIndex){
 const p=projects[index],expense=p?.expenses?.[itemIndex];if(!expense||!confirm(lang==='ar'?'تأكيد حذف هذا المصروف؟':'Confirmer la suppression de cette dépense ?'))return;
 const old=p.expenses.splice(itemIndex,1)[0];if(!save()){p.expenses.splice(itemIndex,0,old);renderProjects();}
}

function showProjectList(){
 activeProjectIndex=null;activeProjectView='details';
 const list=$('#projectListView'),detail=$('#projectDetailView'),library=$('#detailLibraryView');
 if(list)list.hidden=false;if(detail)detail.hidden=true;if(library)library.hidden=true;
}
function renderDetailLibrary(){
 const root=$('#detailLibraryView');if(!root)return;
 const keys=['foundation','column','beam','slab','stair','wall'],labels={foundation:t('detailFoundation'),column:t('detailColumn'),beam:t('detailBeam'),slab:t('detailSlab'),stair:t('detailStair'),wall:t('detailWall')},selected=root.querySelector('#detailLibraryType')?.value||'foundation';
 const diagrams={
 foundation:'<rect x="95" y="65" width="330" height="190" fill="#e8edf3" stroke="#536b83" stroke-width="3"/><g stroke="#b36d36" stroke-width="4">'+Array.from({length:9},(_,i)=>'<path d="M'+(115+i*36)+' 80V240"/>').join('')+Array.from({length:5},(_,i)=>'<path d="M110 '+(95+i*35)+'H410"/>').join('')+'</g><rect x="235" y="125" width="50" height="50" fill="#8ea4ba" stroke="#29445f" stroke-width="3"/><g fill="#1769aa" font-size="17"><text x="260" y="35" text-anchor="middle">L</text><text x="65" y="165">W</text><text x="260" y="295" text-anchor="middle">شبكة سفلية في الاتجاهين</text></g>',
 column:'<rect x="180" y="50" width="160" height="180" fill="#e8edf3" stroke="#536b83" stroke-width="3"/><rect x="205" y="75" width="110" height="130" fill="none" stroke="#b36d36" stroke-width="5"/>'+[[215,85],[305,85],[215,195],[305,195]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="#29445f"/>').join('')+'<g fill="#1769aa" font-size="17"><text x="260" y="30" text-anchor="middle">b</text><text x="140" y="150">h</text><text x="260" y="280" text-anchor="middle">قضبان طولية + كادر + غطاء c</text></g>',
 beam:'<rect x="100" y="60" width="320" height="170" fill="#e8edf3" stroke="#536b83" stroke-width="3"/><rect x="125" y="85" width="270" height="120" fill="none" stroke="#b36d36" stroke-width="5"/>'+[145,375].flatMap(x=>[100,190].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="9" fill="#29445f"/>')).join('')+'<g fill="#1769aa" font-size="17"><text x="260" y="35" text-anchor="middle">b</text><text x="70" y="150">h</text><text x="260" y="280" text-anchor="middle">حديد علوي وسفلي + كادرات</text></g>',
 slab:'<rect x="70" y="115" width="400" height="85" fill="#e8edf3" stroke="#536b83" stroke-width="3"/><g stroke="#b36d36" stroke-width="4"><path d="M85 135H455M85 180H455"/>'+Array.from({length:12},(_,i)=>'<path d="M'+(100+i*31)+' 125V190"/>').join('')+'</g><g fill="#1769aa" font-size="17"><text x="270" y="75" text-anchor="middle">L</text><text x="270" y="250" text-anchor="middle">حديد سفلي وإضافي علوي عند المساند</text></g>',
 stair:'<path d="M75 245H150V205H225V165H300V125H375V85H470" fill="none" stroke="#536b83" stroke-width="18"/><path d="M75 265L470 105M75 280L470 120" fill="none" stroke="#b36d36" stroke-width="5"/><g fill="#1769aa" font-size="17"><text x="270" y="55" text-anchor="middle">حديد رئيسي باتجاه الميل</text><text x="270" y="310" text-anchor="middle">النائمة g · القائمة r · البسطة</text></g>',
 wall:'<rect x="195" y="35" width="150" height="235" fill="#e8edf3" stroke="#536b83" stroke-width="3"/><g stroke="#b36d36" stroke-width="4">'+Array.from({length:6},(_,i)=>'<path d="M'+(215+i*24)+' 50V255"/>').join('')+Array.from({length:9},(_,i)=>'<path d="M205 '+(60+i*23)+'H335"/>').join('')+'</g><g fill="#1769aa" font-size="17"><text x="270" y="20" text-anchor="middle">L</text><text x="155" y="160">H</text><text x="270" y="305" text-anchor="middle">حديد رأسي وأفقي حسب التصميم</text></g>'
 };
 root.innerHTML='<div class="detail-library-head"><button type="button" class="ghost" id="detailLibraryBack">← '+t('detailLibraryBack')+'</button><span class="eyebrow">'+t('detailLibraryTitle')+'</span><h2>'+t('detailLibraryTitle')+'</h2></div><label class="detail-library-select"><span>'+t('detailLibraryChoose')+'</span><select id="detailLibraryType">'+keys.map(k=>'<option value="'+k+'" '+(k===selected?'selected':'')+'>'+labels[k]+'</option>').join('')+'</select></label><div class="detail-library-drawing"><svg viewBox="0 0 540 330" role="img" aria-label="'+labels[selected]+'">'+diagrams[selected]+'</svg></div><p class="detail-library-note">'+t('detailIllustrative')+'</p>';
 root.querySelector('#detailLibraryType')?.addEventListener('change',renderDetailLibrary);
 root.querySelector('#detailLibraryBack')?.addEventListener('click',showProjectList);
}
function showDetailLibrary(){const list=$('#projectListView'),detail=$('#projectDetailView'),library=$('#detailLibraryView');if(list)list.hidden=true;if(detail)detail.hidden=true;if(library)library.hidden=false;renderDetailLibrary();window.scrollTo({top:0,behavior:'smooth'});}
function showProjectDetail(index){
 if(!projects[index])return;
 activeProjectIndex=index;activeProjectView=projects[index].workflowStage||'setup';if(activeProjectView==='setup'&&projects[index].grid?.x?.length&&projects[index].grid?.y?.length)activeProjectView='foundation';renderProjectDetail(index);window.scrollTo({top:0,behavior:'smooth'});
}

function parseGridSpacing(value){
 const raw=String(value||'').trim();
 const decimalComma=raw.includes(';');
 const parts=decimalComma?raw.split(';'):raw.split(/[;,،\s]+/);
 const values=parts.map(part=>Number(decimalComma?part.trim().replace(',','.'):part.trim())).filter((n,i)=>parts[i].trim()!=='');
 return values.length&&values.length<=20&&values.every(n=>Number.isFinite(n)&&n>0&&n<=100)?values:null;
}
function gridAxisLabel(index){
 let n=index+1,label='';
 while(n){const r=(n-1)%26;label=String.fromCharCode(65+r)+label;n=Math.floor((n-1)/26);}
 return label;
}
function projectGridGeometry(g){
 const x=Array.isArray(g?.x)?g.x.map(Number):[],y=Array.isArray(g?.y)?g.y.map(Number):[];
 const columnWidthM=Number(g?.columnWidthM||0),columnLengthM=Number(g?.columnLengthM||0);
 const originX=g?.originX===undefined?columnWidthM/2:Number(g.originX),originY=g?.originY===undefined?columnLengthM/2:Number(g.originY);
 const xPositions=[originX],yPositions=[originY];
 x.forEach(v=>xPositions.push(xPositions[xPositions.length-1]+v));
 y.forEach(v=>yPositions.push(yPositions[yPositions.length-1]+v));
 const xTotal=x.reduce((n,v)=>n+v,0),yTotal=y.reduce((n,v)=>n+v,0);
 return{x,y,columnWidthM,columnLengthM,originX,originY,xPositions,yPositions,xTotal,yTotal,xOuter:xTotal+columnWidthM,yOuter:yTotal+columnLengthM};
}
function projectGridFitsSite(grid,site){
 const geo=projectGridGeometry(grid),siteWidth=Number(site?.width),siteLength=Number(site?.length);
 return Number.isFinite(siteWidth)&&Number.isFinite(siteLength)&&siteWidth>0&&siteLength>0&&geo.xOuter<=siteWidth+1e-7&&geo.yOuter<=siteLength+1e-7;
}
function projectGridMarkup(p){
 const ar=lang==='ar',g=p.grid||{},geo=projectGridGeometry(g),{x,y,columnWidthM,columnLengthM,xPositions,yPositions,xTotal,yTotal,xOuter,yOuter}=geo;
 const has=!!(x.length&&y.length),hasColumns=has&&columnWidthM>0&&columnLengthM>0&&g.columnHeightM>0;
 const planShapes=projectGridLinkedShapes(p,p.items||[],{foundations:'#8b9bb0',column:'#2876b8',beam:'#3c91b8',slab:'#4c9a91',voile:'#6b85b8'}).shapes;
 const siteWidth=Number(p.site?.width)||xOuter,siteLength=Number(p.site?.length)||yOuter;
 const minX=Math.min(0,...planShapes.map(v=>v.x)),maxX=Math.max(siteWidth,xOuter,...planShapes.map(v=>v.x+v.L));
 const minY=Math.min(0,...planShapes.map(v=>v.y)),maxY=Math.max(siteLength,yOuter,...planShapes.map(v=>v.y+v.W));
 const pad=68,scale=Math.min(70,Math.max(28,650/Math.max(maxX-minX||1,maxY-minY||1))),w=Math.max(240,pad*2+(maxX-minX)*scale),h=Math.max(210,pad*2+(maxY-minY)*scale);
 const sx=v=>pad+(v-minX)*scale,sy=v=>pad+(maxY-v)*scale;
 const planItems=planShapes.filter(v=>['foundation','foundationNeck','redress','strip','beam','column','slab'].includes(v.item.gridKind)).map(v=>{const kind=v.item.gridKind,color=kind==='foundation'||kind==='strip'?'#8b9bb0':kind==='foundationNeck'||kind==='column'?'#2876b8':kind==='slab'?'#4c9a91':'#3c91b8',opacity=kind==='slab'?'0.12':kind==='foundation'?'0.58':'0.82',rect='<rect x="'+sx(v.x)+'" y="'+sy(v.y+v.W)+'" width="'+(v.L*scale)+'" height="'+(v.W*scale)+'" fill="'+color+'" fill-opacity="'+opacity+'" stroke="'+color+'" stroke-width="1.5"/>',number=kind==='foundation'?(p.foundationLayout?.foundations||[]).find(f=>Math.abs(Number(f.x)-(v.x+v.L/2))<.015&&Math.abs(Number(f.y)-(v.y+v.W/2))<.015)?.id:null;return rect+(kind==='column'?'<text x="'+sx(v.x+v.L/2)+'" y="'+(sy(v.y+v.W/2)+3)+'" text-anchor="middle" fill="#183451" stroke="none" font-size="9">'+esc(v.item.gridLabel||'')+'</text>':kind==='foundation'&&number?'<text x="'+sx(v.x+v.L/2)+'" y="'+(sy(v.y+v.W/2)+4)+'" text-anchor="middle" fill="#172d44" stroke="none" font-size="13" font-weight="700">'+number+'</text>':'');}).join('');
 const plan=has?'<rect x="'+sx(0)+'" y="'+sy(siteLength)+'" width="'+(siteWidth*scale)+'" height="'+(siteLength*scale)+'" fill="none" stroke="#29445f" stroke-width="2.2"/><rect x="'+sx(0)+'" y="'+sy(yOuter)+'" width="'+(xOuter*scale)+'" height="'+(yOuter*scale)+'" fill="none" stroke="#b18a43" stroke-width="1.6" stroke-dasharray="5 3"/><g stroke="#8da2b8" stroke-width="1.5" fill="none">'+xPositions.map((v,i)=>'<line x1="'+sx(v)+'" y1="'+sy(yOuter)+'" x2="'+sx(v)+'" y2="'+sy(0)+'"/><text x="'+sx(v)+'" y="'+(sy(yOuter)-12)+'" text-anchor="middle" fill="#29445f" stroke="none" font-size="12">'+gridAxisLabel(i)+'</text>').join('')+yPositions.map((v,i)=>'<line x1="'+sx(geo.originX)+'" y1="'+sy(v)+'" x2="'+sx(geo.originX+xTotal)+'" y2="'+sy(v)+'"/><text x="'+(sx(0)-18)+'" y="'+(sy(v)+4)+'" text-anchor="middle" fill="#29445f" stroke="none" font-size="12">'+(i+1)+'</text>').join('')+'</g>'+planItems+
 '<g fill="#16834a" stroke="#16834a" stroke-width="2" font-size="11" font-weight="700">'+
 '<path d="M'+(sx(siteWidth)+8)+' '+sy(siteLength/2)+' h28"/><text x="'+(sx(siteWidth)+39)+'" y="'+(sy(siteLength/2)+4)+'" stroke="none">+X</text>'+
 '<path d="M'+(sx(0)-8)+' '+sy(siteLength/2)+' h-28"/><text x="'+(sx(0)-40)+'" y="'+(sy(siteLength/2)+4)+'" text-anchor="end" stroke="none">−X</text>'+
 '<path d="M'+sx(siteWidth/2)+' '+(sy(siteLength)-8)+' v-28"/><text x="'+sx(siteWidth/2)+'" y="'+(sy(siteLength)-42)+'" text-anchor="middle" stroke="none">+Y · '+(ar?'الواجهة':'Façade')+'</text>'+
 '<path d="M'+sx(siteWidth/2)+' '+(sy(0)+8)+' v28"/><text x="'+sx(siteWidth/2)+'" y="'+(sy(0)+49)+'" text-anchor="middle" stroke="none">−Y · '+(ar?'الخلف':'Arrière')+'</text></g>':'';
 return '<section class="project-grid-setup"><div class="project-grid-heading"><div><span class="eyebrow">'+(ar?'مخطط المبنى':'PLAN DU BÂTIMENT')+'</span><h3>'+t('gridSetupTitle')+'</h3></div>'+(has?'<b class="project-grid-count">'+t('gridColumnsCount')+': '+(x.length+1)*(y.length+1)+'</b>':'')+'</div><div class="project-grid-fields"><label>'+(ar?'طول القطعة الأرضية (م)':'Longueur du terrain (m)')+'<input id="siteLength" type="number" min="0.1" step="0.01" value="'+esc(p.site?.length||'')+'" placeholder="14"></label><label>'+(ar?'عرض القطعة الأرضية (م)':'Largeur du terrain (m)')+'<input id="siteWidth" type="number" min="0.1" step="0.01" value="'+esc(p.site?.width||'')+'" placeholder="10"></label><label>'+(ar?'الواجهة الأمامية ثابتة جهة +Y':'Façade fixe côté +Y')+'<input type="text" value="+Y" readonly></label><label>'+t('gridXSpacing')+'<input id="gridXSpacing" type="text" inputmode="decimal" value="'+esc(x.join(', '))+'" placeholder="3.50, 4.20, 3.80"></label><label>'+t('gridYSpacing')+'<input id="gridYSpacing" type="text" inputmode="decimal" value="'+esc(y.join(', '))+'" placeholder="4.00, 4.00"></label><label>'+t('gridColumnSection')+'<input id="gridColumnSection" type="text" value="'+(g.columnWidthCm?g.columnWidthCm+' × '+g.columnLengthCm:'')+'" placeholder="30 × 30"></label><details class="grid-optional-settings"><summary>'+(ar?'مقاسات القواعد الافتراضية (اختياري)':'Dimensions par défaut des semelles (facultatif)')+'</summary><div class="grid-optional-fields"><label>'+(ar?'طول القاعدة L (م)':'Longueur semelle L (m)')+'<input id="gridFootingL" type="number" min=".05" step=".01" value="'+esc(String(p.foundationLayout?.foundations?.[0]?.L||1.8))+'"></label><label>'+(ar?'عرض القاعدة W (م)':'Largeur semelle W (m)')+'<input id="gridFootingW" type="number" min=".05" step=".01" value="'+esc(String(p.foundationLayout?.foundations?.[0]?.W||1.8))+'"></label><label>'+(ar?'سمك القاعدة H (م)':'Épaisseur semelle H (m)')+'<input id="gridFootingH" type="number" min=".05" step=".01" value="'+esc(String(p.foundationLayout?.foundations?.[0]?.H||.5))+'"></label></div></details></div><small class="project-grid-hint">'+(ar?'عدد القواعد ومواقع مراكزها يُستخرجان تلقائياً من تقاطعات المحاور. يمكنك تعديل كل قاعدة لاحقاً برقمها.':'Le nombre et les centres des semelles sont générés depuis les intersections des axes. Modifiez ensuite chaque semelle par numéro.')+'</small><small class="project-grid-hint">'+t('gridSpacingHint')+'</small><div class="project-grid-actions"><button type="button" class="primary" data-grid-save>'+t('gridSave')+'</button>'+(has?'<button type="button" class="ghost" data-grid-clear>'+t('gridClear')+'</button>':'')+'</div>'+(has?'<div class="project-grid-plan"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+(ar?'مخطط المحاور: +X يمين، −X يسار، +Y أعلى عند الواجهة، −Y أسفل عند الخلفية':'Axes : +X droite, −X gauche, +Y en haut côté façade, −Y en bas côté arrière')+'">'+plan+'</svg><div class="project-grid-directions">'+(ar?'<b>اتجاه المحاور:</b> +X يمين · −X يسار · +Y الواجهة الأمامية · −Y الخلفية':'<b>Axes :</b> +X droite · −X gauche · +Y façade avant · −Y arrière')+'</div><div class="project-grid-dimensions">'+(ar?'العرض الإجمالي على محور X':'Largeur totale sur X')+': <b>'+fmt(xOuter)+' م</b> · '+(ar?'الطول الإجمالي على محور Y':'Longueur totale sur Y')+': <b>'+fmt(yOuter)+' م</b> · '+(ar?'مقطع العمود':'Section')+': <b>'+fmt(g.columnWidthCm,0)+' × '+fmt(g.columnLengthCm,0)+' سم</b></div></div>':'<p class="project-grid-empty">'+t('gridNotSet')+'</p>')+'</section>';
}

function foundationNumberList(raw,maxId){
 const text=String(raw||'').trim();if(!text)return null;
 const parts=text.includes('-')?text.split('-'):text.split(/[.,،;؛\s]+/).filter(Boolean);
 const ids=parts.map(v=>Number(v));
 if(!ids.length||ids.some(n=>!Number.isInteger(n)||n<1||n>maxId)||new Set(ids).size!==ids.length)return null;
 return ids;
}
function projectFoundationAxis(f,key){
 const direct=Number(f?.[key]);
 if(f?.[key]!==null&&f?.[key]!==undefined&&Number.isFinite(direct))return direct;
 const center=Number(f?.[key==='axisX'?'x':'y']),offset=Number(f?.[key==='axisX'?'offsetX':'offsetY']||0);
 return Number.isFinite(center)?center-offset:NaN;
}
function projectFoundationSideIds(foundations,side){
 const axis=side==='A'||side==='B'?'axisY':'axisX',values=(foundations||[]).map(f=>projectFoundationAxis(f,axis)).filter(Number.isFinite);
 if(!values.length)return[];
 const edge=(side==='A'||side==='C')?Math.max(...values):Math.min(...values);
 return(foundations||[]).filter(f=>Math.abs(projectFoundationAxis(f,axis)-edge)<=1e-5).map(f=>Number(f.id));
}
function projectMoveFoundationSide(foundations,side,siteW,siteL){
 const ids=projectFoundationSideIds(foundations,side),selected=new Set(ids),invalid=[],next=(foundations||[]).map(f=>{
  if(!selected.has(Number(f.id)))return f;
  const axisX=projectFoundationAxis(f,'axisX'),axisY=projectFoundationAxis(f,'axisY'),L=Number(f.L),W=Number(f.W);
  if(![axisX,axisY,L,W,siteW,siteL].every(Number.isFinite)||L<=0||W<=0){invalid.push(Number(f.id));return f;}
  let x=Number(f.x),y=Number(f.y);
  if(side==='A')y=siteL-W/2;
  if(side==='B')y=W/2;
  if(side==='C')x=siteW-L/2;
  if(side==='D')x=L/2;
  const e=1e-7;
  if(x-L/2< -e||x+L/2>siteW+e||y-W/2< -e||y+W/2>siteL+e||axisX<x-L/2-e||axisX>x+L/2+e||axisY<y-W/2-e||axisY>y+W/2+e){invalid.push(Number(f.id));return f;}
  return{...f,axisX,axisY,x,y,offsetX:x-axisX,offsetY:y-axisY,positionMode:(Math.abs(x-axisX)>1e-8||Math.abs(y-axisY)>1e-8)?'eccentric':'centered',boundary:'inside'};
 });
 return{foundations:next,ids,invalid};
}
function projectOppositeFoundationPairs(foundations,side,tolerance=.05){
 const opposite={A:'B',B:'A',C:'D',D:'C'}[side];
 if(!opposite)return{pairs:[],error:'invalid-side'};
 const idsA=projectFoundationSideIds(foundations,side),idsB=projectFoundationSideIds(foundations,opposite);
 if(!idsA.length||idsA.length!==idsB.length)return{pairs:[],error:'count-mismatch'};
 const axis=side==='A'||side==='B'?'axisX':'axisY';
 const left=idsA.map(id=>(foundations||[]).find(f=>Number(f.id)===id)).sort((a,b)=>projectFoundationAxis(a,axis)-projectFoundationAxis(b,axis));
 const right=idsB.map(id=>(foundations||[]).find(f=>Number(f.id)===id));
 const pairs=[],used=new Set();
 for(const a of left){
  const coordinate=projectFoundationAxis(a,axis);
  const candidates=right.filter(b=>!used.has(Number(b.id))).map(b=>({b,d:Math.abs(projectFoundationAxis(b,axis)-coordinate)})).sort((x,y)=>x.d-y.d);
  if(!candidates.length||candidates[0].d>tolerance)return{pairs:[],error:'axis-mismatch'};
  const b=candidates[0].b;
  if(Math.abs(Number(a.H)-Number(b.H))>1e-6)return{pairs:[],error:'level-mismatch'};
  used.add(Number(b.id));pairs.push([Number(a.id),Number(b.id)]);
 }
 return{pairs,error:null};
}
function projectFoundationNumberMarkup(p){
 const ar=lang==='ar',layout=p.foundationLayout||{foundations:[],connections:[]},items=layout.foundations||[],siteW=Number(p.site?.width)||10,siteL=Number(p.site?.length)||14;
 const fields=items.map(f=>{const r=f.reinforcement||{},done=r.calculated===true;return '<details class="foundation-number-card"><summary><strong>#'+f.id+'</strong><span>L '+fmt(f.L)+' × W '+fmt(f.W)+' × H '+fmt(f.H)+' م</span><small>'+(done?'✓ '+(ar?'التسليح محسوب':'Acier calculé'):(ar?'عرض / تعديل بيانات القاعدة':'Voir / modifier'))+'</small></summary><div class="foundation-number-row"><label>X <input type="number" step="0.01" id="fn-x-'+f.id+'" value="'+(Number.isFinite(f.x)?esc(String(f.x)):'')+'" readonly aria-label="X مركز القاعدة من المحاور"></label><label>Y <input type="number" step="0.01" id="fn-y-'+f.id+'" value="'+(Number.isFinite(f.y)?esc(String(f.y)):'')+'" readonly aria-label="Y مركز القاعدة من المحاور"></label><label>L <input type="number" step="0.01" id="fn-l-'+f.id+'" value="'+esc(String(f.L))+'"></label><label>W <input type="number" step="0.01" id="fn-w-'+f.id+'" value="'+esc(String(f.W))+'"></label><label>H <input type="number" step="0.01" id="fn-h-'+f.id+'" value="'+esc(String(f.H))+'"></label><label>'+(ar?'إزاحة X (م)':'Décalage X (m)')+' <input type="number" step="0.01" id="fn-ox-'+f.id+'" value="'+esc(String(Number(f.offsetX||0)))+'"></label><label>'+(ar?'إزاحة Y (م)':'Décalage Y (m)')+' <input type="number" step="0.01" id="fn-oy-'+f.id+'" value="'+esc(String(Number(f.offsetY||0)))+'"></label><small>'+(ar?'العمود يبقى على المحور؛ الإزاحة تحرك القاعدة فقط.':'Le poteau reste sur l’axe ; seul le massif est décalé.')+'</small><small>'+(ar?'مركز القاعدة من تقاطع المحاور: '+esc(f.axisLabel||''):'Centre calculé depuis les axes: '+esc(f.axisLabel||''))+'</small><small>'+(ar?'خرسانة القاعدة: ':'Béton semelle: ')+fmt(Number(f.L)*Number(f.W)*Number(f.H))+' m³</small><div class="foundation-rebar-fields"><b>'+(ar?'تسليح القاعدة حسب الإعداد الموحد':'Armatures selon le réglage commun')+'</b><small>'+(ar?'القطر ونوع الشبكة يُحددان مرة واحدة لجميع القواعد من أعلى الصفحة.':'Le diamètre et le type de nappes sont définis une seule fois pour toutes les semelles.')+'</small>'+(done?'<div class="foundation-rebar-result"><small>'+(ar?'الحديد المحسوب إجمالاً: ':'Acier total calculé : ')+fmt(r.weightKg,2)+' kg · '+fmt(r.stockBars,0)+' '+(ar?'قضيب شراء بطول 12م':'barres commerciales de 12m')+'</small>'+(r.rows||[]).map(row=>'<small>'+(row.direction==='gridX'?(ar?'قضبان موازية لمحور X: ':'Barres parallèles à X : '):(ar?'قضبان موازية لمحور Y: ':'Barres parallèles à Y : '))+fmt(row.qty,0)+' × '+fmt(row.installedLength,2)+' m'+(row.cutLengths?.length>1?' · '+row.cutLengths.map(v=>fmt(v,2)+' m').join(' + '):'')+'</small>').join('')+'</div>':'<small>'+(ar?'لم يُحسب التسليح بعد':'Armatures non calculées')+'</small>')+'</div></div></details>';}).join('');
 const maxId=items.reduce((n,f)=>Math.max(n,Number(f.id)||0),0);
 const svgW=720,svgH=Math.max(460,Math.ceil(svgW*Math.max(.1,siteL)/Math.max(.1,siteW))),pad=42,minX=Math.min(0,...items.filter(f=>Number.isFinite(f.x)).map(f=>f.x-f.L/2)),maxX=Math.max(siteW,...items.filter(f=>Number.isFinite(f.x)).map(f=>f.x+f.L/2)),minY=Math.min(0,...items.filter(f=>Number.isFinite(f.y)).map(f=>f.y-f.W/2)),maxY=Math.max(siteL,...items.filter(f=>Number.isFinite(f.y)).map(f=>f.y+f.W/2)),scale=Math.min((svgW-2*pad)/Math.max(.1,maxX-minX),(svgH-2*pad)/Math.max(.1,maxY-minY)),ox=pad-minX*scale,oy=pad-minY*scale;
 const px=x=>ox+x*scale,py=y=>svgH-oy-y*scale;
 const gridGeometry=projectGridGeometry(p.grid||{}),axisLines='<g stroke="#8ca0b5" stroke-width="1.4" stroke-dasharray="5 4" fill="none">'+gridGeometry.xPositions.map((v,i)=>'<line x1="'+px(v)+'" y1="'+py(siteL)+'" x2="'+px(v)+'" y2="'+py(0)+'"/><text x="'+px(v)+'" y="'+(py(siteL)-9)+'" text-anchor="middle" fill="#29445f" stroke="none" font-size="12">'+gridAxisLabel(i)+'</text>').join('')+gridGeometry.yPositions.map((v,i)=>'<line x1="'+px(0)+'" y1="'+py(v)+'" x2="'+px(siteW)+'" y2="'+py(v)+'"/><text x="'+(px(0)-12)+'" y="'+(py(v)+4)+'" text-anchor="end" fill="#29445f" stroke="none" font-size="12">'+(i+1)+'</text>').join('')+'</g>';
 const connectionShapes=(layout.connections||[]).map(c=>{const points=c.ids.map(id=>items.find(f=>f.id===id)).filter(f=>f&&Number.isFinite(f.x)&&Number.isFinite(f.y));if(points.length<2)return '';let out='';for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],ax=c.type==='tieBeam'?(Number.isFinite(Number(a.axisX))?Number(a.axisX):Number(a.x)):Number(a.x),ay=c.type==='tieBeam'?(Number.isFinite(Number(a.axisY))?Number(a.axisY):Number(a.y)):Number(a.y),bx=c.type==='tieBeam'?(Number.isFinite(Number(b.axisX))?Number(b.axisX):Number(b.x)):Number(b.x),by=c.type==='tieBeam'?(Number.isFinite(Number(b.axisY))?Number(b.axisY):Number(b.y)):Number(b.y),dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);if(!len)continue;const section=c.type==='tieBeam'?projectTieBeamSection(p,a,b):null;if(c.type==='tieBeam'&&!section)continue;const trim=c.type==='tieBeam'?Math.abs(dx/len)*section.length/2+Math.abs(dy/len)*section.width/2:0;if(len<=1e-7)continue;const ux=dx/len,uy=dy/len,sx0=ax-ux*trim,sy0=ay-uy*trim,ex0=bx+ux*trim,ey0=by+uy*trim,w=Number(c.width)||0.3,nx=-uy*w/2,ny=ux*w/2;const pts=[[sx0+nx,sy0+ny],[ex0+nx,ey0+ny],[ex0-nx,ey0-ny],[sx0-nx,sy0-ny]].map(v=>px(v[0])+','+py(v[1])).join(' ');out+='<polygon points="'+pts+'" fill="'+(c.type==='strip'?'#9aa8b8':'#d69a42')+'" fill-opacity=".65" stroke="'+(c.type==='strip'?'#657b93':'#a76e19')+'" stroke-width="1.5"/>'+(c.type==='tieBeam'?'<text x="'+px((sx0+ex0)/2)+'" y="'+py((sy0+ey0)/2)+'" text-anchor="middle" font-size="10" font-weight="700" fill="#74480c">'+Math.round(Number(c.width)*100)+'×'+Math.round(Number(c.height)*100)+' cm</text>':'');}return out;}).join('');
 const footingShapes=items.filter(f=>Number.isFinite(f.x)&&Number.isFinite(f.y)).map(f=>{const x=f.x-f.L/2,y=f.y-f.W/2,inside=x>=-1e-7&&y>=-1e-7&&x+f.L<=siteW+1e-7&&y+f.W<=siteL+1e-7,axisX=Number.isFinite(Number(f.axisX))?Number(f.axisX):Number(f.x)-Number(f.offsetX||0),axisY=Number.isFinite(Number(f.axisY))?Number(f.axisY):Number(f.y)-Number(f.offsetY||0);return '<g data-foundation-drag="'+f.id+'" data-foundation-axis-x="'+axisX+'" data-foundation-axis-y="'+axisY+'" style="cursor:grab;touch-action:none"><rect x="'+px(x)+'" y="'+py(y+f.W)+'" width="'+(f.L*scale)+'" height="'+(f.W*scale)+'" fill="'+(inside?'#7894b1':'#d97757')+'" fill-opacity=".55" stroke="'+(inside?'#355c82':'#b8432c')+'" stroke-width="2"/><text x="'+px(f.x)+'" y="'+(py(f.y)+4)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#172d44" pointer-events="none">'+f.id+'</text></g>';}).join('');
 const connected=(layout.connections||[]).map(c=>(c.ids||[]).slice(0,-1).map((id,i)=>'<div class="foundation-number-connection">'+esc(String(id)+' – '+String(c.ids[i+1]))+' · '+(c.type==='strip'?(ar?'أساس شريطي':'Semelle filante'):(ar?'عارضة ربط':'Longrine'))+(c.type==='tieBeam'?' · '+(ar?'المقطع':'Section')+' '+Math.round(Number(c.width)*100)+' × '+Math.round(Number(c.height)*100)+' cm':'')+'</div>').join('')).join('');
 const pairRows=(layout.connections||[]).flatMap(c=>(c.ids||[]).slice(0,-1).map((id,i)=>({a:id,b:c.ids[i+1]})));
 if(!pairRows.length)pairRows.push({a:'',b:''});
 const connectionRows=pairRows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td><input class="fn-pair-a" type="number" min="1" step="1" value="'+r.a+'" placeholder="1"></td><td><input class="fn-pair-b" type="number" min="1" step="1" value="'+r.b+'" placeholder="2"></td><td><button type="button" class="fn-remove-pair">×</button></td></tr>').join('');
 const settings=layout.rebarSettings||{diameterMm:12,mesh:'bottom'};
 return '<section class="project-grid-setup foundation-number-panel"><div class="project-grid-heading"><div><span class="eyebrow">'+(ar?'نظام القواعد المرقمة':'FONDATIONS NUMÉROTÉES')+'</span><h3>'+(ar?'إدارة القواعد حسب الرقم':'Gestion par numéro')+'</h3></div><b>'+items.length+' '+(ar?'قاعدة':'fondations')+'</b></div><p>'+(ar?'تُستخرج مواقع مراكز القواعد تلقائياً من تقاطعات المحاور في الصفحة الأولى. يمكنك تعديل أبعاد كل قاعدة حسب رقمها، ثم تحديد الحدود والربط.':'Les centres sont générés depuis les intersections des axes de la première page. Modifiez chaque semelle par numéro, puis définissez limites et liaisons.')+'</p><details class="foundation-number-tools foundation-rebar-tools"><summary>⚙ <b>'+(ar?'تسليح القواعد':'Armatures des semelles')+'</b><small>'+(ar?'إعداد موحّد اختياري':'Réglage commun facultatif')+'</small></summary><div class="foundation-rebar-fields foundation-global-rebar"><h4>'+(ar?'إعداد موحّد لتسليح جميع القواعد':'Réglage commun des armatures')+'</h4><label>'+(ar?'قطر الحديد الموحد لكل القواعد':'Diamètre unique pour toutes les semelles')+' <select id="fn-global-diameter">'+[8,10,12,14,16,20].map(d=>'<option value="'+d+'"'+(Number(settings.diameterMm||12)===d?' selected':'')+'>'+d+' mm</option>').join('')+'</select></label><label>'+(ar?'نوع التسليح':'Type de ferraillage')+' <select id="fn-global-mesh"><option value="bottom"'+(settings.mesh!=='top-bottom'?' selected':'')+'>'+(ar?'شبكة سفلية فقط':'Nappe inférieure seule')+'</option><option value="top-bottom"'+(settings.mesh==='top-bottom'?' selected':'')+'>'+(ar?'شبكة علوية وسفلية':'Nappes supérieure et inférieure')+'</option></select></label><small>'+(ar?'التباعد 15 سم في الاتجاهين. خصم 2.5 سم من كل جهة، وثنية 20 سم عند كل طرف.':'Espacement 15 cm dans les deux directions. Enrobage : 2,5 cm par côté ; crochet de 20 cm à chaque extrémité.')+'</small><button type="button" class="primary" data-foundation-rebar-all>'+(ar?'احسب تسليح جميع القواعد':'Calculer toutes les semelles')+'</button></div></details><details class="foundation-number-tools"><summary>＋ <b>'+(ar?'تحديد حدود القواعد':'Définir les limites')+'</b><small>'+(ar?'تطبيق حسب أرقام القواعد':'Appliquer par numéros')+'</small></summary><div class="foundation-number-boundary"><label>'+(ar?'أرقام القواعد (مثال 1.2.3.4)':'Numéros (ex. 1.2.3.4)')+'<input id="fn-boundary-ids" type="text" placeholder="1.2.3.4"></label><label>'+(ar?'حالة حدود القطعة':'Limites')+'<select id="fn-boundary-mode"><option value="inside">'+(ar?'لا تخرج خارج الحدود':'Rester dans les limites')+'</option><option value="outsideXMin">−X</option><option value="outsideXMax">+X</option><option value="outsideYMin">−Y</option><option value="outsideYMax">+Y</option><option value="outsideXMin,outsideYMin">−X و−Y</option><option value="outsideXMin,outsideYMax">−X و+Y</option><option value="outsideXMax,outsideYMin">+X و−Y</option><option value="outsideXMax,outsideYMax">+X و+Y</option><option value="outsideAll">'+(ar?'تتجاوز من جميع الجهات':'Dépasser tous les côtés')+'</option></select></label><button type="button" class="ghost" data-foundation-boundary>'+(ar?'تطبيق على الأرقام':'Appliquer aux numéros')+'</button></div></details><p class="foundation-drag-hint">'+(ar?'اسحب القاعدة مباشرة من الرسم وضعها على الحد المطلوب. يبقى العمود ثابتاً على محوره. بعد الانتهاء اضغط «حفظ المواقع والربط».':'Glissez chaque semelle sur le plan jusqu’à la limite souhaitée. Le poteau reste fixe sur son axe. Cliquez ensuite sur « Enregistrer positions et liaisons ».')+'</p><details class="foundation-number-tools foundation-connect-tools"><summary>↔ <b>'+(ar?'ربط القواعد بالأرقام':'Lier les fondations par numéros')+'</b><small>'+(ar?'مثال: 1 مع 2، و3 مع 4':'Exemple : 1 avec 2, puis 3 avec 4')+'</small></summary><div class="foundation-number-connect"><div class="fn-pairs-wrap"><b>'+(ar?'جدول ربط القواعد':'Tableau des liaisons')+'</b><table class="fn-pairs-table"><thead><tr><th>#</th><th>'+(ar?'القاعدة الأولى':'Fondation 1')+'</th><th>'+(ar?'القاعدة الثانية':'Fondation 2')+'</th><th></th></tr></thead><tbody id="fn-pairs-body">'+connectionRows+'</tbody></table><button type="button" class="ghost" data-foundation-add-row>＋ '+(ar?'إضافة سطر':'Ajouter une ligne')+'</button><div class="foundation-number-boundary"><label>'+(ar?'أرقام القواعد بالترتيب لإنشاء قاعدة مستمرة':'Numéros ordonnés pour la semelle continue')+'<input id="fn-strip-ids" type="text" placeholder="1.2.3.4"></label><button type="button" class="ghost" data-foundation-strip-add>'+(ar?'إنشاء قاعدة مستمرة للقواعد المختارة':'Créer une semelle continue')+'</button><small>'+(ar?'اكتب الأرقام حسب مسار القاعدة؛ تبقى القواعد المنفردة ظاهرة ويُرسم الربط المستمر بينها.':'Saisissez les numéros dans l’ordre du tracé ; les semelles isolées restent visibles.')+'</small></div></div><label>'+(ar?'نوع الربط':'Type')+'<select id="fn-connect-type"><option value="strip">'+(ar?'أساس شريطي مستمر':'Semelle filante continue')+'</option><option value="tieBeam">'+(ar?'عارضة ربط بين القواعد':'Longrine entre semelles')+'</option></select></label><label>'+(ar?'العرض (م)':'Largeur (m)')+'<input id="fn-connect-width" type="number" min=".05" step=".01" value=".3"></label><label>'+(ar?'الارتفاع (م)':'Hauteur (m)')+'<input id="fn-connect-height" type="number" min=".05" step=".01" value=".4"></label><button type="button" class="ghost" data-foundation-connect>'+(ar?'＋ إضافة الربط':'＋ Ajouter la liaison')+'</button></div></details><details class="foundation-number-tools foundation-edit-tools"><summary>✎ <b>'+(ar?'تعديل أبعاد القواعد عند الحاجة':'Modifier les dimensions si nécessaire')+'</b><small>'+(ar?'قائمة اختيارية ومطوية':'Liste facultative, repliée')+'</small></summary><div class="foundation-number-rows">'+(fields||'<p>'+(ar?'لم تُنشأ قواعد بعد.':'Aucune fondation créée.')+'</p>')+'</div></details><div class="project-grid-actions"><button type="button" class="primary" data-foundation-layout-save>'+(ar?'حفظ المواقع والربط':'Enregistrer positions et liaisons')+'</button></div>'+connected+'<div class="project-grid-plan"><svg data-foundation-plan-svg data-plan-scale="'+scale+'" data-plan-ox="'+ox+'" data-plan-oy="'+oy+'" data-plan-height="'+svgH+'" viewBox="0 0 '+svgW+' '+svgH+'" role="img" aria-label="Plan interactif des semelles numérotées"><defs><clipPath id="foundation-site-clip"><rect x="'+px(0)+'" y="'+py(siteL)+'" width="'+(siteW*scale)+'" height="'+(siteL*scale)+'"/></clipPath></defs><rect x="'+px(0)+'" y="'+py(siteL)+'" width="'+(siteW*scale)+'" height="'+(siteL*scale)+'" fill="none" stroke="#29445f" stroke-width="2.5"/>'+axisLines.replace('<g stroke=','<g clip-path="url(#foundation-site-clip)" stroke=')+connectionShapes+footingShapes+'<line data-foundation-guide visibility="hidden" stroke="#e08a19" stroke-width="2.5" stroke-dasharray="6 4" pointer-events="none"/>'+'<text x="'+px(siteW/2)+'" y="'+(py(siteL)+22)+'" text-anchor="middle" font-size="12" fill="#16834a">+Y · '+(ar?'الواجهة':'Façade')+'</text><text x="'+px(siteW/2)+'" y="'+(py(0)+22)+'" text-anchor="middle" font-size="12" fill="#16834a">−Y · '+(ar?'الخلف':'Arrière')+'</text></svg></div></section>';
}

function projectTieBeamSection(p,a,b){
 const g=p.grid||{},layout=p.foundationLayout||{};
 const length=Number(g.columnWidthM||layout.columnWidthM||a.columnWidthM||b.columnWidthM),width=Number(g.columnLengthM||layout.columnLengthM||a.columnLengthM||b.columnLengthM);
 return length>0&&width>0?{length,width}:null;
}
function projectGridLinkedShapes(p,items,colors){
 const result=[],linkedItems=new Set(),g=p.grid;
 // Numbered footing layout is independent of the optional axis grid.
 const numbered=p.foundationLayout?.foundations||[];
 for(const f of numbered){const x=Number(f.x),y=Number(f.y),L=Number(f.L),W=Number(f.W),H=Number(f.H);if(![x,y,L,W,H].every(Number.isFinite)||L<=0||W<=0||H<=0)continue;const item={tool:'foundations',stage:'numberedFooting',details:{foundationType:'isolated',count:1,length:L,width:W,height:H},gridGenerated:true,gridKind:'foundation',gridLabel:'F'+f.id,foundationNumber:f.id,boundary:f.boundary,axisX:Number.isFinite(Number(f.axisX))?Number(f.axisX):x,axisY:Number.isFinite(Number(f.axisY))?Number(f.axisY):y};result.push({item,sourceItem:null,index:-1,x:x-L/2,y:y-W/2,z:-H,L,W,H,color:colors.foundations||'#8b9bb0'});}
 const numberedById=new Map(numbered.map(f=>[Number(f.id),f]));
 for(const connection of (p.foundationLayout?.connections||[])){const ids=connection.ids||[],width=Number(connection.width),height=Number(connection.height);if(!(width>0&&height>0)||ids.length<2)continue;for(let i=0;i<ids.length-1;i++){const a=numberedById.get(Number(ids[i])),b=numberedById.get(Number(ids[i+1]));if(!a||!b||![a.x,a.y,a.H,b.x,b.y,b.H].every(Number.isFinite)||Math.abs(Number(a.H)-Number(b.H))>1e-6)continue;const type=connection.type==='strip'?'strip':'beam',ax=type==='beam'?(Number.isFinite(Number(a.axisX))?Number(a.axisX):Number(a.x)):Number(a.x),ay=type==='beam'?(Number.isFinite(Number(a.axisY))?Number(a.axisY):Number(a.y)):Number(a.y),bx=type==='beam'?(Number.isFinite(Number(b.axisX))?Number(b.axisX):Number(b.x)):Number(b.x),by=type==='beam'?(Number.isFinite(Number(b.axisY))?Number(b.axisY):Number(b.y)):Number(b.y),dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);if(length<=1e-7)continue;const rotation=Math.atan2(dy,dx),section=type==='beam'?projectTieBeamSection(p,a,b):null;if(type==='beam'&&!section)continue;const trimA=type==='beam'?Math.abs(dx/length)*section.length/2+Math.abs(dy/length)*section.width/2:0,trimB=trimA,beamLength=type==='beam'?length+trimA+trimB:length;if(beamLength<=1e-7)continue;const sx0=ax-(dx/length)*trimA,sy0=ay-(dy/length)*trimA,ex0=bx+(dx/length)*trimB,ey0=by+(dy/length)*trimB,cx=(sx0+ex0)/2,cy=(sy0+ey0)/2,footingBottomZ=-Number(a.H),item={tool:type==='strip'?'foundations':'beam',stage:type==='strip'?'numberedStrip':'numberedTieBeam',details:{elementStage:'numberedTieBeam',foundationType:type==='strip'?'strip':'isolated',length:beamLength,width,height,count:1},gridGenerated:true,gridKind:type,gridLabel:(type==='strip'?'SF':'TB')+' '+ids[i]+'–'+ids[i+1],connectionNumbers:[ids[i],ids[i+1]]};result.push({item,sourceItem:null,index:-1,x:cx-beamLength/2,y:cy-width/2,z:footingBottomZ,L:beamLength,W:width,H:height,rotation,color:type==='strip'?(colors.foundations||'#8b9bb0'):(colors.beam||'#3c91b8')});}}
 if(!g||!Array.isArray(g.x)||!Array.isArray(g.y)||!g.x.length||!g.y.length)return{shapes:result,linkedItems,beamStageLinks:{},beamsLinked:false,sideEccentricLinked:false,centralFootingsLinked:false,redressLinked:false,rearStripLinked:false,groundColumnsLinked:false,upperColumnLinks:{},slabLinks:{},rearVoileLinked:false};
 const geometry=projectGridGeometry(g),xs=geometry.xPositions,ys=geometry.yPositions;
 const nodes=xs.flatMap((x,i)=>ys.map((y,j)=>({x,y,label:gridAxisLabel(i)+'-'+(j+1),i,j})));
 const Lc=Number(g.columnWidthM),Wc=Number(g.columnLengthM),Hc=Number(g.columnHeightM);
 
 const roleItems=role=>items.filter(x=>x.position?.modelRole===role),countOf=item=>Math.max(0,Math.floor(Number(item.details?.count||1)));
 const sideGroup=roleItems('sideEccentric'),centralGroup=roleItems('centralFooting');
 // Every footing is fitted to the real property rectangle. The column stays on its grid axis;
 // only the footing footprint is shifted inward, independently on X and Y (including corners).
 const siteX=Number(p.site?.width)||geometry.xOuter,siteY=Number(p.site?.length)||geometry.yOuter;
 const footingAt=(cx,cy,L,W,requiredX=Lc,requiredY=Wc,permission={})=>{
  const e=1e-7;
  if(!(L>0&&W>0&&siteX>0&&siteY>0&&requiredX>0&&requiredY>0))return null;
  // Keep the column/neck on its saved grid axis. The user may explicitly allow the footing
  // footprint to cross any selected property edge; unselected edges are shifted inward.
  if(cx-requiredX/2 < -e||cx+requiredX/2 > siteX+e||cy-requiredY/2 < -e||cy+requiredY/2 > siteY+e)return null;
  let x=cx-L/2,y=cy-W/2;
  if(x<0&&!permission.allowOutsideXMin)x=0;
  if(x+L>siteX&&!permission.allowOutsideXMax)x=siteX-L;
  if(y<0&&!permission.allowOutsideYMin)y=0;
  if(y+W>siteY&&!permission.allowOutsideYMax)y=siteY-W;
  if((x< -e&&!permission.allowOutsideXMin)||(x+L>siteX+e&&!permission.allowOutsideXMax)||(y< -e&&!permission.allowOutsideYMin)||(y+W>siteY+e&&!permission.allowOutsideYMax))return null;
  if(cx<x-e||cx>x+L+e||cy<y-e||cy>y+W+e)return null;
  return{x,y};
 };
 const legacySideNodes=[...ys.map((y,j)=>({x:xs[0],y,j,i:0,side:'L'})),...ys.map((y,j)=>({x:xs[xs.length-1],y,j,i:xs.length-1,side:'R'}))];
 const perimeterNodes=nodes.filter(n=>n.i===0||n.i===xs.length-1||n.j===0||n.j===ys.length-1).map(n=>({...n,side:n.i===0?'L':n.i===xs.length-1?'R':n.j===0?'B':'F'}));
 const fullPerimeter=sideGroup.reduce((n,x)=>n+countOf(x),0)===perimeterNodes.length;
 const sideNodes=fullPerimeter?perimeterNodes:legacySideNodes;
 const centralNodes=fullPerimeter?xs.slice(1,-1).flatMap((x,k)=>ys.slice(1,-1).map((y,j)=>({x,y,i:k+1,j:j+1}))):xs.slice(1,-1).flatMap((x,k)=>ys.map((y,j)=>({x,y,i:k+1,j})));
 let sideLinked=sideGroup.length>0&&sideGroup.reduce((n,x)=>n+countOf(x),0)===sideNodes.length;
 let centralLinked=centralGroup.length>0&&centralGroup.reduce((n,x)=>n+countOf(x),0)===centralNodes.length;
 if(sideLinked){
  let k=0;const pending=[];
  for(const item of sideGroup){const d=item.details||{},L=Number(d.length),W=Number(d.width),H=Number(d.height);if(!(L>0&&W>0&&H>0)){sideLinked=false;break;}
   for(let q=0;q<countOf(item);q++){const n=sideNodes[k++],rect=footingAt(n.x,n.y,L,W,Math.max(Lc,Number(d.foundationColumnLength)||0),Math.max(Wc,Number(d.foundationColumnWidth)||0),item.position||{});if(!rect){sideLinked=false;break;}
    pending.push({item:{...item,gridGenerated:true,gridKind:'foundation',gridLabel:gridAxisLabel(n.i)+'-'+(n.j+1)+' · E'+n.side},sourceItem:item,index:items.indexOf(item),x:rect.x,y:rect.y,z:-H,L,W,H,color:colors.foundations,side:n.side,axisIndex:n.j,i:n.i,j:n.j,columnX:n.x,columnY:n.y});
   }if(!sideLinked)break;
  }
  if(sideLinked){result.push(...pending);sideGroup.forEach(item=>linkedItems.add(item));}
 }
 if(centralLinked){
  let k=0;const pending=[];
  for(const item of centralGroup){const d=item.details||{},L=Number(d.length),W=Number(d.width),H=Number(d.height);if(!(L>0&&W>0&&H>0)){centralLinked=false;break;}
   for(let q=0;q<countOf(item);q++){const n=centralNodes[k++],rect=footingAt(n.x,n.y,L,W,Math.max(Lc,Number(d.foundationColumnLength)||0),Math.max(Wc,Number(d.foundationColumnWidth)||0),item.position||{});if(!rect){centralLinked=false;break;}
    pending.push({item:{...item,gridGenerated:true,gridKind:'foundation',gridLabel:gridAxisLabel(n.i)+'-'+(n.j+1)+' · C'},sourceItem:item,index:items.indexOf(item),x:rect.x,y:rect.y,z:-H,L,W,H,color:colors.foundations,axisIndex:n.j,centralIndex:n.i,i:n.i,j:n.j,columnX:n.x,columnY:n.y});
   }if(!centralLinked)break;
  }
  if(centralLinked){result.push(...pending);centralGroup.forEach(item=>linkedItems.add(item));}
 }
 // Foundation necks (Dé de fondation) use the saved foundation-column fields from the same footing calculation.
 const footingShapes=result.filter(s=>s.item.gridKind==='foundation'&&(s.side||s.centralIndex!==undefined));
 const neckShapes=[];
 for(const footing of footingShapes){
  const d=footing.sourceItem?.details||{};
  const neckL=Number(d.foundationColumnLength),neckW=Number(d.foundationColumnWidth),neckH=Number(d.foundationColumnHeight);
  if(!(neckL>0&&neckW>0&&neckH>0))continue;
  const neck={item:{...footing.item,gridGenerated:true,gridKind:'foundationNeck',gridLabel:footing.item.gridLabel},sourceItem:footing.sourceItem,index:footing.index,x:footing.columnX-neckL/2,y:footing.columnY-neckW/2,z:footing.z+footing.H,L:neckL,W:neckW,H:neckH,color:colors.column,columnX:footing.columnX,columnY:footing.columnY};
  result.push(neck);neckShapes.push(neck);
 }
 const redress=roleItems('redressBeam'),redressCount=redress.reduce((n,x)=>n+countOf(x),0);
 if(sideLinked&&centralLinked&&redress.length){
  const sides=result.filter(s=>s.item.gridKind==='foundation'&&s.side),centrals=result.filter(s=>s.item.gridKind==='foundation'&&s.centralIndex!==undefined),pairs=[];
  for(const side of sides){
   // Corner footings receive two links to their adjacent perimeter footings below;
   // exclude them here so they are not counted twice or linked to an internal footing.
   const isCorner=fullPerimeter&&(side.side==='L'||side.side==='R')&&(side.axisIndex===0||side.axisIndex===ys.length-1);
   if(isCorner)continue;
   if(side.side==='L'||side.side==='R'){const target=side.side==='L'?1:xs.length-2,central=centrals.find(s=>s.centralIndex===target&&s.axisIndex===side.axisIndex);if(central)pairs.push({side,central,axis:'x'});}
   else if(fullPerimeter&&(side.side==='B'||side.side==='F')){const target=side.side==='B'?1:ys.length-2,central=centrals.find(s=>s.centralIndex===side.i&&s.axisIndex===target);if(central)pairs.push({side,central,axis:'y'});}
  }
  // Each corner also needs a perpendicular connection to its adjacent edge footing.
  if(fullPerimeter){
   for(const corner of sides.filter(s=>(s.side==='L'||s.side==='R')&&(s.axisIndex===0||s.axisIndex===ys.length-1))){
    const nextIndex=corner.axisIndex===0?1:ys.length-2;
    const adjacent=sides.find(s=>s.side===corner.side&&s.axisIndex===nextIndex);
    if(adjacent)pairs.push({side:corner,central:adjacent,axis:'y'});
    const nextX=corner.i===0?1:xs.length-2;
    const adjacentX=sides.find(s=>s.i===nextX&&s.j===corner.axisIndex&&(s.side==='B'||s.side==='F'));
    if(adjacentX)pairs.push({side:corner,central:adjacentX,axis:'x'});
   }
  }
  const expected=fullPerimeter?2*ys.length+2*xs.length:2*ys.length;
  if(pairs.length===expected&&redressCount===expected){
  let cursor=0;
  for(const item of redress){
   const d=item.details||{},bw=Number(d.width),bh=Number(d.height);
   if(!(bw>0&&bh>0&&(Hc<=0||bh<=Hc)))continue;
   for(let q=0;q<countOf(item);q++){
    const pair=pairs[cursor++];if(!pair)break;
    const {side,central,axis}=pair;
    const sideNeck=neckShapes.find(n=>Math.abs(n.columnX-side.columnX)<1e-6&&Math.abs(n.columnY-side.columnY)<1e-6);
    const centralNeck=neckShapes.find(n=>Math.abs(n.columnX-central.columnX)<1e-6&&Math.abs(n.columnY-central.columnY)<1e-6);
    const sideNeckL=sideNeck?.L||Lc,centralNeckL=centralNeck?.L||Lc;
    const sideNeckW=sideNeck?.W||Wc,centralNeckW=centralNeck?.W||Wc;
    // Extend the strap beam to the actual neck faces, not merely the column faces.
    const x0=axis==='x'?Math.min(side.columnX-sideNeckL/2,central.columnX-centralNeckL/2):side.columnX-bw/2;
    const x1=axis==='x'?Math.max(side.columnX+sideNeckL/2,central.columnX+centralNeckL/2):x0+bw;
    const y0=axis==='x'?side.columnY-bw/2:Math.min(side.columnY-sideNeckW/2,central.columnY-centralNeckW/2);
    const y1=axis==='x'?y0+bw:Math.max(side.columnY+sideNeckW/2,central.columnY+centralNeckW/2);
    if(x1<=x0||y1<=y0)continue;
    // The beam soffit must align with both footing undersides; a single beam cannot
    // satisfy this rule when the connected footings have different bottom elevations.
    if(Math.abs(side.z-central.z)>1e-6)continue;
    // If neck data exists at either end, require complete and level support at both ends.
    // Never place a redressement beam at the higher neck top by assumption.
    if(Boolean(sideNeck)!==Boolean(centralNeck))continue;
    if(sideNeck&&Math.abs((sideNeck.z+sideNeck.H)-(centralNeck.z+centralNeck.H))>1e-6)continue;
    // Align the redressement beam soffit with the footing underside. A deeper beam therefore rises above the footing top by (beam depth - footing thickness).
    const z=side.z;
    const start={x:side.columnX,y:side.columnY},end={x:central.columnX,y:central.columnY};
    result.push({item:{...item,gridGenerated:true,gridKind:'redress',gridLabel:side.item.gridLabel+' ↔ '+central.item.gridLabel},sourceItem:item,index:items.indexOf(item),x:x0,y:y0,z,L:x1-x0,W:y1-y0,H:bh,color:colors.beam,gridStart:start,gridEnd:end,connectedFootingLabels:[side.item.gridLabel,central.item.gridLabel]});
   }
   linkedItems.add(item);
  }
 }
 }
 const rearStrip=roleItems('rearStrip');for(const item of rearStrip){const d=item.details||{},axis=d.foundationAxis||'x',L=axis==='y'?Number(d.width):Number(d.length),W=axis==='y'?Number(d.length):Number(d.width),H=Number(d.height),rawX=Number(item.position?.x||0),rawY=Number(item.position?.y||0);if(!(L>0&&W>0&&H>0))continue;const px=rawX,py=rawY;result.push({item:{...item,gridGenerated:true,gridKind:'strip',gridLabel:axis==='y'?'Semelle filante · axe Y':'Semelle filante · axe X'},sourceItem:item,index:items.indexOf(item),x:px,y:py,z:Number(item.position?.z??-H),L,W,H,color:colors.foundations});linkedItems.add(item);}
 const rearVoiles=roleItems('rearVoile');for(const item of rearVoiles){const d=item.details||{},L=Number(d.length)||siteX,W=Number(d.width),H=Number(d.height);if(!(L>0&&W>0&&H>0&&L<=siteX+1e-7&&W<=siteY+1e-7))continue;result.push({item:{...item,gridGenerated:true,gridKind:'voile',gridLabel:'Voile arrière · côté −Y'},sourceItem:item,index:items.indexOf(item),x:0,y:0,z:Number(item.position?.z||0),L,W,H,color:colors.voile});linkedItems.add(item);}
 const legacy=items.filter(x=>x.tool==='foundations'&&['isolated','isolatedGroup'].includes(x.details?.foundationType)&&!x.position?.modelRole),total=legacy.reduce((n,x)=>n+countOf(x),0),valid=legacy.length>0&&legacy.every(x=>Number(x.details?.length)>0&&Number(x.details?.width)>0&&Number(x.details?.height)>0);
 if(!sideLinked&&!centralLinked&&valid&&total===nodes.length){let k=0,allFit=true;const pending=[];for(const item of legacy){const d=item.details,L=Number(d.length),W=Number(d.width),H=Number(d.height);for(let q=0;q<countOf(item);q++){const n=nodes[k++],rect=footingAt(n.x,n.y,L,W,Math.max(Lc,Number(d.foundationColumnEnabled===true?d.foundationColumnLength:0)||0),Math.max(Wc,Number(d.foundationColumnEnabled===true?d.foundationColumnWidth:0)||0),item.position||{});if(!rect){allFit=false;break;}pending.push({item:{...item,gridGenerated:true,gridKind:'foundation',gridLabel:n.label},sourceItem:item,index:items.indexOf(item),x:rect.x,y:rect.y,z:-H,L,W,H,color:colors.foundations,columnX:n.x,columnY:n.y});}if(!allFit)break;}if(allFit){result.push(...pending);legacy.forEach(item=>linkedItems.add(item));}}
 // Standard isolated footings also draw their saved foundation necks (Dé de fondation) when supplied.
 const legacyFootings=result.filter(f=>f.item.gridKind==='foundation'&&legacy.includes(f.sourceItem));
 for(const footing of legacyFootings){
  const d=footing.sourceItem?.details||{},neckL=Number(d.foundationColumnLength),neckW=Number(d.foundationColumnWidth),neckH=Number(d.foundationColumnHeight);
  if(!(neckL>0&&neckW>0&&neckH>0))continue;
  const cx=Number.isFinite(footing.columnX)?footing.columnX:footing.x+footing.L/2,cy=Number.isFinite(footing.columnY)?footing.columnY:footing.y+footing.W/2;
  result.push({item:{...footing.item,gridGenerated:true,gridKind:'foundationNeck',gridLabel:footing.item.gridLabel},sourceItem:footing.sourceItem,index:footing.index,x:cx-neckL/2,y:cy-neckW/2,z:footing.z+footing.H,L:neckL,W:neckW,H:neckH,color:colors.column,columnX:cx,columnY:cy});
 }
 const spans=[];for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length;j++)spans.push({axis:'x',x:xs[i],y:ys[j],length:xs[i+1]-xs[i],label:gridAxisLabel(i)+'-'+(j+1)+' → '+gridAxisLabel(i+1)+'-'+(j+1)});for(let i=0;i<xs.length;i++)for(let j=0;j<ys.length-1;j++)spans.push({axis:'y',x:xs[i],y:ys[j],length:ys[j+1]-ys[j],label:gridAxisLabel(i)+'-'+(j+1)+' → '+gridAxisLabel(i)+'-'+(j+2)});
 const beamStageGroups={
  ground:['groundBeamStage','tieBeamStage'],
  main:['mainBeamStage','secondaryBeamStage'],
  roof:['roofBeamStage']
 };
 const beamStageLinks={};
 for(const [groupName,stages] of Object.entries(beamStageGroups)){
  const beams=items.filter(x=>x.tool==='beam'&&!x.position?.modelRole&&stages.includes(x.details?.elementStage||x.stage||''));
  if(!beams.length){beamStageLinks[groupName]=false;continue;}
  const beamCount=beams.reduce((n,x)=>n+countOf(x),0);
  const beamValid=beams.every(x=>{
   const stage=x.details?.elementStage||x.stage||'',z=Number(x.position?.z);
   return Number(x.details?.width)>0&&Number(x.details?.height)>0&&Number(x.details?.length)>0&&(Hc<=0||Number(x.details?.height)<=Hc)&&
    (['groundBeamStage','tieBeamStage'].includes(stage)||(Number.isFinite(z)&&z>0));
  });
  if(!beamValid||beamCount!==spans.length){beamStageLinks[groupName]=false;continue;}
  const available=spans.slice(),assignments=[];
  let validBeams=true;
  for(const item of beams){
   const d=item.details||{},candidateSpans=spans.filter(s=>Math.abs(s.length-Number(d.length))<=0.02),candidateAxes=new Set(candidateSpans.map(s=>s.axis)),competingSections=beams.some(other=>other!==item&&Math.abs(Number(other.details?.length)-Number(d.length))<=0.02&&(Math.abs(Number(other.details?.width)-Number(d.width))>1e-6||Math.abs(Number(other.details?.height)-Number(d.height))>1e-6));
   // Length alone cannot distinguish X from Y on square/repeated grids, nor assign different sections to identical spans.
   // Refuse automatic placement rather than drawing a structurally plausible but unverified layout.
   if(candidateAxes.size!==1||competingSections){validBeams=false;break;}
   const matches=available.filter(s=>Math.abs(s.length-Number(d.length))<=0.02);
   if(matches.length<countOf(item)){validBeams=false;break;}
   for(let k=0;k<countOf(item);k++){
    const span=matches[k];available.splice(available.indexOf(span),1);assignments.push({item,span});
   }
  }
  if(!validBeams||available.length){beamStageLinks[groupName]=false;continue;}
  for(const {item,span} of assignments){
   const d=item.details||{},bw=Number(d.width),bh=Number(d.height),stage=d.elementStage||item.stage||'';
   const rawEndpoints=span.axis==='x'?[{x:span.x,y:span.y},{x:span.x+span.length,y:span.y}]:[{x:span.x,y:span.y},{x:span.x,y:span.y+span.length}];
   const endpoints=rawEndpoints;
   const x=span.axis==='x'?endpoints[0].x:endpoints[0].x-bw/2,y=span.axis==='x'?endpoints[0].y-bw/2:endpoints[0].y;
   const L=span.axis==='x'?endpoints[1].x-endpoints[0].x:bw,W=span.axis==='x'?bw:endpoints[1].y-endpoints[0].y;
   const isGround=['groundBeamStage','tieBeamStage'].includes(stage);
   const endpointNecks=isGround?endpoints.map(n=>neckShapes.find(v=>Math.abs(v.columnX-n.x)<1e-6&&Math.abs(v.columnY-n.y)<1e-6)): [];
   const neckTops=endpointNecks.map(n=>n?n.z+n.H:null);
   const sameNeckLevel=neckTops.length===2&&neckTops.every(Number.isFinite)&&Math.abs(neckTops[0]-neckTops[1])<1e-6;
   const savedZ=Number(item.position?.z);
   const explicitZ=item.position&&Object.prototype.hasOwnProperty.call(item.position,'z')&&Number.isFinite(savedZ);
   // A horizontal ground/tie beam cannot be drawn at an invented elevation when its supporting necks differ.
   if(isGround&&!sameNeckLevel&&!explicitZ)continue;
   const z=isGround?(sameNeckLevel?neckTops[0]:savedZ):Number(item.position.z);
   if(isGround&&endpointNecks.length===2&&endpointNecks.every(Boolean)&&!sameNeckLevel&&!(z<=Math.min(...neckTops)+1e-6&&z+bh>=Math.max(...neckTops)-1e-6))continue;
   result.push({item:{...item,gridGenerated:true,gridKind:'beam',gridLabel:span.label},sourceItem:item,index:items.indexOf(item),x,y,z,L,W,H:bh,color:colors.beam,gridStart:endpoints[0],gridEnd:endpoints[1]});
  }
  beams.forEach(x=>linkedItems.add(x));beamStageLinks[groupName]=true;
 }
 // Main ground-floor columns are drawn only from saved column calculations; never preview columns from grid defaults.
 const groundColumnItems=items.filter(x=>x.tool==='column'&&(x.details?.elementStage||x.stage)==='groundColumnStage');
 const groundColumnCount=groundColumnItems.reduce((n,x)=>n+countOf(x),0);
 const groundColumnsValid=groundColumnItems.length>0&&groundColumnCount===nodes.length&&groundColumnItems.every(x=>Number(x.details?.length)>0&&Number(x.details?.width)>0&&Number(x.details?.height)>0);
 if(groundColumnsValid){
  let sourceItem=null,sourceRemaining=0,sourceCursor=0;
  for(const n of nodes){
   if(sourceRemaining<=0){sourceItem=groundColumnItems[sourceCursor++]||null;sourceRemaining=sourceItem?countOf(sourceItem):0;}
   if(!sourceItem)break;
   const d=sourceItem.details||{},colL=Number(d.length),colW=Number(d.width),colH=Number(d.height);
   const neck=neckShapes.find(v=>Math.abs(v.columnX-(sideNodes.find(q=>Math.abs(q.x-n.x)<1e-6&&Math.abs(q.y-n.y)<1e-6)?.x??n.x))<1e-6&&Math.abs(v.columnY-n.y)<1e-6)||neckShapes.find(v=>String(v.item.gridLabel||'').startsWith(n.label+' ·'));
   const nodeX=neck?.columnX??n.x,nodeY=neck?.columnY??n.y;
   // Main ground-floor columns start at the top of their saved ground/tie beams.
   // If no compatible ground beam is linked, use the top of the foundation neck.
   const supportedGroundBeams=result.filter(v=>v.item.gridKind==='beam'&&['groundBeamStage','tieBeamStage'].includes(v.item.details?.elementStage||v.item.stage||'')&&((Math.abs(v.gridStart?.x-n.x)<1e-6&&Math.abs(v.gridStart?.y-n.y)<1e-6)||(Math.abs(v.gridEnd?.x-n.x)<1e-6&&Math.abs(v.gridEnd?.y-n.y)<1e-6)));
   const beamTop=supportedGroundBeams.length?Math.max(...supportedGroundBeams.map(v=>v.z+v.H)):null;
   const baseZ=beamTop!==null?beamTop:(neck?neck.z+neck.H:0);
   const columnItem={...sourceItem,gridGenerated:true,gridKind:'column',gridLabel:n.label};
   result.push({item:columnItem,sourceItem,index:items.indexOf(sourceItem),x:n.x-colL/2,y:n.y-colW/2,z:baseZ,L:colL,W:colW,H:colH,color:colors.column});
   linkedItems.add(sourceItem);sourceRemaining--;
  }
 }
 // Full-floor slabs are linked only when their saved footprint matches the project outline and their elevation is explicit.
 const slabItems=items.filter(x=>x.tool==='slab'&&['floorSlabStage','roofSlabStage','solidSlabStage','ribbedSlabStage'].includes(x.details?.elementStage||x.stage));
 const slabLinks={};
 for(const item of slabItems){
  const d=item.details||{},stage=d.elementStage||item.stage||'',count=countOf(item),z=Number(item.position?.z),thickness=Number(d.height),length=Number(d.length),width=Number(d.width);
  const direct=Math.abs(length-geometry.yOuter)<=0.02&&Math.abs(width-geometry.xOuter)<=0.02;
  const swapped=Math.abs(length-geometry.xOuter)<=0.02&&Math.abs(width-geometry.yOuter)<=0.02;
  const roofBeamTops=result.filter(v=>v.item.gridKind==='beam'&&['mainBeamStage','secondaryBeamStage','roofBeamStage'].includes(v.item.details?.elementStage||v.item.stage||'')).map(v=>v.z+v.H);
  const derivedRoofZ=roofBeamTops.length?Math.max(...roofBeamTops):null;
  const slabZ=Number.isFinite(z)&&z>0?z:derivedRoofZ;
  const valid=count===1&&Number.isFinite(slabZ)&&slabZ>0&&thickness>0&&(direct||swapped);
  slabLinks[stage]=(slabLinks[stage]||true)&&valid;
  if(!valid)continue;
  const L=geometry.xOuter,W=geometry.yOuter;
  result.push({item:{...item,gridGenerated:true,gridKind:'slab',gridLabel:stage},sourceItem:item,index:items.indexOf(item),x:0,y:0,z:slabZ,L,W,H:thickness,color:colors.slab});
  linkedItems.add(item);
 }
 // Upper-floor and roof columns are placed on the same grid only when their saved level is explicit.
 const upperColumnStages=['upperColumnStage','roofColumnStage'];
 const upperColumnLinks={};
 for(const stage of upperColumnStages){
  const stageItems=items.filter(x=>x.tool==='column'&&(x.details?.elementStage||x.stage)===stage),levels=new Map();
  for(const item of stageItems){const z=Number(item.position?.z);if(!Number.isFinite(z)||z<=0)continue;const key=z.toFixed(5);if(!levels.has(key))levels.set(key,[]);levels.get(key).push(item);}
  let stageValid=stageItems.length>0;
  for(const group of levels.values()){
   const total=group.reduce((n,x)=>n+countOf(x),0),level=Number(group[0]?.position?.z),valid=total===nodes.length&&Number.isFinite(level)&&group.every(x=>Number.isFinite(Number(x.position?.z))&&Math.abs(Number(x.position.z)-level)<1e-6&&Number(x.details?.length)>0&&Number(x.details?.width)>0&&Number(x.details?.height)>0);
   if(!valid){stageValid=false;continue;}
   let itemIndex=0,remaining=0,item=null;
   for(const n of nodes){
    if(remaining<=0){item=group[itemIndex++]||null;remaining=item?countOf(item):0;}
    if(!item)break;
    const d=item.details,L=Number(d.length),W=Number(d.width),H=Number(d.height);
    result.push({item:{...item,gridGenerated:true,gridKind:'column',gridLabel:n.label+' · '+stage},sourceItem:item,index:items.indexOf(item),x:n.x-L/2,y:n.y-W/2,z:level,L,W,H,color:colors.column});
    linkedItems.add(item);remaining--;
   }
  }
  upperColumnLinks[stage]=stageValid&&levels.size>0;
 }
 const numberedCenters=new Set(numbered.map(f=>Number.isFinite(f.x)&&Number.isFinite(f.y)?Number(f.x).toFixed(4)+'|'+Number(f.y).toFixed(4):''));const finalShapes=result.filter(shape=>{if(shape.item.gridKind!=='foundation'||!shape.sourceItem)return true;const cx=Number(shape.x)+Number(shape.L)/2,cy=Number(shape.y)+Number(shape.W)/2;return !numberedCenters.has(cx.toFixed(4)+'|'+cy.toFixed(4));});
 return{shapes:finalShapes,linkedItems,beamStageLinks,beamsLinked:Object.values(beamStageLinks).some(Boolean),sideEccentricLinked:sideLinked,centralFootingsLinked:centralLinked,redressLinked:finalShapes.some(s=>s.item.gridKind==='redress'),rearStripLinked:rearStrip.length>0&&rearStrip.every(x=>linkedItems.has(x)),groundColumnsLinked:groundColumnsValid,upperColumnLinks,slabLinks,rearVoileLinked:rearVoiles.length>0&&rearVoiles.every(x=>linkedItems.has(x))};
}
function projectNumberedFoundationDrawing2D(p){
 const ar=lang==='ar',layout=p.foundationLayout||{},items=layout.foundations||[];
 if(!items.length)return '';
 const siteW=Number(p.site?.width)||10,siteL=Number(p.site?.length)||14,placed=items.filter(f=>Number.isFinite(f.x)&&Number.isFinite(f.y)&&Number(f.L)>0&&Number(f.W)>0);
 const minX=Math.min(0,...placed.map(f=>f.x-f.L/2)),maxX=Math.max(siteW,...placed.map(f=>f.x+f.L/2)),minY=Math.min(0,...placed.map(f=>f.y-f.W/2)),maxY=Math.max(siteL,...placed.map(f=>f.y+f.W/2));
 const pad=42,scale=Math.min(680/Math.max(.1,maxX-minX),390/Math.max(.1,maxY-minY)),w=pad*2+(maxX-minX)*scale,h=pad*2+(maxY-minY)*scale,sx=x=>pad+(x-minX)*scale,sy=y=>pad+(maxY-y)*scale;
 const links=(layout.connections||[]).map(c=>{const pts=(c.ids||[]).map(id=>placed.find(f=>f.id===id)).filter(Boolean);let out='';for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],ax=c.type==='tieBeam'?(Number.isFinite(Number(a.axisX))?Number(a.axisX):Number(a.x)):Number(a.x),ay=c.type==='tieBeam'?(Number.isFinite(Number(a.axisY))?Number(a.axisY):Number(a.y)):Number(a.y),bx=c.type==='tieBeam'?(Number.isFinite(Number(b.axisX))?Number(b.axisX):Number(b.x)):Number(b.x),by=c.type==='tieBeam'?(Number.isFinite(Number(b.axisY))?Number(b.axisY):Number(b.y)):Number(b.y),dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);if(!len)continue;const beamWidth=Number(c.width)||.3,section=c.type==='tieBeam'?projectTieBeamSection(p,a,b):null;if(c.type==='tieBeam'&&!section)continue;const trim=c.type==='tieBeam'?Math.abs(dx/len)*section.length/2+Math.abs(dy/len)*section.width/2:0,clearLen=len-2*trim;if(clearLen<=1e-7)continue;const ux=dx/len,uy=dy/len,sx0=ax+ux*trim,sy0=ay+uy*trim,ex0=bx-ux*trim,ey0=by-uy*trim,nx=-uy*beamWidth/2,ny=ux*beamWidth/2,poly=[[sx0+nx,sy0+ny],[ex0+nx,ey0+ny],[ex0-nx,ey0-ny],[sx0-nx,sy0-ny]].map(v=>sx(v[0])+','+sy(v[1])).join(' ');out+='<polygon points="'+poly+'" fill="'+(c.type==='strip'?'#9aa8b8':'#d69a42')+'" fill-opacity=".7" stroke="#52677d" stroke-width="1.5"/>';}return out;}).join('');
 const footings=placed.map(f=>{const ax=Number.isFinite(Number(f.axisX))?Number(f.axisX):Number(f.x),ay=Number.isFinite(Number(f.axisY))?Number(f.axisY):Number(f.y),cx=sx(f.x),cy=sy(f.y),pxa=sx(ax),pya=sy(ay);return '<rect x="'+sx(f.x-f.L/2)+'" y="'+sy(f.y+f.W/2)+'" width="'+(f.L*scale)+'" height="'+(f.W*scale)+'" fill="#7894b1" fill-opacity=".58" stroke="#355c82" stroke-width="2"/>'+(Math.abs(ax-f.x)>1e-7||Math.abs(ay-f.y)>1e-7?'<line x1="'+pxa+'" y1="'+pya+'" x2="'+cx+'" y2="'+cy+'" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M '+(pxa-6)+' '+pya+' L '+(pxa+6)+' '+pya+' M '+pxa+' '+(pya-6)+' L '+pxa+' '+(pya+6)+'" stroke="#c0392b" stroke-width="2.2"/>':'')+'<text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#172d44">'+f.id+'</text>';}).join('');
 return '<section class="project-drawing-2d numbered-foundation-drawing"><div class="project-drawing-heading"><h3>'+(ar?'مخطط القواعد المرقّمة 2D':'Plan 2D des semelles numérotées')+'</h3><small>'+(ar?'مواقع القواعد والربط حسب الأرقام':'Positions et liaisons par numéro')+'</small></div><div class="project-drawing-canvas"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Numbered footing plan"><rect x="'+sx(0)+'" y="'+sy(siteL)+'" width="'+(siteW*scale)+'" height="'+(siteL*scale)+'" fill="#fbfdff" stroke="#29445f" stroke-width="2.5"/>'+links+footings+'<text x="'+sx(siteW/2)+'" y="'+(sy(siteL)-12)+'" text-anchor="middle" fill="#16834a" font-size="12">+Y · '+(ar?'الواجهة':'Façade')+'</text><text x="'+sx(siteW/2)+'" y="'+(sy(0)+22)+'" text-anchor="middle" fill="#16834a" font-size="12">−Y · '+(ar?'الخلف':'Arrière')+'</text><text x="'+(sx(siteW)+16)+'" y="'+sy(siteL/2)+'" fill="#16834a" font-size="12">+X</text><text x="'+(sx(0)-32)+'" y="'+sy(siteL/2)+'" fill="#16834a" font-size="12">−X</text></svg></div><p class="model3d-note">'+(ar?'عارضة الربط تمتد من الوجه الخارجي للعمود الأول إلى الوجه الخارجي للعمود الثاني، وطولها الصافي يحسب بعد طرح نصف مقطع كل عمود من المسافة بين المحورين. القاعدة الشريطية تصل بين مركزي القاعدتين. الأجزاء المتجاوزة للقطعة ظاهرة بالكامل.':'Les longrines vont de la face extérieure du premier poteau à la face extérieure du second; leur longueur libre retranche les demi-sections aux deux extrémités. Les semelles filantes relient les centres des semelles. Les débords restent visibles.')+'</p></section>';
}
function projectDrawing2DHtml(p){
 const ar=lang==='ar',g=p.grid||{},geo=projectGridGeometry(g),{x,y,xPositions,yPositions,xOuter,yOuter}=geo;
 if(!x.length||!y.length){const numbered=projectNumberedFoundationDrawing2D(p);return numbered||'<section class="project-drawing-2d"><div class="project-drawing-heading"><h3>'+(ar?'المخطط الأفقي 2D':'Plan horizontal 2D')+'</h3></div><div class="model3d-empty">'+(ar?'احفظ أبعاد قطعة الأرض والمحاور أو مواقع القواعد المرقمة أولاً.':'Enregistrez le terrain, les axes ou les positions des semelles.')+'</div></section>'}
 const siteL=Number(p.site?.width||xOuter||1),siteW=Number(p.site?.length||yOuter||1);
 const shapes=projectGridLinkedShapes(p,p.items||[],{foundations:'#8b9bb0',column:'#2876b8',beam:'#3c91b8',slab:'#4c9a91',voile:'#6b85b8'}).shapes;
 const linked=new Set(shapes.map(v=>v.sourceItem));
 const placed=shapes.filter(v=>['foundation','foundationNeck','redress','strip','beam','column','slab','voile'].includes(v.item.gridKind));
 const positional=(p.items||[]).filter(item=>!linked.has(item)&&item.position&&Number.isFinite(Number(item.position.x))&&Number.isFinite(Number(item.position.y))&&(Number(item.position.x)!==0||Number(item.position.y)!==0)).map(item=>{
  const d=item.details||{},L=Number(d.length),W=Number(d.width),tool=item.tool;
  if(!(L>0&&W>0))return null;
  const kind=tool==='foundations'?'foundation':tool==='column'?'column':tool==='beam'?'beam':tool==='slab'?'slab':null;
  if(!kind)return null;
  return {item:{...item,gridKind:kind,gridLabel:tool},sourceItem:item,x:Number(item.position.x),y:Number(item.position.y),z:Number(item.position.z||0),L,W,H:Number(d.height||0)};
 }).filter(Boolean);
 const drawItems=[...placed,...positional],colors={foundation:'#8b9bb0',foundationNeck:'#2876b8',redress:'#3c91b8',strip:'#8b9bb0',beam:'#3c91b8',column:'#2876b8',slab:'#4c9a91',voile:'#6b85b8'};
 // Coordinates use a mathematical plan: +X to the right and +Y upward.
 // The front is always +Y; the rear is always -Y. Do not clip out-of-plot footing portions.
 const minX=Math.min(0,...drawItems.map(v=>v.x)),maxX=Math.max(siteL,xOuter,...drawItems.map(v=>v.x+v.L));
 const minY=Math.min(0,...drawItems.map(v=>v.y)),maxY=Math.max(siteW,yOuter,...drawItems.map(v=>v.y+v.W));
 const pad=64,scale=Math.min(62,680/Math.max(maxX-minX,maxY-minY,.1)),w=pad*2+(maxX-minX)*scale,h=pad*2+(maxY-minY)*scale;
 const sx=v=>pad+(v-minX)*scale,sy=v=>pad+(maxY-v)*scale;
 const elements=drawItems.map(v=>{
  const k=v.item.gridKind,color=colors[k]||'#2876b8',cx=sx(v.x+v.L/2),cy=sy(v.y+v.W/2),isColumn=k==='column'||k==='foundationNeck';
  const rotation=Number(v.rotation||0)*180/Math.PI,transform=rotation?' transform="rotate('+rotation+' '+cx+' '+cy+')"':'';
  return '<rect'+transform+' x="'+sx(v.x)+'" y="'+sy(v.y+v.W)+'" width="'+Math.max(2,v.L*scale)+'" height="'+Math.max(2,v.W*scale)+'" rx="'+(isColumn?1:2)+'" fill="'+color+'" fill-opacity="'+(k==='slab'?'0.16':'0.62')+'" stroke="'+color+'" stroke-width="1.8"/><text x="'+cx+'" y="'+(cy+3)+'" text-anchor="middle" font-size="'+(isColumn?'10':'9')+'" font-weight="600" fill="#17324b">'+esc(k==='foundation'?(v.item.foundationNumber||v.item.gridLabel||''):(v.item.gridLabel|| (ar?'عنصر':'Élément')))+'</text>';
 }).join('');
 const axes=(xPositions||[]).map((v,i)=>'<line x1="'+sx(v)+'" y1="'+sy(yOuter)+'" x2="'+sx(v)+'" y2="'+sy(0)+'" stroke="#91a2b2" stroke-width="1" stroke-dasharray="5 4"/><text x="'+sx(v)+'" y="'+(sy(yOuter)-12)+'" text-anchor="middle" font-size="12" fill="#29445f">'+gridAxisLabel(i)+'</text>').join('')+(yPositions||[]).map((v,i)=>'<line x1="'+sx(0)+'" y1="'+sy(v)+'" x2="'+sx(xOuter)+'" y2="'+sy(v)+'" stroke="#91a2b2" stroke-width="1" stroke-dasharray="5 4"/><text x="'+(sx(0)-16)+'" y="'+(sy(v)+4)+'" text-anchor="middle" font-size="12" fill="#29445f">'+(i+1)+'</text>').join('');
 const siteRect='<rect x="'+sx(0)+'" y="'+sy(siteW)+'" width="'+(siteL*scale)+'" height="'+(siteW*scale)+'" fill="#fbfdff" stroke="#29445f" stroke-width="2"/>';
 const gridRect='<rect x="'+sx(0)+'" y="'+sy(yOuter)+'" width="'+(xOuter*scale)+'" height="'+(yOuter*scale)+'" fill="none" stroke="#b18a43" stroke-width="2.4"/>';
 const direction='<defs><marker id="planDirArrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="#16834a"/></marker></defs>'+
  '<g fill="#16834a" stroke="#16834a" stroke-width="2" font-size="12" font-weight="700">'+
  '<path d="M'+(sx(siteL)+24)+' '+sy(siteW/2)+' h34" marker-end="url(#planDirArrow)"/><text x="'+(sx(siteL)+62)+'" y="'+(sy(siteW/2)+4)+'" stroke="none">+X</text>'+
  '<path d="M'+(sx(0)-24)+' '+sy(siteW/2)+' h-34" marker-end="url(#planDirArrow)"/><text x="'+(sx(0)-62)+'" y="'+(sy(siteW/2)+4)+'" stroke="none">−X</text>'+
  '<path d="M'+sx(siteL/2)+' '+(sy(siteW)-24)+' v-34" marker-end="url(#planDirArrow)"/><text x="'+sx(siteL/2)+'" y="'+(sy(siteW)-62)+'" text-anchor="middle" stroke="none">+Y · '+(ar?'الواجهة الأمامية':'Façade')+'</text>'+
  '<path d="M'+sx(siteL/2)+' '+(sy(0)+24)+' v34" marker-end="url(#planDirArrow)"/><text x="'+sx(siteL/2)+'" y="'+(sy(0)+54)+'" text-anchor="middle" stroke="none">−Y · '+(ar?'الخلفية':'Arrière')+'</text></g>';
 const unplaced=(p.items||[]).filter(item=>!drawItems.some(v=>v.sourceItem===item)).length;
 return '<section class="project-drawing-2d"><div class="project-drawing-heading"><h3>'+(ar?'المخطط الأفقي 2D':'Plan horizontal 2D')+'</h3><small>'+(ar?'المحاور والعناصر المحفوظة':'Axes et éléments enregistrés')+'</small></div><div class="project-drawing-canvas"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+(ar?'المخطط الأفقي: +X يمين، −X يسار، +Y أعلى عند الواجهة، −Y أسفل عند الخلفية':'Plan : +X droite, −X gauche, +Y en haut côté façade, −Y en bas côté arrière')+'">'+siteRect+gridRect+axes+elements+direction+'</svg></div><p class="model3d-note">'+(ar?'اتجاهات الرسم ثابتة: +X يمين، −X يسار، +Y أعلى (الواجهة الأمامية)، −Y أسفل (الخلفية). تظهر القواعد كاملة حتى عند تجاوز حدود الملكية، دون قص بصري.':'Axes fixes : +X à droite, −X à gauche, +Y en haut (façade), −Y en bas (arrière). Les semelles dépassant la parcelle restent entièrement visibles.')+'</p>'+(unplaced?'<p class="model3d-warning">'+(ar?'يوجد '+unplaced+' عنصر محفوظ لم يُحدَّد موقعه على المحاور؛ لم نضعه عشوائيًا في الرسم. افتح تعديل الحساب وحدد إحداثيات X وY أو اربطه بمحاور المشروع.':unplaced+' élément(s) enregistré(s) sans position sur les axes.')+'</p>':'')+'</section>';
}
function projectModelAxisCompass(angleDegrees,x,y,size=30){
 const angle=Number(angleDegrees)*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
 const vector=(dx,dy)=>{const length=Math.hypot(dx,dy)||1;return{x:Number((dx/length*size).toFixed(2)),y:Number((dy/length*size).toFixed(2))};};
 const axisX=vector(cos-sin,(cos+sin)*0.5),axisY=vector(-sin-cos,(cos-sin)*0.5);
 const n=v=>String(Number(v.toFixed(2)));
 const axis=(v,color,positive,negative)=>'<line x1="'+n(x-v.x)+'" y1="'+n(y-v.y)+'" x2="'+n(x+v.x)+'" y2="'+n(y+v.y)+'" stroke="'+color+'" stroke-width="3" stroke-linecap="round"/><circle cx="'+n(x+v.x)+'" cy="'+n(y+v.y)+'" r="2.5" fill="'+color+'"/><circle cx="'+n(x-v.x)+'" cy="'+n(y-v.y)+'" r="2.5" fill="'+color+'"/><text x="'+n(x+v.x+(v.x>=0?4:-18))+'" y="'+n(y+v.y+(v.y>=0?13:-5))+'" fill="'+color+'" font-size="11" font-weight="700">'+positive+'</text><text x="'+n(x-v.x+(v.x<0?4:-18))+'" y="'+n(y-v.y+(v.y<0?13:-5))+'" fill="'+color+'" font-size="11" font-weight="700">'+negative+'</text>';
 return '<g class="model-axis-compass" aria-label="3D axes X Y Z"><circle cx="'+n(x)+'" cy="'+n(y)+'" r="4" fill="#29445f"/>'+axis(axisX,'#d94841','+X','−X')+axis(axisY,'#16834a','+Y','−Y')+'<line x1="'+n(x)+'" y1="'+n(y+size)+'" x2="'+n(x)+'" y2="'+n(y-size)+'" stroke="#2876b8" stroke-width="3" stroke-linecap="round"/><circle cx="'+n(x)+'" cy="'+n(y-size)+'" r="2.5" fill="#2876b8"/><circle cx="'+n(x)+'" cy="'+n(y+size)+'" r="2.5" fill="#2876b8"/><text x="'+n(x+4)+'" y="'+n(y-size-5)+'" fill="#2876b8" font-size="11" font-weight="700">+Z</text><text x="'+n(x+4)+'" y="'+n(y+size+13)+'" fill="#2876b8" font-size="11" font-weight="700">−Z</text></g>';
}

function projectModel3DHtml(p){
 const ar=lang==='ar',items=(p.items||[]),supported=new Set(['excavation','foundations','concrete','column','beam','slab','voile','wall','stair']);
 const colors={excavation:'#c49a55',foundations:'#8b9bb0',concrete:'#9aa8b8',column:'#2876b8',beam:'#3c91b8',slab:'#4c9a91',voile:'#6b85b8',wall:'#d5a46a',stair:'#8b78b8'};
 const gridLinks=projectGridLinkedShapes(p,items,colors);
 const shapes=items.map((item,index)=>{
  if(gridLinks.linkedItems.has(item))return null;
  if(!supported.has(item.tool)||(p.grid&&item.tool==='column'&&!item.position?.modelRole))return null;
  const d=item.details||{},pos=item.position;
  if(p.grid&&item.tool==='beam'&&!item.position?.modelRole&&Number(pos?.x||0)===0&&Number(pos?.y||0)===0)return null;
  if(!pos||!Number.isFinite(Number(pos.x))||!Number.isFinite(Number(pos.y))||!Number.isFinite(Number(pos.z)))return null;
  let L=Number(d.length||0),W=Number(d.width||0),H=Number(d.height||0);
  if(item.tool==='excavation')H=Number(d.depth||0);
  if(item.tool==='wall')W=Number(d.wallDepth||0.2);
  if(item.tool==='stair'){L=Math.max(0.1,Number(d.going||0)*Number(d.steps||1));W=Number(d.width||0);H=Number(d.rise||0)*Number(d.steps||1);}
  if(item.tool==='voile')W=Number(d.width||0);
  if(!(L>0&&W>0&&H>0))return null;
  return {item,index,x:Number(pos.x||0),y:Number(pos.y||0),z:Number(pos.z||0)-(item.tool==='excavation'?H:0),L,W,H,color:colors[item.tool]||'#789'};
 }).filter(Boolean);
 shapes.push(...gridLinks.shapes);
 const scale=42,angle=projectModelAngle*Math.PI/180,project=(x,y,z)=>{const rx=x*Math.cos(angle)-y*Math.sin(angle),ry=x*Math.sin(angle)+y*Math.cos(angle);return{x:(rx-ry)*scale,y:(rx+ry)*scale*.5-z*scale}};
 const vertices=s=>{const cx=s.x+s.L/2,cy=s.y+s.W/2,angle=Number(s.rotation||0),c=Math.cos(angle),sn=Math.sin(angle);return [[s.x,s.y,s.z],[s.x+s.L,s.y,s.z],[s.x+s.L,s.y+s.W,s.z],[s.x,s.y+s.W,s.z],[s.x,s.y,s.z+s.H],[s.x+s.L,s.y,s.z+s.H],[s.x+s.L,s.y+s.W,s.z+s.H],[s.x,s.y+s.W,s.z+s.H]].map(v=>{const dx=v[0]-cx,dy=v[1]-cy;return project(cx+dx*c-dy*sn,cy+dx*sn+dy*c,v[2]);});};
 const all=shapes.flatMap(s=>vertices(s)),minX=all.length?Math.min(...all.map(v=>v.x)):0,maxX=all.length?Math.max(...all.map(v=>v.x)):500,minY=all.length?Math.min(...all.map(v=>v.y)):0,maxY=all.length?Math.max(...all.map(v=>v.y)):300;
 const width=Math.max(480,maxX-minX+140),height=Math.max(300,maxY-minY+130),ox=70-minX,oy=55-minY,modelViewBox=()=>{const w=width/modelZoom,h=height/modelZoom;return ((width-w)/2+modelPanX)+' '+((height-h)/2+modelPanY)+' '+w+' '+h};
 const poly=(pts,fill,stroke)=>'<polygon points="'+pts.map(v=>(v.x+ox)+','+(v.y+oy)).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.4" stroke-linejoin="round"/>';
 const shadeHex=(hex,delta)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+delta)).toString(16).padStart(2,'0')).join('');
 const modelStage=s=>s.item.details?.elementStage||s.item.stage||'';const visibleInMode=s=>{const k=s.item.gridKind,stage=modelStage(s);if(k==='slab'&&!modelShowSlab)return false;if(modelViewMode==='interior')return !['slab','voile','strip','foundation','foundationNeck'].includes(k);if(modelViewMode==='foundations')return ['foundation','foundationNeck','redress','strip'].includes(k)||(k==='beam'&&['groundBeamStage','tieBeamStage','numberedTieBeam'].includes(stage));if(modelViewMode==='roof')return ['roofBeamStage','roofColumnStage','upperColumnStage','quickUpperColumnStage','roofSlabStage','solidSlabStage','ribbedSlabStage'].includes(stage);return true};const renderShapes=shapes.filter(visibleInMode);const depthX=(Math.cos(angle)+Math.sin(angle))*.5,depthY=(Math.cos(angle)-Math.sin(angle))*.5;const cameraDepth=p=>{const rx=p.x*Math.cos(angle)-p.y*Math.sin(angle),ry=p.x*Math.sin(angle)+p.y*Math.cos(angle);return rx+ry};const faceRecords=[],labelRecords=[];for(const s of renderShapes){const v=vertices(s),stroke='#29445f',sideDefs=[depthX>=0?{ids:[1,2,6,5],shade:-34}:{ids:[0,3,7,4],shade:-34},depthY>=0?{ids:[3,2,6,7],shade:-18}:{ids:[0,1,5,4],shade:-18}];for(const f of sideDefs){const pts=f.ids.map(i=>v[i]),world=f.ids.map(i=>[[s.x,s.y,s.z],[s.x+s.L,s.y,s.z],[s.x+s.L,s.y+s.W,s.z],[s.x,s.y+s.W,s.z],[s.x,s.y,s.z+s.H],[s.x+s.L,s.y,s.z+s.H],[s.x+s.L,s.y+s.W,s.z+s.H],[s.x,s.y+s.W,s.z+s.H]][i]);faceRecords.push({depth:world.reduce((n,p)=>n+cameraDepth({x:p[0],y:p[1]}),0)/4,order:0,html:poly(pts,shadeHex(s.color,f.shade),stroke)});}const topIds=[4,5,6,7],topPts=topIds.map(i=>v[i]),topWorld=[[s.x,s.y,s.z+s.H],[s.x+s.L,s.y,s.z+s.H],[s.x+s.L,s.y+s.W,s.z+s.H],[s.x,s.y+s.W,s.z+s.H]];faceRecords.push({depth:topWorld.reduce((n,p)=>n+cameraDepth({x:p[0],y:p[1]}),0)/4,order:1,html:poly(topPts,s.color,stroke)});if(modelShowLabels){const center=project(s.x+s.L/2,s.y+s.W/2,s.z+s.H),label=s.item.gridGenerated?((s.item.gridKind==='foundationNeck'?(ar?'رقبة أساس ':'Dé de fondation '):s.item.gridKind==='foundation'?(ar?'قاعدة ':'Semelle '):s.item.gridKind==='beam'||s.item.gridKind==='redress'?(s.item.gridKind==='redress'?(ar?'عارضة ربط ':'Redressement '):(ar?'عارضة ':'Poutre ')):s.item.gridKind==='strip'?(ar?'قاعدة شريطية ':'Semelle filante '):s.item.gridKind==='voile'?(ar?'فوال ':'Voile '):(ar?'عمود ':'Poteau '))+s.item.gridLabel):(s.item.tool==='excavation'?(ar?'حفر':'Excavation'):t(s.item.tool))+' '+(s.item.details?.count>1?'×'+fmt(s.item.details.count,0):'');labelRecords.push('<text x="'+(center.x+ox)+'" y="'+(center.y+oy-8)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#183451" stroke="#fff" stroke-width="3" paint-order="stroke">'+esc(label)+'</text>');}}faceRecords.sort((a,b)=>a.depth-b.depth||a.order-b.order);const faces=faceRecords.map(f=>f.html).join('')+labelRecords.join('');const eccentricMarkers=modelViewMode==='foundations'?shapes.filter(s=>s.item.gridKind==='foundation'&&s.side).map(f=>{const axis=f.side==='L'?'A-':'D-',label=axis+(f.axisIndex+1),col=shapes.find(s=>(s.item.gridKind==='foundationNeck'||s.item.gridKind==='column')&&s.item.gridLabel===label);if(!col)return '';const a=project(f.x+f.L/2,f.y+f.W/2,f.z+f.H),b=project(col.x+col.L/2,col.y+col.W/2,col.z);return '<g><line x1="'+(a.x+ox)+'" y1="'+(a.y+oy)+'" x2="'+(b.x+ox)+'" y2="'+(b.y+oy)+'" stroke="#d97706" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="'+(a.x+ox)+'" cy="'+(a.y+oy)+'" r="4" fill="#d97706" stroke="#fff" stroke-width="1.5"/><circle cx="'+(b.x+ox)+'" cy="'+(b.y+oy)+'" r="3.5" fill="#d97706" stroke="#fff" stroke-width="1.5"/></g>';}).join('')+shapes.filter(s=>s.item.gridKind==='foundation'&&s.item.stage==='numberedFooting'&&(Math.abs(Number(s.item.axisX??s.x+s.L/2)- (s.x+s.L/2))>1e-7||Math.abs(Number(s.item.axisY??s.y+s.W/2)-(s.y+s.W/2))>1e-7)).map(f=>{const ax=Number(f.item.axisX??f.x+f.L/2),ay=Number(f.item.axisY??f.y+f.W/2),z=f.z+f.H,a=project(f.x+f.L/2,f.y+f.W/2,z),b=project(ax,ay,z);return '<g><line x1="'+(a.x+ox)+'" y1="'+(a.y+oy)+'" x2="'+(b.x+ox)+'" y2="'+(b.y+oy)+'" stroke="#d97706" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="'+(a.x+ox)+'" cy="'+(a.y+oy)+'" r="4" fill="#d97706" stroke="#fff" stroke-width="1.5"/><path d="M '+(b.x+ox-6)+' '+(b.y+oy)+' h12 M '+(b.x+ox)+' '+(b.y+oy-6)+' v12" stroke="#d97706" stroke-width="2.5"/></g>';}).join(''):'';
 const axisCompass=projectModelAxisCompass(projectModelAngle,width-64,height-58,30);
 const list=shapes.map(s=>'<div class="model3d-item"><b>'+esc(s.item.gridGenerated?((s.item.gridKind==='foundation'?(ar?'قاعدة ':'Semelle '):s.item.gridKind==='beam'||s.item.gridKind==='redress'?(s.item.gridKind==='redress'?(ar?'عارضة ربط ':'Redressement '):(ar?'عارضة ':'Poutre ')):s.item.gridKind==='strip'?(ar?'قاعدة شريطية ':'Semelle filante '):s.item.gridKind==='voile'?(ar?'فوال ':'Voile '):(ar?'عمود ':'Poteau '))+s.item.gridLabel):(s.item.tool==='excavation'?(ar?'الحفر':'Excavation'):t(s.item.tool)))+'</b><span>'+fmt(s.L)+' × '+fmt(s.W)+' × '+fmt(s.H)+' م</span><small>X '+fmt(s.x)+' · Y '+fmt(s.y)+' · Z '+fmt(s.z)+' م</small></div>').join('');
 const unplaced=items.filter(x=>supported.has(x.tool)&&!gridLinks.linkedItems.has(x)&&!shapes.some(s=>s.item===x)).length;
 const placementGroups=new Map();shapes.forEach(s=>{const key=[s.x,s.y,s.z].map(n=>Number(n).toFixed(3)).join('|');placementGroups.set(key,(placementGroups.get(key)||0)+1)});const stacked=[...placementGroups.values()].filter(n=>n>1).reduce((n,v)=>n+v-1,0);
 return '<section class="project-model3d"><div class="model3d-head"><div><span class="eyebrow">'+(ar?'النموذج الهندسي':'MODÈLE GÉOMÉTRIQUE')+'</span><h3>'+(ar?'البناء يتكوّن مع الحسابات':'Le bâtiment se construit avec les calculs')+'</h3><p>'+(ar?'كل عنصر محفوظ يظهر في موضعه حسب إحداثيات X وY ومنسوب Z.':'Chaque élément enregistré est placé selon X, Y et le niveau Z.')+'</p></div><div class="model3d-view-modes" role="group" aria-label="3D model views"><button type="button" data-model-view="structure" class="'+(modelViewMode==='structure'?'active':'')+'">'+(ar?'الهيكل':'Structure')+'</button><button type="button" data-model-view="exterior" class="'+(modelViewMode==='exterior'?'active':'')+'">'+(ar?'كامل':'Complet')+'</button><button type="button" data-model-view="interior" class="'+(modelViewMode==='interior'?'active':'')+'">'+(ar?'داخل المبنى':'Intérieur')+'</button><button type="button" data-model-view="foundations" class="'+(modelViewMode==='foundations'?'active':'')+'">'+(ar?'القواعد والربط':'Fondations')+'</button><button type="button" data-model-view="roof" class="'+(modelViewMode==='roof'?'active':'')+'">'+(ar?'السقف':'Toiture')+'</button></div><div class="model3d-controls"><button type="button" data-model-rotate="-15" aria-label="'+(ar?'تدوير لليسار':'Tourner à gauche')+'">↶</button><span>'+(ar?'تدوير':'Rotation')+'</span><button type="button" data-model-rotate="15" aria-label="'+(ar?'تدوير لليمين':'Tourner à droite')+'">↷</button><button type="button" data-model-zoom="0.5" aria-label="'+(ar?'تكبير':'Zoom avant')+'">＋</button><button type="button" data-model-zoom="-0.5" aria-label="'+(ar?'تصغير':'Zoom arrière')+'">−</button><button type="button" data-model-reset aria-label="'+(ar?'إظهار البناء كاملًا':'Vue complète')+'">⌂</button><button type="button" data-model-labels aria-pressed="'+modelShowLabels+'">'+(modelShowLabels?(ar?'إخفاء الأسماء':'Masquer noms'):(ar?'إظهار الأسماء':'Afficher noms'))+'</button><button type="button" data-model-slab aria-pressed="'+modelShowSlab+'">'+(modelShowSlab?(ar?'إخفاء البلاطة':'Masquer dalle'):(ar?'إظهار البلاطة':'Afficher dalle'))+'</button><b class="model3d-count">'+shapes.length+' / '+items.length+'</b></div></div>'+(shapes.length?'<div class="model3d-canvas"><svg data-model-svg data-model-base-width="'+width+'" data-model-base-height="'+height+'" viewBox="'+modelViewBox()+'" role="img" aria-label="'+(ar?'رسم هندسي ثلاثي الأبعاد تقريبي. اسحب لتحريك البناء واستعمل أزرار التكبير والتصغير':'Vue géométrique. Faites glisser pour déplacer et utilisez les boutons de zoom')+'"><defs><pattern id="modelGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#dce5ee" stroke-width=".7"/></pattern></defs><rect width="100%" height="100%" fill="url(#modelGrid)"/>'+faces+eccentricMarkers+axisCompass+'</svg></div>':'<div class="model3d-empty">'+(ar?'احفظ أول عملية حفر أو أساس أو عنصر خرساني لتبدأ رؤية البناء هنا.':'Enregistrez un terrassement, une fondation ou un élément en béton pour commencer le modèle.')+'</div>')+'<div class="model3d-legend"><span><i style="background:#c49a55"></i>'+(ar?'الحفر':'Excavation')+'</span><span><i style="background:#8b9bb0"></i>'+(ar?'الأساسات':'Fondations')+'</span><span><i style="background:#2876b8"></i>'+(ar?'الأعمدة':'Poteaux')+'</span><span><i style="background:#3c91b8"></i>'+(ar?'العوارض':'Poutres')+'</span><span><i style="background:#4c9a91"></i>'+(ar?'البلاطات':'Dalles')+'</span></div>'+(gridLinks.footingLinked||gridLinks.beamsLinked?'<p class="model3d-note">'+(ar?'تم الربط التلقائي: ':'Liaisons automatiques : ')+(gridLinks.footingLinked?t('gridLinkedFootings')+' · ':'')+(gridLinks.beamsLinked?t('gridLinkedBeams'):'')+'</p>':'')+(p.grid&&items.some(x=>(x.tool==='foundations'||x.tool==='beam'||x.tool==='slab'||(x.tool==='column'&&['groundColumnStage','upperColumnStage','roofColumnStage'].includes(x.details?.elementStage||x.stage)))&&!gridLinks.linkedItems.has(x))?'<p class="model3d-warning">'+t('gridLinkManual')+'</p>':'')+(unplaced?'<p class="model3d-warning">'+(ar?'بعض العناصر لا تتوفر لها أبعاد أو إحداثيات مكانية كاملة، لذلك لم تُرسم: ':'Certains éléments n’ont pas toutes les dimensions spatiales : ')+unplaced+'</p>':'')+(stacked?'<p class="model3d-warning">'+(ar?'تنبيه: '+stacked+' عنصر/عناصر تشترك في نفس نقطة الإدراج وقد تظهر متراكبة. عدّل إحداثيات X وY وZ لكل عنصر من زر تعديل الحساب.':'Attention : '+stacked+' élément(s) partagent le même point et peuvent se superposer. Modifiez leurs coordonnées X, Y et Z.')+'</p>':'')+(list?'<details class="model3d-list"><summary>'+(ar?'العناصر المرسومة وإحداثياتها':'Éléments et coordonnées')+'</summary>'+list+'</details>':'')+'<p class="model3d-note">'+(ar?'رسم هندسي توضيحي مبني على الأبعاد المدخلة، وليس مخطط تنفيذ أو تصميمًا إنشائيًا. أدخل إحداثيات كل عنصر قبل الحفظ لتطابق مواقع البناء الحقيقية.':'Vue géométrique indicative, pas un plan d’exécution ni un dimensionnement. Renseignez les coordonnées de chaque élément avant l’enregistrement.')+'</p></section>';
}

function projectWorkflowMarkup(p,index){
 const ar=lang==='ar',stage=activeProjectView||'setup';
 const steps=[{id:'setup',ar:'المحاور والقطعة',fr:'Terrain et axes'},{id:'foundation',ar:'الأساسات ورقابها',fr:'Fondations et dés'},{id:'groundBeams',ar:'العوارض الأرضية',fr:'Longrines'},{id:'columns',ar:'الأعمدة',fr:'Poteaux'},{id:'stair',ar:'السلم',fr:'Escalier'},{id:'roof',ar:'عوارض السقف والسقف',fr:'Poutres et toiture'}];
 const hasFoundation=(p.items||[]).some(x=>x.tool==='foundations');
 const hasGround=(p.items||[]).some(x=>x.tool==='beam'&&['groundBeamStage','tieBeamStage'].includes(x.details?.elementStage));
 const hasColumns=(p.items||[]).some(x=>x.tool==='column'&&(x.details?.elementStage||x.stage)==='groundColumnStage');
 const hasStair=(p.items||[]).some(x=>x.tool==='stair');
 const hasRoofBeams=(p.items||[]).some(x=>x.tool==='beam'&&['mainBeamStage','secondaryBeamStage','roofBeamStage'].includes(x.details?.elementStage));
 const hasRoofSlab=(p.items||[]).some(x=>x.tool==='slab'&&['roofSlabStage','solidSlabStage','ribbedSlabStage'].includes(x.details?.elementStage));
 const complete={setup:!!(p.grid?.x?.length&&p.grid?.y?.length&&p.site?.length>0&&p.site?.width>0),foundation:hasFoundation,groundBeams:hasGround,columns:hasColumns,stair:hasStair,roof:hasRoofBeams&&hasRoofSlab};
 const stageIndex=Math.max(0,steps.findIndex(x=>x.id===stage));
 const stageIcons={setup:'<path d="M3 20h18M5 17V7h14v10M8 10h8M8 13h5"/>',foundation:'<path d="M3 20h18M5 16h14v4H5zM8 10h8v6H8zM10 5h4v5h-4z"/>',groundBeams:'<path d="M3 18h18M5 7h4v11H5zM15 7h4v11h-4zM9 12h6"/>',columns:'<path d="M6 21V4h12v17M3 21h18M9 7h6M9 11h6M9 15h6"/>',stair:'<path d="M3 20h5v-4h5v-4h5V8h3"/>',roof:'<path d="M3 10 12 4l9 6M5 10v10h14V10M8 14h8M8 17h8"/>'};
 const buttons=steps.map((x,i)=>'<button type="button" class="project-step '+(x.id===stage?'is-current ':'')+(complete[x.id]?'is-complete':'')+'" data-project-step="'+x.id+'" aria-current="'+(x.id===stage?'step':'false')+'"><span class="project-step-icon"><svg viewBox="0 0 24 24" aria-hidden="true">'+stageIcons[x.id]+'</svg></span><b>'+(ar?x.ar:x.fr)+'</b><small class="project-step-status">'+(complete[x.id]?(ar?'مكتملة':'Terminée'):(i===0?(ar?'الإعداد':'Préparation'):(ar?'بانتظار المراحل السابقة':'En attente')) )+'</small></button>').join('');
 let actions='';
 if(stage==='setup')actions='<p>'+(ar?'ابدأ من هنا: أدخل أبعاد القطعة ومسافات المحاور وحدد الواجهة، ثم اضغط حفظ التوزيع. بعدها ستفتح حسابات الأساسات.':'Commencez ici : saisissez les dimensions, les entraxes et la façade, puis enregistrez le plan.')+'</p><button type="button" class="project-next" data-scroll-grid>'+(ar?'إعداد المحاور والانتقال إلى المخطط ↓':'Configurer les axes ↓')+'</button>';
 else if(stage==='foundation')actions='<p>'+(ar?'أضف أنواع القواعد التي يحتاجها مخططك، ويمكنك تكرار الإضافة داخل نفس المشروع.':'Ajoutez les types de semelles nécessaires, plusieurs fois dans le même projet.')+'</p><details class="foundation-add-menu"><summary class="primary">'+(ar?'＋ إضافة قاعدة أو عنصر أساس':'＋ Ajouter une fondation')+'</summary><div class="project-workflow-actions"><button type="button" class="view" data-project-calc="foundations">'+(ar?'قاعدة منفردة':'Semelle isolée')+'</button><button type="button" class="view" data-project-calc="combinedFooting">'+(ar?'قاعدة مشتركة / متصلة':'Semelle combinée')+'</button><button type="button" class="view" data-project-calc="sideFooting">'+(ar?'قاعدة جانبية لامركزية':'Semelle excentrée')+'</button><button type="button" class="view" data-project-calc="centralFooting">'+(ar?'قاعدة مركزية':'Semelle centrale')+'</button><button type="button" class="view" data-project-calc="redressBeam">'+(ar?'عارضة ربط القواعد':'Poutre de redressement')+'</button><button type="button" class="view" data-project-calc="stripFooting">'+(ar?'قاعدة شريطية باتجاه X':'Semelle filante axe X')+'</button><button type="button" class="view" data-project-calc="stripFootingY">'+(ar?'قاعدة شريطية على عرض المبنى Y':'Semelle filante axe Y')+'</button></div></details>';
 else if(stage==='groundBeams')actions='<p>'+(ar?'احسب العوارض الأرضية الرابطة بين الأعمدة.':'Calculez les poutres de liaison au niveau du sol.')+'</p><button type="button" class="primary" data-project-calc="groundBeam">'+(ar?'＋ حساب العوارض الأرضية':'＋ Calculer les poutres basses')+'</button>';
 else if(stage==='columns')actions='<p>'+(ar?'بعد العوارض الأرضية احسب الأعمدة الرئيسية.':'Après les longrines, calculez les poteaux principaux.')+'</p><button type="button" class="primary" data-project-calc="column">'+(ar?'＋ حساب الأعمدة':'＋ Calculer les poteaux')+'</button>';
 else if(stage==='stair')actions='<p>'+(ar?'احسب السلم بعد الأعمدة، وسيظهر في النموذج ثلاثي الأبعاد.':'Calculez l’escalier après les poteaux; il sera ajouté au modèle 3D.')+'</p><button type="button" class="primary" data-project-calc="stair">'+(ar?'＋ حساب السلم':'＋ Calculer l’escalier')+'</button>';
 else actions='<p>'+(ar?'اختر نوع السقف أولاً، ثم احسب عوارض السقف والبلاطة.':'Choisissez le système de toiture, puis calculez les poutres et la dalle.')+'</p><div class="project-roof-choice"><label>'+(ar?'نظام السقف':'Système de toiture')+'</label><button type="button" class="'+((p.roofType||'solid')==='solid'?'primary':'view')+'" data-roof-type="solid">'+(ar?'خرسانة مسلحة مصمتة بالكامل':'Béton armé plein')+'</button><button type="button" class="'+(p.roofType==='hourdis'?'primary':'view')+'" data-roof-type="hourdis">'+(ar?'هوردي (Hourdis) + طبقة ضغط خرسانية':'Hourdis + dalle de compression')+'</button></div><div class="project-workflow-actions"><button type="button" class="primary" data-project-calc="roofBeam">'+(ar?'＋ عوارض السقف':'＋ Poutres de toiture')+'</button><button type="button" class="view" data-project-calc="roofSlab">'+(ar?(p.roofType==='hourdis'?'＋ حساب الهوردي وطبقة الضغط':'＋ حساب البلاطة المصمتة'):(p.roofType==='hourdis'?'＋ Calculer hourdis et compression':'＋ Calculer la dalle pleine'))+'</button></div>';
 const next=stageIndex>=1&&stageIndex<5?steps[stageIndex+1]:null;
 const canNext=stage==='foundation'?complete.foundation:stage==='groundBeams'?complete.groundBeams:stage==='columns'?complete.columns:stage==='stair'?true:stage==='roof'?complete.roof:false;
 const ready={setup:true,foundation:complete.setup,groundBeams:complete.foundation,columns:complete.groundBeams,stair:complete.columns,roof:complete.stair};
 if(!ready[stage]){
  actions=actions.replace(/<button type="button" ([^>]*data-project-calc=)/g,'<button type="button" disabled $1');
  actions+='<p class="project-stage-lock" role="status">'+(ar?'أكمل المرحلة السابقة أولاً حتى تُفتح حسابات هذه المرحلة.':'Terminez d’abord l’étape précédente pour activer ces calculs.')+'</p>';
 }
 return '<section class="project-workflow"><div class="project-workflow-head"><div><span class="eyebrow">'+(ar?'مراحل إنشاء المشروع':'ÉTAPES DU PROJET')+'</span><h3>'+(ar?'مسار العمل':'Parcours du projet')+'</h3></div><small>'+(stageIndex+1)+' / 6</small></div><div class="project-steps">'+buttons+'</div><div class="project-workflow-current"><h4>'+(ar?steps[stageIndex].ar:steps[stageIndex].fr)+'</h4>'+actions+(next?'<button type="button" class="project-next" data-project-next="'+next.id+'" '+(canNext?'':'disabled')+'>'+(ar?'التالي: '+next.ar:'Suivant : '+next.fr)+' →</button>':'')+'<button type="button" class="primary project-drawing-open" data-project-3d-open>▦ '+(ar?'فتح الرسم 2D و3D':'Ouvrir le dessin 2D et 3D')+' ↗</button>'+'</div></section>';
}
function returnToProjectWorkflow(index){document.body.classList.remove('calculator-mode','prices-mode','home-categories-mode','stage-detail-mode');document.body.classList.add('projects-mode');setPrimaryNav('navProjects');renderProjectDetail(index);window.scrollTo({top:0,behavior:'smooth'});}
function openProjectCalculation(index,kind){
 const p=projects[index];if(!p)return;activeProjectIndex=index;
 const map={foundations:{tool:'foundations',view:'foundation',foundationType:'isolated',foundationAxis:'x'},combinedFooting:{tool:'foundations',view:'foundation',foundationType:'combined',foundationAxis:'x'},sideFooting:{tool:'foundations',view:'foundation',foundationType:'isolated',foundationAxis:'x',modelRole:'sideEccentric'},centralFooting:{tool:'foundations',view:'foundation',foundationType:'isolated',foundationAxis:'x',modelRole:'centralFooting'},redressBeam:{tool:'beam',view:'foundation',elementStage:'tieBeamStage',modelRole:'redressBeam'},stripFooting:{tool:'foundations',view:'foundation',foundationType:'strip',foundationAxis:'x',modelRole:'rearStrip'},stripFootingY:{tool:'foundations',view:'foundation',foundationType:'strip',foundationAxis:'y',modelRole:'rearStrip'},groundBeam:{tool:'beam',view:'groundBeams',elementStage:'groundBeamStage'},column:{tool:'column',view:'columns',elementStage:'groundColumnStage'},stair:{tool:'stair',view:'stair',elementStage:'stairStage'},roofBeam:{tool:'beam',view:'roof',elementStage:'roofBeamStage'},roofSlab:{tool:'slab',view:'roof',elementStage:p.roofType==='hourdis'?'ribbedSlabStage':'solidSlabStage'}};
 const cfg=map[kind];if(!cfg)return;activeProjectView=cfg.view;p.workflowStage=cfg.view;save();tool=cfg.tool;editingTarget=null;
 document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x.dataset.tool===tool));drawTool();
 if(cfg.elementStage&&$('#f-elementStage'))$('#f-elementStage').value=cfg.elementStage;if(cfg.foundationType&&$('#f-foundationType'))$('#f-foundationType').value=cfg.foundationType;if(cfg.foundationAxis&&$('#f-foundationAxis'))$('#f-foundationAxis').value=cfg.foundationAxis;if($('#modelRole'))$('#modelRole').value=cfg.modelRole||'';if(cfg.tool==='foundations'){const axisField=$('#f-foundationAxis')?.closest('.field');if(axisField)axisField.hidden=$('#f-foundationType')?.value!=='strip';calculate();}
 const nav=$('.workspace-nav');if(nav){let back=$('#backToProjectWorkflow');if(!back){back=document.createElement('button');back.type='button';back.id='backToProjectWorkflow';back.className='ghost';nav.appendChild(back);}back.textContent='← '+(lang==='ar'?'العودة إلى المشروع':'Retour au projet');back.onclick=()=>returnToProjectWorkflow(index);let language=nav.querySelector('[data-project-workspace-lang]');if(!language){language=document.createElement('button');language.type='button';language.className='ghost project-language-switch';language.dataset.projectWorkspaceLang='';nav.appendChild(language);language.onclick=toggleLanguage;}language.textContent=lang==='ar'?'Français':'العربية';}
 showCalculator(true);
}
function renderProjectDetail(index){
 const p=projects[index],root=$('#projectDetailView'),list=$('#projectListView');
 if(!p||!root){showProjectList();return;}
 if(list)list.hidden=true;root.hidden=false;
 const ar=lang==='ar',items=p.items||[],currency=ar?'دج':'DA';
 const numberedFootingConcrete=(p.foundationLayout?.foundations||[]).reduce((sum,f)=>sum+(Number(f.L)>0&&Number(f.W)>0&&Number(f.H)>0?Number(f.L)*Number(f.W)*Number(f.H):0),0);
 const concrete=items.reduce((n,x)=>n+savedConcreteVolume(x),0)+numberedFootingConcrete;
 const steel=items.reduce((n,x)=>n+Number(x.summary?.weightKg||0),0)+(p.foundationLayout?.foundations||[]).reduce((n,f)=>n+Number(f.reinforcement?.weightKg||0),0);
 const cost=items.reduce((n,x)=>n+Number(x.summary?.costDA??x.cost?.total??0),0);
 const actual=(p.expenses||[]).reduce((n,x)=>n+Number(x.amountDA||0),0)+(p.purchaseLog||[]).reduce((n,x)=>n+Number(x.amountDA||0),0);
 const names={main:ar?'حديد طولي':'Barres longitudinales',bottom:ar?'حديد سفلي':'Armatures inférieures',top:ar?'حديد علوي':'Armatures supérieures',extra:ar?'حديد إضافي':'Armatures complémentaires',tie:ar?'كادر':'Cadre',tieLarge:ar?'كادر كبير':'Grand cadre',tieSmall:ar?'كادر صغير':'Petit cadre',epingle:ar?'إيپينگل':'Épingle',vertical:ar?'حديد رأسي':'Armatures verticales',horizontal:ar?'حديد أفقي':'Armatures horizontales'};
 const cards=items.map((x,i)=>{
  const d=x.details||{};
  const fields=Object.entries(d).filter(([k,v])=>!['parsedCuts','reinforcementRows','foundationColumnTakeoff'].includes(k)&&v!==undefined&&v!==null&&typeof v!=='object').map(([k,v])=>'<div class="project-detail-pair"><span>'+esc(t(k))+'</span><b>'+esc(String(v))+'</b></div>').join('');
  const fc=d.foundationColumnTakeoff;
  const fcHtml=fc?'<div class="project-detail-sub"><b>'+(ar?'تسليح أعمدة الأساسات':'Armatures des poteaux de fondation')+'</b><div class="project-detail-grid"><div class="project-detail-pair"><span>'+(ar?'عدد الأعمدة':'Poteaux')+'</span><b>'+fmt(fc.foundationCount,0)+'</b></div><div class="project-detail-pair"><span>'+(ar?'حديد الأشاير':'Attentes')+'</span><b>'+fmt(fc.starterBarsTotal,0)+' Ø'+esc(String(fc.starterDiameterMm))+'</b></div><div class="project-detail-pair"><span>'+(ar?'الكادرات':'Cadres')+'</span><b>'+fmt(fc.tiesTotal,0)+' Ø'+esc(String(fc.tieDiameterMm))+'</b></div><div class="project-detail-pair"><span>'+(ar?'خرسانة الأعمدة':'Béton poteaux')+'</span><b>'+fmt(fc.concreteTotalM3)+' m³</b></div></div></div>':'';
  const barRows=(d.reinforcementRows||[]).map(r=>'<tr><td>'+esc(names[r.kind]||r.kind)+'</td><td>Ø'+esc(String(r.diameter??'—'))+'</td><td>'+esc(r.zone||'—')+'</td><td>'+fmt(r.qty,0)+'</td><td>'+fmt(r.length)+' m</td><td>'+(['tie','tieLarge','tieSmall','epingle'].includes(r.kind)?fmt(r.actualSpacing,1)+' cm':'—')+'</td></tr>').join('');
  const columnTableHtml=x.columnTable?'<div class="project-detail-sub project-saved-column-table"><b>'+(ar?'جدول حصر الأعمدة':'Tableau de métré des poteaux')+'</b>'+columnSummaryTableHtml(x.columnTable)+'<button type="button" class="view" data-print-column="'+index+':'+i+'">'+(ar?'طباعة الجدول':'Imprimer le tableau')+'</button></div>':'';
  const barHtml=barRows?'<div class="project-detail-sub"><b>'+(ar?'تفاصيل الحديد والكادرات':'Détail des armatures et cadres')+'</b><div class="project-detail-table"><table><thead><tr><th>'+(ar?'النوع':'Type')+'</th><th>Ø</th><th>'+(ar?'المنطقة':'Zone')+'</th><th>'+(ar?'العدد':'Qté')+'</th><th>'+(ar?'طول القطعة':'Longueur')+'</th><th>'+(ar?'المسافة':'Espacement')+'</th></tr></thead><tbody>'+barRows+'</tbody></table></div></div>':'';
  const allocations=(x.rebarAllocation||[]).map(r=>'<div class="project-detail-pair"><span>Ø'+fmt(r.diameter,0)+' · '+(ar?'قضبان 12م جديدة':'Barres neuves 12m')+'</span><b>'+fmt(r.newBars,0)+' · '+(ar?'بقايا مستعملة':'Chutes réutilisées')+': '+fmt(r.reusedOffcutCount,0)+'</b></div>').join('');
  const allocationHtml=allocations?'<div class="project-detail-sub"><b>'+(ar?'خطة قضبان 12م والبقايا':'Plan des barres de 12m et chutes')+'</b>'+allocations+'</div>':'';
  const costLines=(x.cost?.lines||[]).map(v=>'<div class="project-detail-pair"><span>'+esc(v.label)+'</span><b>'+fmt(v.quantity)+' × '+fmt(v.unitPrice)+' = '+fmt(v.amount)+' '+currency+'</b></div>').join('');
  const costHtml=x.cost?'<div class="project-detail-sub"><b>'+(ar?'تفصيل التكلفة':'Détail du coût')+'</b>'+costLines+'<strong class="project-detail-total">'+(ar?'المجموع':'Total')+': '+fmt(x.cost.total||0)+' '+currency+'</strong>'+(x.cost.complete===false?'<small class="project-detail-warning">'+(ar?'هناك أسعار ناقصة':'Prix manquants')+'</small>':'')+'</div>':'';
  return '<article class="project-calculation"><div class="project-calculation-head"><div><span class="project-calc-number">'+(i+1)+'</span><div><b>'+esc(t(x.tool))+(x.stage?' · '+esc(t(x.stage)):'')+'</b><small>'+esc(x.date?new Date(x.date).toLocaleDateString(ar?'ar-DZ':'fr-FR'):p.date||'')+'</small></div></div><div class="project-actions"><button type="button" class="view" data-edit-item="'+index+':'+i+'">'+t('editItem')+'</button><button type="button" class="delete" data-del-item="'+index+':'+i+'">'+t('deleteItem')+'</button></div></div><div class="project-detail-result"><small>'+(ar?'النتيجة المحفوظة':'Résultat enregistré')+'</small><b>'+esc(x.result||'—')+'</b></div>'+(x.extras?'<p class="project-detail-extra">'+esc(x.extras)+'</p>':'')+(columnTableHtml||'')+(fields?'<div class="project-detail-sub"><b>'+(ar?'الأبعاد ومعطيات الحساب':'Dimensions et paramètres')+'</b><div class="project-detail-grid">'+fields+'</div></div>':'')+fcHtml+barHtml+allocationHtml+costHtml+'</article>';
 }).join('');
 root.innerHTML='<div class="project-detail-toolbar"><div class="project-detail-toolbar-main"><button type="button" class="ghost" data-project-back>← '+(ar?'قائمة المشاريع':'Liste des projets')+'</button><button type="button" class="ghost project-page-back" data-project-page-back>← '+(ar?'رجوع':'Retour')+'</button><button type="button" class="ghost project-language-switch" data-project-lang>'+(ar?'Français':'العربية')+'</button></div><div class="project-detail-toolbar-actions"><button type="button" class="view" data-project-rename>'+t('rename')+'</button><button type="button" class="view" data-project-report>'+t('report')+'</button><button type="button" class="view" data-project-purchase-list>'+(ar?'قائمة الشراء':'Liste d’achat')+'</button><button type="button" class="delete project-delete-button" data-project-delete="'+index+'" aria-label="'+(ar?'حذف المشروع':'Supprimer le projet')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg><span>'+(ar?'حذف المشروع':'Supprimer le projet')+'</span></button></div></div><header class="project-detail-title"><span class="eyebrow">'+(ar?'ملف المشروع':'DOSSIER DU PROJET')+'</span><h2>'+esc(p.name)+'</h2><p>'+(ar?'تاريخ الإنشاء':'Date de création')+': '+esc(p.date||'—')+' · '+items.length+' '+t('tools')+'</p>'+(p.quickDraft?'<div class="quick-draft-warning">'+t('quickDraftWarning')+'</div>':'')+'</header>'+foundationProjectSummaryText(p)+projectWorkflowMarkup(p,index)+projectGridMarkup(p)+(p.grid?.x?.length&&p.grid?.y?.length?projectFoundationNumberMarkup(p):'')+'<button type="button" class="primary project-3d-open" data-project-3d-open>'+t('project3DOpen')+' <span aria-hidden="true">↗</span></button><div class="project-detail-metrics"><div><small>'+(ar?'الخرسانة الإجمالية':'Béton total')+'</small><b>'+fmt(concrete)+' m³</b></div><div><small>'+(ar?'وزن الحديد':'Poids acier')+'</small><b>'+fmt(steel)+' kg</b></div><div><small>'+(ar?'التكلفة المحسوبة':'Coût calculé')+'</small><b>'+fmt(cost)+' '+currency+'</b></div><div><small>'+(ar?'المصاريف الفعلية':'Dépenses réelles')+'</small><b>'+fmt(actual)+' '+currency+'</b></div></div><section class="project-detail-section"><h3>'+(ar?'احتياجات المواد والمشتريات':'Besoins en matériaux et achats')+'</h3>'+projectMaterialsMarkup(p,index)+'</section><section class="project-detail-section"><h3>'+(ar?'الميزانية والمصاريف':'Budget et dépenses')+'</h3>'+projectBudgetMarkup(p,index)+'</section><section class="project-detail-section"><h3>'+(ar?'الحسابات المحفوظة بالتفصيل':'Calculs enregistrés en détail')+'</h3><div class="project-calculations">'+(cards||'<p class="empty">'+(ar?'لا توجد حسابات محفوظة في هذا المشروع بعد.':'Aucun calcul enregistré dans ce projet.')+'</p>')+'</div></section><div class="project-detail-bottom"><button type="button" class="ghost" data-project-back>← '+(ar?'العودة إلى قائمة المشاريع':'Retour aux projets')+'</button></div>';
 root.innerHTML='<div id="projectDetailOverview"'+(activeProjectView==='3d'?' hidden':'')+'>'+root.innerHTML+'</div><section id="project3DPage" class="project-3d-page"'+(activeProjectView==='3d'?'':' hidden')+'><div class="project-3d-page-head"><div><span class="eyebrow">'+t('project3DTitle')+'</span><h2>'+esc(p.name)+'</h2><p>'+t('project3DIntro')+'</p></div><div class="project-3d-actions"><button type="button" class="ghost project-language-switch" data-project-lang-3d>'+(ar?'Français':'العربية')+'</button><button type="button" class="ghost" data-project-3d-back>← '+t('project3DBack')+'</button></div></div><div class="project-3d-metrics"><div><small>'+(ar?'خرسانة محسوبة':'Béton calculé')+'</small><b>'+fmt(concrete)+' m³</b></div><div><small>'+(ar?'حديد محسوب':'Acier calculé')+'</small><b>'+fmt(steel)+' kg</b></div><div><small>'+(ar?'عناصر محفوظة':'Éléments enregistrés')+'</small><b>'+items.length+'</b></div></div>'+projectDrawing2DHtml(p)+projectModel3DHtml(p)+'</section>';
 root.querySelector('[data-project-rename]')?.addEventListener('click',()=>{
  const project=projects[index];if(!project)return;
  const name=prompt(t('nameProject'),project.name);
  if(name&&name.trim()){const old=project.name;project.name=name.trim();if(!save()){project.name=old;renderProjectDetail(index);}}
 });
 root.querySelector('[data-project-delete]')?.addEventListener('click',()=>deleteProject(Number(root.querySelector('[data-project-delete]').dataset.projectDelete)));
 root.querySelectorAll('[data-project-3d-open]').forEach(b=>b.addEventListener('click',()=>{activeProjectView='3d';renderProjectDetail(index);window.scrollTo({top:0,behavior:'smooth'});}));
 root.querySelector('[data-project-3d-back]')?.addEventListener('click',()=>{activeProjectView=p.workflowStage||'setup';renderProjectDetail(index);window.scrollTo({top:0,behavior:'smooth'});});
 root.querySelector('#projectDetailOverview').hidden=activeProjectView==='3d';root.querySelector('#projectDetailOverview').dataset.projectPage=activeProjectView;root.querySelector('#projectDetailOverview').classList.toggle('project-setup-mode',activeProjectView==='setup');root.querySelector('#projectDetailOverview').classList.toggle('project-workflow-mode',activeProjectView!=='setup');root.querySelector('#project3DPage').hidden=activeProjectView!=='3d';
 root.querySelector('[data-grid-save]')?.addEventListener('click',()=>{
  const siteLength=Number(root.querySelector('#siteLength')?.value),siteWidth=Number(root.querySelector('#siteWidth')?.value),facadeDirection='y-max',xs=parseGridSpacing(root.querySelector('#gridXSpacing')?.value),ys=parseGridSpacing(root.querySelector('#gridYSpacing')?.value),sectionRaw=String(root.querySelector('#gridColumnSection')?.value||''),section=sectionRaw.trim()?sectionRaw.match(/^\s*(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)(?:\s*سم)?\s*$/i):null;
  if(!xs||!ys||!section||!Number.isFinite(siteLength)||siteLength<=0||!Number.isFinite(siteWidth)||siteWidth<=0){alert(t('gridInvalid'));return}
  const widthCm=section?Number(section[1].replace(',','.')):0,lengthCm=section?Number(section[2].replace(',','.')):0;if(section&&(widthCm<=0||lengthCm<=0||widthCm>200||lengthCm>200)){alert(t('gridInvalid'));return}
  const candidateGrid={x:xs,y:ys,columnWidthM:widthCm/100,columnLengthM:lengthCm/100,originX:widthCm/200,originY:lengthCm/200};if(!projectGridFitsSite(candidateGrid,{width:siteWidth,length:siteLength})){alert(t('gridExceedsSite'));return}
  const footingL=Number(root.querySelector('#gridFootingL')?.value),footingW=Number(root.querySelector('#gridFootingW')?.value),footingH=Number(root.querySelector('#gridFootingH')?.value);if(!(footingL>0&&footingW>0&&footingH>0)){alert(lang==='ar'?'أدخل قياسات القاعدة الثلاثة بشكل صحيح.':'Saisissez les trois dimensions de la semelle.');return}const old=p.grid,oldSite=p.site,oldFacade=p.facadeDirection,oldLayout=p.foundationLayout;p.site={length:siteLength,width:siteWidth};p.facadeDirection='y-max';p.grid={x:xs,y:ys,columnWidthCm:widthCm,columnLengthCm:lengthCm,columnWidthM:widthCm/100,columnLengthM:lengthCm/100,originX:widthCm/200,originY:lengthCm/200,columnHeightM:Number(old?.columnHeightM||0)};const gridGeometry=projectGridGeometry(p.grid),gridNodes=gridGeometry.xPositions.flatMap((x,i)=>gridGeometry.yPositions.map((y,j)=>({x,y,label:gridAxisLabel(i)+'-'+(j+1)})));const previous=oldLayout?.foundations||[];p.foundationLayout={...(oldLayout||{}),autoFromGrid:true,foundations:gridNodes.map((node,i)=>{const prior=previous[i]||{};const sameDimensions=Math.abs(Number(prior.L)-footingL)<1e-8&&Math.abs(Number(prior.W)-footingW)<1e-8&&Math.abs(Number(prior.H)-footingH)<1e-8;const offsetX=Number(prior.offsetX||0),offsetY=Number(prior.offsetY||0);return{id:i+1,axisX:node.x,axisY:node.y,offsetX,offsetY,positionMode:offsetX||offsetY?'eccentric':'centered',x:node.x+offsetX,y:node.y+offsetY,L:footingL,W:footingW,H:footingH,boundary:prior.boundary||'inside',axisLabel:node.label,centerSource:'grid',...(sameDimensions&&prior.reinforcement?{reinforcement:prior.reinforcement}:{})};}),connections:(oldLayout?.connections||[]).filter(c=>(c.ids||[]).every(id=>id>=1&&id<=gridNodes.length))};if(!save()){if(old)p.grid=old;else delete p.grid;p.site=oldSite;p.facadeDirection=oldFacade;if(oldLayout)p.foundationLayout=oldLayout;else delete p.foundationLayout;return}p.workflowStage='foundation';activeProjectView='foundation';renderProjectDetail(index);
 });
 root.querySelector('[data-grid-clear]')?.addEventListener('click',()=>{if(!confirm(lang==='ar'?'حذف مخطط المحاور وتوزيع الأعمدة؟':'Effacer le plan des axes et l’implantation des poteaux ?'))return;const old=p.grid;delete p.grid;if(!save()){p.grid=old;return}renderProjectDetail(index)});

 root.querySelector('[data-foundation-no-axes]')?.addEventListener('click',()=>{
  const siteWidth=Number(root.querySelector('#fn-site-width')?.value),siteLength=Number(root.querySelector('#fn-site-length')?.value);
  if(!(siteWidth>0&&siteLength>0)){alert(lang==='ar'?'أدخل عرض وطول القطعة أولاً.':'Saisissez d’abord la largeur et la longueur du terrain.');return}
  const oldSite=p.site,oldStage=p.workflowStage,oldView=activeProjectView;
  p.site={...(p.site||{}),width:siteWidth,length:siteLength};p.facadeDirection='y-max';p.workflowStage='foundation';activeProjectView='foundation';
  if(!save()){if(oldSite)p.site=oldSite;else delete p.site;p.workflowStage=oldStage;activeProjectView=oldView;return}
  renderProjectDetail(index);
 });
 root.querySelector('[data-foundation-create]')?.addEventListener('click',()=>{
  const L=Number(root.querySelector('#fn-new-L')?.value),W=Number(root.querySelector('#fn-new-W')?.value),H=Number(root.querySelector('#fn-new-H')?.value),count=Number(root.querySelector('#fn-new-count')?.value),siteWidth=Number(root.querySelector('#fn-site-width')?.value),siteLength=Number(root.querySelector('#fn-site-length')?.value);
  if(!(L>0&&W>0&&H>0&&Number.isInteger(count)&&count>0&&count<=200&&siteWidth>0&&siteLength>0)){alert(t('enter'));return}
  const old=p.foundationLayout||{foundations:[],connections:[]},oldSite=p.site,next=JSON.parse(JSON.stringify(old));p.site={...(p.site||{}),width:siteWidth,length:siteLength};next.foundations=next.foundations||[];let id=next.foundations.reduce((n,f)=>Math.max(n,Number(f.id)||0),0)+1;
  for(let i=0;i<count;i++)next.foundations.push({id:id++,x:null,y:null,L,W,H,boundary:'inside'});
  p.foundationLayout=next;if(!save()){p.foundationLayout=old;if(oldSite)p.site=oldSite;else delete p.site;return}renderProjectDetail(index);
 });
 root.querySelector('[data-foundation-boundary]')?.addEventListener('click',()=>{
  const layout=p.foundationLayout||{foundations:[],connections:[]},ids=foundationNumberList(root.querySelector('#fn-boundary-ids')?.value,layout.foundations.reduce((n,f)=>Math.max(n,f.id),0));
  if(!ids){alert(lang==='ar'?'أدخل أرقاماً صحيحة مثل 1.2.3.4':'Saisissez des numéros valides.');return}
  const mode=root.querySelector('#fn-boundary-mode')?.value||'inside',set=new Set(ids),old=p.foundationLayout,next=JSON.parse(JSON.stringify(layout));
  next.foundations=next.foundations.map(f=>set.has(f.id)?{...f,boundary:mode}:f);p.foundationLayout=next;if(!save()){p.foundationLayout=old;return}renderProjectDetail(index);
 });
 root.querySelector('[data-foundation-add-row]')?.addEventListener('click',()=>{const body=root.querySelector('#fn-pairs-body');if(!body)return;const n=body.querySelectorAll('tr').length+1,row=document.createElement('tr');row.innerHTML='<td>'+n+'</td><td><input class="fn-pair-a" type="number" min="1" step="1" placeholder="1"></td><td><input class="fn-pair-b" type="number" min="1" step="1" placeholder="2"></td><td><button type="button" class="fn-remove-pair">×</button></td>';body.appendChild(row);});
 root.querySelector('#fn-pairs-body')?.addEventListener('click',e=>{const btn=e.target.closest('.fn-remove-pair');if(btn)btn.closest('tr')?.remove();});
 root.querySelector('[data-foundation-strip-add]')?.addEventListener('click',()=>{
  const layout=p.foundationLayout||{foundations:[],connections:[]},ids=foundationNumberList(root.querySelector('#fn-strip-ids')?.value,(layout.foundations||[]).reduce((n,f)=>Math.max(n,Number(f.id)||0),0));
  const width=Number(root.querySelector('#fn-connect-width')?.value),height=Number(root.querySelector('#fn-connect-height')?.value);
  if(!ids||ids.length<2||!(width>0&&height>0)){alert(lang==='ar'?'أدخل رقم قاعدتين على الأقل بالترتيب، مع عرض وارتفاع صحيحين.':'Saisissez au moins deux numéros ordonnés et une section valide.');return}
  const chain=ids.map(id=>(layout.foundations||[]).find(f=>Number(f.id)===id));
  if(chain.some(f=>!f||![Number(f.x),Number(f.y),Number(f.H)].every(Number.isFinite))){alert(lang==='ar'?'مواقع أو مناسيب بعض القواعد غير مكتملة.':'Positions ou niveaux incomplets pour certaines semelles.');return}
  if(chain.some((f,i)=>i>0&&Math.abs(Number(f.H)-Number(chain[0].H))>1e-6)){alert(lang==='ar'?'يجب أن تكون جميع القواعد المختارة على نفس المنسوب لإنشاء قاعدة مستمرة واحدة.':'Toutes les semelles doivent être au même niveau.');return}
  const old=p.foundationLayout,next=JSON.parse(JSON.stringify(layout));next.connections=next.connections||[];
  const duplicate=next.connections.some(c=>c.type==='strip'&&JSON.stringify(c.ids)===JSON.stringify(ids));
  if(!duplicate)next.connections.push({ids,type:'strip',width,height,levelDatum:'footing-bottom',userSelected:true});
  p.foundationLayout=next;if(!save()){p.foundationLayout=old;return}
  alert(lang==='ar'?'تم إنشاء مسار القاعدة المستمرة بين القواعد '+ids.join(' – ')+'.':'Semelle continue créée entre les semelles '+ids.join(' – ')+'.');
  renderProjectDetail(index);
 });
 root.querySelector('[data-foundation-connect]')?.addEventListener('click',()=>{
  const layout=p.foundationLayout||{foundations:[],connections:[]},rows=[...root.querySelectorAll('#fn-pairs-body tr')],width=Number(root.querySelector('#fn-connect-width')?.value),height=Number(root.querySelector('#fn-connect-height')?.value),type=root.querySelector('#fn-connect-type')?.value;
  const pairs=rows.map(row=>[Number(row.querySelector('.fn-pair-a')?.value),Number(row.querySelector('.fn-pair-b')?.value)]);
  if(!pairs.length||pairs.some(pair=>!Number.isInteger(pair[0])||!Number.isInteger(pair[1])||pair[0]<=0||pair[1]<=0||pair[0]===pair[1]||pair.some(id=>!layout.foundations.some(f=>f.id===id)))||!(width>0&&height>0)){alert(lang==='ar'?'تحقق من رقمي كل سطر ومقاسات الربط.':'Vérifiez les deux numéros de chaque ligne et les dimensions.');return}
  const selected=pairs.map(pair=>pair.map(id=>layout.foundations.find(f=>f.id===id)));
  if(selected.some(pair=>pair.some(f=>!Number.isFinite(Number(f.x))||!Number.isFinite(Number(f.y))||!Number.isFinite(Number(f.H))))){alert(lang==='ar'?'بيانات إحدى القواعد غير مكتملة.':'Données incomplètes pour une semelle.');return}
  if(type==='tieBeam'&&selected.some(pair=>Math.abs(Number(pair[0].H)-Number(pair[1].H))>1e-6)){alert(lang==='ar'?'كل عارضة يجب أن تربط قاعدتين لهما نفس المنسوب.':'Chaque longrine doit relier deux semelles au même niveau.');return}
  if(type==='tieBeam'&&selected.some(pair=>{const eccentric=f=>f.positionMode==='eccentric'||Math.abs(Number(f.offsetX)||0)>1e-7||Math.abs(Number(f.offsetY)||0)>1e-7;return eccentric(pair[0])===eccentric(pair[1]);})){alert(lang==='ar'?'عارضة الربط هنا تكون بين قاعدة جانبية لا مركزية وقاعدة مركزية مقابلة. راجع إزاحة القاعدتين ثم احفظ المواقع.':'Une longrine doit relier une semelle latérale excentrée à une semelle centrale. Vérifiez les décalages puis enregistrez les positions.');return}
  if(selected.some(pair=>Math.hypot(Number(pair[1].x)-Number(pair[0].x),Number(pair[1].y)-Number(pair[0].y))<1e-7)){alert(lang==='ar'?'قاعدتان في أحد الأسطر لهما نفس المركز.':'Deux semelles d’une ligne ont le même centre.');return}
  const old=p.foundationLayout,next=JSON.parse(JSON.stringify(layout));next.connections=next.connections||[];const paths=[];for(const pair of pairs){const last=paths[paths.length-1];if(last&&last.type===type&&last.ids[last.ids.length-1]===pair[0])last.ids.push(pair[1]);else paths.push({ids:[...pair],type,width,height,levelDatum:type==='tieBeam'?'footing-bottom':'axis'});}for(const path of paths){if(path.type==='tieBeam'&&path.ids.length>2){const chain=path.ids.map(id=>next.foundations.find(f=>f.id===id));if(chain.some((f,i)=>i>0&&Math.abs(Number(f.H)-Number(chain[0].H))>1e-6)){alert(lang==='ar'?'يجب أن تكون جميع قواعد المسار المستمر على نفس المنسوب.':'Toutes les semelles du parcours continu doivent être au même niveau.');return}}next.connections.push(path);}p.foundationLayout=next;if(!save()){p.foundationLayout=old;return}renderProjectDetail(index);
 });
 root.querySelector('[data-foundation-rebar-all]')?.addEventListener('click',()=>{
  const layout=p.foundationLayout||{foundations:[],connections:[]},diameterMm=Number(root.querySelector('#fn-global-diameter')?.value),mesh=root.querySelector('#fn-global-mesh')?.value==='top-bottom'?'top-bottom':'bottom',layerCount=mesh==='top-bottom'?2:1;
  if(![8,10,12,14,16,20].includes(diameterMm)){alert(lang==='ar'?'اختر قطراً صحيحاً.':'Choisissez un diamètre valide.');return}
  if(!layout.foundations?.length){alert(lang==='ar'?'لا توجد قواعد لحسابها.':'Aucune semelle à calculer.');return}
  const old=p.foundationLayout,next=JSON.parse(JSON.stringify(layout));next.rebarSettings={diameterMm,mesh};
  try{for(const target of next.foundations){const takeoff=CalcEngine.foundationGridTakeoff(Number(target.L),Number(target.W),layerCount,{diameterX:diameterMm,diameterY:diameterMm,spacingXcm:15,spacingYcm:15,deductionCm:5,bendLengthCm:20,stockLengthM:12});const rows=takeoff.bars.map(row=>({...row,qty:row.qty*layerCount,weightKg:row.qty*layerCount*row.length*(row.diameter*row.diameter/162)}));const cutsByDiameter={};for(const row of rows){const d=String(row.diameter);cutsByDiameter[d]=cutsByDiameter[d]||[];for(let q=0;q<row.qty;q++)cutsByDiameter[d].push(...row.cutLengths);}const stock=Object.entries(cutsByDiameter).map(([diameter,cuts])=>({diameter:Number(diameter),...CalcEngine.cutPlan(cuts,12)}));const weightKg=rows.reduce((sum,row)=>sum+row.weightKg,0),stockBars=stock.reduce((sum,x)=>sum+x.bars,0);target.reinforcement={calculated:true,diameterMm,diameterX:diameterMm,diameterY:diameterMm,mesh,layerCount,spacingXcm:15,spacingYcm:15,deductionCm:5,bendLengthCm:20,stockLengthM:12,rows,stock,weightKg,stockBars};}}catch(error){alert(lang==='ar'?'تعذر حساب تسليح إحدى القواعد. تحقق من أبعادها.':'Impossible de calculer une semelle. Vérifiez ses dimensions.');return}
  p.foundationLayout=next;if(!save()){p.foundationLayout=old;return}renderProjectDetail(index);
 });
 root.querySelector('[data-foundation-layout-save]')?.addEventListener('click',()=>{
  const old=p.foundationLayout||{foundations:[],connections:[]},next=JSON.parse(JSON.stringify(old));let valid=true;
  next.foundations=next.foundations.map(f=>{const read=id=>{const raw=root.querySelector('#fn-'+id+'-'+f.id)?.value;if(raw===undefined||String(raw).trim()==='')return NaN;return Number(raw)};const L=read('l'),W=read('w'),H=read('h'),offsetX=read('ox'),offsetY=read('oy'),axisX=Number.isFinite(Number(f.axisX))?Number(f.axisX):Number(f.x)-Number(f.offsetX||0),axisY=Number.isFinite(Number(f.axisY))?Number(f.axisY):Number(f.y)-Number(f.offsetY||0),x=axisX+offsetX,y=axisY+offsetY;if(!(Number.isFinite(axisX)&&Number.isFinite(axisY)&&Number.isFinite(offsetX)&&Number.isFinite(offsetY)&&L>0&&W>0&&H>0)){valid=false;return f}if(axisX<x-L/2-1e-7||axisX>x+L/2+1e-7||axisY<y-W/2-1e-7||axisY>y+W/2+1e-7){valid=false;return f}const geometryChanged=Math.abs(Number(f.L)-L)>1e-8||Math.abs(Number(f.W)-W)>1e-8||Math.abs(Number(f.H)-H)>1e-8;return{...f,axisX,axisY,offsetX,offsetY,positionMode:Math.abs(offsetX)>1e-8||Math.abs(offsetY)>1e-8?'eccentric':'centered',x,y,L,W,H,...(geometryChanged?{reinforcement:null}:{})}});
  if(!valid){alert(lang==='ar'?'أدخل إحداثيات ومقاسات صحيحة لكل قاعدة قبل الحفظ.':'Saisissez des coordonnées et dimensions valides pour chaque semelle.');return}
  const siteW=Number(p.site?.width)||10,siteL=Number(p.site?.length)||14,outside=next.foundations.map(f=>{const x=f.x-f.L/2,y=f.y-f.W/2,sides=[];if(x< -1e-7)sides.push('outsideXMin');if(x+f.L>siteW+1e-7)sides.push('outsideXMax');if(y< -1e-7)sides.push('outsideYMin');if(y+f.W>siteL+1e-7)sides.push('outsideYMax');return{...f,sides}}).filter(f=>f.sides.length),unauthorized=outside.filter(f=>f.boundary==='inside'||(f.boundary!=='outsideAll'&&f.sides.some(side=>!String(f.boundary||'').split(',').includes(side))));
  if(unauthorized.length){alert((lang==='ar'?'لم يتم الحفظ. القواعد التالية تتجاوز جهات غير مسموح بها حسب إعداد أرقامها: ':'Enregistrement refusé. Dépassement non autorisé pour : ')+unauthorized.map(f=>f.id+' ('+f.sides.join('/')+')').join(', '));return}
  p.foundationLayout=next;if(!save()){p.foundationLayout=old;return}
  if(outside.length)alert((lang==='ar'?'تنبيه: القواعد المتجاوزة المسموح بها: ':'Attention, fondations débordantes autorisées : ')+outside.map(f=>f.id).join(', ')+(lang==='ar'?'. تحقق من الملكية وحقوق الجوار وإمكانية التنفيذ.':' . Vérifiez la propriété, le voisinage et la faisabilité.'));
  renderProjectDetail(index);
 });

 root.querySelectorAll('[data-print-column]').forEach(b=>b.onclick=()=>{const [pi,ii]=b.dataset.printColumn.split(':').map(Number);printColumnResult(projects[pi]?.items?.[ii]);});
 root.querySelectorAll('[data-model-view]').forEach(b=>b.onclick=()=>{modelViewMode=b.dataset.modelView;modelZoom=1;modelPanX=0;modelPanY=0;renderProjectDetail(index);});
 root.querySelectorAll('[data-model-rotate]').forEach(b=>b.onclick=()=>{projectModelAngle=(projectModelAngle+Number(b.dataset.modelRotate)+360)%360;renderProjectDetail(index);});
 root.querySelectorAll('[data-model-zoom]').forEach(b=>b.onclick=()=>{modelZoom=Math.max(1,Math.min(5,modelZoom+Number(b.dataset.modelZoom)));renderProjectDetail(index);});
 root.querySelector('[data-model-reset]')?.addEventListener('click',()=>{modelZoom=1;modelPanX=0;modelPanY=0;renderProjectDetail(index);});
 root.querySelector('[data-model-labels]')?.addEventListener('click',()=>{modelShowLabels=!modelShowLabels;renderProjectDetail(index);});
 root.querySelector('[data-model-slab]')?.addEventListener('click',()=>{modelShowSlab=!modelShowSlab;renderProjectDetail(index);});
 const foundationPlanSvg=root.querySelector('[data-foundation-plan-svg]');
 if(foundationPlanSvg){
  let footingDrag=null;
  const svgPoint=ev=>{const pt=foundationPlanSvg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;return pt.matrixTransform(foundationPlanSvg.getScreenCTM().inverse());};
  const guide=foundationPlanSvg.querySelector('[data-foundation-guide]');
  foundationPlanSvg.addEventListener('pointerdown',ev=>{
   const target=ev.target.closest('[data-foundation-drag]');if(!target||(ev.button!==undefined&&ev.button!==0))return;
   const id=Number(target.dataset.foundationDrag),f=(p.foundationLayout?.foundations||[]).find(item=>Number(item.id)===id);if(!f)return;
   const pt=svgPoint(ev),scale=Number(foundationPlanSvg.dataset.planScale),ox=Number(foundationPlanSvg.dataset.planOx),oy=Number(foundationPlanSvg.dataset.planOy),height=Number(foundationPlanSvg.dataset.planHeight);
   footingDrag={id,target,pointerId:ev.pointerId,startPoint:pt,startX:Number(f.x),startY:Number(f.y),axisX:Number.isFinite(Number(f.axisX))?Number(f.axisX):Number(f.x)-Number(f.offsetX||0),axisY:Number.isFinite(Number(f.axisY))?Number(f.axisY):Number(f.y)-Number(f.offsetY||0),scale,ox,oy,height,dx:0,dy:0};
   target.style.cursor='grabbing';ev.preventDefault();try{foundationPlanSvg.setPointerCapture(ev.pointerId)}catch{}
  });
  window.addEventListener('pointermove',ev=>{
   if(!footingDrag||footingDrag.pointerId!==ev.pointerId)return;
   const d=footingDrag,pt=svgPoint(ev),rawDx=(pt.x-d.startPoint.x)/d.scale,rawDy=-(pt.y-d.startPoint.y)/d.scale;if(!d.lockAxis){if(Math.hypot(rawDx,rawDy)<.025)return;d.lockAxis=Math.abs(rawDx)>=Math.abs(rawDy)?'x':'y';}const dx=d.lockAxis==='x'?rawDx:0,dy=d.lockAxis==='y'?rawDy:0,f=(p.foundationLayout?.foundations||[]).find(item=>Number(item.id)===d.id);if(!f)return;
   const L=Number(f.L),W=Number(f.W),siteW=Number(p.site?.width)||10,siteL=Number(p.site?.length)||14;
   const minX=Math.max(d.axisX-L/2,L/2),maxX=Math.min(d.axisX+L/2,siteW-L/2),minY=Math.max(d.axisY-W/2,W/2),maxY=Math.min(d.axisY+W/2,siteL-W/2);
   if(minX>maxX||minY>maxY)return;
   const x=Math.max(minX,Math.min(maxX,d.startX+dx)),y=Math.max(minY,Math.min(maxY,d.startY+dy));d.dx=x-d.startX;d.dy=y-d.startY;
   d.target.setAttribute('transform','translate('+(d.dx*d.scale)+' '+(-d.dy*d.scale)+')');
   if(guide){guide.setAttribute('x1',d.ox+d.axisX*d.scale);guide.setAttribute('y1',d.height-d.oy-d.axisY*d.scale);guide.setAttribute('x2',d.ox+x*d.scale);guide.setAttribute('y2',d.height-d.oy-y*d.scale);guide.setAttribute('visibility','visible');}
  });
  const finishFoundationDrag=ev=>{
   if(!footingDrag||footingDrag.pointerId!==ev.pointerId)return;
   const d=footingDrag;footingDrag=null;d.target.style.cursor='grab';if(guide)guide.setAttribute('visibility','hidden');
   if(Math.hypot(d.dx,d.dy)<.015){d.target.removeAttribute('transform');return;}
   const f=(p.foundationLayout?.foundations||[]).find(item=>Number(item.id)===d.id);if(!f)return;
   const axisX=Number.isFinite(Number(f.axisX))?Number(f.axisX):d.axisX,axisY=Number.isFinite(Number(f.axisY))?Number(f.axisY):d.axisY;
   f.axisX=axisX;f.axisY=axisY;f.x=d.startX+d.dx;f.y=d.startY+d.dy;f.offsetX=f.x-axisX;f.offsetY=f.y-axisY;f.positionMode=(Math.abs(f.offsetX)>1e-8||Math.abs(f.offsetY)>1e-8)?'eccentric':'centered';f.boundary=f.boundary||'inside';
   const oxInput=root.querySelector('#fn-ox-'+d.id),oyInput=root.querySelector('#fn-oy-'+d.id),xInput=root.querySelector('#fn-x-'+d.id),yInput=root.querySelector('#fn-y-'+d.id);if(oxInput)oxInput.value=String(f.offsetX);if(oyInput)oyInput.value=String(f.offsetY);if(xInput)xInput.value=String(f.x);if(yInput)yInput.value=String(f.y);
   renderProjectDetail(index);
  };
  window.addEventListener('pointerup',finishFoundationDrag);window.addEventListener('pointercancel',finishFoundationDrag);
 }
 const modelSvg=root.querySelector('[data-model-svg]');if(modelSvg){let drag=null;const applyView=()=>{const w=Number(modelSvg.dataset.modelBaseWidth),h=Number(modelSvg.dataset.modelBaseHeight),vw=w/modelZoom,vh=h/modelZoom;modelSvg.setAttribute('viewBox',(((w-vw)/2)+modelPanX)+' '+(((h-vh)/2)+modelPanY)+' '+vw+' '+vh)};modelSvg.addEventListener('pointerdown',ev=>{if(ev.button!==undefined&&ev.button!==0)return;drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,panX:modelPanX,panY:modelPanY};modelSvg.setPointerCapture(ev.pointerId);});modelSvg.addEventListener('pointermove',ev=>{if(!drag||drag.id!==ev.pointerId)return;const r=modelSvg.getBoundingClientRect(),w=Number(modelSvg.dataset.modelBaseWidth),h=Number(modelSvg.dataset.modelBaseHeight);modelPanX=drag.panX-(ev.clientX-drag.x)*(w/modelZoom/Math.max(1,r.width));modelPanY=drag.panY-(ev.clientY-drag.y)*(h/modelZoom/Math.max(1,r.height));applyView();});const stopDrag=ev=>{if(drag&&drag.id===ev.pointerId)drag=null};modelSvg.addEventListener('pointerup',stopDrag);modelSvg.addEventListener('pointercancel',stopDrag);}
 root.querySelectorAll('[data-project-back]').forEach(b=>b.onclick=showProjectList);
 root.querySelector('[data-project-page-back]')?.addEventListener('click',()=>{const order=['setup','foundation','groundBeams','columns','stair','roof'];const current=Math.max(0,order.indexOf(activeProjectView));if(current===0){showProjectList();return;}activeProjectView=order[current-1];p.workflowStage=activeProjectView;save();renderProjectDetail(index);window.scrollTo({top:0,behavior:'smooth'});});
 root.querySelector('[data-project-lang]')?.addEventListener('click',toggleLanguage);
 root.querySelector('[data-project-lang-3d]')?.addEventListener('click',toggleLanguage);
 root.querySelectorAll('[data-project-step]').forEach(b=>b.onclick=()=>{activeProjectView=b.dataset.projectStep;p.workflowStage=activeProjectView;save();renderProjectDetail(index);});
 root.querySelector('[data-scroll-grid]')?.addEventListener('click',()=>{root.querySelector('.project-grid-setup')?.scrollIntoView({behavior:'smooth',block:'start'});root.querySelector('#siteLength')?.focus({preventScroll:true});});
 root.querySelectorAll('[data-project-calc]').forEach(b=>b.onclick=()=>openProjectCalculation(index,b.dataset.projectCalc));
 root.querySelectorAll('[data-roof-type]').forEach(b=>b.onclick=()=>{p.roofType=b.dataset.roofType;save();renderProjectDetail(index);});
 root.querySelectorAll('[data-project-next]').forEach(b=>b.onclick=()=>{activeProjectView=b.dataset.projectNext;p.workflowStage=activeProjectView;save();renderProjectDetail(index);window.scrollTo({top:0,behavior:'smooth'});});
 root.querySelector('[data-project-report]')?.addEventListener('click',()=>printProjectReport(projects[index]));
 root.querySelector('[data-project-purchase-list]')?.addEventListener('click',()=>printProjectPurchaseList(projects[index]));
 root.querySelectorAll('[data-budget]').forEach(b=>b.onclick=()=>setProjectBudget(Number(b.dataset.budget)));
 root.querySelectorAll('[data-expense-add]').forEach(b=>b.onclick=()=>addProjectExpense(Number(b.dataset.expenseAdd)));
 root.querySelectorAll('[data-expense-del]').forEach(b=>b.onclick=()=>{const [pi,ei]=b.dataset.expenseDel.split(':').map(Number);deleteProjectExpense(pi,ei)});
 root.querySelectorAll('[data-purchase-add]').forEach(b=>b.onclick=()=>registerProjectPurchase(Number(b.dataset.purchaseAdd)));
 root.querySelectorAll('[data-purchase-del]').forEach(b=>b.onclick=()=>{const [pi,ii]=b.dataset.purchaseDel.split(':').map(Number);deleteProjectPurchase(pi,ii)});
 root.querySelectorAll('[data-material-buy]').forEach(b=>b.onclick=()=>{const [pi,...rest]=b.dataset.materialBuy.split(':');setMaterialPurchased(Number(pi),rest.join(':'));});
 root.querySelectorAll('[data-edit-item]').forEach(b=>b.onclick=()=>{const [pi,ii]=b.dataset.editItem.split(':').map(Number);showProjectList();editSavedItem(pi,ii)});
 root.querySelectorAll('[data-del-item]').forEach(b=>b.onclick=()=>{const [pi,ii]=b.dataset.delItem.split(':').map(Number);deleteSavedItem(pi,ii)});
}

function deleteProject(index){
 const project=projects[index];if(!project)return;
 const message=lang==='ar'?'هل تريد حذف المشروع «'+project.name+'» نهائياً مع جميع حساباته ومشترياته ومصاريفه؟ لا يمكن التراجع عن هذا الحذف.':'Supprimer définitivement le projet «'+project.name+'» avec ses calculs, achats et dépenses ? Cette action est irréversible.';
 if(!confirm(message))return;
 const removed=projects.splice(index,1)[0];
 if(!save()){projects.splice(index,0,removed);renderProjects();return;}
 if(activeProjectIndex===index){activeProjectIndex=null;activeProjectView='setup';showProjectList();}
 else if(activeProjectIndex!==null&&activeProjectIndex>index)activeProjectIndex--;
 renderProjects();window.scrollTo({top:0,behavior:'smooth'});
}
function renderProjects(){
 $('#projectCount').textContent=projects.length;
 const root=$('#projects');
 if(!projects.length){root.innerHTML='<p class="empty">'+t('empty')+'</p>';return;}
 root.innerHTML=projects.map((p,i)=>'<button type="button" class="project project-name-card" data-project-open="'+i+'" aria-label="'+esc(p.name)+' — '+(lang==='ar'?'اضغط مطولاً للحذف':'appui long pour supprimer')+'"><b>'+esc(p.name)+'</b><small class="project-longpress-hint">'+(lang==='ar'?'اضغط مطولاً للحذف':'Appui long pour supprimer')+'</small></button>').join('');
 root.querySelectorAll('[data-project-open]').forEach(card=>{
  let holdTimer=null,longPressed=false;
  const cancelHold=()=>{if(holdTimer!==null){clearTimeout(holdTimer);holdTimer=null;}};
  card.addEventListener('pointerdown',event=>{
   if(event.pointerType==='mouse'&&event.button!==0)return;
   longPressed=false;cancelHold();
   holdTimer=setTimeout(()=>{holdTimer=null;longPressed=true;card.classList.add('project-delete-armed');deleteProject(Number(card.dataset.projectOpen));card.classList.remove('project-delete-armed');},650);
  });
  card.addEventListener('pointerup',cancelHold);
  card.addEventListener('pointerleave',cancelHold);
  card.addEventListener('pointercancel',cancelHold);
  card.addEventListener('contextmenu',event=>{event.preventDefault();cancelHold();if(longPressed)return;longPressed=true;deleteProject(Number(card.dataset.projectOpen));});
  card.addEventListener('click',event=>{
   if(longPressed){event.preventDefault();event.stopPropagation();longPressed=false;return;}
   showProjectDetail(Number(card.dataset.projectOpen));
  });
 });
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function createQuickProject(){
 const length=Number($('#quickSiteLength')?.value),width=Number($('#quickSiteWidth')?.value),upperFloors=Number($('#quickUpperFloors')?.value),garages=Number($('#quickGarageCount')?.value),entrance=!!$('#quickEntrance')?.checked;const groundH=garages>0?4.20:3.20,upperH=3.00;
 if(!(length>=6&&length<=60&&width>=6&&width<=40&&Number.isInteger(upperFloors)&&upperFloors>=1&&upperFloors<=6&&Number.isInteger(garages)&&garages>=0&&garages<=3)){alert(t('quickInvalid'));return}
 const openings=garages+(entrance?1:0),xBays=Math.max(openings||1,Math.ceil((width-.3)/4.2)),yBays=Math.max(1,Math.ceil((length-.3)/4.2)),dx=(width-.3)/xBays,dy=(length-.3)/yBays,clear=dx-.3;
 if(garages&&clear<2.5||entrance&&clear<1.1){alert(t('quickGarageSpace'));return}
 const x=Array(xBays).fill(dx),y=Array(yBays).fill(dy),nodes=(xBays+1)*(yBays+1),col=.30,origin=.15,upperLevels=[];
 for(let f=0;f<upperFloors;f++)upperLevels.push(groundH+f*upperH);
 const makeColumn=(stage,z,height,label)=>({tool:'column',stage,position:{x:0,y:0,z},details:{elementStage:stage,length:col,width:col,height,count:nodes},result:nodes+' '+(lang==='ar'?'عمودًا':'poteaux'),extras:'توزيع تصوري تلقائي — مقطع رمزي يحتاج إلى تحقق إنشائي.',date:new Date().toISOString(),summary:{costDA:0,weightKg:0,concreteM3:nodes*col*col*height,steelLengthM:0}});
 const items=[makeColumn('groundColumnStage',0,groundH,'RDC')];
 for(let f=0;f<upperFloors;f++)items.push({tool:'slab',stage:'floorSlabStage',position:{x:0,y:0,z:groundH+f*upperH},details:{elementStage:'floorSlabStage',length:width,width:length,height:.18,count:1},result:'Plancher '+(f+1),extras:'سماكة رمزية للعرض فقط.',date:new Date().toISOString(),summary:{costDA:0,weightKg:0,concreteM3:width*length*.18,steelLengthM:0}});
 const roofZ=groundH+upperFloors*upperH;
 items.push({tool:'slab',stage:'roofSlabStage',position:{x:0,y:0,z:roofZ},details:{elementStage:'roofSlabStage',length:width,width:length,height:.18,count:1},result:lang==='ar'?'بلاطة السطح':'Dalle de toiture',extras:'سماكة رمزية للعرض فقط.',date:new Date().toISOString(),summary:{costDA:0,weightKg:0,concreteM3:width*length*.18,steelLengthM:0}});
 const frontY=length-.20,openingBays=new Map();
 for(let i=0;i<garages;i++)openingBays.set(i,{type:'garage',width:clear});
 if(entrance){const bay=xBays-1;openingBays.set(bay,{type:'entrance',width:Math.min(1.3,clear)});}
 for(let i=0;i<xBays;i++){
  const left=origin+i*dx+.15,opening=openingBays.get(i);
  if(opening){
   const ox=left+(dx-opening.width)/2,lintelZ=opening.type==='garage'?2.55:2.20,lintelH=.25;
   items.push({tool:'wall',stage:'facadeOpening',position:{x:ox,y:frontY,z:lintelZ},details:{length:opening.width,width:.20,wallDepth:.20,height:lintelH,count:1},result:opening.type==='garage'?'Garage opening lintel':'Entrance opening lintel',extras:'عنصر واجهة تصوري فقط، وليس تفصيلاً إنشائيًا معتمدًا.',date:new Date().toISOString(),summary:{costDA:0,weightKg:0,concreteM3:0,steelLengthM:0}});
  }else{
   items.push({tool:'wall',stage:'facadeWall',position:{x:left,y:frontY,z:0},details:{length:Math.max(.2,dx-.3),width:.20,wallDepth:.20,height:2.8,count:1},result:lang==='ar'?'جزء واجهة مصمت':'Mur de façade',extras:'عنصر معماري تصوري.',date:new Date().toISOString(),summary:{costDA:0,weightKg:0,concreteM3:0,steelLengthM:0}});
  }
 }
 const geo={x,y,originX:origin,originY:origin,columnWidthCm:30,columnLengthCm:30,columnWidthM:col,columnLengthM:col,columnHeightM:groundH};
 const xPositions=[origin];x.forEach(v=>xPositions.push(xPositions[xPositions.length-1]+v));const yPositions=[origin];y.forEach(v=>yPositions.push(yPositions[yPositions.length-1]+v));
 // Explicit upper-storey columns are placed on every generated grid node.
 for(const level of upperLevels)for(const cx of xPositions)for(const cy of yPositions)items.push({tool:'column',stage:'quickUpperColumnStage',position:{x:cx-col/2,y:cy-col/2,z:level,modelRole:'quickUpperColumn'},details:{elementStage:'quickUpperColumnStage',length:col,width:col,height:upperH,count:1},result:lang==='ar'?'عمود طابق علوي':'Poteau d’étage',extras:'عمود تصوري بمقطع رمزي، يحتاج إلى تحقق إنشائي.',date:new Date().toISOString(),summary:{costDA:0,weightKg:0,concreteM3:col*col*upperH,steelLengthM:0}});
 // Automatic frame beams on every grid span at each floor and roof level.
 const frameLevels=[groundH,...Array.from({length:upperFloors},(_,i)=>groundH+(i+1)*upperH)];
 for(let levelIndex=0;levelIndex<frameLevels.length;levelIndex++){
  const level=frameLevels[levelIndex],stage=levelIndex===frameLevels.length-1?'roofBeamStage':'mainBeamStage';
  const addFrameBeam=(axis,x0,y0,beamLength)=>{
   const alongX=axis==='x',bw=.30,bh=.40;
   const position={x:alongX?x0:x0-bw/2,y:alongX?y0-bw/2:y0,z:level-bh,modelRole:'quickFrameBeam'};
   items.push({tool:'beam',stage,position,details:{elementStage:stage,length:alongX?beamLength:bw,width:alongX?bw:beamLength,height:bh,count:1},result:lang==='ar'?'عارضة إطار تلقائية':'Poutre de trame automatique',extras:'عنصر تصوري بمقطع رمزي، يحتاج إلى تحقق إنشائي.',date:new Date().toISOString(),summary:{costDA:0,weightKg:0,concreteM3:beamLength*bw*bh,steelLengthM:0}});
  };
  for(let i=0;i<x.length;i++)for(const yy of yPositions)addFrameBeam('x',xPositions[i],yy,x[i]);
  for(const xx of xPositions)for(let j=0;j<y.length;j++)addFrameBeam('y',xx,yPositions[j],y[j]);
 }
 const foundations=xPositions.flatMap((cx,i)=>yPositions.map((cy,j)=>{
  const L=Math.min(1.2,Math.max(.75,dx*.55)),W=Math.min(1.2,Math.max(.75,dy*.55));
  const fx=Math.max(L/2,Math.min(width-L/2,cx)),fy=Math.max(W/2,Math.min(length-W/2,cy));
  return{id:i*(yBays+1)+j+1,x:fx,y:fy,axisX:cx,axisY:cy,L,W,H:.40,boundary:'inside',positionMode:(Math.abs(fx-cx)+Math.abs(fy-cy))>1e-6?'eccentric':'centered',symbolic:true};
 }));
 const connections=[];for(let i=0;i<=xBays;i++)connections.push({type:'beam',ids:yPositions.map((_,j)=>i*(yBays+1)+j+1),width:.30,height:.40});for(let j=0;j<=yBays;j++)connections.push({type:'beam',ids:xPositions.map((_,i)=>i*(yBays+1)+j+1),width:.30,height:.40});
 const p={name:(lang==='ar'?'مشروع سريع ':'Projet rapide ')+width+' × '+length+' م',date:new Date().toLocaleDateString(lang==='ar'?'ar-DZ':'fr-FR'),items,rebarOffcutsByDiameter:{},site:{length,width},facadeDirection:'y-max',grid:geo,foundationLayout:{autoFromGrid:true,foundations,connections},workflowStage:'foundation',quickDraft:{upperFloors,garages,entrance,groundHeight:groundH,upperHeight:upperH,frontage:'+Y',symbolicSections:true,generatedAt:new Date().toISOString()}};
 projects.unshift(p);activeProjectIndex=0;activeProjectView='3d';
 if(save()){renderProjectDetail(0);window.scrollTo({top:0,behavior:'smooth'});}
}
function createProject(){const name=prompt(t('nameProject'));if(!name||!name.trim())return;const p={name:name.trim(),date:new Date().toLocaleDateString(),items:[],rebarOffcutsByDiameter:{},site:{},grid:null,facadeDirection:'y-max',workflowStage:'setup'};projects.unshift(p);activeProjectIndex=null;activeProjectView='setup';if(save())showProjectList();window.scrollTo({top:0,behavior:'smooth'});}
// Amine demo footprint is measured face-to-face; grid origin offsets column axes by half a section.
function createAminDemoProject(){const existing=projects.findIndex(p=>p.demoKey==='amin-10x15-16');if(existing>=0){const saved=projects[existing];if(saved.grid?.originX===undefined||saved.grid?.originY===undefined){saved.grid={x:[3.23,3.24,3.23],y:[4.9,4.9,4.9],originX:0.15,originY:0.15,columnWidthCm:30,columnLengthCm:30,columnWidthM:0.30,columnLengthM:0.30,columnHeightM:3};save();}activeProjectIndex=existing;activeProjectView='3d';renderProjectDetail(existing);return;}const p={name:'أمين',date:new Date().toLocaleDateString(),items:[],rebarOffcutsByDiameter:{},demoKey:'amin-10x15-16',grid:{x:[3.23,3.24,3.23],y:[4.9,4.9,4.9],originX:0.15,originY:0.15,columnWidthCm:30,columnLengthCm:30,columnWidthM:0.30,columnLengthM:0.30,columnHeightM:3}};projects.unshift(p);activeProjectIndex=0;activeProjectView='3d';if(save())renderProjectDetail(0);}
// Fresh 10 x 14 m verification project. Geometry only: no structural sizes or quantities are fabricated.
function applyTest1014HorizontalAxes(p){
 if(!p||p.demoKey!=='test-10x14-16')return;
 p.grid={...(p.grid||{}),x:[3.70,3.70,2.30]};
 for(const item of p.items||[]){
  if(!['groundBeamStage','roofBeamStage'].includes(item.details?.elementStage))continue;
  const length=Number(item.details?.length||0);
  if(Math.abs(length-3.23)<0.011){item.details.length=3.70;item.result=String(item.details.count||0)+' عوارض بطول 3.70 م';}
  else if(Math.abs(length-3.24)<0.011){item.details.length=2.30;item.result=String(item.details.count||0)+' عوارض بطول 2.30 م';}
 }
}
function createTest1014Project(){
 const key='test-10x14-16';
 const existing=projects.findIndex(p=>p.demoKey===key);
 if(existing>=0){applyTest1014HorizontalAxes(projects[existing]);save();activeProjectIndex=existing;activeProjectView='3d';renderProjectDetail(existing);return;}
 const make=(tool,stage,position,details,result,concreteM3=0)=>({
  tool,stage,position:{x:0,y:0,z:0,...position},details:{...details},
  result,extras:'بيانات اختبار افتراضية — ليست مخططًا إنشائيًا للتنفيذ.',
  date:new Date().toISOString(),
  summary:{costDA:0,weightKg:0,concreteM3,steelLengthM:0}
 });
 const foundationDetails={foundationType:'isolatedGroup',length:1.60,width:1.60,height:0.45,count:8,concreteWaste:0,foundationColumnEnabled:true,foundationColumnLength:0.30,foundationColumnWidth:0.30,foundationColumnHeight:0.70,foundationStarterLength:1.20,foundationStarterBars:4,foundationStarterDiameter:12,foundationStarterBend:70,foundationTieDiameter:8,foundationTieSpacing:15,foundationTieCover:3,foundationTieHooks:24};
 const centralDetails={...foundationDetails,length:1.50,width:1.50,count:8};
 const items=[
  make('foundations','footingStage',{modelRole:'sideEccentric'},foundationDetails,'9.216 m³',9.216),
  make('foundations','footingStage',{modelRole:'centralFooting'},centralDetails,'8.100 m³',8.1),
  make('beam','tieBeamStage',{modelRole:'redressBeam',z:0},{elementStage:'tieBeamStage',length:3.20,width:0.30,height:0.40,count:8},'8 عوارض ربط'),
  make('foundations','stripStage',{modelRole:'rearStrip',z:-0.50},{length:10,width:0.50,height:0.50,count:1},'2.500 m³',2.5),
  make('voile','',{modelRole:'rearVoile',z:0},{length:10,width:0.20,height:2.80,count:1,voileOpenings:0,concreteWaste:0},'5.600 m³',5.6),
  ...[
   [3.70,8],[2.30,4],[4.56,4],[4.57,8]
  ].map(([length,count])=>make('beam','groundBeamStage',{z:0},{elementStage:'groundBeamStage',length,width:0.30,height:0.40,count},count+' عوارض أرضية بطول '+length+' م',length*0.30*0.40*count)),
  make('column','groundColumnStage',{z:0},{elementStage:'groundColumnStage',length:0.30,width:0.30,height:3.40,count:16},'16 عمودًا أرضيًا',4.896),
  make('column','upperColumnStage',{z:4.50},{elementStage:'upperColumnStage',length:0.30,width:0.30,height:3.00,count:16},'16 عمودًا علويًا',4.32),
  make('column','roofColumnStage',{z:7.50},{elementStage:'roofColumnStage',length:0.30,width:0.30,height:0.80,count:16},'16 عمودًا للسطح',1.152),
  ...[
   [3.70,8],[2.30,4],[4.56,4],[4.57,8]
  ].map(([length,count])=>make('beam','roofBeamStage',{z:8.30},{elementStage:'roofBeamStage',length,width:0.30,height:0.40,count},count+' عوارض سطح بطول '+length+' م',length*0.30*0.40*count)),
  make('slab','roofSlabStage',{z:8.70},{elementStage:'roofSlabStage',length:14,width:10,height:0.18,count:1},'25.200 m³',25.2)
 ];
 const p={
  name:'اختبار شامل 10 × 14 م — أبعاد افتراضية',
  date:new Date().toLocaleDateString(),
  items,
  rebarOffcutsByDiameter:{},
  demoKey:key,
  testOnly:true,
  site:{length:14,width:10},
  facadeDirection:'y-max',
  grid:{x:[3.70,3.70,2.30],y:[4.56,4.57,4.57],originX:0.15,originY:0.15,columnWidthCm:30,columnLengthCm:30,columnWidthM:0.30,columnLengthM:0.30,columnHeightM:3}
 };
 projects.unshift(p);
 activeProjectIndex=0;
 activeProjectView='3d';
 if(save())renderProjectDetail(0);
}

function allocateSavedRebar(p,record){
 const rows=record.vals.reinforcementRows||[];
 if(!rows.length)return null;
 const stockRows=rows.flatMap(row=>(Array.isArray(row.stockCutLengths)&&row.stockCutLengths.length?row.stockCutLengths:[row.length]).map(length=>({...row,length})));
 return CalcEngine.allocateProjectRebar(stockRows,Number(record.vals.count||1),p.rebarOffcutsByDiameter||{});
}
function offcutPiecesText(pieces){
 const groups=CalcEngine.summarizeOffcuts(pieces||[]);
 return groups.length?groups.map(g=>lang==='ar'?g.count+' قطعة × '+fmt(g.lengthM)+'م':g.count+' pièce(s) × '+fmt(g.lengthM)+'m').join(lang==='ar'?'، ':' / '):(lang==='ar'?'لا توجد بقايا':'aucune chute');
}
function projectOffcutSummary(p){
 const stock=p.rebarOffcutsByDiameter||{};
 return Object.entries(stock).filter(([,pieces])=>Array.isArray(pieces)&&pieces.length).sort((a,b)=>Number(a[0])-Number(b[0])).map(([dia,pieces])=>'Ø'+dia+': '+offcutPiecesText(pieces)).join(' · ');
}
function columnSummaryTableHtml(summary){
 const ar=lang==='ar';
 const labels=ar?{title:'كشف حديد وخرسانة العمود',main:'القضبان الطولية',large:'الكادرات الكبيرة',small:'الكادرات الصغيرة',size:'المقاس',per:'العدد في العمود',total:'العدد في جميع الأعمدة',diameter:'القطر',length:'طول القطعة',bars:'قضبان 12م للقص',offcuts:'البقايا بعد القص',zones:'تفصيل الكادرات حسب المنطقة',zone:'المنطقة',zoneDetails:'العدد وطول القص'}:{title:'Métré des armatures et du béton du poteau',main:'Barres longitudinales',large:'Grands cadres',small:'Petits cadres',size:'Dimensions',per:'Quantité par poteau',total:'Quantité totale',diameter:'Diamètre',length:'Longueur unitaire',bars:'Barres de 12m à couper',offcuts:'Chutes après coupe',zones:'Détail des cadres par zone',zone:'Zone',zoneDetails:'Quantité et longueur de coupe'};
 const groups={main:{},large:{},small:{}},zoneRows={large:[],small:[]},cutRows={main:{},large:{},small:{}},extras=[];
 const lines=String(summary||'').split('\n').map(x=>x.trim()).filter(Boolean);
 for(const line of lines){
  const colon=line.indexOf(':');if(colon<0){extras.push(line);continue}
  const left=line.slice(0,colon).trim(),value=line.slice(colon+1).trim()||'—';
  const sep=left.indexOf(' — ');if(sep<0){extras.push(line);continue}
  const category=left.slice(0,sep).trim(),field=left.slice(sep+3).trim();
  const key=/^(القضبان الطولية|Barres longitudinales)/i.test(category)?'main':/^(الكادرات الكبيرة|Grands cadres)/i.test(category)?'large':/^(الكادرات الصغيرة|Petits cadres)/i.test(category)?'small':null;
  if(!key){extras.push(line);continue}
  const cutMatch=field.match(/^(?:قص القضيب 12م رقم|Découpe barre 12m n°)\s*(\d+)/i);
  if(cutMatch){cutRows[key][cutMatch[1]]=cutRows[key][cutMatch[1]]||{};cutRows[key][cutMatch[1]].cuts=value;continue}
  const loadMatch=field.match(/^(?:القضيب 12م رقم|barre 12m n°)\s*(\d+)/i);
  if(loadMatch){cutRows[key][loadMatch[1]]=cutRows[key][loadMatch[1]]||{};cutRows[key][loadMatch[1]].load=value;continue}
  if((key==='large'||key==='small')&&/أسفل العمود|وسط العمود|أعلى العمود|Bas du poteau|Milieu du poteau|Haut du poteau/.test(field)){zoneRows[key].push({zone:field,detail:value});continue}
  const map=/المقاس|^dimensions$/i.test(field)?'size':/العدد في العمود الواحد|^par poteau$/i.test(field)?'per':/العدد في جميع الأعمدة|^total$/i.test(field)?'total':/^(?:القطر|قطر الحديد|diamètre)$/i.test(field)?'diameter':/طول القطعة الواحدة|^longueur unitaire$/i.test(field)?'length':/طول الكادر الواحد|^longueur du cadre$/i.test(field)?'length':/عدد قضبان 12م اللازمة للقص|^barres de 12m nécessaires$/i.test(field)?'bars':/البقايا بعد القص|^chutes après coupe$/i.test(field)?'offcuts':null;
  if(map)groups[key][map]=value;
 }
 const cell=(v)=>'<td>'+esc(v||'—')+'</td>';
 const section=(key,title)=>{
  const g=groups[key];if(!Object.keys(g).length)return '';
  const isMain=key==='main';
  const headers=isMain?(ar?['القطر','طول القضيب','العدد في العمود','العدد الكلي','قضبان 12م','البقايا']:['Diamètre','Longueur','Par poteau','Total','Barres 12m','Chutes']):(ar?['المقاس','طول الكادر','العدد في العمود','العدد الكلي','القطر','قضبان 12م','البقايا']:['Dimensions','Longueur du cadre','Par poteau','Total','Diamètre','Barres 12m','Chutes']);
  const values=isMain?[g.diameter,g.length,g.per,g.total,g.bars,g.offcuts]:[g.size,g.length,g.per,g.total,g.diameter,g.bars,g.offcuts];
  let html='<section class="column-result-section column-result-'+key+'"><h3>'+esc(title)+'</h3><div class="column-result-scroll"><table class="column-result-table column-takeoff-grid"><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody><tr>'+values.map(cell).join('')+'</tr></tbody></table></div>';
  if(zoneRows[key]?.length){html+='<h4>'+esc(labels.zones)+'</h4><div class="column-result-scroll"><table class="column-result-table"><thead><tr><th>'+esc(labels.zone)+'</th><th>'+esc(labels.zoneDetails)+'</th></tr></thead><tbody>'+zoneRows[key].map(x=>'<tr>'+cell(x.zone)+cell(x.detail)+'</tr>').join('')+'</tbody></table></div>';}
  const cutEntries=Object.entries(cutRows[key]||{}).sort((x,y)=>Number(x[0])-Number(y[0]));
  if(cutEntries.length){html+='<h4>'+esc(ar?'تفصيل قص قضبان 12م':'Détail de coupe des barres de 12m')+'</h4><div class="column-result-scroll"><table class="column-result-table"><thead><tr><th>'+esc(ar?'رقم القضيب':'Barre n°')+'</th><th>'+esc(ar?'القطع من القضيب':'Pièces coupées')+'</th><th>'+esc(ar?'المستعمل والباقي':'Utilisé et reste')+'</th></tr></thead><tbody>'+cutEntries.map(([n,x])=>'<tr>'+cell(n)+cell(x.cuts||'—')+cell(x.load||'—')+'</tr>').join('')+'</tbody></table></div>';}
  return html+'</section>';
 };
 const sections=section('main',labels.main)+section('large',labels.large)+section('small',labels.small);
 const extraRows=extras.filter(x=>/عدد الأعمدة|Nombre de poteaux|خرسانة|Béton|تكلفة|Coût|إجمالي قضبان|Total optimisé|إجمالي البقايا|Chutes totales/.test(x));
 const summaryRows=extraRows.map(x=>{const i=x.indexOf(':');return '<tr>'+cell(i<0?x:x.slice(0,i))+cell(i<0?'—':x.slice(i+1).trim())+'</tr>';}).join('');
 return '<div class="column-result-report"><div class="column-result-heading">'+esc(labels.title)+'</div>'+sections+(summaryRows?'<section class="column-result-section column-result-general"><h3>'+esc(ar?'الملخص العام':'Résumé général')+'</h3><div class="column-result-scroll"><table class="column-result-table"><tbody>'+summaryRows+'</tbody></table></div></section>':'')+'</div>';
}
function beamCadreTableHtml(rows,multiplier,out={}){
 const ar=lang==='ar';
 const labels=ar?{title:'جدول حصر حديد العوارض',bottom:'القضبان السفلية',top:'القضبان العلوية',tie:'الكادرات الرئيسية',epingle:'البانغلات الرابطة',diameter:'القطر',size:'المقاس',length:'الطول المركب',segments:'تقسيم القص من قضبان 12م',splice:'التراكب عند محور العمود',per:'العدد في العارضة الواحدة',beams:'عدد العوارض',total:'العدد الإجمالي',spacing:'التباعد الفعلي',stock:'قضبان 12م للقص',offcuts:'البقايا بعد القص',cuts:'تفصيل قص كل قضيب 12م'}:{title:'Tableau de métré des poutres',bottom:'Barres inférieures',top:'Barres supérieures',tie:'Cadres principaux',epingle:'Épingles de liaison',diameter:'Diamètre',size:'Dimensions',length:'Longueur installée',segments:'Découpe depuis barres de 12m',splice:'Recouvrement à l’axe du poteau',per:'Par poutre',beams:'Nombre de poutres',total:'Quantité totale',spacing:'Espacement réel',stock:'Barres de 12m à couper',offcuts:'Chutes après coupe',cuts:'Détail de coupe de chaque barre de 12m'};
 const cell=v=>'<td>'+esc(String(v??'—'))+'</td>';
 const sections=[];
 const makeSection=(kind,title)=>{
  const items=rows.filter(r=>r.kind===kind);if(!items.length)return;
  const byDia={};
  for(const r of items){const d=String(r.diameter),cuts=Array.isArray(r.stockCutLengths)&&r.stockCutLengths.length?r.stockCutLengths:[Number(r.length||0)];(byDia[d]||(byDia[d]=[])).push(...Array.from({length:Math.max(0,Math.round(Number(r.qty||0)*multiplier))},()=>cuts).flat());}
  const records=Object.entries(byDia).sort((x,y)=>Number(x[0])-Number(y[0])).map(([diameter,cuts])=>({diameter,plan:CalcEngine.cutPlan(cuts,12),pieces:cuts.length}));
  const per=items.reduce((n,r)=>n+Number(r.qty||0),0),total=per*multiplier;
  const lengths=[...new Set(items.map(r=>Number(r.length).toFixed(2)+' م'))].join('؛ ');
  const isTie=['tie','epingle'].includes(kind);
  const dimensions=isTie?[...new Set(items.map(r=>fmt(r.width*100,1)+' × '+fmt(r.height*100,1)+' سم'))].join('؛ '):'—';
  const spacing=isTie?[...new Set(items.map(r=>fmt(r.actualSpacing,1)+' سم'))].join('؛ '):'—';
  const headers=isTie?[labels.size,labels.length,labels.per,labels.beams,labels.total,labels.spacing,labels.diameter,labels.stock,labels.offcuts,labels.cuts]:[labels.diameter,labels.length,labels.segments,labels.splice,labels.per,labels.beams,labels.total,labels.stock,labels.offcuts,labels.cuts];
  const rowsHtml=records.map(record=>{
   const cutSegments=[...new Set(items.map(r=>(r.stockCutLengths||[r.length]).map(x=>fmt(x)+' م').join(' + ')))].join('؛ '),hasSplice=items.some(r=>Number(r.spliceLapCount||0)>0),spliceText=hasSplice?(ar?'3.00 م (1.50 م قبل محور العمود + 1.50 م بعده)':'3.00 m (1.50 m de chaque côté de l’axe du poteau)'):'—';const cutDetails=record.plan.barCutsM.map((cuts,i)=>{const used=cuts.reduce((n,x)=>n+x,0);return (ar?'قضيب 12م رقم ':'Barre 12m n°')+(i+1)+': '+cuts.map(x=>fmt(x)+' m').join(' + ')+(ar?'؛ المتبقي '+fmt(Math.max(0,12-used))+' م':' ; reste '+fmt(Math.max(0,12-used))+' m')}).join(' | ');const common=isTie?[dimensions,lengths,fmt(per,0),fmt(multiplier,0),fmt(total,0),spacing,'Ø'+record.diameter,fmt(record.plan.bars,0),offcutPiecesText(record.plan.offcutsM),cutDetails]:['Ø'+record.diameter,lengths,cutSegments,spliceText,fmt(per,0),fmt(multiplier,0),fmt(total,0),fmt(record.plan.bars,0),offcutPiecesText(record.plan.offcutsM),cutDetails];
   return '<tr>'+common.map(cell).join('')+'</tr>';
  }).join('');
  sections.push('<section class="column-result-section"><h3>'+esc(title)+'</h3><div class="column-result-scroll"><table class="column-result-table column-takeoff-grid"><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rowsHtml+'</tbody></table></div></section>');
 };
 makeSection('bottom',labels.bottom);makeSection('top',labels.top);makeSection('tie',labels.tie);makeSection('epingle',labels.epingle);
 if(!sections.length)return '';
 const materials=beamMaterialsCostTableHtml(out);
 return '<div class="column-result-report"><h3 class="beam-result-title">'+esc(labels.title)+'</h3>'+sections.join('')+materials+'</div>';
}
function beamMaterialsCostTableHtml(out={}){
 const ar=lang==='ar',stock=out.stockByDiameter||[],concrete=Number(out.extra2||0);
 const headers=ar?['المادة','القطر','الكمية','السعر الوحدوي','المجموع']:['Matériau','Diamètre','Quantité','Prix unitaire','Total'];
 const cell=v=>'<td>'+esc(String(v??'—'))+'</td>';
 const rows=[];
 let subtotal=0,priced=0;
 for(const p of stock.filter(x=>Number(x.bars)>0).sort((a,b)=>Number(a.diameter)-Number(b.diameter))){
  const raw=priceBook['price-bar-'+p.diameter],has=String(raw??'').trim()!==''&&Number.isFinite(Number(raw))&&Number(raw)>=0;
  const unit=has?Number(raw):null,amount=has?Number(p.bars)*unit:null;
  if(has){subtotal+=amount;priced++;}
  rows.push('<tr>'+[ar?'قضبان حديد 12م':'Barres acier 12 m','Ø'+p.diameter,fmt(p.bars,0),has?fmt(unit)+' دج':'غير محدد',has?fmt(amount)+' دج':'—'].map(cell).join('')+'</tr>');
 }
 if(concrete>0){
  const raw=priceBook.priceConcrete,has=String(raw??'').trim()!==''&&Number.isFinite(Number(raw))&&Number(raw)>=0;
  const unit=has?Number(raw):null,amount=has?concrete*unit:null;
  if(has){subtotal+=amount;priced++;}
  rows.push('<tr>'+[ar?'الخرسانة':'Béton','—',fmt(concrete,3)+' م³',has?fmt(unit)+' دج/م³':'غير محدد',has?fmt(amount)+' دج':'—'].map(cell).join('')+'</tr>');
 }
 if(!rows.length)return '';
 const totalLabel=ar?'مجموع المواد ذات الأسعار المحددة':'Total des matériaux tarifés';
 const totalValue=priced?fmt(subtotal)+' دج':'—';
 return '<section class="column-result-section beam-material-cost"><h3>'+esc(ar?'ملخص كمية المواد والتكلفة':'Résumé des quantités et coûts')+'</h3><div class="column-result-scroll"><table class="column-result-table column-takeoff-grid"><thead><tr>'+headers.map(cell).join('')+'</tr></thead><tbody>'+rows.join('')+'<tr class="beam-cost-total"><th colspan="4">'+esc(totalLabel)+'</th>'+cell(totalValue)+'</tr></tbody></table></div><p class="meta">'+esc(ar?'تُقرأ الأسعار من قائمة أسعار المواد المحفوظة في التطبيق.':'Les prix proviennent du catalogue des prix enregistré dans l’application.')+'</p></section>';
}
function printColumnResult(record){
 const ar=lang==='ar',toolName=record?.tool||'column',isBeam=toolName==='beam';
 const vals=record?.vals||record?.details||{},out=record?.out||{};
 const summary=out.columnTakeoffSummary||record?.columnTable||'';
 const rows=vals.reinforcementRows||[];
 const content=isBeam?beamCadreTableHtml(rows,Number(vals.count||1),out):columnSummaryTableHtml(summary);
 if(!content){alert(ar?'احسب العنصر أولاً ثم أعد الطباعة.':'Effectuez le calcul avant l’impression.');return;}
 const title=isBeam?(ar?'جدول حصر العوارض — 3R-CALCULE':'Tableau de métré des poutres — 3R-CALCULE'):(ar?'جدول حصر الأعمدة — 3R-CALCULE':'Tableau de métré des poteaux — 3R-CALCULE');
 const meta=isBeam?(ar?'عدد العوارض: ':'Nombre de poutres : ')+fmt(vals.count||1,0):(ar?'عدد الأعمدة: ':'Nombre de poteaux : ')+fmt(vals.count||1,0);
 const resultLine=record.result?'<p class="meta">'+(ar?'النتيجة: ':'Résultat : ')+esc(record.result)+'</p>':'';
 const w=window.open('','_blank');if(!w){alert(ar?'اسمح بفتح نافذة الطباعة ثم أعد المحاولة.':'Autorisez la fenêtre d’impression puis réessayez.');return;}
 w.document.write('<!doctype html><html lang="'+(ar?'ar':'fr')+'" dir="'+(ar?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;color:#1e344b;margin:24px;line-height:1.5}header{border-bottom:3px solid #174f91;padding-bottom:10px;margin-bottom:18px}h1{font-size:20px;color:#183451;margin:0 0 5px}.meta{font-size:12px;color:#60748b;margin:0}.column-result-heading{display:none}.column-result-scroll{overflow:visible}.column-result-section{margin:0 0 18px;break-inside:avoid}.column-result-section h3{font-size:15px;color:#174f91;margin:0 0 7px}.column-result-table{width:100%;border-collapse:collapse;font-size:12px}.column-result-table th{background:#eaf1f8;color:#173c61}.column-result-table th,.column-result-table td{border:1px solid #cbd6e2;padding:9px;text-align:start;vertical-align:top}.column-result-table tr{break-inside:avoid}@page{size:A4;margin:14mm}@media print{body{margin:0}thead{display:table-header-group}}</style></head><body><header><h1>3R-CALCULE · '+title+'</h1><p class="meta">'+meta+' · '+(ar?'التاريخ: ':'Date : ')+new Date().toLocaleDateString(ar?'ar-DZ':'fr-FR')+'</p>'+resultLine+'</header>'+content+'<script>window.addEventListener("load",()=>window.print());</script></body></html>');
 w.document.close();w.focus();
}
function saveCalc(){
 if(!last){alert(t('saveFirst'));return}
 if(!projects.length){createProject();if(!projects.length)return}
 let p=editingTarget?projects[editingTarget.projectIndex]:(activeProjectIndex!==null?projects[activeProjectIndex]:projects[0]);
 if(!editingTarget&&activeProjectIndex===null&&projects.length>1){
  const choice=prompt(t('chooseProject')+'\n'+projects.map((x,i)=>(i+1)+'. '+x.name).join('\n'),'1');
  if(choice===null)return;
  const index=Number(choice)-1;
  if(!Number.isInteger(index)||!projects[index]){alert(t('enter'));return}
  p=projects[index];
 }
 p.items=p.items||[];
 const previousItems=p.items.slice(),previousStock=p.rebarOffcutsByDiameter;
 if(editingTarget){const old=p.items[editingTarget.itemIndex];if(Array.isArray(old?.rebarAllocation)&&old.rebarAllocation.length&&old.stockBefore)p.rebarOffcutsByDiameter=JSON.parse(JSON.stringify(old.stockBefore));}
 const stockBefore=JSON.parse(JSON.stringify(p.rebarOffcutsByDiameter||{}));
 const record={...last,vals:{...last.vals}};
 let allocationResult=null,allocations=null;
 try{allocationResult=allocateSavedRebar(p,record);allocations=allocationResult?.allocations||null}catch(error){if(previousStock===undefined)delete p.rebarOffcutsByDiameter;else p.rebarOffcutsByDiameter=previousStock;alert(t('invalidBars'));return}
 if(allocations){
  const adjusted={...record.out,projectAllocation:true,stockByDiameter:allocations.map(x=>({diameter:x.diameter,bars:x.newBars}))};
  record.cost=calculateCost(record.tool,adjusted);
  record.out={...record.out,projectStockByDiameter:allocations};
 }
 const o=record.out;
 const extras=[o.extra!==undefined?t(o.extraLabel)+': '+fmt(o.extra)+' '+t(o.extraUnit):'',o.extra2!==undefined?t(o.extra2Label)+': '+fmt(o.extra2)+' '+t(o.extra2Unit):'',o.layout||''].filter(Boolean).join(' · ');
 const stockDetails=allocations?.map(x=>lang==='ar'?'Ø'+x.diameter+': '+x.newBars+' قضيب تجاري جديد 12م، '+x.reusedOffcutCount+' قطع بقايا مستعملة، البقايا الجديدة: '+offcutPiecesText(x.producedOffcutsM):'Ø'+x.diameter+': '+x.newBars+' barres commerciales neuves de 12m, '+x.reusedOffcutCount+' chutes réutilisées, nouvelles chutes: '+offcutPiecesText(x.producedOffcutsM)).join(' · ')||'';
 const savedItem={tool:record.tool,position:{x:Number($('#modelX')?.value||0),y:Number($('#modelY')?.value||0),z:Number($('#modelZ')?.value||0),modelRole:$('#modelRole')?.value||'',allowOutsideXMin:!!$('#allowOutsideXMin')?.checked,allowOutsideXMax:!!$('#allowOutsideXMax')?.checked,allowOutsideYMin:!!$('#allowOutsideYMin')?.checked,allowOutsideYMax:!!$('#allowOutsideYMax')?.checked},stage:record.vals.elementStage||null,result:tool==='foundations'?fmt(o.extra2)+' m³':fmt(o.main)+' '+t(o.unit),extras:[extras,stockDetails].filter(Boolean).join(' · '),date:new Date().toISOString(),details:record.vals,columnTable:record.tool==='column'?(record.out.columnTakeoffSummary||''):null,cost:record.cost||null,rebarAllocation:allocations,stockBefore:allocations?stockBefore:null,materialNeeds:buildMaterialNeeds(record,allocations),summary:{costDA:record.cost?.total||0,weightKg:o.label==='rebarWeight'?o.main:0,concreteM3:o.concreteAdjustment?.totalM3??(o.extra2Label==='concreteVolume'?o.extra2:(['foundations','concrete','slab','stair'].includes(record.tool)&&o.label==='volume'?o.main:0)),steelLengthM:o.extraLabel==='rebarLength'?o.extra:0}};
 if(editingTarget)p.items[editingTarget.itemIndex]=savedItem;else p.items.unshift(savedItem);
 if(allocationResult)p.rebarOffcutsByDiameter=allocationResult.stockByDiameter;
 if(!save()){
  p.items=previousItems;
  if(previousStock===undefined)delete p.rebarOffcutsByDiameter;else p.rebarOffcutsByDiameter=previousStock;
  return;
 }
 editingTarget=null;
 alert(t('savedMsg'));
 if(activeProjectIndex!==null){const savedIndex=activeProjectIndex;const back=$('#backToProjectWorkflow');if(back)back.remove();returnToProjectWorkflow(savedIndex);}
}
function setPrimaryNav(active){
 const ids=['navHome','navCalc','navProjects','navPrices'];
 ids.forEach(id=>{const el=$('#'+id);if(!el)return;const on=id===active;el.classList.toggle('active',on);if(on)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
 const calc=$('#navCalc');if(calc)calc.hidden=!document.body.classList.contains('calculator-mode');
}
function showAllStages(){
 document.body.classList.remove('stage-detail-mode');
 document.body.classList.add('home-categories-mode');
 document.querySelectorAll('.tool-group').forEach(group=>{group.hidden=false;group.querySelector('#backToCategories')?.remove();});
 document.querySelectorAll('.stage-nav a').forEach(link=>{link.classList.remove('selected');link.removeAttribute('aria-current');});
 const reset=$('#showAllStages');if(reset)reset.hidden=true;
}
function showStage(stageId){
 const target=document.getElementById(stageId);if(!target)return;
 document.body.classList.remove('calculator-mode','projects-mode','prices-mode','home-categories-mode');
 document.body.classList.add('stage-detail-mode');
 document.querySelectorAll('.tool-group').forEach(group=>{group.hidden=group!==target;group.querySelector('#backToCategories')?.remove();});
 const back=document.createElement('button');
 back.type='button';back.id='backToCategories';back.className='ghost stage-back';
 back.textContent='← '+(lang==='ar'?'العودة إلى الرئيسية':'Retour à l’accueil');
 back.setAttribute('aria-label',lang==='ar'?'العودة إلى الرئيسية':'Retour à l’accueil');
 back.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();showTools();});
 target.prepend(back);
 document.querySelectorAll('.stage-nav a').forEach(link=>{const selected=link.getAttribute('href')==='#'+stageId;link.classList.toggle('selected',selected);if(selected)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');});
 const reset=$('#showAllStages');if(reset)reset.hidden=true;
 setPrimaryNav('navHome');$('#toolsSection')?.scrollIntoView({behavior:'smooth',block:'start'});
}
function showTools(){showProjectsPage();}
function showCalculator(fromProject=false){if(!fromProject)activeProjectIndex=null;document.body.classList.remove('projects-mode','prices-mode','home-categories-mode','stage-detail-mode');document.body.classList.add('calculator-mode');setPrimaryNav('navCalc');window.scrollTo({top:0,behavior:'smooth'});}
function showProjectsPage(){document.body.classList.remove('calculator-mode','prices-mode','home-categories-mode','stage-detail-mode');document.body.classList.add('projects-mode');showProjectList();setPrimaryNav('navProjects');window.scrollTo({top:0,behavior:'smooth'});}
$('#navHome')?.addEventListener('click',showTools);
$('#navCalc')?.addEventListener('click',showCalculator);
$('#navProjects')?.addEventListener('click',showProjectsPage);
function showPricesPage(){
 activeProjectIndex=null;
 const back=$('#pricesBackHome');
 if(back){
  back.textContent='← '+(lang==='ar'?'العودة إلى الرئيسية':'Retour à l’accueil');
  back.onclick=showTools;
 }
document.body.classList.remove('calculator-mode','projects-mode','home-categories-mode','stage-detail-mode');document.body.classList.add('prices-mode');setPrimaryNav('navPrices');renderPriceBook();window.scrollTo({top:0,behavior:'smooth'});}
$('#navPrices')?.addEventListener('click',showPricesPage);
$('#printColumnResult')?.addEventListener('click',()=>printColumnResult(last));
document.addEventListener('click',event=>{
 const button=event.target.closest('#savePriceBook');
 if(!button)return;
 const fields=$('#priceBookFields');
 if(!fields)return;
 const next={...priceBook};
 for(const input of fields.querySelectorAll('[data-price-id]')){
  const key=input.dataset.priceId,raw=input.value.trim();
  if(raw===''){delete next[key];continue}
  const value=Number(raw);
  if(!Number.isFinite(value)||value<0){input.focus();alert(t('enter'));return}
  next[key]=String(value);
 }
 const previous=priceBook;
 priceBook=next;
 if(!savePriceBook()){priceBook=previous;return}
 if(last&&document.body.classList.contains('calculator-mode'))calculate();
 let status=$('#priceBookStatus');
 if(!status){
  status=document.createElement('p');
  status.id='priceBookStatus';
  status.className='price-book-status';
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  button.insertAdjacentElement('beforebegin',status);
 }
 status.textContent=t('pricesSaved');
 status.hidden=false;
},true);
$('#showAllStages')?.addEventListener('click',showAllStages);
document.querySelectorAll('.stage-nav a').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();showStage(link.getAttribute('href').slice(1));}));
document.addEventListener('click',event=>{
 if(event.target.closest('#backToCategories')){event.preventDefault();showTools();return;}
 const head=event.target.closest('.tool-group-head');
 if(head&&document.body.classList.contains('home-categories-mode'))showStage(head.closest('.tool-group')?.id);
});
document.querySelectorAll('.tool-group-head').forEach(head=>head.addEventListener('keydown',event=>{
 if((event.key==='Enter'||event.key===' ')&&document.body.classList.contains('home-categories-mode')){event.preventDefault();showStage(head.closest('.tool-group')?.id);}
}));
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x===b));drawTool();showCalculator();});
$('#backToTools').onclick=showTools;
function toggleLanguage(){const inCalculator=document.body.classList.contains('calculator-mode');const values=inCalculator?[...document.querySelectorAll('#workspaceCard input,#workspaceCard select,#workspaceCard textarea')].map(el=>({id:el.id,value:el.value,checked:el.checked})):[];lang=lang==='ar'?'fr':'ar';renderText();drawTool();values.forEach(v=>{const el=v.id?document.getElementById(v.id):null;if(el){el.value=v.value;if(el.type==='checkbox')el.checked=v.checked;}});renderProjects();renderPriceBook();const status=$('#priceBookStatus');if(!$('#detailLibraryView')?.hidden)renderDetailLibrary();if(status&&!status.hidden)status.textContent=t('pricesSaved');const workspaceLang=document.querySelector('[data-project-workspace-lang]');if(workspaceLang)workspaceLang.textContent=lang==='ar'?'Français':'العربية';const projectBack=$('#backToProjectWorkflow');if(projectBack)projectBack.textContent='← '+(lang==='ar'?'العودة إلى المشروع':'Retour au projet');if(activeProjectIndex!==null&&!inCalculator)renderProjectDetail(activeProjectIndex);}
$('#lang').onclick=toggleLanguage;
$('#addProject').onclick=createProject;$('#createQuickProject').onclick=createQuickProject;$('#openDetailLibrary').onclick=showDetailLibrary;$('#createAminDemo').onclick=createAminDemoProject;$('#createTest1014').onclick=createTest1014Project;$('#saveCalc').onclick=saveCalc;
function exportBackup(){const payload={app:'3R-CALCULE',version:2,exportedAt:new Date().toISOString(),projects,prices:priceBook};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='3R-CALCULE-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);}
$('#exportBackup').onclick=exportBackup;
$('#importBackup').onclick=()=>$('#backupFile').click();
$('#backupFile').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{const data=JSON.parse(await file.text());if(data.app!=='3R-CALCULE'||!Array.isArray(data.projects)||data.projects.some(p=>!p||typeof p.name!=='string'||!Array.isArray(p.items)))throw new Error('invalid');if(!confirm(t('backupConfirm')))return;const oldProjects=projects,oldPrices=priceBook;projects=data.projects;if(data.prices&&typeof data.prices==='object'&&!Array.isArray(data.prices)){const allowed=/^(?:price(?:Excavation|Backfill|Concrete|Pipe|Brick|Mortar|Bar|Tile|Paint|Plaster|Cable|CementBag|Sand|Gravel|Block20x30|Block15x20|Stone|BindingWire|Formwork|Waterproofing|Wood|Nails|LaborM2)|price-bar-(?:6|8|10|12|14|16|18|20|22|25|28|32)|price-(?:excavation|backfill|concrete|pipe|brick|mortar|bar|tile|paint|plaster|cable))$/;priceBook=Object.fromEntries(Object.entries(data.prices).filter(([k,v])=>allowed.test(k)&&String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0));for(const [current,legacy] of Object.entries(legacyPriceKeys)){if(priceBook[current]===undefined&&priceBook[legacy]!==undefined)priceBook[current]=priceBook[legacy];delete priceBook[legacy];}}if(!save()||!savePriceBook()){projects=oldProjects;priceBook=oldPrices;save();savePriceBook();throw new Error('storage')}alert(t('backupDone'));}catch(err){alert(t('backupInvalid'))}finally{e.target.value=''}};

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#install').hidden=false});
$('#install').onclick=async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;$('#install').hidden=true};
if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

function decorateInterfaceIcons(){
 const paths={
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z"/>',
  back:'<path d="m15 18-6-6 6-6M9 12h12"/>',
  save:'<path d="M5 3h12l4 4v14H5z"/><path d="M8 3v6h9V3M8 21v-7h9v7"/>',
  add:'<path d="M12 5v14M5 12h14"/>',
  delete:'<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
  edit:'<path d="m4 16-.8 4.8L8 20l11-11-4-4zM13.5 6.5l4 4"/>',
  print:'<path d="M6 9V3h12v6M6 17H4V9h16v8h-2"/><path d="M6 14h12v7H6z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>',
  project:'<path d="M3 7h7l2 2h9v11H3zM3 7V5h7l2 2"/>',
  price:'<path d="M3 7h18M5 7l2 14h10l2-14M9 7V4h6v3"/><path d="M12 10v8m3-6h-4a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-4"/>',
  language:'<path d="M4 6h12M10 4v2m-3 0c0 5 3 8 7 10M15 6c-.5 4-3 7-7 9M14 20l3-7 3 7m-5-2h4"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m19 13 2 1-2 3-2-1-2 1v2h-4v-2l-2-1-2 1-2-3 2-1v-2l-2-1 2-3 2 1 2-1V5h4v2l2 1 2-1 2 3-2 1z"/>',
  view:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2M8 15h2m4 0h2"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  rotate:'<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8"/><path d="M4 4v4h4"/>',
  zoom:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M10.5 7v7m-3.5-3.5h7"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  generic:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8m-4-4h8"/>'
 };
 const choose=b=>{
  const key=[b.id,b.dataset.tool,b.dataset.projectCalc,b.dataset.projectStep,b.dataset.projectNext,b.dataset.projectOpen,b.dataset.modelView,b.dataset.modelRotate,b.dataset.modelZoom,b.dataset.modelReset,b.dataset.modelLabels,b.dataset.modelSlab,b.className,b.textContent].join(' ').toLowerCase();
  if(/back|return|رجوع|عودة/.test(key))return 'back';
  if(/delete|remove|del-|حذف|مسح/.test(key))return 'delete';
  if(/save|حفظ|تحديث/.test(key))return 'save';
  if(/print|طباعة|pdf/.test(key))return 'print';
  if(/export|download|تصدير/.test(key))return 'download';
  if(/import|upload|استيراد/.test(key))return 'upload';
  if(/price|سعر|أسعار/.test(key))return 'price';
  if(/project|مشروع/.test(key))return 'project';
  if(/edit|rename|تعديل|تسمية/.test(key))return 'edit';
  if(/lang|français|العربية/.test(key))return 'language';
  if(/navhome|الرئيسية/.test(key))return 'home';
  if(/navcalc|calculator|حساب|احسب/.test(key))return 'calc';
  if(/view|open|عرض|فتح|3d|structure|roof|foundations/.test(key))return 'view';
  if(/rotate|تدوير|reset/.test(key))return 'rotate';
  if(/zoom|تكبير|تصغير/.test(key))return 'zoom';
  if(/next|complete|step|التالي|تم/.test(key))return 'check';
  if(/install|help|info|مساعدة|تثبيت/.test(key))return 'info';
  if(/add|new|create|إضافة|جديد|إنشاء|\+/.test(key))return 'add';
  return 'generic';
 };
 document.querySelectorAll('button,.stage-nav a').forEach(b=>{
  if(b.querySelector('.ui-action-icon')||b.querySelector('svg')||b.classList.contains('tool'))return;
  const kind=choose(b),span=document.createElement('span');
  span.className='ui-action-icon';span.setAttribute('aria-hidden','true');
  span.innerHTML='<svg viewBox="0 0 24 24" focusable="false">'+paths[kind]+'</svg>';
  b.prepend(span);
 });
}
const iconObserver=new MutationObserver(()=>decorateInterfaceIcons());
iconObserver.observe(document.body,{childList:true,subtree:true});

renderText();drawTool();renderProjects();showProjectsPage();
decorateInterfaceIcons();
})();
// v114: one shared column rebar diameter; all tie rows inherit it automatically.

// v209: project entry opens the saved plot first; saving it opens the separate calculation stages.

// v210: regression suite updated for plot-only setup followed by staged calculations.

// v209: first project page collects plot dimensions, facade, axes and column section only.
