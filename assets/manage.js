/* 皮肤资源管理 · 参照「我的资产 · 玩法主题皮肤 Demo」版本更新
   渲染与交互按新版本重做；卡实例状态、时间沙盘与规则仍由 core.js 提供，三个入口保持联动。 */
(function(){
  'use strict';
  var A=window.OASIS;
  var ACQ={'D-001':'2026/10/25','D-002':'2026/10/18','D-003':'2026/10/12','D-004':'2026/09/28','D-005':'2026/08/16',
    'H-002':'2026/10/24','H-003':'2026/10/21','H-001':'2026/10/08','H-004':'2026/09/30','H-005':'2026/08/22'};
  var STATUS_TXT={active:'生效中',inactive:'未激活',idle:'空闲',expired:'已失效'};
  var TYPE_TXT={detail:'详情页',home:'主页'};
  var RANGE_TXT={detail:'玩法详情页',home:'创作者主页'};
  var SHOTS={
    map001:'linear-gradient(160deg,#5d6b7a,#2e3946 60%,#8a96a3)',
    map002:'linear-gradient(160deg,#1f3550,#3c6fa6 60%,#22344a)',
    map003:'linear-gradient(160deg,#8a7340,#b89a55 50%,#5f6a4a)'
  };
  var LBL={map001:'练枪 | 单人体验 | 快节奏',map002:'练枪 | 单人体验 | 快节奏',map003:'二级标签3'};
  var state={sel:'D-001',types:['detail','home'],status:'all',sort:'recent'};
  var gm={mode:null,game:null};
  var skins=[],games=[],tt;

  function $(id){return document.getElementById(id)}
  function S(){return A.S}
  function date(m){return m==null?'—':A.fmt(m).slice(0,10).replace(/-/g,'/')}
  function parse(d){var p=d.split('/');return new Date(+p[0],+p[1]-1,+p[2])}
  function cur(){for(var i=0;i<skins.length;i++)if(skins[i].id===state.sel)return skins[i];return null}
  function gameOf(id){for(var i=0;i<games.length;i++)if(games[i].id===id)return games[i];return null}
  function slotKey(id){return id==='home'?'home':id}

  function buildGames(){
    return Object.keys(A.MAPS).map(function(k,i){return {id:k,name:A.MAPS[k],lbl:LBL[k]||'玩法标签',
      bg:SHOTS[k],stat:'🎮'+(i+1)*3+' 👍'+(i+1)}});
  }
  function buildSkins(){
    var map={showing:'active',unactivated:'inactive',idle:'idle',expired:'expired',void:'expired'};
    return S().cards.map(function(c){
      var r=A.RES[c.res];
      return {id:c.id,name:r.name,title:r.name+' '+c.id,type:r.type,tier:r.tier,tone:r.tone,
        status:map[A.statusOf(c)],get:ACQ[c.id]||'2026/10/05',expire:date(A.UNIFIED_MIN),
        activate:c.t0==null?'':date(c.t0),start:c.t0==null?'':date(c.t0),end:c.exp==null?'':date(c.exp),
        gameId:(c.slot&&c.slot!=='home')?c.slot:null,bg:r.css};
    });
  }
  function toast(msg){var t=$('mToast');t.textContent=msg;t.classList.add('show');clearTimeout(tt);
    tt=setTimeout(function(){t.classList.remove('show')},1600)}

  /* ---------- 渲染 ---------- */
  function render(){skins=buildSkins();games=buildGames();renderGrid();renderDetail();A.renderDev()}
  function filtered(){
    var arr=skins.filter(function(s){
      var okT=state.types.indexOf(s.type)>=0;
      var okS=state.status==='all'||s.status===state.status||
        (state.status==='active'&&s.status==='idle')||(state.status==='expired'&&s.status==='expired');
      return okT&&okS;
    });
    arr.sort(function(a,b){
      if(state.sort!=='expire')return parse(b.get)-parse(a.get);
      // 即将过期：按实例到期时间（已激活卡）或统一失效时间（未激活卡）升序
      return parse(a.end||a.expire)-parse(b.end||b.expire);
    });
    return arr;
  }
  function renderGrid(){
    var arr=filtered();
    if(!arr.some(function(s){return s.id===state.sel}))state.sel=arr.length?arr[0].id:null;
    $('grid').innerHTML=arr.length?arr.map(function(s){
      return '<div class="card '+(s.id===state.sel?'sel ':'')+s.status+'" data-id="'+s.id+'">'+
        '<div class="bg" style="background:'+s.bg+'"></div>'+
        '<span class="tag l">'+TYPE_TXT[s.type]+'</span>'+
        '<span class="tag r '+s.status+'">'+STATUS_TXT[s.status]+'</span>'+
        '<span class="nm">'+s.title+'</span><span class="tier">'+s.tier+'</span></div>';
    }).join(''):'<div class="empty">暂无符合条件的皮肤</div>';
    $('listCount').textContent='共 '+arr.length+' 张 · 生效中 '+
      skins.filter(function(s){return s.status==='active'}).length+' · 空闲 '+
      skins.filter(function(s){return s.status==='idle'}).length+' · '+(state.sort==='recent'?'最近获取':'即将过期');
    $('listClock').textContent='服务端时间 '+A.fmt(S().clock)+'（UTC+8）';
  }
  function renderDetail(){
    var s=cur();
    if(!s){$('detail').innerHTML='<div class="empty" style="padding-top:260px">请选择一个皮肤</div>';return}
    var sub=s.status==='active'?'使用中 | 生效时间：'+s.start+'~'+s.end
      :s.status==='inactive'?'可激活 | 有效期截止：'+s.expire
      :s.status==='idle'?'已激活（空闲空跑）| 有效期截止：'+s.end
      :'已失效 | 失效时间：'+(s.end||s.expire);
    var gameRow='';
    if(s.type==='detail'){
      var v=s.status==='active'&&s.gameId?'<a data-act="previewGame">《'+gameOf(s.gameId).name+'》</a>'
        :s.status==='expired'?'—':'待选择';
      gameRow='<div class="row"><span>生效中玩法：</span><span>'+v+'</span></div>';
    }
    var act='';
    if(s.status==='active'){
      act='<button class="btn" id="dMain">取消使用</button>'+
        (s.type==='detail'?'<span class="link" id="dLink">修改生效玩法</span>':'<span class="link" id="dLink">效果预览</span>');
    }else if(s.status==='inactive'||s.status==='idle'){
      act='<button class="btn" id="dMain">立即使用</button><span class="link" id="dLink">效果预览</span>';
    }else{act='<button class="btn" disabled>已失效</button>'}
    $('detail').innerHTML=
      '<div class="d-head"><h3>'+s.name+'</h3><p>'+sub+'</p></div>'+
      '<div class="d-thumb"><div class="bg" style="background:'+s.bg+'"></div></div>'+
      '<div class="d-info">'+
        '<div class="row"><span>获取时间：</span><span>'+s.get+'</span></div>'+
        '<div class="row"><span>道具有效期：</span><span>'+s.expire+'</span></div>'+
        '<div class="row"><span>激活时间：</span><span>'+(s.activate||'未激活')+'</span></div>'+
        '<div class="gap"></div>'+
        '<div class="row"><span>可用范围：</span><span>'+RANGE_TXT[s.type]+'</span></div>'+gameRow+
      '</div><div class="d-act">'+act+'</div>';
    var main=$('dMain'),link=$('dLink');
    if(main)main.onclick=function(){
      if(s.status==='active')cancelUse();
      else useNow();
    };
    if(link)link.onclick=function(){
      if(link.textContent==='修改生效玩法')openGame('change');
      else previewSkin();
    };
    var pg=$('detail').querySelector('[data-act="previewGame"]');
    if(pg)pg.onclick=function(){previewSkin(s.gameId)};
  }

  /* ---------- 交互（规则走 core.js doUse / 解绑） ---------- */
  function selectSkin(id){state.sel=id;render()}
  function useNow(){
    var s=cur();
    if(s.type==='detail'){openGame('activate');return}
    var occ=skins.filter(function(x){return x.type==='home'&&x.status==='active'&&x.id!==s.id})[0];
    var go=function(){A.doUse(s.id,'home')};
    occ?confirmBox('创作者主页当前正在使用「'+occ.name+'」，确认替换为「'+s.name+'」吗？被换下的卡转为空跑，有效期继续计时、不暂停。',go):go();
  }
  function cancelUse(){
    var s=cur();
    confirmBox('取消后「'+s.name+'」将不再在'+RANGE_TXT[s.type]+'展示，有效期继续计时、不暂停，可再次使用剩余时长。确认取消使用吗？',function(){
      var c=null,cs=S().cards;
      for(var i=0;i<cs.length;i++)if(cs[i].id===s.id)c=cs[i];
      if(!c||!c.slot)return;
      var slot=c.slot;
      S().slots[slot]=null;c.slot=null;
      A.log(A.cardLabel(c)+' 取消使用，解除绑定 '+(slot==='home'?'创作者主页':A.MAPS[slot])+'，转为空跑，剩余 '+A.remain(c),true);
      A.renderAll();toast('已取消使用，有效期继续计时');
    });
  }
  function openGame(mode){
    var s=cur();
    gm.mode=mode;gm.game=mode==='change'?s.gameId:null;
    $('gmTitle').textContent=mode==='change'?'修改生效玩法':'选择我的玩法';
    renderGames();$('gameMask').classList.add('show');
  }
  function renderGames(){
    var s=cur();
    $('gameList').innerHTML=games.map(function(g){
      var occ=skins.filter(function(x){return x.type==='detail'&&x.status==='active'&&x.gameId===g.id})[0];
      var occTxt=occ?(occ.id===s.id?'当前皮肤':'已装扮：'+occ.name):'';
      return '<div class="game'+(gm.game===g.id?' sel':'')+'" data-game="'+g.id+'">'+
        '<div class="bg" style="background:'+g.bg+'"></div>'+
        (occ?'<span class="occ">'+occTxt+'</span>':'')+
        '<span class="stat">'+g.stat+'</span><span class="lbl">'+g.lbl+'</span>'+
        '<div class="t">'+g.name+'</div></div>';
    }).join('');
  }
  function pickGame(id){gm.game=id;renderGames()}
  function closeGame(){$('gameMask').classList.remove('show')}
  function previewFromModal(){if(!gm.game)return toast('请先选择一个玩法');previewSkin(gm.game)}
  function confirmGame(){
    var s=cur();
    if(!gm.game)return toast('请先选择一个玩法');
    if(gm.mode==='change'&&gm.game===s.gameId)return closeGame();
    var occ=skins.filter(function(x){return x.type==='detail'&&x.status==='active'&&x.gameId===gm.game&&x.id!==s.id})[0];
    var g=gameOf(gm.game);
    var go=function(){closeGame();A.doUse(s.id,gm.game);
      toast(gm.mode==='activate'?'皮肤已在《'+g.name+'》生效':'生效玩法已修改为《'+g.name+'》')};
    occ?confirmBox('《'+g.name+'》当前正在使用「'+occ.name+'」，确认替换吗？被替换的卡解除绑定、有效期继续计时。',go):go();
  }

  /* ---------- 效果预览 ---------- */
  function previewSkin(gameId){
    var s=cur(),html;
    if(s.type==='detail'){
      var g=gameOf(gameId||s.gameId||games[0].id);
      $('pvTitle').textContent='效果预览 · 玩法详情页 · 《'+g.name+'》';
      html='<div class="pv-banner"><div class="bg" style="background:'+s.bg+'"></div>'+
        '<div class="ov"><h1>'+g.name+'</h1><div>'+g.lbl+'</div><button class="pv-start">开始游戏</button></div></div>'+
        '<div class="pv-content"><div class="pv-box">玩法介绍区域</div><div class="pv-box">评论 / 排行榜区域</div></div>';
    }else{
      $('pvTitle').textContent='效果预览 · 创作者主页';
      html='<div class="pv-banner" style="height:240px"><div class="bg" style="background:'+s.bg+'"></div>'+
        '<div class="avatar">🙂</div></div>'+
        '<div style="padding:50px 40px 0 150px;margin-top:-40px;font-weight:700">创作者昵称 '+
        '<span style="font-weight:400;color:#8a96a3;font-size:13px">· 作品 5 · 粉丝 1.2w</span></div>'+
        '<div class="works">'+'<div></div>'.repeat(8)+'</div>';
    }
    $('pvBody').innerHTML=html;$('preview').classList.add('show');
  }
  function closePreview(){$('preview').classList.remove('show')}
  function confirmBox(text,ok){
    $('cfText').textContent=text;$('cfOk').onclick=function(){cfClose();ok()};
    $('cfMask').classList.add('show');
  }
  function cfClose(){$('cfMask').classList.remove('show')}

  /* ---------- 事件绑定 ---------- */
  $('grid').onclick=function(e){var it=e.target.closest('.card');if(it)selectSkin(it.dataset.id)};
  Array.prototype.forEach.call(document.querySelectorAll('.tab'),function(b){
    b.onclick=function(){
      var t=b.dataset.type,i=state.types.indexOf(t);
      if(i>=0){
        if(state.types.length===1)return toast('至少保留一种皮肤类型');
        state.types.splice(i,1);b.classList.remove('on');
      }else{state.types.push(t);b.classList.add('on')}
      renderGrid();
    };
  });
  Array.prototype.forEach.call(document.querySelectorAll('#seg button'),function(b){
    b.onclick=function(){
      Array.prototype.forEach.call(document.querySelectorAll('#seg button'),function(x){x.classList.remove('on')});
      b.classList.add('on');state.status=b.dataset.s;renderGrid();
    };
  });
  $('sort').onchange=function(e){state.sort=e.target.value;renderGrid()};
  Array.prototype.forEach.call(document.querySelectorAll('#nav div'),function(d){
    d.onclick=function(){if(!d.classList.contains('on'))toast('演示原型：「'+d.textContent+'」暂未实现')};
  });
  $('stageClose').onclick=function(){toast('演示原型：关闭「我的资产」')};
  $('gmClose').onclick=closeGame;
  $('gameList').onclick=function(e){var it=e.target.closest('.game');if(it)pickGame(it.dataset.game)};
  $('gmPreview').onclick=previewFromModal;
  $('gmConfirm').onclick=confirmGame;
  $('cfCancel').onclick=cfClose;
  $('pvClose').onclick=closePreview;

  /* 覆盖 core.js 的缩放：本页舞台 1200×670 */
  function fit(){var k=Math.min(1,(window.innerWidth-36)/1200),st=A.$('stage');
    st.style.transform='scale('+k+')';st.style.marginBottom=(670*(k-1))+'px'}
  window.addEventListener('resize',fit);fit();

  window.OASIS_MANAGE_RENDER=render;
  A.renderAll();
})();
