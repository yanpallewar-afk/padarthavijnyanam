var state={role:null,view:"dash",students:[],sessions:{},materials:[],
  filter:{type:"",paper:"",from:"",to:""},
  quizResults:{},feedback:{},remedials:[],logbooks:{},
  studentRoll:"",teacherPassword:"admin123"};

function save(){try{localStorage.setItem("PV_ATP_V3",JSON.stringify(state));}catch(e){}}
function load(){
  try{
    var s=localStorage.getItem("PV_ATP_V3");
    if(s)state=Object.assign(state,JSON.parse(s));
    var r=localStorage.getItem("pv_role");
    if(r)state.role=r;
    var u=new URLSearchParams(location.search).get("role");
    if(u==="student")state.role="student";
  }catch(e){}
  if(!state.students)state.students=[];
  if(!state.sessions)state.sessions={};
  if(!state.materials)state.materials=[];
  if(!state.quizResults)state.quizResults={};
  if(!state.feedback)state.feedback={};
  if(!state.remedials)state.remedials=[];
  if(!state.logbooks)state.logbooks={};
  if(!state.teacherPassword)state.teacherPassword="admin123";
}
function today(){return new Date().toISOString().slice(0,10);}
function nowTime(){return new Date().toTimeString().slice(0,5);}
function $(s){return document.querySelector(s);}

var ATP_RAW=(typeof ATP_RAW_LH!=="undefined"?ATP_RAW_LH:[]).concat(typeof ATP_RAW_NLH!=="undefined"?ATP_RAW_NLH:[]);
var ATP={},ALL_ATP=[];
for(var i=0;i<ATP_RAW.length;i++){
  var p=ATP_RAW[i].split("|");
  var r={id:p[0],type:p[1],date:p[2],slot:p[3],paper:p[4],title:p[5]};
  ATP[r.id]=r;ALL_ATP.push(r);
}
ALL_ATP.sort(function(a,b){return a.date<b.date?-1:(a.date>b.date?1:(a.id<b.id?-1:1));});

if(typeof MCQ==="undefined"){
  var MCQ={};
  if(typeof MCQ_P1!=="undefined")Object.assign(MCQ,MCQ_P1);
  if(typeof MCQ_P2!=="undefined")Object.assign(MCQ,MCQ_P2);
}

function topicOf(id){
  if(id[0]==="L")return(typeof LH_TOPICS!=="undefined"&&LH_TOPICS[parseInt(id.substring(1))-1])||"";
  return(typeof NLH_TOPICS!=="undefined"&&NLH_TOPICS[parseInt(id.substring(1))-1])||"";
}
function getLP(id){var t=topicOf(id);return(typeof LP!=="undefined"&&LP[t])?LP[t]:null;}
function getPPT(id){var t=topicOf(id);return(typeof PPT!=="undefined"&&PPT[t])?PPT[t]:null;}
function getMCQ(id){var t=topicOf(id);return(typeof MCQ!=="undefined"&&MCQ[t])?MCQ[t]:[];}
function getTopicName(id){var p=getPPT(id);return p?p.t:id;}

function login(role){
  if(role==="teacher"){
    var pw=prompt("Enter teacher password:");
    if(pw!==state.teacherPassword){alert("Wrong password");return;}
  }
  if(role==="student"){
    var rollInput=document.getElementById("loginRoll");
    var roll=rollInput?rollInput.value.trim():"";
    if(!roll){alert("Please enter your Roll Number");return;}
    state.studentRoll=roll;
  }
  state.role=role;
  localStorage.setItem("pv_role",role);
  document.getElementById("login").style.display="none";
  state.view=role==="student"?"sDash":"dash";
  save();
  render();
}
function logout(){
  if(!confirm("Logout?"))return;
  state.role=null;localStorage.removeItem("pv_role");
  document.getElementById("login").style.display="flex";
  document.getElementById("nav").innerHTML="";
  document.getElementById("app").innerHTML="";
}

var TABS_S=[
  {k:"sDash",l:"Today"},{k:"sUp",l:"Upcoming"},{k:"sAll",l:"Lessons"},
  {k:"sMCQ",l:"Quiz"},{k:"sLogbook",l:"Logbook"},{k:"sRem",l:"Remedial"},
  {k:"sMat",l:"Materials"},{k:"sSet",l:"Settings"}
];
var TABS_T=[
  {k:"dash",l:"Dashboard"},{k:"lessons",l:"Lessons"},{k:"att",l:"Attendance"},
  {k:"stud",l:"Students"},{k:"mat",l:"Materials"},{k:"rep",l:"Reports"},
  {k:"rem",l:"Remedial"},{k:"set",l:"Settings"}
];

