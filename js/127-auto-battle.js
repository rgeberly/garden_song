/* ================================================================
   AUTO BATTLE (the user, Dec 28, 2026)
   Square on a controller, G on a keyboard (KEYMAP.auto) or a tap on "Auto", just over the fight's speed: everyone does the last thing they were told to,
   round after round, till it's pressed again; it can be pressed at any time, and holds from the next move to be picked. Off again when a fight ends.
   What they were last told is kept from fight to fight (AUTO.last, by member, as plan() had it; not saved), and whoever hasn't been told anything attacks.
   - Out of MP for their skill or song (or too worn out for one that costs HP, or Hushed): Meditate, till they can pay again.
   - Last told to Focus: Focus, then attack, then Focus... (autoFocus).
   - The pest they were after is gone: the weakest one left. Healing goes to whoever needs it most, and when nobody does they attack.
   - An item is used while there are any, a team attack whenever they're all up to it; else they attack.
   - A full Pep meter is saved for later (a rally is played by hand). Once the Onighee's cornered it turns itself off: what's to be done then isn't more of the same.
   ================================================================ */
const AUTO={last:{}};
const autoStops=()=>!!(B&&B.oni&&B.oni.ph===5&&!B.oni.done);
plan=(was=>function(P){ const id=actor(); was(P); const Q=B&&B.plan&&B.plan[id]; if(Q&&Q.kind!=='with') AUTO.last[id]=Q; })(plan);

/* Focus and attack by turns: whether they're charged says which, but for Tiny One, whose Tweet doesn't use it up */
function autoFocus(id,hit){ const D=B.autoDid||(B.autoDid={}), go=D[id]?D[id]==='focus':!!B.charged[id]; D[id]=go?'attack':'focus'; return go?hit():{kind:'focus'}; }
/* what they'd do now, as it was (Q) */
function autoPlan(id,Q){
  const up=topDown(B.party.filter(standing)), others=up.filter(m=>m!==id), L=liveFoes(), near=L.filter(f=>!f.st.away), T=near.length?near:L;
  const foe=()=>Q&&Q.f&&typeof Q.f==='object'&&T.includes(Q.f)?Q.f:T.slice().sort((a,z)=>a.hp-z.hp)[0];
  const hit=()=>PARTY_INFO[id].tweet?{kind:'tweet'}:{kind:'attack',f:foe()}, med={kind:'meditate'}, x=Q&&Q.x, to=Q&&Q.to&&standing(Q.to)?Q.to:null, down=B.party.filter(m=>!standing(m));
  const hurt=(L2,k=0.97)=>L2.some(m=>member(m).hp<member(m).maxhp*k);
  if(!Q||Q.kind==='attack'||Q.kind==='tweet') return hit();
  if(Q.kind==='meditate') return med;
  if(Q.kind==='focus') return autoFocus(id,hit);
  if(Q.kind==='team') return teamListOf(id).includes(x)&&!teamWhyNot(x)?{kind:'team',x,who:teamOrder(x),f:x.tgt==='foe'?foe():undefined,was:{}}:hit();
  if(Q.kind==='item'){ if(!(itemCount(x)>0)||!battleFood().includes(x)) return hit(); const e=itemEff(x)||EAT[x]||{};
    if(e.revive) return down.length?{kind:'item',x,to:down[0]}:hit();
    if(e.foe) return {kind:'item',x,f:foe(),to:id};
    if(e.foeAll||e.guardAll||e.fireAll) return {kind:'item',x,to:id};
    if(e.hpAll||e.mpAll) return hurt(up)||e.mpAll&&up.some(m=>member(m).mp<memberMaxMp(m)*0.97)?{kind:'item',x,to:id}:hit();
    if(e.hp||e.mp||e.cure){ const n=neediest(e,up,m=>fullUp(x,m)); return n?{kind:'item',x,to:n}:hit(); }
    const n=to||id; return fullUp(x,n)?hit():{kind:'item',x,to:n}; }
  if(!x||!['skill','song','karate'].includes(Q.kind)) return hit();
  if(has(id,'hush')||!canPay(x,id)) return med;
  const go=(f,m)=>({kind:Q.kind,x,f,to:m});
  if(x.mock) return others.length?{kind:'skill',x,copy:Q.copy&&standing(Q.copy)?Q.copy:others[0]}:hit();
  if(x.zoom) return {kind:'skill',x,then:(Q.then||[]).map(q=>autoPlan(id,q))};
  if(x.reviveAll) return down.length?go():hit();
  if(x.revive){ const m=down[0]||neediest({hp:1},up); return m?go(null,m):hit(); }
  if(x.mend||x.clear){ const m=neediest({hp:x.mend,cure:x.clear?'all':null},up); return m?go(null,m):hit(); }
  if(x.mendAll&&!x.pow&&!x.cureAll&&!x.guardAll&&!x.regen) return hurt(up)?go():hit();
  if(x.heal&&!x.pow&&!x.notes) return hurt([id])?go():hit();
  if(x.fireUp){ const m=to&&!B.charged[to]?to:others.find(n=>!B.charged[n]); return m?go(null,m):hit(); }
  if(x.cover) return others.length?go(null,to&&to!==id?to:others[0]):hit();
  if(x.coverAll&&!others.length) return hit();
  return go(Q.f?foe():Q.f,Q.to?to||id:Q.to);
}
/* everyone who hasn't picked yet, and away */
function autoFill(){
  B.zoom=null; B.tgt=null; B.menu='cmd';
  for(;B.inputAt<B.inputs.length;B.inputAt++){ const id=B.inputs[B.inputAt]; if((B.plan[id]||{}).kind==='with') continue; B.act=B.party.indexOf(id);
    const P=autoPlan(id,AUTO.last[id]); B.plan[id]=P; if(P.kind==='team'){ P.who.forEach(m=>{ if(m!==id) B.plan[m]={kind:'with',by:id}; }); teamWarm(P.x); } }
  B.pepPick=null; B.log=""; startActions(); }
