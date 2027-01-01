// ───────── CONFIG ─────────
// For each chain: your deployed contract (swap), the stablecoins you passed to the constructor (stable),
// verified tokens (t, includes the stablecoins), and optionally a public rpc for read-only calls.
// Stablecoins here MUST match the constructor list of that chain's deployment (the contract enforces it).
// `view` is a public read-only connection. It is used to show a deal to someone without a wallet, and to find a finished swap.
// `show` (optional) changes how a verified token is displayed. Keep its real symbol as the key in `t`, so fakes using that symbol are still caught.
const CHAINS={
 1:{n:"Ethereum",x:"https://etherscan.io",swap:"0xa89c89134efc0dc264ed9383b851b7a513a4b1c5",rpc:"",view:"https://ethereum-rpc.publicnode.com",wrap:{s:"WETH",n:"ETH",a:"0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"},stable:["USDC","USDT"],t:{USDC:"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",USDT:"0xdAC17F958D2ee523a2206206994597C13D831ec7",DAI:"0x6B175474E89094C44Da98b954EedeAC495271d0F",WETH:"0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",WBTC:"0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599"}},
 56:{n:"BNB Chain",x:"https://bscscan.com",swap:"0xa89c89134efc0dc264ed9383b851b7a513a4b1c5",rpc:"",view:"https://bsc-rpc.publicnode.com",wrap:{s:"WBNB",n:"BNB",a:"0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"},stable:["USDT","USDC"],t:{WBNB:"0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",USDT:"0x55d398326f99059fF775485246999027B3197955",USDC:"0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d"}},
 137:{n:"Polygon",x:"https://polygonscan.com",swap:"0xa89c89134efc0dc264ed9383b851b7a513a4b1c5",rpc:"",view:"https://polygon-bor-rpc.publicnode.com",wrap:{s:"WPOL",n:"POL",a:"0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270",ok:["WPOL","WMATIC"]},stable:["USDC"],t:{USDC:"0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",USDT:"0xc2132D05D31c914a87C6611C10748AEb04B58e8F",WMATIC:"0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270",WETH:"0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619"}},
 42161:{n:"Arbitrum",x:"https://arbiscan.io",swap:"",rpc:"",wrap:{s:"WETH",n:"ETH",a:"0x82aF49447D8a07e3bd95BD0d56f35241523fBab1"},stable:["USDC","USDT"],t:{USDC:"0xaf88d065e77c8cC2239327C5EDb3A432268e5831",USDT:"0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",WETH:"0x82aF49447D8a07e3bd95BD0d56f35241523fBab1"}},
 8453:{n:"Base",x:"https://basescan.org",swap:"",rpc:"",wrap:{s:"WETH",n:"ETH",a:"0x4200000000000000000000000000000000000006"},stable:["USDC"],t:{USDC:"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",WETH:"0x4200000000000000000000000000000000000006"}},
 10:{n:"Optimism",x:"https://optimistic.etherscan.io",swap:"",rpc:"",wrap:{s:"WETH",n:"ETH",a:"0x4200000000000000000000000000000000000006"},stable:["USDC","USDT"],t:{USDC:"0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",USDT:"0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",WETH:"0x4200000000000000000000000000000000000006"}},
 4663:{n:"Robinhood Chain",x:"https://robinhoodchain.blockscout.com",logo:"robinhood.png.jpg",swap:"0xa89c89134efc0dc264ed9383b851b7a513a4b1c5",rpc:"",view:"https://robinhood-rpc.publicnode.com",add:{rpc:"https://rpc.mainnet.chain.robinhood.com",cur:{name:"Ether",symbol:"ETH",decimals:18}},stable:["USDG","USDC"],show:{USDC:{s:"USDC (bridged)",n:"Bridged from Ethereum, not issued by Circle"}},t:{USDC:"0x80e0e24718dbFcad49ECAA6F1e6C89A190586cA8",USDG:"0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168"}},
 97:{n:"BNB Testnet (test only)",x:"https://testnet.bscscan.com",swap:"0x75cc37b8deb9ddfcc88a635df12f063e48b13adb",rpc:"https://bsc-testnet-rpc.publicnode.com",wrap:{s:"WBNB",n:"tBNB",a:"0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd"},stable:["tUSD"],t:{tUSD:"0x1efcbd823c8b75b1d319f876e753fe0c2c92a63b",tAXN:"0x9de8a1f71d7d470fa82befd993cb6d99694663d3"},faucet:["tUSD","tAXN"]},
};

// Public token lists (standard Token Lists format: { tokens:[{chainId,address,symbol,name,decimals}] }).
// They only power SEARCH. Any ERC-20 on the chain works by pasting its address. Add or remove list URLs freely.
// Lists are fetched by the user's browser; if one fails to load, search just has fewer results.
const TOKEN_LISTS=["https://tokens.uniswap.org","https://tokens.pancakeswap.finance/pancakeswap-extended.json"];
// CoinGecko's public list for each network. Read live by the user's browser: no API key, and nothing is copied onto this site.
// "Listed on CoinGecko" only says CoinGecko tracks this exact address. It is NOT the site's own ✓ Verified (that is `t` in CHAINS).
const CG_ID={1:"ethereum",56:"binance-smart-chain",137:"polygon-pos",42161:"arbitrum-one",8453:"base",10:"optimistic-ethereum",4663:"robinhood"};
// CoinMarketCap is asked about ONE address at a time, live, when a user opens that token. No API key. `platform.name` in its answers:
const CMC_NET={1:"Ethereum",56:"BNB Smart Chain (BEP20)",137:"Polygon",42161:"Arbitrum",8453:"Base",10:"Optimism",4663:"Robinhood Chain"};
const CMC_URL="https://pro-api.coinmarketcap.com/public-api/v2/cryptocurrency/info?address=";
const cgList=id=>"https://tokens.coingecko.com/"+CG_ID[id]+"/all.json";

// SECURITY: the page only talks to the swap contract set in CHAINS[...].swap. A link can never choose the contract.
// Leave false in production. Set true only when testing with a contract that isn't in CHAINS yet.
const ALLOW_CUSTOM_CONTRACT=false;
// Feedback form. It sends messages to the site owner's inbox through Web3Forms (web3forms.com).
// Paste the access key you receive by email here. The key is public by design and does not reveal the email address.
// While it is empty, the feedback section is hidden.
const FEEDBACK_KEY="76e379ef-cda3-4924-a106-4df8e48f7688";
const MAX_FEE_UI=100n; // matches MAX_FEE_BPS in the contract (1% per side)
const ceilF=(a,b)=>(a*BigInt(b)+9999n)/10000n; // fee rounds up, same as the contract

// ───────── helpers ─────────
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const say=(m,c="")=>{$("st").className=c;$("st").textContent=m};
(function initFeedback(){
  if(!/^[0-9a-fA-F-]{20,64}$/.test(FEEDBACK_KEY||"")){document.body.classList.add("nofb");return}
  $("fbk").hidden=false;
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".fbgo");if(b)$("fbk").scrollIntoView({behavior:"smooth",block:"center"})});
  const res=(t,c)=>{const r=$("fbRes");r.textContent=t;r.className="h "+(c||"")};
  $("fbForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const msg=$("fbMsg").value.trim(),mail=$("fbMail").value.trim();
    if($("fbBot").checked){res("Thank you. Your feedback was sent.","fbok");return}
    if(msg.length<5){res("Please write a few words of feedback first.","fbbad");return}
    if(mail&&!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(mail)){res("That email address does not look right. Fix it or leave it empty.","fbbad");return}
    const btn=$("fbSend");btn.disabled=true;res("Sending…","");
    try{
      const net=(typeof chainId!=="undefined"&&CHAINS[chainId])?CHAINS[chainId].n:"unknown";
      const r=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
        body:JSON.stringify({access_key:FEEDBACK_KEY,subject:"OneMinutesDex feedback",from_name:"OneMinutesDex site",message:msg+"\n\nNetwork selected: "+net,...(mail?{email:mail}:{})})});
      const j=await r.json().catch(()=>({}));
      if(r.ok&&j.success){$("fbMsg").value="";$("fbMail").value="";res("Thank you. Your feedback was sent.","fbok")}
      else res("Sorry, we could not send that. Please try again later.","fbbad");
    }catch{res("Sorry, we could not send that. Check your connection and try again.","fbbad")}
    btn.disabled=false;
  });
})();
const ZERO=ethers.ZeroAddress;
const ERC20=["function decimals() view returns(uint8)","function symbol() view returns(string)","function allowance(address,address) view returns(uint256)","function approve(address,uint256) returns(bool)","function balanceOf(address) view returns(uint256)"];
const OT="(uint256 nonce,uint256 expiry,address maker,address makerToken,uint256 makerAmount,address taker,address takerToken,uint256 takerAmount,uint256 maxFeeBps,uint256 minReceive)";
const SWAP=["event Swap(address indexed maker,address indexed taker,uint256 indexed nonce,address makerToken,uint256 makerFill,address takerToken,uint256 takerFill,uint256 fee,address feeToken)",`function swap(${OT} o,bytes sig,uint256 minTakerReceive)`,`function check(${OT} o,bytes sig) view returns(bool valid,uint256 remaining)`,"function orderState(address maker,uint256 nonce) view returns(uint256 filledAmount,bool cancelled,bool rejected)",`function reject(${OT} o,bytes sig)`,"function cancel(uint256[] nonces)","function currentFee() view returns(uint256)","function isStable(address) view returns(bool)","function paused() view returns(bool)","error ReceivedTooLittle()","error OrderClosed()","error SwapsPaused()","error FeeAboveMakerLimit()","error Expired()","error NotTaker()","error InvalidOrder()","error NoStablecoin()","error BadSignature()","error TransferFailed()"];
const TYPES={Order:[["nonce","uint256"],["expiry","uint256"],["maker","address"],["makerToken","address"],["makerAmount","uint256"],["taker","address"],["takerToken","address"],["takerAmount","uint256"],["maxFeeBps","uint256"],["minReceive","uint256"]].map(([name,type])=>({name,type}))};

let walletChain=null,pick=null; // walletChain: the network the wallet is on. pick: a network the visitor chose (or a deal needs) before connecting.
let locked=false,chainId=1,signer=null,me=null,loaded=null,mode="sell",lastNotice=null,nt_t,rp=null,ntOpened=false,step=1,tmRole="token",tmSeq=0,listsReady=false;
const tcache=new Map();

