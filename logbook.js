/* ============ LOG BOOK FEATURE ============ */
var TOPIC_DOMAIN = {
  "P1T1": "Cognitive/Comprehension, Affective",
  "P1T2": "Cognitive/Comprehension",
  "P1T3": "Cognitive/Recall, Cognitive/Comprehension",
  "P1T4": "Cognitive/Recall, Cognitive/Comprehension",
  "P1T5": "Cognitive/Comprehension",
  "P1T6": "Cognitive/Comprehension, Affective",
  "P1T7": "Cognitive/Comprehension",
  "P1T8": "Cognitive/Comprehension",
  "P1T9": "Cognitive/Comprehension",
  "P2T1": "Cognitive/Comprehension, Psychomotor",
  "P2T2": "Cognitive/Comprehension, Affective",
  "P2T3": "Cognitive/Comprehension, Psychomotor",
  "P2T4": "Cognitive/Comprehension, Psychomotor",
  "P2T5": "Cognitive/Comprehension, Psychomotor",
  "P2T6": "Cognitive/Comprehension",
  "P2T7": "Cognitive/Comprehension, Affective"
};

function getLogbook(roll,sessionId){
  if(!state.logbooks)return null;
  if(!state.logbooks[roll])return null;
  return state.logbooks[roll][sessionId]||null;
}
function getLogbookEntries(roll){
  if(!state.logbooks||!state.logbooks[roll])return [];
  return Object.keys(state.logbooks[roll]).map(function(sid){
    var e=state.logbooks[roll][sid];
    return {sessionId:sid,achieved:e.achieved,reflection:e.reflection,date:e.date,time:e.time};
  });
}
function saveLogbookEntry(roll,sessionId,achieved,reflection){
  if(!state.logbooks)state.logbooks={};
  if(!state.logbooks[roll])state.logbooks[roll]={};
  state.logbooks[roll][sessionId]={
    achieved:achieved,reflection:reflection||"",date:today(),time:nowTime()
  };
  save();
}
function deleteLogbookEntry(roll,sessionId){
  if(!state.logbooks||!state.logbooks[roll])return;
  delete state.logbooks[roll][sessionId];save();
}
function getDomain(sessionId){
  var t=topicOf(sessionId);
  return TOPIC_DOMAIN[t]||"-";
}

function lbRenderForSession(sessionId){
  var roll=state.studentRoll;
  if(!roll)return "";
  var a=ATP[sessionId];if(!a)return "";
  var lp=getLP(sessionId);
  var existing=getLogbook(roll,sessionId);
  var h="<div class='card'><h3>📔 Student Log Book</h3>";
  h+="<table class='lp-table'>";
  h+="<tr><td>Topic</td><td>"+((lp&&lp.topic)||a.title)+"</td></tr>";
  h+="<tr><td>Subtopic</td><td>"+((lp&&lp.sub)||a.title)+"</td></tr>";
  h+="<tr><td>CO</td><td>"+((lp&&lp.co)||"-")+"</td></tr>";
  h+="<tr><td>PO</td><td>"+((lp&&lp.po)||"-")+"</td></tr>";
  h+="<tr><td>LO</td><td>"+((lp&&lp.lo)||"-")+"</td></tr>";
  h+="<tr><td>Domain</td><td>"+getDomain(sessionId)+"</td></tr>";
  h+="<tr><td>TL method used</td><td>"+((lp&&lp.tlm)||"-")+"</td></tr>";
  h+="</table>";
  if(existing){
    var badge=existing.achieved==="Yes"?"done":(existing.achieved==="Partially"?"pend":"lo");
    h+="<div style='margin-top:6px;padding:7px 10px;background:#f0f9f2;border-left:3px solid #198754;border-radius:4px'>";
    h+="<strong>Learning objectives achieved:</strong> <span class='tag "+badge+"'>"+existing.achieved+"</span>";
    h+="<div style='font-size:10.5px;color:#888;margin-top:2px'>Submitted: "+existing.date+" at "+existing.time+"</div>";
    if(existing.reflection){
      h+="<div style='margin-top:5px;font-size:11.5px'><em>\"<strong>My reflection:</strong> "+existing.reflection+"\"</em></div>";
    }
    h+="<button class='btn sec sm' onclick=\"lbEdit('"+sessionId+"')\" style='margin-top:6px'>✏️ Edit Entry</button>";
    h+="</div>";
  } else {
    h+="<label style='margin-top:6px'><strong>Learning objectives achieved? *</strong></label>";
    h+="<div style='display:flex;gap:8px;margin-bottom:6px;flex-wrap:wrap'>";
    h+="<label style='display:flex;align-items:center;gap:4px;flex:0 0 auto;cursor:pointer;font-weight:400'><input type='radio' name='lbAch' value='Yes' style='width:auto;margin:0'> ✅ Fully</label>";
    h+="<label style='display:flex;align-items:center;gap:4px;flex:0 0 auto;cursor:pointer;font-weight:400'><input type='radio' name='lbAch' value='Partially' style='width:auto;margin:0'> ⚠️ Partially</label>";
    h+="<label style='display:flex;align-items:center;gap:4px;flex:0 0 auto;cursor:pointer;font-weight:400'><input type='radio' name='lbAch' value='No' style='width:auto;margin:0'> ❌ Not yet</label>";
    h+="</div>";
    h+="<label>Reflection / Notes</label>";
    h+="<textarea id='lbRefl' rows='2' placeholder='e.g., Understood Ayu concept. Need to revise synonyms.'></textarea>";
    h+="<button class='btn ok' onclick=\"lbSubmit('"+sessionId+"')\">📔 Submit to Logbook</button>";
    h+="</div>";
  }
  h+="</div>";
  return h;
}

