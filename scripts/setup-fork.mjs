import {JsonRpcProvider,Contract,ContractFactory,keccak256,AbiCoder,toBeHex,zeroPadValue} from 'ethers';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const rpc=new JsonRpcProvider('http://127.0.0.1:8555');if((await rpc.getNetwork()).chainId!==440050n)throw Error('Local fork only');
const signer=await rpc.getSigner(0),account=await signer.getAddress();
const artifact=async p=>JSON.parse(await readFile('contracts/out/'+p,'utf8'));
const r=await artifact('Deploy.s.sol/MiniIdentityRegistry.json'),a=await artifact('AgentPay.sol/AgentPay.json');
const registry=await new ContractFactory(r.abi,r.bytecode.object,signer).deploy({type:0});await registry.waitForDeployment();
const token='0x456569838f1d43009A91ebA4263147Afd7233483';
const app=await new ContractFactory(a.abi,a.bytecode.object,signer).deploy(token,await registry.getAddress(),await (await rpc.getSigner(2)).getAddress(),{type:0});await app.waitForDeployment();
const t=new Contract(token,['function balanceOf(address) view returns(uint256)'],rpc);let found=false;
for(let i=0;i<30;i++) {const slot=keccak256(AbiCoder.defaultAbiCoder().encode(['address','uint256'],[account,i]));const before=await rpc.send('eth_getStorageAt',[token,slot,'latest']);await rpc.send('anvil_setStorageAt',[token,slot,zeroPadValue(toBeHex(100000000n),32)]);const balance=await t.balanceOf(account);if(balance===100000000n){found=true;break;}await rpc.send('anvil_setStorageAt',[token,slot,before]);}
if(!found)throw Error('Could not provision local-only test tUSD8 balance');
await mkdir('artifacts',{recursive:true});const result={network:'LOCAL FORK ONLY — not Aevum testnet deployment evidence',chainId:440050,contract:await app.getAddress(),registry:await registry.getAddress(),token,account,localDeploymentTx:(await app.deploymentTransaction().wait()).hash};await writeFile('artifacts/fork-deployment.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