function reader(){
  if(rp&&rp._cid===chainId)return rp;
  const c=CHAINS[chainId];
  if(c&&c.rpc)rp=new ethers.JsonRpcProvider(c.rpc);
  else if(window.ethereum&&walletChain===chainId)rp=new ethers.BrowserProvider(window.ethereum);
  else if(c&&c.view)rp=viewer(chainId); // wallet absent, or on another network: read the right network, never the wrong one
  else throw new Error("Open this page in a wallet browser (MetaMask, Rabby, Trust…).");
  rp._cid=chainId;return rp;
}
const viewer=id=>new ethers.JsonRpcProvider(CHAINS[id].view,id,{staticNetwork:true});
function swapC(addr,runner){return new ethers.Contract(addr,SWAP,runner||reader())}
function caddr(){const c=CHAINS[chainId],cfg=c&&c.swap;if(cfg)return cfg;if(ALLOW_CUSTOM_CONTRACT){const a=$("ca").value.trim();if(ethers.isAddress(a))return a;throw new Error("Enter the swap contract address")}throw new Error("This network isn't set up yet: no swap contract is configured for it.")}
function trusted(p){if(ALLOW_CUSTOM_CONTRACT)return ethers.isAddress(p.c);const c=CHAINS[p.i];return !!(c&&c.swap&&String(p.c).toLowerCase()===c.swap.toLowerCase())}
// Display name for a verified token, e.g. "USDC (bridged)". Undefined for everything else.
function displayAs(a){const c=CHAINS[chainId];if(!c||!c.show)return;const k=Object.keys(c.show).find(k=>c.t[k]&&c.t[k].toLowerCase()===String(a).toLowerCase());return k&&c.show[k]}
async function tok(a){
  const k=chainId+":"+a.toLowerCase();if(tcache.has(k))return tcache.get(k);
  const t=new ethers.Contract(a,ERC20,reader());
  const [d,s]=await Promise.all([t.decimals(),t.symbol().catch(()=>"TOKEN")]);
  const w=displayAs(a),r={d:Number(d),s:w?w.s:String(s).slice(0,24)};tcache.set(k,r);return r;
}
function risk(a,sym){
  const c=CHAINS[chainId];
  if(!c)return{lv:"warn",m:"⚠ Unverified token (no verified list for this network). Check the address on a block explorer."};
  const al=a.toLowerCase();
  for(const [k,v] of Object.entries(c.t))if(v.toLowerCase()===al){const w=displayAs(al);return{lv:"ok",m:"✓ Verified: "+(w?w.s+". "+w.n:k)}}
  const u=String(sym).toUpperCase(),L=tmap.get(al),cg=!!(L&&L.cg),M=cmcSeen.get(chainId+":"+al)||null,cm=!!M,on=listedOn(cg,cm),same=cgSym.get(u);
  const clash=Object.keys(c.t).find(k=>k.toUpperCase()===u||"W"+k.toUpperCase()===u||k.toUpperCase()==="W"+u);
  if(clash&&cg)return{lv:"warn",m:"⚠ Listed on "+on+" as \""+L.n+"\", but this is NOT the verified "+clash+" on this network. It only shares the name. Make sure it is the token you mean."};
  if(clash)return{lv:"danger",m:"⛔ DANGER: this token calls itself "+sym+" but is NOT the verified "+clash+" on this network. Probably a fake."};
  if(M&&M.notice)return{lv:"warn",m:"⚠ Listed on "+on+" as \""+M.n+"\", with this notice from CoinMarketCap: "+M.notice};
  if(cm&&!cg&&same)return{lv:"warn",m:"⚠ Listed on CoinMarketCap as \""+M.n+"\", but CoinGecko lists a different token called "+sym+" ("+same[0].n+", "+short(same[0].a)+"). Make sure it is the token you mean."};
  if(on)return{lv:"listed",m:"Listed on "+on+" as \""+(cg?L.n:M.n)+"\" at this exact address. A listing is not a guarantee, so still check the address from the project's official source."};
  if(same)return{lv:"warn",m:"⚠ Careful: this address is not on CoinGecko, but "+(same.length===1?"another token called "+sym+" is ("+same[0].n+", "+short(same[0].a)+"). This could be a copy.":same.length+" other tokens called "+sym+" are. This could be a copy.")+" Confirm the address from the project's official source."};
  if(L)return{lv:"listed",m:"Found on a public token list as \""+L.n+"\". Lists can contain look-alikes, so still check the address from the project's official source."};
  return{lv:"warn",m:"⚠ Unverified token. Anyone can create a token with any name. Confirm the address from the project's official source."};
}
const listedOn=(cg,cm)=>cg&&cm?"CoinGecko and CoinMarketCap":cg?"CoinGecko":cm?"CoinMarketCap":"";
const listTag=e=>{const on=e?listedOn(e.cg,cmcSeen.get(chainId+":"+e.a.toLowerCase())):"";return on?"Listed on "+(on.includes(" and ")?"CoinGecko + CMC":on):"Not verified"};
// cmcSeen: "chain:address" -> {n,notice} if listed, null if not. Kept in memory for this visit only. A failed check is not remembered
// and never shown as "not listed": the label is simply missing.
const cmcSeen=new Map(),cmcBusy=new Map();
function cmcCheck(a){
  const id=chainId,al=String(a).toLowerCase(),k=id+":"+al,c=CHAINS[id];
  if(!CMC_NET[id]||!/^0x[0-9a-f]{40}$/.test(al)||cmcSeen.has(k)||(c&&Object.values(c.t).some(v=>v.toLowerCase()===al)))return Promise.resolve();
  if(!cmcBusy.has(k))cmcBusy.set(k,cmcAsk(id,al,k).catch(()=>{}).finally(()=>cmcBusy.delete(k)));
  return Promise.race([cmcBusy.get(k),new Promise(r=>setTimeout(r,4000))]); // never hold the page up for long
}
async function cmcAsk(id,al,k){
  for(let n=0;n<2;n++){
    const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),8000);let r,j;
    try{r=await fetch(CMC_URL+al,{signal:ac.signal,referrerPolicy:"no-referrer"});if(r.ok)j=await r.json()}finally{clearTimeout(tm)}
    if(r.status===429&&!n){await new Promise(x=>setTimeout(x,3000));continue} // shared limit: wait, then try once more
    if(r.status===400){cmcSeen.set(k,null);return} // how CoinMarketCap answers for an address it does not know
    if(!j||!j.data||typeof j.data!=="object")return;
    // the same address can be a different token on another network, so the network must match too
    const hit=Object.values(j.data).flat().find(e=>e&&Array.isArray(e.contract_address)&&e.contract_address.some(x=>x&&String(x.contract_address).toLowerCase()===al&&x.platform&&x.platform.name===CMC_NET[id]));
    cmcSeen.set(k,hit?{n:String(hit.name||"").slice(0,40),notice:String(hit.notice||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,240)}:null);return;
  }
}
// A signed order stays valid until it is filled, cancelled ON-CHAIN or expired. Revoking an approval only pauses it:
// the next approval of the same token makes it fillable again at its OLD price. So we find such orders and ask: keep or cancel?
// (Only orders created in this browser are known to the page.)
async function openOrdersFor(tokenAddr,spender,skip){
  const now=Math.floor(Date.now()/1000),eq=(x,y)=>String(x).toLowerCase()===String(y).toLowerCase();
  const c=LS.get("orders",[]).filter(p=>p&&p.o&&p.i===chainId&&trusted(p)&&eq(p.c,spender)&&eq(p.o.maker,me)&&eq(p.o.makerToken,tokenAddr)&&Number(p.o.expiry)>=now&&String(p.o.nonce)!==String(skip));
  const r=await Promise.all(c.map(async p=>{try{const s=await swapC(p.c).orderState(p.o.maker,p.o.nonce);return s[0]===0n&&!s[1]&&!s[2]}catch{return true}})); // can't tell: treat as open
  return c.filter((p,i)=>r[i]);
}
async function cancelMany(list,spender){
  say("Confirm the cancel in your wallet…");
  const tx=await swapC(spender,signer).cancel(list.map(p=>p.o.nonce));say("Cancelling… "+tx.hash);await tx.wait();
}
// ───────── token safety check (GoPlus) ─────────
// Asked live, by token address only, when someone is about to RECEIVE a token this site has not verified. No API key.
// It informs and never blocks: no answer means "could not be checked", a missing field means "Not known", and nothing is ever called safe.
const GP_NET=[1,56,137,4663,42161,8453,10],GP_URL="https://api.gopluslabs.io/api/v1/token_security/",gpSeen=new Map(),gpBusy=new Map();
const isVerified=a=>{const c=CHAINS[chainId];return !!c&&Object.values(c.t).some(v=>sameA(v,a))};
function gpCheck(a){
  const id=chainId,al=String(a).toLowerCase(),k=id+":"+al;
  if(!GP_NET.includes(id)||!/^0x[0-9a-f]{40}$/.test(al))return Promise.resolve(null);
  const old=gpSeen.get(k);if(old&&Date.now()-old.at<600000)return Promise.resolve(old.r);
  if(!gpBusy.has(k))gpBusy.set(k,(async()=>{
    const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),7000);
    try{
      const res=await fetch(GP_URL+id+"?contract_addresses="+al,{signal:ac.signal,referrerPolicy:"no-referrer",credentials:"omit"});
      const j=res.ok?await res.json():null,x=j&&j.code===1&&j.result&&typeof j.result==="object"?j.result[al]:null;
      if(!x||typeof x!=="object"||!Object.keys(x).length)return null; // unknown token or no answer: not remembered, so it is asked again next time
      const r=gpRead(x);gpSeen.set(k,{at:Date.now(),r});return r;
    }catch{return null}finally{clearTimeout(tm);gpBusy.delete(k)}
  })());
  return gpBusy.get(k);
}
// Turns the answer into rows [label, value, level] with level "" | "wn" | "er". Only fixed words and numbers come out of here, never text from the service.
function gpRead(x){
  const b=f=>x[f]==="1"||x[f]===1?true:x[f]==="0"||x[f]===0?false:null,num=v=>v===""||v==null||!isFinite(Number(v))?null:Number(v);
  const rows=[],add=(k,v,l="")=>rows.push([k,v,l]),pct=v=>{const p=v*100;return(p>=10?Math.round(p):Math.round(p*10)/10)+"%"};
  const trap=b("is_honeypot")===true||b("cannot_sell_all")===true,traded=b("is_in_dex")===true;
  add("Can be sold",trap?"Probably not":traded&&b("is_honeypot")===false?"Yes, when tested":"Not known",trap?"er":traded&&b("is_honeypot")===false?"":"wn");
  const taxes=["buy_tax","sell_tax","transfer_tax"].map(f=>num(x[f])).filter(v=>v!==null),tax=taxes.length?Math.max(...taxes):null;
  add("Highest tax when moved or sold",tax===null?"Not known":tax===0?"None":pct(tax),tax===null?"wn":tax>=.5?"er":tax>=.05?"wn":"");
  const fz=[b("is_blacklisted"),b("transfer_pausable")],frozen=fz.includes(true)?true:fz.every(v=>v===false)?false:null;
  add("Owner can freeze wallets or transfers",frozen===null?"Not known":frozen?"Yes":"No",frozen===false?"":"wn");
  const mint=b("is_mintable");add("More tokens can be created",mint===null?"Not known":mint?"Yes":"No",mint===false?"":"wn");
  const open=b("is_open_source");add("Code is public",open===null?"Not known":open?"Yes":"No",open?"":"wn");
  if(b("owner_change_balance")===true)add("Owner can change balances","Yes","er");
  if(b("is_airdrop_scam")===true)add("Reported as an airdrop scam","Yes","er");
  if(x.fake_token&&Number(x.fake_token.value)===1)add("Reported as a fake copy","Yes","er");
  if(b("slippage_modifiable")===true)add("Owner can change the tax","Yes","wn");
  if(b("hidden_owner")===true)add("Hidden owner","Yes","wn");
  if(b("can_take_back_ownership")===true)add("Ownership can be taken back","Yes","wn");
  if(b("is_proxy")===true)add("Code can be changed later","Yes","wn");
  if(b("selfdestruct")===true)add("Contract can be deleted","Yes","wn");
  if(b("honeypot_with_same_creator")===true)add("Creator made a trap token before","Yes","wn");
  const hc=num(x.holder_count);if(hc!==null)add("Holders",Math.round(hc).toLocaleString(),hc<50?"wn":"");
  // Biggest ordinary wallet. Contracts (pools, locks) and burn addresses are left out.
  const big=(Array.isArray(x.holders)?x.holders:[]).filter(o=>o&&Number(o.is_contract)!==1&&Number(o.is_locked)!==1&&!/^0x0{30,}/i.test(String(o.address))).map(o=>num(o.percent)).filter(v=>v!==null);
  if(big.length){const t=Math.min(1,Math.max(...big));add("Largest wallet",pct(t)+" of supply",t>=.2?"wn":"")}
  return{rows,lv:rows.some(q=>q[2]==="er")?"er":rows.some(q=>q[2]==="wn")?"wn":"ok",trap,traded};
}
// Draws the check in `host`. gate(host) is asked before anyone signs: with a danger sign, the box must be ticked first.
function gpShow(host,addr,sym){
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},key=chainId+":"+String(addr).toLowerCase();
  if(host._k===key&&host.childNodes.length)return;
  host._k=key;host.textContent="";
  const box=el("div","box"),hd=el("div","","");box.style.margin="14px 0 4px";box.append(el("b","","Token safety check: "+sym),hd);hd.setAttribute("role","status");
  hd.className="h";hd.textContent="Checking…";host.append(box);
  host._p=gpCheck(addr).then(g=>{
    if(host._k!==key)return null;
    hd.style.cssText="margin:8px 0 4px;font-size:14px";
    if(!g){hd.className="wn";hd.textContent="This token could not be checked right now. Check it yourself before you swap.";host._k=key+"?";return null}
    hd.className=g.lv==="er"?"er":g.lv==="wn"?"wn":"h";
    hd.textContent=g.lv==="er"?(g.trap?"Danger: this may be a token you can buy but not sell.":"Danger: read the red lines below before you swap."):!g.traded?"Be careful: no market was found for this token, so selling could not be tested.":g.lv==="wn"?"Be careful: look at the highlighted lines below.":"No warning signs were found. That is not proof that the token is good.";
    for(const [k,v,l] of g.rows){const d=el("div","kv");const q=el("span","",k);q.style.whiteSpace="normal";const z=el("span",l,v);z.style.cssText="white-space:nowrap;flex:none";d.append(q,z);box.append(d)}
    const by=el("div");by.style.cssText="margin-top:12px;font-weight:700;font-size:15px;line-height:1.45;color:var(--tx)";const a=el("a","","GoPlus");a.href="https://gopluslabs.io";a.target="_blank";a.rel="noopener noreferrer";by.append("Checked by ",a,". It can be wrong and it doesn't prove a token is safe.");box.append(by);
    if(g.lv==="er"){const c=el("label","chk"),i=el("input");i.type="checkbox";c.append(i,el("span","","I have read the danger signs. I understand I could lose the value of this token."));host.append(c)}
    return g;
  });
}
function gpHide(host){host._k="";host._p=null;host.textContent=""}
async function gpGate(host){
  if(!host._p)return;
  const g=await host._p;if(!g||g.lv!=="er")return;
  const i=host.querySelector('input[type="checkbox"]');
  if(i&&!i.checked){host.scrollIntoView({block:"center",behavior:"smooth"});throw new Error("The token safety check found danger signs. Read them, then tick the box under them to continue.")}
}
const sameA=(x,y)=>String(x).toLowerCase()===String(y).toLowerCase();
// Small pop-up with real button names. Resolves to the pressed button's value, or null if closed.
function ask(title,text,cards,buttons){
  return new Promise(res=>{
    const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
    const m=el("div","modal"),s=el("div","sheet"),b=el("div","askb");m.id="askM";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-label",title);
    const before=document.activeElement;
    const done=v=>{document.removeEventListener("keydown",key,true);m.remove();try{before&&before.focus()}catch{}res(v)};
    const key=e=>{if(e.key==="Escape"){e.stopPropagation();done(null)}};
    b.append(el("h2","",title));for(const t of [].concat(text))b.append(el("p",t.c||"",t.c?t.t:t));
    for(const c of cards){const d=el("div","ob");d.append(el("div","askt",c.head));for(const l of c.lines)d.append(el("div","h",l));b.append(d)}
    const f=el("div","askf");for(const [v,label,cls] of buttons){const k=el("button",cls||"",label);k.type="button";k.onclick=()=>done(v);f.append(k)}
    s.append(b,f);m.append(s);m.onclick=e=>{if(e.target===m)done(null)};document.addEventListener("keydown",key,true);document.body.append(m);f.firstChild.focus();
  });
}
async function orderCard(o,name){
  const [m,t]=await Promise.all([tok(o.makerToken),tok(o.takerToken)]);
  const c=CHAINS[chainId],giveSt=!!c&&c.stable.some(k=>sameA(c.t[k],o.makerToken)); // price is always "stablecoin per token"
  const g=Number(fmt(o.makerAmount,m.d)),r=Number(fmt(o.takerAmount,t.d)),pr=giveSt?g/r:r/g;
  const price="Price: 1 "+(giveSt?t.s:m.s)+" = "+price6(pr)+" "+(giveSt?m.s:t.s);
  return{head:name+": give "+fmt(o.makerAmount,m.d)+" "+m.s+" for "+fmt(o.takerAmount,t.d)+" "+t.s,lines:[price,...(o.expiry?["Expires "+new Date(Number(o.expiry)*1000).toLocaleString()]:[])]};
}
// What one open order can take from the maker's wallet at most: the amount, plus the fee at its signed limit if it gives the stablecoin.
const orderNeed=(o,stable)=>BigInt(o.makerAmount)+(stable?ceilF(BigInt(o.makerAmount),o.maxFeeBps):0n);
// Approves enough for this order AND for every other open order that gives the same token, so filling one never breaks another.
// `next` is the order being created (left out when filling someone else's order).
async function ensureAllowance(tokenAddr,spender,need,label,next){
  const t=new ethers.Contract(tokenAddr,ERC20,signer);
  const [cur,bal,stable,info,old]=await Promise.all([t.allowance(me,spender),t.balanceOf(me),swapC(spender).isStable(tokenAddr),tok(tokenAddr),openOrdersFor(tokenAddr,spender)]);
  let total=need+old.reduce((s,p)=>s+orderNeed(p.o,stable),0n);
  if(old.length&&(cur<total||bal<total)){
    const one=old.length===1,amt=v=>fmt(v,info.d)+" "+info.s,cards=[];
    for(let i=0;i<old.length;i++)cards.push(await orderCard(old[i].o,one?"Open order":"Open order "+(i+1)));
    if(next)cards.push(await orderCard(next,"New order"));
    const text=["You already have "+(one?"an open order":old.length+" open orders")+" giving "+info.s+". Keep "+(one?"it":"them")+" if you still want "+(one?"that trade":"those trades")+" at the price shown.","Keeping "+(one?"it":"them")+" means approving "+amt(total)+" in total, including fees."];
    if(bal<total)text.push({c:"wn",t:"Your balance is "+amt(bal)+". That does not cover everything, so the last one to be filled will fail until you add more."});
    const v=await ask("Keep your open order"+(one?"":"s")+"?",text,cards,[["keep",one&&next?"Keep both orders":one?"Keep my order":"Keep all orders"],["cancel",one?"Cancel the old order first":"Cancel the "+old.length+" old orders first","g"],[null,"Stop","g"]]);
    if(!v)throw new Error("Stopped. Nothing was changed.");
    if(v==="cancel"){await cancelMany(old,spender);total=need}
  }
  if(cur>=total)return;
  if(cur>0n){say("Resetting the old "+label+" approval first (some tokens, like USDT, require this)…");await (await t.approve(spender,0n)).wait()}
  say("Approve "+label+" in your wallet…");await (await t.approve(spender,total)).wait();
}
function friendly(e){
  const n=e.revert&&e.revert.name;
  const M={ReceivedTooLittle:"Stopped: one side would have received less than agreed (a token probably takes its own fee on every transfer). Nothing moved. Tokens that charge their own transfer fee can't be traded on this page.",
    OrderClosed:"This order was already filled or cancelled (for open orders, a bot may have filled it first).",SwapsPaused:"New swaps are paused on this network right now.",
    FeeAboveMakerLimit:"The platform fee is now higher than the maker agreed to. The maker must sign a new order.",Expired:"This order has expired.",NotTaker:"This order is locked to a different wallet.",
    NoStablecoin:"One token in the pair must be an accepted stablecoin, and this one no longer is.",BadSignature:"The order's signature is invalid.",
    TransferFailed:"A token transfer would fail. Check balances and approvals (the maker may have moved their tokens), or the token may be blocking transfers."};
  return (n&&M[n])||e.shortMessage||e.message;
}
function tokLink(a){const x=CHAINS[chainId]&&CHAINS[chainId].x;return x?`<a href="${x}/token/${esc(a)}" target="_blank" rel="noopener noreferrer">view on explorer</a>`:""}
const short=a=>a.slice(0,6)+"…"+a.slice(-4);
// Price with 6 significant digits. Only zeros after the decimal point are trimmed: 100000 must never become 1.
const price6=x=>x.toPrecision(6).replace(/(\.\d*?)0+(?=$|e)/,"$1").replace(/\.(?=$|e)/,"");
const fmt=(v,d)=>{const s=ethers.formatUnits(v,d);return s.includes(".")?s.replace(/\.?0+$/,""):s};

