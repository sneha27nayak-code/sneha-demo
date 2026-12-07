const students = [
  { name: "Emma Wilson", id: "ST-2024-101", class: "Grade 10-A", time: "08:02 AM", status: "Present", color: "#ddd7ff" },
  { name: "Liam Chen", id: "ST-2024-102", class: "Grade 10-A", time: "08:15 AM", status: "Late", color: "#ffdcca" },
  { name: "Olivia Martin", id: "ST-2024-103", class: "Grade 9-C", time: "07:58 AM", status: "Present", color: "#d7eee7" },
  { name: "Noah Williams", id: "ST-2024-104", class: "Grade 10-B", time: "—", status: "Absent", color: "#f7dadd" },
  { name: "Ava Thompson", id: "ST-2024-105", class: "Grade 9-A", time: "08:04 AM", status: "Present", color: "#d9e7ff" }
];

const getInitials = name => name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();

function renderRows() {
  const recent = document.getElementById("attendanceRows");
  const all = document.getElementById("studentRows");
  const query = document.getElementById("studentSearch")?.value.toLowerCase() || "";
  const makeRow = student => `<tr>
    <td><div class="student-cell"><span class="student-avatar" style="background:${student.color};color:#55536c">${getInitials(student.name)}</span><strong>${student.name}</strong></div></td>
    <td>${student.id}</td><td>${student.class}</td><td>${student.time}</td>
    <td><span class="status-badge status-${student.status.toLowerCase()}">${student.status}</span></td>
  </tr>`;
  recent.innerHTML = students.slice(0, 5).map(makeRow).join("");
  all.innerHTML = students.filter(s => `${s.name} ${s.id} ${s.class}`.toLowerCase().includes(query)).map(makeRow).join("");
}

function drawLineChart() {
  const canvas = document.getElementById("attendanceChart");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height, left = 30, right = 12, top = 10, bottom = 25;
  const data = document.getElementById("periodSelect").value === "month" ? [84,87,86,91,89,93,92] : [88,91,87,93,89,92,89];
  const labels = document.getElementById("periodSelect").value === "month" ? ["W1","W2","W3","W4","W5","W6","W7"] : ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  ctx.clearRect(0,0,w,h);
  ctx.font = "10px DM Sans"; ctx.fillStyle = "#aaaabd"; ctx.textAlign = "right";
  [80,85,90,95].forEach(v => { const y = top + (95-v)/15*(h-top-bottom); ctx.fillText(v+"%",22,y+3); ctx.strokeStyle="#f0f0f5";ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke(); });
  const pts = data.map((v,i)=>({x:left+i*(w-left-right)/(data.length-1),y:top+(95-v)/15*(h-top-bottom)}));
  ctx.beginPath();ctx.moveTo(pts[0].x,h-bottom);pts.forEach(p=>ctx.lineTo(p.x,p.y));ctx.lineTo(pts.at(-1).x,h-bottom);ctx.closePath();
  const grad=ctx.createLinearGradient(0,top,0,h-bottom);grad.addColorStop(0,"rgba(108,92,231,.22)");grad.addColorStop(1,"rgba(108,92,231,.02)");ctx.fillStyle=grad;ctx.fill();
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#6c5ce7";ctx.lineWidth=2.5;ctx.stroke();
  pts.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle="white";ctx.fill();ctx.strokeStyle="#6c5ce7";ctx.lineWidth=2;ctx.stroke()});
  ctx.textAlign="center";ctx.fillStyle="#aaaabd";labels.forEach((l,i)=>ctx.fillText(l,pts[i].x,h-7));
}

function drawDonut() {
  const canvas=document.getElementById("statusChart"),ctx=canvas.getContext("2d"),dpr=window.devicePixelRatio||1,rect=canvas.getBoundingClientRect();
  canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,rect.width,rect.height);
  const values=[221,14,13],colors=["#6c5ce7","#f39c6b","#e66b73"],total=248,cx=rect.width/2,cy=rect.height/2,r=68;
  let start=-Math.PI/2;ctx.lineWidth=14;ctx.lineCap="butt";
  values.forEach((v,i)=>{const angle=v/total*Math.PI*2;ctx.beginPath();ctx.arc(cx,cy,r,start,Math.min(start+angle, start+angle-.035));ctx.strokeStyle=colors[i];ctx.stroke();start+=angle});
}

function switchView(name) {
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));document.getElementById(name+"View").classList.add("active");
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
  document.getElementById("pageTitle").textContent=name==="dashboard"?"Good morning, Sarah":name==="students"?"Student directory":"Attendance reports";
  if(name!=="dashboard") document.querySelector(".top-actions").style.display="none"; else document.querySelector(".top-actions").style.display="flex";
}

document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>switchView(button.dataset.view)));
document.querySelectorAll("[data-view-trigger]").forEach(button=>button.addEventListener("click",()=>switchView(button.dataset.viewTrigger)));
document.getElementById("studentSearch").addEventListener("input",renderRows);
document.getElementById("periodSelect").addEventListener("change",drawLineChart);

const modal=document.getElementById("attendanceModal");
document.getElementById("markAttendance").addEventListener("click",()=>{modal.classList.add("open");modal.setAttribute("aria-hidden","false")});
document.getElementById("closeModal").addEventListener("click",()=>{modal.classList.remove("open");modal.setAttribute("aria-hidden","true")});
modal.addEventListener("click",e=>{if(e.target===modal)document.getElementById("closeModal").click()});
document.getElementById("attendanceForm").addEventListener("submit",e=>{e.preventDefault();const name=document.getElementById("studentName").value,status=document.getElementById("studentStatus").value;students.unshift({name,id:document.getElementById("studentId").value,class:document.getElementById("studentClass").value,time:new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}),status,color:"#e2defa"});renderRows();document.getElementById("attendanceForm").reset();document.getElementById("closeModal").click();if(status!=="Absent")document.getElementById("presentToday").textContent=Number(document.getElementById("presentToday").textContent)+(status==="Present"?1:0);});

document.getElementById("exportReport").addEventListener("click",()=>{const csv="Student,ID,Class,Check-in,Status\n"+students.map(s=>`"${s.name}",${s.id},"${s.class}",${s.time},${s.status}`).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="attendance-report.csv";a.click();URL.revokeObjectURL(url)});

window.addEventListener("resize",()=>{drawLineChart();drawDonut()});
renderRows();requestAnimationFrame(()=>{drawLineChart();drawDonut()});
