import {readFile,mkdir,writeFile} from 'node:fs/promises';
const results=[];
for(const name of ['AgentPay.sol/AgentPay','Deploy.s.sol/MiniIdentityRegistry']){
 const a=JSON.parse(await readFile(`contracts/out/${name}.json`,'utf8'));
 const bytes=Buffer.from(a.deployedBytecode.object.replace(/^0x/,''),'hex');
 const metadata=bytes.readUInt16BE(bytes.length-2);const code=bytes.subarray(0,bytes.length-metadata-2);
 const forbidden=new Set([0x49,0x4a,0x5c,0x5d,0x5e]);let instructions=0;
 for(let pc=0;pc<code.length;pc++){const opcode=code[pc];if(forbidden.has(opcode))throw Error(`${name}: post-Shanghai opcode 0x${opcode.toString(16)} at ${pc}`);instructions++;if(opcode>=0x60&&opcode<=0x7f)pc+=opcode-0x5f;}
 results.push({contract:name,runtimeBytes:bytes.length,instructions,shanghaiCheck:'PASS (metadata stripped, PUSH data skipped)'});
}
await mkdir('artifacts',{recursive:true});await writeFile('artifacts/shanghai-check.json',JSON.stringify(results,null,2));console.log(results);