// ───────── logos + saved tokens ─────────
// Logos come from untrusted lists. Only https (or ipfs via a public gateway) is used, no referrer is sent,
// and a logo NEVER counts as proof: anyone can copy a real token's logo onto a fake token.
function logoUrl(u){
  if(typeof u!=="string")return"";
  if(u.startsWith("ipfs://"))u="https://ipfs.io/ipfs/"+u.slice(7).replace(/^ipfs\//,"");
  try{const x=new URL(u);return x.protocol==="https:"?x.href:""}catch{return""}
}
function logoEl(url,sym,addr){
  const col=parseInt((addr||"0x0").slice(2,8),16)%360;
  const mk=()=>{const d=document.createElement("span");d.className="lg";d.style.background="hsl("+col+",55%,42%)";d.textContent=(sym||"?").slice(0,1).toUpperCase();return d};
  if(!url)return mk();
  const i=document.createElement("img");i.className="lg";i.alt="";i.loading="lazy";i.referrerPolicy="no-referrer";i.decoding="async";
  i.onerror=()=>i.replaceWith(mk());i.src=url;return i;
}
const ctKey=()=>"ct:"+chainId;
const getSaved=()=>{const v=LS.get(ctKey(),[]);return Array.isArray(v)?v.filter(x=>x&&ethers.isAddress(x.a)).map(x=>({a:ethers.getAddress(x.a),s:String(x.s||"?").slice(0,20),n:String(x.n||"").slice(0,40)})):[]};
const isSaved=a=>getSaved().some(x=>x.a.toLowerCase()===a.toLowerCase());
function putSaved(l){LS.set(ctKey(),l.slice(0,100))}
const LOGO_BASE="https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/",STABLE_LOGO={USDC:LOGO_BASE+"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48/logo.png",USDT:LOGO_BASE+"0xdAC17F958D2ee523a2206206994597C13D831ec7/logo.png"};
function logoFor(a){const c=CHAINS[chainId],k=c&&Object.keys(c.t).find(k=>c.t[k].toLowerCase()===a.toLowerCase());if(k&&STABLE_LOGO[k])return STABLE_LOGO[k];const e=tmap.get(a.toLowerCase());return e?e.l:""}
async function tokName(a){try{return String(await new ethers.Contract(a,["function name() view returns(string)"],reader()).name()).slice(0,40)}catch{return""}}
function removeImport(a){
  putSaved(getSaved().filter(x=>x.a.toLowerCase()!==a.toLowerCase()));
  say("Removed from your imported tokens.","");refreshImpUI();
}
function refreshImpUI(){
  document.querySelectorAll(".impbtn").forEach(b=>{b.textContent=isSaved(b.dataset.a)?"Remove import":"Import"});
  if(!$("tm").hidden)renderTM();
  const a=$("tkTok").value.trim();if(ethers.isAddress(a))describe("tkTok","tkInfo","token",true);
}
// Import review: show the token's details first, and only import after the user confirms they checked the address.
async function openImport(a,hostId){
  const host=$(hostId);host.style.display="block";host.innerHTML='<div class="h">Loading token details…</div>';if(hostId==="timp")$("tres").style.display="none";
  let t;try{a=ethers.getAddress(a);t=await tok(a)}catch{host.innerHTML='<div class="impcard er">That address is not a valid token on this network, so it cannot be imported.</div>';return}
  await Promise.all([Promise.race([ensureLists().catch(()=>{}),new Promise(r=>setTimeout(r,2500))]),cmcCheck(a)]);
  const L=tmap.get(a.toLowerCase()),name=(L&&L.n)||await tokName(a),r=risk(a,t.s),bad=r.lv==="danger";
  host.innerHTML=`<div class="impcard"><div class="hd"></div>
    <div class="kv"><span>Name</span><span>${esc(name||"(none)")}</span></div>
    <div class="kv"><span>Symbol</span><span>${esc(t.s)}</span></div>
    <div class="kv"><span>Decimals</span><span>${esc(String(t.d))}</span></div>
    <div class="kv"><span>Address</span><span><code>${esc(a)}</code> ${tokLink(a)}</span></div>
    <div class="kv"><span>Source</span><span>${esc((x=>x?"Listed on "+x:L?"On a public token list":"Not on any list we checked")(listedOn(L&&L.cg,cmcSeen.get(chainId+":"+a.toLowerCase()))))}</span></div>
    <div class="${bad?"er":"wn"}" style="font-size:13px;margin-top:8px">${esc(r.m)}</div>
    ${bad?"":`<label class="chk"><input type="checkbox" class="impack"><span>I checked this token's address on a block explorer and it is the right token.</span></label>`}
    <div class="acts">${bad?"":`<button type="button" class="impok" disabled>Import token</button>`}<button type="button" class="g impno">${bad?"Close":"Cancel"}</button></div></div>`;
  const hd=host.querySelector(".hd"),b=document.createElement("b");b.textContent=t.s;hd.append(logoEl(L?L.l:"",t.s,a),b);
  const ack=host.querySelector(".impack"),ok=host.querySelector(".impok");
  if(ack)ack.onchange=()=>{ok.disabled=!ack.checked};
  host.querySelector(".impno").onclick=()=>{host.style.display="none";host.innerHTML="";if(hostId==="timp")$("tres").style.display=""};
  if(ok)ok.onclick=()=>{
    const l=getSaved().filter(x=>x.a.toLowerCase()!==a.toLowerCase());l.unshift({a,s:t.s,n:name});putSaved(l);
    host.style.display="none";host.innerHTML="";
    if(hostId==="timp")pickToken("token",a);
    say("Imported "+t.s+" on this device. It is still unverified, so always check the address. You can remove it any time from Imported tokens.","");
    refreshImpUI();
  };
  host.scrollIntoView({block:"nearest",behavior:"smooth"});
}
$("det").addEventListener("click",e=>{const b=e.target.closest(".impbtn");if(!b)return;const a=b.dataset.a;if(isSaved(a))removeImport(a);else openImport(a,"impF")});

// ───────── token search (public lists) ─────────
// tmap: address -> token (cg = on CoinGecko). cgSym: SYMBOL -> CoinGecko tokens using it, to spot copies.
let tmap=new Map(),tlist=[],cgSym=new Map();const rawLists=new Map();
let listsP=null;function ensureLists(){if(!listsP)listsP=loadLists();return listsP}
async function rawList(u){
  if(rawLists.has(u))return rawLists.get(u);
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),15000); // a stuck list must never block the page
  try{const r=await fetch(u,{signal:ac.signal,referrerPolicy:"no-referrer"});if(!r.ok)return[];const t=(await r.json()).tokens;const l=Array.isArray(t)?t:[];rawLists.set(u,l);return l}
  catch{return[]}finally{clearTimeout(tm)}
}
async function loadLists(){
  const id=chainId,map=new Map(),list=[],syms=new Map();tmap=new Map();tlist=[];cgSym=new Map();if(!id)return;
  const urls=CG_ID[id]?[...TOKEN_LISTS,cgList(id)]:TOKEN_LISTS,all=await Promise.all(urls.map(rawList));
  if(id!==chainId)return; // the network changed while loading: these tokens belong to the old one
  all.forEach((tokens,n)=>{
    const cg=!!CG_ID[id]&&n===urls.length-1;
    for(const t of tokens){
      if(!t||Number(t.chainId)!==id||!/^0x[0-9a-fA-F]{40}$/.test(t.address))continue;
      const a=t.address.toLowerCase();let e=map.get(a);
      if(!e){e={a,s:String(t.symbol||"").slice(0,20),n:String(t.name||"").slice(0,40),l:logoUrl(t.logoURI),cg:false};map.set(a,e);list.push(e)}
      if(cg&&!e.cg){e.cg=true;e.n=String(t.name||"").slice(0,40)||e.n;const k=String(t.symbol||"").toUpperCase();if(k){if(syms.has(k))syms.get(k).push(e);else syms.set(k,[e])}}
    }
  });
  tmap=map;tlist=list;cgSym=syms;listsReady=true;
}


// ───────── wallet / chain ─────────
const netRank=id=>{const i=[1,56,137,42161,8453,10,97].indexOf(Number(id));return i<0?99:i};
const netList=()=>Object.entries(CHAINS).sort((a,b)=>netRank(a[0])-netRank(b[0]));
const CHAIN_SLUG={1:"ethereum",56:"smartchain",97:"smartchain",137:"polygon",42161:"arbitrum",8453:"base",10:"optimism"};
function chainLogoEl(id){
  const slug=CHAIN_SLUG[id],c=CHAINS[id];
  const url=(c&&c.logo)?c.logo:(slug?"https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/"+slug+"/info/logo.png":"");
  return logoEl(url,c?c.n:"?","0x"+((Number(id)*2654435761)%16777216).toString(16).padStart(6,"0"));
}
function netInto(el,id){
  const c=CHAINS[id];el.textContent="";
  const w=document.createElement("span");w.className="nl";
  if(c)w.append(chainLogoEl(id));
  w.append(document.createTextNode(c?c.n:"Not supported yet"));el.append(w);
}
function renderNet(){
  const btn=$("netBtn"),menu=$("netMenu"),c=CHAINS[chainId];
  btn.textContent="";
  if(c)btn.append(chainLogoEl(chainId));
  const nm=document.createElement("span");nm.className="nn";nm.textContent=c?c.n:(chainId?"Other network":"Select network");btn.append(nm);
  const ch=document.createElement("span");ch.className="chev";ch.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';btn.append(ch);
  menu.textContent="";
  netList().forEach(([id,cc])=>{
    const b=document.createElement("button");b.type="button";b.dataset.id=id;b.setAttribute("role","option");
    const on=Number(id)===chainId;b.setAttribute("aria-selected",on?"true":"false");
    b.append(chainLogoEl(id));const t=document.createElement("span");t.textContent=cc.n;b.append(t);if(!cc.swap){const z=document.createElement("span");z.style.cssText="margin-left:auto;font-size:12px;color:var(--mut)";z.textContent="Not yet";b.append(z)}
    if(on){const k=document.createElement("span");k.className="ck";k.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>';b.append(k)}
    menu.append(b);
  });
}
function closeNet(){$("netMenu").hidden=true;$("netBtn").setAttribute("aria-expanded","false")}
function fillChainSel(){
  $("chainSel").innerHTML=netList().map(([id,c])=>`<option value="${id}">${esc(c.n)}</option>`).join("")+`<option value="other">Other network</option>`;
  $("chainSel").value=CHAINS[chainId]?String(chainId):"other";
  renderNet();
}
async function switchChain(id){
  if(!window.ethereum)throw new Error("No wallet found. Open this page in a wallet browser.");
  const hex="0x"+Number(id).toString(16),c=CHAINS[id];
  try{await window.ethereum.request({method:"wallet_switchEthereumChain",params:[{chainId:hex}]})}
  catch(e){
    if(!(c&&c.add)||!(e&&(e.code===4902||e.code===-32603||/unrecognized|not added|add/i.test(String(e.message||"")))))throw e;
    await window.ethereum.request({method:"wallet_addEthereumChain",params:[{chainId:hex,chainName:c.n,rpcUrls:[c.add.rpc],nativeCurrency:c.add.cur,blockExplorerUrls:[c.x]}]});
  }
}
const notLive=id=>"OneMinutesDex isn't available on "+(CHAINS[id]?CHAINS[id].n:"this network")+" yet. Switch to "+netList().filter(([i,c])=>c.swap&&!c.faucet).map(([,c])=>c.n).join(", ").replace(/, ([^,]*)$/," or $1")+".";
const askChain=async()=>parseInt(await window.ethereum.request({method:"eth_chainId"}),16);
let okT;const sayOk=m=>{say(m,"ok");clearTimeout(okT);okT=setTimeout(()=>{if($("st").textContent===m)say("")},3000)};
// The page follows the wallet: a live network is used at once, any other network shows a notice.
function follow(n){
  if(!n)return;
  if(walletChain!==n){walletChain=n;rp=null}
  pick=null;if(n===chainId)return;
  onChain(n);if(me&&CHAINS[n]&&CHAINS[n].swap)sayOk("Connected to "+CHAINS[n].n);
}
function onChain(id){
  chainId=Number(id);rp=null;fillChainSel();
  const c=CHAINS[chainId];
  if(/isn't (set up|available)/.test($("st").textContent))say("");
  $("ca").value=(c&&c.swap)||"";
  listsP=null;listsReady=false;$("ca").readOnly=!ALLOW_CUSTOM_CONTRACT;
  $("fc2").style.display=(c&&c.faucet)?"block":"none";
  $("wr").style.display=(c&&c.wrap&&c.swap)?"block":"none";if(c&&c.wrap)$("wrS").textContent=c.wrap.n+" ↔ "+c.wrap.s;
  if(!(c&&c.swap)&&!ALLOW_CUSTOM_CONTRACT)say(notLive(chainId),"wn");
  ["tkTok","stTok"].forEach(i=>{$(i).value="";});["tkInfo","stInfo"].forEach(i=>{$(i).textContent="";delete $(i).dataset.ok});closeTM();
  netInto($("tNet"),chainId);$("tFee").textContent="Shown in the next step";
  if(c&&c.swap&&c.stable.length){$("stTok").value=c.t[c.stable[0]];describe("stTok","stInfo","stable",true)} // first accepted stablecoin is pre-selected
  setChip("token");setChip("stable");goStep(1);refHint();
  notice();
  if(loaded)openFill(loaded);
  if(tab==="mine")loadMine();
}
async function connect(){
  if(!window.ethereum)throw new Error("No wallet found. Open this page in a wallet browser (MetaMask, Rabby, Trust…).");
  // After Disconnect, ask the wallet to show its account list again. Wallets without this feature just connect as usual.
  if(LS.get("off",0)){try{await window.ethereum.request({method:"wallet_requestPermissions",params:[{eth_accounts:{}}]})}catch(e){if(e&&e.code===4001)throw e}}
  const acc=await window.ethereum.request({method:"eth_requestAccounts"});
  if(!acc||!acc.length)throw new Error("No wallet account was shared with this page.");
  signer=new ethers.JsonRpcSigner(new ethers.BrowserProvider(window.ethereum),ethers.getAddress(acc[0]));me=signer.address;LS.set("off",0);walletUI();
  let n=await askChain();
  // The visitor already chose a network, picked a token or opened a deal here: ask the wallet to move to that network.
  if(n!==chainId&&(pick||$("tkTok").value)&&CHAINS[chainId]&&CHAINS[chainId].swap){
    say("Switch your wallet to "+CHAINS[chainId].n+"…");
    const want=chainId;try{await switchChain(want);n=await askChain()}catch{}
    if(n!==want){if(walletChain!==n){walletChain=n;rp=null}throw new Error("Your wallet is connected but still on "+(CHAINS[n]?CHAINS[n].n:"another network")+". Switch it to "+CHAINS[want].n+" to continue.")}
    say("");
    signer=new ethers.JsonRpcSigner(new ethers.BrowserProvider(window.ethereum),me);
  }
  follow(n);
  walletUI();
  return n;
}
$("fau").onclick=async()=>{
  try{
    await connect();const c=CHAINS[chainId];
    if(!(c&&c.faucet))throw new Error("There is no test faucet on this network.");
    for(const k of c.faucet){
      say("Confirm the "+k+" faucet in your wallet…");
      const t=new ethers.Contract(c.t[k],["function faucet()"],signer);
      await (await t.faucet()).wait();
    }
    say("Done. You received 10,000 of each test token.","ok");
    if($("tkTok").value)describe("tkTok","tkInfo","token",true);
  }catch(e){say(friendly(e),"er")}
};
$("conn").onclick=async()=>{try{if(window.ethereum)say("Open your wallet and approve the connection…");const n=await connect();if(CHAINS[n]&&CHAINS[n].swap)sayOk("Connected to "+CHAINS[n].n);wrapBal()}catch(e){say(e.message,"er")}};
$("netBtn").onclick=e=>{e.stopPropagation();const m=$("netMenu");const open=m.hidden;m.hidden=!open;$("netBtn").setAttribute("aria-expanded",open?"true":"false")};
$("netMenu").onclick=e=>{const b=e.target.closest("button[data-id]");if(!b)return;closeNet();const sel=$("chainSel");if(sel.value===b.dataset.id)return;sel.value=b.dataset.id;sel.dispatchEvent(new Event("change"))};
document.addEventListener("click",e=>{if(!e.target.closest(".netw"))closeNet()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeNet()});
$("chainSel").onchange=async e=>{const id=Number(e.target.value);if(!id)return;
  if(!CHAINS[id].swap){fillChainSel();say(notLive(id),"wn");return}
  if(!me||walletChain===id){onChain(id);pick=id;return} // not connected yet: just show it. The wallet is asked to switch when it connects.
  try{await switchChain(id);follow(await askChain())}catch(err){say(err.shortMessage||err.message,"er");fillChainSel()}};

// ───────── tabs ─────────
let tab="create";
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{
  tab=b.dataset.tab;$("ttl").textContent=tab==="mine"?"My orders":"Create order";
  document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("on",x===b));
  ["create","mine"].forEach(t=>$("p-"+t).style.display=t===tab?"block":"none");
  if(tab==="mine")loadMine();
});

// ───────── create order ─────────
function setLock(l){
  locked=l;$("lk-open").classList.toggle("on",!l);$("lk-wallet").classList.toggle("on",l);
  $("lkw").style.display=l?"block":"none";
  $("lkh").textContent=l?"Nobody else can fill this order, even if they get the link. The contract rejects every other wallet, so bots can't copy it. That wallet can also reject the order, which closes it for good.":"Whoever gets the link can fill it. Not recommended for valuable deals (see the warning below).";
  notice();
}
function setMode(m){
  mode=m;$("m-sell").classList.toggle("on",m==="sell");$("m-buy").classList.toggle("on",m==="buy");
  $("blkTok").style.order=m==="sell"?0:1;$("blkSt").style.order=m==="sell"?1:0;
  $("lbTok").textContent=m==="sell"?"You give · token":"You get · token";
  $("lbSt").textContent=m==="sell"?"You get · stablecoin":"You give · stablecoin";
  notice();
}
async function describe(inp,out,role,force){
  const a=$(inp).value.trim(),o=$(out);
  if(!force&&ethers.isAddress(a)&&o.dataset.ok==="1"&&o.dataset.a===a.toLowerCase())return;
  delete o.dataset.ok;o.className="sinfo";o.textContent="";if(role!=="stable"){$("imp").style.display="none";$("imp").innerHTML=""}
  if(!ethers.isAddress(a))return;
  const cid=chainId,old=()=>chainId!==cid||$(inp).value.trim()!==a; // the network or token changed while this was loading
  try{
    const t=await tok(a);let txt=t.s+" · "+t.d+" decimals",cls="sinfo";
    if(me){try{txt+=" · your balance: "+fmt(await new ethers.Contract(a,ERC20,reader()).balanceOf(me),t.d)}catch{}}
    if(role==="stable"){
      let ok=false,known=ethers.isAddress($("ca").value.trim());if(known){try{ok=await swapC(caddr()).isStable(a)}catch{}}
      if(!known)txt+=" · enter the contract address to verify it is an accepted stablecoin";else txt+=ok?" · ✓ accepted stablecoin on this network"+(displayAs(a)?" · "+displayAs(a).n:""):" · ✗ not an accepted stablecoin on this network";cls="sinfo "+(!known?"":ok?"ok":"er");
    }else{await Promise.all([ensureLists(),cmcCheck(a)]);const r=risk(a,t.s);txt+=" · "+r.m;cls="sinfo "+(r.lv==="danger"?"er":r.lv==="ok"?"ok":"wn")}
    if(isSaved(a))txt+=" · ★ imported by you";
    if(old())return;
    o.className=cls;o.textContent="";
    if(role!=="stable"){await ensureLists();if(old())return;o.append(logoEl(logoFor(a),t.s,a))}
    o.append(document.createTextNode(txt));
    if(role!=="stable"){
      const rk=risk(a,t.s);
      if(rk.lv!=="ok"&&rk.lv!=="danger"){
        const bt=document.createElement("button");bt.type="button";bt.className="g sm impbtn";bt.dataset.a=a;bt.textContent=isSaved(a)?"Remove import":"Import";
        bt.onclick=()=>isSaved(a)?removeImport(a):openImport(a,"imp");o.append(" ",bt);
      }
    }
    o.dataset.a=a.toLowerCase();o.dataset.ok="1";setChip(role==="stable"?"stable":"token");
  }catch{if(old())return;const c=CHAINS[chainId],kn=c&&Object.values(c.t).some(v=>sameA(v,a));o.className="sinfo er";o.textContent=kn?"Could not reach the network to check this token. Try again in a moment.":"Not a valid token on this network"}
}
$("hi").onchange=notice;
$("lk-open").onclick=()=>setLock(false);$("lk-wallet").onclick=()=>setLock(true);
$("m-sell").onclick=()=>setMode("sell");$("m-buy").onclick=()=>setMode("buy");
$("tkTok").addEventListener("change",()=>describe("tkTok","tkInfo","token"));
$("stTok").addEventListener("change",()=>describe("stTok","stInfo","stable"));

// Referral: the wallet is stored in the top 160 bits of the order nonce, so it is signed by the maker and shown in the Swap event.
const refOf=()=>{const v=$("rf").value.trim();return ethers.isAddress(v)&&BigInt(v)!==0n?ethers.getAddress(v):""};
const newNonce=()=>((refOf()?BigInt(refOf()):0n)<<96n)|BigInt(ethers.hexlify(ethers.randomBytes(12)));
function refHint(){const v=$("rf").value.trim(),h=$("rfh"),net=CHAINS[chainId]?CHAINS[chainId].n:"";h.style.color="";
  if(!v){h.textContent="Did someone refer you? Add their wallet. It costs you nothing extra.";return}
  if(!refOf()){h.style.color="var(--er)";h.textContent="This is not a valid wallet address.";return}
  h.innerHTML='<div class="box" style="margin-top:8px;color:var(--tx)"><b>Check this before you sign</b><br>Use a wallet they control on <b>'+esc(net||"the network of this trade")+'</b>, not an exchange address. You can\'t change it later. To fix a mistake, cancel the order and create a new one.<br><br><span style="color:var(--mut)">They may earn part of the platform fee. You pay nothing extra.</span></div>'}
$("rf").addEventListener("input",refHint);
{const q=new URLSearchParams(location.search).get("ref");if(q&&ethers.isAddress(q))$("rf").value=ethers.getAddress(q)}
let ntSeq=0;
async function notice(){
  const seq=++ntSeq;let T=$("tkTok").value.trim(),S=$("stTok").value.trim();
  $("ack").checked=false;$("ack2").checked=false;$("ack").disabled=true;$("ackHint").style.display="";ntOpened=false;lastNotice=null;$("risk").style.display="none";
  const box=$("nt"),ca=$("ca").value.trim();
  const stop=m=>{lastNotice={err:m};$("pr").textContent="";box.textContent=m;box.style.display="block"};
  // Never guess what a comma means: 1,000 could be one thousand or one.
  if([$("tkAmt"),$("stAmt")].some(x=>!/^\d*\.?\d*$/.test(x.value.trim()))){stop("Write amounts with digits only and a dot for decimals, for example 1000.5 (no commas or spaces).");return}
  if(!window.ethereum||![ca,T,S].every(ethers.isAddress)||!(parseFloat($("tkAmt").value)>0)||!(parseFloat($("stAmt").value)>0)){box.style.display="none";$("pr").textContent="";return}
  try{
    const sw=swapC(ca);
    let [tt,st,okS,bps,okT]=await Promise.all([tok(T),tok(S),sw.isStable(S),sw.currentFee(),sw.isStable(T)]);
    if(seq!==ntSeq)return; // the form changed while this was loading
    if(!okS){lastNotice={err:"That stablecoin is not accepted on this network's contract."};box.innerHTML="<b>Not allowed:</b> the stablecoin side must be one of the stablecoins accepted on this network.";box.style.display="block";return}
    if(sameA(T,S)){stop("Choose two different tokens.");return}
    for(const [i,k] of [["tkAmt",tt],["stAmt",st]])if(($(i).value.trim().split(".")[1]||"").length>k.d){stop(k.s+" allows at most "+k.d+" decimal places. Shorten the amount.");return}
    let tA=ethers.parseUnits($("tkAmt").value.trim(),tt.d),sA=ethers.parseUnits($("stAmt").value.trim(),st.d);
    let sell=mode==="sell";const capBps=($("hi").checked&&MAX_FEE_UI>bps)?MAX_FEE_UI:bps;const pct=Number(bps)/100,pctCap=Number(capBps)/100;
    $("pr").textContent="1 "+tt.s+" = "+price6(parseFloat($("stAmt").value)/parseFloat($("tkAmt").value))+" "+st.s;
    $("tFee").textContent=pct+"% per side, paid in stablecoin ("+pct*2+"% in total)";
    // Two stablecoins: the contract always takes the fee in the MAKER's token, so this is an order that gives a stablecoin.
    if(sell&&okT){[T,S]=[S,T];[tt,st]=[st,tt];[tA,sA]=[sA,tA];sell=false}
    const half=ceilF(sA,bps),halfW=ceilF(sA,capBps),fee=sell?0n:halfW; // fee = extra the maker must approve on top
    const SY=esc(st.s),TS=esc(tt.s);
    const recv=sell?st:tt;let minRecv=sell?sA-halfW:tA;
    // Short version (always visible) + full version (behind "read more"). Opening the full notice is required before ticking the box.
    let sum=`The platform charges <b>${pct}%</b> to each side, always in stablecoin (${SY}), <b>${pct*2}% in total</b>. The token side pays no fee. `;
    let more="";
    if(sell){
      sum+=`You give ${esc(fmt(tA,tt.d))} ${TS} and <b>receive ${esc(fmt(sA-half,st.d))} ${SY}</b>: the agreed ${esc(fmt(sA,st.d))} minus your ${pct}% (${esc(fmt(half,st.d))}).`;
      more+=`<p style="margin:0 0 10px">The taker pays ${esc(fmt(sA,st.d))} ${SY} <b>plus their ${pct}% (${esc(fmt(half,st.d))} ${SY})</b>, so ${esc(fmt(sA+half,st.d))} ${SY} leaves their wallet.</p>`;
    }else{
      sum+=`<b>${esc(fmt(sA+half,st.d))} ${SY} leaves your wallet</b>: the agreed ${esc(fmt(sA,st.d))} plus your ${pct}% (${esc(fmt(half,st.d))}). You receive the full ${esc(fmt(tA,tt.d))} ${TS}.`;
      more+=`<p style="margin:0 0 10px">The taker receives ${esc(fmt(sA-half,st.d))} ${SY}: the agreed amount minus their ${pct}%.</p>`;
    }
    more+=`<p style="margin:0 0 10px">You will receive at least <b>${esc(fmt(minRecv,recv.d))} ${esc(recv.s)}</b>. If you would receive less, the swap fails and nothing moves.</p>`;
    more+=`<p style="margin:0 0 10px;color:var(--mut);font-size:13.5px">Your order is signed with a fee limit of ${pctCap}%, so it can never cost you more.${capBps>bps?" Worst case at that limit: "+(sell?"you receive at least the amount above.":"up to "+esc(fmt(sA+halfW,st.d))+" "+SY+" leaves your wallet."):""} Fee increases are announced 3 days before they apply.</p>`;
    more+=`<div style="margin-top:6px"><b>Check the addresses before you agree:</b><br>Token: <b>${TS}</b><br><code>${esc(T)}</code> ${tokLink(T)}<br>Stablecoin: <b>${SY}</b><br><code>${esc(S)}</code> ${tokLink(S)}</div>`;
    if(!locked)more+=`<div class="wn" style="margin-top:10px;font-size:13.5px">Anyone with the link can fill this order. When someone fills it, their transaction waits in a public queue where a bot can copy it and get in first, so the bot takes the deal and the real buyer's transaction fails. For a valuable deal, choose "Only one wallet" on the previous step.</div>`;
    await Promise.all([ensureLists(),cmcCheck(T)]);if(seq!==ntSeq)return;const r=risk(T,tt.s);
    $("risk").style.display="block";$("risktxt").textContent=r.lv==="danger"?"I understand this token may be a FAKE copy of a known token, and I have checked its address myself.":r.lv==="warn"||r.lv==="listed"?"I have checked this token's address myself and it is the exact token I mean. This site has not verified it.":"I have checked the token and stablecoin addresses above and they are the right ones.";
    if(r.lv!=="ok")more+=`<div class="${r.lv==="danger"?"er":"wn"}" style="margin-top:10px;font-size:13.5px">${esc(r.m)}</div>`;
    if(!sell&&!isVerified(T)&&!okT)gpShow($("gp2"),T,tt.s);else gpHide($("gp2"));
    lastNotice={bps:capBps,fee,sell,tA,sA,tt,st,T,S,r,minRecv};
    box.innerHTML=`<p style="margin:0">${sum} <a href="#" id="ntRm">…read more</a></p><div id="ntMore" hidden style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">${more}</div>`;box.style.display="block";
  }catch(e){if(seq!==ntSeq)return;box.style.display="block";box.textContent="Could not load fee details. Check the contract address and that your wallet is on the right network."}
}
["ca","tkTok","stTok","tkAmt","stAmt","tk"].forEach(id=>$(id).addEventListener("input",()=>{if($("st").className==="er")say("");clearTimeout(nt_t);nt_t=setTimeout(notice,400)}));

