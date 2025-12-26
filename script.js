// Инициализация Telegram Web App
let tg = window.Telegram.WebApp;
tg.expand();

// Данные пользователя
let userData = {
    balance: 1500,
    name: tg.initDataUnsafe.user?.first_name || "Пользователь",
    purchases: 3,
    userId: tg.initDataUnsafe.user?.id || "unknown"
};

// Список игр с донатом
const games = [
    {
        id: 1,
        name: "World of Warcraft",
        image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400",
        donations: [
            { name: "🔥 1000 золота", price: 500 },
            { name: "💎 5000 золота", price: 2000 },
            { name: "👑 Месяц подписки", price: 1500 }
        ]
    },
    {
        id: 2,
        name: "Dota 2",
        image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w-400",
        donations: [
            { name: "✨ 1000 Battle Points", price: 300 },
            { name: "🎭 Комплект скинов", price: 800 },
            { name: "🔥 Dota Plus на месяц", price: 500 }
        ]
    },
    {
        id: 3,
        name: "CS:GO",
        image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400",
        donations: [
            { name: "🔫 Скин AK-47", price: 1200 },
            { name: "🎒 10 ключей", price: 2500 },
            { name: "💎 Премиум статус", price: 1000 }
        ]
    },
    {
        id: 4,
        name: "Genshin Impact",
        image: "https://images.unsplash.com/photo-1633265486064-086b219458ec?w=400",
        donations: [
            { name: "💎 100 Primogems", price: 200 },
            { name: "✨ 1000 Primogems", price: 1500 },
            { name: "🌟 Welkin Moon", price: 500 }
        ]
    },
    {
        id: 5,
        name: "Fortnite",
        image: "https://images.unsplash.com/photo-1551103782-8ab07afd45c1?w=400",
        donations: [
            { name: "🎭 1000 V-Bucks", price: 400 },
            { name: "🔥 2800 V-Bucks", price: 1000 },
            { name: "💥 Crew Pack", price: 700 }
        ]
    },
    {
        id: 6,
        name: "Mobile Legends",
        image: "https://images.unsplash.com/photo-1618761714954-0b8cd0026356?w=400",
        donations: [
            { name: "💎 100 Diamonds", price: 100 },
            { name: "✨ 500 Diamonds", price: 400 },
            { name: "👑 Weekly Pass", price: 200 }
        ]
    }
];

// Инициализация приложения
function initApp() {
    updateBalance();
    loadGames();
    
    // Обновляем имя пользователя
    document.getElementById('userName').textContent = userData.name;
    document.getElementById('purchasesCount').textContent = userData.purchases;
    
    // Обработчик изменения суммы пополнения
    document.getElementById('topUpAmount').addEventListener('input', function() {
        document.getElementById('topUpSum').textContent = this.value;
    });
}

// Обновление баланса
function updateBalance() {
    document.getElementById('balance').textContent = userData.balance + ' ₽';
    document.getElementById('modalBalance').textContent = userData.balance + ' ₽';
}

// Загрузка списка игр
function loadGames() {
    const gamesList = document.getElementById('gamesList');
    gamesList.innerHTML = '';
    
    games.forEach(game => {
        const gameCard = document.createElement('div');
        gameCard.className = 'col-md-4 col-sm-6 mb-4';
        gameCard.innerHTML = `
            <div class="card game-card" onclick="showGameDonations(${game.id})">
                <img src="${game.image}" class="card-img-top" alt="${game.name}">
                <div class="card-body">
                    <h5 class="card-title">${game.name}</h5>
                    <p class="card-text text-muted">Доступные варианты доната</p>
                </div>
            </div>
        `;
        gamesList.appendChild(gameCard);
    });
}

