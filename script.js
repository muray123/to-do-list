document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');

    // Load tasks from LocalStorage
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Initialize
    renderTasks();

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    function addTask() {
        const content = taskInput.value.trim();
        if (content === '') return;

        const newTask = {
            id: Date.now(),
            content: content
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        taskInput.value = '';
        taskInput.focus();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        
        // Find the element and animate removal
        const element = document.querySelector(`[data-id="${id}"]`);
        if (element) {
            element.style.animation = 'slideOut 0.3s ease-out forwards';
            setTimeout(() => renderTasks(), 300);
        } else {
            renderTasks();
        }
    }

    function moveTask(index, direction) {
        if (direction === 'up' && index > 0) {
            [tasks[index], tasks[index - 1]] = [tasks[index - 1], tasks[index]];
        } else if (direction === 'down' && index < tasks.length - 1) {
            [tasks[index], tasks[index + 1]] = [tasks[index + 1], tasks[index]];
        }
        saveTasks();
        renderTasks();
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = 'task-item';
            li.setAttribute('draggable', 'true');
            li.dataset.id = task.id;
            li.dataset.index = index;

            li.innerHTML = `
                <div class="drag-handle"><i class="fa-solid fa-grip-vertical"></i></div>
                <span class="task-content">${escapeHtml(task.content)}</span>
                <div class="task-actions">
                    <button class="icon-btn btn-up" onclick="window.handleMove(${index}, 'up')" title="上に移動" ${index === 0 ? 'disabled style="opacity:0.3"' : ''}>
                        <i class="fa-solid fa-chevron-up"></i>
                    </button>
                    <button class="icon-btn btn-down" onclick="window.handleMove(${index}, 'down')" title="下に移動" ${index === tasks.length - 1 ? 'disabled style="opacity:0.3"' : ''}>
                        <i class="fa-solid fa-chevron-down"></i>
                    </button>
                    <button class="icon-btn btn-delete" onclick="window.handleDelete(${task.id})" title="削除">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            `;

            // Drag and Drop Events
            addDragEvents(li);

            taskList.appendChild(li);
        });
    }

    // Expose functions to window for onclick handlers
    window.handleDelete = (id) => deleteTask(id);
    window.handleMove = (index, direction) => moveTask(index, direction);

    // Drag and Drop Logic
    function addDragEvents(item) {
        item.addEventListener('dragstart', (e) => {
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });

        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            // Remove all drag-over classes
            document.querySelectorAll('.task-item').forEach(i => i.classList.remove('drag-over'));
        });

        item.addEventListener('dragover', (e) => {
            e.preventDefault(); // Necessary to allow dropping
            const draggingItem = document.querySelector('.dragging');
            const siblings = [...taskList.querySelectorAll('.task-item:not(.dragging)')];
            
            const nextSibling = siblings.find(sibling => {
                return e.clientY <= sibling.offsetTop + sibling.offsetHeight / 2;
            });

            taskList.insertBefore(draggingItem, nextSibling);
        });

        item.addEventListener('drop', (e) => {
            e.preventDefault();
            updateTaskOrder();
        });
    }

    function updateTaskOrder() {
        const newOrder = [];
        document.querySelectorAll('.task-item').forEach(item => {
            const id = parseInt(item.dataset.id);
            const task = tasks.find(t => t.id === id);
            if (task) newOrder.push(task);
        });
        tasks = newOrder;
        saveTasks();
        // Re-render to update indices for buttons
        renderTasks(); 
    }

    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }
});
