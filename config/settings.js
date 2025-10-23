// Настройки временных меток
const timeBlocks = [
    { time: 3, blockId: 'block1', title: 'Первый блок' },
    { time: 6, blockId: 'block2', title: 'Второй блок' },
    { time: 9, blockId: 'block3', title: 'Третий блок' }
];

const playerConfig = {
    videoId: '123456789', // ЗАМЕНИТЬ на реальный ID
    width: '100%',
    height: 400
};

// Для глобального доступа
window.timeBlocks = timeBlocks;
window.playerConfig = playerConfig;