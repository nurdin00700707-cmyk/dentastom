import { db } from "../firebase.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// 💰 доход
async function loadIncome() {
  const snapshot = await getDocs(collection(db, "income"));

  let sum = 0;
  let days = {};

  snapshot.forEach(doc => {
    const d = doc.data();
    sum += d.amount;

    const date = new Date(d.date.seconds * 1000).toLocaleDateString();

    if (!days[date]) days[date] = 0;
    days[date] += d.amount;
  });

  document.getElementById("income").innerText = sum;

  drawChart(days);
}

// 📊 график
function drawChart(days){
  const ctx = document.getElementById("chart");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: Object.keys(days),
      datasets: [{
        label: "Доход",
        data: Object.values(days)
      }]
    }
  });
}

// 👤 пациент
async function loadPatients() {
  const snapshot = await getDocs(collection(db, "patients"));
  document.getElementById("patients").innerText = snapshot.size;
}

// 👨‍⚕️ врач
async function loadDoctors() {
  const snapshot = await getDocs(collection(db, "doctors"));
  document.getElementById("doctors").innerText = snapshot.size;
}

// 🚀 старт
loadIncome();
loadPatients();
loadDoctors();