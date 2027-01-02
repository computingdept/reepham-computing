/* Current shared Guide/Practice visual contract; original PDF availability retained. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const {checkCurrentRevision}=require('./current-revision-workspace.cjs');
const base='http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  mkdirSync('/tmp/j277-guide-layout',{recursive:true});
  for(const viewport of [{width:1280,height:800,name:'tv'},{width:390,height:844,name:'phone'}]){
   for(const course of ['j277','h446']){
    const context=await browser.newContext({viewport,deviceScaleFactor:1});
    try{
     const page=await context.newPage();await checkCurrentRevision(page,base,course,viewport.width,{guideOnly:true});
     await page.screenshot({path:'/tmp/j277-guide-layout/'+course+'-'+viewport.name+'.png',fullPage:false});
     if(course==='j277'){
          const expectedFiles=[
            ["J277_Paper_1_Revision_Guide_AP1_Aligned.pdf","J277_Paper_1_Revision_Guide_Print_V4.pdf"],
            ["J277_Paper_2_Revision_Guide_V3.pdf","J277_Paper_2_Revision_Guide_Print_V3.pdf"]
          ];

      for(const filename of expectedFiles.flat()){
       const response=await context.request.head(base+'/revision/j277/guides/'+filename);
       assert.equal(response.status(),200,'Original PDF still available: '+filename);assert.match(response.headers()['content-type'],/application\/pdf/);
      }
     }
    }finally{await context.close()}
   }
  }
 }finally{await browser.close()}
})().catch(err=>{console.error('REVISION GUIDE FAIL',err.stack||err);process.exitCode=1});
