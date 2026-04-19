// // TaskMate Logic
// document.addEventListener('DOMContentLoaded', () => {
//     // --- State & Safely Parse LS ---
//     let tasks = [];
//     let currentUser = null;
//     let currentFilter = 'all';
//     let editTaskId = null;

//     const quotes = [
//         "Small progress is still progress 💪",
//         "The secret of getting ahead is getting started 🚀",
//         "Don't stop until you're proud 🎯",
//         "It always seems impossible until it's done ✨",
//         "Focus on being productive instead of busy 📊"
//     ];

//     try {
//         const storedTasks = localStorage.getItem('tasks');
//         if (storedTasks) tasks = JSON.parse(storedTasks);
        
//         const storedUser = localStorage.getItem('currentUser');
//         if (storedUser) currentUser = JSON.parse(storedUser);
//     } catch (e) {
//         console.error("Local storage error:", e);
//         tasks = [];
//         currentUser = null;
//     }

//     if (!Array.isArray(tasks)) tasks = [];

//     // --- DOM Elements Cache ---
//     const DOM = {
//         loginView: document.getElementById('login-view'),
//         dashboardView: document.getElementById('dashboard-view'),
//         loginForm: document.getElementById('login-form'),
//         usernameInput: document.getElementById('username'),
//         passwordInput: document.getElementById('password'),
//         welcomeMessage: document.getElementById('welcome-message'),
//         greeting: document.getElementById('greeting'),
//         motivationalQuote: document.getElementById('motivational-quote'),
//         logoutBtn: document.getElementById('logout-btn'),
//         themeToggle: document.getElementById('theme-toggle'),
//         taskInput: document.getElementById('task-input'),
//         addTaskBtn: document.getElementById('add-task-btn'),
//         micBtn: document.getElementById('mic-btn'),
//         priorityInput: document.getElementById('priority-input'),
//         dueDateInput: document.getElementById('due-date-input'),
//         taskList: document.getElementById('task-list'),
//         suggestionsContainer: document.getElementById('suggestions-container'),
//         searchInput: document.getElementById('search-input'),
//         filterBtns: document.querySelectorAll('.filter-btn'),
//         totalTasks: document.getElementById('total-tasks'),
//         completedTasks: document.getElementById('completed-tasks'),
//         pendingTasks: document.getElementById('pending-tasks'),
//         progressFill: document.getElementById('progress-fill'),
//         progressPercent: document.getElementById('progress-percent'),
//         editModal: document.getElementById('edit-modal'),
//         editTaskName: document.getElementById('edit-task-name'),
//         editPriority: document.getElementById('edit-priority'),
//         editDueDate: document.getElementById('edit-due-date'),
//         saveEditBtn: document.getElementById('save-edit'),
//         cancelEditBtn: document.getElementById('cancel-edit'),
//         chatbotFab: document.getElementById('chatbot-fab'),
//         chatbotPanel: document.getElementById('chatbot-panel'),
//         closeChat: document.getElementById('close-chat'),
//         chatMessages: document.getElementById('chat-messages'),
//         chatInput: document.getElementById('chat-input'),
//         sendChat: document.getElementById('send-chat'),
//     };

//     if(!DOM.loginView || !DOM.dashboardView) return;

//     // --- Sound Engine (Web Audio API) ---
//     const playSound = (type) => {
//         try {
//             const AudioContext = window.AudioContext || window.webkitAudioContext;
//             if (!AudioContext) return;
//             const ctx = new AudioContext();
//             const osc = ctx.createOscillator();
//             const gainNode = ctx.createGain();
            
//             osc.connect(gainNode);
//             gainNode.connect(ctx.destination);
            
//             if (type === 'add') {
//                 osc.type = 'sine';
//                 osc.frequency.setValueAtTime(600, ctx.currentTime);
//                 osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
//                 gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
//                 gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
//                 osc.start(ctx.currentTime);
//                 osc.stop(ctx.currentTime + 0.1);
//             } else if (type === 'complete') {
//                 osc.type = 'sine';
//                 osc.frequency.setValueAtTime(400, ctx.currentTime);
//                 osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
//                 osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.2);
//                 gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
//                 gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
//                 osc.start(ctx.currentTime);
//                 osc.stop(ctx.currentTime + 0.2);
//             }
//         } catch (e) {
//             console.log('Audio disabled or unsupported');
//         }
//     };

//     // --- Initialization ---
//     const init = () => {
//         setupTheme();
//         if (currentUser && currentUser.username) {
//             showDashboard();
//         } else {
//             showLogin();
//         }
//         setupEventListeners();
//         setupVoiceInput();
//         setupChatbot();
//         setupRipple();
//         setTimeout(initCharts, 500); 
        
//         // Hide loading screen
//         const loader = document.getElementById('loading-screen');
//         if (loader) {
//             setTimeout(() => {
//                 loader.classList.add('hidden');
//             }, 800);
//         }
//     };

//     const setupTheme = () => {
//         const theme = localStorage.getItem('theme') || 'light-theme';
//         document.body.className = theme;
//         updateThemeIcon();
//     };

//     const updateThemeIcon = () => {
//         const icon = DOM.themeToggle.querySelector('i');
//         if (document.body.classList.contains('dark-theme')) {
//             icon.className = 'fas fa-sun';
//         } else {
//             icon.className = 'fas fa-moon';
//         }
//     };

//     // --- View Management ---
//     const showLogin = () => {
//         DOM.dashboardView.classList.remove('active');
//         DOM.loginView.classList.add('active');
//         DOM.usernameInput.value = '';
//         DOM.passwordInput.value = '';
//     };

//     const showDashboard = () => {
//         DOM.loginView.classList.remove('active');
//         DOM.dashboardView.classList.add('active');
//         updateGreeting();
//         renderSuggestions();
//         renderTasks();
//         updateStats();
//     };

//     // --- Analytics Charts ---
//     let charts = {};
//     const initCharts = () => {
//         if (!window.Chart) return;
        
//         const isDark = document.body.classList.contains('dark-theme');
//         const textColor = isDark ? '#f9fafb' : '#64748b';
//         const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
        
//         Chart.defaults.color = textColor;
//         Chart.defaults.font.family = 'Inter';

//         const ctxPie = document.getElementById('pieChart');
//         if (ctxPie && !charts.pie) {
//             charts.pie = new Chart(ctxPie, {
//                 type: 'doughnut',
//                 data: {
//                     labels: ['Completed', 'Pending'],
//                     datasets: [{ data: [0, 0], backgroundColor: ['#22c55e', '#f59e0b'], borderWidth: 0 }]
//                 },
//                 options: { responsive: true, maintainAspectRatio: false, plugins: { title: { display: true, text: 'Completion Status', color: textColor } } }
//             });
//         }

//         const ctxBar = document.getElementById('barChart');
//         if (ctxBar && !charts.bar) {
//             charts.bar = new Chart(ctxBar, {
//                 type: 'bar',
//                 data: {
//                     labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
//                     datasets: [{ label: 'Tasks Added', data: [0, 0, 0, 0, 0, 0, 0], backgroundColor: '#6366f1', borderRadius: 4 }]
//                 },
//                 options: { 
//                     responsive: true, 
//                     maintainAspectRatio: false, 
//                     scales: { 
//                         y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } },
//                         x: { grid: { color: gridColor }, ticks: { color: textColor } }
//                     }, 
//                     plugins: { title: { display: true, text: 'Weekly Activity', color: textColor }, legend: { labels: { color: textColor } } } 
//                 }
//             });
//         }

//         const ctxLine = document.getElementById('lineChart');
//         if (ctxLine && !charts.line) {
//             charts.line = new Chart(ctxLine, {
//                 type: 'line',
//                 data: {
//                     labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
//                     datasets: [{ label: 'Productivity Trend', data: [0, 0, 0, 0], borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.2)', fill: true, tension: 0.4 }]
//                 },
//                 options: { 
//                     responsive: true, 
//                     maintainAspectRatio: false, 
//                     scales: { 
//                         y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } },
//                         x: { grid: { color: gridColor }, ticks: { color: textColor } }
//                     },
//                     plugins: { title: { display: true, text: 'Monthly Trend', color: textColor }, legend: { labels: { color: textColor } } } 
//                 }
//             });
//         }
//         updateChartsData(); // Sync immediately after init
//     };

