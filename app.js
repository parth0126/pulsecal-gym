// ==========================================
// STATE MANAGEMENT & LOCAL STORAGE
// ==========================================
let state = {
  sessions: {}, // Key: YYYY-MM-DD, Value: Session Object
  selectedDate: new Date(),
  currentMonth: new Date(), // Used to navigate the calendar
  activeTheme: 'volt'
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupEventListeners();
  initTheme();
  renderApp();
});

// Load from LocalStorage
function loadData() {
  const savedSessions = localStorage.getItem('pulsecal_sessions');
  if (savedSessions) {
    try {
      state.sessions = JSON.parse(savedSessions);
    } catch (e) {
      console.error('Failed to parse sessions from localStorage', e);
      state.sessions = {};
    }
  } else {
    // Seed some mock data for first-time use to show off the visual aesthetic!
    seedMockData();
  }
  
  const savedTheme = localStorage.getItem('pulsecal_theme');
  if (savedTheme) {
    state.activeTheme = savedTheme;
  }
}

// Seed Mock Data so it doesn't look empty and boring at first launch
function seedMockData() {
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth(); // 0-indexed
  
  // Helper to format date YYYY-MM-DD
  const fmt = (dOffset) => {
    const d = new Date(y, m, today.getDate() + dOffset);
    return formatDateKey(d);
  };
  
  state.sessions = {
    [fmt(-5)]: {
      id: 'mock-1',
      date: fmt(-5),
      duration: 65,
      type: 'Push',
      intensity: 4,
      notes: 'Felt really strong on flat bench today. Hit 85kg for 6 reps. Tricep extensions felt pumpy.',
      exercises: [
        { name: 'Bench Press', sets: 4, reps: 8, weight: 80 },
        { name: 'Incline Dumbbell Press', sets: 3, reps: 10, weight: 28 },
        { name: 'Overhead Press', sets: 3, reps: 8, weight: 45 },
        { name: 'Tricep Rope Pushdowns', sets: 4, reps: 12, weight: 25 }
      ]
    },
    [fmt(-4)]: {
      id: 'mock-2',
      date: fmt(-4),
      duration: 75,
      type: 'Pull',
      intensity: 5,
      notes: 'Incredible pull day. Back width session. Pump was insane, finished with loaded stretches.',
      exercises: [
        { name: 'Barbell Row', sets: 4, reps: 8, weight: 70 },
        { name: 'Lat Pulldown', sets: 4, reps: 10, weight: 60 },
        { name: 'Chest Supported Row', sets: 3, reps: 12, weight: 40 },
        { name: 'Incline Dumbbell Curls', sets: 4, reps: 10, weight: 14 }
      ]
    },
    [fmt(-2)]: {
      id: 'mock-3',
      date: fmt(-2),
      duration: 50,
      type: 'Legs',
      intensity: 3,
      notes: 'Squats felt heavy, but completed all sets. Energy was a bit low, drank extra electrolyte drink.',
      exercises: [
        { name: 'Back Squats', sets: 4, reps: 6, weight: 100 },
        { name: 'Romanian Deadlifts', sets: 3, reps: 10, weight: 80 },
        { name: 'Leg Extensions', sets: 3, reps: 15, weight: 50 }
      ]
    },
    [fmt(-1)]: {
      id: 'mock-4',
      date: fmt(-1),
      duration: 45,
      type: 'Cardio',
      intensity: 4,
      notes: '30 mins steady zone-2 treadmill incline walk, followed by 15 mins stairmaster. Sweated a lot.',
      exercises: [
        { name: 'Incline Treadmill Walk', sets: 1, reps: 30, weight: 0 },
        { name: 'Stairmaster', sets: 1, reps: 15, weight: 0 }
      ]
    }
  };
  saveData();
}

function saveData() {
  localStorage.setItem('pulsecal_sessions', JSON.stringify(state.sessions));
}

