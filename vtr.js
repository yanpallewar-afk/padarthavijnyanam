function vRep(){
  var cond=Object.keys(state.sessions).filter(function(k){return state.sessions[k].conducted;}).map(function(k){return [k,state.sessions[k]];});
  cond.sort(function(a,b){return (a[1].date||"").localeCompare(b[1].date||"");});
  var h="<h2>Reports</h2>";
  h+="<div class='row' style='margin-bottom:8px'>";
  h+="<div class='card' style='text-align:center'><b style='font-size:16px;color:#1f4e79'>"+cond.length+"</b><div>Sessions</div></div>";
  h+="<div class='card' style='text-align:center'><b style='font-size:16px;color:#1f4e79'>"+state.students.length+"</b><div>Students</div></div>";
  h+="<div class='card' style='text-align:center'><b style='font-size:16px;color:#1f4e79'>"+Object.keys(state.quizResults).length+"</b><div>Quiz Attempts</div></div>";
  h+="</div>";
  h+="<div class='row' style='margin-bottom:8px'>";
  h+="<button class='btn sm' onclick=\"nav('rep')\">Session Log</button>";
  h+="<button class='btn sm sec' onclick=\"renderMCQReport()\">MCQ Results</button>";
  h+="<button class='btn sm sec' onclick=\"renderLogbookReport()\">📔 Logbooks</button>";
  h+="<button class='btn sm sec' onclick=\"renderFeedbackReport()\">Feedback</button>";
  h+="<button class='btn sm sec' onclick=\"renderAttReport()\">Attendance</button>";
  h+="</div>";
  h+="<div id='repBody'></div>";
  $("#app").innerHTML=h;
  renderSessionLog();
}
function renderSessionLog(){
  var cond=Object.keys(state.sessions).filter(function(k){return state.sessions[k].conducted;}).map(function(k){return [k,state.sessions[k]];});
  cond.sort(function(a,b){return (a[1].date||"").localeCompare(b[1].date||"");});
  var h="<div class='card'><h3>Session Log ("+cond.length+")</h3>";
  h+="<button class='btn sm' onclick='expSess()'>Download CSV</button>";
  h+="<table><thead><tr><th>Date</th><th>Lecture</th><th>Time</th><th>P</th><th>A</th></tr></thead><tbody>";
  for(var i=0;i<cond.length;i++){
    var id=cond[i][0],s=cond[i][1];
    h+="<tr><td>"+(s.date||"-")+"</td><td>"+id+"</td><td>"+(s.time||"-")+"</td><td>"+(s.attended?s.attended.length:0)+"</td><td>"+(s.absent?s.absent.length:0)+"</td></tr>";
  }
  h+="</tbody></table></div>";
  $("#repBody").innerHTML=h;
}
function renderAttReport(){
  var h="<div class='card'><h3>Attendance Summary</h3>";
  h+="<button class='btn sm' onclick='expAtt()'>Download CSV</button>";
  h+="<table><thead><tr><th>Roll</th><th>Name</th><th>P</th><th>T</th><th>%</th></tr></thead><tbody>";
  for(var i=0;i<state.students.length;i++){
    var st=state.students[i];var p=0,t=0;
    var sk=Object.keys(state.sessions);
    for(var j=0;j<sk.length;j++){
      var s=state.sessions[sk[j]];
      if(s.attended&&s.attended.indexOf(st.roll)>-1){p++;t++;}
      else if(s.absent&&s.absent.indexOf(st.roll)>-1)t++;
    }
    var pct=t?Math.round(p/t*100):0;
    var cls=pct>=75?"hi":(pct>=50?"med":"lo");
    h+="<tr><td>"+st.roll+"</td><td>"+st.name+"</td><td>"+p+"</td><td>"+t+"</td><td><span class='tag "+cls+"'>"+pct+"%</span></td></tr>";
  }
  h+="</tbody></table></div>";
  $("#repBody").innerHTML=h;
}
function renderMCQReport(){
  var topics=Object.keys(MCQ||{});
  var h="<div class='card'><h3>MCQ Results – By Topic</h3>";
  h+="<table><thead><tr><th>Topic</th><th>Attempts</th><th>Avg %</th><th>Below 50%</th></tr></thead><tbody>";
  for(var i=0;i<topics.length;i++){
    var t=topics[i];
    var att=0,totPct=0,below=0;
    Object.keys(state.quizResults).forEach(function(roll){
      var r=state.quizResults[roll][t];
      if(r){
        att++;
        var pct=Math.round(r.score/r.total*100);
        totPct+=pct;
        if(pct<50)below++;
      }
    });
    var avg=att?Math.round(totPct/att):0;
    h+="<tr><td>"+t+"</td><td>"+att+"</td><td>"+avg+"%</td><td>"+below+"</td></tr>";
  }
  h+="</tbody></table></div>";
  h+="<div class='card'><h3>MCQ Results – By Student</h3>";
  h+="<button class='btn sm' onclick='expQuiz()'>Download CSV</button>";
  h+="<table><thead><tr><th>Roll</th><th>Name</th><th>Topics</th><th>Avg %</th><th>Status</th></tr></thead><tbody>";
  var studentRows=[];
  Object.keys(state.students).forEach(function(i){
    var st=state.students[i];
    var results=state.quizResults[st.roll]||{};
    var count=Object.keys(results).length;
    var totPct=0;
    Object.keys(results).forEach(function(t){totPct+=Math.round(results[t].score/results[t].total*100);});
    var avg=count?Math.round(totPct/count):0;
    var cls=avg>=75?"hi":(avg>=50?"med":"lo");
    var status=avg<50?"⚠️ Remedial":"✅ OK";
    studentRows.push({roll:st.roll,name:st.name,count:count,avg:avg,cls:cls,status:status});
  });
  studentRows.forEach(function(r){
    h+="<tr><td>"+r.roll+"</td><td>"+r.name+"</td><td>"+r.count+"</td><td>"+r.avg+"%</td><td>"+r.status+"</td></tr>";
  });
  h+="</tbody></table></div>";
  h+="<div class='card'><h3>Detailed View</h3><p style='font-size:11px'>Click any student to see per-topic breakdown</p>";
  studentRows.forEach(function(r){
    h+="<details><summary>"+r.roll+" - "+r.name+" ("+r.avg+"%)</summary>";
    var results=state.quizResults[r.roll]||{};
    h+="<table style='margin-top:4px'><thead><tr><th>Topic</th><th>Score</th><th>%</th><th>Date</th></tr></thead><tbody>";
    Object.keys(results).forEach(function(t){
      var x=results[t];var pct=Math.round(x.score/x.total*100);
      h+="<tr><td>"+t+"</td><td>"+x.score+"/"+x.total+"</td><td>"+pct+"%</td><td>"+x.date+"</td></tr>";
    });
    h+="</tbody></table></details>";
  });
  h+="</div>";
  $("#repBody").innerHTML=h;
}
function renderFeedbackReport(){
  var h="<div class='card'><h3>Feedback Summary – By Topic</h3>";
  h+="<table><thead><tr><th>Topic</th><th>Responses</th><th>Avg Rating</th></tr></thead><tbody>";
  var topics=Object.keys(PPT||{});
  for(var i=0;i<topics.length;i++){
    var t=topics[i];
    var count=0,sum=0;
    Object.keys(state.feedback).forEach(function(roll){
      if(state.feedback[roll][t]){count++;sum+=state.feedback[roll][t].rating;}
    });
    var avg=count?(sum/count).toFixed(1):"-";
    h+="<tr><td>"+t+"</td><td>"+count+"</td><td>"+(count?"★ "+avg:"-")+"</td></tr>";
  }
  h+="</tbody></table></div>";
  h+="<div class='card'><h3>All Feedback Comments</h3>";
  var comments=[];
  Object.keys(state.feedback).forEach(function(roll){
    Object.keys(state.feedback[roll]).forEach(function(t){
      var fb=state.feedback[roll][t];
      if(fb.comment)comments.push({roll:roll,topic:t,fb:fb});
    });
  });
  if(comments.length){
    comments.forEach(function(c){
      var st=state.students.find(function(s){return s.roll===c.roll;});
      h+="<div style='padding:6px 0;border-bottom:1px solid #eee;font-size:12px'>";
      h+="<strong>"+c.roll+(st?" - "+st.name:"")+"</strong> | Topic: "+c.topic+" | "+"★".repeat(c.fb.rating)+"☆".repeat(5-c.fb.rating)+" <span style='color:#888'>("+c.fb.date+")</span>";
      h+="<div style='margin-top:2px'><em>\""+c.fb.comment+"\"</em></div>";
      h+="</div>";
    });
  } else h+="<p style='font-size:12px;color:#888'>No comments yet.</p>";
  h+="</div>";
  $("#repBody").innerHTML=h;
}
function expSess(){
  var c="Date,Lecture,Time,P,A,Notes\n";
  Object.keys(state.sessions).forEach(function(id){
    var s=state.sessions[id];if(!s.conducted)return;
    c+='"'+s.date+'","'+id+'","'+s.time+'","'+(s.attended?s.attended.length:0)+'","'+(s.absent?s.absent.length:0)+'","'+(s.notes||"").replace(/"/g,'""')+'"\n';
  });
  dl("sessions.csv",c);
}
function expAtt(){
  var c="Roll,Name,P,T,Percentage\n";
  state.students.forEach(function(st){
    var p=0,t=0;
    Object.keys(state.sessions).forEach(function(k){
      var s=state.sessions[k];
      if(s.attended&&s.attended.indexOf(st.roll)>-1){p++;t++;}
      else if(s.absent&&s.absent.indexOf(st.roll)>-1)t++;
    });
    c+='"'+st.roll+'","'+st.name+'","'+p+'","'+t+'","'+(t?Math.round(p/t*100):0)+'%"\n';
  });
  dl("attendance.csv",c);
}
function expQuiz(){
  var c="Roll,Name,Topic,Score,Total,%,Date,Time\n";
  Object.keys(state.quizResults).forEach(function(roll){
    var st=state.students.find(function(s){return s.roll===roll;});
    var name=st?st.name:"Unknown";
    Object.keys(state.quizResults[roll]).forEach(function(t){
      var r=state.quizResults[roll][t];var pct=Math.round(r.score/r.total*100);
      c+='"'+roll+'","'+name+'","'+t+'","'+r.score+'","'+r.total+'","'+pct+'%","'+r.date+'","'+r.time+'"\n';
    });
  });
  dl("quiz_results.csv",c);
}
function dl(name,content){
  var b=new Blob([content],{type:"text/csv"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download=name;a.click();
}

function vRem(){
  var h="<h2>Remedial Sessions ("+state.remedials.length+")</h2>";
  h+="<div class='card'><h3>Add Remedial Session</h3>";
  h+="<div class='row'>";
  h+="<div><label>Date</label><input type='date' id='rmDate'></div>";
  h+="<div><label>Time</label><input type='time' id='rmTime' value='14:00'></div>";
  h+="<div><label>Topic</label><select id='rmTopic'><option value=''>-- Select --</option>";
  var topics=Object.keys(PPT||{});
  for(var i=0;i<topics.length;i++)h+="<option value='"+topics[i]+"'>"+topics[i]+" - "+PPT[topics[i]].t+"</option>";
  h+="</select></div></div>";
  h+="<label style='margin-top:6px'>Students (comma separated roll numbers):</label>";
  h+="<input id='rmStudents' placeholder='e.g., 1,5,8'>";
  h+="<label>Notes</label><input id='rmNotes' placeholder='Focus areas, strategy'>";
  h+="<button class='btn ok' onclick='saveRemedial()'>+ Add Remedial Session</button>";
  h+="</div>";
  if(state.remedials.length){
    h+="<h3>Existing Remedial Sessions</h3>";
    var rems=state.remedials.slice().sort(function(a,b){return a.date<b.date?-1:1;});
    for(var i=0;i<rems.length;i++){
      var r=rems[i];
      h+="<div class='card'><div style='display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px'>";
      h+="<div><strong>"+r.date+" "+r.time+" - "+r.topicName+"</strong>";
      if(r.conducted)h+=" <span class='tag done'>Conducted</span>";
      h+="<div style='font-size:11px;color:#666'>Students: "+r.students.join(", ")+"</div>";
      if(r.notes)h+="<div style='font-size:11px;color:#555'>Notes: "+r.notes+"</div>";
      h+="</div><div>";
      if(!r.conducted)h+="<button class='btn ok sm' onclick=\"markRem('"+r.id+"')\">Mark Conducted</button>";
      h+="<button class='btn dan sm' onclick=\"if(confirm('Delete?')){deleteRemedial('"+r.id+"');vRem();}\">Delete</button>";
      h+="</div></div></div>";
    }
  } else h+="<div class='empty'>No remedial sessions yet</div>";
  $("#app").innerHTML=h;
}
function saveRemedial(){
  var date=$("#rmDate").value,time=$("#rmTime").value,topic=$("#rmTopic").value;
  var students=$("#rmStudents").value.split(",").map(function(s){return s.trim();}).filter(function(s){return s;});
  var notes=$("#rmNotes").value.trim();
  if(!date||!time||!topic||!students.length){alert("Fill all required fields");return;}
  addRemedial(date,time,topic,students,notes);
  alert("✅ Remedial session added");
  vRem();
}
function markRem(id){markRemedialConducted(id);vRem();}

function vSet(){
  var h="<h2>Settings (Teacher)</h2>";
  h+="<div class='card'><h3>🔐 Change Password</h3>";
  h+="<label>Current Password</label><input type='password' id='pwCur'>";
  h+="<label>New Password</label><input type='password' id='pwNew'>";
  h+="<label>Confirm New Password</label><input type='password' id='pwCon'>";
  h+="<button class='btn' onclick='changePw()'>Change Password</button>";
  h+="<p style='font-size:10.5px;color:#888;margin-top:4px'>Current default: admin123</p></div>";
  h+="<div class='card'><h3>Backup</h3>";
  h+="<button class='btn' onclick='expBk()'>Download Backup (JSON)</button>";
  h+="<label style='margin-top:6px'>Restore</label><input type='file' id='rF' accept='.json'>";
  h+="<button class='btn dan sm' onclick='resBk()'>Restore</button></div>";
  h+="<div class='card'><h3>Reset</h3><button class='btn dan' onclick=\"if(confirm('Delete ALL data?')){localStorage.removeItem('PV_ATP_V3');location.reload();}\">Clear All Data</button></div>";
  $("#app").innerHTML=h;
}
function changePw(){
  var cur=$("#pwCur").value,newPw=$("#pwNew").value,con=$("#pwCon").value;
  if(cur!==state.teacherPassword){alert("Current password wrong");return;}
  if(!newPw||newPw.length<4){alert("New password must be at least 4 characters");return;}
  if(newPw!==con){alert("Passwords don't match");return;}
  state.teacherPassword=newPw;save();
  alert("✅ Password changed");
  $("#pwCur").value="";$("#pwNew").value="";$("#pwCon").value="";
}
function expBk(){
  var b=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download="padartha_backup_"+today()+".json";a.click();
}
function resBk(){
  var f=$("#rF").files[0];if(!f)return alert("Choose file");
  var r=new FileReader();
  r.onload=function(e){
    try{state=Object.assign(state,JSON.parse(e.target.result));save();alert("Restored");render();}
    catch(x){alert("Invalid");}
  };
  r.readAsText(f);
}