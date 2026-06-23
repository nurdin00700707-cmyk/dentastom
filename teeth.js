// 🔥 FIREBASE
import { db } from "../firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// 📦 ГЛОБАЛ
let total = 0;
const totalSpan = document.getElementById("total");

// 👤 ПАЦИЕНТ ЖҮКТӨӨ
async function loadPatients() {
  const snapshot = await getDocs(collection(db, "patients"));
  const select = document.getElementById("patient");

  select.innerHTML = "";

  snapshot.forEach(docSnap => {
    const d = docSnap.data();
    const option = document.createElement("option");
    option.value = d.name;
    option.innerText = d.name;
    select.appendChild(option);
  });
}

// 🦷 ТИШТЕРДИ ЖАСОО
function createTeeth() {
  const top = document.getElementById("topTeeth");
  const bottom = document.getElementById("bottomTeeth");

  top.innerHTML = "";
  bottom.innerHTML = "";

  for (let i = 1; i <= 16; i++) {
    const el = createTooth(i);
    top.appendChild(el);
  }

  for (let i = 17; i <= 32; i++) {
    const el = createTooth(i);
    bottom.appendChild(el);
  }
}

// 🦷 БИР ТИШ
function createTooth(num) {
  const el = document.createElement("div");

  el.className = "tooth";

  el.innerHTML = `
    <div style="
      width:55px;
      height:65px;
      background:white;
      border-radius:0 0 20px 20px;
      border:2px solid #ccc;
      color:black;
      font-weight:bold;
      display:flex;
      align-items:center;
      justify-content:center;
    ">
      ${num}
    </div>
  `;

  el.onclick = () => handleTooth(num, el);

  return el;
}

// 🦷 ТИШ БАСЫЛДЫ
async function handleTooth(tooth, el) {
  const price = parseInt(document.getElementById("action").value);
  const patient = document.getElementById("patient").value;

  const actionText = document.getElementById("action").selectedOptions[0].text;

  // 🎨 БОЁО
  
if(actionText.includes("Удалить")){
   el.innerHTML = "❌";
}
else if(actionText.includes("Коронка")){
   el.innerHTML = "👑";
}
else if(actionText.includes("Пломба")){
   el.innerHTML = "🟢";
}
else if(actionText.includes("Канал")){
   el.innerHTML = "🦷";
}
else if(actionText.includes("Брекет")){
   el.innerHTML = "🔩";
}

  loadIncome();
}

// 💰 ПАЦИЕНТ БОЮНЧА СУММА
async function loadIncome() {
  const patient = document.getElementById("patient").value;
  const snapshot = await getDocs(collection(db, "teeth"));

  total = 0;

  snapshot.forEach(docSnap => {
    const d = docSnap.data();
    if (d.patient === patient) {
      total += d.price;
    }
  });

  totalSpan.innerText = total;
}

// 🎨 БАЗАДАН БОЁО
async function paintTeethFromDB() {
  const snapshot = await getDocs(collection(db, "teeth"));

  snapshot.forEach(docSnap => {

    const d = docSnap.data();
    const actionText = d.action || "";

    const el = document.querySelectorAll(".tooth")[d.tooth - 1];

    if (!el) return;

    el.classList.remove(
      "deleted",
      "crown",
      "filling",
      "canal",
      "bracket"
    );

    if (actionText.includes("Удалить")) {
      el.innerHTML = "❌";
    }
    else if (actionText.includes("Коронка")) {
      el.innerHTML = "👑";
    }
    else if (actionText.includes("Пломба")) {
      el.innerHTML = "🟢";
    }
    else if (actionText.includes("Канал")) {
      el.innerHTML = "🦷";
    }
    else if (actionText.includes("Брекет")) {
      el.innerHTML = "🔩";
    }

  });
}

// 📄 PDF
async function downloadPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const patient = document.getElementById("patient").value;

  doc.setFontSize(16);
  doc.text("DENTAL CLINIC", 70, 15);

  doc.setFontSize(12);

  let y = 30;

  doc.text("Пациент: " + patient, 10, y);
  y += 10;

  doc.text("Дата: " + new Date().toLocaleDateString(), 10, y);
  y += 15;


  doc.setFontSize(14);
  doc.text("Дарылоо планы", 10, y);

  y += 10;

  doc.setFontSize(12);

  const snapshot = await getDocs(collection(db, "teeth"));

  let totalSum = 0;
  let count = 1;


  snapshot.forEach(docSnap => {

    const d = docSnap.data();

    // Мисалы Firestore талаалары:
    // treatment = "Удаление"
    // tooth = 7
    // price = 1000

    let icon = "🦷";

if (d.action.includes("Удалить")) icon = "❌";
else if (d.action.includes("Коронка")) icon = "👑";
else if (d.action.includes("Пломба")) icon = "🟢";
else if (d.action.includes("Канал")) icon = "🦷";
else if (d.action.includes("Брекет")) icon = "🔩";

let text =
count + ". Тиш №" +
d.tooth +
"   " +
icon +
" " +
d.action +
" - " +
d.price +
" сом";


    doc.text(text, 10, y);

    y += 10;

    totalSum += Number(d.price);

    count++;
  });


  y += 10;

  doc.setFontSize(14);
  y += 20;

doc.text(
  "Жалпы сумма: " + totalSum + " сом",
  10,
  y
);

y += 15;

doc.text(
  "Дарыгердин колу: ______",
  10,
  y
);

  doc.save("Dental_plan.pdf");
}

// 🗑️ DELETE
async function deleteLast() {
  const snapshot = await getDocs(collection(db, "teeth"));

  let lastId = null;

  snapshot.forEach(docSnap => {
    lastId = docSnap.id;
  });

  if (lastId) {
    await deleteDoc(doc(db, "teeth", lastId));
    alert("Өчүрүлдү");
    location.reload();
  }
}

// 📊 ГРАФИК
async function drawChart() {
  const snapshot = await getDocs(collection(db, "teeth"));

  const map = {};

  snapshot.forEach(docSnap => {
    const d = docSnap.data();

    const date = d.date
      ? new Date(d.date.seconds * 1000).toLocaleDateString()
      : "Unknown";

    if (!map[date]) map[date] = 0;

    map[date] += d.price;
  });

  const labels = Object.keys(map);
  const data = Object.values(map);

  const ctx = document.getElementById("incomeChart");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Доход",
        data: data
      }]
    }
  });
}

// 🔄 АВТО ОБНОВЛЕНИЕ
document.getElementById("patient").onchange = () => {
  loadIncome();
};

// 🚀 СТАРТ
loadPatients();
createTeeth();
loadIncome();
paintTeethFromDB();
drawChart();
window.downloadPDF = downloadPDF;
window.deleteLast = deleteLast;