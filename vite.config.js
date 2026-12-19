import tailwind from '@tailwindcss/vite'
import {defineConfig} from 'vite'
import {copyFileSync} from 'node:fs'

export default defineConfig({
  base:'./',
  plugins:[tailwind(),{
    name:'static-files',
    writeBundle(){
      for(const path of ['.nojekyll','robots.txt','sitemap.xml','assets/OFL.txt','assets/app-ready.png'])
        copyFileSync(path,'dist/'+path)
    }
  }]
})