// Theme Initialization
function initTheme() {
  document.body.className = '';
  document.body.classList.add(`theme-${state.activeTheme}`);
  
  // Highlight active theme dot in UI
  document.querySelectorAll('.theme-dot').forEach(dot => {
    if (dot.dataset.theme === state.activeTheme) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

// Helper: Format Date object to YYYY-MM-DD
function formatDateKey(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// ==========================================
// RENDER CONTROLLER
// ==========================================
function renderApp() {
  renderCalendar();
  renderDetailCard();
  updateWidgets();
  renderAnalytics();
}

// ==========================================
// CALENDAR RENDERING LOGIC
// ==========================================
function renderCalendar() {
  const daysGrid = document.getElementById('daysGrid');
  const calendarTitle = document.getElementById('calendarTitle');
  
  daysGrid.innerHTML = '';
  
  const year = state.currentMonth.getFullYear();
  const month = state.currentMonth.getMonth(); // 0-11
  
  // Set Calendar Header Title (e.g. July 2026)
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  calendarTitle.textContent = `${monthNames[month]} ${year}`;
  
  // Get first day of the month
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
  // Convert Sunday-first (0) to Monday-first (0-6)
  // Sun: 0 -> 6, Mon: 1 -> 0, Tue: 2 -> 1, etc.
  const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
  
  // Get number of days in current month
  const totalDays = new Date(year, month + 1, 0).getDate();
  
  // Render empty cells for offset days
  for (let i = 0; i < startOffset; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'calendar-day empty';
    daysGrid.appendChild(emptyCell);
  }
  
  // Today's real local date
  const todayDate = new Date();
  const todayKey = formatDateKey(todayDate);
  const selectedKey = formatDateKey(state.selectedDate);
  
  // Render month days
  for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day';
    
    const cellDate = new Date(year, month, dayNum);
    const dateKey = formatDateKey(cellDate);
    
    // Check if cell represents selected day
    if (dateKey === selectedKey) {
      dayCell.classList.add('selected');
    }
    
    // Check if cell is actual today
    if (dateKey === todayKey) {
      dayCell.classList.add('today');
    }
    
    // Add day number
    const numSpan = document.createElement('span');
    numSpan.className = 'day-num';
    numSpan.textContent = dayNum;
    dayCell.appendChild(numSpan);
    
    // Add dots/indicators if session is logged
    const session = state.sessions[dateKey];
    if (session) {
      const indicatorsDiv = document.createElement('div');
      indicatorsDiv.className = 'day-indicators';
      
      const dot = document.createElement('span');
      dot.className = `indicator-dot ${session.type.toLowerCase()}`;
      
      indicatorsDiv.appendChild(dot);
      dayCell.appendChild(indicatorsDiv);
    }
    
    // Click Day handler
    dayCell.addEventListener('click', () => {
      state.selectedDate = cellDate;
      renderCalendar();
      renderDetailCard();
    });
    
    daysGrid.appendChild(dayCell);
  }
}

// ==========================================
// SESSION DETAILS RENDERING LOGIC
// ==========================================
function renderDetailCard() {
  const detailDate = document.getElementById('detailDate');
  const detailRelative = document.getElementById('detailRelative');
  const detailBody = document.getElementById('detailBody');
  
  const options = { weekday: 'long', month: 'long', day: 'numeric' };
  detailDate.textContent = state.selectedDate.toLocaleDateString('en-US', options);
  
  // Calculate relative date text (Today, Yesterday, Tomorrow, or normal format)
  const today = new Date();
  today.setHours(0,0,0,0);
  const target = new Date(state.selectedDate);
  target.setHours(0,0,0,0);
  
  const diffTime = target - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    detailRelative.textContent = "Today";
  } else if (diffDays === -1) {
    detailRelative.textContent = "Yesterday";
  } else if (diffDays === 1) {
    detailRelative.textContent = "Tomorrow";
  } else {
    detailRelative.textContent = state.selectedDate.getFullYear().toString();
  }
  
  const dateKey = formatDateKey(state.selectedDate);
  const session = state.sessions[dateKey];
  
  if (!session) {
    // Empty state
    detailBody.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
          <line x1="8" y1="14" x2="16" y2="14"></line>
          <line x1="8" y1="18" x2="12" y2="18"></line>
        </svg>
        <h4>Rest or Unlogged Day</h4>
        <p>No gym session is registered for this date. Hit the gym?</p>
        <button class="btn secondary-btn" id="emptyStateLogBtn">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Log Session
        </button>
      </div>
    `;
    
    document.getElementById('emptyStateLogBtn').addEventListener('click', openWorkoutModal);
  } else {
    // Render session summary
    const intensityEmojis = ["😭", "🥱", "🙂", "💪", "🔥"];
    const intensityText = ["Exhausting", "Tired/Weak", "Good/Okay", "Strong/Energized", "PR Day/Unstoppable"];
    const ratingEmoji = intensityEmojis[session.intensity - 1] || "💪";
    const ratingText = intensityText[session.intensity - 1] || "Good";
    
    let exercisesHtml = '';
    if (session.exercises && session.exercises.length > 0) {
      exercisesHtml = `
        <div class="workout-routine">
          <h4>Workout Details</h4>
          <div class="exercise-cards">
            ${session.exercises.map(ex => `
              <div class="exercise-card">
                <span class="exercise-name">${escapeHtml(ex.name)}</span>
                <div class="exercise-details">
                  <span>${ex.sets} sets</span>
                  <span>${ex.reps} reps</span>
                  ${ex.weight > 0 ? `<span class="weight">${ex.weight} kg</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      exercisesHtml = `
        <div class="workout-routine">
          <h4>Workout Details</h4>
          <p style="font-size: 0.85rem; color: var(--text-secondary); font-style: italic;">No specific exercises logged. Just splits, logs, and effort.</p>
        </div>
      `;
    }
    
    detailBody.innerHTML = `
      <div class="session-summary">
        <div class="session-metadata">
          <span class="meta-pill split-badge ${session.type.toLowerCase()}">
            <span class="legend-dot ${session.type.toLowerCase()}"></span>
            ${session.type === 'FullBody' ? 'Full Body' : session.type} Split
          </span>
          <span class="meta-pill duration-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            ${session.duration} minutes
          </span>
          <span class="meta-pill feel-badge" title="${ratingText}">
            <span>${ratingEmoji}</span>
            ${ratingText}
          </span>
        </div>

        ${exercisesHtml}

        ${session.notes ? `
          <div class="session-notes">
            "${escapeHtml(session.notes)}"
          </div>
        ` : ''}

        <div class="session-actions">
          <button class="btn secondary-btn" id="editSessionBtn">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Edit Session
          </button>
          <button class="btn danger-btn" id="deleteSessionBtn">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            Delete
          </button>
        </div>
      </div>
    `;
    
    document.getElementById('editSessionBtn').addEventListener('click', () => editWorkout(session));
    document.getElementById('deleteSessionBtn').addEventListener('click', () => deleteWorkout(session.id, dateKey));
  }
}

// Helper: Escape HTML strings to prevent XSS
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ==========================================
// WIDGET STATISTICS LOGIC
// ==========================================
function updateWidgets() {
  // 1. Total Lifts / Workouts
  const totalLifts = Object.keys(state.sessions).length;
  document.getElementById('totalWorkoutsValue').textContent = totalLifts;
  
  // 2. Weekly Consistency Streak
  // Active week streak: A week is consistent if it contains at least 1 session.
  // We check the current week, then the previous, and so on.
  const streak = calculateWeeklyStreak();
  document.getElementById('streakValue').textContent = streak;
}

function calculateWeeklyStreak() {
  const sessionsList = Object.keys(state.sessions).sort();
  if (sessionsList.length === 0) return 0;
  
  // Get start of the current week (Monday)
  const getStartOfWeek = (d) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(date.setDate(diff));
  };
  
  const today = new Date();
  let checkWeekStart = getStartOfWeek(today);
  checkWeekStart.setHours(0,0,0,0);
  
  let streak = 0;
  let activeInCurrentWeek = false;
  
  // Create set of session date keys for fast lookup
  const sessionDatesSet = new Set(sessionsList);
  
  // Check if current week has any workouts
  for (let i = 0; i < 7; i++) {
    const day = new Date(checkWeekStart);
    day.setDate(checkWeekStart.getDate() + i);
    if (sessionDatesSet.has(formatDateKey(day))) {
      activeInCurrentWeek = true;
      break;
    }
  }
  
  // If active this week, streak starts incrementing
  // If NOT active this week, check if we were active LAST week. 
  // If active last week, we are still within the grace period (as this week hasn't finished).
  let startCheckDate = new Date(checkWeekStart);
  if (!activeInCurrentWeek) {
    // Move back to last week to check if streak is alive
    startCheckDate.setDate(startCheckDate.getDate() - 7);
  }
  
  let checking = true;
  while (checking) {
    let activeInWeek = false;
    for (let i = 0; i < 7; i++) {
      const day = new Date(startCheckDate);
      day.setDate(startCheckDate.getDate() + i);
      if (sessionDatesSet.has(formatDateKey(day))) {
        activeInWeek = true;
        break;
      }
    }
    
    if (activeInWeek) {
      streak++;
      // Move to previous week
      startCheckDate.setDate(startCheckDate.getDate() - 7);
    } else {
      // Gap found, streak ends
      checking = false;
    }
  }
  
  return streak;
}

// ==========================================
// ANALYTICS & BREAKDOWN CHARTS
// ==========================================
function renderAnalytics() {
  const chartContainer = document.getElementById('chartContainer');
  
  const year = state.currentMonth.getFullYear();
  const month = state.currentMonth.getMonth();
  
  // Get all workouts for the currently selected calendar month
  const monthlyWorkouts = Object.values(state.sessions).filter(s => {
    const sDate = new Date(s.date);
    return sDate.getFullYear() === year && sDate.getMonth() === month;
  });
  
  if (monthlyWorkouts.length === 0) {
    chartContainer.innerHTML = `<div class="chart-empty-state">No workout stats available for this month. Log a session to see split details.</div>`;
    return;
  }
  
  // Count frequency of each split type
  const counts = {
    Push: 0,
    Pull: 0,
    Legs: 0,
    Cardio: 0,
    Other: 0
  };
  
  monthlyWorkouts.forEach(s => {
    let type = s.type;
    // Map related types to legend keys
    if (type === 'FullBody' || type === 'Upper' || type === 'Lower') {
      counts.Other++;
    } else if (type === 'Rest') {
      // Rest day is recovery, don't count towards active splits volume
    } else if (counts.hasOwnProperty(type)) {
      counts[type]++;
    } else {
      counts.Other++;
    }
  });
  
  const totalActive = counts.Push + counts.Pull + counts.Legs + counts.Cardio + counts.Other;
  
  if (totalActive === 0) {
    chartContainer.innerHTML = `<div class="chart-empty-state font-style-italic">No active workout splits logged this month (Rest Days don't count).</div>`;
    return;
  }
  
  // Generate HTML for each split
  const splitsOrder = ['Push', 'Pull', 'Legs', 'Cardio', 'Other'];
  let chartsHtml = '';
  
  splitsOrder.forEach(split => {
    const count = counts[split];
    const percentage = totalActive > 0 ? Math.round((count / totalActive) * 100) : 0;
    const splitLabel = split === 'Other' ? 'Other Splits' : `${split} Day`;
    
    chartsHtml += `
      <div class="chart-row">
        <div class="chart-row-meta">
          <div class="chart-label-group">
            <span class="chart-label-dot ${split.toLowerCase()}"></span>
            <span>${splitLabel}</span>
          </div>
          <span>${count} lifts (${percentage}%)</span>
        </div>
        <div class="chart-bar-bg">
          <div class="chart-bar-fill ${split.toLowerCase()}" style="width: ${percentage}%"></div>
        </div>
      </div>
    `;
  });
  
  chartContainer.innerHTML = chartsHtml;
}

// ==========================================
// MODAL WORKFLOW & FORM
// ==========================================
function openWorkoutModal() {
  const modal = document.getElementById('workoutModal');
  const modalTitle = document.getElementById('modalTitle');
  const workoutIdField = document.getElementById('workoutId');
  const workoutDateField = document.getElementById('workoutDate');
  const form = document.getElementById('workoutForm');
  
  form.reset();
  document.getElementById('exercisesList').innerHTML = '';
  
  // Set default values
  workoutIdField.value = '';
  workoutDateField.value = formatDateKey(state.selectedDate);
  modalTitle.textContent = "Log Gym Session";
  
  // Add one default exercise row
  addExerciseRow();
  
  modal.classList.add('show');
  
  // Lock body scroll under modal
  document.body.style.overflow = 'hidden';
}

function closeWorkoutModal() {
  const modal = document.getElementById('workoutModal');
  modal.classList.remove('show');
  document.body.style.overflow = '';
}

function addExerciseRow(data = {}) {
  const list = document.getElementById('exercisesList');
  const row = document.createElement('div');
  row.className = 'exercise-row';
  
  row.innerHTML = `
    <input type="text" name="exerciseName" placeholder="Exercise Name (e.g. Squats)" value="${escapeHtml(data.name || '')}" required>
    <input type="number" name="sets" placeholder="Sets" min="1" max="20" value="${data.sets || ''}" required>
    <input type="number" name="reps" placeholder="Reps" min="1" max="100" value="${data.reps || ''}" required>
    <input type="number" name="weight" placeholder="Kg" min="0" max="999" step="any" value="${data.weight || ''}">
    <button type="button" class="delete-row-btn" aria-label="Delete exercise">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
    </button>
  `;
  
  row.querySelector('.delete-row-btn').addEventListener('click', () => {
    row.remove();
  });
  
  list.appendChild(row);
}

// Edit Workout Logic
function editWorkout(session) {
  openWorkoutModal();
  
  const modalTitle = document.getElementById('modalTitle');
  const workoutIdField = document.getElementById('workoutId');
  const workoutDateField = document.getElementById('workoutDate');
  const workoutDurationField = document.getElementById('workoutDuration');
  const workoutTypeField = document.getElementById('workoutType');
  const workoutNotesField = document.getElementById('workoutNotes');
  
  modalTitle.textContent = "Edit Gym Session";
  workoutIdField.value = session.id;
  workoutDateField.value = session.date;
  workoutDurationField.value = session.duration;
  workoutTypeField.value = session.type;
  workoutNotesField.value = session.notes || '';
  
  // Set intensity feel checked radio button
  const feelRadio = document.getElementById(`feel-${session.intensity}`);
  if (feelRadio) feelRadio.checked = true;
  
  // Render exercise rows
  const list = document.getElementById('exercisesList');
  list.innerHTML = '';
  if (session.exercises && session.exercises.length > 0) {
    session.exercises.forEach(ex => addExerciseRow(ex));
  } else {
    addExerciseRow();
  }
}

// Delete Workout Logic
function deleteWorkout(id, dateKey) {
  if (confirm("Are you sure you want to delete this gym session? This action cannot be undone.")) {
    delete state.sessions[dateKey];
    saveData();
    renderApp();
  }
}

// ==========================================
// EVENT LISTENERS CONFIG
// ==========================================
function setupEventListeners() {
  // Calendar Navigation
  document.getElementById('prevMonthBtn').addEventListener('click', () => {
    state.currentMonth.setMonth(state.currentMonth.getMonth() - 1);
    renderCalendar();
    renderAnalytics();
  });
  
  document.getElementById('nextMonthBtn').addEventListener('click', () => {
    state.currentMonth.setMonth(state.currentMonth.getMonth() + 1);
    renderCalendar();
    renderAnalytics();
  });
  
  // Open Log Modal buttons
  document.getElementById('logSessionBtn').addEventListener('click', openWorkoutModal);
  
  // Close Modal buttons
  document.getElementById('closeModalBtn').addEventListener('click', closeWorkoutModal);
  document.getElementById('cancelModalBtn').addEventListener('click', closeWorkoutModal);
  
  // Modal Backgroup click close
  document.getElementById('workoutModal').addEventListener('click', (e) => {
    if (e.target.id === 'workoutModal') {
      closeWorkoutModal();
    }
  });
  
  // Add Exercise row click
  document.getElementById('addExerciseBtn').addEventListener('click', () => addExerciseRow());
  
  // Submit Workout Form handler
  document.getElementById('workoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const workoutId = document.getElementById('workoutId').value;
    const dateValue = document.getElementById('workoutDate').value;
    const durationValue = parseInt(document.getElementById('workoutDuration').value);
    const typeValue = document.getElementById('workoutType').value;
    const notesValue = document.getElementById('workoutNotes').value;
    
    // Read Intensity
    const intensityRadio = document.querySelector('input[name="intensity"]:checked');
    const intensityValue = intensityRadio ? parseInt(intensityRadio.value) : 3;
    
    // Read Exercises List
    const exerciseRows = document.querySelectorAll('.exercise-row');
    const exercises = [];
    
    exerciseRows.forEach(row => {
      const name = row.querySelector('input[name="exerciseName"]').value.trim();
      const sets = parseInt(row.querySelector('input[name="sets"]').value);
      const reps = parseInt(row.querySelector('input[name="reps"]').value);
      const weightVal = row.querySelector('input[name="weight"]').value;
      const weight = weightVal !== "" ? parseFloat(weightVal) : 0;
      
      if (name) {
        exercises.push({ name, sets, reps, weight });
      }
    });
    
    const sessionData = {
      id: workoutId || 'session-' + Date.now(),
      date: dateValue,
      duration: durationValue,
      type: typeValue,
      intensity: intensityValue,
      notes: notesValue,
      exercises: exercises
    };
    
    // If edit mode and date changed, we must delete the old entry
    if (workoutId) {
      // Find old date of this session id and delete it
      for (const k in state.sessions) {
        if (state.sessions[k].id === workoutId) {
          delete state.sessions[k];
          break;
        }
      }
    }
    
    // Save to key location
    state.sessions[dateValue] = sessionData;
    saveData();
    
    // Set active viewed calendar month and selected date to this workout's date
    const finalDate = new Date(dateValue + "T12:00:00"); // Avoid timezone shift
    state.selectedDate = finalDate;
    state.currentMonth = new Date(finalDate.getFullYear(), finalDate.getMonth(), 1);
    
    closeWorkoutModal();
    renderApp();
  });
  
  // Theme selection handler
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
      const selectedTheme = e.target.dataset.theme;
      state.activeTheme = selectedTheme;
      localStorage.setItem('pulsecal_theme', selectedTheme);
      initTheme();
    });
  });
  
  // Backup: Export
  document.getElementById('exportBtn').addEventListener('click', () => {
    const dataStr = JSON.stringify(state.sessions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsecal_backup_${formatDateKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
  
  // Backup: Import Trigger
  document.getElementById('importBtnClick').addEventListener('click', () => {
    document.getElementById('importFile').click();
  });
  
  // Backup: File Reading Import
  document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        
        // Simple verification that it's a valid object
        if (typeof importedData === 'object' && importedData !== null) {
          // Verify items look correct
          let valid = true;
          for (const key in importedData) {
            const item = importedData[key];
            if (!item.id || !item.date || !item.type) {
              valid = false;
              break;
            }
          }
          
          if (valid) {
            state.sessions = importedData;
            saveData();
            renderApp();
            alert("Backup imported successfully!");
          } else {
            alert("Error: File contains invalid session data.");
          }
        } else {
          alert("Error: File format is not correct.");
        }
      } catch (err) {
        alert("Failed to read JSON backup file.");
        console.error(err);
      }
    };
    reader.readAsText(file);
    
    // Reset file input value so same file can be imported again
    e.target.value = '';
  });
}
