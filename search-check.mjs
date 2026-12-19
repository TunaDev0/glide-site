import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const root='https://tunadev0.github.io/glide-site/'
const base=process.argv[2]||'http://127.0.0.1:4173/'
const sitemap=readFileSync('dist/sitemap.xml','utf8')
assert.equal(sitemap,readFileSync('sitemap.xml','utf8'))
const urls=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1])
assert.equal(urls.length,3)
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:844}})
 const titles=new Set(),descriptions=new Set(),links=[]
 for(const url of urls){
   const response=await page.goto(url.replace(root,base))
   assert.equal(response.status(),200)
   assert.equal(await page.locator('h1').count(),1)
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url)
   assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),url)
   assert(!/noindex/.test(await page.locator('meta[name=robots]').getAttribute('content')))
   const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph']
   assert(graph.some(n=>n['@type']==='WebPage' && n.url===url))
   assert(graph.some(n=>n['@type']==='SoftwareApplication' && n.name==='Glide'))
   if(url===root){
     const latest='https://github.com/TunaDev0/Glide/releases/latest/download/'
     const app=graph.find(n=>n['@type']==='SoftwareApplication')
     for(const file of ['Glide.dmg','Glide-Setup.exe']){
       assert(app.downloadUrl.includes(latest+file))
       assert.equal(await page.locator('a[href="'+latest+file+'"]').count(),3)
     }
     assert.equal(await page.locator('a[href="'+latest+'Glide-Setup.exe.sha256"]').count(),1)
     assert.equal(await page.locator('meta[name=google-site-verification]').count(),1)
     assert.match(await page.locator('#updates').innerText(),/Restart and update/)
   }
   if(url!==root)assert(graph.some(n=>n['@type']==='BreadcrumbList'))
   titles.add(await page.title())
   descriptions.add(await page.locator('meta[name=description]').getAttribute('content'))
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320)
   links.push(...await page.locator('a').evaluateAll(nodes=>nodes.map(a=>a.href)))
   console.log(url,await page.title())
 }
 assert.equal(titles.size,3)
 assert.equal(descriptions.size,3)
 for(const target of new Set(links.filter(l=>l.startsWith(base)))){
   const [path,id]=target.split('#')
   assert(urls.includes(path.replace(base,root)),target)
   if(id){
     await page.goto(path)
     assert.equal(await page.locator('#'+id).count(),1,target)
   }
 }
}finally{await browser.close()}