$("mkb").onclick=async()=>{
  try{
    await connect();
    if(!lastNotice||lastNotice.err||!$("ack").checked||!$("ack2").checked){
      const e=lastNotice&&lastNotice.err;await notice();
      throw new Error(e||"Open “read more” in the fee notice, tick the box(es), then press the button again.");
    }
    await gpGate($("gp2"));
    const L=lastNotice,ca=caddr();
    const sell=L.sell,makerToken=sell?L.T:L.S,takerToken=sell?L.S:L.T,makerAmount=sell?L.tA:L.sA,takerAmount=sell?L.sA:L.tA;
    let taker=ZERO;
    if(locked){taker=$("tk").value.trim();if(!ethers.isAddress(taker))throw new Error("Enter the wallet address that is allowed to fill this order.");if(taker.toLowerCase()===me.toLowerCase())throw new Error("You can't lock an order to your own wallet.")}
    const secs=Math.round(parseFloat($("ex").value)*Number($("exu").value));if(!(secs>=300&&secs<=604800))throw new Error("Expiry must be between 5 minutes and 1 week (7 days).");
    const need=makerAmount+L.fee; // only when the maker gives the stablecoin: amount + the fee share on top
    await ensureAllowance(makerToken,ca,need,sell?L.tt.s:L.st.s,{makerToken,makerAmount,takerToken,takerAmount});
    const order={nonce:newNonce(),expiry:BigInt(Math.floor(Date.now()/1000)+secs),
      maker:me,makerToken,makerAmount,taker,takerToken,takerAmount,maxFeeBps:L.bps,minReceive:L.minRecv};
    say("Sign the order in your wallet (free, no gas)…");
    const sig=await signer.signTypedData({name:"AtomicSwap",version:"1",chainId,verifyingContract:ca},TYPES,order);
    const o=Object.fromEntries(Object.entries(order).map(([k,v])=>[k,typeof v==="bigint"?v.toString():v]));
    const fo=counter&&counter.c===ca&&counter.i===chainId&&sameA(taker,counter.o.maker)&&sameA(makerToken,counter.o.takerToken)&&sameA(takerToken,counter.o.makerToken)?{o:counter.o,s:counter.s}:null;
    const p={c:ca,i:chainId,o,s:sig,...(fo?{q:fo}:{})};counter=null;
    const link=location.origin+location.pathname+"#"+btoa(JSON.stringify(p));
    $("lnk").value=link;$("out").style.display="block";setShare(link);showCreated(p);goStep(3);
    const mine=LS.get("orders",[]);mine.unshift({...p,vis:taker!==ZERO?"locked":"link",at:Date.now(),w:1});LS.set("orders",mine.slice(0,200));
    const msg=fo?"Counter-offer ready for "+short(taker)+". Send them the link.":taker!==ZERO?"Order locked to "+short(taker)+". Send them the link.":"Anyone with the link can fill this order.";
    say(msg+" Keep your tokens in your wallet until it is filled or cancelled.","ok");
  }catch(e){say(friendly(e),"er")}
};
$("cp").onclick=()=>{$("lnk").select();navigator.clipboard.writeText($("lnk").value);say("Link copied","ok")};

