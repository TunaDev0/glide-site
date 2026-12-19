import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome'})
try{
for(const width of [1440,390,320]){
 const page=await browser.newPage({hasTouch:width<600,viewport:{width,height:width===1440?900:844},reducedMotion:width===320?'reduce':'no-preference'})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('http://127.0.0.1:4173')
 await page.waitForTimeout(1400)
 await page.screenshot({path:'/tmp/glide'+width+'.png'})
 console.log(width,await page.evaluate(()=>[document.body.scrollWidth,document.querySelector('.screens')?.style.transform,Array.from(document.querySelectorAll('img')).filter(el=>el.complete&&!el.naturalWidth).length]))
 await page.keyboard.press('Tab')
 console.log(await page.evaluate(()=>document.activeElement.innerText.slice(0,20)))
 if(width!==320)await page.locator('.motion').click({timeout:2000})
 await page.locator('summary').first().focus()
 await page.keyboard.press('Enter')
 console.log(await page.locator('details[open]').count())
 assert.equal(await page.locator('details[open]').count(),1)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 if(width===320)assert.equal(await page.locator('.screens').evaluate(el=>getComputedStyle(el).transform),'none')
 else assert.equal(await page.locator('.motion').getAttribute('aria-pressed'),'true')
 async function drag(selector,target){
   const el=page.locator(selector).first()
   await el.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
   await page.waitForTimeout(600)
   const from=await el.boundingBox()
   const to=target?await page.locator(target).last().boundingBox():from
   const x=from.x+from.width/2,y=from.y+from.height/2
   const end=target?to.x+to.width/2:x+19
   if(width===1440){
     await page.mouse.move(x,y)
     await page.mouse.down()
     await page.mouse.move(end,y+10,{steps:10})
     await page.mouse.up()
   }else{
     const session=await page.context().newCDPSession(page)
     for(const [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:end,y:y+10}]],['touchEnd',[]]]){
       await session.send('Input.dispatchTouchEvent',{type,touchPoints})
     }
     await session.detach()
   }
   await page.waitForTimeout(120)
   if(!target)assert((await el.boundingBox()).x>from.x+5,selector)
 }
 await drag('.display','.display')
 assert(await page.locator('.cursor').evaluate(node=>parseFloat(node.style.left)>55))
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await page.locator('.note').click()
 await page.waitForTimeout(140)
 const progress=await page.evaluate(()=>[scrollY,document.querySelector('#download').getBoundingClientRect().top])
 console.log('scroll',progress)
 if(width!==320)assert(progress[0]>0 && progress[1]>10)
 await page.waitForFunction(()=>Math.abs(document.querySelector('#download').getBoundingClientRect().top)<2,null,{timeout:3500})
 await page.locator('.wizard button').first().click({timeout:4000})
 await page.locator('.wizard input').fill('Desk')
 await page.getByText('Next →').click()
 assert.equal(await page.locator('.digits').count(),1)
 const code=await page.locator('.digits').innerText()
 await page.locator('.digits').click()
 assert.notEqual(await page.locator('.digits').innerText(),code)
 await page.getByText('Next →').click()
 await drag('.tile')
 await page.getByText('Reset',{exact:true}).click()
 await page.locator('.studio').focus()
 await page.locator('.studio').press('ArrowLeft')
 assert.equal(await page.locator('.studio').evaluate(el=>el.style.left),'55%')
 await drag('.mac')
 await drag('.windows')
 await drag('.studio')
 await drag('.peers button','.peers button')
 assert.equal(await page.locator('.peers button').last().getAttribute('aria-pressed'),'true')
 await page.locator('.comparison').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await page.locator('.peers button').last().click()
 assert.equal(await page.locator('.peers button').last().getAttribute('aria-pressed'),'true')
 await page.waitForTimeout(700)
 await page.screenshot({path:'/tmp/pair'+width+'.png'})
 assert.deepEqual(errors,[])
 await page.close()
}
}finally{await browser.close()}
