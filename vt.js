function vDash(){
  var t=today();
  var todays=ALL_ATP.filter(function(a){return a.date===t;});
  var next=ALL_ATP.filter(function(a){return a.date>t;}).slice(0,1);
  var cond=Object.keys(state.sessions).filter(function(k){return state.sessions[k].conducted;}).length;
  var h="<h2>Dashboard – Teacher</h2><div class='row' style='margin-bottom:8px'>";
  h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#1f4e79'>"+ALL_ATP.length+"</b><div>Total</div></div>";
  h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#1f4e79'>"+cond+"</b><div>Conducted</div></div>";
  h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#1f4e79'>"+state.students.length+"</b><div>Students</div></div>";
  h+="<div class='card' style='text-align:center'><b style='font-size:18px;color:#1f4e79'>"+state.remedials.length+"</b><div>Remedials</div></div>";
  h+="</div><h3>Today ("+t+")</h3>";
  if(todays.length)for(var i=0;i<todays.length;i++)h+=expandedCard(todays[i],true);
  else h+="<div class='empty'>No class today</div>";
  h+="<h3>Next: "+(next.length?next[0].date:"-")+"</h3>";
  if(next.length)h+=expandedCard(next[0],false);
  $("#app").innerHTML=h;
}
function expandedCard(a,isToday){
  var s=state.sessions[a.id]||{};
  var h="<div class='card "+(isToday?"today-card":"next-card")+"'>";
  h+="<div style='display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap'>";
  h+="<div><strong style='font-size:13px;color:#1f4e79'>"+a.id+" - "+a.title+"</strong>";
  var doneTag=state.role==="teacher"?(s.conducted?"<span class='tag done'>Done</span>":"<span class='tag pend'>Pending</span>"):"";
  h+="<div style='font-size:10.5px;color:#666;margin-top:2px'>"+a.date+" | "+a.slot+" | Paper "+a.paper+" <span class='tag "+a.type+"'>"+a.type+"</span> "+doneTag+"</div></div>";
  var opener=state.role==="student"?"openLessonS":"openLesson";
  h+="<button class='btn ok sm' onclick=\""+opener+"('"+a.id+"')\">Open</button></div></div>";
  return h;
}
function card(a){
  var s=state.sessions[a.id];var done="";
  if(state.role==="teacher")done=s&&s.conducted?"<span class='tag done'>Done</span>":"<span class='tag pend'>Pending</span>";
  var opener=state.role==="student"?"openLessonS":"openLesson";
  return "<div class='list-item' onclick=\""+opener+"('"+a.id+"')\"><div class='info'><div class='title'>"+a.id+" - "+a.title+"</div><div class='sub'>"+a.date+" | "+a.slot+" | Paper "+a.paper+" <span class='tag "+a.type+"'>"+a.type+"</span> "+done+"</div></div></div>";
}
function vLessons(){
  var f=state.filter;var list=ALL_ATP;
  if(f.type)list=list.filter(function(a){return a.type===f.type;});
  if(f.paper)list=list.filter(function(a){return a.paper===f.paper;});
  if(f.from)list=list.filter(function(a){return a.date>=f.from;});
  if(f.to)list=list.filter(function(a){return a.date<=f.to;});
  var h="<h2>Lesson Plans ("+list.length+")</h2><div class='row' style='margin-bottom:6px'>";
  h+="<div><label>Type</label><select onchange=\"state.filter.type=this.value;render()\"><option value=''>All</option><option value='LH'"+(f.type==="LH"?" selected":"")+">LH</option><option value='NLH'"+(f.type==="NLH"?" selected":"")+">NLH</option></select></div>";
  h+="<div><label>Paper</label><select onchange=\"state.filter.paper=this.value;render()\"><option value=''>All</option><option value='I'"+(f.paper==="I"?" selected":"")+">Paper I</option><option value='II'"+(f.paper==="II"?" selected":"")+">Paper II</option></select></div>";
  h+="<div><label>From</label><input type='date' value='"+f.from+"' onchange=\"state.filter.from=this.value;render()\"></div>";
  h+="<div><label>To</label><input type='date' value='"+f.to+"' onchange=\"state.filter.to=this.value;render()\"></div></div>";
  if(list.length)for(var i=0;i<list.length;i++)h+=card(list[i]);else h+="<div class='empty'>No match</div>";
  $("#app").innerHTML=h;
}
function openLesson(id){
  var a=ATP[id];var s=state.sessions[id]||{attended:[],absent:[],notes:"",conducted:false};
  var lp=getLP(id);var ppt=getPPT(id);var mcq=getMCQ(id);var topic=topicOf(id);
  var mats=state.materials.filter(function(m){return m.lectureId===id;});
  var h="<button class='btn sec sm' onclick=\"nav('lessons')\">&larr; Back</button>";
  h+="<div class='card' style='margin-top:6px'><h3>"+id+" - "+a.title+"</h3>";
  h+="<div style='font-size:11px;color:#666'><span class='tag "+a.type+"'>"+a.type+"</span> <span class='tag "+a.paper+"'>Paper "+a.paper+"</span> "+a.date+" | "+a.slot+"</div>";
  h+="<div style='margin-top:5px'><button class='btn ok sm' onclick=\"markCond('"+id+"')\">"+(s.conducted?"Update":"Mark Conducted")+"</button>";
  h+="<button class='btn sm' onclick=\"openAtt('"+id+"')\">Attendance P:"+(s.attended?s.attended.length:0)+" A:"+(s.absent?s.absent.length:0)+"</button></div></div>";
  h+=lpRender(lp,a);
  if(ppt){
    h+="<div class='card'><h3>PPT Outline - "+ppt.t+"</h3>";
    for(var i=0;i<ppt.s.length;i++){
      var sl=ppt.s[i];
      h+="<div class='slide'><div class='st'>Slide "+(i+1)+": "+sl.t+"</div><ul>";
      for(var j=0;j<sl.b.length;j++)h+="<li>"+sl.b[j]+"</li>";
      h+="</ul></div>";
    }
    h+="</div>";
  }
  if(mcq&&mcq.length){
    h+="<div class='card'><h3>MCQ Quiz ("+mcq.length+" Qs)</h3>";
    h+="<p style='font-size:11px;color:#666'>View mode - answers and explanations shown.</p>";
    h+=mcqRenderView(mcq,null,true);
    h+="</div>";
  }
  if(topic){
    var fbs=[];
    Object.keys(state.feedback||{}).forEach(function(roll){
      if(state.feedback[roll][topic])fbs.push({roll:roll,fb:state.feedback[roll][topic]});
    });
    if(fbs.length){
      h+="<div class='card'><h3>📝 Student Feedback ("+fbs.length+")</h3>";
      for(var i=0;i<fbs.length;i++){
        var st=state.students.find(function(s){return s.roll===fbs[i].roll;});
        h+="<div style='padding:5px 0;border-bottom:1px solid #eee;font-size:12px'>";
        h+="<strong>"+fbs[i].roll+(st?" - "+st.name:"")+":</strong> "+"★".repeat(fbs[i].fb.rating)+"☆".repeat(5-fbs[i].fb.rating);
        if(fbs[i].fb.comment)h+=" <em>\""+fbs[i].fb.comment+"\"</em>";
        h+=" <span style='color:#888;font-size:10.5px'>("+fbs[i].fb.date+")</span></div>";
      }
      h+="</div>";
    }
  }
  h+="<div class='card'><h3>Notes</h3><textarea id='notesBox' rows='3'>"+(s.notes||"")+"</textarea><button class='btn sm' onclick=\"saveNotes('"+id+"')\">Save Notes</button></div>";
  h+="<div class='card'><h3>Materials ("+mats.length+")</h3>";
  if(mats.length){
    for(var i=0;i<mats.length;i++){
      var m=mats[i];
      h+="<div style='padding:4px 0;border-bottom:1px solid #eee;font-size:12px'><strong>"+m.type+":</strong> "+m.title+(m.url?" - <a href='"+m.url+"' target='_blank' rel='noopener'>Open</a>":"")+" <button class='btn dan sm' onclick=\"delMat('"+m.id+"')\">x</button></div>";
    }
  } else h+="<p style='font-size:11px;color:#888'>No materials</p>";
  h+="<button class='btn sm' onclick=\"openAddMat('"+id+"')\">+ Add Material</button></div>";
  $("#app").innerHTML=h;
}
function markCond(id){
  if(!state.sessions[id])state.sessions[id]={attended:[],absent:[],notes:"",conducted:false};
  state.sessions[id].conducted=true;state.sessions[id].date=today();state.sessions[id].time=nowTime();
  save();openLesson(id);
}
function saveNotes(id){
  if(!state.sessions[id])state.sessions[id]={attended:[],absent:[],notes:"",conducted:false};
  state.sessions[id].notes=$("#notesBox").value;save();alert("Saved");
}