askInput=(was=>function(){ if(B&&B.auto){ if(autoStops()) B.auto=false; else { autoFill(); return; } } return was(); })(askInput);
function autoToggle(){
  if(!B||B.over||FX_TEST) return; if(!B.auto&&autoStops()){ sfxAt('cant_do_that'); return; }
  B.auto=!B.auto; sfxAt(B.auto?'menu_confirm':'menu_cancel'); if(B.auto) B.inspect=null;
  if(B.auto&&B.turn==='player'&&B.inputs) autoFill(); }
/* where it's shown, and tapped: over the speed (paceBtn, 12-battle.js) */
const autoBtn=()=>{ if(WIDE) return widePace().auto; const p=paceBtn(), I=battleWins().info; return {x:p.x,y:I.y-3,w:p.w,h:p.y-I.y+3}; };
battleKey=(was=>function(k){ if(k==='g'&&B&&!B.over){ autoToggle(); return; } return was(k); })(battleKey);
battleTouch=(was=>function(x,y){ if(B&&!B.over&&inRect(autoBtn(),x,y)){ autoToggle(); return; } return was(x,y); })(battleTouch);
/* the two of them: "Auto" lit while it's on, and "Speed" (drawn in the fight's words) */
function drawPaceWords(){
  if(WIDE&&wideListUp()) return; const p=paceBtn(), tap=WIDE&&paceTap(), fast=BATTLE_PACE>1, on=!!B.auto, X=p.x+p.w-(WIDE?4:6), y=p.y+(tap?15.5:WIDE?9.5:11.5), fs=tap?19:WIDE?16:13, ya=tap?y:WIDE?y-11:y-14.5, dim='#c8d4ff';
  const w=padOn()?PADCH.l2+" "+BATTLE_PACE+"x "+PADCH.r2:BATTLE_PACE+"x"; TS(w,X,y,fs,fast?'#ffe08a':dim,'right',fast); if(!tap) TS("Speed",X-TW(w,fs)-(fast?9:7),y,fs,dim,'right');
  if(on) m.globalAlpha=0.78+0.22*Math.sin(G.t/260); TS(sideBtn('square','auto')+"Auto",tap?autoBtn().x+autoBtn().w-6:X,ya,fs,on?'#ffe08a':dim,'right',on); m.globalAlpha=1; }
