
(function(){
  'use strict';
  var SCENE=document.body.getAttribute('data-scene')||'detail';
  var LS='oasis-skin-demo-state-v1';
  var D=1440, DURATION=30*D;
  var BASE=Date.UTC(2026,10,20,2,0,0);
  var UNIFIED_MIN=Math.round((Date.UTC(2027,11,31,15,59,0)-BASE)/60000);
  var JUMP_MIN=Math.round((Date.UTC(2027,11,25,2,0,0)-BASE)/60000);
  var MAPS={map001:'诡异的旧宅',map002:'辣橙大王的玩法02',map003:'老六「打卡」'};
  var MAPS_SHORT={map001:'地图001',map002:'地图002',map003:'地图003'};
  var RES={
    'd-moon':{name:'诡夜宅邸',type:'detail',tone:'暗黑',tier:'SR',css:'linear-gradient(135deg,#0e1116,#2a3442)',desc:'近黑冷银底板，适用于悬疑／解谜类玩法详情页'},
    'd-neon':{name:'霓虹街区',type:'detail',tone:'暖金',tier:'SSR',css:'linear-gradient(135deg,#3a2a10,#c99a3e)',desc:'琥珀金光带装饰层，适用于潮流／竞速类玩法详情页'},
    'd-frost':{name:'霜雪工坊',type:'detail',tone:'冰白',tier:'R',css:'linear-gradient(135deg,#c3d9e7,#f1f8fb)',desc:'银白描边与霜花贴纸，适用于冰雪／建造类玩法详情页'},
    'h-starlight':{name:'星光主题',type:'home',tone:'幻紫',tier:'SSR',css:'linear-gradient(135deg,#221344,#7b4fc0)',desc:'深紫星点底板，个人卡强换肤 + 内容区主题色适配'},
    'h-starrainbow':{name:'星虹主题',type:'home',tone:'暖金',tier:'SR',css:'linear-gradient(135deg,#e8d29a,#faf3e0,#f0dfb4)',desc:'浅金珠光渐变底板，个人卡强换肤 + 内容区主题色适配'},
    'h-deepsea':{name:'深海主题',type:'home',tone:'翠绿',tier:'R',css:'linear-gradient(135deg,#0f3a2b,#4fa87a)',desc:'深翠绿底板与细光纹，适用于清爽风格主页'},
    'h-floral':{name:'花漾主题',type:'home',tone:'翠绿',tier:'N',css:'linear-gradient(135deg,#a9cda0,#eaf5e0)',desc:'浅草绿浅纹装饰层，适用于自然风格主页'}
  };
  var TIER={
    N:{code:'N',name:'普通',color:'#8fa3b6'},
    R:{code:'R',name:'稀有',color:'#3f8fd0'},
    SR:{code:'SR',name:'史诗',color:'#8678bd'},
    SSR:{code:'SSR',name:'传说',color:'#c2a165'}
  };
  var INIT_CARDS=[
    {id:'D-001',res:'d-moon',status:'active',t0:-2*D,exp:28*D,slot:'map001',src:'任务奖励'},
    {id:'D-002',res:'d-neon',status:'unactivated',t0:null,exp:null,slot:null,src:'商城兑换'},
    {id:'D-003',res:'d-moon',status:'unactivated',t0:null,exp:null,slot:null,src:'商城兑换'},
    {id:'D-004',res:'d-frost',status:'active',t0:-5*D,exp:25*D,slot:null,src:'活动发放'},
    {id:'D-005',res:'d-frost',status:'expired',t0:-40*D,exp:-10*D,slot:null,src:'任务奖励'},
    {id:'H-001',res:'h-starlight',status:'unactivated',t0:null,exp:null,slot:null,src:'商城兑换'},
    {id:'H-002',res:'h-starrainbow',status:'active',t0:-2*D,exp:28*D,slot:'home',src:'活动发放'},
    {id:'H-003',res:'h-starlight',status:'unactivated',t0:null,exp:null,slot:null,src:'商城兑换'},
    {id:'H-004',res:'h-deepsea',status:'active',t0:-6*D,exp:24*D,slot:null,src:'任务奖励'},
    {id:'H-005',res:'h-floral',status:'expired',t0:-35*D,exp:-5*D,slot:null,src:'任务奖励'}
  ];
  var INIT_SLOTS={map001:'D-001',map002:null,map003:null,home:'H-002'};
  var S={};
  var DUMMY={};
  function clone(o){return JSON.parse(JSON.stringify(o))}
  function resetState(){
    S={clock:0,cards:clone(INIT_CARDS),slots:clone(INIT_SLOTS),scene:SCENE,map:'map001',
      panel:false,selected:null,preview:null,type:'all',mode:'manage',filter:'all',tier:'all',
      playing:false,timer:null,logs:[],globalSkin:false,showZones:false};
  }
  function $(id){
    var e=document.getElementById(id);if(e)return e;
    if(!DUMMY[id])DUMMY[id]={classList:{add:function(){},remove:function(){},toggle:function(){}},
      dataset:{},style:{},value:'',checked:false,textContent:'',innerHTML:'',open:false,disabled:false,
      querySelectorAll:function(){return []},addEventListener:function(){}};
    return DUMMY[id];
  }
  function saveState(){
    try{localStorage.setItem(LS,JSON.stringify({clock:S.clock,cards:S.cards,slots:S.slots,map:S.map,
      logs:S.logs,globalSkin:S.globalSkin,showZones:S.showZones,type:S.type,mode:S.mode,filter:S.filter,tier:S.tier}));}catch(e){}
  }
  function loadState(){
    try{var o=JSON.parse(localStorage.getItem(LS)||'null');if(!o||!o.cards)return;
      S.clock=o.clock;S.cards=o.cards;S.slots=o.slots;S.map=o.map||'map001';S.logs=o.logs||[];
      S.globalSkin=!!o.globalSkin;S.showZones=!!o.showZones;
      if(o.type)S.type=o.type;if(o.mode)S.mode=o.mode;if(o.filter)S.filter=o.filter;if(o.tier)S.tier=o.tier;
      $('globalSkin').checked=S.globalSkin;$('showZones').checked=S.showZones;$('tierFilter').value=S.tier;
    }catch(e){}
  }
  function byId(id){for(var i=0;i<S.cards.length;i++)if(S.cards[i].id===id)return S.cards[i];return null}
  function pad(n){return n<10?'0'+n:''+n}
  function fmt(m){var d=new Date(BASE+m*60000+8*3600000);
    return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())+' '+pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())}
  function fmtShort(m){var d=new Date(BASE+m*60000+8*3600000);
    return pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())+' '+pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())}
  function remain(c){var m=c.exp-S.clock;if(m<=0)return '已到期';
    return Math.floor(m/D)+' 天 '+Math.floor((m%D)/60)+' 小时'}
  function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2300)}
  function log(t,hl){S.logs.unshift({t:'['+fmt(S.clock)+'] '+t,hl:!!hl});if(S.logs.length>10)S.logs.pop()}
  function statusOf(c){
    if(c.status==='void')return 'void';
    if(c.status==='expired')return 'expired';
    if(c.status==='unactivated')return S.clock>UNIFIED_MIN?'void':'unactivated';
    if(c.status==='active')return c.slot?'showing':'idle';
    return 'unactivated';
  }
  var TAG={showing:['生效中','show'],idle:['空闲 · 空跑','idle'],unactivated:['未激活','un'],void:['已过期（卡）','void'],expired:['已到期','exp']};
  function typeName(t){return t==='detail'?'详情页皮肤':'主页皮肤'}
  function cardLabel(c){return RES[c.res].name+'（'+c.id+'）'}
  function boundLabel(c){return c.slot?(c.slot==='home'?'创作者主页':MAPS[c.slot]):'无绑定'}

  /* 时间推进与状态检查 */
  function expireCheck(){
    S.cards.forEach(function(c){
      if(c.status==='active'&&c.exp<=S.clock){
        var was=c.slot;
        c.status='expired';
        if(was){if(S.slots[was]===c.id)S.slots[was]=null;c.slot=null;
          log(cardLabel(c)+' 到期，释放槽位 '+(was==='home'?'创作者主页':MAPS[was])+'，恢复默认展示',true);
          toast(RES[c.res].name+' 已到期，已恢复默认');}
        else log(cardLabel(c)+' 空跑到期，实例失效',true);
      }
      if(c.status==='unactivated'&&S.clock>UNIFIED_MIN){
        c.status='void';
        log(cardLabel(c)+' 未激活且已过统一失效时间，卡转为已过期',true);
      }
    });
  }
  function advance(min){S.clock+=min;expireCheck();renderAll()}

  /* 激活 / 绑定 / 切换 */
  function openModal(title,html,okText,onOk){
    $('modal').innerHTML='<h3>'+title+'</h3>'+html+'<div class="acts"><button id="mCancel">取消</button><button class="ok" id="mOk">'+okText+'</button></div>';
    $('mask').classList.add('on');
    $('mCancel').onclick=function(){$('mask').classList.remove('on');S.preview=null;renderAll()};
    $('mOk').onclick=function(){$('mask').classList.remove('on');onOk()};
  }
  function doUse(cardId,slotId){
    var c=byId(cardId),oldId=S.slots[slotId],old=oldId?byId(oldId):null;
    var activating=c.status==='unactivated';
    if(activating){
      if(S.clock>UNIFIED_MIN){toast('该卡已过统一失效时间，无法激活');return}
      c.status='active';c.t0=S.clock;c.exp=S.clock+DURATION;
      log('激活 '+cardLabel(c)+'：T0='+fmt(c.t0)+'，到期='+fmt(c.exp)+'，同时绑定 '+(slotId==='home'?'创作者主页':MAPS[slotId]));
    }else{
      log('改绑 '+cardLabel(c)+' 至 '+(slotId==='home'?'创作者主页':MAPS[slotId])+'，沿用剩余 '+remain(c)+'，T0 不变');
    }
    if(old&&old.id!==c.id){old.slot=null;log(cardLabel(old)+' 解除绑定，转为空闲，有效期继续计时');}
    if(c.slot&&c.slot!==slotId&&S.slots[c.slot]===c.id)S.slots[c.slot]=null;
    S.slots[slotId]=c.id;c.slot=slotId;
    S.preview=null;S.selected=null;
    toast(activating?'已激活并生效，30 天有效期开始':'已切换，旧卡有效期继续计时');
    renderAll();
  }
  function confirmUse(cardId,slotId){
    var c=byId(cardId),st=statusOf(c);
    if(st==='void'||st==='expired'){toast('该卡不可使用');return}
    if(st==='showing'&&c.slot===slotId){toast('当前已在使用中');return}
    var oldId=S.slots[slotId],old=oldId?byId(oldId):null;
    var activating=st==='unactivated';
    var target=slotId==='home'?'创作者主页':'玩法「'+MAPS[slotId]+'」';
    var html='<p>目标位置：<b>'+target+'</b>　使用卡：<b>'+cardLabel(c)+'</b>（'+typeName(RES[c.res].type)+'）</p>';
    html+='<div class="kvbox">';
    html+='新卡状态：<b>'+(activating?'未激活 → 激活并同时绑定':'已激活，'+remain(c)+' 剩余')+'</b><br>';
    html+='新卡到期：<b>'+(activating?fmt(S.clock+DURATION):fmt(c.exp))+'</b><br>';
    html+='当前占用：<b>'+(old?cardLabel(old)+' · 剩余 '+remain(old):'无')+'</b>';
    html+='</div>';
    if(old){
      html+='<div class="warn">切换后 '+RES[old.res].name+' 解除绑定、转为空闲，有效期不停止、不重置，继续空跑；'+
        (RES[c.res].type==='detail'?'可在其他玩法详情页继续使用剩余时长。':'创作者主页只有 1 个槽位，剩余时长只能空转到到期。')+
        ' 同款两张卡互不叠加、不续期。</div>';
    }else if(activating){
      html+='<div class="warn">领取后需手动激活；激活与绑定同时发生，不提供先激活后绑定。30 天有效期从当前服务器时间开始，切换、空闲或下线均不暂停、不补时。</div>';
    }else{
      html+='<div class="warn">该卡已激活但无绑定，正在空跑。改绑沿用剩余有效期，不重置计时起点。</div>';
    }
    openModal(activating?'激活并使用皮肤':'确认切换皮肤',html,'确认使用',function(){doUse(cardId,slotId)});
  }
  function chooseMapThen(cardId){
    var c=byId(cardId),html='<p>玩法详情页皮肤激活／改绑必须同时指定玩法，请选择要绑定的玩法：</p><div class="maps-choice" id="mapChoice">';
    Object.keys(MAPS).forEach(function(k){
      var occ=S.slots[k],o=occ?byId(occ):null;
      html+='<button data-map="'+k+'">'+MAPS[k]+'<br><span style="font-size:10px;opacity:.8">'+(o?RES[o.res].name:'空闲')+'</span></button>';
    });
    html+='</div><div class="warn">一个玩法同一时刻只绑定 1 张卡；一个生效实例同一时刻只绑定 1 个玩法。</div>';
    $('modal').innerHTML='<h3>选择要使用的玩法</h3>'+html+'<div class="acts"><button id="mCancel">取消</button><button class="ok" id="mOk">下一步</button></div>';
    $('mask').classList.add('on');
    var pick=S.map;
    $('mCancel').onclick=function(){$('mask').classList.remove('on');S.preview=null;renderAll()};
    var ns=$('mapChoice').querySelectorAll('button');
    for(var i=0;i<ns.length;i++){
      ns[i].onclick=function(){pick=this.dataset.map;
        for(var j=0;j<ns.length;j++)ns[j].classList.toggle('on',ns[j]===this);};
      if(ns[i].dataset.map===pick)ns[i].classList.add('on');
    }
    $('mOk').onclick=function(){$('mask').classList.remove('on');confirmUse(cardId,pick)};
  }

  /* 场景与面板 */
  function setScene(sc){
    S.scene=sc;S.panel=false;S.preview=null;S.selected=null;
    $('sceneDetail').classList.toggle('on',sc==='detail');
    $('sceneHome').classList.toggle('on',sc==='home');
    $('sceneManage').classList.toggle('on',sc==='manage');
    $('panel').classList.remove('open');
    var bs=$('sceneTabs').querySelectorAll('button');
    for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i].dataset.scene===sc);
    renderAll();
  }
  function panelType(){return S.scene==='detail'?'detail':'home'}
  function panelSlot(){return S.scene==='detail'?S.map:'home'}
  function panelCards(){var t=panelType();return S.cards.filter(function(c){return RES[c.res].type===t})}
  function openPanel(){
    S.panel=true;$('panel').classList.add('open');S.selected=null;S.preview=null;
    $('panelTitle').textContent=S.scene==='detail'?'✦ 切换详情皮肤':'✦ 界面主题';
    $('panelTip').textContent=S.scene==='detail'
      ? '详情页皮肤：激活必须同时绑定玩法；同款 2 张卡可分别生效；被换下的卡空跑有效期，可改绑其他玩法。'
      : '主页皮肤：选择使用即在创作者主页生效并开始计时；主页只有 1 个槽位，被换下的卡空转到到期，不做停用与转移。';
    renderAll();
  }
  function closePanel(){S.panel=false;$('panel').classList.remove('open');S.preview=null;S.selected=null;renderAll()}
  function selectCard(id){S.selected=id;var c=byId(id),st=statusOf(c);
    S.preview=(st==='void'||st==='expired')?null:c.res;renderAll()}

  /* 渲染：主题 */
  function applyThemes(){
    var d=S.slots[S.map],h=S.slots.home;
    var dRes=d?byId(d).res:'',hRes=h?byId(h).res:'';
    if(S.preview&&S.scene==='detail')dRes=S.preview;
    if(S.preview&&S.scene==='home')hRes=S.preview;
    if(dRes&&byId(d)&&byId(d).status!=='active')dRes='';
    if(hRes&&byId(h)&&byId(h).status!=='active')hRes='';
    $('sceneDetail').dataset.skin=dRes;
    $('sceneHome').dataset.skin=hRes;
    $('sceneHome').classList.toggle('global-skin',S.globalSkin);
    $('stage').classList.toggle('show-zones',S.showZones);
  }
  function renderDetail(){
    var sel='';
    Object.keys(MAPS).forEach(function(k){
      sel+='<button data-map="'+k+'" title="'+MAPS[k]+'" class="'+(k===S.map?'on':'')+'">'+MAPS_SHORT[k]+'</button>';
    });
    $('mapSel').innerHTML=sel;
    var ns=$('mapSel').querySelectorAll('button');
    for(var i=0;i<ns.length;i++)ns[i].onclick=function(){S.map=this.dataset.map;S.selected=null;S.preview=null;renderAll()};
    $('mapTitle').textContent=MAPS[S.map];$('coverTitle').textContent=MAPS[S.map];
    var cid=S.slots[S.map],c=cid?byId(cid):null;
    $('detailSkinState').innerHTML=c
      ? '<b>当前详情皮肤：'+RES[c.res].name+'</b><span>｜'+c.id+'｜'+boundLabel(c)+'</span><span class="rem">剩余 '+remain(c)+' · 到期 '+fmtShort(c.exp)+'</span>'
      : '<b>当前：默认详情样式</b><span>｜该玩法未绑定生效中的皮肤卡</span>';
  }
  function renderHome(){
    var cid=S.slots.home,c=cid?byId(cid):null;
    $('homeSkinTag').innerHTML=c
      ? '<b>主页皮肤：'+RES[c.res].name+'</b>　剩余 '+remain(c)+'　<span style="color:#2a6fb5">'+fmtShort(c.exp)+' 到期</span>'
      : '<b>主页皮肤：默认</b>　暂无生效中的主页皮肤卡';
  }

  /* 渲染：面板 */
  function renderPanel(){
    if(!S.panel||S.scene==='manage')return;
    var slot=panelSlot(),cur=S.slots[slot],html='';
    panelCards().forEach(function(c){
      var st=statusOf(c),t=TAG[st],isShow=cur===c.id&&st==='showing';
      var rr=RES[c.res],ti=TIER[rr.tier];
      var sub='';
      if(st==='unactivated')sub='未激活 · 不计时 · 统一失效 '+fmtShort(UNIFIED_MIN);
      else if(st==='void')sub='未激活卡已过统一失效时间，不可激活';
      else if(st==='expired')sub='到期 '+fmtShort(c.exp)+' · 实例已失效';
      else sub='T0 '+fmtShort(c.t0)+' · 到期 '+fmtShort(c.exp)+' · 剩余 '+remain(c)+'<br>绑定：'+boundLabel(c)+(st==='idle'?'（空跑中，计时不停止）':'');
      var badge=isShow?'<span class="pill2 show" style="margin-left:auto">使用中</span>':'';
      html+='<div class="skin '+(S.selected===c.id?'sel ':'')+(isShow?'showing':'')+'" data-tier="'+rr.tier+'" data-id="'+c.id+'">'+
        '<div class="preview" style="background:'+rr.css+'"><span>'+rr.name+'</span><span class="tier-mini" style="color:'+ti.color+'">'+ti.code+'</span></div>'+
        ((st==='void'||st==='expired')?'<div class="lockmask">—</div>':'')+
        '<div class="meta"><b>'+c.id+'</b><span class="tone-mini">'+rr.tone+'</span><span class="pill2 '+t[1]+'">'+t[0]+'</span>'+badge+'</div>'+
        '<div class="sub2">'+sub+'</div></div>';
    });
    $('skinList').innerHTML=html;
    var nodes=$('skinList').querySelectorAll('.skin');
    for(var i=0;i<nodes.length;i++)nodes[i].onclick=function(){selectCard(this.dataset.id)};
    var c=S.slots[slot]?byId(S.slots[slot]):null;
    $('using').innerHTML=c
      ? '<span>当前生效：<b>'+RES[c.res].name+'</b></span><span class="rem">剩余 '+remain(c)+'</span>'
      : '<span>当前生效：<b>默认样式</b></span>';
    var btn=$('primary'),txt='',gold=false,dis=false;
    if(!S.selected){txt='请选择一张皮肤卡';dis=true}
    else{
      var sc=byId(S.selected),st=statusOf(sc);
      if(st==='void'||st==='expired'){txt='该卡不可使用';dis=true}
      else if(cur===sc.id&&st==='showing'){txt='使用中';dis=true}
      else if(st==='unactivated'){txt='激活并使用（绑定当前位置）';gold=true}
      else if(st==='showing'){txt='改绑到当前位置（不重置计时）'}
      else{txt='使用并绑定到当前位置（沿用剩余时长）';gold=true}
    }
    btn.textContent=txt;btn.disabled=dis;btn.className='primary'+(gold?' gold':'');
    var rows='';
    S.cards.filter(function(x){return x.status==='active'&&RES[x.res].type===panelType()}).forEach(function(x){
      rows+='<div class="trow"><span class="dot" style="background:'+(x.slot?'#2b8fe0':'#9fb8cd')+'"></span>'+
        RES[x.res].name+' '+x.id+'（'+(x.slot?boundLabel(x):'空跑中')+'）<span class="r">'+remain(x)+'</span></div>';
    });
    $('timers').innerHTML='<div class="t-title">已激活卡倒计时（空闲空跑同样在走）</div>'+(rows||'<div class="trow">暂无已激活卡</div>');
  }

  /* 渲染：管理页 */
  function renderManage(){
    if(window.OASIS_MANAGE_RENDER)return window.OASIS_MANAGE_RENDER(window.OASIS);
    $('mgmtClock').textContent='服务端时间 '+fmt(S.clock)+'（UTC+8）';
    var bs=$('typeTabs').querySelectorAll('button');
    for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i].dataset.type===S.type);
    var fs=$('filterGroup').querySelectorAll('button');
    for(var j=0;j<fs.length;j++)fs[j].classList.toggle('on',fs[j].dataset.f===S.filter);
    var ms=$('modeGroup').querySelectorAll('button');
    for(var k=0;k<ms.length;k++)ms[k].classList.toggle('on',ms[k].dataset.mode===S.mode);
    $('tierFilter').value=S.tier;
    var list=S.cards.filter(function(c){return (S.type==='all'||RES[c.res].type===S.type)&&(S.tier==='all'||RES[c.res].tier===S.tier)});
    var fl=list.filter(function(c){
      if(S.filter==='all')return true;
      var st=statusOf(c);
      if(S.filter==='expired')return st==='expired'||st==='void';
      return st===S.filter;
    });
    var act=list.filter(function(c){return c.status==='active'}).length;
    var idle=list.filter(function(c){return c.status==='active'&&!c.slot}).length;
    $('mgmtCnt').textContent='共 '+list.length+' 张卡 · 生效中 '+act+' · 空跑 '+idle+(S.tier==='all'?'':' · '+TIER[S.tier].name)+(S.mode==='view'?' · 查看模式':' · 管理模式');
    var html='';
    fl.forEach(function(c){
      var st=statusOf(c),tg=TAG[st],r=RES[c.res];
      var cls=(st==='showing'?'showing ':'')+(st==='idle'?'idle ':'')+((st==='void'||st==='expired')?'dim':'');
      var kv='';
      if(st==='unactivated'){
        kv='<div class="kv">未激活 · <b>不计时</b></div><div class="kv">统一失效 <b>'+fmtShort(UNIFIED_MIN)+'</b>　时长 <b>30 天</b></div>';
      }else if(st==='void'){
        kv='<div class="kv">未激活卡已过统一失效时间</div><div class="kv"><b>不可激活</b> · 统一失效 '+fmtShort(UNIFIED_MIN)+'</div>';
      }else if(st==='expired'){
        kv='<div class="kv">到期 <b>'+fmtShort(c.exp)+'</b> · 实例已失效</div><div class="kv">T0 '+fmtShort(c.t0)+'　绑定：—</div>';
      }else{
        var pct=Math.max(0,Math.min(100,(S.clock-c.t0)/(c.exp-c.t0)*100));
        var left=Math.max(0,100-pct),col=st==='showing'?'#2b8fe0':'#8fb3cf';
        kv='<div class="kv">剩余 <b>'+remain(c)+'</b>　到期 <b>'+fmtShort(c.exp)+'</b></div>'+
           '<div class="kv">'+(st==='showing'?'绑定：<b>'+boundLabel(c)+'</b>':'<b>空跑中，计时不停止</b>')+'</div>'+
           '<div class="track"><i style="width:'+left+'%;background:'+col+'"></i></div>';
      }
      var ops='';
      if(S.mode==='view'){
        ops='<span class="viewnote">查看模式：切换为「管理」可在卡片上激活、使用与改绑</span>';
      }else{
        var op='',dis='',hi='';
        if(st==='void'||st==='expired'){op='不可使用';dis=' disabled'}
        else if(st==='unactivated'){op='激活并使用';hi=' hi'}
        else if(st==='idle'){op='使用并绑定';hi=' hi'}
        else if(st==='showing'){
          if(r.type==='detail'){op='改绑玩法'}else{op='使用中';dis=' disabled'}
        }
        ops='<button data-card="'+c.id+'" class="'+hi+'"'+dis+'>'+op+'</button>';
      }
      var ti=TIER[r.tier];
      html+='<div class="tile '+cls+'" data-tier="'+r.tier+'">'+
        '<div class="pv" style="background:'+r.css+'">'+
          '<span class="tier-bar" style="background:'+ti.color+'"></span>'+
          '<span class="tp">'+typeName(r.type)+'</span>'+
          '<span class="st pill2 '+tg[1]+'">'+tg[0]+'</span>'+
          '<span class="nm">'+r.name+'</span>'+
          '<span class="tier"><i style="background:'+ti.color+'"></i>'+ti.code+' '+ti.name+'</span>'+
        '</div>'+
        '<div class="body">'+
          '<div class="row"><span class="cid">'+c.id+'</span><span class="tone">'+r.tone+'</span><span class="src">'+c.src+'</span></div>'+
          kv+
          '<div class="ops">'+ops+'</div>'+
        '</div></div>';
    });
    if(!fl.length)html='<div style="grid-column:1/-1;padding:36px;text-align:center;color:#98a9ba;font-size:12px">当前筛选下没有卡实例</div>';
    $('cardWall').innerHTML=html;
    var ob=$('cardWall').querySelectorAll('button[data-card]');
    for(var q=0;q<ob.length;q++)ob[q].onclick=function(){
      var cid=this.dataset.card;
      if(RES[byId(cid).res].type==='detail')chooseMapThen(cid);else confirmUse(cid,'home');
    };
    renderDev();
  }
  function renderDev(){
    if(!$('devZone').open)return;
    renderRules();renderTimeline();renderLogs();
  }
  function renderRules(){
    var act=S.cards.filter(function(c){return c.status==='active'});
    var idle=act.filter(function(c){return !c.slot});
    var occupied=Object.keys(S.slots).filter(function(k){return S.slots[k]}).length;
    var bound=act.filter(function(c){return c.slot}).length;
    var same={};act.forEach(function(c){same[c.res]=(same[c.res]||0)+1});
    var maxSame=Math.max.apply(null,[0].concat(Object.keys(same).map(function(k){return same[k]})));
    var crossed=act.filter(function(c){return c.exp>UNIFIED_MIN});
    $('rulesBox').innerHTML=
      '<div class="rule"><div class="rt">Q2 · 双向 1:1</div><div class="rv">占用槽位 <em>'+occupied+'</em> ／ 已绑定实例 <em>'+bound+'</em></div><div class="rd">槽位与生效实例一一对应</div></div>'+
      '<div class="rule"><div class="rt">Q2 · 同款多卡</div><div class="rv">同资源最多 <em>'+maxSame+'</em> 张同时激活</div><div class="rd">每张卡独立计时，互不叠加</div></div>'+
      '<div class="rule"><div class="rt">Q3 · 空跑不停止</div><div class="rv"><em>'+idle.length+'</em> 张空闲卡仍计时</div><div class="rd">'+(idle.length?idle.map(function(c){return c.id+' 剩 '+remain(c)}).join('；'):'暂无空闲卡')+'</div></div>'+
      '<div class="rule"><div class="rt">Q1 · 到期不截断</div><div class="rv">跨统一失效实例 <em>'+crossed.length+'</em> 张</div><div class="rd">到期＝T0＋30 天，不取 min</div></div>';
  }
  function renderTimeline(){
    var W=430,H=132,x0=8,x1=422;
    var aMin=-10*D,aMax=Math.max(S.clock+45*D,60*D);
    var showUnified=UNIFIED_MIN<=aMax;
    function X(m){return x0+(m-aMin)/(aMax-aMin)*(x1-x0)}
    var show=S.cards.filter(function(c){return c.status==='active'||c.status==='expired'}).slice(0,7);
    var out=['<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">'];
    out.push('<rect width="'+W+'" height="'+H+'" fill="#f9fcfe" rx="8"/>');
    out.push('<text x="8" y="12" font-size="9" fill="#98a9ba">统一失效 '+fmtShort(UNIFIED_MIN)+(showUnified?'':'（超出当前视图，跳转后可见）')+'</text>');
    if(showUnified){
      var ux=X(UNIFIED_MIN);
      out.push('<line x1="'+ux+'" y1="18" x2="'+ux+'" y2="116" stroke="#d39a68" stroke-width="1.5" stroke-dasharray="4 3"/>');
    }
    show.forEach(function(c,i){
      var y=22+i*15,st=statusOf(c);
      if(c.t0==null)return;
      var bx=X(c.t0),ex=Math.min(X(c.exp),x1),w=Math.max(2,ex-bx);
      var col=st==='expired'?'#c8d3de':(c.slot?'#2b8fe0':'#8fb3cf');
      out.push('<text x="8" y="'+(y+8)+'" font-size="9" fill="#5b7089">'+c.id+'</text>');
      out.push('<rect x="'+bx+'" y="'+y+'" width="'+w+'" height="10" rx="5" fill="'+col+'" opacity=".9"/>');
      if(c.status==='active')out.push('<circle cx="'+ex+'" cy="'+(y+5)+'" r="3" fill="#d39a68"/>');
      if(w>52)out.push('<text x="'+(bx+4)+'" y="'+(y+8)+'" font-size="8" fill="#fff">'+(c.slot?boundLabel(c):'空跑')+'</text>');
    });
    var nx=X(S.clock);
    out.push('<line x1="'+nx+'" y1="18" x2="'+nx+'" y2="116" stroke="#2a5d8f" stroke-width="1.5"/>');
    out.push('<text x="'+(nx+3)+'" y="128" font-size="9" fill="#2a5d8f">现在</text>');
    out.push('</svg>');
    $('timeline').innerHTML=out.join('');
  }
  function renderLogs(){
    $('logBox').innerHTML=S.logs.length?S.logs.map(function(x){return '<div class="'+(x.hl?'hl':'')+'">'+x.t+'</div>'}).join(''):'<div>等待操作</div>';
  }
  function renderAll(){
    applyThemes();renderDetail();renderHome();renderPanel();renderManage();
    $('clock').textContent=fmt(S.clock)+'（UTC+8）';
    saveState();
  }

  /* 事件 */
  $('devZone').addEventListener('toggle',function(){if(this.open)renderDev()});
  $('typeTabs').onclick=function(e){if(e.target.dataset.type){S.type=e.target.dataset.type;renderManage()}};
  $('filterGroup').onclick=function(e){if(e.target.dataset.f){S.filter=e.target.dataset.f;renderManage()}};
  $('modeGroup').onclick=function(e){if(e.target.dataset.mode){S.mode=e.target.dataset.mode;renderManage()}};
  $('tierFilter').onchange=function(){S.tier=this.value;renderManage()};
  $('detailSkinBtn').onclick=openPanel;
  $('homeSkinBtn').onclick=openPanel;
  $('panelClose').onclick=closePanel;
  $('primary').onclick=function(){
    if(!S.selected)return;
    confirmUse(S.selected,panelSlot());
  };
  $('globalSkin').onchange=function(){S.globalSkin=this.checked;renderAll()};
  $('showZones').onchange=function(){S.showZones=this.checked;renderAll()};
  $('d1').onclick=function(){advance(D);log('服务端时间 +1 天，所有已激活卡剩余时长同步减少')};
  $('d7').onclick=function(){advance(7*D);log('服务端时间 +7 天，所有已激活卡剩余时长同步减少')};
  $('d30').onclick=function(){advance(30*D);log('服务端时间 +30 天')};
  $('jump').onclick=function(){S.clock=JUMP_MIN;expireCheck();log('跳至 '+fmt(S.clock)+'：统一失效时间未到，未激活卡仍可激活；已激活旧卡均已到期');renderAll()};
  $('play').onclick=function(){
    S.playing=!S.playing;this.classList.toggle('on',S.playing);
    this.textContent=S.playing?'暂停播放':'自动播放（1 秒 = 1 天）';
    if(S.playing){S.timer=setInterval(function(){advance(D)},1000)}else clearInterval(S.timer);
  };
  $('reset').onclick=function(){
    if(S.timer)clearInterval(S.timer);
    var pb=$('play');pb.classList.remove('on');pb.textContent='自动播放（1 秒 = 1 天）';
    $('globalSkin').checked=false;$('showZones').checked=false;$('tierFilter').value='all';
    try{localStorage.removeItem(LS);}catch(e){}
    resetState();$('panel').classList.remove('open');$('mask').classList.remove('on');
    log('已重置到初始状态（三个入口的共享状态同步清空）');renderAll();
  };
  function fit(){var w=window.innerWidth-36;var sc=Math.min(1,w/1280);
    $('stage').style.transform='scale('+sc+')';$('stage').style.marginBottom=(760*(sc-1))+'px'}
  window.addEventListener('resize',fit);
  resetState();
  loadState();
  log('初始：地图001 使用诡夜宅邸；霜雪工坊 D-004 与深海主题 H-004 已激活但空跑');
  log('同一皮肤资源可持有多张卡：D-001 / D-003、H-001 / H-003');
  window.OASIS={get S(){return S},$:$,RES:RES,TIER:TIER,MAPS:MAPS,LS:LS,UNIFIED_MIN:UNIFIED_MIN,
    fmt:fmt,fmtShort:fmtShort,remain:remain,statusOf:statusOf,boundLabel:boundLabel,cardLabel:cardLabel,
    typeName:typeName,confirmUse:confirmUse,chooseMapThen:chooseMapThen,doUse:doUse,toast:toast,log:log,
    renderAll:renderAll,renderDev:renderDev,saveState:saveState,loadState:loadState,advance:advance,expireCheck:expireCheck};
  setScene(SCENE);
  window.addEventListener('storage',function(e){
    if(e.key===LS){loadState();expireCheck();renderAll();toast('已同步其他功能入口的状态');}
  });
  renderAll();fit();
})();
