import {pages,searchMetadata} from './seo.js'
import tailwind from '@tailwindcss/vite'
import {defineConfig} from 'vite'
import {copyFileSync} from 'node:fs'

export default defineConfig({
  base:'./',
  build:{rolldownOptions:{input:pages}},
  plugins:[searchMetadata(),tailwind(),{
    name:'static-files',
    writeBundle(){
      for(const path of ['.nojekyll','robots.txt','assets/OFL.txt','assets/app-ready.png'])
        copyFileSync(path,'dist/'+path)
    }
  }]
})