//     const updateChartsData = () => {
//         if (!charts.pie) return;
        
//         const total = tasks.length;
//         const completed = tasks.filter(t => t.completed).length;
//         const pending = total - completed;
        
//         // Update Pie
//         charts.pie.data.datasets[0].data = [completed, pending];
//         charts.pie.update();

//         // Update generic activity mapping for Bar
//         const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
//         let weekData = [0,0,0,0,0,0,0];
//         weekData[todayIdx] = total; 
//         charts.bar.data.datasets[0].data = weekData;
//         charts.bar.update();

//         // Update generic line mapping
//         charts.line.data.datasets[0].data = [0, Math.floor(total / 2), Math.floor(total * 0.8), total];
//         charts.line.update();
//     };

//     const updateGreeting = () => {
//         const hour = new Date().getHours();
//         let greetingText = "Good Morning ☀️";
//         if (hour >= 12 && hour < 17) greetingText = "Good Afternoon 🌤️";
//         else if (hour >= 17 || hour <= 23 || hour < 5) greetingText = "Good Evening 🌙";
        
//         const textToType = `${greetingText}, ${currentUser.username}!`;
//         DOM.greeting.textContent = '';
        
//         let i = 0;
//         const typeWriter = () => {
//             if (i < textToType.length) {
//                 DOM.greeting.textContent += textToType.charAt(i);
//                 i++;
//                 setTimeout(typeWriter, 40);
//             }
//         };
//         typeWriter();

//         DOM.welcomeMessage.textContent = "Welcome to TaskMate 👋 Have a nice day!";
//         if (DOM.motivationalQuote) {
//             DOM.motivationalQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
//         }
//     };

//     // --- Authentication ---
//     DOM.loginForm.addEventListener('submit', (e) => {
//         e.preventDefault();
//         const username = DOM.usernameInput.value.trim();
//         const password = DOM.passwordInput.value.trim();
        
//         if (username && password) {
//             currentUser = { username };
//             localStorage.setItem('currentUser', JSON.stringify(currentUser));
//             showDashboard();
//         }
//     });

//     DOM.logoutBtn.addEventListener('click', () => {
//         currentUser = null;
//         localStorage.removeItem('currentUser');
//         showLogin();
//     });

//     // --- Theme Toggle ---
//     DOM.themeToggle.addEventListener('click', () => {
//         const bodyClass = document.body.classList;
//         if(bodyClass.contains('dark-theme')) {
//             bodyClass.remove('dark-theme');
//             bodyClass.add('light-theme');
//         } else {
//             bodyClass.remove('light-theme');
//             bodyClass.add('dark-theme');
//         }
//         localStorage.setItem('theme', document.body.className);
//         updateThemeIcon();
        
//         // Refresh charts for theme change
//         if (charts.pie) {
//             const isDark = document.body.classList.contains('dark-theme');
//             const textColor = isDark ? '#f9fafb' : '#64748b';
//             Chart.defaults.color = textColor;
//             charts.pie.options.plugins.title.color = textColor;
//             charts.pie.update();
//             charts.bar.options.plugins.title.color = textColor;
//             charts.bar.update();
//             charts.line.options.plugins.title.color = textColor;
//             charts.line.update();
//         }
//     });

//     // --- Task Suggestions Upgrade ---
//     const suggestions = [
//         { text: 'Study', icon: '📚' },
//         { text: 'Workout', icon: '💪' },
//         { text: 'Drink water', icon: '💧' },
//         { text: 'Read book', icon: '📖' },
//         { text: 'Take a break', icon: '🧘' }
//     ];
    
//     const renderSuggestions = () => {
//         DOM.suggestionsContainer.innerHTML = '';
//         suggestions.forEach((s, index) => {
//             const chip = document.createElement('div');
//             chip.className = 'chip animate-in';
//             chip.style.animationDelay = `${index * 0.1}s`;
//             chip.innerHTML = `${s.icon} ${s.text}`;
//             chip.onclick = () => {
//                 DOM.taskInput.value = s.text;
//                 DOM.priorityInput.focus(); // Prompt user to select priority instead of auto-adding
//             };
//             DOM.suggestionsContainer.appendChild(chip);
//         });
//     };

//     DOM.taskInput.addEventListener('focus', renderSuggestions);

//     // --- Task CRUD Operations ---
//     const addTask = () => {
//         const name = DOM.taskInput.value.trim();
//         if (!name) return;

//         if (!DOM.priorityInput.value) {
//             alert('Please select a task priority!');
//             return;
//         }

//         playSound('add'); // Optional sound
//         const newTask = {
//             id: Date.now(),
//             name,
//             priority: DOM.priorityInput.value,
//             dueDate: DOM.dueDateInput.value,
//             completed: false,
//             createdAt: new Date().toISOString()
//         };

//         tasks.unshift(newTask);
//         saveAndRender();
        
//         DOM.taskInput.value = '';
//         DOM.dueDateInput.value = '';
//         DOM.priorityInput.value = '';
//     };

//     const saveAndRender = () => {
//         localStorage.setItem('tasks', JSON.stringify(tasks));
//         renderTasks();
//         updateStats();
//     };

//     const toggleComplete = (id) => {
//         tasks = tasks.map(t => {
//             if(t.id === id) {
//                 if(!t.completed) playSound('complete');
//                 return { ...t, completed: !t.completed };
//             }
//             return t;
//         });
//         saveAndRender();
//     };

//     const deleteTask = (id) => {
//         const taskEl = document.getElementById(`task-${id}`);
//         if (taskEl) {
//             taskEl.classList.add('shrink');
//             setTimeout(() => {
//                 tasks = tasks.filter(t => t.id !== id);
//                 saveAndRender();
//             }, 400);
//         } else {
//             tasks = tasks.filter(t => t.id !== id);
//             saveAndRender();
//         }
//     };

//     const openEditModal = (id) => {
//         const task = tasks.find(t => t.id === id);
//         if (!task) return;
        
//         editTaskId = id;
//         DOM.editTaskName.value = task.name;
//         DOM.editPriority.value = task.priority;
//         DOM.editDueDate.value = task.dueDate;
//         DOM.editModal.classList.add('active');
//     };

//     const closeEditModal = () => {
//         editTaskId = null;
//         DOM.editModal.classList.remove('active');
//     };

//     const saveEdit = () => {
//         if(!DOM.editTaskName.value.trim()) return;
        
//         tasks = tasks.map(t => t.id === editTaskId ? {
//             ...t,
//             name: DOM.editTaskName.value.trim(),
//             priority: DOM.editPriority.value,
//             dueDate: DOM.editDueDate.value
//         } : t);
        
//         saveAndRender();
//         closeEditModal();
//     };

//     // Global listener bindings
//     window.taskMateAPI = { toggle: toggleComplete, del: deleteTask, edit: openEditModal };

//     const setupEventListeners = () => {
//         DOM.addTaskBtn.addEventListener('click', addTask);
//         DOM.taskInput.addEventListener('keypress', (e) => {
//             if (e.key === 'Enter') addTask();
//         });

//         DOM.saveEditBtn.addEventListener('click', saveEdit);
//         DOM.cancelEditBtn.addEventListener('click', closeEditModal);
        
//         DOM.editTaskName.addEventListener('keypress', (e) => {
//             if (e.key === 'Enter') saveEdit();
//         });

//         DOM.filterBtns.forEach(btn => {
//             btn.addEventListener('click', () => {
//                 DOM.filterBtns.forEach(b => b.classList.remove('active'));
//                 btn.classList.add('active');
//                 currentFilter = btn.dataset.filter;
//                 renderTasks();
//             });
//         });

//         DOM.searchInput.addEventListener('input', renderTasks);
//     };

//     // --- Voice Input (Web Speech API) ---
//     const setupVoiceInput = () => {
//         if (!DOM.micBtn) return;
//         const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
//         if (SpeechRecognition) {
//             const recognition = new SpeechRecognition();
//             recognition.continuous = false;
//             recognition.lang = 'en-US';

