/* ================================================================
   THE WIDE SCREEN'S MENUS (the user, Dec 16, 2026)
   On a wide screen (WIDE, 00-core.js) the menus keep the 360-wide column's coordinates, its middle at
   180, but spread out of it to both sides: each window's measurements are set here (placeMenus, called
   whenever the screen's shape changes), tall first, then wide. A screen too narrow for the widest
   (720) gets what fits. What's drawn and what's tapped both read them, so a new menu needs only its
   numbers here.
   The main screen, the calendar and the shops have wide layouts of their own (42-wide-menus.js).
   ================================================================ */
const SHOP_BOX={x:12,w:336}, SEED_BOX={x:24,w:312}, TALK_BOX={x:10,w:LW-20}, LV_BOX={x:16,w:328};
function placeMenus(){
  if(typeof placeBattle==='function') placeBattle();             /* (fights and fishing: 58-wide-fields.js) */
  const W=WIDE, full=Math.min(SCR_W-24,832), mid=(want)=>{ const w=Math.min(full,want); return {x:LW/2-w/2,w}; };
  /* the pause menu: its page, the tabs down the right, the info box under them; a pest's page across it all */
  const M=mid(832), tw=W?clamp(Math.round(M.w*0.163),112,136):84, px0=W?M.x:8, pw=W?M.w-tw-8:256;
  { const n=SYSTABS.length, st=Math.min(39,Math.floor(340/n)); Object.assign(SYSW.tab,{y:8,step:st,h:st-4}); Object.assign(SYSW.info,{y:8+n*st+2,h:472-(8+n*st+2)}); }   /* (the tabs fit however many there are: the info box below takes what's left) */
  Object.assign(SYSW.page,{x:px0,w:pw}); Object.assign(SYSW.tab,{x:px0+pw+(W?8:6),w:tw}); Object.assign(SYSW.info,{x:SYSW.tab.x,w:tw});
  Object.assign(SYSW_WIDE,W?{x:M.x,w:M.w}:{x:8,w:346}); BEAST_BOX.w=W?Math.round(M.w*0.56):176; BEAST_BOX.h=W?404:236;      /* (wide: a tall box beside the words, Dec 17) */
  if(typeof EQP_BASE!=='undefined') Object.assign(EQP,EQP_BASE);
  Object.assign(EQP,W?{slotW:Math.round(pw*0.46),statX:Math.round(pw*0.46)+18}:{slotW:126,statX:140});
  Object.assign(PICK,W?mid(420):{x:40,w:280});
  /* the lists that ask something, the talk box, the seeds, a level gained */
  Object.assign(ASK,W?mid(460):{x:40,w:280}); Object.assign(TALK_BOX,W?mid(Math.min(620,SCR_W-2*(CLOCK.w+12))):{x:10,w:LW-20});
  if(typeof TALK_TV!=='undefined') TALK_ROOM=(W?TALK_TV.h:112)+16;          /* (16-story.js) */
  Object.assign(SEED_BOX,W?mid(480):{x:24,w:312}); Object.assign(LV_BOX,W?mid(460):{x:16,w:328});
  /* the shops: the list at the left, the card at the right */
  Object.assign(SHOP_BOX,W?mid(832):{x:12,w:336});
  const B=SHOP_BOX; TABS_X0=B.x+9; TABS_X1=B.x+B.w-9;
  Object.assign(SHOP_LIST,{x:B.x+9,w:166}); Object.assign(SHOP_CARD,{x:196,w:143}); Object.assign(SHOP_BUY,{x:208,y:SHOP_CARD.y+178,w:119,h:24});
  if(W&&typeof shelfBox==='function'){ const S=shelfBox(), C=shelfCard(); TABS_X1=S.x+S.w-112; Object.assign(SHOP_BUY,{x:C.x+8,y:C.y+C.h-44,w:C.w-16,h:36}); }   /* (a shelf of pictures, the card at the right: 42-wide-menus.js) */
  if(G&&G.scene==='shop'){ shop.top=0; shopSee(); }        /* (the screen turned with a shop open) */
  /* the wardrobe and makeovers: the doll at the left, the rows at the right */
  const Q=W?mid(780):{x:8,w:344}; Object.assign(BQ,Q);
  const gap=4, qw=W?Math.floor((Q.w-24-gap*2)/3):104; Object.assign(BQ_BTN,{x:BQ.x+12,w:qw,step:qw+gap});
}
/* the small print a little bigger there, to read from across a room (n: its size in a tall window, up: how much more) */
const wideUp=(n,up=3)=>WIDE?n+up:n;
/* (placed by 42-wide-menus.js, the last file: the shelf's measurements are there) */
