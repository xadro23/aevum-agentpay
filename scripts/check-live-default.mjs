import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
try{
const page=await browser.newPage();await page.goto(process.env.DEMO_URL||'http://127.0.0.1:8815/');
await page.waitForFunction(()=>document.querySelector('#tx').textContent.includes('Contract bytecode found'),null,{timeout:30000});
assert.equal(await page.locator('#address').inputValue(),'0xB5013fF84e0Bc8516C88Ef0f16E6Bf268336ddAA');
assert.equal(await page.locator('#pay').isDisabled(),true);await page.locator('#readOffer').click();await page.waitForFunction(()=>document.querySelector('#quote').textContent.includes('0.1 tUSD8'),null,{timeout:30000});
assert.match(await page.locator('#quote').textContent(),/0xD8612a7a1b3820300Bd02b24FA206F7ed4778442/);
await page.goto((process.env.DEMO_URL||'http://127.0.0.1:8815/')+'?network=fork');assert.equal(await page.locator('#address').inputValue(),'');
const report={scope:'final deployed-default UI read-only check',liveDefaultCorrect:true,liveOfferReadback:true,writeControlsDisabledWithoutWallet:true,localModeDoesNotInheritLiveAddress:true};
await writeFile('artifacts/live-default-ui-check.json',JSON.stringify(report,null,2)+'\n');console.log(report);
}finally{await browser.close();}