//             recognition.onstart = () => {
//                 DOM.micBtn.classList.add('listening');
//             };

//             recognition.onresult = (event) => {
//                 const text = event.results[0][0].transcript;
//                 DOM.taskInput.value = text;
//                 DOM.priorityInput.focus();
//             };

//             recognition.onerror = (e) => {
//                 console.error("Speech Recognition Error:", e);
//                 DOM.micBtn.classList.remove('listening');
//             };

//             recognition.onend = () => {
//                 DOM.micBtn.classList.remove('listening');
//             };

//             DOM.micBtn.addEventListener('click', () => {
//                 recognition.start();
//             });
//         } else {
//             DOM.micBtn.style.display = 'none'; // Not supported
//         }
//     };

//     // --- Ripple Effect ---
//     const setupRipple = () => {
//         const createRipple = (event) => {
//             const button = event.currentTarget;
//             const circle = document.createElement("span");
//             const diameter = Math.max(button.clientWidth, button.clientHeight);
//             const radius = diameter / 2;

//             circle.style.width = circle.style.height = `${diameter}px`;
//             circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
//             circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
//             circle.classList.add("ripple");

//             const ripple = button.querySelector(".ripple");
//             if (ripple) ripple.remove();

//             button.appendChild(circle);
//         };

//         const buttons = document.querySelectorAll('.btn');
//         buttons.forEach(btn => btn.addEventListener("click", createRipple));
//     };

//     // --- AI Chatbot Engine ---
//     const setupChatbot = () => {
//         if (!DOM.chatbotFab) return;

//         const addChatMessage = (text, isBot = true) => {
//             const msgDiv = document.createElement('div');
//             msgDiv.className = `message ${isBot ? 'bot-message' : 'user-message'} slide-in-bottom`;
//             msgDiv.innerHTML = text.replace(/\n/g, '<br>');
//             DOM.chatMessages.appendChild(msgDiv);
//             DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
//         };

//         const handleChatbotResponse = (userText) => {
//             const lower = userText.toLowerCase();
//             let reply = "I'm not exactly sure, but I can help you add tasks! Want to add something?";
            
//             // Show typing indicator
//             const typingDiv = document.createElement('div');
//             typingDiv.className = 'message bot-message typing-indicator';
//             typingDiv.textContent = 'AI is typing';
//             DOM.chatMessages.appendChild(typingDiv);
//             DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;

//             // Language Detection (Tamil/Tanglish common particles/words)
//             const isTanglish = /(enna|panna|iruken|ah \b|konjam|illa|apram|unna|kudinga|senjutu|pannunga|vanakkam|muyarchi|thiruvinaiyakkum|padikka|padinga|kelunga|nalla|sapadu|velai|nandri)/i.test(lower);

//             if (isTanglish) {
//                 if (lower.includes('study') || lower.includes('doing') || lower.includes('suggest') || lower.includes('enna panna')) {
//                     reply = "Neenga innaiku study pannunga 📚 apram konjam rest edunga 😎";
//                 } else if (lower.includes('bored') || lower.includes('boradikuthu') || lower.includes('fun')) {
//                     reply = "Konjam workout pannunga 💪 illa music kelunga 🎧";
//                 } else if (lower.includes('plan')) {
//                     reply = "Morning: Study 📚\nAfternoon: Practice 💻\nEvening: Relax 😌"; 
//                 } else if (lower.includes('work') || lower.includes('task')) {
//                     reply = "Neenga list-la iruka pending tasks-a mudinga! ✅";
//                 } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('vanakkam')) {
//                     reply = "Vanakkam! Innaiku enna plan? 💪";
//                 } else if (lower.includes('motivation') || lower.includes('inspiring')) {
//                     reply = "Muyarchi thiruvinaiyakkum! ✨ Adutha step edunga!";
//                 } else if (lower.includes('tired')) {
//                     reply = "Konjam rest edunga, apram start pannunga 🧘";
//                 }
//             } else {
//                 // English logic
//                 if (lower.includes('what should i do') || lower.includes('doing') || lower.includes('suggest') || lower.includes('do today')) {
//                     reply = "Start with studying 📚 for 1 hour, then take a short break ☕";
//                 } else if (lower.includes('bored') || lower.includes('fun')) {
//                     reply = "You could do a quick workout 💪 or listen to some music 🎧!";
//                 } else if (lower.includes('plan')) {
//                     reply = "Morning: Study 📚\nAfternoon: Practice 💻\nEvening: Relax 😌";
//                 } else if (lower.includes('work') || lower.includes('task')) {
//                     reply = "Try focusing on your highest priority task right now! 🎯";
//                 } else if (lower.includes('hello') || lower.includes('hi')) {
//                     reply = "Hey! Let's get productive today. 💪 What do you want to accomplish?";
//                 } else if (lower.includes('motivation') || lower.includes('inspiring')) {
//                     reply = "Success starts with small steps 💪. Keep pushing forward!";
//                 } else if (lower.includes('tired')) {
//                     reply = "It's okay to take a break. Recharge and come back stronger! 🔋";
//                 }
//             }

//             setTimeout(() => {
//                 typingDiv.remove();
//                 addChatMessage(reply, true);
//             }, 1000 + Math.random() * 1000); // 1-2s Realistic bot typing delay
//         };

//         DOM.chatbotFab.addEventListener('click', () => {
//             DOM.chatbotPanel.classList.toggle('active');
//         });

//         DOM.closeChat.addEventListener('click', () => {
//             DOM.chatbotPanel.classList.remove('active');
//         });

//         const sendUserMessage = () => {
//             const text = DOM.chatInput.value.trim();
//             if (!text) return;
//             addChatMessage(text, false);
//             DOM.chatInput.value = '';
//             handleChatbotResponse(text);
//         };

//         DOM.sendChat.addEventListener('click', sendUserMessage);
//         DOM.chatInput.addEventListener('keypress', (e) => {
//             if (e.key === 'Enter') sendUserMessage();
//         });

//         // Quick Actions listener
//         const quickActionBtns = document.querySelectorAll('.chat-chip');
//         quickActionBtns.forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 const actionText = e.target.getAttribute('data-action');
//                 addChatMessage(actionText, false);
//                 handleChatbotResponse(actionText);
//             });
//         });
//     };

//     // --- Rendering ---
//     const renderTasks = () => {
//         const searchTerm = DOM.searchInput.value.toLowerCase().trim();
        
//         let filteredTasks = tasks.filter(t => {
//             const matchesSearch = t.name.toLowerCase().includes(searchTerm);
//             const matchesFilter = currentFilter === 'all' || 
//                                 (currentFilter === 'completed' && t.completed) || 
//                                 (currentFilter === 'pending' && !t.completed);
//             return matchesSearch && matchesFilter;
//         });

//         DOM.taskList.innerHTML = '';
        
//         if (filteredTasks.length === 0) {
//             DOM.taskList.innerHTML = `
//                 <div class="empty-state-container glass animate-in">
//                     <i class="fas fa-clipboard-check empty-state-icon"></i>
//                     <p class="empty-state-text">No tasks yet 😴</p>
//                     <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 10px;">Enjoy your free time!</p>
//                 </div>`;
//             return;
//         }

//         const today = new Date();
//         today.setHours(0,0,0,0);

//         filteredTasks.forEach(task => {
//             let isOverdue = false;
//             let dateDisplay = '';

//             if (task.dueDate) {
//                 const dueParams = task.dueDate.split('-'); 
//                 const dueDate = new Date(dueParams[0], dueParams[1] - 1, dueParams[2]);
//                 isOverdue = !task.completed && dueDate < today;
//                 dateDisplay = dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
//             }
            
//             const taskEl = document.createElement('div');
//             taskEl.id = `task-${task.id}`;
//             taskEl.className = `task-item slide-in-bottom ${task.completed ? 'completed' : ''}`;
            
