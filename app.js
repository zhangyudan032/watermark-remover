// 数据存储管理
class StorageManager {
    constructor() {
        this.usersKey = 'fitness_users';
        this.currentUserKey = 'fitness_current_user';
    }

    // 用户管理
    getUsers() {
        const users = localStorage.getItem(this.usersKey);
        return users ? JSON.parse(users) : {};
    }

    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    }

    getCurrentUser() {
        return localStorage.getItem(this.currentUserKey);
    }

    setCurrentUser(username) {
        localStorage.setItem(this.currentUserKey, username);
    }

    clearCurrentUser() {
        localStorage.removeItem(this.currentUserKey);
    }

    // 用户数据管理
    getUserData(username, key) {
        const userKey = `fitness_${username}_${key}`;
        const data = localStorage.getItem(userKey);
        return data ? JSON.parse(data) : (key === 'exercises' ? this.getDefaultExercises() : []);
    }

    saveUserData(username, key, data) {
        const userKey = `fitness_${username}_${key}`;
        localStorage.setItem(userKey, JSON.stringify(data));
    }

    // 默认动作库
    getDefaultExercises() {
        return [
            { id: 1, name: '卧推', category: '胸部', description: '平躺推举杠铃' },
            { id: 2, name: '深蹲', category: '腿部', description: '负重深蹲训练' },
            { id: 3, name: '硬拉', category: '背部', description: '杠铃硬拉' },
            { id: 4, name: '引体向上', category: '背部', description: '悬垂引体向上' },
            { id: 5, name: '肩推', category: '肩部', description: '站姿或坐姿肩推' },
            { id: 6, name: '弯举', category: '手臂', description: '哑铃或杠铃弯举' },
            { id: 7, name: '平板支撑', category: '核心', description: '核心力量训练' },
            { id: 8, name: '跑步', category: '有氧', description: '有氧运动' }
        ];
    }
}

// 应用主类
class FitnessApp {
    constructor() {
        this.storage = new StorageManager();
        this.currentUser = null;
        this.workoutChart = null;
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupEventListeners();
    }

    // 检查认证状态
    checkAuth() {
        const currentUser = this.storage.getCurrentUser();
        if (currentUser) {
            this.currentUser = currentUser;
            this.showApp();
        } else {
            this.showAuth();
        }
    }

    // 显示认证界面
    showAuth() {
        document.getElementById('auth-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    }

    // 显示主应用
    showApp() {
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        document.getElementById('current-user').textContent = `👤 ${this.currentUser}`;
        this.loadData();
    }

    // 设置事件监听器
    setupEventListeners() {
        // 认证相关
        document.getElementById('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            this.switchAuthForm('register');
        });

        document.getElementById('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            this.switchAuthForm('login');
        });

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // 标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // 训练记录
        document.getElementById('add-record-btn').addEventListener('click', () => {
            this.openRecordModal();
        });

        document.getElementById('record-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveRecord();
        });

        document.getElementById('cancel-record').addEventListener('click', () => {
            this.closeRecordModal();
        });

        // 动作库
        document.getElementById('add-exercise-btn').addEventListener('click', () => {
            this.openExerciseModal();
        });