// ───────── deal status and receipt ─────────
const DST={open:["var(--ac)","M12 7v5l3.5 2"],ok:["var(--ok)","m8 12.5 3 3 5.5-6.5"],er:["var(--er)","m9 9 6 6M15 9l-6 6"],wn:["var(--wn)","M12 7v5l3.5 2"]};
function banner(k,title,line){
  const [col,d]=DST[k];
  return `<div class="dst" data-k="${esc(title)}"><div style="color:${col}"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="${d}"/></svg><b>${esc(title)}</b></div><p>${esc(line)}</p></div>`;
}
function timeLeft(exp){
  const m=Math.max(1,Math.floor((Number(exp)-Date.now()/1000)/60)),u=(n,w)=>n+" "+w+(n===1?"":"s");
  return m>=2880?u(Math.floor(m/1440),"day"):m>=60?u(Math.floor(m/60),"hour"):u(m,"minute");
}
const grp=v=>{const [a,b]=v.split(".");return a.replace(/\B(?=(\d{3})+(?!\d))/g,",")+(b?"."+b:"")};
const refIn=n=>{const v=BigInt(n)>>96n;return v&&v>>160n===0n?ethers.getAddress("0x"+v.toString(16).padStart(40,"0")):""};
const dealKey=p=>p.i+":"+String(p.o.maker).toLowerCase()+":"+p.o.nonce;
const dealLink=(p,x)=>location.origin+location.pathname+"#"+btoa(JSON.stringify({c:p.c,i:p.i,o:p.o,s:p.s,...(p.q?{q:p.q}:{}),...(x?{x}:{})}));
const isTx=h=>/^0x[0-9a-f]{64}$/i.test(String(h||""));
const within=(pr,ms)=>Promise.race([pr,new Promise((_,j)=>setTimeout(()=>j(new Error("slow")),ms))]);
// Reads one transaction and returns its details only if this site's contract really recorded THIS order in it.
// So a wrong or invented transaction in a link can never produce a receipt.
async function swapIn(pr,p,h){
  const x=await pr.getTransactionReceipt(h);if(!x||x.status!==1)return null;
  const I=new ethers.Interface(SWAP);
  for(const l of x.logs){
    if(l.address.toLowerCase()!==String(p.c).toLowerCase())continue;
    let e=null;try{e=I.parseLog(l)}catch{}
    if(!e||e.name!=="Swap"||e.args[0].toLowerCase()!==p.o.maker.toLowerCase()||e.args[2]!==BigInt(p.o.nonce))continue;
    const b=await pr.getBlock(x.blockNumber).catch(()=>null);
    return{h:x.hash,at:b?Number(b.timestamp):0,taker:e.args[1],fee:e.args[7]};
  }
  return null;
}
const SCOUT={1:"https://eth.blockscout.com",137:"https://polygon.blockscout.com",4663:"https://robinhoodchain.blockscout.com"};
async function findSwap(p){
  const c=CHAINS[p.i],prs=[reader()];if(c.view&&window.ethereum)prs.push(viewer(p.i));
  const read=async h=>{if(isTx(h))for(const pr of prs)try{const d=await within(swapIn(pr,p,h),9000);if(d)return d}catch{}return null};
  const saved=LS.get("receipts",{})[dealKey(p)];
  let d=await read(p.x)||(saved!==p.x?await read(saved):null);
  if(!d){ // no transaction known yet: look for it
    const mk=ethers.zeroPadValue(p.o.maker,32),nn=ethers.toBeHex(BigInt(p.o.nonce),32),t0=ethers.id("Swap(address,address,uint256,address,uint256,address,uint256,uint256,address)");
    for(const [pr,n] of [[prs[0],100000],[prs[prs.length-1],40000]]){
      try{const sw=swapC(p.c,pr),lg=await within(pr.getBlockNumber().then(b=>sw.queryFilter(sw.filters.Swap(p.o.maker,null,p.o.nonce),Math.max(0,b-n))),9000);if(lg.length){d=await read(lg[0].transactionHash);if(d)break}}catch{}
    }
    if(!d&&SCOUT[p.i])try{
      const j=await within(fetch(SCOUT[p.i]+"/api?module=logs&action=getLogs&fromBlock=0&toBlock=latest&address="+p.c+"&topic0="+t0+"&topic1="+mk+"&topic0_1_opr=and&topic3="+nn+"&topic0_3_opr=and&topic1_3_opr=and",{referrerPolicy:"no-referrer"}).then(x=>x.json()),9000);
      for(const l of (Array.isArray(j.result)?j.result:[]).slice(0,5)){d=await read(l.transactionHash);if(d)break}
    }catch{}
  }
  if(d&&saved!==d.h){const all=LS.get("receipts",{});all[dealKey(p)]=d.h;LS.set("receipts",Object.fromEntries(Object.entries(all).slice(-200)))}
  return d;
}
// The receipt as plain rows [label, value, address or link]. The page and the saved picture both use these.
function receiptRows(p,m,t,mS,d){
  const o=p.o,S=BigInt(mS?o.makerAmount:o.takerAmount),T=BigInt(mS?o.takerAmount:o.makerAmount),st=mS?m:t,tt=mS?t:m,ta=mS?o.takerToken:o.makerToken;
  const taker=d?d.taker:o.taker!==ZERO?o.taker:"",buyer=mS?o.maker:taker,seller=mS?taker:o.maker,half=d?d.fee/2n:0n;
  const a=(v,k)=>grp(fmt(v,k.d))+" "+k.s,each=Number(ethers.formatUnits(S,st.d))/Number(ethers.formatUnits(T,tt.d));
  const px=Number(each.toPrecision(6)).toLocaleString("en-US",{maximumFractionDigits:18}),rf=refIn(o.nonce),out=[];
  out.push(["Traded",a(T,tt),ta,"t"],["Price",px+" "+st.s+" each, "+a(S,st)+" in total"]);
  if(buyer)out.push(["Buyer",d?"paid "+a(S+half,st):"",buyer]);
  if(seller)out.push(["Seller",d?"got "+a(S-half,st):"",seller]);
  if(d)out.push(["Platform fee",half?a(d.fee,st)+", half from each side":"None"]);
  if(rf)out.push(["Referred by",rf===ethers.getAddress(o.maker)?"the maker's own wallet":"",rf]);
  out.push(["Network",CHAINS[p.i].n]);
  if(d)out.push(["Transaction","",d.h,"x"]);
  return out;
}
const when=d=>d&&d.at?new Date(d.at*1000).toLocaleString([],{dateStyle:"medium",timeStyle:"short"}):"";
function receiptHtml(p,rows,d,busy){
  const x=CHAINS[p.i].x;
  return `<div class="rcpt"><div class="rh"><b>Swap receipt</b><span>${esc(when(d))}</span></div>`+rows.map(([k,v,a,ty])=>`<div class="kv"><span>${esc(k)}</span><span>${v?"<b>"+esc(v)+"</b>":""}${a?(v?"<br>":"")+"<code>"+esc(a)+"</code>":""}${ty==="t"?" "+tokLink(a):ty==="x"?` <a href="${x}/tx/${esc(a)}" target="_blank" rel="noopener noreferrer">view on explorer</a>`:""}</span></div>`).join("")
    +(d?`<div class="row" style="margin-top:12px"><button type="button" class="g" id="rcS">Save receipt</button><button type="button" class="g" id="rcL">Copy link</button></div>`
       :`<div class="h">${busy?"Looking up the transaction…":"The transaction details could not be found from here. Ask the person who filled it for their receipt link."}</div>`)+`</div>`;
}
async function saveReceipt(p,rows,d,bad){
  const W=1080,P=64,c=document.createElement("canvas"),g=c.getContext("2d"),sans='Inter,system-ui,-apple-system,"Segoe UI",sans-serif',mono='"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
  const all=[...rows,...bad.map(b=>["Warning",b])],split=(s,f,w)=>{g.font=f;const o=[];let l="";for(const q of s.split(" ")){const n=l?l+" "+q:q;if(l&&g.measureText(n).width>w){o.push(l);l=q}else l=n}o.push(l);return o};
  const cut=a=>a.length>44?[a.slice(0,34),a.slice(34)]:[a];
  const L=all.map(([k,v,a])=>({k,v:v?split(v,"600 30px "+sans,660):[],a:a?cut(a):[]}));
  c.width=W;c.height=250+L.reduce((n,x)=>n+44+x.v.length*42+x.a.length*36,0)+90;
  g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.textBaseline="top";
  g.fillStyle="#2358e6";g.font="700 34px "+sans;g.fillText("OneMinutesDex",P,60);
  g.fillStyle="#121723";g.font="700 50px "+sans;g.fillText("Swap receipt",P,116);
  g.fillStyle="#566074";g.font="400 28px "+sans;g.textAlign="right";g.fillText(when(d),W-P,136);
  let y=210;
  for(const x of L){
    g.fillStyle="#dce2ec";g.fillRect(P,y,W-2*P,2);y+=22;
    g.textAlign="left";g.fillStyle="#566074";g.font="400 28px "+sans;g.fillText(x.k,P,y+2);g.textAlign="right";
    g.fillStyle=x.k==="Warning"?"#c0262d":"#121723";g.font="600 30px "+sans;for(const l of x.v){g.fillText(l,W-P,y);y+=42}
    g.fillStyle="#566074";g.font="400 24px "+mono;for(const l of x.a){g.fillText(l,W-P,y+4);y+=36}
    y+=22;
  }
  g.textAlign="left";g.fillStyle="#566074";g.font="400 24px "+sans;g.fillText("Check it on the explorer: "+CHAINS[p.i].x.replace("https://","")+", using the transaction above.",P,y+24);
  const b=await new Promise(z=>c.toBlob(z,"image/png")),name="OneMinutesDex-receipt-"+d.h.slice(2,10)+".png",f=new File([b],name,{type:"image/png"});
  if(matchMedia("(pointer: coarse)").matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=="AbortError")throw e}return}
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  say("Receipt saved to your downloads","ok");
}
const copyText=async(t,m)=>{try{await navigator.clipboard.writeText(t);say(m,"ok")}catch{say("Could not copy. Copy the address of this page instead.","er")}};