//             taskEl.innerHTML = `
//                 <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="window.taskMateAPI.toggle(${task.id})">
//                     <i class="fas fa-check"></i>
//                 </div>
//                 <div class="task-content">
//                     <span class="task-name">${escapeHTML(task.name)}</span>
//                     <div class="task-meta">
//                         <span class="priority-badge priority-${task.priority}">${task.priority}</span>
//                         ${task.dueDate ? `
//                             <span class="date-badge ${isOverdue ? 'overdue' : ''}">
//                                 <i class="far fa-clock"></i> ${dateDisplay} ${isOverdue ? '(Overdue)' : ''}
//                             </span>
//                         ` : ''}
//                     </div>
//                 </div>
//                 <div class="task-actions">
//                     <button class="action-btn btn-edit" onclick="window.taskMateAPI.edit(${task.id})" aria-label="Edit Task">
//                         <i class="fas fa-pen"></i>
//                     </button>
//                     <button class="action-btn btn-delete" onclick="window.taskMateAPI.del(${task.id})" aria-label="Delete Task">
//                         <i class="fas fa-trash"></i>
//                     </button>
//                 </div>
//             `;
//             DOM.taskList.appendChild(taskEl);
//         });
//     };

//     const escapeHTML = (str) => {
//         return str.replace(/[&<>'"]/g, 
//             tag => ({
//                 '&': '&amp;',
//                 '<': '&lt;',
//                 '>': '&gt;',
//                 "'": '&#39;',
//                 '"': '&quot;'
//             }[tag])
//         );
//     };

//     // --- Stats Updates ---
//     const updateStats = () => {
//         const total = tasks.length;
//         const completed = tasks.filter(t => t.completed).length;
//         const pending = total - completed;
//         const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

//         DOM.totalTasks.textContent = total;
//         DOM.completedTasks.textContent = completed;
//         DOM.pendingTasks.textContent = pending;
        
//         DOM.progressFill.style.width = `${percent}%`;
//         DOM.progressPercent.textContent = `${percent}%`;

//         if (charts.pie) updateChartsData();
//     };

//     init();
// });


/**
 * ╔══════════════════════════════════════════════════╗
 *   TaskMate  ·  Enhanced Script  ·  v3.0
 *   Features:
 *   • Module pattern (no global pollution)
 *   • Toast notification system (no more alert!)
 *   • Real AI chatbot via Anthropic API
 *     — Tanglish / Tamil aware system prompt
 *   • Actual per-day chart data from localStorage
 *   • Drag-and-drop task reorder
 *   • Keyboard shortcuts (Ctrl+Enter / Esc)
 *   • Confetti burst on 100 % completion
 *   • Pending-task badge on chatbot FAB
 *   • Debounced search
 *   • Animated stat counters
 *   • Sound engine (add / complete / delete / pin)
 *   • Mic listening state
 *   • Ripple effect on buttons
 *   • Task pinning (📌 pin to top)
 * ╚══════════════════════════════════════════════════╝
 */

document.addEventListener('DOMContentLoaded', () => {

// ═══════════════════════════════════════════
//  STATE
// ═══════════════════════════════════════════
const State = (() => {
  const safeParse = (key, fallback) => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  };

  let tasks       = safeParse('tasks', []);
  if (!Array.isArray(tasks)) tasks = [];
  let currentUser = safeParse('currentUser', null);
  let currentFilter = 'all';
  let editTaskId  = null;
  let dragSrcId   = null;
  let chatHistory = [];

  const save = () => localStorage.setItem('tasks', JSON.stringify(tasks));

  return {
    get tasks()         { return tasks; },
    set tasks(v)        { tasks = v; },
    get currentUser()   { return currentUser; },
    set currentUser(v)  { currentUser = v; },
    get currentFilter() { return currentFilter; },
    set currentFilter(v){ currentFilter = v; },
    get editTaskId()    { return editTaskId; },
    set editTaskId(v)   { editTaskId = v; },
    get dragSrcId()     { return dragSrcId; },
    set dragSrcId(v)    { dragSrcId = v; },
    get chatHistory()   { return chatHistory; },
    pushChat(msg)       { chatHistory.push(msg); if(chatHistory.length > 30) chatHistory.shift(); },
    clearChat()         { chatHistory = []; },
    save,
  };
})();

// ═══════════════════════════════════════════
//  DOM CACHE
// ═══════════════════════════════════════════
const $ = id => document.getElementById(id);
const DOM = {
  loginView      : $('login-view'),
  dashboardView  : $('dashboard-view'),
  loginForm      : $('login-form'),
  username       : $('username'),
  password       : $('password'),
  greeting       : $('greeting'),
  welcomeMessage : $('welcome-message'),
  quote          : $('motivational-quote'),
  logoutBtn      : $('logout-btn'),
  themeToggle    : $('theme-toggle'),
  taskInput      : $('task-input'),
  addTaskBtn     : $('add-task-btn'),
  micBtn         : $('mic-btn'),
  priorityInput  : $('priority-input'),
  dueDateInput   : $('due-date-input'),
  taskList       : $('task-list'),
  suggestions    : $('suggestions-container'),
  searchInput    : $('search-input'),
  filterBtns     : document.querySelectorAll('.filter-btn'),
  totalTasks     : $('total-tasks'),
  completedTasks : $('completed-tasks'),
  pendingTasks   : $('pending-tasks'),
  progressFill   : $('progress-fill'),
  progressPct    : $('progress-percent'),
  editModal      : $('edit-modal'),
  editName       : $('edit-task-name'),
  editPriority   : $('edit-priority'),
  editDueDate    : $('edit-due-date'),
  saveEdit       : $('save-edit'),
  cancelEdit     : $('cancel-edit'),
  chatFab        : $('chatbot-fab'),
  chatPanel      : $('chatbot-panel'),
  closeChat      : $('close-chat'),
  chatMessages   : $('chat-messages'),
  chatInput      : $('chat-input'),
  sendChat       : $('send-chat'),
};
if (!DOM.loginView || !DOM.dashboardView) return;

// ═══════════════════════════════════════════
//  CONSTANTS
// ═══════════════════════════════════════════
const QUOTES = [
  "Small progress is still progress 💪",
  "The secret of getting ahead is getting started 🚀",
  "Don't stop until you're proud 🎯",
  "It always seems impossible until it's done ✨",
  "Focus on being productive instead of busy 📊",
  "Discipline is doing it even when you don't feel like it 🔥",
  "You don't have to be great to start, but you have to start to be great 🌱",
];

const SUGGESTIONS = [
  { text: 'Study 1 hour',  icon: '📚' },
  { text: 'Workout',       icon: '💪' },
  { text: 'Drink water',   icon: '💧' },
  { text: 'Read 20 mins',  icon: '📖' },
  { text: 'Meditate',      icon: '🧘' },
  { text: 'Plan tomorrow', icon: '📅' },
  { text: 'Clear inbox',   icon: '📬' },
  { text: 'Deep work',     icon: '🧠' },
  { text: 'Call a friend', icon: '📞' },
  { text: 'Quick walk',    icon: '🚶' },
];

// ═══════════════════════════════════════════
//  TOAST NOTIFICATION  (replaces alert!)
// ═══════════════════════════════════════════
const Toast = (() => {
  let container;
  const init = () => {
    container = document.createElement('div');
    Object.assign(container.style, {
      position: 'fixed', top: '20px', right: '20px',
      display: 'flex', flexDirection: 'column', gap: '10px',
      zIndex: '9999', pointerEvents: 'none',
    });
    document.body.appendChild(container);
  };

  const show = (message, type = 'info', duration = 3200) => {
    if (!container) init();
    const palette = { success:'#22c55e', error:'#ef4444', warning:'#f59e0b', info:'#6366f1' };
    const icons   = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
    const toast = document.createElement('div');
    Object.assign(toast.style, {
      background     : 'rgba(13,18,32,0.95)',
      backdropFilter : 'blur(20px)',
      border         : `1px solid ${palette[type]}44`,
      borderLeft     : `3px solid ${palette[type]}`,
      borderRadius   : '10px',
      padding        : '13px 18px',
      color          : '#f0ece2',
      fontSize       : '0.875rem',
      fontFamily     : 'DM Sans, sans-serif',
      boxShadow      : '0 8px 32px rgba(0,0,0,0.45)',
      display        : 'flex',
      alignItems     : 'center',
      gap            : '10px',
      maxWidth       : '320px',
      pointerEvents  : 'auto',
      cursor         : 'pointer',
      transform      : 'translateX(120%)',
      transition     : 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
    });
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    toast.onclick = () => remove(toast);
    container.appendChild(toast);
    requestAnimationFrame(() => requestAnimationFrame(() => { toast.style.transform = 'translateX(0)'; }));
    toast._timer = setTimeout(() => remove(toast), duration);
  };

  const remove = (toast) => {
    clearTimeout(toast._timer);
    toast.style.transform = 'translateX(120%)';
    setTimeout(() => toast.remove(), 380);
  };

  return {
    show,
    success : m => show(m, 'success'),
    error   : m => show(m, 'error'),
    warning : m => show(m, 'warning'),
    info    : m => show(m, 'info'),
  };
})();

// ═══════════════════════════════════════════
//  SOUND ENGINE  (Web Audio API)
// ═══════════════════════════════════════════
const Sound = (() => {
  const play = (type) => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx  = new AC();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      const t = ctx.currentTime;

      if (type === 'add') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.exponentialRampToValueAtTime(780, t + 0.12);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.start(t); osc.stop(t + 0.12);

      } else if (type === 'complete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, t);
        osc.frequency.exponentialRampToValueAtTime(600, t + 0.1);
        osc.frequency.exponentialRampToValueAtTime(1000, t + 0.22);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.start(t); osc.stop(t + 0.22);

      } else if (type === 'delete') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(80, t + 0.2);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.start(t); osc.stop(t + 0.2);

      } else if (type === 'pin') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, t);
        osc.frequency.exponentialRampToValueAtTime(1200, t + 0.08);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc.start(t); osc.stop(t + 0.08);
      }
    } catch {}
  };
  return { play };
})();

