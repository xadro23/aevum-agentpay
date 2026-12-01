import test from 'node:test';
import assert from 'node:assert/strict';
import { quote, requireTestnet, validateAuthorization } from '../src/policy.js';
test('quote enforces spend cap and exact fee rounding',()=>{assert.deepEqual(quote(5000000n,6000000n),{amount:5000000n,fee:25000n,payout:4975000n});assert.throws(()=>quote(5000000n,4999999n),/cap/)});
test('writes reject mainnet and arbitrary networks',()=>{assert.doesNotThrow(()=>requireTestnet(44005n));assert.doesNotThrow(()=>requireTestnet(440050n));assert.throws(()=>requireTestnet(1n),/testnet/)});
test('authorization rejects expired, future, long windows and zero payer',()=>{let a={validAfter:99,validBefore:400,from:'0x1234'};assert.doesNotThrow(()=>validateAuthorization(a,100));assert.throws(()=>validateAuthorization(a,400),/expired/);assert.throws(()=>validateAuthorization(a,98),/active/);assert.throws(()=>validateAuthorization({...a,validBefore:99999},100),/hour/);assert.throws(()=>validateAuthorization({...a,from:'0x0000000000000000000000000000000000000000'},100),/payer/)});
