
const levels = [
    {
        terms: ['HTML', 'CSS', 'JS', 'Python', 'HTML', 'CSS', 'JS', 'Python'],
        grid: 'repeat(4, 100px)',
        time: 60,
        badgeScore: 40
    },
    {
        terms: ['HTML', 'CSS', 'JS', 'Python', 'Java', 'SQL', 'HTML', 'CSS', 'JS', 'Python', 'Java', 'SQL'],
        grid: 'repeat(4, 100px)',
        time: 90,
        badgeScore: 60
    },
    {
        terms: ['HTML', 'CSS', 'JS', 'Python', 'Java', 'SQL', 'C++', 'Ruby', 'PHP', 'Swift', 
                'HTML', 'CSS', 'JS', 'Python', 'Java', 'SQL', 'C++', 'Ruby', 'PHP', 'Swift'],
        grid: 'repeat(5, 100px)',
        time: 120,
        badgeScore: 100
    }
];


const elements = {
    board: document.getElementById('board'),
    level: document.getElementById('level'),
    timer: document.getElementById('timer'),
    score: document.getElementById('score'),
    progressBar: document.getElementById('progress-bar'),
    message: document.getElementById('message'),
    badge: document.getElementById('badge'),
    nextLevelBtn: document.getElementById('next-level'),
    restartBtn: document.getElementById('restart')
};


let currentLevel = 0;
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let score = 0;
let timeLeft = 0;
let timerInterval = null;
let isBoardLocked = false;


function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function showMessage(text, duration = 2000) {
    elements.message.textContent = text;
    setTimeout(() => { elements.message.textContent = ''; }, duration);
}


function createBoard() {
    const levelData = levels[currentLevel];
    elements.board.style.gridTemplateColumns = levelData.grid;
    const shuffled = shuffle(levelData.terms.slice());
    
    elements.board.innerHTML = '';
    cards = [];

    shuffled.forEach(term => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.term = term;
        card.addEventListener('click', flipCard);
        elements.board.appendChild(card);
        cards.push(card);
    });
}

function flipCard() {
    if (isBoardLocked || flippedCards.length >= 2 || 
        this.classList.contains('flipped') || this.classList.contains('matched')) {
        return;
    }

    this.classList.add('flipped');
    this.textContent = this.dataset.term;
    flippedCards.push(this);

    if (flippedCards.length === 2) {
        isBoardLocked = true;
        setTimeout(checkMatch, 600);
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.term === card2.dataset.term;

    if (isMatch) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        score += 10;
        elements.score.textContent = `Бали: ${score}`;
        updateProgress();
        showMessage('Молодець! Знайдено пару!');

        if (matchedPairs === levels[currentLevel].terms.length / 2) {
            endLevel(true);
        } else {
            isBoardLocked = false;
        }
    } else {
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.textContent = '';
            card2.textContent = '';
            showMessage('Спробуй ще раз!');
            isBoardLocked = false;
        }, 800);
    }

    flippedCards = [];
}

function updateProgress() {
    const totalPairs = levels[currentLevel].terms.length / 2;
    const progress = (matchedPairs / totalPairs) * 100;
    elements.progressBar.style.width = `${progress}%`;
}


function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        elements.timer.textContent = `Час: ${timeLeft} секунд`;
        if (timeLeft <= 0) {
            endLevel(false);
        }
    }, 1000);
}


function endLevel(won) {
    clearInterval(timerInterval);
    isBoardLocked = true;

    if (won) {
        showMessage('Вітаємо! Рівень пройдено!', 3000);
        
        if (score >= levels[currentLevel].badgeScore) {
            elements.badge.style.display = 'block';
        }

        if (currentLevel < levels.length - 1) {
            elements.nextLevelBtn.style.display = 'block';
        } else {
            showMessage('Гру повністю пройдено! Вітаємо!', 5000);
            elements.restartBtn.style.display = 'block';
        }
    } else {
        showMessage('Час вийшов! Спробуйте ще раз.', 3000);
        elements.restartBtn.style.display = 'block';
    }
}

function loadLevel() {
    const levelData = levels[currentLevel];
    
    
    matchedPairs = 0;
    timeLeft = levelData.time;
    isBoardLocked = false;
    flippedCards = [];

    
    elements.level.textContent = `Рівень: ${currentLevel + 1}`;
    elements.timer.textContent = `Час: ${timeLeft} секунд`;
    elements.progressBar.style.width = '0%';
    elements.message.textContent = '';
    elements.badge.style.display = 'none';
    elements.nextLevelBtn.style.display = 'none';
    elements.restartBtn.style.display = 'none';

    createBoard();
    startTimer();
}

elements.nextLevelBtn.addEventListener('click', () => {
    currentLevel++;
    loadLevel();
});

elements.restartBtn.addEventListener('click', () => {
    currentLevel = 0;
    score = 0;
    elements.score.textContent = `Бали: ${score}`;
    loadLevel();
});

loadLevel();