function vAtt(){
  var dates=[];var seen={};
  for(var i=0;i<ALL_ATP.length;i++){if(!seen[ALL_ATP[i].date]){seen[ALL_ATP[i].date]=1;dates.push(ALL_ATP[i].date);}}
  dates.sort();
  var h="<h2>Attendance</h2><label>Select date</label><select id='attDate' onchange='showAttDate(this.value)'><option value=''>-- Select --</option>";
  for(var i=0;i<dates.length;i++)h+="<option value='"+dates[i]+"'>"+dates[i]+"</option>";
  h+="</select><div id='attList' style='margin-top:8px'></div>";
  $("#app").innerHTML=h;
}
function showAttDate(d){
  if(!d){$("#attList").innerHTML="";return;}
  var list=ALL_ATP.filter(function(a){return a.date===d;});
  var h="";
  for(var i=0;i<list.length;i++){
    var a=list[i];var s=state.sessions[a.id]||{};
    h+="<div class='list-item' onclick=\"openAtt('"+a.id+"')\"><div class='info'><div class='title'>"+a.id+" - "+a.title+"</div><div class='sub'>"+a.slot+" | "+a.type+" | P:"+(s.attended?s.attended.length:0)+" A:"+(s.absent?s.absent.length:0)+"</div></div></div>";
  }
  $("#attList").innerHTML=h||"<div class='empty'>No sessions</div>";
}
function openAtt(id){
  var a=ATP[id];var s=state.sessions[id]||{attended:[],absent:[]};
  var h="<button class='btn sec sm' onclick=\"nav('att')\">&larr; Back</button>";
  h+="<div class='card' style='margin-top:6px'><h3>"+id+" - "+a.title+"</h3><div style='font-size:11px;color:#666'>"+a.date+" | "+a.slot+" | "+a.type+"</div></div>";
  h+="<div class='card'><h3>Quick Mark</h3><label>Absent rolls (comma sep):</label><input id='absIn' placeholder='1,2,5'><button class='btn dan sm' onclick=\"quickAbs('"+id+"')\">Mark Absent</button><button class='btn ok sm' onclick=\"allPres('"+id+"')\">All Present</button></div>";
  h+="<div class='card'><h3>Students ("+state.students.length+")</h3>";
  if(state.students.length){
    for(var i=0;i<state.students.length;i++){
      var st=state.students[i];
      var isP=s.attended&&s.attended.indexOf(st.roll)>-1;
      var isA=s.absent&&s.absent.indexOf(st.roll)>-1;
      h+="<div style='display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid #eee'><span style='font-weight:700;width:50px;font-size:11.5px'>"+st.roll+"</span><span style='flex:1;font-size:12.5px'>"+st.name+"</span><button class='btn sm "+(isP?"ok":"sec")+"' onclick=\"tog('"+id+"','"+st.roll+"','P')\">P</button><button class='btn sm "+(isA?"dan":"sec")+"' onclick=\"tog('"+id+"','"+st.roll+"','A')\">A</button></div>";
    }
  } else h+="<div class='empty'>Add students first</div>";
  h+="</div><button class='btn' onclick=\"saveAtt('"+id+"')\">Save</button>";
  $("#app").innerHTML=h;
}
function tog(id,roll,type){
  if(!state.sessions[id])state.sessions[id]={attended:[],absent:[]};
  var s=state.sessions[id];
  if(type==="P"){if(s.attended.indexOf(roll)<0)s.attended.push(roll);s.absent=s.absent.filter(function(r){return r!==roll;});}
  else{if(s.absent.indexOf(roll)<0)s.absent.push(roll);s.attended=s.attended.filter(function(r){return r!==roll;});}
  save();openAtt(id);
}
function quickAbs(id){
  var v=$("#absIn").value.trim();if(!v)return;
  var rolls=v.split(",").map(function(x){return x.trim();}).filter(function(x){return x;});
  if(!state.sessions[id])state.sessions[id]={attended:[],absent:[]};
  var s=state.sessions[id];
  for(var i=0;i<rolls.length;i++){var r=rolls[i];if(s.absent.indexOf(r)<0)s.absent.push(r);s.attended=s.attended.filter(function(x){return x!==r;});}
  save();openAtt(id);
}
function allPres(id){
  if(!state.sessions[id])state.sessions[id]={attended:[],absent:[]};
  state.sessions[id].attended=state.students.map(function(s){return s.roll;});
  state.sessions[id].absent=[];save();openAtt(id);
}
function saveAtt(id){
  if(!state.sessions[id])state.sessions[id]={attended:[],absent:[]};
  if(!state.sessions[id].conducted){state.sessions[id].conducted=true;state.sessions[id].date=today();state.sessions[id].time=nowTime();}
  save();alert("Saved");openAtt(id);
}