// ───────── fill (taker) ─────────
// Every load gets a number. A slower, older load must never draw over a newer one, and the button only acts on
// the order that is actually on screen (`shown`), never on one that is still loading.
let fillSeq=0,shown=null,openNow=null;
// While an open deal is on screen, look again so "Open" does not stay up after it is filled or cancelled.
// `waiting`: the maker can't pay right now. Look again too, so the deal opens by itself once they can.
let waiting=false;
async function watchDeal(){
  const p=openNow;if(!p||p!==shown||busyFill||chainId!==p.i)return;
  try{const [st,ck]=await Promise.all([swapC(p.c).orderState(p.o.maker,p.o.nonce),swapC(p.c).check(p.o,p.s)]);if(p===openNow&&p===shown&&!busyFill&&(st[0]>0n||st[1]||st[2]||(waiting?ck[0]||Number(p.o.expiry)*1000<Date.now():!ck[0])))openFill(p)}catch{}
}
let busyFill=false;
async function openFill(p){
  const seq=++fillSeq,stale=()=>seq!==fillSeq;shown=null;openNow=null;waiting=false;
  loaded=p;$("fl").style.display="block";$("fb").style.display="block";gpHide($("gp"));$("fillbox").innerHTML="";$("fx").style.display=$("cx").style.display=$("ctr").style.display="none";
  if(!trusted(p)){$("det").innerHTML=`<div class="er"><b>Stop.</b> This link points to a swap contract this site does not recognise (<code>${esc(p.c)}</code>). It could be a scam. Do not approve or sign anything. Ask the sender for a new link.</div>`;$("fb").style.display="none";return}
  if(chainId!==p.i&&!me&&CHAINS[p.i].view){onChain(p.i);pick=p.i;return} // not connected: show the deal read-only (this loads it again)
  if(chainId!==p.i){
    $("det").innerHTML=`<div class="h">This order is on ${esc(CHAINS[p.i]?CHAINS[p.i].n:"another network (chain "+p.i+")")}. Switch to see it.</div>`;
    $("fb").textContent="Switch network";$("fb").onclick=async()=>{try{await switchChain(p.i);follow(await askChain())}catch(e){say(e.shortMessage||e.message,"er")}};return;
  }
  $("fb").textContent="Approve & swap";$("fb").onclick=doFill;$("fb").style.display="none";$("det").innerHTML='<div class="h">Loading order…</div>';
  try{
    const o=p.o,sw=swapC(p.c),kn=a=>Object.values(CHAINS[p.i].t).some(v=>sameA(v,a));
    // Token lists load at the same time as the deal. Two verified tokens don't need them, so then they get only a moment (for the logos).
    const extra=Promise.all([Promise.race([ensureLists().catch(()=>{}),new Promise(r=>setTimeout(r,kn(o.makerToken)&&kn(o.takerToken)?500:6000))]),cmcCheck(o.makerToken),cmcCheck(o.takerToken)]).catch(()=>{});
    const [m,t,res,isPaused,bps,mS,ost]=await Promise.all([tok(o.makerToken),tok(o.takerToken),sw.check(o,p.s),sw.paused(),sw.currentFee(),sw.isStable(o.makerToken),sw.orderState(o.maker,o.nonce)]);
    if(stale())return;
    const half=ceilF(mS?BigInt(o.makerAmount):BigInt(o.takerAmount),bps),pc=esc(String(Number(bps)/100));
    const valid=res[0];
    await extra;
    if(stale())return;
    const rm=risk(o.makerToken,m.s),rt=risk(o.takerToken,t.s);
    const rows=[["You receive",lgPh(o.makerToken,m.s)+esc(fmt(o.makerAmount,m.d))+" "+esc(m.s)+"<br><code>"+esc(o.makerToken)+"</code> "+tokLink(o.makerToken)],["You pay",lgPh(o.takerToken,t.s)+esc(fmt(o.takerAmount,t.d))+" "+esc(t.s)+"<br><code>"+esc(o.takerToken)+"</code> "+tokLink(o.takerToken)],
      ["From","<code>"+esc(o.maker)+"</code>"],
      ["Type",o.taker===ZERO?"Open, anyone can fill (a bot may beat you to it; then your swap just fails)":"Private, only <code>"+esc(o.taker)+"</code>"],["Contract","<code>"+esc(p.c)+"</code> ✓ set by this site"],["Fill","All or nothing: the full order in one transaction"],
      ["Fee",mS?pc+"% of the stablecoin ("+esc(fmt(half,m.d))+" "+esc(m.s)+") is taken from what you receive. <b>You receive "+esc(fmt(BigInt(o.makerAmount)-half,m.d))+" "+esc(m.s)+"</b> and pay "+esc(fmt(o.takerAmount,t.d))+" "+esc(t.s)+" (no fee on that token).":pc+"% ("+esc(fmt(half,t.d))+" "+esc(t.s)+") is added on top of your payment. <b>You pay "+esc(fmt(BigInt(o.takerAmount)+half,t.d))+" "+esc(t.s)+" in total</b> and receive the full "+esc(fmt(o.makerAmount,m.d))+" "+esc(m.s)+"."],["Expires",esc(new Date(Number(o.expiry)*1000).toLocaleString())]];
    let w="";for(const [r,s,a] of [[rm,m.s,o.makerToken],[rt,t.s,o.takerToken]])if(r.lv!=="ok")w+=`<div class="${r.lv==="danger"?"er":"wn"}" style="font-size:13px;margin-top:6px">${esc(s)} (${esc(short(a))}): ${esc(r.m)}${r.lv==="danger"?"":` <button type="button" class="g sm impbtn" data-a="${esc(a)}">${isSaved(a)?"Remove import":"Import"}</button>`}</div>`;
    $("det").innerHTML=rows.map(([k,v])=>`<div class="kv"><span>${k}</span><span>${v}</span></div>`).join("")+w;
    if(p.q&&o.taker!==ZERO){const f=await firstOffer(p);if(stale())return;$("det").innerHTML=compareHtml(p,f,m,t,mS,valid)+$("det").innerHTML}
    fillLogos();
    const past=Math.floor(Date.now()/1000)>Number(o.expiry);
    if(!valid&&!ost[1]&&!ost[2]&&ost[0]>0n){
      const bad=[[rm,m.s],[rt,t.s]].filter(([x])=>x.lv==="danger").map(([x,y])=>y+": "+x.m.replace(/^[^A-Za-z]+/,"")),warn=bad.map(b=>`<div class="er" style="font-size:13px;margin-top:8px">${esc(b)}</div>`).join("");
      const draw=(d,busy)=>{
        const rs=receiptRows(p,m,t,mS,d),tk=d?d.taker:o.taker,ours=!!me&&[o.maker,tk].some(a=>a.toLowerCase()===me.toLowerCase());
        $("det").innerHTML=banner("ok","Filled","Both sides have been paid. This deal is closed.")+receiptHtml(p,rs,d,busy)+warn+(ours?`<button class="g fbgo" type="button">Tell us how it went</button>`:"");
        if(d){$("rcS").onclick=()=>saveReceipt(p,rs,d,bad).catch(()=>say("Could not save the picture. Take a screenshot instead.","er"));$("rcL").onclick=()=>copyText(dealLink(p,d.h),"Receipt link copied")}
      };
      $("fb").style.display="none";draw(null,true);
      const d=await findSwap(p).catch(()=>null);if(!stale())draw(d,false);
      return;
    }
    const top=(k,ti,li)=>{$("det").innerHTML=banner(k,ti,li)+$("det").innerHTML};
    if(!valid){
      if(ost[1])top("er","Cancelled","The maker cancelled this deal. No tokens moved.");
      else if(ost[2])top("er","Rejected","The other side turned this deal down, so it is closed for good. No tokens moved.");
      else if(past)top("wn","Expired","Nobody filled it in time. No tokens moved.");
      else if(isPaused)top("wn","Paused","New swaps are paused on this network right now.");
      else if(BigInt(bps)>BigInt(o.maxFeeBps))top("wn","Can't be filled","The platform fee is now above the maker's signed limit.");
      else{top("wn","Can't be filled right now","The maker may no longer hold enough "+m.s+", or may have removed the approval.");shown=openNow=p;waiting=true;if(!isVerified(o.makerToken)&&!mS)gpShow($("gp"),o.makerToken,m.s)}
      $("fb").style.display="none";return}
    top("open","Open","Waiting for "+(o.taker===ZERO?"someone":short(o.taker))+" to fill it. Expires in "+timeLeft(o.expiry)+".");
    openNow=p;
    if(!isVerified(o.makerToken)&&!mS)gpShow($("gp"),o.makerToken,m.s);
    $("fillbox").innerHTML=`<label class="chk"><input type="checkbox" id="ack3"><span>I have checked both token addresses above (on a block explorer if needed) and they are the right tokens.</span></label>`;
    shown=p;$("fb").style.display="block";
    if(o.taker!==ZERO){$("fx").style.display="block";$("fx").onclick=rejectOrder}
    if(!me||(!sameA(me,o.maker)&&(o.taker===ZERO||sameA(me,o.taker)))){$("cx").style.display="block";$("cx").onclick=()=>openCounter(p,m,t,mS,bps)}
  }catch(e){if(stale())return;$("fb").style.display="none";$("det").innerHTML=`<div class="er">Could not load this order. Check the network.</div>`}
}
async function doFill(){
  if(busyFill)return;busyFill=true;
  try{
    const p=shown,same=()=>{if(!p||shown!==p)throw new Error("The order on screen changed. Check it again, then press the button once more.")};same();
    if(!$("ack3")||!$("ack3").checked)throw new Error("Check both token addresses above, then tick the box to confirm.");
    await gpGate($("gp"));same();
    const n=await connect();same();if(n!==p.i)throw new Error("Switch your wallet to chain "+p.i);
    if(!trusted(p))throw new Error("This link points to a swap contract this site does not recognise. Stop.");
    const o=p.o;if(o.taker!==ZERO&&o.taker.toLowerCase()!==me.toLowerCase())throw new Error("This is a private order for "+o.taker+". Connect that wallet to fill it.");
    await closeFirst(p);same();
    const sw=swapC(p.c,signer);
    const [valid]=await swapC(p.c).check(o,p.s);if(!valid)throw new Error("Order is expired, cancelled, filled, or the fee is above the maker's limit.");
    const [bpsNow,mS]=await Promise.all([swapC(p.c).currentFee(),swapC(p.c).isStable(o.makerToken)]);
    const half=ceilF(mS?BigInt(o.makerAmount):BigInt(o.takerAmount),bpsNow);
    const fill=mS?BigInt(o.takerAmount):BigInt(o.takerAmount)+half; // you only pay the fee on top when YOU give the stablecoin
    same();
    let minRecv=mS?BigInt(o.makerAmount)-half:BigInt(o.makerAmount); // stablecoin receiver gets the amount minus the fee share
    await ensureAllowance(o.takerToken,p.c,fill,"the token");same();
    say("Checking that the swap will go through…");
    await sw.swap.staticCall(o,p.s,minRecv); // dry run: reverts here (before you pay gas) if anything is wrong
    same();say("Confirm the swap in your wallet…");
    const tx=await sw.swap(o,p.s,minRecv);say("Swapping… "+tx.hash);const rc=await tx.wait();
    p.x=(rc&&rc.hash)||tx.hash; // so the receipt opens straight away, and its link carries the transaction
    say("Done! Swap complete.","ok");if(loaded===p)openFill(p);
  }catch(e){say(friendly(e),"er")}finally{busyFill=false}
}
$("fc").onclick=()=>{$("fl").style.display="none";loaded=null;shown=null;fillSeq++;history.replaceState(null,"",location.pathname+location.search)};
// ───────── counter-offer ─────────
// The taker answers a deal with a new order of their own, locked to the first maker. The first offer travels in the link (q).
let counter=null;
// Price of one token in the stablecoin, from whole amounts (no rounding surprises), cut to 8 significant digits for display.
function pairOf(o,mS,m,t){return mS?{T:BigInt(o.takerAmount),S:BigInt(o.makerAmount),tk:t,st:m}:{T:BigInt(o.makerAmount),S:BigInt(o.takerAmount),tk:m,st:t}}
function priceTxt(x){
  const v=ethers.formatUnits(x.S*10n**BigInt(18+x.tk.d)/(x.T*10n**BigInt(x.st.d)),18);let n=0,out="";
  for(const c of v){if(c>="0"&&c<="9"){if(n||c!=="0")n++;if(n>8&&out.includes("."))break}out+=c}
  return out.includes(".")?out.replace(/\.?0+$/,""):out;
}
// Reads the first offer from the link. It is used only if its signature proves the first maker really signed it. Null if it can't be proven.
async function firstOffer(p){
  try{
    const q=p.q,o=q.o;
    if(p.o.taker===ZERO||!sameA(o.maker,p.o.taker)||!sameA(o.makerToken,p.o.takerToken)||!sameA(o.takerToken,p.o.makerToken))return null;
    if(!sameA(ethers.verifyTypedData({name:"AtomicSwap",version:"1",chainId:p.i,verifyingContract:p.c},TYPES,o,q.s),o.maker))return null;
    const st=await swapC(p.c).orderState(o.maker,o.nonce);
    return{o,state:st[0]>0n?"filled":st[1]||st[2]||Number(o.expiry)*1000<Date.now()?"closed":"open"};
  }catch{return null}
}
function compareHtml(p,f,m,t,mS,valid){
  const mine=!!me&&sameA(me,p.o.taker);let s="",w="";
  if(f){
    const n=pairOf(p.o,mS,m,t),b=pairOf(f.o,!mS,t,m),a0=fmt(b.T,b.tk.d),a1=fmt(n.T,n.tk.d),p0=priceTxt(b),p1=priceTxt(n);
    const row=(k,x,y,u)=>`<div class="kv"><span>${k}</span><span>${x===y?esc(y)+" "+esc(u)+" (no change)":"<s>"+esc(x)+"</s> <b>"+esc(y)+"</b> "+esc(u)}</span></div>`;
    s=row("Amount",a0,a1,n.tk.s)+row("Price of 1 "+esc(n.tk.s),p0,p1,n.st.s);
    if(valid)w=f.state==="open"?(mine?"Your first offer is still open. When you accept this one, you'll be asked to cancel it first, so both can't be filled.":"The first offer is still open. The other side will be asked to cancel it before accepting this one."):f.state==="filled"?(mine?"Your first offer was":"The first offer was")+" already filled. Accepting this one would be a second trade.":"";
  }else if(valid)w="This is a counter-offer, but the first offer could not be read. "+(mine?"Check My orders: if your first offer is still open, cancel it before you accept.":"");
  return`<div class="box" style="margin:0 0 12px"><b>Counter-offer from ${esc(short(p.o.maker))}</b>${s}${w?`<div class="wn" style="font-size:13.5px;margin-top:8px">${esc(w)}</div>`:""}</div>`;
}
// Before accepting a counter-offer (or answering it with another one), the first offer must not stay open: both could be filled.
async function closeFirst(p){
  if(!p.q||!sameA(me,p.o.taker))return;
  const f=await firstOffer(p),stop=()=>{throw new Error("Stopped. Nothing was changed.")};
  if(f&&f.state==="closed")return;
  if(f&&f.state==="open"){
    if(!await ask("Cancel your first offer?",["Your first offer is still open. If you leave it open, both deals could be filled and you would trade twice.","Cancelling costs a small network fee."],[],[["go","Cancel it and continue"],[null,"Stop","g"]]))stop();
    await cancelMany([{o:f.o}],p.c);
    const a=await firstOffer(p);
    if(!a||a.state!=="closed")throw new Error(a&&a.state==="filled"?"Your first offer was filled before it could be cancelled. Check My orders before you accept another deal.":"Could not confirm that your first offer was cancelled. Check My orders, then try again.");
    return;
  }
  if(!await ask(f?"This would be a second trade":"Check your first offer",[f?"Your first offer was already filled. If you continue, you trade again.":"This page could not read your first offer. If it is still open in My orders, cancel it first, or both deals could be filled."],[],[["go","Continue"],[null,"Stop","g"]]))stop();
}
function openCounter(p,m,t,mS,bps){
  const b=pairOf(p.o,mS,m,t),p0=priceTxt(b),give=!mS,box=$("ctr"); // give: the person answering gives the stablecoin
  // The person answering takes the other side: if the maker gives the stablecoin, they give the token.
  const tkAddr=mS?p.o.takerToken:p.o.makerToken,stAddr=mS?p.o.makerToken:p.o.takerToken,T=esc(b.tk.s),S=esc(b.st.s);
  box.innerHTML=`<div class="box"><b>Your counter-offer</b><div class="h">Change the amount, the price, or both. The price stays the same unless you change it.</div>
    <label for="ctA">${give?"You get":"You give"} (${T})</label><input id="ctA" inputmode="decimal" autocomplete="off">
    <label for="ctP">Price of 1 ${T} (${S})</label><input id="ctP" inputmode="decimal" autocomplete="off">
    <div id="ctR" style="margin-top:12px"></div><div class="er" id="ctE" role="alert" style="font-size:13.5px;min-height:18px;margin-top:6px"></div>
    <button class="cta" id="ctGo" type="button">Review counter-offer</button><button class="g" id="ctNo" type="button">Back to the deal</button></div>`;
  const A=$("ctA"),P=$("ctP"),hide=["gp","fillbox","fb","fx","cx"],was=hide.map(i=>$(i).style.display);
  A.value=fmt(b.T,b.tk.d);P.value=p0;
  const read=()=>{
    const a=A.value.trim(),c=P.value.trim(),num=/^\d*\.?\d*$/;
    if(!num.test(a)||!num.test(c))return{e:"Use digits only and a dot for decimals, for example 1000.5 (no commas or spaces)."};
    if(!(parseFloat(a)>0))return{e:"Enter the amount of "+b.tk.s+"."};
    if(!(parseFloat(c)>0))return{e:"Enter the price."};
    if((a.split(".")[1]||"").length>b.tk.d)return{e:b.tk.s+" allows at most "+b.tk.d+" decimal places."};
    if((c.split(".")[1]||"").length>18)return{e:"The price has too many decimal places."};
    const u=ethers.parseUnits(a,b.tk.d);
    // Same price: use the exact ratio of the first deal, not the shortened price on screen.
    const same=c===p0,st=same?(b.S*u*2n+b.T)/(b.T*2n):(u*ethers.parseUnits(c,18)*10n**BigInt(b.st.d)*2n/10n**BigInt(18+b.tk.d)+1n)/2n;
    if(st<=0n)return{e:"This amount is too small."};
    return{u,st,e:u===b.T&&st===b.S?"This is the same as the deal. Change something, or go back and fill it.":""};
  };
  const draw=()=>{
    $("ctE").textContent="";const x=read();if(!x.st){$("ctR").innerHTML="";return}
    const h=ceilF(x.st,bps),k=(a,c)=>`<div class="kv"><span>${a}</span><span>${c}</span></div>`,f=v=>esc(fmt(v,b.st.d))+" "+S;
    $("ctR").innerHTML=k("Total at this price",f(x.st))+k(give?"You pay with "+Number(bps)/100+"% fee":"You receive after "+Number(bps)/100+"% fee","<b>"+f(give?x.st+h:x.st-h)+"</b>")+k("Only this wallet can fill","<code>"+esc(short(p.o.maker))+"</code>");
  };
  A.oninput=P.oninput=draw;draw();
  hide.forEach(i=>$(i).style.display="none");openNow=null;box.style.display="block";box.scrollIntoView({block:"nearest",behavior:"smooth"});
  $("ctNo").onclick=()=>{box.style.display="none";hide.forEach((i,n)=>$(i).style.display=was[n]);if(loaded===p)openFill(p)};
  let busy=false;
  $("ctGo").onclick=async()=>{
    const x=read();if(x.e){$("ctE").textContent=x.e;return}
    if(busy)return;busy=true;const still=()=>{if(shown!==p)throw new Error("The order on screen changed. Check it again, then press the button once more.")};
    try{
      pick=p.i;const n=await connect();
      if(n!==p.i)throw new Error("Switch your wallet to "+CHAINS[p.i].n+" to continue.");
      if(sameA(me,p.o.maker))throw new Error("This is your own deal. Cancel it and create a new one instead.");
      if(p.o.taker!==ZERO&&!sameA(me,p.o.taker))throw new Error("This is a private order for "+short(p.o.taker)+". Connect that wallet to answer it.");
      still();await closeFirst(p);still();
      const o={};for(const f of TYPES.Order)o[f.name]=String(p.o[f.name]);
      const ref=refIn(o.nonce);
      document.querySelector('.tabs button[data-tab="create"]').click();$("fc").onclick();
      setMode(give?"buy":"sell");$("tkTok").value=ethers.getAddress(tkAddr);$("stTok").value=ethers.getAddress(stAddr);
      $("tkAmt").value=fmt(x.u,b.tk.d);$("stAmt").value=fmt(x.st,b.st.d);
      setLock(true);$("tk").value=ethers.getAddress(o.maker);$("rf").value=ref&&!sameA(ref,me)?ref:"";refHint(); // the broker of the first deal stays on the new one
      describe("tkTok","tkInfo","token",true);describe("stTok","stInfo","stable",true);setChip("token");setChip("stable");
      counter={c:p.c,i:p.i,o,s:p.s};goStep(1);say("");await $("rv").onclick();
    }catch(e){say(friendly(e),"er")}finally{busy=false}
  };
}
async function rejectOrder(){
  try{
    const p=shown,same=()=>{if(!p||shown!==p)throw new Error("The order on screen changed. Check it again, then press the button once more.")};same();
    const n=await connect();same();if(n!==p.i)throw new Error("Switch your wallet to chain "+p.i);
    if(!trusted(p))throw new Error("This link points to a swap contract this site does not recognise. Stop.");
    if(p.o.taker.toLowerCase()!==me.toLowerCase())throw new Error("Only the wallet this order was made for can reject it ("+short(p.o.taker)+").");
    if(!confirm("Reject this order? It closes for good, even though the maker hasn't cancelled and it hasn't expired. It costs a small network fee."))return;
    say("Confirm the rejection in your wallet…");
    const tx=await swapC(p.c,signer).reject(p.o,p.s);say("Rejecting… "+tx.hash);await tx.wait();
    say("Order rejected. It can never be filled, and the maker will see it as Rejected.","ok");if(loaded===p)openFill(p);
  }catch(e){say(friendly(e),"er")}
}
function fromHash(){
  if(location.hash.length<2)return;
  try{const p=JSON.parse(atob(location.hash.slice(1)));if(p&&p.o&&p.s&&p.c&&p.i){
    if(chainId!==p.i&&trusted(p)&&CHAINS[p.i].view){loaded=p;onChain(p.i);pick=p.i;return true} // go straight to the deal's network
    openFill(p)}}catch{}
}
window.addEventListener("hashchange",fromHash);

