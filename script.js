document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const currentStreakEl = document.getElementById('current-streak');
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const messageArea = document.getElementById('message-area');
    const gameMessage = document.getElementById('game-message');
    const retryBtn = document.getElementById('retry-btn');
    const rankingList = document.getElementById('ranking-list');

    // Game State
    let currentStreak = 0;
    let isGameActive = true;
    let highScores = JSON.parse(localStorage.getItem('5050_highscores')) || [];

    // Helper to save scores
    const saveScores = () => {
        localStorage.setItem('5050_highscores', JSON.stringify(highScores));
    };

    // Render Ranking
    const renderRanking = () => {
        rankingList.innerHTML = '';
        if (highScores.length === 0) {
            rankingList.innerHTML = '<li class="empty-rank">No records yet</li>';
            return;
        }

        highScores.forEach((score, index) => {
            const li = document.createElement('li');
            li.className = 'rank-item';
            li.innerHTML = `
                <div>
                    <span class="rank-number">#${index + 1}</span>
                    <span>${new Date(score.date).toLocaleDateString()}</span>
                </div>
                <span class="rank-score">${score.score} Streaks</span>
            `;
            rankingList.appendChild(li);
        });
    };

    // Initialize UI
    renderRanking();

    // Game Logic
    const handleChoice = (choiceIndex) => {
        if (!isGameActive) return;

        // 50/50 Probablity
        // 0 for Left, 1 for Right
        const correctAnswer = Math.random() < 0.5 ? 0 : 1;

        const selectedBtn = choiceIndex === 0 ? btnLeft : btnRight;
        const otherBtn = choiceIndex === 0 ? btnRight : btnLeft;

        if (choiceIndex === correctAnswer) {
            // Correct
            currentStreak++;
            currentStreakEl.textContent = currentStreak;

            // Visual feedback
            selectedBtn.classList.add('success');
            setTimeout(() => {
                selectedBtn.classList.remove('success');
            }, 500);

        } else {
            // Incorrect - Game Over
            isGameActive = false;

            // Visual feedback
            selectedBtn.classList.add('error');

            // Verify High Score
            checkHighScore(currentStreak);

            // Show Game Over Message
            gameMessage.textContent = `Game Over! Streak: ${currentStreak}`;
            messageArea.classList.remove('hidden');
        }
    };

    const checkHighScore = (score) => {
        if (score === 0) return; // Don't save 0 scores

        highScores.push({ score, date: new Date().toISOString() });
        highScores.sort((a, b) => b.score - a.score);
        highScores = highScores.slice(0, 5); // Keep top 5

        saveScores();
        renderRanking();
    };

    const resetGame = () => {
        currentStreak = 0;
        currentStreakEl.textContent = '0';
        isGameActive = true;
        messageArea.classList.add('hidden');

        btnLeft.classList.remove('success', 'error');
        btnRight.classList.remove('success', 'error');
    };

    // Event Listeners
    btnLeft.addEventListener('click', () => handleChoice(0));
    btnRight.addEventListener('click', () => handleChoice(1));

    retryBtn.addEventListener('click', resetGame);

    // Keyboard Controls
    document.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();

        if (isGameActive) {
            if (key === 's') {
                handleChoice(0);
                // Visual click effect
                btnLeft.classList.add('active');
                setTimeout(() => btnLeft.classList.remove('active'), 100);
            } else if (key === 'd') {
                handleChoice(1);
                // Visual click effect
                btnRight.classList.add('active');
                setTimeout(() => btnRight.classList.remove('active'), 100);
            }
        } else {
            if (key === 'enter') {
                resetGame();
            }
        }
    });
});
