/* Compatibility entry point: the shared learner navigation owns the controls. */
(function(){
 function init(){if(!/^\/(j277|h446)-hub\.html$/i.test(location.pathname))return;const host=document.querySelector(".synergy-course-controls");window.ComputingLearnerLogin?.mountCourse(host)}
 if(document.readyState!=="complete"){document.addEventListener("DOMContentLoaded",init,{once:true});window.addEventListener("load",init,{once:true})}
 init();
})();