function vStud(){
  var h="<h2>Students ("+state.students.length+")</h2>";
  h+="<div class='card'><label>Add Student</label><div class='row'><div style='flex:0 0 70px'><input id='nR' placeholder='Roll'></div><div><input id='nN' placeholder='Name'></div><div style='flex:0 0 auto'><button class='btn sm' onclick='addSt()'>+ Add</button></div></div></div>";
  h+="<div class='card'><label>Bulk Import (roll,name per line)</label><textarea id='bulk' rows='3'></textarea><button class='btn sm' onclick='bulkSt()'>Import</button></div>";
  for(var i=0;i<state.students.length;i++){
    var st=state.students[i];
    h+="<div style='display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid #eee'><span style='font-weight:700;width:50px;font-size:11.5px'>"+st.roll+"</span><span style='flex:1;font-size:12.5px'>"+st.name+"</span><button class='btn dan sm' onclick='delSt("+i+")'>Del</button></div>";
  }
  $("#app").innerHTML=h;
}
function addSt(){
  var r=$("#nR").value.trim(),n=$("#nN").value.trim();
  if(!r||!n)return alert("Enter roll and name");
  for(var i=0;i<state.students.length;i++)if(state.students[i].roll===r)return alert("Roll exists");
  state.students.push({roll:r,name:n});save();vStud();
}
function bulkSt(){
  var l=$("#bulk").value.split("\n").filter(function(x){return x.trim();});
  var c=0;
  for(var i=0;i<l.length;i++){
    var p=l[i].split(",");var r=p[0].trim();var n=p.slice(1).join(",").trim();
    if(!r||!n)continue;
    var ex=false;
    for(var j=0;j<state.students.length;j++)if(state.students[j].roll===r){ex=true;break;}
    if(!ex){state.students.push({roll:r,name:n});c++;}
  }
  save();alert("Added "+c);vStud();
}
function delSt(i){if(confirm("Delete?")){state.students.splice(i,1);save();vStud();}}

