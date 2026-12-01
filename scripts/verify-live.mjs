import {JsonRpcProvider,Contract,keccak256} from 'ethers';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const d=JSON.parse(await readFile('artifacts/live-deployment.json','utf8'));
const ui=JSON.parse(await readFile('artifacts/live-ui-exercise.json','utf8'));
const p=new JsonRpcProvider(d.rpc);assert.equal((await p.getNetwork()).chainId,44005n);
const result={scope:'AEVUM LIVE TESTNET',chainId:44005,sourceCommit:d.sourceCommit,bytecode:[],receipts:[],jobs:[],explorer:[]};
for(const [name,path] of [['registry','Deploy.s.sol/MiniIdentityRegistry.json'],['contract','AgentPay.sol/AgentPay.json']]){
 const a=JSON.parse(await readFile('contracts/out/'+path,'utf8'));const code=await p.getCode(d[name]);assert.notEqual(code,'0x');
 const expected=a.deployedBytecode.object.replace(/^0x/,'');let actual=code.slice(2),template=expected;
 for(const refs of Object.values(a.deployedBytecode.immutableReferences||{}))for(const {start,length} of refs){const blank='0'.repeat(length*2);actual=actual.slice(0,start*2)+blank+actual.slice((start+length)*2);template=template.slice(0,start*2)+blank+template.slice((start+length)*2);}
 assert.equal(actual.toLowerCase(),template.toLowerCase(),'Compiled runtime bytecode mismatch');result.bytecode.push({name,address:d[name],runtimeBytes:(code.length-2)/2,codeHash:keccak256(code),compiledRuntimeMatch:true});
}
for(const t of [...d.transactions,...ui.transactions]){const r=await p.getTransactionReceipt(t.hash);assert.equal(r.status,1);const tx=await p.getTransaction(t.hash);assert.equal(tx.chainId,44005n);result.receipts.push({action:t.action,hash:t.hash,status:r.status,blockNumber:r.blockNumber,from:tx.from,to:tx.to,chainId:Number(tx.chainId)});}
const app=new Contract(d.contract,['function token()view returns(address)','function registry()view returns(address)','function treasury()view returns(address)','function offers(uint256)view returns(uint256,bool)','function jobs(bytes32)view returns(uint256 agentId,address client,uint256 amount,uint64 paidAt,bytes32 requestHash)','function jobCount(uint256)view returns(uint256)'],p);
assert.equal(await app.token(),d.token);assert.equal(await app.registry(),d.registry);assert.equal(await app.treasury(),d.deployer);assert.equal(await app.jobCount(ui.agentId),2n);
const reg=new Contract(d.registry,['function ownerOf(uint256)view returns(address)','function getAgentWallet(uint256)view returns(address)'],p);assert.equal(await reg.ownerOf(ui.agentId),ui.agentOwnerAndRelayer);assert.equal(await reg.getAgentWallet(ui.agentId),ui.agentOwnerAndRelayer);
for(const job of [ui.direct,ui.gasless]){const s=await app.jobs(job.jobId);assert.equal(s.client,ui.buyer);assert.equal(s.amount,100000n);assert.equal(s.requestHash,job.requestHash);result.jobs.push({...job,stateReadbackVerified:true});}
for(const [name,file]of [['AgentPay','live-agentpay-explorer.json'],['MiniIdentityRegistry','live-registry-explorer.json']]){const e=JSON.parse(await readFile('artifacts/'+file,'utf8'));assert.equal(e.is_verified,true);assert.equal(e.name,name);result.explorer.push({name,isVerified:e.is_verified,compilerVersion:e.compiler_version,evmVersion:e.evm_version,optimizationEnabled:e.optimization_enabled});}
result.configuration={token:await app.token(),registry:await app.registry(),treasury:await app.treasury(),agentOwner:await reg.ownerOf(ui.agentId),agentWallet:await reg.getAgentWallet(ui.agentId),jobCount:String(await app.jobCount(ui.agentId)),admin:'No contract admin/owner mutation role'};
await writeFile('artifacts/live-verification.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
