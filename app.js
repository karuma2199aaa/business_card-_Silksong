const canvas = document.getElementById('embers');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];

// Подгоняем размер канваса под окно
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

class Particle {
    constructor() {
        this.reset();
        // Рандомизируем начальное положение по Y, чтобы при загрузке искры были везде
        this.y = Math.random() * height;
    }

    reset() {
        this.x = Math.random() * width;
        this.y = height + Math.random() * 100; // Появляются чуть ниже экрана
        this.size = Math.random() * 2.5 + 0.5; // РАЗМЕР ИСКРЫ (можете увеличить цифры для крупных искр)
        this.speedY = Math.random() * 1.5 + 0.5; // СКОРОСТЬ ПОЛЕТА ВВЕРХ (увеличьте для быстрого полета)
        this.speedX = Math.random() * 1 - 0.5; // Легкое смещение влево-вправо
        this.opacity = Math.random() * 0.8 + 0.2;

        // ==============================================================
        // ЦВЕТА ИСКР (В формате RGB: Красный, Зеленый, Синий)
        // Сейчас тут разные оттенки оранжевого и красного.
        // Если захотите синие искры, поменяйте на '0, 100, 255' и т.д.
        // ==============================================================
        const colors = [
            '255, 100, 0',
            '255, 50, 0',
            '255, 150, 50',
            '200, 30, 0'
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];

        // Сила размытия (для создания глубины фокуса)
        this.blur = Math.random() * 3;
    }

    update() {
        this.y -= this.speedY;
        this.x += this.speedX;

        // Легкое покачивание (ветер)
        this.speedX += (Math.random() - 0.5) * 0.05;

        // Постепенное затухание по мере подъема (начинают тускнеть намного выше)
        if (this.y < height * 0.4) {
            this.opacity -= 0.002;
        }

        // Если искра исчезла или улетела высоко - перерождаем ее
        if (this.opacity <= 0 || this.y < -50) {
            this.reset();
            this.y = height + Math.random() * 50; // Снова снизу
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;

        // Свечение искры
        ctx.shadowBlur = this.blur * 5 + 5;
        ctx.shadowColor = `rgba(${this.color}, ${this.opacity})`;

        ctx.fill();
    }
}

// ==============================================================
// КОЛИЧЕСТВО ИСКР
// Поменяйте число 150 на 300, если хотите больше искр, 
// или на 50, если хотите меньше.
// ==============================================================
const particleCount = 150;
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

function animate() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

animate();

// ==============================================================
// ЛОГИКА ПЕРЕКЛЮЧЕНИЯ РАЗДЕЛОВ
// ==============================================================
function showSection(sectionId) {
    // Получаем все элементы с классом content
    const sections = document.querySelectorAll('.content');

    // Скрываем все разделы
    sections.forEach(section => {
        section.classList.add('hidden');
        section.classList.remove('fade-in');
    });

    // Показываем нужный раздел
    const activeSection = document.getElementById(sectionId);
    if (activeSection) {
        activeSection.classList.remove('hidden');
        // Небольшая задержка перед добавлением класса анимации для плавного появления
        setTimeout(() => {
            activeSection.classList.add('fade-in');
        }, 10);
    }
}

// ==============================================================
// ЛОГИКА СТАНЦИИ РОГАЧЕЙ (STAG STATION)
// ==============================================================
const stagNodes = [
    { id: 0, x: 250, y: 100 },
    { id: 1, x: 350, y: 200 },
    { id: 2, x: 250, y: 250 },
    { id: 3, x: 150, y: 150 }
];

const stationUrls = [
    'https://t.me/your_telegram',
    'https://instagram.com/your_instagram',
    'mailto:your@email.com',
    'https://github.com/your_github'
];

let currentStationIndex = 0;

function selectStation(index, url) {
    currentStationIndex = index;
    url = url || stationUrls[index]; // Если URL не передан (например, с клавиатуры), берем из массива

    // Убираем active у всех станций
    const items = document.querySelectorAll('.stag-item');
    items.forEach(item => item.classList.remove('active'));

    // Добавляем active выбранной
    if (items[index]) {
        items[index].classList.add('active');
    }

    // Двигаем маркер на карте
    const marker = document.getElementById('map-marker');
    const node = stagNodes[index];
    if (marker && node) {
        marker.style.transform = `translate(${node.x}px, ${node.y}px)`;
    }

    // Обновляем кнопку Поехать
    const travelBtn = document.getElementById('stag-travel-btn');
    if (travelBtn) {
        travelBtn.href = url;
        // Небольшая анимация кнопки при обновлении
        travelBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            travelBtn.style.transform = 'scale(1)';
        }, 150);
    }
}

// Обработка нажатий клавиш для Вокзала
window.addEventListener('keydown', (e) => {
    const contactSection = document.getElementById('contact');
    // Проверяем, что мы находимся в разделе контактов (Вокзал Рогачей)
    if (contactSection && !contactSection.classList.contains('hidden')) {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            currentStationIndex = (currentStationIndex - 1 + stagNodes.length) % stagNodes.length;
            selectStation(currentStationIndex);
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            currentStationIndex = (currentStationIndex + 1) % stagNodes.length;
            selectStation(currentStationIndex);
        } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Enter') {
            const travelBtn = document.getElementById('stag-travel-btn');
            // Переход по ссылке
            if (travelBtn) window.open(travelBtn.href, '_blank');
        } else if (e.key === 'a' || e.key === 'A' || e.key === 'Escape') {
            showSection('main-menu');
        }
    }
});
