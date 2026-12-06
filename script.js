const sampleExams = [
 {id:"CS301",name:"Data Structures",department:"Computer Science",students:["S01","S02","S03","S04","S05","S06","S07"],duration:1},
 {id:"CS302",name:"Operating Systems",department:"Computer Science",students:["S01","S02","S03","S08","S09","S10"],duration:1},
 {id:"CS303",name:"Database Management",department:"Computer Science",students:["S04","S05","S06","S08","S11"],duration:1},
 {id:"MA201",name:"Engineering Mathematics",department:"Mathematics",students:["S01","S04","S08","S12","S13","S14"],duration:1},
 {id:"EC202",name:"Digital Electronics",department:"Electronics",students:["S02","S05","S09","S12"],duration:1},
 {id:"CS304",name:"Computer Networks",department:"Computer Science",students:["S03","S06","S10","S11","S13"],duration:1},
 {id:"HU101",name:"Professional Communication",department:"Humanities",students:["S07","S09","S14","S15"],duration:1},
 {id:"CS305",name:"Theory of Computation",department:"Computer Science",students:["S01","S05","S10","S13","S15"],duration:1}
];
const sampleResources = {
 faculty:["Dr. Mehta","Prof. Roy","Dr. Sen","Prof. Das","Dr. Khan","Prof. Bose"],
 rooms:[{"name":"Hall A","capacity":8},{"name":"Hall B","capacity":6},{"name":"Room 201","capacity":5},{"name":"Room 202","capacity":4}],
 slots:["09:00–12:00","13:00–16:00","09:00–12:00 (Day 2)","13:00–16:00 (Day 2)"]
};
let exams = structuredClone(sampleExams), resources = structuredClone(sampleResources), currentSchedule = [], lastResult = null;
const $ = id => document.getElementById(id);
const dateNames = ["12 Jan 2027","13 Jan 2027","14 Jan 2027","15 Jan 2027"];
function uniqueStudents(){return new Set(exams.flatMap(e=>e.students)).size}
function updateStats(){$("examCount").textContent=exams.length;$("studentCount").textContent=uniqueStudents();$("facultyCount").textContent=resources.faculty.length;$("roomCount").textContent=resources.rooms.length}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function fillEditors(){$("examsInput").value=JSON.stringify(exams,null,2);$("resourcesInput").value=JSON.stringify(resources,null,2)}
function randomInt(n){return Math.floor(Math.random()*n)}
function makeInitial(){return exams.map(()=>({slot:randomInt(resources.slots.length),faculty:randomInt(resources.faculty.length),room:randomInt(resources.rooms.length)}))}
function countCosts(state){
 let student=0,faculty=0,room=0;
 for(let i=0;i<exams.length;i++) for(let j=i+1;j<exams.length;j++){
  if(state[i].slot===state[j].slot){
   const shared=exams[i].students.filter(s=>exams[j].students.includes(s)).length;
   student+=shared;
   if(state[i].faculty===state[j].faculty) faculty++;
   if(state[i].room===state[j].room) room++;
  }
 }
 for(let i=0;i<exams.length;i++){
  const capacity=resources.rooms[state[i].room].capacity;
  if(exams[i].students.length>capacity) room+=exams[i].students.length-capacity;
 }
 return {student,faculty,room};
}
function weighted(c,w){return c.student*w.student+c.faculty*w.faculty+c.room*w.room}
function cloneState(s){return s.map(x=>({...x}))}
function neighbor(state){
 const next=cloneState(state),i=randomInt(next.length),choice=randomInt(3);
 if(choice===0) next[i].slot=randomInt(resources.slots.length);
 if(choice===1) next[i].faculty=randomInt(resources.faculty.length);
 if(choice===2) next[i].room=randomInt(resources.rooms.length);
 return next;
}
function anneal(iterations,temp,cooling,weights){
 let current=makeInitial(),currentCost=weighted(countCosts(current),weights);
 let best=cloneState(current),bestCost=currentCost,temperature=temp;
 const initialCost=currentCost;
 for(let k=0;k<iterations;k++){
  const candidate=neighbor(current),candidateCost=weighted(countCosts(candidate),weights);
  const delta=candidateCost-currentCost;
  if(delta<0 || Math.random()<Math.exp(-delta/Math.max(temperature,0.000001))){
   current=candidate;currentCost=candidateCost;
  }
  if(currentCost<bestCost){best=cloneState(current);bestCost=currentCost}
  temperature*=cooling;
  if(temperature<0.00001) temperature=0.00001;
 }
 return {state:best,initialCost,finalCost:bestCost,costs:countCosts(best)};
}
function renderSchedule(state){
 currentSchedule=state.map((a,i)=>({exam:exams[i],...a}));
 const body=$("scheduleBody");body.innerHTML="";
 currentSchedule.forEach(row=>{
  const tr=document.createElement("tr");
  const vals=[`<span>${escapeHtml(row.exam.name)}</span><small>${escapeHtml(row.exam.id)} · ${escapeHtml(row.exam.department||"Department")}</small>`,
  `${dateNames[row.slot%dateNames.length]}<small>${escapeHtml(resources.slots[row.slot])}</small>`,
  `${row.exam.students.length} students`,escapeHtml(resources.rooms[row.room].name),escapeHtml(resources.faculty[row.faculty]),'<span class="status">Scheduled</span>'];
  vals.forEach(v=>{const td=document.createElement("td");td.innerHTML=v;tr.appendChild(td)});body.appendChild(tr);
 });
 $("tableSummary").textContent=`Showing ${currentSchedule.length} examinations`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function updateReport(result){
 $("initialCost").textContent=result.initialCost;$("finalCost").textContent=result.finalCost;
 const reduction=result.initialCost===0?0:Math.max(0,Math.round((1-result.finalCost/result.initialCost)*100));
 $("improvement").textContent=result.finalCost===0?"Zero weighted conflicts":`${reduction}% lower cost`;
 $("studentConflicts").textContent=result.costs.student;$("facultyConflicts").textContent=result.costs.faculty;$("roomConflicts").textContent=result.costs.room;
 $("scheduleBadge").textContent=result.finalCost===0?"Conflict-free schedule":"Optimized schedule";
 $("scheduleBadge").className="pill "+(result.finalCost===0?"success":"neutral");
}
function getWeights(){return {student:+$("wStudent").value,faculty:+$("wFaculty").value,room:+$("wRoom").value}}
function generate(){
 if(!exams.length||!resources.faculty.length||!resources.rooms.length||!resources.slots.length){showToast("Add at least one exam, faculty member, room and time slot.");return}
 if(exams.some(e=>!Array.isArray(e.students)||!e.students.length)){showToast("Every examination must have a students array.");return}
 $("generateBtn").disabled=true;$("generateTop").disabled=true;$("generateBtn").textContent="Optimizing…";
 setTimeout(()=>{
  const result=anneal(+$("iterations").value,+$("temperature").value,+$("cooling").value,getWeights());
  lastResult=result;renderSchedule(result.state);updateReport(result);
  $("generateBtn").disabled=false;$("generateTop").disabled=false;$("generateBtn").textContent="✦ Run simulated annealing";
  showToast("Timetable optimization completed.");
 },30);
}
function applyDataset(){
 try{
  const e=JSON.parse($("examsInput").value),r=JSON.parse($("resourcesInput").value);
  if(!Array.isArray(e)||!r||!Array.isArray(r.faculty)||!Array.isArray(r.rooms)||!Array.isArray(r.slots))throw Error("Expected an exams array and resources with faculty, rooms and slots arrays.");
  if(e.some(x=>!x.id||!x.name||!Array.isArray(x.students)))throw Error("Each exam needs id, name and students array.");
  if(!r.faculty.length||!r.rooms.length||!r.slots.length||r.rooms.some(x=>!x.name||!Number.isFinite(+x.capacity)||+x.capacity<0))throw Error("Provide faculty, rooms with valid capacities, and time slots.");
  exams=e;resources=r;currentSchedule=[];updateStats();$("scheduleBody").innerHTML="";$("tableSummary").textContent="Dataset updated. Generate a timetable.";showToast("Dataset applied successfully.");
 }catch(err){$("dataMessage").textContent=err.message;$("dataMessage").style.color="#c45b5b";showToast("Could not apply dataset. Check JSON.");}
}
function exportCSV(){
 if(!currentSchedule.length){showToast("Generate a timetable before exporting.");return}
 const rows=[["Exam ID","Examination","Department","Date","Time slot","Students","Room","Capacity","Invigilator"]];
 currentSchedule.forEach(x=>rows.push([x.exam.id,x.exam.name,x.exam.department||"",dateNames[x.slot%dateNames.length],resources.slots[x.slot],x.exam.students.length,resources.rooms[x.room].name,resources.rooms[x.room].capacity,resources.faculty[x.faculty]]));
 const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");
 const a=document.createElement("a"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.href=url;a.download="exam-timetable.csv";a.click();URL.revokeObjectURL(url);
}
$("generateBtn").addEventListener("click",generate);$("generateTop").addEventListener("click",generate);
$("applyData").addEventListener("click",applyDataset);$("restoreData").addEventListener("click",()=>{exams=structuredClone(sampleExams);resources=structuredClone(sampleResources);fillEditors();updateStats();showToast("Sample dataset restored.")});
$("downloadBtn").addEventListener("click",exportCSV);
$("resetBtn").addEventListener("click",()=>{exams=structuredClone(sampleExams);resources=structuredClone(sampleResources);fillEditors();updateStats();currentSchedule=[];renderSchedule(makeInitial());$("scheduleBadge").textContent="Demo schedule";$("scheduleBadge").className="pill neutral";$("initialCost").textContent="—";$("finalCost").textContent="—";$("improvement").textContent="Waiting for run";$("studentConflicts").textContent="—";$("facultyConflicts").textContent="—";$("roomConflicts").textContent="—";showToast("Demo reset.")});
[["iterations","iterValue",v=>Number(v).toLocaleString()],["temperature","tempValue",v=>v],["cooling","coolValue",v=>(+v).toFixed(3)],["wStudent","wsValue",v=>v],["wFaculty","wfValue",v=>v],["wRoom","wrValue",v=>v]].forEach(([id,out,fmt])=>$(id).addEventListener("input",e=>$(out).textContent=fmt(e.target.value)));
fillEditors();updateStats();renderSchedule(makeInitial());