// ═══════════════════════════════════════════
//  CONFETTI  (canvas burst on 100% done)
// ═══════════════════════════════════════════
const Confetti = (() => {
  const burst = () => {
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, {
      position: 'fixed', top: '0', left: '0',
      width: '100vw', height: '100vh',
      pointerEvents: 'none', zIndex: '9000',
    });
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx    = canvas.getContext('2d');
    const pieces = Array.from({ length: 130 }, () => ({
      x  : Math.random() * canvas.width,
      y  : Math.random() * -canvas.height * 0.5,
      w  : 6 + Math.random() * 8,
      h  : 10 + Math.random() * 8,
      r  : Math.random() * Math.PI * 2,
      vx : (Math.random() - 0.5) * 4,
      vy : 2 + Math.random() * 5,
      vr : (Math.random() - 0.5) * 0.2,
      col: `hsl(${Math.random() * 360},80%,60%)`,
    }));

    let frame;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      pieces.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vy += 0.13;
        if (p.y < canvas.height + 20) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx.restore();
      });
      if (alive) frame = requestAnimationFrame(tick);
      else canvas.remove();
    };
    frame = requestAnimationFrame(tick);
    setTimeout(() => { cancelAnimationFrame(frame); canvas.remove(); }, 4000);
  };
  return { burst };
})();

// ═══════════════════════════════════════════
//  CHART ENGINE  (real daily tracking)
// ═══════════════════════════════════════════
const Charts = (() => {
  let pie, bar, line;

  const getActivityData = () => {
    const raw  = JSON.parse(localStorage.getItem('tm_activity') || '{}');
    const today = new Date();
    const dow   = today.getDay() || 7;            // Sun=7, Mon=1 … Sat=6
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (dow - 1 - i));
      const key = d.toISOString().split('T')[0];
      return raw[key] || 0;
    });
  };

  const recordActivity = () => {
    const raw = JSON.parse(localStorage.getItem('tm_activity') || '{}');
    const key = new Date().toISOString().split('T')[0];
    raw[key] = State.tasks.filter(t => t.completed).length;
    localStorage.setItem('tm_activity', JSON.stringify(raw));
  };

  const palette = () => {
    const dark = document.documentElement.dataset.theme !== 'light';
    return {
      text : dark ? '#a8a299' : '#5a5650',
      grid : dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    };
  };

  const init = () => {
    if (!window.Chart) return;
    [pie, bar, line].forEach(c => c?.destroy());
    pie = bar = line = null;

    const { text, grid } = palette();
    Chart.defaults.color        = text;
    Chart.defaults.font.family  = "'DM Sans', sans-serif";
    Chart.defaults.font.size    = 11;

    const done    = State.tasks.filter(t => t.completed).length;
    const pending = State.tasks.length - done;

    pie = new Chart($('pieChart'), {
      type: 'doughnut',
      data: {
        labels: ['Done','Pending'],
        datasets: [{ data: [done, pending],
          backgroundColor: ['#f0a500','#1c2336'],
          borderColor: ['#f0a500','#232c42'], borderWidth: 2 }],
      },
      options: { cutout:'72%', plugins:{legend:{display:false}}, animation:{duration:700} },
    });

    bar = new Chart($('barChart'), {
      type: 'bar',
      data: {
        labels: ['High','Medium','Low'],
        datasets: [{
          data: [
            State.tasks.filter(t=>t.priority==='high').length,
            State.tasks.filter(t=>t.priority==='medium').length,
            State.tasks.filter(t=>t.priority==='low').length,
          ],
          backgroundColor: ['rgba(224,92,92,0.85)','rgba(240,165,0,0.85)','rgba(79,163,224,0.85)'],
          borderRadius: 6, borderSkipped: false,
        }],
      },
      options: {
        plugins: { legend:{display:false} },
        scales: {
          x: { grid:{color:grid} },
          y: { grid:{color:grid}, ticks:{stepSize:1} },
        },
        animation: {duration:700},
      },
    });

    line = new Chart($('lineChart'), {
      type: 'line',
      data: {
        labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
        datasets: [{
          data: getActivityData(),
          borderColor: '#f0a500',
          backgroundColor: 'rgba(240,165,0,0.08)',
          fill: true, tension: 0.4, pointRadius: 4,
          pointBackgroundColor: '#f0a500', borderWidth: 2,
        }],
      },
      options: {
        plugins: { legend:{display:false} },
        scales: {
          x: { grid:{color:grid} },
          y: { grid:{color:grid}, ticks:{stepSize:1} },
        },
        animation: {duration:700},
      },
    });
  };

  const update = () => {
    if (!pie || !bar || !line) return;
    recordActivity();
    const done    = State.tasks.filter(t => t.completed).length;
    const pending = State.tasks.length - done;
    pie.data.datasets[0].data = [done, pending]; pie.update('none');
    bar.data.datasets[0].data = [
      State.tasks.filter(t=>t.priority==='high').length,
      State.tasks.filter(t=>t.priority==='medium').length,
      State.tasks.filter(t=>t.priority==='low').length,
    ]; bar.update('none');
    line.data.datasets[0].data = getActivityData(); line.update('none');
  };

  return { init, update };
})();

// ═══════════════════════════════════════════
//  RIPPLE
// ═══════════════════════════════════════════
const injectOnce = (id, css) => {
  if (!$(id)) { const s=document.createElement('style'); s.id=id; s.textContent=css; document.head.appendChild(s); }
};
injectOnce('ripple-kf','@keyframes rippleAnim{to{transform:scale(4);opacity:0}}');

const addRipple = (el) => {
  if (!el || el._ripple) return;
  el._ripple = true;
  el.style.position = 'relative';
  el.style.overflow = 'hidden';
  el.addEventListener('click', e => {
    const wave = document.createElement('span');
    const r = el.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    Object.assign(wave.style, {
      position:'absolute', pointerEvents:'none', borderRadius:'50%',
      background:'rgba(255,255,255,0.22)',
      width:d+'px', height:d+'px',
      left:(e.clientX-r.left-d/2)+'px', top:(e.clientY-r.top-d/2)+'px',
      transform:'scale(0)', animation:'rippleAnim 0.55s linear',
    });
    el.appendChild(wave);
    wave.addEventListener('animationend', ()=>wave.remove());
  });
};

