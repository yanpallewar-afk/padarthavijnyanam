function sDash(){
  var t=today();
  var todays=ALL_ATP.filter(function(a){return a.date===t;});
  var next3=ALL_ATP.filter(function(a){return a.date>t;}).slice(0,3);
  var h="<h2>🎓 Welcome"+(state.studentRoll?" Roll "+state.studentRoll:"")+"</h2>";
  h+="<h3>📅 Today ("+t+")</h3>";
  if(todays.length)for(var i=0;i<todays.length;i++)h+=expandedCard(todays[i],true);
  else h+="<div class='empty'>No class today</div>";
  h+="<h3>⏭️ Next 3 classes</h3>";
  if(next3.length)for(var i=0;i<next3.length;i++)h+=expandedCard(next3[i],false);
  else h+="<div class='empty'>No upcoming</div>";
  $("#app").innerHTML=h;
}
function sUp(){
  var t=today();
  var up=ALL_ATP.filter(function(a){return a.date>=t;});
  var h="<h2>📅 Upcoming ("+up.length+")</h2>";
  h+="<p style='font-size:11px;color:#666;margin-bottom:6px'>Click any session for lesson plan, PPT, and quiz</p>";
  if(up.length)for(var i=0;i<up.length;i++)h+=card(up[i]);
  else h+="<div class='empty'>None</div>";
  $("#app").innerHTML=h;
}
function sMat(){
  var mats=state.materials;
  var h="<h2>📎 Study Material ("+mats.length+")</h2>";
  h+="<div class='card'><h3>Import from Teacher</h3><p style='font-size:11px;color:#666'>Import teacher's backup JSON to see materials</p><input type='file' id='mf' accept='.json' onchange='importS(this)'></div>";
  if(mats.length){
    for(var i=0;i<mats.length;i++){
      var m=mats[i];
      h+="<div class='list-item'><div class='info'><div class='title'>"+m.title+"</div><div class='sub'>"+m.type+" | "+m.lectureId+"</div></div>"+(m.url?"<a class='btn ok sm' href='"+m.url+"' target='_blank' rel='noopener'>Open</a>":"")+"</div>";
    }
  }
  $("#app").innerHTML=h;
}
function importS(input){
  var f=input.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(e){
    try{
      var d=JSON.parse(e.target.result);
      if(d.materials){state.materials=d.materials;save();alert("Imported "+d.materials.length+" materials");sMat();}
      else alert("No materials in file");
    }catch(x){alert("Invalid JSON");}
  };
  r.readAsText(f);
}
function sMCQ(){
  var topics=typeof MCQ!=="undefined"?Object.keys(MCQ):[];
  var h="<h2>📝 Quiz Practice & Assessment</h2>";
  h+="<p style='font-size:11px;color:#666;margin-bottom:6px'>Attempt quizzes to test your learning. Results reflect in teacher reports.</p>";
  h+="<div class='card' style='font-size:11.5px'>";
  h+="<strong>Roll: "+state.studentRoll+"</strong> | ";
  h+="<span id='quizProgress'>Calculating...</span>";
  h+="</div>";
  for(var i=0;i<topics.length;i++){
    var t=topics[i];var mcq=MCQ[t];
    var r=getQuizResult(state.studentRoll,t);
    var pn=PPT[t]?PPT[t].t:t;
    var statusTag="";
    if(r){
      var pct=Math.round(r.score/r.total*100);
      var cls=pct>=75?"hi":(pct>=50?"med":"lo");
      statusTag="<span class='tag "+cls+"'>"+r.score+"/"+r.total+" ("+pct+"%)</span>";
    } else {
      statusTag="<span class='tag pend'>Not attempted</span>";
    }
    h+="<div class='list-item' onclick=\"sMCQT('"+t+"')\"><div class='info'><div class='title'>"+pn+"</div><div class='sub'>"+mcq.length+" questions</div></div>"+statusTag+"</div>";
  }
  $("#app").innerHTML=h;
  var totalAttempted=0,totalCorrect=0,totalQ=0;
  Object.keys(MCQ).forEach(function(t){
    totalQ+=MCQ[t].length;
    var r=getQuizResult(state.studentRoll,t);
    if(r){totalAttempted+=r.total;totalCorrect+=r.score;}
  });
  var pct=totalAttempted?Math.round(totalCorrect/totalAttempted*100):0;
  var el=document.getElementById("quizProgress");
  if(el)el.innerHTML="Attempted: "+totalAttempted+"/"+totalQ+" | Correct: "+totalCorrect+" | Overall: "+pct+"%";
}
function sMCQT(t){
  var mcq=MCQ[t];if(!mcq)return;
  var r=getQuizResult(state.studentRoll,t);
  var h="<button class='btn sec sm' onclick=\"nav('sMCQ')\">&larr; Back</button>";
  h+="<div class='card' style='margin-top:6px'><h3>"+(PPT[t]?PPT[t].t:t)+"</h3>";
  if(r){
    var pct=Math.round(r.score/r.total*100);
    var cls=pct>=75?"hi":(pct>=50?"med":"lo");
    h+="<div style='margin-top:4px'>Score: <strong>"+r.score+"/"+r.total+"</strong> <span class='tag "+cls+"'>"+pct+"%</span> | "+r.date+" at "+r.time+"</div>";
    h+="<button class='btn sm sec' onclick=\"resetQuiz('"+t+"')\" style='margin-top:5px'>Retake Quiz</button>";
  }
  h+="</div>";
  if(r){
    h+="<div class='card'><h3>Your Answers</h3>"+mcqRenderView(mcq,r.answers,true)+"</div>";
  } else {
    h+="<div class='card'><h3>Take Quiz</h3>"+mcqRenderTake(mcq,t)+"</div>";
  }
  $("#app").innerHTML=h;
}
function sRem(){
  var roll=state.studentRoll;
  var rems=remedialsForStudent(roll);
  var h="<h2>📚 My Remedial Sessions ("+rems.length+")</h2>";
  if(!rems.length){
    h+="<div class='empty'>No remedial sessions assigned. Keep up the good work!</div>";
  } else {
    h+="<p style='font-size:11px;color:#666;margin-bottom:6px'>Sessions scheduled for you by your teacher</p>";
    rems.sort(function(a,b){return a.date<b.date?-1:1;});
    for(var i=0;i<rems.length;i++){
      var r=rems[i];
      h+="<div class='card'>";
      h+="<div style='font-size:13px;font-weight:700;color:#1f4e79'>"+r.date+" at "+r.time+"</div>";
      h+="<div style='margin-top:3px'>Topic: <strong>"+r.topicName+"</strong> ("+r.topic+")</div>";
      if(r.notes)h+="<div style='font-size:11.5px;color:#555;margin-top:3px'>Notes: "+r.notes+"</div>";
      if(r.conducted)h+="<div style='margin-top:3px'><span class='tag done'>Completed</span></div>";
      else h+="<div style='margin-top:3px'><span class='tag pend'>Scheduled</span></div>";
      h+="</div>";
    }
  }
  $("#app").innerHTML=h;
}
function openLessonS(id){
  var a=ATP[id];
  _curLesson=id;
  var lp=getLP(id);var ppt=getPPT(id);var mcq=getMCQ(id);var topic=topicOf(id);
  var mats=state.materials.filter(function(m){return m.lectureId===id;});
  var h="<button class='btn sec sm' onclick=\"nav('"+state.view+"')\">&larr; Back</button>";
  h+="<div class='card' style='margin-top:6px'><h3>"+id+" - "+a.title+"</h3>";
  h+="<div style='font-size:11px;color:#666'><span class='tag "+a.type+"'>"+a.type+"</span> <span class='tag "+a.paper+"'>Paper "+a.paper+"</span> "+a.date+" | "+a.slot+"</div>";
  h+="<button class='btn sm' onclick='window.print()'>🖨️ Print</button></div>";
  h+=lpRender(lp,a);
  if(ppt){
    h+="<div class='card'><h3>📊 PPT Outline - "+ppt.t+"</h3>";
    for(var i=0;i<ppt.s.length;i++){
      var sl=ppt.s[i];
      h+="<div class='slide'><div class='st'>Slide "+(i+1)+": "+sl.t+"</div><ul>";
      for(var j=0;j<sl.b.length;j++)h+="<li>"+sl.b[j]+"</li>";
      h+="</ul></div>";
    }
    h+="</div>";
  }
  if(mcq&&mcq.length&&topic){
    var r=getQuizResult(state.studentRoll,topic);
    h+="<div class='card'><h3>📝 MCQ Quiz ("+mcq.length+" Qs)</h3>";
    if(r){
      var pct=Math.round(r.score/r.total*100);
      var cls=pct>=75?"hi":(pct>=50?"med":"lo");
      h+="<div style='margin-bottom:5px'>Score: <strong>"+r.score+"/"+r.total+"</strong> <span class='tag "+cls+"'>"+pct+"%</span></div>";
      h+="<div style='margin-bottom:5px'>Submitted: "+r.date+" at "+r.time+"</div>";
      if(pct<50)h+="<div style='background:#fff3cd;padding:5px 8px;border-radius:4px;font-size:11.5px;margin-bottom:5px'>⚠️ Below 50% - consider remedial session. Check <em>Remedial</em> tab.</div>";
      h+=mcqRenderView(mcq,r.answers,true);
      h+="<button class='btn sec sm' onclick=\"resetQuiz('"+topic+"')\">Retake</button>";
    } else {
      h+="<p style='font-size:11.5px;color:#666'>Answer all questions then submit. Results saved for teacher reports.</p>";
      h+=mcqRenderTake(mcq,topic);
    }
    h+="</div>";
  }
  if(topic&&state.studentRoll){
    h+=fbRender(topic);
    h+=lbRenderForSession(id);
  }
  if(mats.length){
    h+="<div class='card'><h3>📎 Materials ("+mats.length+")</h3>";
    for(var i=0;i<mats.length;i++){
      var m=mats[i];
      h+="<div style='padding:4px 0;border-bottom:1px solid #eee;font-size:12px'><strong>"+m.type+":</strong> "+m.title+(m.url?" - <a href='"+m.url+"' target='_blank' rel='noopener'>Open</a>":"")+"</div>";
    }
    h+="</div>";
  }
  $("#app").innerHTML=h;
}
function sSet(){
  var roll=state.studentRoll;
  var h="<h2>⚙️ Settings</h2>";
  h+="<div class='card'><h3>My Roll Number</h3>";
  h+="<p>Current: <strong>"+roll+"</strong></p>";
  h+="<label>Change Roll Number</label><input id='newRoll' value='"+roll+"'>";
  h+="<button class='btn' onclick='changeRoll()'>Update Roll</button></div>";
  h+="<div class='card'><h3>📊 My Progress</h3>";
  var totalAttempted=0,totalCorrect=0,totalQ=0;
  Object.keys(MCQ||{}).forEach(function(t){
    totalQ+=MCQ[t].length;
    var r=getQuizResult(roll,t);
    if(r){totalAttempted+=r.total;totalCorrect+=r.score;}
  });
  var pct=totalAttempted?Math.round(totalCorrect/totalAttempted*100):0;
  h+="<p><strong>Quizzes Attempted:</strong> "+totalAttempted+" / "+totalQ+"</p>";
  h+="<p><strong>Correct Answers:</strong> "+totalCorrect+"</p>";
  h+="<p><strong>Overall Accuracy:</strong> "+pct+"%</p>";
  var topicsAttempted=Object.keys(state.quizResults[roll]||{}).length;
  h+="<p><strong>Topics Completed:</strong> "+topicsAttempted+" / "+Object.keys(MCQ||{}).length+"</p>";
  h+="</div>";
  h+="<div class='card'><h3>📝 My Feedback</h3>";
  var fbs=state.feedback[roll]||{};
  var fbsArr=Object.keys(fbs);
  if(fbsArr.length){
    fbsArr.forEach(function(t){
      var fb=fbs[t];
      h+="<div style='padding:4px 0;border-bottom:1px solid #eee;font-size:12px'>";
      h+="<strong>"+t+"</strong> | "+"★".repeat(fb.rating)+"☆".repeat(5-fb.rating)+" <span style='color:#888'>("+fb.date+")</span>";
      if(fb.comment)h+="<div><em>\""+fb.comment+"\"</em></div>";
      h+="</div>";
    });
  } else h+="<p style='font-size:11.5px;color:#888'>No feedback given yet.</p>";
  h+="</div>";
  h+="<div class='card'><h3>Import Materials</h3><p style='font-size:11px;color:#666'>Get materials from teacher's backup</p><input type='file' id='matFile' accept='.json' onchange='importS(this)'></div>";
  h+="<div class='card'><h3>Reset</h3><button class='btn dan sm' onclick=\"if(confirm('Clear ALL quiz progress?')){state.quizResults['"+roll+"']={};state.feedback['"+roll+"']={};save();alert('Cleared');render();}\">Clear My Progress</button></div>";
  $("#app").innerHTML=h;
}
function changeRoll(){
  var nr=$("#newRoll").value.trim();
  if(!nr)return alert("Enter roll number");
  state.studentRoll=nr;save();
  alert("Roll updated to "+nr);render();
}