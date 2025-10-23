// Тестовый видеоплеер для демонстрации
let currentTime = 0;
let watchedBlocks = new Set();
const storageKey = 'kinescope_progress_test';

// Создаем тестовый видеоплеер
function initTestPlayer() {
    const playerContainer = document.getElementById('kinescope-player');
    
    // Очищаем контейнер
    playerContainer.innerHTML = '';
    
    // Создаем видео элемент
    const testVideo = document.createElement('video');
    testVideo.src = 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4';
    testVideo.controls = true;
    testVideo.style.width = '100%';
    testVideo.style.height = '400px';
    testVideo.style.border = '2px solid #ccc';
    testVideo.style.background = '#000';
    
    // Добавляем сообщение о загрузке
    const loadingText = document.createElement('p');
    loadingText.textContent = 'Загрузка тестового видео...';
    loadingText.style.color = '#666';
    loadingText.style.textAlign = 'center';
    loadingText.style.padding = '20px';
    
    playerContainer.appendChild(loadingText);
    playerContainer.appendChild(testVideo);

    // Обработчики событий
    testVideo.addEventListener('loadeddata', function() {
        loadingText.textContent = 'Видео загружено! Нажмите Play для теста';
        console.log('Видео загружено');
    });

    testVideo.addEventListener('error', function(e) {
        loadingText.textContent = 'Ошибка загрузки видео. Проверьте интернет соединение.';
        loadingText.style.color = 'red';
        console.error('Ошибка загрузки видео:', e);
    });

    testVideo.addEventListener('timeupdate', function() {
        currentTime = Math.floor(testVideo.currentTime);
        const timeDisplay = document.getElementById('time-display');
        if (timeDisplay) {
            timeDisplay.innerText = `Текущее время: ${currentTime} сек`;
        }
        checkTimeBlocks(currentTime);
    });

    testVideo.addEventListener('ended', function() {
        console.log('Видео завершено');
        saveProgress();
    });

    testVideo.addEventListener('seeked', function() {
        handleSeek(Math.floor(testVideo.currentTime));
    });

    // Добавляем кнопку сброса
    const resetButton = document.createElement('button');
    resetButton.textContent = 'Сбросить прогресс';
    resetButton.style.margin = '10px';
    resetButton.style.padding = '10px 20px';
    resetButton.addEventListener('click', function() {
        testVideo.currentTime = 0;
        resetBlocks();
    });
    
    playerContainer.appendChild(resetButton);

    console.log('Тестовый плеер запущен');
}

function checkTimeBlocks(currentTime) {
    console.log('Проверка времени:', currentTime, 'сек');
    
    window.timeBlocks.forEach(block => {
        const blockElement = document.getElementById(block.blockId);
        
        if (currentTime >= block.time && !watchedBlocks.has(block.blockId)) {
            console.log('Показываем блок:', block.blockId, 'время:', block.time);
            showBlock(block.blockId);
            watchedBlocks.add(block.blockId);
            saveProgress();
        }
    });
}

function showBlock(blockId) {
    const block = document.getElementById(blockId);
    if (block) {
        block.classList.add('active');
        block.classList.add('completed');
        console.log('Блок показан:', blockId);
    }
}

function handleSeek(seekTime) {
    console.log('Перемотка на:', seekTime);
    
    // Скрываем блоки, которые должны быть после текущего времени
    window.timeBlocks.forEach(block => {
        if (block.time > seekTime) {
            const blockElement = document.getElementById(block.blockId);
            if (blockElement && watchedBlocks.has(block.blockId)) {
                blockElement.classList.remove('active');
                blockElement.classList.remove('completed');
                watchedBlocks.delete(block.blockId);
                console.log('Скрыт блок:', block.blockId);
            }
        }
    });
}

function resetBlocks() {
    watchedBlocks.clear();
    window.timeBlocks.forEach(block => {
        const blockElement = document.getElementById(block.blockId);
        if (blockElement) {
            blockElement.classList.remove('active');
            blockElement.classList.remove('completed');
        }
    });
    localStorage.removeItem(storageKey);
    console.log('Прогресс сброшен');
}

function saveProgress() {
    const progress = {
        watchedBlocks: Array.from(watchedBlocks),
        timestamp: Date.now()
    };
    localStorage.setItem(storageKey, JSON.stringify(progress));
}

function restoreProgress() {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
        try {
            const progress = JSON.parse(saved);
            watchedBlocks = new Set(progress.watchedBlocks);
            
            watchedBlocks.forEach(blockId => {
                const blockElement = document.getElementById(blockId);
                if (blockElement) {
                    blockElement.classList.add('active');
                    blockElement.classList.add('completed');
                }
            });
            
            console.log('Прогресс восстановлен:', Array.from(watchedBlocks));
        } catch (e) {
            console.error('Ошибка восстановления:', e);
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Страница загружена, инициализируем плеер...');
    console.log('Временные блоки:', window.timeBlocks);
    initTestPlayer();
    restoreProgress();
});