// ═══════════════════════════════════════════
//  THEME
// ═══════════════════════════════════════════
const Theme = (() => {
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    document.body.className = theme + '-theme';
    localStorage.setItem('theme', theme);
    const icon = DOM.themeToggle?.querySelector('i');
    if (icon) icon.className = theme==='dark' ? 'fas fa-sun' : 'fas fa-moon';
  };
  return {
    init   : () => apply(localStorage.getItem('theme') || 'dark'),
    toggle : () => {
      const isDark = document.documentElement.dataset.theme !== 'light';
      apply(isDark ? 'light' : 'dark');
      Charts.init();
    },
  };
})();

// ═══════════════════════════════════════════
//  TYPEWRITER  (greeting animation)
// ═══════════════════════════════════════════
const typeWriter = (el, text, speed = 38) => {
  if (!el) return;
  injectOnce('blink-kf','@keyframes blink{50%{opacity:0}}');
  el.innerHTML = '';
  const cursor = document.createElement('span');
  Object.assign(cursor.style, {
    display:'inline-block', width:'2px', height:'0.9em',
    background:'var(--accent,#f0a500)', marginLeft:'3px',
    verticalAlign:'middle', animation:'blink 0.8s step-end infinite',
  });
  el.appendChild(cursor);
  let i = 0;
  const tick = () => {
    if (i < text.length) { el.insertBefore(document.createTextNode(text[i++]), cursor); setTimeout(tick, speed); }
    else setTimeout(() => cursor.remove(), 800);
  };
  tick();
};

// ═══════════════════════════════════════════
//  GREETING + QUOTE
// ═══════════════════════════════════════════
const updateGreeting = () => {
  const h = new Date().getHours();
  const period = h < 12 ? 'Morning ☀️' : h < 17 ? 'Afternoon 🌤️' : 'Evening 🌙';
  const name   = State.currentUser?.username || 'Friend';
  typeWriter(DOM.greeting, `Good ${period}, ${name}!`);
  if (DOM.welcomeMessage) DOM.welcomeMessage.textContent = 'Welcome back to TaskMate 👋 Have a great day!';
  if (DOM.quote) DOM.quote.textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
};

// ═══════════════════════════════════════════
//  SUGGESTION CHIPS
// ═══════════════════════════════════════════
const renderSuggestions = () => {
  if (!DOM.suggestions) return;
  const pool = [...SUGGESTIONS].sort(() => Math.random() - 0.5).slice(0, 5);
  DOM.suggestions.innerHTML = '';
  pool.forEach((s, i) => {
    const chip = document.createElement('div');
    chip.className = 'chip animate-in';
    chip.style.animationDelay = `${i * 0.07}s`;
    chip.textContent = `${s.icon} ${s.text}`;
    chip.addEventListener('click', () => {
      DOM.taskInput.value = s.text;
      DOM.taskInput.focus();
    });
    addRipple(chip);
    DOM.suggestions.appendChild(chip);
  });
};

// ═══════════════════════════════════════════
//  FAB BADGE  (pending task count)
// ═══════════════════════════════════════════
const updateFabBadge = () => {
  if (!DOM.chatFab) return;
  let badge = DOM.chatFab.querySelector('.fab-badge');
  const pending = State.tasks.filter(t => !t.completed).length;
  if (pending > 0) {
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'fab-badge';
      Object.assign(badge.style, {
        position:'absolute', top:'-6px', right:'-6px',
        width:'20px', height:'20px',
        background:'#ef4444', color:'#fff',
        borderRadius:'50%', fontSize:'0.65rem',
        fontWeight:'700', display:'flex',
        alignItems:'center', justifyContent:'center',
        border:'2px solid var(--bg-0,#070b14)',
        fontFamily:"'DM Sans', sans-serif",
      });
      DOM.chatFab.style.position = 'relative';
      DOM.chatFab.appendChild(badge);
    }
    badge.textContent = pending > 99 ? '99+' : pending;
  } else {
    badge?.remove();
  }
};

// ═══════════════════════════════════════════
//  STATS  (animated counter)
// ═══════════════════════════════════════════
injectOnce('statpop-kf','@keyframes statPop{0%{transform:scale(1.4);color:var(--accent,#f0a500)}100%{transform:scale(1)}}');

const animateCounter = (el, to) => {
  if (!el) return;
  el.textContent = to;
  el.style.animation = 'none';
  requestAnimationFrame(() => { el.style.animation = 'statPop 0.35s cubic-bezier(0.34,1.56,0.64,1)'; });
};

const updateStats = () => {
  const total     = State.tasks.length;
  const completed = State.tasks.filter(t => t.completed).length;
  const pending   = total - completed;
  const pct       = total === 0 ? 0 : Math.round((completed / total) * 100);

  animateCounter(DOM.totalTasks, total);
  animateCounter(DOM.completedTasks, completed);
  animateCounter(DOM.pendingTasks, pending);

  if (DOM.progressFill) DOM.progressFill.style.width = `${pct}%`;
  if (DOM.progressPct)  DOM.progressPct.textContent  = `${pct}%`;

  if (pct === 100 && total > 0) {
    Confetti.burst();
    Toast.success('🎉 Sema! All tasks done! You crushed it today!');
  }

  updateFabBadge();
  Charts.update();
};

// ═══════════════════════════════════════════
//  ESCAPE HTML
// ═══════════════════════════════════════════
const escHtml = str =>
  str.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));

// ═══════════════════════════════════════════
//  TASK RENDERING
// ═══════════════════════════════════════════
const renderTasks = () => {
  const search = (DOM.searchInput?.value || '').toLowerCase().trim();
  const sorted = [...State.tasks].sort((a,b) => (b.pinned?1:0) - (a.pinned?1:0));

  const filtered = sorted.filter(t => {
    const matchSearch = !search || t.name.toLowerCase().includes(search);
    const matchFilter =
      State.currentFilter === 'all'
      || (State.currentFilter === 'completed' && t.completed)
      || (State.currentFilter === 'pending'   && !t.completed);
    return matchSearch && matchFilter;
  });

  DOM.taskList.innerHTML = '';

  if (filtered.length === 0) {
    DOM.taskList.innerHTML = `
      <div style="text-align:center;padding:60px 20px;color:#6b6560">
        <div style="font-size:3rem;margin-bottom:16px;opacity:0.3">📋</div>
        <p style="font-size:0.95rem">${search ? 'No tasks match your search.' : 'No tasks yet — add something!'}</p>
      </div>`;
    return;
  }

  const today = new Date(); today.setHours(0,0,0,0);

  filtered.forEach(task => {
    let dueHtml = '';
    if (task.dueDate) {
      const [y,m,d] = task.dueDate.split('-').map(Number);
      const due     = new Date(y, m-1, d);
      const overdue = !task.completed && due < today;
      const label   = due.toLocaleDateString('en-US', { month:'short', day:'numeric' });
      dueHtml = `<span class="date-badge${overdue?' overdue':''}">
                   <i class="far fa-clock"></i> ${label}${overdue?' · overdue':''}
                 </span>`;
    }

    const el = document.createElement('div');
    el.id        = `task-${task.id}`;
    el.className = `task-item slide-in-bottom${task.completed?' completed':''} priority-${task.priority}`;
    el.draggable = true;
    el.dataset.id = task.id;

    el.innerHTML = `
      <div class="task-checkbox${task.completed?' checked':''}" data-id="${task.id}">
        <i class="fas fa-check"></i>
      </div>
      <div class="task-content" style="flex:1;min-width:0">
        <span class="task-name">${escHtml(task.name)}</span>
        ${task.pinned ? '<span style="font-size:0.68rem;color:var(--accent,#f0a500);margin-left:8px;vertical-align:middle">📌</span>' : ''}
        <div class="task-meta">
          <span class="priority-badge priority-${task.priority}">${task.priority}</span>
          ${dueHtml}
        </div>
      </div>
      <div class="task-actions">
        <button class="action-btn btn-pin" data-id="${task.id}"
                title="${task.pinned?'Unpin':'Pin task'}"
                style="color:${task.pinned?'var(--accent,#f0a500)':''}">
          <i class="fas fa-thumbtack"></i>
        </button>
        <button class="action-btn btn-edit"   data-id="${task.id}" title="Edit">
          <i class="fas fa-pen"></i>
        </button>
        <button class="action-btn btn-delete" data-id="${task.id}" title="Delete">
          <i class="fas fa-trash"></i>
        </button>
      </div>`;

    DOM.taskList.appendChild(el);

    // Events
    el.querySelector('.task-checkbox').addEventListener('click', () => toggleComplete(task.id));
    el.querySelector('.btn-pin')      .addEventListener('click', () => togglePin(task.id));
    el.querySelector('.btn-edit')     .addEventListener('click', () => openEdit(task.id));
    el.querySelector('.btn-delete')   .addEventListener('click', () => deleteTask(task.id));

    // Drag-and-drop reorder
    el.addEventListener('dragstart', e => {
      State.dragSrcId = task.id;
      e.dataTransfer.effectAllowed = 'move';
      setTimeout(() => el.style.opacity = '0.4', 0);
    });
    el.addEventListener('dragend',  () => { el.style.opacity='1'; });
    el.addEventListener('dragover', e => {
      e.preventDefault(); e.dataTransfer.dropEffect='move';
      el.style.outline = '2px dashed var(--accent,#f0a500)';
    });
    el.addEventListener('dragleave', () => { el.style.outline=''; });
    el.addEventListener('drop', e => {
      e.preventDefault(); el.style.outline='';
      if (State.dragSrcId === task.id) return;
      const si = State.tasks.findIndex(t => t.id === State.dragSrcId);
      const di = State.tasks.findIndex(t => t.id === task.id);
      if (si<0||di<0) return;
      const [moved] = State.tasks.splice(si,1);
      State.tasks.splice(di,0,moved);
      State.save(); renderTasks(); updateStats();
    });

    el.querySelectorAll('.action-btn').forEach(addRipple);
  });
};

