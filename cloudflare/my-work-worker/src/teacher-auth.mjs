// Interim single teacher identity; never reuse a student code or admin API token.
// Storage is deliberately isolated. No migration is executed by this module.
const encode=new TextEncoder();
const pattern=/^T\.[A-Za-z0-9_-]{43}$/;
export const isTeacherToken=value=>typeof value==='string'&&pattern.test(value);
const nowSeconds=()=>Math.floor(Date.now()/1000);
// Use the same native PBKDF2 work factor as existing learner authentication.
const passwordFormat=/^pbkdf2-sha256\$100000\$([a-f0-9]{32})\$([a-f0-9]{64})$/;
const configured=env=>typeof env.TEACHER_PASSWORD_HASH==='string'&&passwordFormat.test(env.TEACHER_PASSWORD_HASH)&&typeof env.TEACHER_TOTP_SECRET==='string'&&/^[A-Z2-7]{32}$/.test(env.TEACHER_TOTP_SECRET);
async function passwordMatches(password,stored){
 const match=passwordFormat.exec(stored);if(!match)return false;
 const salt=new Uint8Array(match[1].match(/../g).map(v=>parseInt(v,16)));
 const k=await crypto.subtle.importKey('raw',encode.encode(password),'PBKDF2',false,['deriveBits']);
 const derived=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},k,256);
 return same(Array.from(new Uint8Array(derived),b=>b.toString(16).padStart(2,'0')).join(''),match[2]);
}
async function hash(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encode.encode(value))),b=>b.toString(16).padStart(2,'0')).join('')}
function same(a,b){if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
// RFC 6238: six digits, 30-second steps, HMAC-SHA1 for authenticator interoperability.
function decodeBase32(secret){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let value=0,bits=0;const bytes=[];for(const ch of secret){value=(value<<5)|alphabet.indexOf(ch);bits+=5;if(bits>=8){bits-=8;bytes.push((value>>>bits)&255)}}return new Uint8Array(bytes)}
export async function totpAt(secret,step){
 const counter=new ArrayBuffer(8);new DataView(counter).setBigUint64(0,BigInt(step));
 const key=await crypto.subtle.importKey('raw',decodeBase32(secret),{name:'HMAC',hash:'SHA-1'},false,['sign']);
 const h=new Uint8Array(await crypto.subtle.sign('HMAC',key,counter)),off=h[h.length-1]&15;
 const n=((h[off]&127)<<24)|(h[off+1]<<16)|(h[off+2]<<8)|h[off+3];
 return String(n%1000000).padStart(6,'0');
}
const token=()=> 'T.'+btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const key=async (env,t)=>'session:'+await hash('staff:v1:'+env.TEACHER_PASSWORD_HASH+':'+env.TEACHER_TOTP_SECRET+':'+t);
const response=(body,status=200)=>({body,status});
export async function teacherSignIn(env,password,otp,now=nowSeconds()){
 if(!configured(env)){
  // Private Worker logs only. Never include credentials, credential lengths,
  // user-supplied input, session identifiers, or pupil information.
  console.warn('Teacher authentication configuration invalid', {
   passwordFormatValid: typeof env.TEACHER_PASSWORD_HASH==='string'&&passwordFormat.test(env.TEACHER_PASSWORD_HASH),
   authenticatorFormatValid: typeof env.TEACHER_TOTP_SECRET==='string'&&/^[A-Z2-7]{32}$/.test(env.TEACHER_TOTP_SECRET)
  });
  return response({error:'Teacher sign-in unavailable. Contact the administrator.'},503);
 }
 if(typeof password!=='string'||Array.from(password).length<11||password.length>256)return response({error:'Username or password not recognised'},401);
 // Reserve an attempt atomically; five attempts per 15-minute window for this one account.
 const count=await env.DB.prepare("INSERT INTO teacher_auth (id, expires_at, attempts) VALUES ('login', ?, 1) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE MIN(attempts+1,6) END, expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING attempts").bind(now+900,now,now).first();
 if(!count||count.attempts>5)return response({error:'Too many attempts. Please try again later.'},429);
 if(!await passwordMatches(password,env.TEACHER_PASSWORD_HASH))return response({error:'Username or password not recognised'},401);
 // A code can be used once, including when two login requests arrive together.
 if(typeof otp!=='string'||!/^[0-9]{6}$/.test(otp))return response({error:'Password or verification code not recognised'},401);
 const step=Math.floor(now/30);let matched=null;
 for(const candidate of [step,step-1,step+1])if(candidate>=0&&same(await totpAt(env.TEACHER_TOTP_SECRET,candidate),otp)){matched=candidate;break}
 if(matched===null)return response({error:'Password or verification code not recognised'},401);
 const replayId='totp:'+await hash(env.TEACHER_TOTP_SECRET);
 const claimed=await env.DB.prepare("INSERT INTO teacher_auth (id,expires_at,attempts) VALUES (?,?,0) ON CONFLICT(id) DO UPDATE SET expires_at=excluded.expires_at WHERE teacher_auth.expires_at<excluded.expires_at RETURNING expires_at").bind(replayId,matched).first();
 if(!claimed)return response({error:'Verification code already used. Wait for a new code.'},401);
 const session=token(),expiresAt=now+4*3600;
 // Single active teacher session; a new login invalidates all previous ones.
 await env.DB.batch([
  env.DB.prepare("DELETE FROM teacher_auth WHERE id LIKE 'session:%' OR id='login'"),
  env.DB.prepare('INSERT INTO teacher_auth (id,expires_at,attempts) VALUES (?,?,0)').bind(await key(env,session),expiresAt)
 ]);
 return response({session,role:'teacher',expiresAt});
}
export async function teacherSession(env,t,now=nowSeconds()){
 if(!configured(env)||!isTeacherToken(t))return false;
 const row=await env.DB.prepare('SELECT expires_at FROM teacher_auth WHERE id=? AND expires_at>?').bind(await key(env,t),now).first();
 return !!row;
}
export async function teacherSignOut(env,t){
 if(configured(env)&&isTeacherToken(t))await env.DB.prepare('DELETE FROM teacher_auth WHERE id=?').bind(await key(env,t)).run();
}
