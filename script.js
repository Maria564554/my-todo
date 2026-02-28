// Ждём полной загрузки DOM, чтобы начать работу
document.addEventListener('DOMContentLoaded', () => {

    // ----- ЭЛЕМЕНТЫ СО СТРАНИЦЫ -----
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const clearBtn = document.getElementById('clear-btn');

    // ----- МАССИВ ЗАДАЧ -----
    let todos = [];

    // ----- ЗАГРУЗКА ИЗ LOCALSTORAGE ПРИ СТАРТЕ -----
    function loadFromStorage() {
        const stored = localStorage.getItem('todos');
        if (stored) {
            try {
                todos = JSON.parse(stored);
            } catch (e) {
                todos = [];
            }
        } else {
            todos = []; // если ничего нет – пустой массив
        }
    }

    // ----- СОХРАНЕНИЕ В LOCALSTORAGE -----
    function saveToStorage() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    // ----- ОТРИСОВКА СПИСКА -----
    function render() {
        // Если задач нет – показываем пустоту
        if (todos.length === 0) {
            todoList.innerHTML = '<li class="list-group-item text-muted text-center">Задач пока нет</li>';
            return;
        }

        // Проходим по каждому элементу и генерируем HTML
        let html = '';
        todos.forEach(todo => {
            // Отмечаем класс completed, если задача выполнена
            const textClass = todo.completed ? 'completed' : '';
            const checkedAttr = todo.completed ? 'checked' : '';

            html += `
                <li class="list-group-item d-flex align-items-center" data-id="${todo.id}">
                    <input type="checkbox" class="form-check-input me-2" ${checkedAttr}>
                    <span class="flex-grow-1 ${textClass}">${escapeHtml(todo.text)}</span>
                    <button class="delete-btn" title="Удалить">
                        <i class="bi bi-x-circle"></i>
                    </button>
                </li>
            `;
        });
        todoList.innerHTML = html;
    }

    // ----- ЗАЩИТА ОТ XSS (экранирование HTML) -----
    function escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // ----- ГЕНЕРАЦИЯ УНИКАЛЬНОГО ID -----
    function generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 5);
    }

    // ----- ДОБАВЛЕНИЕ НОВОЙ ЗАДАЧИ -----
    function addTodo(text) {
        if (text.trim() === '') return; // игнорируем пустые строки

        const newTodo = {
            id: generateId(),
            text: text.trim(),
            completed: false
        };
        todos.push(newTodo);
        saveToStorage();
        render();
    }

    // ----- ПЕРЕКЛЮЧЕНИЕ СОСТОЯНИЯ ЧЕКБОКСА -----
    function toggleTodo(id, completed) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = completed;
            saveToStorage();
            render(); // перерисовываем, чтобы применить класс completed
        }
    }

    // ----- УДАЛЕНИЕ ОДНОЙ ЗАДАЧИ -----
    function deleteTodo(id) {
        todos = todos.filter(t => t.id !== id);
        saveToStorage();
        render();
    }

    // ----- ОЧИСТКА ВСЕГО СПИСКА -----
    function clearAll() {
        if (confirm('Удалить все задачи?')) {
            todos = [];
            saveToStorage();
            render();
        }
    }

    // ===== ОБРАБОТЧИКИ СОБЫТИЙ =====

    // 1. Добавление задачи через форму
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault(); // не перезагружаем страницу
        addTodo(todoInput.value);
        todoInput.value = ''; // очищаем поле
        todoInput.focus();    // фокус для быстрого ввода
    });

    // 2. Клики по списку (делегирование событий)
    todoList.addEventListener('click', (e) => {
        // Проверяем, что кликнули по чекбоксу
        if (e.target.classList.contains('form-check-input')) {
            const li = e.target.closest('li');
            const id = li.dataset.id;
            const completed = e.target.checked;
            toggleTodo(id, completed);
        }

        // Проверяем, что кликнули по кнопке удаления (или её иконке)
        if (e.target.closest('.delete-btn')) {
            const li = e.target.closest('li');
            const id = li.dataset.id;
            deleteTodo(id);
        }
    });

    // 3. Очистка всего списка
    clearBtn.addEventListener('click', clearAll);

    // ----- СТАРТ: загружаем данные и рисуем -----
    loadFromStorage();
    render();
});