// ═══════════════════════════════════════════
//  TASK CRUD
// ═══════════════════════════════════════════
const addTask = () => {
  const name = DOM.taskInput?.value.trim();
  if (!name)  { Toast.warning('Enter a task name!'); DOM.taskInput?.focus(); return; }

  const priority = DOM.priorityInput?.value;
  if (!priority) { Toast.warning('Pick a priority first!'); DOM.priorityInput?.focus(); return; }

  const task = {
    id: Date.now(), name, priority,
    dueDate: DOM.dueDateInput?.value || '',
    completed: false, pinned: false,
    createdAt: new Date().toISOString(),
  };

  State.tasks.unshift(task);
  State.save();
  Sound.play('add');

  if (DOM.taskInput)    DOM.taskInput.value = '';
  if (DOM.priorityInput) DOM.priorityInput.value = '';
  if (DOM.dueDateInput) DOM.dueDateInput.value = '';

  renderTasks(); updateStats();
  Toast.success('Task added 🚀');
};

const toggleComplete = (id) => {
  const t = State.tasks.find(t => t.id === id);
  if (!t) return;
  t.completed = !t.completed;
  if (t.completed) {
    Sound.play('complete');
    Toast.success(`Done: "${t.name.slice(0,28)}" ✅`);
  }
  State.save(); renderTasks(); updateStats();
};

const togglePin = (id) => {
  const t = State.tasks.find(t => t.id === id);
  if (!t) return;
  t.pinned = !t.pinned;
  Sound.play('pin');
  State.save(); renderTasks(); updateStats();
  Toast.info(t.pinned ? '📌 Pinned to top!' : 'Unpinned');
};

const deleteTask = (id) => {
  const el = $(`task-${id}`);
  Sound.play('delete');
  const doDelete = () => {
    State.tasks = State.tasks.filter(t => t.id !== id);
    State.save(); renderTasks(); updateStats();
    Toast.info('Task deleted');
  };
  if (el) {
    el.style.transition = 'all 0.32s ease';
    el.style.opacity    = '0';
    el.style.transform  = 'translateX(30px)';
    el.querySelectorAll('button').forEach(b => b.disabled = true);
    setTimeout(doDelete, 340);
  } else doDelete();
};

const openEdit = (id) => {
  const t = State.tasks.find(t => t.id === id);
  if (!t) return;
  State.editTaskId       = id;
  DOM.editName.value     = t.name;
  DOM.editPriority.value = t.priority;
  DOM.editDueDate.value  = t.dueDate || '';
  DOM.editModal.classList.add('active');
  DOM.editName.focus();
};

const closeEdit = () => {
  State.editTaskId = null;
  DOM.editModal.classList.remove('active');
};

const saveEdit = () => {
  const name = DOM.editName?.value.trim();
  if (!name) { Toast.warning('Task name cannot be empty!'); return; }
  const t = State.tasks.find(t => t.id === State.editTaskId);
  if (!t) return;
  t.name = name; t.priority = DOM.editPriority.value; t.dueDate = DOM.editDueDate.value;
  State.save(); renderTasks(); updateStats(); closeEdit();
  Toast.success('Task updated ✏️');
};

// ═══════════════════════════════════════════
//  VIEW MANAGEMENT
// ═══════════════════════════════════════════
const showView = (v) => {
  DOM.loginView.classList.toggle('active', v === 'login');
  DOM.dashboardView.classList.toggle('active', v === 'dashboard');
};

const showDashboard = () => {
  showView('dashboard');
  updateGreeting();
  renderSuggestions();
  renderTasks();
  updateStats();
  setTimeout(Charts.init, 400);
};

const showLogin = () => {
  showView('login');
  if (DOM.username) DOM.username.value = '';
  if (DOM.password) DOM.password.value = '';
};

// ═══════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════
DOM.loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const username = DOM.username.value.trim();
  const password = DOM.password.value.trim();
  if (!username || !password) { Toast.warning('Fill in all fields!'); return; }
  State.currentUser = { username };
  localStorage.setItem('currentUser', JSON.stringify(State.currentUser));
  showDashboard();
});

DOM.logoutBtn?.addEventListener('click', () => {
  State.currentUser = null; State.clearChat();
  localStorage.removeItem('currentUser');
  showLogin();
});

// ═══════════════════════════════════════════
//  SEARCH  (debounced 200ms)
// ═══════════════════════════════════════════
let searchTimer;
DOM.searchInput?.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderTasks, 200);
});

// ═══════════════════════════════════════════
//  FILTER
// ═══════════════════════════════════════════
DOM.filterBtns.forEach(btn => {
  addRipple(btn);
  btn.addEventListener('click', () => {
    DOM.filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    State.currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ═══════════════════════════════════════════
//  TASK INPUT EVENTS
// ═══════════════════════════════════════════
DOM.addTaskBtn?.addEventListener('click', addTask);
addRipple(DOM.addTaskBtn);

DOM.taskInput?.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) addTask();  // Ctrl+Enter
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) addTask();  // plain Enter too
});

// ═══════════════════════════════════════════
//  EDIT MODAL EVENTS
// ═══════════════════════════════════════════
DOM.saveEdit?.addEventListener('click', saveEdit);
addRipple(DOM.saveEdit);
DOM.cancelEdit?.addEventListener('click', closeEdit);
DOM.editModal?.addEventListener('click', e => { if (e.target === DOM.editModal) closeEdit(); });
DOM.editName?.addEventListener('keydown', e => { if (e.key === 'Enter') saveEdit(); });

// ═══════════════════════════════════════════
//  KEYBOARD SHORTCUTS
// ═══════════════════════════════════════════
document.addEventListener('keydown', e => {
  // Esc closes modal and chat
  if (e.key === 'Escape') { closeEdit(); DOM.chatPanel?.classList.remove('active'); }
  // Ctrl+/ focuses task input
  if ((e.ctrlKey||e.metaKey) && e.key === '/') {
    e.preventDefault(); DOM.taskInput?.focus();
    Toast.info('Type and press Enter to add task ⌨️');
  }
});