// Показать варианты доната для игры
function showGameDonations(gameId) {
    const game = games.find(g => g.id === gameId);
    if (!game) return;
    
    const modal = new bootstrap.Modal(document.createElement('div'));
    const modalElement = document.createElement('div');
    modalElement.className = 'modal fade';
    modalElement.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">🎮 ${game.name}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="donate-options">
                        ${game.donations.map(d => `
                            <div class="donate-option" onclick="buyDonation('${game.name}', '${d.name}', ${d.price})">
                                <div class="d-flex justify-content-between">
                                    <span>${d.name}</span>
                                    <strong>${d.price} ₽</strong>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modalElement);
    modalElement.addEventListener('hidden.bs.modal', () => {
        modalElement.remove();
    });
    
    const bsModal = new bootstrap.Modal(modalElement);
    bsModal.show();
}

// Покупка доната
function buyDonation(gameName, donationName, price) {
    if (userData.balance < price) {
        tg.showPopup({
            title: '❌ Недостаточно средств',
            message: 'Пополните баланс для покупки',
            buttons: [{ type: 'ok' }]
        });
        return;
    }
    
    tg.showConfirm(`Купить ${donationName} для ${gameName} за ${price} ₽?`, (confirmed) => {
        if (confirmed) {
            userData.balance -= price;
            userData.purchases++;
            updateBalance();
            document.getElementById('purchasesCount').textContent = userData.purchases;
            
            tg.showPopup({
                title: '✅ Успешно!',
                message: `Вы купили ${donationName} для ${gameName}`,
                buttons: [{ type: 'ok' }]
            });
            
            // Закрываем все модалки
            bootstrap.Modal.getInstance(document.querySelector('.modal.show'))?.hide();
        }
    });
}

// Профиль
function showProfile() {
    const modal = new bootstrap.Modal(document.getElementById('profileModal'));
    modal.show();
}

// Пополнение баланса
function showTopUp() {
    const modal = new bootstrap.Modal(document.getElementById('topUpModal'));
    modal.show();
}

// Обработка пополнения
function processTopUp() {
    const amount = parseInt(document.getElementById('topUpAmount').value);
    const method = document.querySelector('input[name="paymentMethod"]:checked').id;
    
    if (amount < 10) {
        tg.showPopup({
            title: 'Ошибка',
            message: 'Минимальная сумма пополнения 10 ₽',
            buttons: [{ type: 'ok' }]
        });
        return;
    }
    
    // В реальном приложении здесь будет интеграция с платежной системой
    tg.showConfirm(`Пополнить баланс на ${amount} ₽?`, (confirmed) => {
        if (confirmed) {
            userData.balance += amount;
            updateBalance();
            
            tg.showPopup({
                title: '✅ Успешно!',
                message: `Баланс пополнен на ${amount} ₽`,
                buttons: [{ type: 'ok' }]
            });
            
            bootstrap.Modal.getInstance(document.getElementById('topUpModal')).hide();
        }
    });
}

// Поддержка
function showSupport() {
    const modal = new bootstrap.Modal(document.getElementById('supportModal'));
    modal.show();
}

// Отправка запроса в поддержку
function sendSupportRequest() {
    const question = document.getElementById('supportQuestion').value;
    
    if (!question.trim()) {
        tg.showPopup({
            title: 'Ошибка',
            message: 'Введите ваш вопрос',
            buttons: [{ type: 'ok' }]
        });
        return;
    }
    
    // В реальном приложении здесь будет отправка на сервер
    tg.showPopup({
        title: '✅ Отправлено!',
        message: 'Ваш вопрос передан в поддержку. Ответим в течение 24 часов.',
        buttons: [{ type: 'ok' }]
    });
    
    document.getElementById('supportQuestion').value = '';
    bootstrap.Modal.getInstance(document.getElementById('supportModal')).hide();
}

// Предложение варианта
function showSuggestion() {
    const modal = new bootstrap.Modal(document.getElementById('suggestionModal'));
    modal.show();
}

// Отправка предложения
function submitSuggestion() {
    const game = document.getElementById('suggestionGame').value;
    const item = document.getElementById('suggestionItem').value;
    const price = document.getElementById('suggestionPrice').value;
    
    if (!game.trim() || !item.trim()) {
        tg.showPopup({
            title: 'Ошибка',
            message: 'Заполните обязательные поля',
            buttons: [{ type: 'ok' }]
        });
        return;
    }
    
    // В реальном приложении здесь будет отправка на сервер
    tg.showPopup({
        title: '✅ Спасибо!',
        message: 'Ваше предложение принято. Рассмотрим его в ближайшее время.',
        buttons: [{ type: 'ok' }]
    });
    
    // Очищаем форму
    document.getElementById('suggestionGame').value = '';
    document.getElementById('suggestionItem').value = '';
    document.getElementById('suggestionPrice').value = '';
    document.getElementById('suggestionContact').value = '';
    
    bootstrap.Modal.getInstance(document.getElementById('suggestionModal')).hide();
}

// Обработка кнопки Назад в Telegram
tg.BackButton.onClick(() => {
    if (document.querySelector('.modal.show')) {
        bootstrap.Modal.getInstance(document.querySelector('.modal.show')).hide();
    }
});

tg.BackButton.show();

// Инициализация приложения при загрузке
document.addEventListener('DOMContentLoaded', initApp);