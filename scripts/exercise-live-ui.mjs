import {chromium} from 'playwright';
import {HDNodeWallet,Wallet,JsonRpcProvider,Contract,Interface,Transaction,keccak256} from 'ethers';
import {readFile,writeFile,mkdir,chmod} from 'node:fs/promises';
import assert from 'node:assert/strict';
const d=JSON.parse(await readFile('artifacts/live-deployment.json','utf8'));
try{await readFile('artifacts/live-ui-exercise.json');throw Error('Live exercise report exists; refuse duplicate live spending. Archive explicitly before a separately authorized rerun.');}catch(e){if(e.code!=='ENOENT')throw e;}
const p=new JsonRpcProvider(d.rpc);assert.equal((await p.getNetwork()).chainId,44005n);
let buyer;try{buyer=HDNodeWallet.fromPhrase((await readFile('/home/agentuser/qday-burner.mnemonic','utf8')).trim()).connect(p);}catch{throw Error('Dedicated signer unavailable; details suppressed');}
assert.equal(buyer.address,d.deployer);
const relayPath='/home/agentuser/.hermes/cache/scratch/aevumpay-testnet-relay.key';
let relay;try{relay=new Wallet((await readFile(relayPath,'utf8')).trim(),p);}catch(e){if(e.code!=='ENOENT')throw Error('Relay signer invalid');relay=Wallet.createRandom().connect(p);await writeFile(relayPath,relay.privateKey,{mode:0o600,flag:'wx'});}
await chmod(relayPath,0o600);
const report={scope:'AEVUM LIVE TESTNET — actual UI execution on chain 44005',chainId:44005,contract:d.contract,registry:d.registry,buyer:buyer.address,agentOwnerAndRelayer:relay.address,transactions:[],checks:[]};
async function save(){await writeFile('artifacts/live-ui-exercise.json',JSON.stringify(report,null,2)+'\n');}
async function receipt(tx,action){const r=await tx.wait();assert.equal(r.status,1);const reread=await p.getTransactionReceipt(r.hash);assert.equal(reread.status,1);report.transactions.push({action,hash:r.hash,from:tx.from,to:tx.to,status:r.status,blockNumber:r.blockNumber});await save();return r;}
if(await p.getBalance(relay.address)<1000000000000000n){await receipt(await buyer.sendTransaction({to:relay.address,value:5000000000000000n,type:0}),'fund dedicated testnet relay 0.005 tQDAY');}
const rArt=JSON.parse(await readFile('contracts/out/Deploy.s.sol/MiniIdentityRegistry.json','utf8'));
const aArt=JSON.parse(await readFile('contracts/out/AgentPay.sol/AgentPay.json','utf8'));
const tokenABI=['function approve(address,uint256) returns(bool)','function cancelAuthorization(address,bytes32,uint8,bytes32,bytes32)','function balanceOf(address) view returns(uint256)','function authorizationState(address,bytes32) view returns(bool)'];
const interfaces=new Map([[d.token.toLowerCase(),new Interface(tokenABI)],[d.contract.toLowerCase(),new Interface(aArt.abi)],[d.registry.toLowerCase(),new Interface(rArt.abi)]]);
const allowed=new Set(['register','setOffer','approve','pay','payWithAuthorization','cancelAuthorization']);
let selected=relay;let txCount=0;
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1280,height:1000},recordVideo:{dir:'artifacts/live-video',size:{width:1280,height:1000}}});
await context.exposeBinding('dedicatedTestnetWallet',async(_,{method,params=[]})=>{
 if(method==='selectBuyer'){selected=buyer;return true;}if(method==='selectRelay'){selected=relay;return true;}
 if(method==='eth_chainId')return '0xabe5';
 if(method==='eth_accounts'||method==='eth_requestAccounts')return [selected.address];
 if(method==='eth_signTypedData_v4'){
  assert.equal(params[0].toLowerCase(),buyer.address.toLowerCase());const e=JSON.parse(params[1]);assert.equal(Number(e.domain.chainId),44005);assert.equal(e.domain.verifyingContract.toLowerCase(),d.token.toLowerCase());assert.equal(selected.address,buyer.address);
  if(e.primaryType==='ReceiveWithAuthorization'){assert.equal(e.message.to.toLowerCase(),d.contract.toLowerCase());assert.equal(BigInt(e.message.value),100000n);assert.ok(Number(e.message.validBefore)-Number(e.message.validAfter)<=3601);}else{assert.equal(e.primaryType,'CancelAuthorization');assert.equal(e.message.authorizer.toLowerCase(),buyer.address.toLowerCase());}
  delete e.types.EIP712Domain;return buyer.signTypedData(e.domain,e.types,e.message);
 }
 if(method==='eth_sendTransaction'){
  const t=params[0];assert.equal(t.from.toLowerCase(),selected.address.toLowerCase());assert.equal(BigInt(t.value||0),0n);const i=interfaces.get(t.to.toLowerCase());assert.ok(i,'Only demo contracts and token allowed');const parsed=i.parseTransaction({data:t.data});assert.ok(allowed.has(parsed.name));
  if(parsed.name==='approve'){assert.equal(parsed.args[0].toLowerCase(),d.contract.toLowerCase());assert.equal(parsed.args[1],100000n);}if(parsed.name==='setOffer')assert.equal(parsed.args[1],100000n);
  assert.ok(++txCount<=12,'Bounded live demo');const tx=await selected.sendTransaction({to:t.to,data:t.data,value:0,type:0});await receipt(tx,'UI '+parsed.name);return tx.hash;
 }
 if(['eth_getBalance','eth_getTransactionCount','eth_getCode','eth_call','eth_estimateGas','eth_gasPrice','eth_blockNumber','eth_getBlockByNumber','eth_getTransactionByHash','eth_getTransactionReceipt','eth_feeHistory','eth_maxPriorityFeePerGas'].includes(method))return p.send(method,params);
 throw Error('Unsupported dedicated testnet method '+method);
});
await context.addInitScript(()=>{window.ethereum={request:args=>window.dedicatedTestnetWallet(args)};});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:8815/?contract='+d.contract);
 await page.waitForFunction(()=>document.querySelector('#network').textContent.includes('44005'));
 await page.locator('#price').fill('100000');await page.locator('#cap').fill('0.1');
 await page.locator('#uri').fill('https://github.com/xadro23/aevum-agentpay#live-testnet-agent');
 await page.locator('#connect').click();
 async function clickWait(id,text){await page.locator('#'+id).click();await page.waitForFunction(t=>document.querySelector('#tx').textContent.includes(t),text,{timeout:90000});}
 await clickWait('register','Agent registered');report.agentId=await page.locator('#agent').inputValue();
 await clickWait('offer','Offer confirmed');
 await page.evaluate(()=>window.dedicatedTestnetWallet({method:'selectBuyer'}));await page.locator('#connect').click();await page.waitForFunction(a=>document.querySelector('#wallet').textContent.includes(a),buyer.address);
 await page.locator('#memo').fill('LIVE TESTNET: pay 0.1 tUSD8 for an agent research commitment; settlement is not proof of off-chain delivery.');
 await page.locator('#hash').click();await page.screenshot({path:'artifacts/live-control-room-ready.png',fullPage:true});
 await clickWait('pay','Confirmed payment');report.direct=JSON.parse(await page.locator('#receipt').textContent());assert.equal(report.direct.amount,'100000');
 await page.locator('#hash').click();await clickWait('sign','Signed exact-amount');
 await page.evaluate(()=>window.dedicatedTestnetWallet({method:'selectRelay'}));await page.locator('#connect').click();await page.waitForFunction(a=>document.querySelector('#wallet').textContent.includes(a),relay.address);
 await clickWait('relay','Confirmed payment');report.gasless=JSON.parse(await page.locator('#receipt').textContent());assert.notEqual(report.direct.txHash,report.gasless.txHash);
 await page.locator('#relay').click();await page.waitForFunction(()=>document.querySelector('#tx').className.includes('warn'),null,{timeout:30000});report.replayRejected=await page.locator('#tx').textContent();
 await page.evaluate(()=>window.dedicatedTestnetWallet({method:'selectBuyer'}));await page.locator('#connect').click();await page.waitForFunction(a=>document.querySelector('#wallet').textContent.includes(a),buyer.address);
 await page.locator('#hash').click();await clickWait('sign','Signed exact-amount');const cancelEnvelope=JSON.parse(await page.locator('#authorization').inputValue());
 await clickWait('revoke','cancelled on token');report.cancellation=await page.locator('#tx').textContent();
 await page.locator('#relay').click();await page.waitForFunction(()=>document.querySelector('#tx').className.includes('warn'),null,{timeout:30000});report.revokedRelayRejected=await page.locator('#tx').textContent();
 const token=new Contract(d.token,tokenABI,p),app=new Contract(d.contract,aArt.abi,p),registry=new Contract(d.registry,rArt.abi,p);
 assert.equal(await registry.ownerOf(report.agentId),relay.address);assert.equal(await registry.getAgentWallet(report.agentId),relay.address);
 for(const job of [report.direct,report.gasless]){const state=await app.jobs(job.jobId);assert.equal(state.amount,100000n);assert.equal(state.client,buyer.address);assert.equal(state.requestHash,job.requestHash);assert.equal((await p.getTransactionReceipt(job.txHash)).status,1);}
 assert.equal((await p.getTransaction(report.gasless.txHash)).from,relay.address);assert.equal(await token.authorizationState(buyer.address,cancelEnvelope.message.nonce),true);
 report.balances={buyerTUSD8:String(await token.balanceOf(buyer.address)),agentTUSD8:String(await token.balanceOf(relay.address))};assert.equal(report.balances.agentTUSD8,'199000');
 await page.screenshot({path:'artifacts/live-control-room-receipts.png',fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:'artifacts/live-control-room-mobile.png',fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 report.checks=['live registry owner and payout wallet readback','live offer 100000 base units','direct exact approval and settlement','EIP-3009 buyer signature, distinct relay transaction','both live jobs and receipt status readback','replay rejected without spending gas','real token cancellation confirmed','cancelled authorization rejected without spending gas','agent received 199000 base units across two payments','mobile no horizontal overflow'];report.browserErrors=errors;await save();
 console.log(JSON.stringify(report,null,2));
}finally{const video=page.video();await context.close();await video.saveAs('artifacts/aevumpay-live-demo.webm');await browser.close();}
