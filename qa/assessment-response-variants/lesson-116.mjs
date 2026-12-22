// Compatibility entry point for the already approved opt-in lesson.
import {install as installShared} from "/assets/rhs-youdo/assessment-lesson-adapter.mjs";
export const install=()=>installShared({ready:[window.H446OriginalYouDoReady,window.H446PlainBankReady]});