function vMat(){
  var h="<h2>Materials ("+state.materials.length+")</h2><button class='btn sm' onclick=\"openAddMat('')\">+ Add Material</button><div style='margin-top:6px'>";
  if(state.materials.length){
    for(var i=0;i<state.materials.length;i++){
      var m=state.materials[i];
      h+="<div class='list-item'><div class='info'><div class='title'>"+m.title+"</div><div class='sub'>"+m.type+" | "+(m.lectureId||"General")+(m.url?" - <a href='"+m.url+"' target='_blank' rel='noopener'>Open</a>":"")+"</div></div><button class='btn dan sm' onclick=\"delMat('"+m.id+"')\">x</button></div>";
    }
  } else h+="<div class='empty'>No materials yet</div>";
  h+="</div>";$("#app").innerHTML=h;
}
function openAddMat(lid){
  var back=lid?"openLesson('"+lid+"')":"nav('mat')";
  var h="<button class='btn sec sm' onclick=\""+back+"\">&larr; Back</button><div class='card' style='margin-top:6px'><h3>Add Material</h3><label>Title</label><input id='mT'><label>Type</label><select id='mY'><option>PPT</option><option>Video</option><option>PDF</option><option>Link</option><option>Notes</option></select><label>URL</label><input id='mU' placeholder='https://...'><label>Lecture ID</label><input id='mL' value='"+(lid||"")+"' placeholder='L10'><button class='btn' onclick='saveMat()'>Save</button></div>";
  $("#app").innerHTML=h;
}
function saveMat(){
  var t=$("#mT").value.trim(),y=$("#mY").value,u=$("#mU").value.trim(),l=$("#mL").value.trim();
  if(!t)return alert("Enter title");
  state.materials.push({id:"M-"+Date.now(),title:t,type:y,url:u,lectureId:l});
  save();if(l)openLesson(l);else vMat();
}
function delMat(id){if(confirm("Delete?")){state.materials=state.materials.filter(function(m){return m.id!==id;});save();vMat();}}