function lbSubmit(sessionId){
  var radio=document.querySelector('input[name="lbAch"]:checked');
  if(!radio){alert("Please select: Learning objectives achieved?");return;}
  var reflection=document.getElementById("lbRefl").value;
  saveLogbookEntry(state.studentRoll,sessionId,radio.value,reflection);
  alert("✅ Logbook entry saved!\n\nAchieved: "+radio.value);
  _curLesson=sessionId;
  openLessonS(sessionId);
}
function lbEdit(sessionId){
  if(!confirm("Edit your logbook entry?"))return;
  deleteLogbookEntry(state.studentRoll,sessionId);
  _curLesson=sessionId;
  openLessonS(sessionId);
}

function sLogbook(){
  var roll=state.studentRoll;
  var entries=getLogbookEntries(roll);
  var h="<h2>📔 My Log Book ("+entries.length+")</h2>";
  h+="<p style='font-size:11.5px;color:#666;margin-bottom:6px'>Your personal learning journal. Open any lesson, scroll down and add an entry.</p>";
  if(!entries.length){
    h+="<div class='card'><h3>No entries yet</h3>";
    h+="<p style='font-size:12px'>How to add your first logbook entry:</p>";
    h+="<ol style='font-size:12px;margin-left:18px;margin-top:4px'>";
    h+="<li>Go to <strong>Today</strong> or <strong>Lessons</strong> tab</li>";
    h+="<li>Click any session → <strong>Open</strong></li>";
    h+="<li>Scroll down to <strong>📔 Student Log Book</strong></li>";
    h+="<li>Select: Fully / Partially / Not yet, add reflection, submit</li>";
    h+="</ol></div>";
  } else {
    var yes=0,partial=0,no=0;
    entries.forEach(function(e){
      if(e.achieved==="Yes")yes++;
      else if(e.achieved==="Partially")partial++;
      else no++;
    });
    h+="<div class='row' style='margin-bottom:8px'>";
    h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#198754'>"+yes+"</b><div style='font-size:10.5px'>✅ Fully</div></div>";
    h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#fd7e14'>"+partial+"</b><div style='font-size:10.5px'>⚠️ Partially</div></div>";
    h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#dc3545'>"+no+"</b><div style='font-size:10.5px'>❌ Not yet</div></div>";
    h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#1f4e79'>"+entries.length+"</b><div style='font-size:10.5px'>Total</div></div>";
    h+="</div>";
    entries.sort(function(a,b){return (b.date||"").localeCompare(a.date||"");});
    for(var i=0;i<entries.length;i++){
      var e=entries[i];
      var a=ATP[e.sessionId];
      if(!a)continue;
      var badge=e.achieved==="Yes"?"done":(e.achieved==="Partially"?"pend":"lo");
      h+="<div class='card'>";
      h+="<div style='display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px'>";
      h+="<div><strong>"+e.sessionId+" - "+a.title+"</strong>";
      h+="<div style='font-size:10.5px;color:#666;margin-top:2px'>"+a.date+" | "+a.slot+" | <span class='tag "+a.type+"'>"+a.type+"</span> <span class='tag "+a.paper+"'>Paper "+a.paper+"</span></div>";
      h+="</div>";
      h+="<div><span class='tag "+badge+"'>"+e.achieved+"</span></div>";
      h+="</div>";
      if(e.reflection)h+="<div style='margin-top:5px;font-size:11.5px'><em>\"<strong>My reflection:</strong> "+e.reflection+"\"</em></div>";
      h+="<div style='font-size:10px;color:#888;margin-top:3px'>Submitted: "+e.date+" at "+e.time+"</div>";
      h+="<button class='btn sm' onclick=\"openLessonS('"+e.sessionId+"')\" style='margin-top:5px'>View / Edit Session</button>";
      h+="</div>";
    }
  }
  $("#app").innerHTML=h;
}

