import {HDNodeWallet,JsonRpcProvider,Contract,ContractFactory,keccak256} from 'ethers';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const provider=new JsonRpcProvider('https://rpc-test.qday.info');
assert.equal((await provider.getNetwork()).chainId,44005n,'Aevum testnet only');
let wallet;try{wallet=HDNodeWallet.fromPhrase((await readFile('/home/agentuser/qday-burner.mnemonic','utf8')).trim()).connect(provider);}catch{throw Error('Dedicated signer unavailable; details suppressed');}
assert.equal(wallet.address,'0x183471Dc171bdF8cd582c0F620CC16CD943E8892');
const token='0x456569838f1d43009A91ebA4263147Afd7233483';
assert.notEqual(await provider.getCode(token),'0x');
const path='artifacts/live-deployment.json';
try{await readFile(path);throw Error('Existing deployment manifest: refuse duplicate deployment');}catch(e){if(e.code!=='ENOENT')throw e;}
const artifact=async p=>JSON.parse(await readFile('contracts/out/'+p,'utf8'));
const r=await artifact('Deploy.s.sol/MiniIdentityRegistry.json'),a=await artifact('AgentPay.sol/AgentPay.json');
const manifest={scope:'AEVUM LIVE TESTNET',chainId:44005,rpc:'https://rpc-test.qday.info',deployer:wallet.address,token,sourceCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),transactions:[]};
await mkdir('artifacts',{recursive:true});
async function save(){await writeFile(path,JSON.stringify(manifest,null,2)+'\n');}
async function deploy(name,artifact,args=[]){const c=await new ContractFactory(artifact.abi,artifact.bytecode.object,wallet).deploy(...args,{type:0});const receipt=await c.deploymentTransaction().wait();assert.equal(receipt.status,1);const address=await c.getAddress();const code=await provider.getCode(address);assert.notEqual(code,'0x');manifest[name]=address;manifest.transactions.push({action:'deploy '+name,hash:receipt.hash,status:receipt.status,blockNumber:receipt.blockNumber,address,codeHash:keccak256(code)});await save();console.log(name,address,receipt.hash);return c;}
const registry=await deploy('registry',r);
const app=await deploy('contract',a,[token,await registry.getAddress(),wallet.address]);
assert.equal(await app.token(),token);assert.equal(await app.registry(),await registry.getAddress());assert.equal(await app.treasury(),wallet.address);
manifest.treasury=wallet.address;manifest.registryAdmin='No admin/owner role; each registered agent has its own owner';manifest.appAdmin='No owner/admin mutation role';manifest.sourceVerification='Not yet attempted';await save();
console.log('Deployment and immutable configuration verified on chain 44005');
