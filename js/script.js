// 1. Ambil Referensi Elemen DOM
const todoContainer = document.getElementById('kontener_todo'); 
const taskInput = document.getElementById('input_nama');
const dateInput = document.getElementById('input_tanggal');
const addButton = document.getElementById('addButton');
const taskListBody = document.getElementById('taskListBody');
const deleteAllButton = document.getElementById('deleteAllButton');
const noTaskFoundMessage = document.getElementById('noTaskFoundMessage');
const filterDropdown = document.getElementById('filterDropdown'); 

const curtain = document.getElementById('curtain');
const curtainLogo = document.getElementById('curtain-logo');

// Array Global untuk Menyimpan Tugas
let tasks = [];
let currentFilter = 'all'; 

// ===========================================
// INISIALISASI & ANIMASI (DURASI LEBIH CEPAT)
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Mulai Animasi Tirai
    if (curtain) {
        startCurtainAnimation();
    } else {
        startIntroAnimation();
    }

    // 2. Muat Data
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    filterDropdown.value = currentFilter; 
});

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function startCurtainAnimation() {
    if (!curtain) return;
    curtain.addEventListener('animationend', handleInitialAnimationEnd);
}

function handleInitialAnimationEnd(event) {
    if (event.animationName !== 'initialCurtainDown') return;

    curtain.removeEventListener('animationend', handleInitialAnimationEnd);

    // 1. Tampilkan logo/teks & Mulai pantulan
    curtainLogo.style.opacity = 1;
    curtainLogo.style.animationPlayState = 'running'; 

    // 2. Jeda waktu (DURASI LEBIH CEPAT: 800ms)
    setTimeout(() => {
        // Hentikan logo dan picu animasi NAIK
        curtainLogo.style.opacity = 0;
        curtainLogo.style.animationPlayState = 'paused'; 
        
        // DURASI NAIK LEBIH CEPAT: 0.4s
        curtain.style.animation = 'finalCurtainUp 0.4s ease-in-out forwards'; 
        
        curtain.addEventListener('animationend', handleFinalAnimationEnd);
        
    }, 800); 
}

function handleFinalAnimationEnd() {
    // Hapus tirai dan mulai animasi Todo List
    curtain.remove(); 
    startIntroAnimation(); 
    renderTasks(); 
}

function startIntroAnimation() {
    todoContainer.classList.add('show');
}

// ===========================================
// FUNGSI INTI CRUD & TAMPILAN
// ===========================================

function addTask() {
    const name = taskInput.value.trim();
    const date = dateInput.value;

    if (name === "" || date === "") {
        alert("Nama Tugas dan Tanggal tidak boleh kosong!");
        return;
    }

    const newTask = {
        id: Date.now(),
        name: name,
        date: date,
        status: 'pending'
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();

    taskInput.value = '';
    dateInput.value = '';
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function toggleStatus(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                status: task.status === 'pending' ? 'completed' : 'pending'
            };
        }
        return task;
    });
    saveTasks();
    renderTasks();
}

function renderTasks() {
    taskListBody.innerHTML = '';
    
    const tasksToRender = tasks.filter(task => {
        if (currentFilter === 'all') return true;
        return task.status === currentFilter; 
    });

    tasksToRender.forEach(task => {
        const row = document.createElement('tr');
        if (task.status === 'completed') {
            row.classList.add('task-done');
        }
        
        row.innerHTML = `
            <td>${task.name}</td>
            <td>${task.date}</td>
            <td>${task.status === 'completed' ? 'Selesai' : 'Pending'}</td>
            <td class="action-buttons">
                <button class="complete-btn" data-id="${task.id}">${task.status === 'completed' ? 'Undo' : 'Selesai'}</button>
                <button class="delete-btn" data-id="${task.id}">Hapus</button>
            </td>
        `;

        taskListBody.appendChild(row);
    });
    
    checkEmptyList();
}

function checkEmptyList() {
    if (tasks.length === 0) {
        noTaskFoundMessage.style.display = 'block';
    } else {
        noTaskFoundMessage.style.display = 'none';
    }
}

// ===========================================
// EVENT LISTENERS
// ===========================================

addButton.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

deleteAllButton.addEventListener('click', () => {
    if (confirm("Apakah Anda yakin ingin menghapus SEMUA tugas?")) {
        tasks = []; 
        saveTasks(); 
        renderTasks(); 
    }
});

filterDropdown.addEventListener('change', (event) => {
    currentFilter = event.target.value; 
    renderTasks();
});

taskListBody.addEventListener('click', (event) => {
    const target = event.target;
    if (!target.dataset.id) return;
    const taskId = parseInt(target.dataset.id);

    if (target.classList.contains('delete-btn')) {
        deleteTask(taskId);
    } else if (target.classList.contains('complete-btn')) {
        toggleStatus(taskId);
    }
});