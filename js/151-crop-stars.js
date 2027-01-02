/* ---------- crops with stars (Jan 1, 2027, the user's yes) ----------
   How well she's played to a plant decides what she picks: one, two or three stars. The best song a plant has had counts (plot.star, 1 to 3; an A or
   better is three, a B two: STAR_SONG, by what the score's worth, rxMul), and the rest of the garden hears a three-star song too: whatever's still
   growing comes up with two at least. Rain and the like grow a plant but give it none.
   Two stars sell for STAR_SELL[2] of the plain price, three for STAR_SELL[3]; by hand in the kitchen, good crops lift how the dish comes out a little
   (ckCropBonus, at most CROP_LIFT points of a hundred); a three-star one as a gift is worth one more point.
   One row a crop everywhere, as ever: G.crops[k] (or G.goods[k], for the orchard's nuts) is how many in all, and G.stars[k]=[how many of two stars, how
   many of three]. Whatever's used up goes plainest first, by itself: starTiers clips the better ones to what's left, so nothing that takes a crop away
   has to know about stars. Cooking by hand and gifts take the best first (starBest). Save key `cs`.
   FOR OTHER CODE: cropGain(key, stars, n) puts n of a crop (a SPECIES key, or a GOODS key) in the bag with that many stars. */
const STAR_SONG=[0,0,0.62,0.8], STAR_SELL=[1,1,1.2,1.5], CROP_LIFT=10;
const starBag=k=>SPECIES[k]?G.crops:G.goods, starHave=k=>starBag(k)[k]||0;
/* how many she has of one, two and three stars */
function starTiers(k){ const n=starHave(k), S=(G.stars||{})[k]; if(!S) return [n,0,0]; const c=Math.min(S[1]||0,n), b2=Math.min(S[0]||0,n-c); return [n-b2-c,b2,c]; }
const hasStars=k=>{ const t=starTiers(k); return t[1]+t[2]>0; }, starTop=k=>{ const t=starTiers(k); return t[2]?3:t[1]?2:1; };
/* what's been used up since is taken off the better ones too (never in a fight: what was eaten there can be given back) */
function starCommit(){ if(!G.stars) return; for(const k in G.stars){ const t=starTiers(k); if(t[1]+t[2]) G.stars[k]=[t[1],t[2]]; else delete G.stars[k]; } }
function cropGain(k,stars=1,n=1){ if(!SPECIES[k]&&!GOODS[k]||!(n>0)) return 0; starCommit(); const B0=starBag(k), s=clamp(Math.round(stars)||1,1,3);
  if(s>1){ const S=(G.stars||(G.stars={})), q=S[k]||(S[k]=[0,0]); q[s-2]+=n; } B0[k]=(B0[k]||0)+n; return n; }
/* the best first, for what f uses up of the crops in L */
function starBest(L,f){ const was=L.map(k=>[k,starHave(k)]); starCommit(); const T=L.map(starTiers), r=f();
  L.forEach((k,i)=>{ let gone=was[i][1]-starHave(k); const t=T[i]; if(!(gone>0)||!G.stars||!G.stars[k]) return; for(const j of [2,1]){ const d=Math.min(gone,t[j]); t[j]-=d; gone-=d; } if(t[1]+t[2]) G.stars[k]=[t[1],t[2]]; else delete G.stars[k]; }); return r; }
/* what n of them sell for, the plainest going first (price(k): one plain one's) */
function starLot(k,n,price){ const p=price(k); let c=0; starTiers(k).forEach((h,i)=>{ const d=Math.min(n,h); n-=d; c+=d*Math.round(p*STAR_SELL[i+1]); }); return c+Math.max(0,n)*p; }
/* "★★★ 4  ·  ★★ 3  ·  ★ 5", or nothing when they're all plain */
const starCount=k=>hasStars(k)?starTiers(k).map((n,i)=>n?"★".repeat(i+1)+" "+n:"").filter(Boolean).reverse().join("  ·  "):"";
const starPrices=(k,price)=>{ const t=starTiers(k), p=price(k); return [[3,t[2]],[2,t[1]],[1,t[0]]].filter(q=>q[1]).map(([s])=>"★".repeat(s)+" "+Math.round(p*STAR_SELL[s])+"c").join(", "); };
/* a song's over: how many stars it was worth, to this plant and (a three-star one) to everything else growing */
function songStars(plot,acc){ const w=acc*rxMul(), s=w>STAR_SONG[3]?3:w>STAR_SONG[2]?2:1; plot.star=Math.max(plot.star||1,s);
  if(s===3) plots.forEach(q=>{ if(q!==plot&&active(q)&&q.sp&&q.stage<3) q.star=Math.max(q.star||1,2); }); return plot.star; }
/* cooking by hand: how much the crops in it help (0 to CROP_LIFT): all of them three stars, the most */
function ckCropBonus(R){ let a=0, n=0; R.needs.forEach(([k,c])=>{ n+=c; if(typeof k==='object') return; const t=starTiers(k), c3=Math.min(c,t[2]), c2=Math.min(c-c3,t[1]); a+=c3+c2*0.5; }); return n?CROP_LIFT*a/n:0; }
const ckCrops=R=>R.needs.map(([k])=>k).filter(k=>typeof k!=='object');
/* small gold stars, their middle at x */
function starMark(x,y,n,r=3.2){ for(let i=0;i<n;i++) favStar(b,x+(i-(n-1)/2)*r*2.1,y,r,true); }

saveObj=(was=>function(){ const o=was.apply(this,arguments), q={}; for(const k in G.stars||{}){ const t=starTiers(k); if(t[1]+t[2]) q[k]=[t[1],t[2]]; }
  const p=plots.map(z=>z.sp&&z.star>1?z.star:0); while(p.length&&!p[p.length-1]) p.pop(); if(Object.keys(q).length||p.length) o.cs=[q,p]; return o; })(saveObj);
applySave=(was=>function(o){ const r=was.apply(this,arguments), q=o&&Array.isArray(o.cs)?o.cs:[{},[]]; G.stars={}; for(const k in q[0]||{}) if((SPECIES[k]||GOODS[k])&&Array.isArray(q[0][k])) G.stars[k]=[+q[0][k][0]||0,+q[0][k][1]||0];
  plots.forEach((z,i)=>{ z.star=z.sp?clamp(+(q[1]||[])[i]||1,1,3):0; }); return r; })(applySave);
autoSave=(was=>function(){ if(!B) starCommit(); return was.apply(this,arguments); })(autoSave);
/* a gift more for a three-star crop (and for a birthday: 152-tips-birthdays.js): the card that's just come up fills by it too */
function giftMore(name,pts){ const C=giftCard; if(!C||C.name!==name||!(pts>0)) return; befriend(name,pts,'gift'); C.to=heartPts(name); C.pop=heartsOf(name)>heartsAt(C.from); }
giveGift=(was=>function(name,x){ const k=giftKey(x); if(!hasStars(k)) return was.apply(this,arguments); const top=starTop(k), C=giftCard, r=starBest([k],()=>was.apply(this,arguments));
  if(r&&top===3&&giftCard&&giftCard!==C&&giftCard.w!=='hate') giftMore(name,1); return r; })(giveGift);
