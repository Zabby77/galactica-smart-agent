let currentCoin = "SOL";
let balances = { SOL:0, ETH:0, BTC:0 };
let autoTxEnabled = false;

// ------------------- WALLET -------------------
async function connectWallet(){
  if(window.solana && window.solana.isPhantom){
    const resp = await window.solana.connect();
    alert("Connected: "+resp.publicKey.toString());
    await updateBalances();
    autoUpdate();
  }else alert("Phantom wallet not found");
}

// ------------------- BALANCES -------------------
async function updateBalances(){
  const balanceEl = document.getElementById("balance");
  if(window.solana && window.solana.publicKey){
    const conn = new solanaWeb3.Connection("https://api.mainnet-beta.solana.com");
    const lamports = await conn.getBalance(window.solana.publicKey);
    balances.SOL = lamports/solanaWeb3.LAMPORTS_PER_SOL;
  }
  balances.ETH = 0.1234; // demo
  balances.BTC = 0.0056; // demo
  balanceEl.innerText = balances[currentCoin].toFixed(4)+" "+currentCoin;
}

// ------------------- COIN SWITCHER -------------------
function selectCoin(coin){
  currentCoin=coin;
  document.getElementById("solBtn").classList.remove("active");
  document.getElementById("ethBtn").classList.remove("active");
  document.getElementById("btcBtn").classList.remove("active");
  document.getElementById(coin.toLowerCase()+"Btn").classList.add("active");
  updateBalances();
}

// ------------------- TRANSACTIONS -------------------
async function sendSOL(to,amount){
  const conn=new solanaWeb3.Connection("https://api.mainnet-beta.solana.com");
  const fromPub=window.solana.publicKey;
  const toPub=new solanaWeb3.PublicKey(to);
  const tx=new solanaWeb3.Transaction().add(
    solanaWeb3.SystemProgram.transfer({ fromPubkey:fromPub, toPubkey:toPub, lamports:amount*solanaWeb3.LAMPORTS_PER_SOL })
  );
  tx.feePayer=fromPub;
  const {blockhash} = await conn.getLatestBlockhash();
  tx.recentBlockhash=blockhash;
  const signed=await window.solana.signTransaction(tx);
  const sig=await conn.sendRawTransaction(signed.serialize());
  await conn.confirmTransaction(sig);
  return sig;
}

async function runAgent(){
  const status=document.getElementById("status");
  status.innerText="AI thinking...";
  const to=document.getElementById("receiver").value;
  const amount=parseFloat(document.getElementById("amount").value);
  if(!to || !amount){ status.innerText="Enter receiver + amount"; return; }
  try{
    status.innerText=`Sending ${currentCoin} transaction...`;
    if(currentCoin==="SOL"){
      const sig=await sendSOL(to,amount);
      status.innerText="✅ SOL Sent! TX: "+sig;
    }else await new Promise(r=>setTimeout(r,1000)), status.innerText=`✅ ${currentCoin} Sent! (Demo)`;
    await updateBalances();
  }catch(e){ console.error(e); status.innerText="❌ Transaction failed"; }
}

// ------------------- AUTO UPDATE BALANCES -------------------
async function autoUpdate(){ await updateBalances(); setTimeout(autoUpdate,10000); }

// ------------------- AUTO AI AGENT -------------------
function toggleAutoTx(){
  autoTxEnabled=!autoTxEnabled;
  document.getElementById("autoTxBtn").innerText=autoTxEnabled?"Stop Auto AI Agent":"Start Auto AI Agent";
  if(autoTxEnabled) autoSendLoop();
}

async function autoSendLoop(){
  if(!autoTxEnabled) return;
  const receiver=document.getElementById("receiver").value||"DemoReceiver111111111111111111111111111111111";
  const amount=parseFloat(document.getElementById("amount").value)||0.001;
  const status=document.getElementById("status");
  try{
    status.innerText=`🤖 AI sending ${currentCoin}...`;
    if(currentCoin==="SOL"){ const sig=await sendSOL(receiver,amount); status.innerText="✅ SOL Sent! TX: "+sig; }
    else await new Promise(r=>setTimeout(r,500)), status.innerText=`✅ ${currentCoin} Sent! (Demo)`;
  }catch(e){ status.innerText="❌ Auto AI transaction failed"; }
  setTimeout(autoSendLoop,15000);
}

// ------------------- PARALLAX -------------------
document.addEventListener("mousemove",e=>{
  const x=(e.clientX/window.innerWidth-0.5)*20;
  const y=(e.clientY/window.innerHeight-0.5)*20;
  const card=document.querySelector(".wallet-card"); if(card) card.style.transform=`rotateY(${x*2}deg) rotateX(${-y*2}deg) translateZ(30px)`;
  document.querySelectorAll(".coin").forEach((coin,i)=>{ const speed=(i+1)*8; coin.style.transform=`translate(${x*speed}px,${y*speed}px)`; });
  const bg=document.querySelector(".bg"); if(bg) bg.style.transform=`translate(${x*5}px,${y*5}px)`;
});
document.addEventListener("touchmove",e=>{
  const touch=e.touches[0]; const x=(touch.clientX/window.innerWidth-0.5)*20; const y=(touch.clientY/window.innerHeight-0.5)*20;
  const card=document.querySelector(".wallet-card"); if(card) card.style.transform=`rotateY(${x*2}deg) rotateX(${-y*2}deg) translateZ(30px)`;
});