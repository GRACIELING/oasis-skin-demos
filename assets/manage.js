/* 皮肤资源管理 · 我的资产界面渲染层；规则与状态仍由 core.js 提供 */
(function(){
  'use strict';
  var A=window.OASIS;
  var UI={type:'detail',filter:'all',tier:'all',sort:'recent',sel:'D-001',pick:'map001'};
  var ACQ={'D-001':'2026/10/25','D-002':'2026/10/18','D-003':'2026/10/12','D-004':'2026/09/28','D-005':'2026/08/16',
    'H-002':'2026/10/24','H-003':'2026/10/21','H-001':'2026/10/08','H-004':'2026/09/30','H-005':'2026/08/22'};
  var ST={showing:'生效中',unactivated:'未激活',idle:'空闲',expired:'已失效',void:'已失效'};
  var STCLS={showing:'ok',unactivated:'un',idle:'idle',expired:'dim',void:'dim'};
  var TIERORD={SSR:4,SR:3,R:2,N:1};
  var SHOTS={
    map001:'linear-gradient(160deg,#4a6b86,#c3d7e5 55%,#8ba9bd)',
    map002:'linear-gradient(160deg,#2c3f57,#77889b 60%,#c9b189)',
    map003:'linear-gradient(160deg,#6b7f4a,#c7b477 55%,#8d7b4d)'
  };
  function S(){return A.S}
  function el(id){return A.$(id)}
  function date(m){return m==null?'—':A.fmt(m).slice(0,10).replace(/-/g,'/')}
  function acq(c){return ACQ[c.id]||'2026/10/05'}
  function typ(c){return A.RES[c.res].type}
  function selectable(){
    var list=S().cards.filter(function(c){
      return typ(c)===UI.type && (UI.tier==='all'||A.RES[c.res].tier===UI.tier);
    });
    var fl=list.filter(function(c){
      var st=A.statusOf(c);
      if(UI.filter==='all')return true;
      if(UI.filter==='showing')return st==='showing'||st==='idle';
      if(UI.filter==='expired')return st==='expired'||st==='void';
      return st===UI.filter;
    });
    if(UI.sort==='tier')fl.sort(function(a,b){return TIERORD[A.RES[b.res].tier]-TIERORD[A.RES[a.res].tier]});
    else if(UI.sort==='remain')fl.sort(function(a,b){
      var x=a.exp==null?1e12:a.exp-S().clock,y=b.exp==null?1e12:b.exp-S().clock;return x-y});
    else fl.sort(function(a,b){return acq(b).localeCompare(acq(a))||a.id.localeCompare(b.id)});
    return fl;
  }
  function byId(id){var cs=S().cards;for(var i=0;i<cs.length;i++)if(cs[i].id===id)return cs[i];return null}

  function renderDetail(){
    var c=byId(UI.sel),box=el('assetDetail');
    if(!c){box.innerHTML='<div class="a-empty">当前筛选下没有皮肤资源</div>';return}
    var r=A.RES[c.res],st=A.statusOf(c),t=A.TIER[r.tier],sub='';
    if(st==='showing')sub='使用中 | 生效时间：'+date(c.t0)+'~'+date(c.exp);
    else if(st==='idle')sub='已激活 | 有效期截止：'+date(c.exp);
    else if(st==='unactivated')sub='可激活 | 有效期截止：'+date(A.UNIFIED_MIN);
    else sub='已失效 | 到期时间：'+date(c.exp==null?A.UNIFIED_MIN:c.exp);
    var rows='<div class="row"><span>获取时间：</span><b>'+acq(c)+'</b></div>'+
      '<div class="row"><span>道具有效期：</span><b>'+date(A.UNIFIED_MIN)+'</b></div>'+
      '<div class="row"><span>激活时间：</span><b>'+(c.t0==null?'未激活':date(c.t0))+'</b></div>'+
      '<div class="row"><span>可用范围：</span><b>'+(r.type==='detail'?'玩法详情页':'创作者主页')+'</b></div>';
    if(r.type==='detail'){
      rows+='<div class="row"><span>生效中玩法：</span>'+
        (c.slot?'<a data-act="pick">《'+A.MAPS[c.slot]+'》</a>':'<b>待选择</b>')+'</div>';
    }
    var main='',link='';
    if(st==='showing'){
      main='取消使用';
      link=r.type==='detail'?'修改生效玩法':'效果预览';
    }else if(st==='unactivated'||st==='idle'){
      main='立即使用';link='效果预览';
    }else{main='不可使用'}
    box.innerHTML=
      '<div class="ad-head"><b>'+r.name+'</b><span>'+sub+'</span></div>'+
      '<div class="ad-pv" id="adPv" style="background:'+r.css+'"><span class="ad-shine"></span>'+
        '<span class="ad-pvname">'+r.tone+' · '+t.code+' '+t.name+'</span></div>'+
      '<div class="ad-info">'+rows+'</div>'+
      '<div class="ad-ops"><button class="ad-btn" id="mMainBtn"'+(main==='不可使用'?' disabled':'')+'>'+main+'</button>'+
        '<span class="ad-link'+(link?'':' empty')+'" id="mLinkBtn">'+link+'</span></div>';
    el('mMainBtn').onclick=function(){
      if(main==='取消使用')unbind(c);
      else if(typ(c)==='detail')openMapPicker(c.id);
      else A.confirmUse(c.id,'home');
    };
    el('mLinkBtn').onclick=function(){
      if(link==='修改生效玩法')openMapPicker(c.id);
      else if(link==='效果预览')preview(c);
    };
    var pk=box.querySelector('[data-act="pick"]');
    if(pk)pk.onclick=function(){openMapPicker(c.id)};
  }

  function renderGrid(){
    var list=selectable();
    if(!list.some(function(c){return c.id===UI.sel}))UI.sel=list.length?list[0].id:null;
    var html='';
    list.forEach(function(c){
      var r=A.RES[c.res],st=A.statusOf(c),t=A.TIER[r.tier];
      html+='<div class="a-card'+(c.id===UI.sel?' sel':'')+'" data-id="'+c.id+'">'+
        '<div class="a-pv" style="background:'+r.css+'"></div>'+
        '<span class="a-type">'+(r.type==='detail'?'详情页':'主页')+'</span>'+
        '<span class="a-state '+STCLS[st]+'">'+(ST[st]||st)+'</span>'+
        '<span class="a-name">'+r.name+' '+c.id+'</span>'+
        '<span class="a-tier">'+t.code+'</span></div>';
    });
    if(!list.length)html='<div class="a-empty">当前筛选下没有皮肤资源</div>';
    el('mGrid').innerHTML=html;
    var act=S().cards.filter(function(x){return x.status==='active'});
    el('mCount').textContent='共 '+list.length+' 张 · 生效中 '+act.filter(function(x){return x.slot}).length+
      ' · 空闲 '+act.filter(function(x){return !x.slot}).length+
      (UI.tier==='all'?'':' · '+A.TIER[UI.tier].name)+' · '+(UI.sort==='recent'?'最近获取':UI.sort==='tier'?'按品级':'按剩余时长');
    el('mClock').textContent='服务端时间 '+A.fmt(S().clock)+'（UTC+8）';
    var bs=el('mTypeTabs').querySelectorAll('button');
    for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i].dataset.type===UI.type);
    var fs=el('mStateTabs').querySelectorAll('button');
    for(var j=0;j<fs.length;j++)fs[j].classList.toggle('on',fs[j].dataset.f===UI.filter);
    el('mTierSel').value=UI.tier;el('mSortSel').value=UI.sort;
  }

  function render(){renderGrid();renderDetail();A.renderDev()}

  function preview(c){
    A.toast('效果预览：'+A.RES[c.res].name+'（'+A.RES[c.res].tone+' · '+A.RES[c.res].tier+'）');
    var pv=document.getElementById('adPv');
    if(pv){pv.classList.add('flash');setTimeout(function(){pv.classList.remove('flash')},900)}
  }
  function unbind(c){
    var slot=c.slot;
    if(!slot)return;
    S().slots[slot]=null;c.slot=null;
    A.log(A.cardLabel(c)+' 取消使用，解除绑定 '+(slot==='home'?'创作者主页':A.MAPS[slot])+'，转为空跑，剩余 '+A.remain(c),true);
    A.toast('已取消使用，有效期继续计时、不暂停');
    A.renderAll();
  }
  function openMapPicker(cardId){
    var modal=el('modal');modal.className='modal map-modal';
    UI.pick=S().map;
    var c=byId(cardId),html='<h3>选择我的玩法</h3><span class="mp-close" id="mpClose">×</span><div class="mp-grid" id="mpGrid">';
    Object.keys(A.MAPS).forEach(function(k){
      var occ=S().slots[k],o=occ?byId(occ):null;
      html+='<div class="mp-item'+(k===UI.pick?' on':'')+'" data-map="'+k+'">'+
        '<div class="mp-shot" style="background:'+SHOTS[k]+'"></div>'+
        '<div class="mp-cap">'+A.MAPS[k]+(o?'（'+A.RES[o.res].name+'）':'（空闲）')+'</div></div>';
    });
    html+='</div><div class="mp-note">一个玩法同一时刻只绑定 1 张卡；切换后旧卡解除绑定、有效期继续计时。</div>'+
      '<div class="mp-acts"><button id="mpPreview">效果预览</button><button class="ok" id="mpConfirm">确认使用</button></div>';
    modal.innerHTML=html;el('mask').classList.add('on');
    el('mpClose').onclick=function(){el('mask').classList.remove('on');modal.className='modal';A.renderAll()};
    el('mpGrid').onclick=function(e){
      var it=e.target.closest('.mp-item');if(!it)return;
      UI.pick=it.dataset.map;
      var ns=el('mpGrid').querySelectorAll('.mp-item');
      for(var i=0;i<ns.length;i++)ns[i].classList.toggle('on',ns[i]===it);
    };
    el('mpPreview').onclick=function(){preview(c)};
    el('mpConfirm').onclick=function(){
      el('mask').classList.remove('on');modal.className='modal';
      A.confirmUse(cardId,UI.pick);
    };
  }

  /* 事件绑定（一次性） */
  el('mTypeTabs').onclick=function(e){
    if(!e.target.dataset.type)return;
    UI.type=e.target.dataset.type;A.renderAll();
  };
  el('mStateTabs').onclick=function(e){
    if(!e.target.dataset.f)return;
    UI.filter=e.target.dataset.f;A.renderAll();
  };
  el('mTierSel').onchange=function(){UI.tier=this.value;A.renderAll()};
  el('mSortSel').onchange=function(){UI.sort=this.value;A.renderAll()};
  el('mGrid').onclick=function(e){
    var it=e.target.closest('.a-card');if(!it)return;
    UI.sel=it.dataset.id;A.renderAll();
  };
  el('assetClose').onclick=function(){location.href='index.html'};

  window.OASIS_MANAGE_RENDER=render;
  A.renderAll();
})();