// ───────── my orders: status, cancel, notifications ─────────
function statusOf(o,st){
  const now=Math.floor(Date.now()/1000),tA=BigInt(o.takerAmount),f=BigInt(st.filledAmount);
  if(st.cancelled)return{k:"Cancelled",c:"er"};
  if(st.rejected)return{k:"Rejected by the taker",c:"er"};
  if(f>=tA)return{k:"Filled",c:"ok"};
  if(now>Number(o.expiry))return{k:"Expired",c:"wn"};
  return{k:"Open",c:""};
}
let mineSeq=0; // a slower, older load must never add its orders to a newer list
// ───────── orders made in this browser: watch them, so the maker sees a fill without looking for it ─────────
// w on a saved order: 1 = still open when last seen, 0 = finished (never asked about again), missing = saved before this feature.
const orderKey=o=>String(o.maker).toLowerCase()+":"+o.nonce,mineK=new Map();
let created=null,watchBusy=false,news=[];
function showCreated(p){
  created=p;$("s3i").style.display="";$("s3h").textContent="Order created";
  $("s3p").textContent="Send this link to the other side. Keep your tokens in your wallet until it is filled or cancelled.";
  $("s3w").textContent="Waiting for the other side…";$("s3w").style.color="";$("s3rc").style.display="none";
}
$("s3rc").onclick=()=>{if(created){openFill(created);$("fl").scrollIntoView({behavior:"smooth",block:"start"})}};
function createdDone(k,text){
  const ok=k==="Filled";$("out").style.display="none";$("s3i").style.display=ok?"":"none";
  $("s3h").textContent=ok?"Order filled":k==="Expired"?"Order expired":k==="Cancelled"?"Order cancelled":"Order rejected";
  $("s3p").textContent=ok?text:k==="Expired"?"Nobody filled it in time. No tokens moved.":k==="Cancelled"?"Nobody can fill it any more. No tokens moved.":"The other side rejected this order. No tokens moved.";
  $("s3w").textContent="";if(ok)$("s3rc").style.display="";
  if($("st").className==="ok")say(""); // "Send them the link…" is out of date now
}
async function watchOrders(){
  const id=chainId;
  const list=LS.get("orders",[]).filter(p=>p&&p.o&&p.i===id&&p.w!==0&&trusted(p)).slice(0,20);
  if(!list.length)return;
  const onMine=tab==="mine",state=new Map();let redraw=false;
  const got=await Promise.all(list.map(async p=>{
    try{const [st,ck]=await Promise.all([swapC(p.c).orderState(p.o.maker,p.o.nonce),onMine?swapC(p.c).check(p.o,p.s):null]);const k=statusOf(p.o,{filledAmount:st[0],cancelled:st[1],rejected:st[2]}).k;return{p,k,shownK:k==="Open"&&ck&&!ck[0]?"Open, can't be filled now":k}}catch{return null}
  }));
  if(chainId!==id)return;
  for(const g of got){
    if(!g)continue;
    const {p,k,shownK}=g,key=orderKey(p.o);
    if(onMine&&mineK.has(key)&&mineK.get(key)!==shownK)redraw=true;
    if(k==="Open"){if(p.w!==1)state.set(key,1);continue}
    state.set(key,0);
    let text="";
    if(k==="Filled")try{const [m,t]=await Promise.all([tok(p.o.makerToken),tok(p.o.takerToken)]);text=fmt(p.o.makerAmount,m.d)+" "+m.s+" for "+fmt(p.o.takerAmount,t.d)+" "+t.s+"."}catch{}
    if(chainId!==id)return;
    const here=created&&orderKey(created.o)===key;
    if(here)createdDone(k,text?"You traded "+text:"The trade went through.");
    // Only tell people about orders that were open when we last looked, and only if they are not already looking at the result.
    if(p.w===1&&!(here&&step===3&&tab==="create")){
      if(k==="Filled")news.push(["Your order was filled"+(text?": "+text:"."),"ok"]);
      else if(k.startsWith("Rejected"))news.push(["The other side rejected your order. No tokens moved.","wn"]);
    }
  }
  if(state.size)LS.set("orders",LS.get("orders",[]).map(x=>x&&x.o&&state.has(orderKey(x.o))?{...x,w:state.get(orderKey(x.o))}:x));
  if(redraw&&tab==="mine")loadMine();
}
// One timer for everything that can change while someone waits. It only reads, and it rests while the page is hidden.
async function tick(){
  if(document.hidden||watchBusy||!chainId)return;
  watchBusy=true;
  try{await Promise.race([Promise.all([watchDeal(),watchOrders()]),new Promise(r=>setTimeout(r,20000))])}catch{}finally{watchBusy=false}
  // Never talk over a step in progress ("Confirm in your wallet…"): those messages have no colour class.
  const st=$("st");if(news.length&&!busyFill&&!(st.textContent&&!st.className)){const [m,c]=news.shift();say(m,c)}
}
setInterval(tick,12000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(tick,300)});
async function loadMine(){
  const seq=++mineSeq;
  const el=$("mine"),all=LS.get("orders",[]),mine=all.filter(p=>p.i===chainId);
  if(!chainId){el.innerHTML=`<div class="h">Connect your wallet first.</div>`;return}
  if(!mine.length){el.innerHTML=`<div class="h">No orders on this network yet.${all.length?" ("+all.length+" on other networks)":""}</div>`;return}
  el.style.minHeight=el.offsetHeight+"px";el.innerHTML="";mineK.clear();
  for(const p of mine){
    if(seq!==mineSeq)return;
    const o=p.o,d=document.createElement("div");d.className="ob";el.appendChild(d);
    try{
      if(!trusted(p)){d.innerHTML=`<div class="h">Order for a contract this site doesn't recognise. Ignored.</div>`;continue}
      const sw=swapC(p.c),[m,t,st,ck]=await Promise.all([tok(o.makerToken),tok(o.takerToken),sw.orderState(o.maker,o.nonce),sw.check(o,p.s)]);
      let s=statusOf(o,{filledAmount:st[0],cancelled:st[1],rejected:st[2]});
      if(s.k==="Open"&&!ck[0])s={k:"Open, can't be filled now",c:"wn"};
      if(seq!==mineSeq)return;
      mineK.set(orderKey(o),s.k);
      const open=s.k.startsWith("Open");
      d.innerHTML=`<div class="t"><div>Give <b>${esc(fmt(o.makerAmount,m.d))} ${esc(m.s)}</b> for <b>${esc(fmt(o.takerAmount,t.d))} ${esc(t.s)}</b></div><b class="${s.c}">${esc(s.k)}</b></div>
      <div class="h" style="margin-top:6px">${o.taker!==ZERO?`<span class="tag">locked to ${esc(short(o.taker))}</span>`:""}Expires ${esc(new Date(Number(o.expiry)*1000).toLocaleString())}</div>
      <div class="row" style="margin-top:8px"><button class="g sm" data-a="link">Copy link</button>${open?`<button class="g sm" data-a="cancel">Cancel order</button>`:s.k==="Filled"?`<button class="g sm" data-a="rc">Receipt</button><button class="g sm" data-a="rm">Remove</button>`:`<button class="g sm" data-a="rm">Remove</button>`}${s.k!=="Filled"?`<button class="g sm" data-a="revoke">Revoke approval</button>`:""}</div>${s.c==="wn"&&open?`<div class="h">Check your token balance and approval, or whether the platform fee went above your limit.</div>`:""}`;
      const rv=d.querySelector('[data-a="revoke"]');if(rv)rv.onclick=()=>revokeApproval(p);
      d.querySelector('[data-a="link"]').onclick=()=>{navigator.clipboard.writeText(location.href.split("#")[0]+"#"+btoa(JSON.stringify({c:p.c,i:p.i,o:p.o,s:p.s,...(p.q?{q:p.q}:{})})));say("Link copied","ok")};
      const rc=d.querySelector('[data-a="rc"]');if(rc)rc.onclick=()=>{openFill({c:p.c,i:p.i,o:p.o,s:p.s});$("fl").scrollIntoView({behavior:"smooth",block:"start"})};
      const b=d.querySelector('[data-a="cancel"]');if(b)b.onclick=()=>cancelOrder(p);
      const r=d.querySelector('[data-a="rm"]');if(r)r.onclick=()=>{LS.set("orders",LS.get("orders",[]).filter(x=>!(x.o.nonce===o.nonce&&x.o.maker===o.maker)));loadMine()};
    }catch{d.innerHTML=`<div class="h">Could not read this order's status.</div>`}
  }
  el.style.minHeight="";
}
async function cancelOrder(p){
  try{
    await connect();if(me.toLowerCase()!==p.o.maker.toLowerCase())throw new Error("Connect the wallet that created this order ("+short(p.o.maker)+").");
    if(!confirm("Cancel this order? It costs a small network fee and the link stops working for good."))return;
    say("Confirm the cancel in your wallet…");
    const tx=await swapC(p.c,signer).cancel([p.o.nonce]);say("Cancelling… "+tx.hash);await tx.wait();
    say("Order cancelled. Nobody can fill it any more.","ok");loadMine();
    // another open order still needs the approval, so only offer to revoke when this was the last one
    if(!(await openOrdersFor(p.o.makerToken,p.c,p.o.nonce)).length&&confirm("Also revoke your token approval for the swap contract? You have no other open orders with this token in this browser."))await revokeApproval(p,true);
  }catch(e){say(friendly(e),"er")}
}
async function revokeApproval(p,skipConnect){
  try{
    if(!skipConnect)await connect();
    if(me.toLowerCase()!==p.o.maker.toLowerCase())throw new Error("Connect the wallet that created this order ("+short(p.o.maker)+").");
    if(Number((await signer.provider.getNetwork()).chainId)!==p.i)throw new Error("Switch your wallet to chain "+p.i);
    const all=await openOrdersFor(p.o.makerToken,p.c,skipConnect?p.o.nonce:undefined); // after a cancel, that order is already closed
    const mine=all.filter(x=>String(x.o.nonce)===String(p.o.nonce)),others=all.filter(x=>!mine.includes(x));
    if(all.length){
      const sy=(await tok(p.o.makerToken)).s,n=others.length,cards=[];
      if(mine.length)cards.push(await orderCard(p.o,"This order"));
      for(const x of others)cards.push(await orderCard(x.o,"Other open order"));
      const text=["Revoking alone does not cancel an order: it could be filled again, at the same price, the next time you approve "+sy+"."];
      if(n)text.push("Your approval covers every order that gives "+sy+", so revoking it stops "+(n===1?"the other order":"the other orders")+" too.");
      const btn=n&&mine.length?[["one","Cancel only this order"],["all","Cancel all "+all.length+" and revoke","g"]]:[["all",mine.length?"Cancel this order and revoke":"Cancel "+(n===1?"it":"all "+n)+" and revoke"]];
      const v=await ask(n&&mine.length?"Cancel one order or all?":"Cancel and revoke?",text,cards,[...btn,[null,"Go back","g"]]);
      if(!v){say("Nothing was changed.");return}
      await cancelMany(v==="one"?mine:all,p.c);
      if(v==="one"){say("This order is cancelled. The approval stays, because your other open order"+(n===1?" needs":"s need")+" it.","ok");loadMine();return}
    }
    say("Confirm in your wallet…");
    await (await new ethers.Contract(p.o.makerToken,ERC20,signer).approve(p.c,0n)).wait();
    say(all.length?"Cancelled, and approval revoked.":"Approval revoked.","ok");loadMine();
  }catch(e){say(friendly(e),"er")}
}
// ───────── steps, wallet pill, token picker ─────────
const CHECK_SVG='<span class="vf"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg></span>';
const WARN_SVG='<span class="vw"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17.5v.01"/></svg></span>';
const CHEV_SVG='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

function goStep(n){
  step=n;
  [1,2,3].forEach(i=>{
    $("s"+i).style.display=i===n?"":"none";
    const li=document.querySelector('#steps li[data-s="'+i+'"]');li.classList.toggle("on",i===n);li.classList.toggle("done",i<n);
  });
  if(n===2)renderRecap();
  try{window.scrollTo({top:0,behavior:"smooth"})}catch{}
}
function renderRecap(){
  const L=lastNotice;if(!L||L.err){$("recap").innerHTML="";return}
  const give=L.sell?{t:L.tt,a:L.tA}:{t:L.st,a:L.sA},get=L.sell?{t:L.st,a:L.sA}:{t:L.tt,a:L.tA};
  const row=(k,v)=>`<div class="kv"><span>${k}</span><span>${v}</span></div>`;
  const secs=Math.round(parseFloat($("ex").value)*Number($("exu").value));
  $("recap").innerHTML=row("You give","<b>"+esc(fmt(give.a,give.t.d))+" "+esc(give.t.s)+"</b>")+row("You get","<b>"+esc(fmt(get.a,get.t.d))+" "+esc(get.t.s)+"</b> (before fees)")
    +row("Rate",esc($("pr").textContent))+row("Network",'<span class="nlph" data-i="'+esc(chainId)+'"></span>')
    +row("Who can fill",locked?"Only <code>"+esc($("tk").value.trim())+"</code>":"Anyone with the link")+(refOf()?row("Referred by","<code>"+esc(refOf())+"</code>"):"")+row("Expires",esc(new Date(Date.now()+secs*1000).toLocaleString()));
  document.querySelectorAll("#recap .nlph").forEach(ph=>{const w=document.createElement("span");w.className="nl";w.append(chainLogoEl(ph.dataset.i),document.createTextNode(CHAINS[chainId]?CHAINS[chainId].n:"Unknown"));ph.replaceWith(w)});
}
$("rv").onclick=async()=>{
  try{
    await connect();refHint();
    if($("rf").value.trim()&&!refOf())throw new Error("The referral wallet is not a valid address. Fix it or leave it empty.");
    clearTimeout(nt_t);await notice();
    const L=lastNotice;
    if(!L||L.err)throw new Error((L&&L.err)||($("nt").style.display==="block"&&$("nt").textContent.startsWith("Could not")?$("nt").textContent:"Choose both tokens and enter both amounts first."));
    if(locked){const t=$("tk").value.trim();if(!ethers.isAddress(t))throw new Error("Enter the wallet address that is allowed to fill this order.");if(t.toLowerCase()===me.toLowerCase())throw new Error("You can't lock an order to your own wallet.")}
    const secs=Math.round(parseFloat($("ex").value)*Number($("exu").value));if(!(secs>=300&&secs<=604800))throw new Error("Expiry must be between 5 minutes and 1 week (7 days).");
    say("");goStep(2); // an old error must not stay on screen once the order is fine
  }catch(e){say(friendly(e),"er")}
};
$("bk1").onclick=()=>goStep(1);
$("again").onclick=()=>{$("tkAmt").value="";$("stAmt").value="";$("out").style.display="none";created=null;lastNotice=null;$("nt").style.display="none";$("pr").textContent="";goStep(1);notice()};
$("toMine").onclick=()=>document.querySelector('.tabs button[data-tab="mine"]').click();
// The fee notice is mandatory: the tick-box stays locked until the full notice has been opened ("read more").
$("nt").addEventListener("click",e=>{
  const a=e.target.closest("#ntRm");if(!a)return;e.preventDefault();
  const m=$("ntMore");m.hidden=!m.hidden;a.textContent=m.hidden?"…read more":"show less";
  if(!m.hidden){ntOpened=true;$("ack").disabled=false;$("ackHint").style.display="none"}
});