function renderLogbookReport(){
  var h="<div class='card'><h3>📔 Student Logbooks</h3>";
  h+="<p style='font-size:11.5px;color:#666'>Shows what students self-reported about achieving learning objectives.</p>";
  h+="<button class='btn sm' onclick='expLogbooks()'>Download CSV</button>";
  h+="<table><thead><tr><th>Roll</th><th>Name</th><th>Entries</th><th>✅ Yes</th><th>⚠️ Partial</th><th>❌ No</th><th>Status</th></tr></thead><tbody>";
  var hasAny=false;
  state.students.forEach(function(st){
    var lbs=state.logbooks&&state.logbooks[st.roll]||{};
    var keys=Object.keys(lbs);
    if(keys.length>0)hasAny=true;
    var y=0,p=0,n=0;
    keys.forEach(function(sid){
      if(lbs[sid].achieved==="Yes")y++;
      else if(lbs[sid].achieved==="Partially")p++;
      else n++;
    });
    var pct=keys.length?Math.round(y/keys.length*100):0;
    var cls=keys.length===0?"pend":(pct>=75?"hi":(pct>=50?"med":"lo"));
    var status=keys.length===0?"No entries":(pct>=75?"Good":(pct>=50?"Needs improvement":"⚠️ Needs support"));
    h+="<tr><td>"+st.roll+"</td><td>"+st.name+"</td><td>"+keys.length+"</td><td>"+y+"</td><td>"+p+"</td><td>"+n+"</td><td><span class='tag "+cls+"'>"+status+"</span></td></tr>";
  });
  h+="</tbody></table></div>";
  if(!hasAny){
    h+="<div class='card'><p style='font-size:12px;color:#666'>No logbook entries submitted by any student yet. Students need to add entries from each session.</p></div>";
  } else {
    h+="<div class='card'><h3>Per-Student Breakdown</h3>";
    state.students.forEach(function(st){
      var lbs=state.logbooks&&state.logbooks[st.roll]||{};
      var keys=Object.keys(lbs);
      if(keys.length===0)return;
      h+="<details><summary>"+st.roll+" - "+st.name+" ("+keys.length+" entries)</summary>";
      h+="<table style='margin-top:4px'><thead><tr><th>Session</th><th>Topic</th><th>Date</th><th>Achieved</th><th>Reflection</th></tr></thead><tbody>";
      keys.sort().forEach(function(sid){
        var e=lbs[sid];var a=ATP[sid];
        h+="<tr><td>"+sid+"</td><td style='font-size:10.5px'>"+(a?a.title:"-")+"</td><td>"+e.date+"</td><td>"+e.achieved+"</td><td style='font-size:10.5px'>"+(e.reflection||"-")+"</td></tr>";
      });
      h+="</tbody></table></details>";
    });
    h+="</div>";
    h+="<div class='card'><h3>Achievement by Topic</h3>";
    var topicData={};
    state.students.forEach(function(st){
      var lbs=state.logbooks&&state.logbooks[st.roll]||{};
      Object.keys(lbs).forEach(function(sid){
        var t=topicOf(sid);
        if(!t)return;
        if(!topicData[t])topicData[t]={y:0,p:0,n:0,students:{}};
        var e=lbs[sid];
        if(e.achieved==="Yes")topicData[t].y++;
        else if(e.achieved==="Partially")topicData[t].p++;
        else topicData[t].n++;
        topicData[t].students[st.roll]=true;
      });
    });
    h+="<table><thead><tr><th>Topic</th><th>Students</th><th>✅ Fully</th><th>⚠️ Partial</th><th>❌ Not yet</th><th>Achievement %</th></tr></thead><tbody>";
    Object.keys(topicData).sort().forEach(function(t){
      var d=topicData[t];
      var total=d.y+d.p+d.n;
      var pct=total?Math.round(d.y/total*100):0;
      var cls=pct>=75?"hi":(pct>=50?"med":"lo");
      h+="<tr><td>"+t+"</td><td>"+Object.keys(d.students).length+"</td><td>"+d.y+"</td><td>"+d.p+"</td><td>"+d.n+"</td><td><span class='tag "+cls+"'>"+pct+"%</span></td></tr>";
    });
    h+="</tbody></table></div>";
  }
  $("#repBody").innerHTML=h;
}

function expLogbooks(){
  var c="Roll,Name,Session,Topic,Date,Time,Achieved,Reflection\n";
  Object.keys(state.logbooks||{}).forEach(function(roll){
    var st=state.students.find(function(s){return s.roll===roll;});
    var name=st?st.name:"Unknown";
    Object.keys(state.logbooks[roll]).forEach(function(sid){
      var e=state.logbooks[roll][sid];var a=ATP[sid];
      c+='"'+roll+'","'+name+'","'+sid+'","'+(a?a.title.replace(/"/g,'""'):"")+'","'+e.date+'","'+e.time+'","'+e.achieved+'","'+(e.reflection||"").replace(/"/g,'""')+'"\n';
    });
  });
  dl("logbooks.csv",c);
}