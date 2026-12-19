const root='https://tunadev0.github.io/glide-site/'
const repo='https://github.com/TunaDev0/Glide'
const preview=root+'assets/app-ready.png'
export const pages=['index.html','share-mouse-keyboard-two-macs/index.html','software-kvm/index.html']
const urlFor=file=>root+file.replace(/index\.html$/,'')

export function searchMetadata(){
  return {
    name:'glide-search',
    transformIndexHtml:{
      order:'pre',
      handler(html,ctx){
        const file=pages.find(path=>ctx.path==='/'+path)
        if(!file)return
        const url=urlFor(file)
        const home=url===root
        const title=html.match(/<title>(.*?)<\/title>/)[1]
        const description=html.match(/name="description" content="([^"]+)"/)[1]
        const app={'@id':root+'#app'}
        const site={'@id':root+'#website'}
        const graph=[
          {...site,'@type':'WebSite',name:'Glide',url:root,inLanguage:'en'},
          {...app,'@type':'SoftwareApplication',name:'Glide',url:root,
            applicationCategory:'UtilitiesApplication',operatingSystem:['macOS 12 or later','Windows 10 x64','Windows 11 x64'],
            description:'Open-source software for sharing a mouse, keyboard and text clipboard across up to three computers on a local network.',
            downloadUrl:[repo+'/releases/latest/download/Glide.dmg',repo+'/releases/latest/download/Glide-Setup.exe'],releaseNotes:repo+'/releases/latest',
            license:repo+'/blob/main/LICENSE',sameAs:repo,screenshot:preview,
            isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}},
          {'@id':url+'#page','@type':'WebPage',url,name:title,description,inLanguage:'en',
            isPartOf:site,about:app,...(home?{mainEntity:app}:{breadcrumb:{'@id':url+'#trail'}})}
        ]
        if(!home)graph.push({'@type':'BreadcrumbList','@id':url+'#trail',itemListElement:[
          {'@type':'ListItem',position:1,name:'Glide',item:root},
          {'@type':'ListItem',position:2,name:html.match(/<h1>(.*?)<\/h1>/)[1],item:url}
        ]})
        const tags=[
          {tag:'link',attrs:{rel:'canonical',href:url}},
          {tag:'meta',attrs:{name:'robots',content:'index,follow,max-image-preview:large'}},
          ...Object.entries({type:'website',site_name:'Glide',title,description,url,image:preview,
            'image:alt':'Glide screen layout with three computers and four displays',
            'image:width':'1200','image:height':'825'}).map(([key,content])=>({tag:'meta',attrs:{property:'og:'+key,content}})),
          {tag:'meta',attrs:{name:'twitter:card',content:'summary_large_image'}},
          {tag:'script',attrs:{type:'application/ld+json'},children:JSON.stringify({'@context':'https://schema.org','@graph':graph})}
        ]
        const verification=process.env.GOOGLE_SITE_VERIFICATION || 'seVDMU8ftfLdJkVmn9_Tx418XveBBy_1Tk9cFlS_N_o'
        if(home && verification){
          if(!/^[a-zA-Z0-9_-]+$/.test(verification))throw Error('Use only the Search Console verification token')
          tags.push({tag:'meta',attrs:{name:'google-site-verification',content:verification}})
        }
        return tags.map(tag=>({...tag,injectTo:'head'}))
      }
    },
    generateBundle(){
      this.emitFile({type:'asset',fileName:'sitemap.xml',source:
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
        pages.map(file=>'  <url><loc>'+urlFor(file)+'</loc></url>').join('\n')+'\n</urlset>\n'})
    }
  }
}
