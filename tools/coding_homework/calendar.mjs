// Synergy 2026–27 published pupil term dates (calendar V4).
// School-specific closure dates: Reepham secondary/college.
// Source: https://www.reephamcollege.org.uk/for-students-and-parents/term-dates/
export const academicYear="2026–2027";
export const periods={
 autumn:["Autumn term","2026-09-03","2026-12-18"],autumn1:["Autumn 1","2026-09-03","2026-10-22"],autumn2:["Autumn 2","2026-11-02","2026-12-18"],
 spring:["Spring term","2027-01-06","2027-03-25"],spring1:["Spring 1","2027-01-06","2027-02-12"],spring2:["Spring 2","2027-02-22","2027-03-25"],
 summer:["Summer term","2027-04-12","2027-07-20"],summer1:["Summer 1","2027-04-12","2027-05-28"],summer2:["Summer 2","2027-06-07","2027-07-20"]
};
const breaks=[["2026-10-23","2026-11-01"],["2027-02-15","2027-02-21"],["2027-05-31","2027-06-06"]];
const closed=new Set(["2027-05-03","2027-07-01","2027-07-02"]);
const iso=d=>d.toISOString().slice(0,10);
export function teachingWeeks(period,end=""){
 const p=periods[period];if(!p)throw Error("Unknown academic period");
 if(end&&(!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<p[1]||end>p[2]))throw Error("Finish date must be inside the selected period");
 const groups=new Map();
 for(let d=new Date(p[1]+"T00:00:00Z");iso(d)<=(end||p[2]);d.setUTCDate(d.getUTCDate()+1)){
  const day=d.getUTCDay(),date=iso(d);if(day===0||day===6||closed.has(date)||breaks.some(([s,e])=>date>=s&&date<=e))continue;
  const monday=new Date(d);monday.setUTCDate(monday.getUTCDate()-(day-1));const key=iso(monday);
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(date);
 }
 return [...groups.values()].map((days,i)=>({week:i+1,start:days[0],end:days.at(-1),days}));
}
const format=d=>new Date(d+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"});
export const weekLabel=w=>format(w.start)+(w.end===w.start?"":" – "+format(w.end));
export function scheduleChallenges(selection,{period,end="",perWeek=1}){
 const weeks=teachingWeeks(period,end);
 if(![1,2].includes(perWeek)||!weeks.length||selection.length!==weeks.length*perWeek||selection.length>24)throw Error("Select exactly the required number of challenges (maximum 24).");
 return weeks.map((w,i)=>({...w,assignments:selection.slice(i*perWeek,(i+1)*perWeek)}));
}