// wallet pill: once connected, the Connect button is replaced by the connected address
function walletUI(){
  const on=!!me;$("conn").style.display=on?"none":"";$("wal").style.display=on?"":"none";
  if(on){$("walTxt").textContent=short(me);$("wal").title=me}
  $("mkW").textContent=on?short(me)+" (you)":"Not connected";
}
// Clears the wallet from the page and redraws whatever depended on it.
function forgetWallet(){
  signer=null;me=null;walletUI();
  if(step===2)goStep(1);
  notice();wrapBal();if(loaded)openFill(loaded);if(tab==="mine")loadMine();
}
$("wal").onclick=async()=>{
  if(!me)return;
  const v=await ask("Your wallet",[me,"Disconnecting removes this wallet from the page. It doesn't cancel open orders or remove token approvals."],[],[["off","Disconnect"],["copy","Copy address","g"],[null,"Close","g"]]);
  if(v==="copy"){const a=me;try{await navigator.clipboard.writeText(a);sayOk("Address copied")}catch{say("Your wallet address: "+a)}return}
  if(v!=="off"||!me)return;
  if(busyFill){say("A swap is still in progress. Finish or reject it in your wallet first.","wn");return}
  LS.set("off",1);forgetWallet();sayOk("Wallet disconnected");
  // Also ask the wallet to drop its permission for this site. Some wallets don't support this; the page stays disconnected either way.
  try{await window.ethereum.request({method:"wallet_revokePermissions",params:[{eth_accounts:{}}]})}catch{}
};
async function silentConnect(){
  if(LS.get("off",0))return; // the visitor pressed Disconnect: stay disconnected until they press Connect wallet
  if(!window.ethereum)return;
  try{const a=await window.ethereum.request({method:"eth_accounts"});
    if(a&&a.length){signer=new ethers.JsonRpcSigner(new ethers.BrowserProvider(window.ethereum),ethers.getAddress(a[0]));me=signer.address;walletUI();wrapBal()}}catch{}
}

// token chips + picker
async function setChip(role){
  const chip=$(role==="token"?"tkChip":"stChip"),a=$(role==="token"?"tkTok":"stTok").value.trim(),empty=role==="token"?"Select token":"Select stablecoin";
  chip.innerHTML="";chip.classList.toggle("empty",!ethers.isAddress(a));
  if(!ethers.isAddress(a)){chip.append(document.createTextNode(empty));chip.insertAdjacentHTML("beforeend",CHEV_SVG);return}
  try{
    const t=await tok(a),r=risk(a,t.s);
    if($(role==="token"?"tkTok":"stTok").value.trim()!==a)return;
    chip.innerHTML="";chip.append(logoEl(logoFor(a),t.s,a));const b=document.createElement("b");b.textContent=t.s;chip.append(b);
    if(r.lv==="ok")chip.insertAdjacentHTML("beforeend",CHECK_SVG);else if(r.lv==="danger"||r.lv==="warn")chip.insertAdjacentHTML("beforeend",WARN_SVG);
  }catch{chip.append(document.createTextNode(empty))}
  chip.insertAdjacentHTML("beforeend",CHEV_SVG);
}
function pickToken(role,a){
  const inp=role==="token"?"tkTok":"stTok",out=role==="token"?"tkInfo":"stInfo";
  $(inp).value=ethers.getAddress(a);closeTM();
  describe(inp,out,role==="token"?"token":"stable",true);setChip(role);
  clearTimeout(nt_t);nt_t=setTimeout(notice,100);
}
function openTM(role){
  tmRole=role;$("tmT").textContent=role==="token"?"Select token":"Select stablecoin";
  $("tsq").value="";$("tsq").style.display=role==="token"?"":"none";
  $("timp").style.display="none";$("timp").innerHTML="";$("tres").style.display="";
  $("cgBy").hidden=role!=="token"||!CG_ID[chainId];$("tm").hidden=false;document.body.classList.add("nosc");renderTM();
  if(role==="token")setTimeout(()=>$("tsq").focus(),60);
}
function closeTM(){$("tm").hidden=true;document.body.classList.remove("nosc")}
const secEl=t=>{const d=document.createElement("div");d.className="sec";d.textContent=t;return d};
const msgEl=(t,c)=>{const d=document.createElement("div");d.className="msg"+(c?" "+c:"");d.textContent=t;return d};
function trow(o){
  const r=document.createElement("div");r.className="trow";r.tabIndex=0;r.setAttribute("role","button");
  const m=document.createElement("div");m.className="m";
  const b=document.createElement("b");b.append(document.createTextNode(o.s));
  if(o.tag){const g=document.createElement("span");g.className="tg";g.textContent=o.tag;b.append(g)}
  const sm=document.createElement("small");sm.textContent=(o.n?o.n+" · ":"")+short(o.a);
  m.append(b,sm);r.append(logoEl(o.l||"",o.s,o.a),m);
  if(o.bal&&me){
    const bl=document.createElement("span");bl.className="bal";r.append(bl);
    tok(o.a).then(async t=>{const v=await new ethers.Contract(o.a,ERC20,reader()).balanceOf(me);bl.textContent=(+fmt(v,t.d)).toLocaleString(undefined,{maximumFractionDigits:4})}).catch(()=>{});
  }
  if(o.act){const bt=document.createElement("button");bt.type="button";bt.className="act";bt.textContent=o.act;bt.onclick=e=>{e.stopPropagation();o.actFn()};r.append(bt)}
  r.onclick=o.pick;r.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();o.pick()}};
  return r;
}
async function renderTM(){
  const seq=++tmSeq,box=$("tres"),q=$("tsq").value.trim(),c=CHAINS[chainId];
  box.innerHTML="";
  if(!c){box.append(msgEl("Pick a supported network first (top of the page)."));return}
  if(tmRole==="stable"){
    box.append(secEl("Accepted stablecoins on "+c.n));
    for(const k of c.stable){const a=c.t[k];const w=displayAs(a);box.append(trow({a,s:w?w.s:k,n:w?w.n:"Accepted stablecoin",l:logoFor(a),tag:"✓ Verified",bal:true,pick:()=>pickToken("stable",a)}))}
    return;
  }
  if(ethers.isAddress(q)){ // pasted contract address: look it up on this network
    box.append(msgEl("Looking up the token…"));
    let t;try{t=await tok(q)}catch{if(seq!==tmSeq)return;box.innerHTML="";box.append(msgEl("No token found at that address on "+c.n+". Check the address and the network.","er"));return}
    if(seq!==tmSeq)return;
    const a=ethers.getAddress(q);
    await Promise.all([Promise.race([ensureLists().catch(()=>{}),new Promise(r=>setTimeout(r,2000))]),cmcCheck(a)]);
    const L=tmap.get(a.toLowerCase()),name=(L&&L.n)||await tokName(a);
    if(seq!==tmSeq)return;
    const r=risk(a,t.s),imp=isSaved(a);
    box.innerHTML="";box.append(secEl("Token found"));
    if(r.lv==="danger"){box.append(trow({a,s:t.s,n:name,l:logoFor(a),tag:"⛔ Possible fake",pick:()=>say(r.m,"er")}));box.append(msgEl(r.m,"er"));return}
    if(r.lv==="ok"||imp)box.append(trow({a,s:t.s,n:name,l:logoFor(a),tag:r.lv==="ok"?"✓ Verified":"★ Imported",bal:true,pick:()=>pickToken("token",a),act:imp&&r.lv!=="ok"?"Remove":null,actFn:()=>removeImport(a)}));
    else box.append(trow({a,s:t.s,n:name,l:logoFor(a),tag:listTag({a,cg:!!(L&&L.cg)}),pick:()=>openImport(a,"timp"),act:"Import",actFn:()=>openImport(a,"timp")}));
    return;
  }
  const ql=q.toLowerCase(),seen=new Set(),match=e=>!ql||e.s.toLowerCase().includes(ql)||(e.n||"").toLowerCase().includes(ql);
  const ver=Object.entries(c.t).filter(([k])=>!c.stable.includes(k)).map(([k,a])=>({a,s:k,n:"Verified on "+c.n,l:logoFor(a)})).filter(match);
  ver.forEach(e=>seen.add(e.a.toLowerCase()));
  const imp=getSaved().map(t=>({a:t.a,s:t.s,n:t.n||"",l:logoFor(t.a)})).filter(e=>match(e)&&!seen.has(e.a.toLowerCase()));
  imp.forEach(e=>seen.add(e.a.toLowerCase()));
  if(ver.length){box.append(secEl("Verified on "+c.n));ver.forEach(e=>box.append(trow({...e,tag:"✓ Verified",bal:true,pick:()=>pickToken("token",e.a)})))}
  if(imp.length){box.append(secEl("Imported by you"));imp.forEach(e=>box.append(trow({...e,tag:"★ Imported",bal:true,pick:()=>pickToken("token",e.a),act:"Remove",actFn:()=>removeImport(e.a)})))}
  if(!listsReady){box.append(msgEl("Loading token lists…"));ensureLists().then(()=>{if(seq===tmSeq)renderTM()});return}
  const search=ql.length>=2,rank=e=>(e.s.toLowerCase()===ql?0:e.s.toLowerCase().startsWith(ql)?2:4)+(e.cg?0:1); // exact symbol first, CoinGecko before the rest
  const found=tlist.filter(e=>!seen.has(e.a)&&(search?match(e):!!e.l));if(search)found.sort((x,y)=>rank(x)-rank(y));
  const more=found.slice(0,search?25:8).map(e=>({...e,a:ethers.getAddress(e.a)}));
  if(more.length){box.append(secEl(search?"Results from public token lists":"Popular on "+c.n));more.forEach(e=>box.append(trow({a:e.a,s:e.s,n:e.n,l:e.l,tag:listTag(e),pick:()=>openImport(e.a,"timp"),act:"Import",actFn:()=>openImport(e.a,"timp")})))}
  if(!ver.length&&!imp.length&&!more.length)box.append(msgEl("No token found with that name. Paste its contract address in the box above and it will be looked up on "+c.n+"."));
}
let tmT=null;
$("tsq").addEventListener("input",()=>{clearTimeout(tmT);tmT=setTimeout(renderTM,180)});
$("tkChip").onclick=()=>openTM("token");$("stChip").onclick=()=>openTM("stable");
$("tmX").onclick=closeTM;$("tm").addEventListener("click",e=>{if(e.target===$("tm"))closeTM()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("tm").hidden)closeTM()});

// ───────── init ─────────
setMode("sell");setLock(false);
const SILENT="Your wallet isn't answering. Open your wallet extension, unlock it, then reload this page.";
(async()=>{
  fillChainSel(); // Ethereum is shown until the wallet says otherwise, so a wallet that never answers can't hold the page up
  if(window.ethereum){
    const eth=window.ethereum,usable=()=>walletChain&&(me||(CHAINS[walletChain]&&CHAINS[walletChain].swap));
    if(eth.on){
      eth.on("chainChanged",h=>follow(parseInt(h,16)));
      eth.on("accountsChanged",async a=>{if(!a||!a.length){if(me)forgetWallet();return}await silentConnect();if(tab==="mine")loadMine()});
    }
    let ready=false;
    const ask=askChain().then(n=>{walletChain=n||null;rp=null},()=>{}).then(()=>{ready=true;if($("st").textContent===SILENT)say("")});
    const both=Promise.all([ask,silentConnect()]).then(()=>true);
    setTimeout(()=>{if(!ready)say(SILENT,"wn")},4000);
    if(await Promise.race([both,new Promise(r=>setTimeout(()=>r(false),300))])){if(usable())chainId=walletChain}
    else both.then(()=>{if(usable()&&!pick&&!loaded&&!$("tkTok").value)follow(walletChain)});
  }
  if(!fromHash())onChain(chainId);
})();

// ───────── share, wrap/unwrap, logos on the fill screen, theme ─────────
function setShare(link){
  $("wa").href="https://wa.me/?text="+encodeURIComponent("Swap order for you: "+link);
  $("tg").href="https://t.me/share/url?url="+encodeURIComponent(link)+"&text="+encodeURIComponent("Swap order for you");
  $("sh").style.display=navigator.share?"":"none";
}
$("sh").onclick=async()=>{try{await navigator.share({title:"OneMinutesDex order",text:"Swap order for you:",url:$("lnk").value})}catch{}};
$("st").onclick=()=>{$("st").textContent="";$("st").className=""};
$("st").title="Tap to dismiss";

function lgPh(a,sym){return `<span class="lgph" data-a="${esc(a)}" data-s="${esc(sym)}"></span>`}
function fillLogos(){document.querySelectorAll("#det .lgph").forEach(p=>p.replaceWith(logoEl(logoUrl(logoFor(p.dataset.a)),p.dataset.s,p.dataset.a)))}

const WABI=["function deposit() payable","function withdraw(uint256 wad)","function balanceOf(address) view returns(uint256)","function symbol() view returns(string)"];
async function wrapBal(){
  const c=CHAINS[chainId];if(!(c&&c.wrap&&c.swap)||!me){$("wrB").textContent="";return}
  try{const r=reader(),w=new ethers.Contract(c.wrap.a,WABI,r);const [nb,wb]=await Promise.all([r.getBalance(me),w.balanceOf(me)]);
    $("wrB").textContent="Your balance: "+fmt(nb,18)+" "+c.wrap.n+" and "+fmt(wb,18)+" "+c.wrap.s}catch{$("wrB").textContent=""}
}
async function wrapAct(wrap){
  try{
    const c=CHAINS[chainId];if(!(c&&c.wrap&&c.swap))throw new Error("Wrapping isn't set up on this network.");
    const n=await connect();if(n!==chainId)throw new Error("Switch your wallet to "+c.n+".");
    const v=ethers.parseUnits(($("wrAmt").value.trim()||"0"),18);if(v<=0n)throw new Error("Enter an amount.");
    const w=new ethers.Contract(c.wrap.a,WABI,signer);
    const sy=await w.symbol().catch(()=>"");if(!(c.wrap.ok||[c.wrap.s]).includes(sy))throw new Error("Stopped: the wrapped-token address for this network failed its safety check.");
    say("Confirm in your wallet…");
    await (wrap?w.deposit({value:v}):w.withdraw(v)).wait();
    say((wrap?"Wrapped ":"Unwrapped ")+fmt(v,18)+" "+(wrap?c.wrap.n+" into "+c.wrap.s:c.wrap.s+" back to "+c.wrap.n),"ok");wrapBal();
  }catch(e){say(e.shortMessage||e.message,"er")}
}
$("wrDo").onclick=()=>wrapAct(true);$("wrUn").onclick=()=>wrapAct(false);

function exHint(){
  const s=Math.round(parseFloat($("ex").value)*Number($("exu").value)),el=$("exh"),bad=!(s>=300&&s<=604800);
  el.style.color=bad?"var(--wn)":"";
  el.textContent=bad?"Choose between 5 minutes and 1 week (7 days).":"Expires "+new Date(Date.now()+s*1000).toLocaleString();
}
$("ex").oninput=exHint;$("exu").onchange=exHint;exHint();

$("th").onclick=()=>{const r=document.documentElement;
  const cur=r.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
  const nx=cur==="dark"?"light":"dark";r.setAttribute("data-theme",nx);try{localStorage.setItem("theme",nx)}catch{}};

refHint();
