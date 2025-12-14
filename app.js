let selectedDate = "";
const API_BASE = "http://127.0.0.1:5000";

// open popup + load entries for that day
function openPopup(date) {
    selectedDate = date;
    document.getElementById("popup").style.display = "flex";
    loadDayData();
}

// close popup
function closePopup() {
    document.getElementById("popup").style.display = "none";
}

// save expense to backend
function saveExpense() {
    const data = {
        date: selectedDate,
        amount: document.getElementById("amount").value,
        category: document.getElementById("category").value,
        note: document.getElementById("note").value
    };

    fetch(`${API_BASE}/add`, {
        method: "POST",
        mode: "cors",
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(res => {
        console.log("Saved:", res);
        loadDayData();      // refresh entries list
        loadMonthlyData();  // update total
        closePopup();
    })
    .catch(err => console.error("FETCH ERROR:", err));
}

// load monthly total
function loadMonthlyData() {
    fetch(`${API_BASE}/monthly/12`)
        .then(res => res.json())
        .then(rows => {
            let total = 0;
            rows.forEach(r => total += Number(r[2])); // r[2] = amount
            document.getElementById("monthlyTotal").innerText = "Total: ₹" + total;
        })
        .catch(err => console.error("LOAD MONTH ERROR:", err));
}

// load expenses for selected date
function loadDayData() {
    fetch(`${API_BASE}/day/${selectedDate}`)
        .then(res => res.json())
        .then(rows => {
            const box = document.getElementById("dayList");
            if (!rows.length) {
                box.innerHTML = "<em>No expenses for this day yet.</em>";
                return;
            }
            box.innerHTML = rows
                .map(r => `<div class="day-item">₹${r[0]} — ${r[1]} ${r[2] ? "(" + r[2] + ")" : ""}</div>`)
                .join("");
        })
        .catch(err => console.error("DAY LOAD ERROR:", err));
}

// run on page load
window.onload = function () {
    loadMonthlyData();
};
