import './style.css'

// Estado global de la aplicación
let tasks = []
let dailyHistory = []

// Elementos del DOM
const app = document.querySelector('#app')
const taskForm = document.querySelector('#taskForm')
const taskList = document.querySelector('#taskList')
const exportBtn = document.querySelector('#exportBtn')
const endDayBtn = document.querySelector('#endDayBtn')

// Inicialización de la aplicación
function initApp() {
  loadTasks()
  loadDailyHistory()
  checkDailyReset()
  renderTasks()
  renderDailyStats()
}

// Generar ID único para tareas
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Cargar tareas desde LocalStorage
function loadTasks() {
  const savedTasks = localStorage.getItem('dailyTasks')
  tasks = savedTasks ? JSON.parse(savedTasks) : []
}

// Guardar tareas en LocalStorage
function saveTasks() {
  localStorage.setItem('dailyTasks', JSON.stringify(tasks))
}

// Cargar historial diario desde LocalStorage
function loadDailyHistory() {
  const savedHistory = localStorage.getItem('dailyHistory')
  dailyHistory = savedHistory ? JSON.parse(savedHistory) : []
}

// Guardar historial diario en LocalStorage
function saveDailyHistory() {
  localStorage.setItem('dailyHistory', JSON.stringify(dailyHistory))
}

// Verificar si es un nuevo día y reiniciar tareas
function checkDailyReset() {
  const today = new Date().toDateString()
  const lastReset = localStorage.getItem('lastResetDate')
  
  if (lastReset !== today) {
    // Es un nuevo día, guardar historial del día anterior
    if (lastReset && tasks.length > 0) {
      const completedTasks = tasks.filter(task => task.completed)
      const yesterdayStats = {
        date: lastReset,
        completedCount: completedTasks.length,
        completedTaskIds: completedTasks.map(task => task.title)
      }
      dailyHistory.push(yesterdayStats)
      saveDailyHistory()
    }
    
    // Reiniciar estado de tareas
    tasks.forEach(task => {
      task.completed = false
      task.favorite = false
    })
    saveTasks()
    
    // Actualizar fecha de último reinicio
    localStorage.setItem('lastResetDate', today)
  }
}

// Función para terminar el día manualmente
function endCurrentDay() {
  if (tasks.length === 0) {
    alert('No hay tareas para terminar el día.')
    return
  }
  
  const currentDate = new Date().toDateString()
  const completedTasks = tasks.filter(task => task.completed)
  
  // Crear registro del día actual
  const todayStats = {
    date: currentDate,
    completedCount: completedTasks.length,
    completedTaskIds: completedTasks.map(task => task.title),
    totalTasks: tasks.length,
    endTime: new Date().toISOString()
  }
  
  // Agregar al historial
  dailyHistory.push(todayStats)
  saveDailyHistory()
  
  // Reiniciar estado de tareas
  tasks.forEach(task => {
    task.completed = false
    task.favorite = false
  })
  saveTasks()
  
  // Actualizar fecha de último reinicio
  localStorage.setItem('lastResetDate', currentDate)
  
  // Mostrar confirmación
  alert(`¡Día terminado! Completaste ${completedTasks.length} de ${tasks.length} tareas.`)
  
  // Actualizar la interfaz
  renderTasks()
  renderDailyStats()
}

// Agregar nueva tarea
function addTask(title, time = '') {
  const newTask = {
    id: generateId(),
    title: title.trim(),
    time: time.trim(),
    completed: false,
    favorite: false,
    createdAt: new Date().toISOString()
  }
  
  tasks.push(newTask)
  saveTasks()
  renderTasks()
}

// Marcar tarea como completada
function toggleTaskComplete(taskId) {
  const task = tasks.find(t => t.id === taskId)
  if (task) {
    task.completed = !task.completed
    saveTasks()
    renderTasks()
  }
}

// Marcar tarea como favorita
function toggleTaskFavorite(taskId) {
  const task = tasks.find(t => t.id === taskId)
  if (task) {
    task.favorite = !task.favorite
    saveTasks()
    renderTasks()
  }
}

// Eliminar tarea
function deleteTask(taskId) {
  tasks = tasks.filter(t => t.id !== taskId)
  saveTasks()
  renderTasks()
}

// Renderizar lista de tareas
function renderTasks() {
  if (tasks.length === 0) {
    taskList.innerHTML = '<p class="no-tasks">No hay tareas. ¡Agrega una nueva tarea para empezar!</p>'
    return
  }
  
  taskList.innerHTML = tasks.map(task => `
    <div class="task-item ${task.completed ? 'completed' : ''} ${task.favorite ? 'favorite' : ''}" data-id="${task.id}">
      <div class="task-content">
        <h3 class="task-title">${task.title}</h3>
        ${task.time ? `<span class="task-time">⏰ ${task.time}</span>` : ''}
      </div>
      <div class="task-actions">
        <button class="btn btn-favorite" onclick="toggleTaskFavorite('${task.id}')" title="${task.favorite ? 'Quitar de favoritos' : 'Marcar como favorita'}">
          ${task.favorite ? '❤️' : '🤍'}
        </button>
        <button class="btn btn-complete" onclick="toggleTaskComplete('${task.id}')" title="${task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}">
          ${task.completed ? '✅' : '❌'}}
        </button>
        <button class="btn btn-delete" onclick="deleteTask('${task.id}')" title="Eliminar tarea">
          🗑️
        </button>
      </div>
    </div>
  `).join('')
}

// Renderizar estadísticas diarias
function renderDailyStats() {
  const today = new Date().toDateString()
  const todayStats = dailyHistory.find(stat => stat.date === today)
  const completedToday = tasks.filter(task => task.completed).length
  const totalToday = tasks.length
  
  const statsContainer = document.querySelector('#dailyStats')
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="stats-card">
        <h3>📊 Estadísticas de Hoy</h3>
        <p>Tareas completadas: <strong>${completedToday}</strong> de <strong>${totalToday}</strong></p>
        ${totalToday > 0 ? `<p>Progreso: <strong>${Math.round((completedToday / totalToday) * 100)}%</strong></p>` : ''}
        ${todayStats ? `<p>Día anterior: <strong>${todayStats.completedCount}</strong> tareas completadas</p>` : ''}
        <p class="current-date">📅 ${new Date().toLocaleDateString('es-ES', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</p>
      </div>
    `
  }
}

// Exportar historial como JSON
function exportHistory() {
  const dataStr = JSON.stringify(dailyHistory, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  
  const link = document.createElement('a')
  link.href = URL.createObjectURL(dataBlob)
  link.download = `historial-tareas-${new Date().toISOString().split('T')[0]}.json`
  link.click()
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  // Manejar envío del formulario
  taskForm.addEventListener('submit', (e) => {
    e.preventDefault()
    const titleInput = taskForm.querySelector('#taskTitle')
    const timeInput = taskForm.querySelector('#taskTime')
    
    if (titleInput.value.trim()) {
      addTask(titleInput.value, timeInput.value)
      titleInput.value = ''
      timeInput.value = ''
      titleInput.focus()
    }
  })
  
  // Botón de exportar
  exportBtn.addEventListener('click', exportHistory)
  
  // Botón de terminar día
  endDayBtn.addEventListener('click', endCurrentDay)
  
  // Inicializar aplicación
  initApp()
})

// Hacer funciones disponibles globalmente para los onclick
window.toggleTaskComplete = toggleTaskComplete
window.toggleTaskFavorite = toggleTaskFavorite
window.deleteTask = deleteTask