function nav(v){state.view=v;render();}
function render(){
  if(!state.role){document.getElementById("login").style.display="flex";return;}
  var t=today();
  document.getElementById("todayTag").textContent="Today: "+t+(state.role==="student"&&state.studentRoll?" | Roll: "+state.studentRoll:"");
  var tabs=state.role==="student"?TABS_S:TABS_T;
  var n="";
  for(var i=0;i<tabs.length;i++){var tb=tabs[i];n+="<button class='"+(tb.k===state.view?"active":"")+"' onclick=\"nav('"+tb.k+"')\">"+tb.l+"</button>";}
  n+="<button onclick='logout()' style='margin-left:auto'>Logout</button>";
  document.getElementById("nav").innerHTML=n;
  var fns={dash:vDash,lessons:vLessons,att:vAtt,stud:vStud,mat:vMat,rep:vRep,rem:vRem,set:vSet,
    sDash:sDash,sUp:sUp,sAll:vLessons,sMat:sMat,sMCQ:sMCQ,sRem:sRem,sSet:sSet,sLogbook:sLogbook};
  var f=fns[state.view];if(f)f();
}

var _tmpAnswers={};
var _curLesson="";

function selectAns(qIdx,optIdx){_tmpAnswers[qIdx]=optIdx;}

function submitQuiz(topic,answers){
  var mcq=MCQ[topic];if(!mcq)return null;
  var roll=state.studentRoll;
  if(!roll){alert("Login as student first");return null;}
  var correct=0;
  for(var i=0;i<mcq.length;i++){if(answers[i]===mcq[i].a)correct++;}
  state.quizResults[roll]=state.quizResults[roll]||{};
  state.quizResults[roll][topic]={answers:answers,score:correct,total:mcq.length,date:today(),time:nowTime()};
  save();
  return state.quizResults[roll][topic];
}
function doSubmitQuiz(topic){
  var mcq=MCQ[topic];if(!mcq)return;
  var answers=[];
  for(var i=0;i<mcq.length;i++){
    if(_tmpAnswers[i]===undefined){alert("Please answer Q"+(i+1)+" before submitting");return;}
    answers.push(_tmpAnswers[i]);
  }
  var result=submitQuiz(topic,answers);
  _tmpAnswers={};
  if(result){
    var pct=Math.round(result.score/result.total*100);
    alert("✅ Submitted!\nScore: "+result.score+"/"+result.total+" ("+pct+"%)\n"+(pct<50?"⚠️ Below 50% - Remedial recommended":"Good work!"));
    if(_curLesson)openLessonS(_curLesson);else render();
  }
}
function getQuizResult(roll,topic){return state.quizResults[roll]&&state.quizResults[roll][topic];}
function resetQuiz(topic){
  var roll=state.studentRoll;if(!roll)return;
  if(state.quizResults[roll]&&state.quizResults[roll][topic]){
    if(confirm("Reset your quiz attempt for this topic?")){delete state.quizResults[roll][topic];_tmpAnswers={};save();render();}
  }
}

function submitFeedback(topic,rating,comment){
  var roll=state.studentRoll;if(!roll){alert("Login as student first");return;}
  state.feedback[roll]=state.feedback[roll]||{};
  state.feedback[roll][topic]={rating:rating,comment:comment||"",date:today()};
  save();
}
function getFeedback(roll,topic){return state.feedback[roll]&&state.feedback[roll][topic];}

function addRemedial(date,time,topic,students,notes){
  state.remedials.push({id:"R"+Date.now(),date:date,time:time,topic:topic,
    topicName:getTopicName(topic)||topic,students:students,notes:notes||"",conducted:false});
  save();
}
function markRemedialConducted(id){
  for(var i=0;i<state.remedials.length;i++){if(state.remedials[i].id===id){state.remedials[i].conducted=true;break;}}
  save();
}
function deleteRemedial(id){state.remedials=state.remedials.filter(function(r){return r.id!==id;});save();}
function remedialsForStudent(roll){return state.remedials.filter(function(r){return r.students.indexOf(roll)>-1;});}

function mcqRenderView(mcq,answers,showFeedback){
  var h="";
  for(var i=0;i<mcq.length;i++){
    var q=mcq[i];var sel=answers?answers[i]:-1;
    h+="<div class='mcq'><div class='q'>Q"+(i+1)+". "+q.q+"</div>";
    for(var j=0;j<q.o.length;j++){
      var cls="opt";
      if(showFeedback){if(j===q.a)cls+=" correct";else if(j===sel&&sel!==q.a)cls+=" wrong";}
      h+="<span class='"+cls+"'>"+String.fromCharCode(65+j)+") "+q.o[j]+"</span>";
    }
    if(showFeedback)h+="<div class='exp'><strong>Ans: "+String.fromCharCode(65+q.a)+")</strong> "+q.e+"</div>";
    h+="</div>";
  }
  return h;
}
function mcqRenderTake(mcq,topic){
  var h="<div id='quizTake'>";
  for(var i=0;i<mcq.length;i++){
    var q=mcq[i];
    h+="<div class='mcq'><div class='q'>Q"+(i+1)+". "+q.q+"</div>";
    for(var j=0;j<q.o.length;j++){
      h+="<div class='opt'><label><input type='radio' name='q_"+topic+"_"+i+"' value='"+j+"' style='width:auto;margin-right:6px' onclick='selectAns("+i+","+j+")'> "+String.fromCharCode(65+j)+") "+q.o[j]+"</label></div>";
    }
    h+="</div>";
  }
  h+="<button class='btn ok' onclick=\"doSubmitQuiz('"+topic+"')\" style='margin-top:8px'>✅ Submit Quiz</button>";
  h+="<p style='font-size:10.5px;color:#888;margin-top:4px'>All questions must be answered before submitting.</p>";
  h+="</div>";
  return h;
}