// ═══════════════════════════════════════════
//  VOICE INPUT
// ═══════════════════════════════════════════
const setupVoice = () => {
  if (!DOM.micBtn) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { DOM.micBtn.style.display = 'none'; return; }

  const rec = new SR();
  rec.lang = 'en-US'; rec.continuous = false; rec.interimResults = false;

  rec.onstart  = () => {
    DOM.micBtn.classList.add('listening');
    DOM.micBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
    Toast.info('🎤 Listening… speak now');
  };
  rec.onresult = e => {
    DOM.taskInput.value = e.results[0][0].transcript;
    DOM.priorityInput?.focus();
  };
  rec.onerror  = () => Toast.error('Voice input failed 😕');
  rec.onend    = () => {
    DOM.micBtn.classList.remove('listening');
    DOM.micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
  };

  DOM.micBtn.addEventListener('click', () => { try { rec.start(); } catch {} });
};

// ═══════════════════════════════════════════
//  AI CHATBOT  — Local JS Logic
// ═══════════════════════════════════════════
const Chat = (() => {
  const appendMsg = (text, role) => {
    if (!DOM.chatMessages) return;
    const div = document.createElement('div');
    div.className = `message ${role==='bot'?'bot-message':'user-message'} slide-in-bottom`;
    div.innerHTML = escHtml(text).replace(/\n/g, '<br>');
    DOM.chatMessages.appendChild(div);
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
  };

  const appendThinking = () => {
    if (!DOM.chatMessages) return null;
    const div = document.createElement('div');
    div.className = 'message bot-message typing-indicator';
    div.innerHTML = `AI is typing...`;
    DOM.chatMessages.appendChild(div);
    DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
    return div;
  };

  const getResponse = (text) => {
    const msg = text.toLowerCase();

    const isTanglish = ["enna", "panna", "iruken", "da"].some(word => msg.includes(word));

    const pickResp = (arrE, arrT) => isTanglish ? arrT[Math.floor(Math.random() * arrT.length)] : arrE[Math.floor(Math.random() * arrE.length)];

    if (msg.includes("bored") || msg.includes("bor") || msg.includes("boar")) {
      return pickResp(
        [
          "Try something fun 😄 like listening to music 🎧, going for a walk 🚶 or a quick workout 💪",
          "It's normal to feel bored. Why not stretch a bit or listen to a nice podcast? 🎵",
          "When bored, organizing your workspace usually feels great and productive! ✨"
        ],
        [
          "Konjam workout pannunga 💪 illa music kelunga 🎧",
          "Bore adicha oru chinna walk poitu vaanga 🚶",
          "Entertainment ku edhaavathu pannunga! Oru padam paakkalama? 🍿"
        ]
      );
    }

    if (msg.includes("enna panna") || msg.includes("what to do")) {
      return pickResp(
        [
          "You can start with a simple task 📚, then take a break ☕ and continue with something productive 💻",
          "Look at your pending tasks and pick the easiest one to get started! ✅",
          "Why not start by planning your day or clearing your inbox? 📅"
        ],
        [
          "Oru simple task eduthu mudinga 📚 apram rest edunga ☕",
          "Chinna task la start pannunga 💻 ungalukke oru flow kedaikkum ✨",
          "Konjam fresh aayitu entha task priority mukkiyamo atha start pannunga 🎯"
        ]
      );
    }

    if (msg.includes("plan") || msg.includes("today")) {
      const defaultPlan = "Morning: Study 📚\nAfternoon: Practice 💻\nEvening: Relax 😌";
      const altPlan = "Morning: Deep Work 🧠\nAfternoon: Meetings & Admin 📊\nEvening: Workout & Chill 🛋️";
      return pickResp([defaultPlan, altPlan], [defaultPlan, altPlan]);
    }

    if (msg.includes("study")) {
      return pickResp(
        [
          "Start with studying 📚 for 1 hour, then take a break ☕",
          "Block distractions and focus on your hardest study topic first! 🧠",
          "Remember to use the Pomodoro technique for studying! 🍅"
        ],
        [
          "Neenga innaiku study pannunga 📚 apram konjam rest edunga 😎",
          "First mukkiyamana topic eduthu padinga, apram chinna break edunga 💡",
          "Focus miss aagama oru 1 hour study pannunga! You can do it! 💪"
        ]
      );
    }

    if (msg.includes("tired") || msg.includes("sleep")) {
      return pickResp(
        [
          "Take some rest 😴 or have a short break ☕. Don't overwork!",
          "A quick 20-minute power nap will recharge you ⚡ Go sleep!",
          "Close your eyes and breathe for a moment 🧘 Health comes first!"
        ],
        [
          "Konjam rest edunga 😴 illa oru break edunga ☕",
          "Sariyana thookkam mukkiyam! Thungunga ✨",
          "Romba tired ah iruntha work mudichitu rest panna paarunga 🧘"
        ]
      );
    }

    if (msg.includes("task")) {
      return pickResp(
        [
          "Let's check your pending tasks and tackle the highest priority first! ✅",
          "Review your task list and start crossing things off! 📋"
        ],
        [
          "Unga pending tasks-a first mudippom! ✅",
          "Mukkiyamana task eduthu mudikka try pannunga 🔥"
        ]
      );
    }

    if (msg.includes("motivation")) {
      return pickResp(
        [
          "Small progress is still progress 💪",
          "The secret of getting ahead is getting started! ✨",
          "Don't stop when you're tired. Stop when you're done! 🚀"
        ],
        [
          "Chinna progress kuda periya success ku start 💪",
          "Vidaamuyarchi viswaroopa vetri! Try pannite irunga 🔥",
          "Muyarchi thiruvinaiyakkum! Kallum kaniyaagum ✊"
        ]
      );
    }

    return pickResp(
      [
        "Tell me what you feel 😄 I can suggest something useful!",
        "I'm here to help! Ask me about your tasks or how to plan your day 😊",
        "Not sure what to do? You can say 'I am bored' or 'plan my day'! ✨"
      ],
      [
        "Tell me what you feel 😄 I can suggest something useful!",
        "Naan help panna ready 😎 task illa plan pathi kekunga!",
        "Enna aidchu? Free ah sollunga naa help panren ✨"
      ]
    );
  };

  const send = (text) => {
    if (!text) return;
    if (DOM.chatInput) DOM.chatInput.value = '';
    appendMsg(text, 'user');
    State.pushChat({ role: 'user', content: text });

    const thinking = appendThinking();

    // 1-2 sec delay
    const delay = Math.floor(Math.random() * 1000) + 1000;
    
    setTimeout(() => {
        thinking?.remove();
        const reply = getResponse(text);
        appendMsg(reply, 'bot');
        State.pushChat({ role: 'assistant', content: reply });
    }, delay);
  };

  const init = () => {
    DOM.chatFab?.addEventListener('click', () => DOM.chatPanel?.classList.toggle('active'));
    DOM.closeChat?.addEventListener('click', () => DOM.chatPanel?.classList.remove('active'));
    DOM.sendChat?.addEventListener('click', () => send(DOM.chatInput?.value.trim()));
    DOM.chatInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter') send(DOM.chatInput.value.trim());
    });
    // Quick chips (support both data-action and data-prompt)
    document.querySelectorAll('.chat-chip, .qchip').forEach(chip => {
      chip.addEventListener('click', () => {
        const prompt = chip.dataset.action || chip.dataset.prompt || chip.textContent.trim();
        send(prompt);
      });
      addRipple(chip);
    });
  };

  return { init, send };
})();

// ═══════════════════════════════════════════
//  THEME TOGGLE
// ═══════════════════════════════════════════
DOM.themeToggle?.addEventListener('click', Theme.toggle);

// ═══════════════════════════════════════════
//  BOOT
// ═══════════════════════════════════════════
const boot = () => {
  Theme.init();
  setupVoice();
  Chat.init();
  [DOM.addTaskBtn, DOM.saveEdit, DOM.cancelEdit].forEach(addRipple);

  const loader = $('loading-screen');
  if (loader) setTimeout(() => loader.classList.add('hidden'), 800);

  const today = new Date().toISOString().split('T')[0];
  if (DOM.dueDateInput) DOM.dueDateInput.min = today;
  if (DOM.editDueDate)  DOM.editDueDate.min  = today;

  if (State.currentUser?.username) showDashboard();
  else showLogin();
};

boot();

}); // end DOMContentLoaded