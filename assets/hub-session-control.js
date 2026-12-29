/* Shared optional learner session control. J277/H446 hub pilot. */
(function(){
  'use strict';
  const key='rhs-my-work-learner-session-v1';
  const api='https://rhsccs-my-work-api.jeromedthompson.workers.dev';
  const entrance='/synergy-computing-entrance.html';
  function init(){
    if(!/^\/(j277|h446)-hub\.html$/i.test(location.pathname))return;
    const controls=document.querySelector('.synergy-course-controls');
    if(!controls||controls.querySelector('.rhsc-session-control'))return;
    const button=document.createElement('button');
    button.type='button';button.className='rhsc-session-control';
    controls.appendChild(button);
    let busy=false;
    function session(){try{return sessionStorage.getItem(key)||'';}catch(_){return '';}}
    function render(){
      const active=!!session(),label=busy?'Logging out…':active?'Log out':'Log in';
      button.replaceChildren(window.ComputingLearnerLogin?.accountIcon(active?'logout':'account')||document.createTextNode(''));
      const span=document.createElement('span');span.className='computing-account-label';span.textContent=label;button.append(span);
      button.setAttribute('aria-label',label);button.title=label;button.disabled=busy;
    }
    async function request(path,token){
      return fetch(api+path,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:'{}'});
    }
    async function verify(){
      render();
      const token=session();
      if(!token||busy)return;
      try{
        const response=await request('/v1/learner/overview',token);
        if((response.status===401||response.status===403)&&session()===token){sessionStorage.removeItem(key);render();}
      }catch(_){/* A temporary network failure must not erase a valid session. */}
    }
    button.addEventListener('click',async function(){
      if(busy)return;
      const token=session();
      if(!token){if(window.ComputingLearnerLogin)window.ComputingLearnerLogin.open();else alert('Sign-in is unavailable. Please reload this page.');return;}
      busy=true;render();
      try{
        const response=await request('/v1/logout',token);
        if(!response.ok&&response.status!==401)throw Error('Logout failed');
        if(session()===token)sessionStorage.removeItem(key);
        location.replace(entrance);
      }catch(_){
        busy=false;render();
        alert('Could not log out. Please check your connection and try again.');
      }
    });
    window.addEventListener('computing-session-changed',verify);
    window.addEventListener('storage',event=>{if(event.key===key||event.key===null)verify();});
    render();verify();
    window.addEventListener('pageshow',function(event){if(event.persisted)verify();});
  }
  // A deferred script can run at readyState "interactive" BEFORE the
  // shared hub's DOMContentLoaded handler creates the controls.
  // Try immediately for an already-built header, then after that event.
  if(document.readyState!=='complete'){
    document.addEventListener('DOMContentLoaded',init,{once:true});
    window.addEventListener('load',init,{once:true});
  }
  init();
})();
