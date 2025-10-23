// Основной Kinescope плеер
let player;
let currentTime = 0;
let watchedBlocks = new Set();
const storageKey = 'kinescope_progress_';

function onKinescopeIframeAPIReady(playerFactory) {
    playerFactory.create('kinescope-player', {
        url: `https://kinescope.io/${window.playerConfig.videoId}`,
        size: { width: window.playerConfig.width, height: window.playerConfig.height },
    }).then(function (playerInstance) {
        player = playerInstance;
        
        restoreProgress();
        
        player.on(player.Events.TimeUpdate, handleTimeUpdate);
        player.on(player.Events.Ended, handleVideoEnd);
        player.on(player.Events.Seeked, handleSeek);
        player.on(player.Events.Play, handlePlay);
        
        console.log('Kinescope плеер инициализирован');
    }).catch(function (error) {
        console.error('Ошибка создания плеера:', error);
        document.getElementById('kinescope-player').innerHTML = 
            '<p style="color: red">Ошибка загрузки видео. Проверьте videoId в settings.js</p>';
    });
}

function handleTimeUpdate(event) {
    currentTime = Math.floor(event.currentTime);
    const timeDisplay = document.getElementById('time-display');
    if (timeDisplay) {
        timeDisplay.innerText = `Текущее время: ${currentTime} сек`;
    }
    checkTimeBlocks(currentTime);
}

function checkTimeBlocks(currentTime) {
    window.timeBlocks.forEach(block => {
        const blockElement = document.getElementById(block.blockId);
        
        if (currentTime >= block.time && !watchedBlocks.has(block.blockId)) {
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
    }
}

function handleSeek(event) {
    const seekTime = Math.floor(event.currentTime);
    
    window.timeBlocks.forEach(block => {
        if (block.time > seekTime) {
            const blockElement = document.getElementById(block.blockId);
            if (blockElement && watchedBlocks.has(block.blockId)) {
                blockElement.classList.remove('active');
                blockElement.classList.remove('completed');
                watchedBlocks.delete(block.blockId);
            }
        }
    });
}

function handlePlay(event) {
    const currentTime = Math.floor(event.currentTime);
    if (currentTime === 0) {
        resetBlocks();
    }
}

function handleVideoEnd() {
    saveProgress();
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
    localStorage.removeItem(storageKey + window.playerConfig.videoId);
}

function saveProgress() {
    const progress = {
        videoId: window.playerConfig.videoId,
        watchedBlocks: Array.from(watchedBlocks),
        timestamp: Date.now()
    };
    localStorage.setItem(storageKey + window.playerConfig.videoId, JSON.stringify(progress));
}

function restoreProgress() {
    const saved = localStorage.getItem(storageKey + window.playerConfig.videoId);
    if (saved) {
        try {
            const progress = JSON.parse(saved);
            watchedBlocks = new Set(progress.watchedBlocks);
            
            watchedBlocks.forEach(blockId => {
                showBlock(blockId);
            });
        } catch (e) {
            console.error('Ошибка восстановления прогресса:', e);
        }
    }
}

// Загрузка Kinescope API
var tag = document.createElement('script');
tag.src = 'https://player.kinescope.io/latest/iframe.player.js';
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);