        document.getElementById('exercise-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveExercise();
        });

        document.getElementById('cancel-exercise').addEventListener('click', () => {
            this.closeExerciseModal();
        });

        // 模态框关闭
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal.id === 'record-modal') {
                    this.closeRecordModal();
                } else if (modal.id === 'exercise-modal') {
                    this.closeExerciseModal();
                }
            });
        });

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                if (e.target.id === 'record-modal') {
                    this.closeRecordModal();
                } else if (e.target.id === 'exercise-modal') {
                    this.closeExerciseModal();
                }
            }
        });
    }

    // 切换认证表单
    switchAuthForm(form) {
        if (form === 'login') {
            document.getElementById('login-form').classList.add('active');
            document.getElementById('register-form').classList.remove('active');
        } else {
            document.getElementById('register-form').classList.add('active');
            document.getElementById('login-form').classList.remove('active');
        }
    }

    // 处理登录
    handleLogin() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            alert('请输入用户名和密码');
            return;
        }

        const users = this.storage.getUsers();
        if (users[username] && users[username].password === password) {
            this.currentUser = username;
            this.storage.setCurrentUser(username);
            this.showApp();
            document.getElementById('loginForm').reset();
        } else {
            alert('用户名或密码错误');
        }
    }

    // 处理注册
    handleRegister() {
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;

        if (!username || !password) {
            alert('请输入用户名和密码');
            return;
        }

        if (password !== confirm) {
            alert('两次输入的密码不一致');
            return;
        }

        if (password.length < 6) {
            alert('密码长度至少6位');
            return;
        }

        const users = this.storage.getUsers();
        if (users[username]) {
            alert('用户名已存在');
            return;
        }

        users[username] = { password, createdAt: new Date().toISOString() };
        this.storage.saveUsers(users);
        
        // 初始化用户数据
        this.storage.saveUserData(username, 'exercises', this.storage.getDefaultExercises());
        this.storage.saveUserData(username, 'records', []);

        alert('注册成功！请登录');
        this.switchAuthForm('login');
        document.getElementById('registerForm').reset();
    }

    // 处理退出
    handleLogout() {
        if (confirm('确定要退出吗？')) {
            this.storage.clearCurrentUser();
            this.currentUser = null;
            this.showAuth();
        }
    }

    // 切换标签
    switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });

        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(`${tab}-tab`).classList.add('active');

        if (tab === 'stats') {
            this.updateStats();
        }
    }

    // 加载数据
    loadData() {
        this.loadRecords();
        this.loadExercises();
        this.updateStats();
    }

    // 加载训练记录
    loadRecords() {
        const records = this.storage.getUserData(this.currentUser, 'records');
        const container = document.getElementById('records-list');
        
        if (records.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <h3>还没有训练记录</h3>
                    <p>点击"添加记录"开始记录你的训练吧！</p>
                </div>
            `;
            return;
        }

        // 按日期排序（最新的在前）
        records.sort((a, b) => new Date(b.date) - new Date(a.date));

        container.innerHTML = records.map(record => {
            const exercise = this.getExerciseById(record.exerciseId);
            const exerciseName = exercise ? exercise.name : '未知动作';
            return `
                <div class="record-card">
                    <h3>${exerciseName}</h3>
                    <div class="record-info">
                        <strong>日期:</strong> ${this.formatDate(record.date)}
                    </div>
                    <div class="record-info">
                        <strong>组数:</strong> ${record.sets} 组
                    </div>
                    <div class="record-info">
                        <strong>次数:</strong> ${record.reps} 次
                    </div>
                    <div class="record-info">
                        <strong>重量:</strong> ${record.weight} kg
                    </div>
                    ${record.notes ? `<div class="record-info"><strong>备注:</strong> ${record.notes}</div>` : ''}
                    <div class="card-actions">
                        <button class="btn btn-edit" onclick="app.editRecord(${record.id})">编辑</button>
                        <button class="btn btn-danger" onclick="app.deleteRecord(${record.id})">删除</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 加载动作库
    loadExercises() {
        const exercises = this.storage.getUserData(this.currentUser, 'exercises');
        const container = document.getElementById('exercises-list');
        
        if (exercises.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <h3>还没有动作</h3>
                    <p>点击"添加动作"开始建立你的动作库吧！</p>
                </div>
            `;
            return;
        }

        // 按分类分组
        const grouped = {};
        exercises.forEach(ex => {
            if (!grouped[ex.category]) {
                grouped[ex.category] = [];
            }
            grouped[ex.category].push(ex);
        });

        container.innerHTML = Object.keys(grouped).map(category => {
            return `
                <div class="exercise-card" style="grid-column: 1 / -1;">
                    <h3 style="border-bottom: 2px solid var(--primary-color); padding-bottom: 10px; margin-bottom: 15px;">
                        ${category}
                    </h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 15px;">
                        ${grouped[category].map(ex => `
                            <div style="background: var(--bg-color); padding: 15px; border-radius: 8px;">
                                <h4 style="color: var(--primary-color); margin-bottom: 8px;">${ex.name}</h4>
                                ${ex.description ? `<p style="color: var(--text-light); font-size: 14px; margin-bottom: 10px;">${ex.description}</p>` : ''}
                                <div class="card-actions">
                                    <button class="btn btn-edit" onclick="app.editExercise(${ex.id})" style="font-size: 12px; padding: 6px 12px;">编辑</button>
                                    <button class="btn btn-danger" onclick="app.deleteExercise(${ex.id})" style="font-size: 12px; padding: 6px 12px;">删除</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    // 打开记录模态框
    openRecordModal(recordId = null) {
        const modal = document.getElementById('record-modal');
        const form = document.getElementById('record-form');
        const title = document.getElementById('modal-title');
        
        // 加载动作列表到下拉框
        const exercises = this.storage.getUserData(this.currentUser, 'exercises');
        const exerciseSelect = document.getElementById('record-exercise');
        exerciseSelect.innerHTML = exercises.map(ex => 
            `<option value="${ex.id}">${ex.name} (${ex.category})</option>`
        ).join('');

        if (recordId) {
            // 编辑模式
            title.textContent = '编辑训练记录';
            const records = this.storage.getUserData(this.currentUser, 'records');
            const record = records.find(r => r.id === recordId);
            if (record) {
                document.getElementById('record-id').value = record.id;
                document.getElementById('record-date').value = record.date;
                document.getElementById('record-exercise').value = record.exerciseId;
                document.getElementById('record-sets').value = record.sets;
                document.getElementById('record-reps').value = record.reps;
                document.getElementById('record-weight').value = record.weight;
                document.getElementById('record-notes').value = record.notes || '';
            }
        } else {
            // 新增模式
            title.textContent = '添加训练记录';
            form.reset();
            document.getElementById('record-id').value = '';
            document.getElementById('record-date').value = new Date().toISOString().split('T')[0];
        }

        modal.classList.add('show');
    }

    // 关闭记录模态框
    closeRecordModal() {
        document.getElementById('record-modal').classList.remove('show');
        document.getElementById('record-form').reset();
    }

    // 保存记录
    saveRecord() {
        const id = document.getElementById('record-id').value;
        const date = document.getElementById('record-date').value;
        const exerciseId = parseInt(document.getElementById('record-exercise').value);
        const sets = parseInt(document.getElementById('record-sets').value);
        const reps = parseInt(document.getElementById('record-reps').value);
        const weight = parseFloat(document.getElementById('record-weight').value);
        const notes = document.getElementById('record-notes').value.trim();

        const records = this.storage.getUserData(this.currentUser, 'records');

        if (id) {
            // 更新
            const index = records.findIndex(r => r.id === parseInt(id));
            if (index !== -1) {
                records[index] = { ...records[index], date, exerciseId, sets, reps, weight, notes };
            }
        } else {
            // 新增
            const newId = records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1;
            records.push({ id: newId, date, exerciseId, sets, reps, weight, notes });
        }

        this.storage.saveUserData(this.currentUser, 'records', records);
        this.loadRecords();
        this.closeRecordModal();
    }

    // 编辑记录
    editRecord(id) {
        this.openRecordModal(id);
    }

    // 删除记录
    deleteRecord(id) {
        if (confirm('确定要删除这条记录吗？')) {
            const records = this.storage.getUserData(this.currentUser, 'records');
            const filtered = records.filter(r => r.id !== id);
            this.storage.saveUserData(this.currentUser, 'records', filtered);
            this.loadRecords();
            this.updateStats();
        }
    }

    // 打开动作模态框
    openExerciseModal(exerciseId = null) {
        const modal = document.getElementById('exercise-modal');
        const form = document.getElementById('exercise-form');
        const title = document.getElementById('exercise-modal-title');

        if (exerciseId) {
            // 编辑模式
            title.textContent = '编辑动作';
            const exercises = this.storage.getUserData(this.currentUser, 'exercises');
            const exercise = exercises.find(e => e.id === exerciseId);
            if (exercise) {
                document.getElementById('exercise-id').value = exercise.id;
                document.getElementById('exercise-name').value = exercise.name;
                document.getElementById('exercise-category').value = exercise.category;
                document.getElementById('exercise-description').value = exercise.description || '';
            }
        } else {
            // 新增模式
            title.textContent = '添加动作';
            form.reset();
            document.getElementById('exercise-id').value = '';
        }

        modal.classList.add('show');
    }

    // 关闭动作模态框
    closeExerciseModal() {
        document.getElementById('exercise-modal').classList.remove('show');
        document.getElementById('exercise-form').reset();
    }

    // 保存动作
    saveExercise() {
        const id = document.getElementById('exercise-id').value;
        const name = document.getElementById('exercise-name').value.trim();
        const category = document.getElementById('exercise-category').value;
        const description = document.getElementById('exercise-description').value.trim();

        if (!name) {
            alert('请输入动作名称');
            return;
        }

        const exercises = this.storage.getUserData(this.currentUser, 'exercises');

        if (id) {
            // 更新
            const index = exercises.findIndex(e => e.id === parseInt(id));
            if (index !== -1) {
                exercises[index] = { ...exercises[index], name, category, description };
            }
        } else {
            // 新增
            const newId = exercises.length > 0 ? Math.max(...exercises.map(e => e.id)) + 1 : 1;
            exercises.push({ id: newId, name, category, description });
        }

        this.storage.saveUserData(this.currentUser, 'exercises', exercises);
        this.loadExercises();
        this.closeExerciseModal();
    }

    // 编辑动作
    editExercise(id) {
        this.openExerciseModal(id);
    }

    // 删除动作
    deleteExercise(id) {
        if (confirm('确定要删除这个动作吗？删除后相关的训练记录不会被删除。')) {
            const exercises = this.storage.getUserData(this.currentUser, 'exercises');
            const filtered = exercises.filter(e => e.id !== id);
            this.storage.saveUserData(this.currentUser, 'exercises', filtered);
            this.loadExercises();
        }
    }

    // 根据ID获取动作
    getExerciseById(id) {
        const exercises = this.storage.getUserData(this.currentUser, 'exercises');
        return exercises.find(e => e.id === id);
    }

    // 更新统计
    updateStats() {
        const records = this.storage.getUserData(this.currentUser, 'records');
        
        // 总训练次数
        document.getElementById('total-sessions').textContent = records.length;

        // 本周训练次数
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        startOfWeek.setHours(0, 0, 0, 0);
        const weekRecords = records.filter(r => new Date(r.date) >= startOfWeek);
        document.getElementById('week-sessions').textContent = weekRecords.length;

        // 最常用动作
        const exerciseCounts = {};
        records.forEach(r => {
            exerciseCounts[r.exerciseId] = (exerciseCounts[r.exerciseId] || 0) + 1;
        });
        const topExerciseId = Object.keys(exerciseCounts).reduce((a, b) => 
            exerciseCounts[a] > exerciseCounts[b] ? a : b, null
        );
        if (topExerciseId) {
            const exercise = this.getExerciseById(parseInt(topExerciseId));
            document.getElementById('top-exercise').textContent = exercise ? exercise.name : '-';
        } else {
            document.getElementById('top-exercise').textContent = '-';
        }

        // 更新图表
        this.updateChart(records);
    }

    // 更新图表
    updateChart(records) {
        const ctx = document.getElementById('workout-chart');
        if (!ctx) return;

        // 获取最近30天的数据
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const recentRecords = records.filter(r => new Date(r.date) >= thirtyDaysAgo);

        // 按日期分组统计训练次数
        const dateCounts = {};
        recentRecords.forEach(r => {
            const date = r.date;
            dateCounts[date] = (dateCounts[date] || 0) + 1;
        });

        // 生成最近30天的日期数组
        const dates = [];
        const counts = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            const dateStr = date.toISOString().split('T')[0];
            dates.push(this.formatDate(dateStr));
            counts.push(dateCounts[dateStr] || 0);
        }

        // 销毁旧图表
        if (this.workoutChart) {
            this.workoutChart.destroy();
        }

        // 创建新图表
        this.workoutChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: dates,
                datasets: [{
                    label: '训练次数',
                    data: counts,
                    borderColor: '#4a90e2',
                    backgroundColor: 'rgba(74, 144, 226, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: '最近30天训练记录'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    // 格式化日期
    formatDate(dateStr) {
        const date = new Date(dateStr);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new FitnessApp();
});
