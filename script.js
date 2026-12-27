
const habitInput = document.getElementById("habitInput");
const addBtn = document.getElementById("addBtn");
const habitList = document.getElementById("habitList");
const emptyState = document.getElementById("emptyState");
const resetBtn = document.getElementById("resetBtn");
const error = document.getElementById("error");
const overallPercent = document.getElementById("overallPercent");
const overallText = document.getElementById("overallText");
const progressFill = document.getElementById("progressFill");
const bestStreak = document.getElementById("bestStreak");
const todayCount = document.getElementById("todayCount");
const template = document.getElementById("habitTemplate");
let habits = JSON.parse(localStorage.getItem("habits")) || [];
const dayNames = [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday"
];
function saveHabits() {
    localStorage.setItem(
        "habits",
        JSON.stringify(habits)
    );
}
function completion(checks) {
    const done = checks.filter(c => c).length;
    return Math.round((done / 7) * 100);
}
function addHabit() {
    const title = habitInput.value.trim();
    if (title === "") {
        error.textContent = "عنوان عادت نمی‌تواند خالی باشد.";
        return;
    }
    error.textContent = "";
    habits.push({
        id: Date.now(),
        title: title,
        checks: [false, false, false, false, false, false, false]
    });
    habitInput.value = "";
    saveHabits();
    render();
}
function deleteHabit(id) {
    habits = habits.filter(h => h.id !== id);
    saveHabits();
    render();
}
function toggleDay(id, index) {
    const habit = habits.find(h => h.id === id);
    habit.checks[index] = !habit.checks[index];
    saveHabits();
    render();
}
function render() {
    habitList.innerHTML = "";
    if (habits.length === 0) {
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
    }
    habits.forEach(habit => {
        const clone = template.content.cloneNode(true);
        clone.querySelector(".habit-title").textContent =
            habit.title;
        const done =
            habit.checks.filter(c => c).length;
        clone.querySelector(".habit-meta").textContent = " از 7 روز انجام شده";
        clone.querySelector(".habit-percent").textContent =
            completion(habit.checks) + "%";
        const deleteBtn =
            clone.querySelector(".delete-btn");
        deleteBtn.addEventListener("click", () => {
            deleteHabit(habit.id);
        });
        const buttons =
            clone.querySelectorAll(".day-btn");
        buttons.forEach((btn, index) => {
            if (habit.checks[index]) {
                btn.classList.add("active");
            }
            btn.addEventListener("click", () => {
                toggleDay(habit.id, index);
            });
        });
        habitList.appendChild(clone);
    });
    updateStats();
}
function updateStats() {
    if (habits.length === 0) {
        overallPercent.textContent = "0%";
        overallText.textContent = "0 از 0 روز انجام شده";
        progressFill.style.width = "0%";
        bestStreak.textContent = "0";
        todayCount.textContent = "0";
        return;
    }
    let totalChecks = habits.length * 7;
    let doneChecks = 0;
    habits.forEach(habit => {
        doneChecks += habit.checks.filter(c => c).length;
    });
    const percent = Math.round((doneChecks / totalChecks) * 100);
    overallPercent.textContent = percent + "%";
    overallText.textContent =" از روز انجام شده";
    progressFill.style.width = percent + "%";
    bestStreak.textContent = calculateBestStreak();
    todayCount.textContent = calculateTodayCount();
}
function calculateTodayCount() {
    const today = new Date().getDay();
    const map = [1,2,3,4,5,6,0];
    const index = map[today];
    let count = 0;
    habits.forEach(habit => {
        if (habit.checks[index]) {
            count++;
        }
    });
    return count;
}
function calculateBestStreak() {
    let best = 0;
    habits.forEach(habit => {
        let current = 0;
        habit.checks.forEach(check => {
            if (check) {
                current++;
                if (current > best) {
                    best = current;
                }
            } else {
                current = 0;
            }
        });
    });
    return best;
}
resetBtn.addEventListener("click", () => {
    const confirmReset =
        confirm("تمام تیک‌های این هفته پاک شوند؟");
    if (!confirmReset) return;
    habits.forEach(habit => {
        habit.checks = [
            false,
            false,
            false,
            false,
            false,
            false,
            false
        ];
    });
    saveHabits();
    render();
});
function updateWeekChip() {
    const chip = document.querySelector(".week-chip");
    const today = new Date();
    chip.textContent =
        today.toLocaleDateString("fa-IR");
}
updateWeekChip();
addBtn.addEventListener("click", addHabit);
habitInput.addEventListener("keypress", function(e){
    if(e.key === "Enter"){
        addHabit();
    }
});
render();