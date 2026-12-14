import {buildErlStepper} from './erl-stepper.js?v=20261213-erl-test-runs1';
for(const host of document.querySelectorAll('.j277-donow-model-phase .j277-guided-trace-host')){
 try{const stepper=buildErlStepper(JSON.parse(host.dataset.worked),window.J277Autumn2?.renderErlPanel);if(stepper)host.replaceChildren(stepper);}catch(error){console.warn('J277 modelled trace pilot:',error);}
}