function lpRender(lp,a){
  if(!lp)return "";
  var h="<div class='card'><h3>📖 Lesson Plan</h3>";
  h+="<table class='lp-table'>";
  h+="<tr><td>Topic</td><td>"+(lp.topic||a.title)+"</td></tr>";
  h+="<tr><td>Subtopic</td><td>"+(lp.sub||a.title)+"</td></tr>";
  h+="<tr><td>Date</td><td>"+a.date+"</td></tr>";
  h+="<tr><td>Time</td><td>"+a.slot+"</td></tr>";
  h+="<tr><td>PO</td><td>"+(lp.po||"-")+"</td></tr>";
  h+="<tr><td>CO</td><td>"+(lp.co||"-")+"</td></tr>";
  h+="<tr><td>LO</td><td>"+(lp.lo||"-")+"</td></tr>";
  h+="<tr><td>TL Method</td><td>"+(lp.tlm||"-")+"</td></tr>";
  h+="<tr><td>Teaching Aids</td><td>"+(lp.aids||"-")+"</td></tr>";
  h+="<tr><td>Assessment</td><td>"+(lp.assess||"-")+"</td></tr>";
  h+="</table>";
  if(lp.tl)h+="<div class='tl'><strong>Timeline:</strong> "+lp.tl+"</div>";
  if(lp.ex)h+="<div class='tl'><strong>Examples:</strong> "+lp.ex+"</div>";
  if(lp.ref)h+="<div class='tl'><strong>References:</strong> "+lp.ref+"</div>";
  if(lp.hw)h+="<div class='tl'><strong>Homework:</strong> "+lp.hw+"</div>";
  if(lp.aq&&lp.aq.length){
    h+="<div class='tl'><strong>Assessment Questions:</strong><ul style='margin-left:16px'>";
    for(var i=0;i<lp.aq.length;i++)h+="<li>"+lp.aq[i]+"</li>";
    h+="</ul></div>";
  }
  h+="</div>";
  return h;
}

var _fbRating=0;
function setFbRating(n){_fbRating=n;var s=document.querySelector(".stars");if(s)s.textContent="★".repeat(n)+"☆".repeat(5-n);}
function fbRender(topic){
  var roll=state.studentRoll;
  var existing=getFeedback(roll,topic);
  var h="<div class='card'><h3>📝 Session Feedback</h3>";
  if(existing){
    h+="<p><strong>Your rating:</strong> "+"★".repeat(existing.rating)+"☆".repeat(5-existing.rating)+" <span style='color:#888;font-size:11px'>(submitted "+existing.date+")</span></p>";
    if(existing.comment)h+="<p><em>\""+existing.comment+"\"</em></p>";
    h+="<button class='btn sec sm' onclick=\"editFeedback('"+topic+"')\">Edit Feedback</button>";
  } else {
    h+="<label>Rate this session:</label>";
    h+="<div class='stars'>☆☆☆☆☆</div>";
    h+="<div style='margin-top:4px'>";
    for(var i=1;i<=5;i++)h+="<button class='btn sm sec' onclick='setFbRating("+i+")'>"+i+"★</button>";
    h+="</div>";
    h+="<label style='margin-top:6px'>Comment (optional):</label>";
    h+="<textarea id='fbComment' rows='2' placeholder='Your feedback on this session...'></textarea>";
    h+="<button class='btn ok' onclick='saveFeedback(\""+topic+"\")'>Submit Feedback</button>";
  }
  h+="</div>";
  return h;
}
function saveFeedback(topic){
  if(!_fbRating){alert("Please select a rating");return;}
  var comment=document.getElementById("fbComment")?document.getElementById("fbComment").value:"";
  submitFeedback(topic,_fbRating,comment);
  _fbRating=0;
  alert("✅ Feedback saved");
  if(_curLesson)openLessonS(_curLesson);else render();
}
function editFeedback(topic){
  var roll=state.studentRoll;
  var existing=getFeedback(roll,topic);
  if(existing&&confirm("Edit your feedback for this topic?")){
    delete state.feedback[roll][topic];save();
    _curLesson?openLessonS(_curLesson):render();
  }
}