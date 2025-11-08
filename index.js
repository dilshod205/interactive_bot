const TelegramBot = require('node-telegram-bot-api');

const token = '7728328840:AAGFK3R8dBqrRk2JSW1AfxXa3He2ajGkz_s';
const bot = new TelegramBot(token, { polling: true });

// База данных пользователей
const users = new Map();

// Активные игры
const games = {};
const GRID_SIZE = 10;

// Коллекция анекдотов по категориям
const jokes = {
  black: [
    "Что сказал муж жене после покупки посудомойки? 'Теперь у меня их две!'",
    "Почему японец не пользуется GPS? Потому что его глаза и так немного скошены в нужную сторону!",
    "Как называют негра в космосе? НАСА-негр!",
    "Что такое японская порнография? Два часа строительства шкафа и 30 секундов стыда!",
    "Почему у негров такие большие губы? Чтобы в автобусе на поворотах за поручни держаться!",
    "Что сказал японец когда впервые увидел вилку? 'О, палочки для ленивых!'",
    "Почему негры хорошо играют в баскетбол? Потому что их предков 300 лет заставляли прыгать за бананами!",
    "Как называют стиральную машину в Африке? Жена!",
    "Почему японцы такие худые? Потому что едят палочками - пока доберешься до рта, половина уже упала!",
    "Что сказал негр когда его ограбили? 'Блин, сегодня именно я забыл пистолет дома!'",
    "Почему у японцев узкие глаза? От постоянного удивления: 'О, суши!'",
    "Как негр прячет деньги? Кладет в мыльницу!",
    "Что такое японский оргазм? Легкий поклон и 'сумимасен'!",
    "Почему негры не катаются на американских горках? Потому что их и так достаточно повесили!",
    "Как японец занимается сексом? Быстро-быстро двигает бедрами и извиняется!",
    "Что сказал негр когда увидел снег? 'Белые повсюду!'",
    "Почему японцы не играют в прятки? Потому что когда закрывают глаза, думают что их никто не видит!",
    "Как негр готовит шашлык? Маринует полицейского!",
    "Что такое японское порно для женщин? Мужчина моет посуду и говорит 'суши готовы!'",
    "Почему у негров белые ладони? Чтобы ночью не терять свои кроссовки!"
  ],
  family: [
    "Муж жене: 'Дорогая, в чем смысл жизни?' Жена: 'В посудомойке, стиралке и муже, который ими пользуется!'",
    "Что сказала женщина когда муж починил посудомойку? 'Теперь ты можешь сломать стиралку!'",
    "Почему мужчина женится на посудомойке? Потому что она не говорит 'помой посуду'!",
    "Что такое идеальный муж? Помощник для посудомойки!",
    "Почему женщины любят бытовую технику? Потому что она делает то, что мужчина только обещает!"
  ],
  student: [
    "Студент на экзамене тянет билет, смотрит - все вопросы знает. Подходит к преподавателю: 'Можно я другой билет вытяну?' Преподаватель удивленно: 'Почему?' Студент: 'Я хочу пятерку, а не четверку!'",
    "Лекция в университете. Профессор: 'Кто самый главный враг студента?' Из зала: 'Сосед по парте, который шепчет неправильные ответы!'",
    "Студент заходит в библиотеку и спрашивает: 'У вас есть книга 'Как сдать сессию без проблем?'? Библиотекарь: 'Да, но она всегда на руках!'"
  ],
  programming: [
    "Программист звонит в библиотеку: 'Здравствуйте, есть у вас книги по C++?' 'Да, есть.' 'А с картинками?' 'Нет, без картинок.' 'Тогда не надо, я уже большой, сам читать не буду.'",
    "Почему программисты путают Хэллоуин и Рождество? Потому что Oct 31 = Dec 25!",
    "Разговор двух программистов: 'Как прошел твой день?' 'Отлично! Нашел баг, который искал 3 дня!' 'И в чем был проблема?' 'В коде не хватало точки с запятой...'"
  ],
  army: [
    "Приходит новобранец в часть, его спрашивают: 'Специальность?' 'Повар.' 'Отлично! Пойдешь на кухню картошку чистить.' Через неделю опять спрашивают: 'Специальность?' 'Водитель.' 'Прекрасно! Пойдешь на кухню картошку возить.'",
    "Сержант строит солдат: 'Кто служил в армии - шаг вперед!' Все шагают вперед, кроме одного. 'Ты почему не шагаешь?' 'Я не служил, я только вчера пришел!'"
  ],
  japanese: [
    "Почему японец не пользуется зубной щеткой? Потому что зубы у него и так идеальные... желтые и кривые!",
    "Что сказал японец когда впервые увидел вилку? 'О, палочки для белых варваров!'",
    "Почему японцы такие вежливые? Потому что если будешь грубым, сосед сделает харакири от стыда!",
    "Как японец признается в любви? 'Твои глаза как прорези в шлеме самурая!'",
    "Почему у японцев плохо с юмором? Потому что они все шутки воспринимают как оскорбление чести!"
  ]
};

// Клавиатуры
const mainKeyboard = {
  reply_markup: {
    keyboard: [
      ['🎮 Мини-игры', '📊 Статистика'],
      ['😂 Анекдоты', '🎁 Ежедневный бонус'],
      ['⚙️ Настройки', '❓ Помощь']
    ],
    resize_keyboard: true
  }
};

const gamesKeyboard = {
  reply_markup: {
    keyboard: [
      ['🎯 Угадай число', '🎲 Бросить кубик'],
      ['🔮 Магический шар', '📝 Викторина'],
      ['🐍 Змейка', '🔙 Назад']
    ],
    resize_keyboard: true
  }
};

const jokesKeyboard = {
  reply_markup: {
    keyboard: [
      ['⚫ Черный юмор', '👨‍👩‍👧‍👦 Семейные'],
      ['🎓 Студенческие', '💻 Программистские'],
      ['🎖️ Армейские', '🗾 Японские'],
      ['🎲 Случайный анекдот', '🔙 Назад']
    ],
    resize_keyboard: true
  }
};

// Команда /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const userName = msg.from.first_name;
  
  if (!users.has(chatId)) {
    users.set(chatId, {
      name: userName,
      score: 0,
      gamesPlayed: 0,
      jokesTold: 0,
      lastBonus: null,
      level: 1,
      snakeHighScore: 0
    });
  }
  
  const welcomeText = `🎉 Добро пожаловать, ${userName}! 🤖

Я - ваш интерактивный бот-компаньон! 

✨ Что я умею:
• 🎮 Играть в мини-игры (включая 🐍 Змейку!)
• 😂 Рассказывать анекдоты
• 📊 Вести статистику
• 🎁 Дарить ежедневные бонусы

Выберите действие из меню ниже 👇`;

  bot.sendMessage(chatId, welcomeText, mainKeyboard);
});

// Обработка текстовых сообщений
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const user = users.get(chatId);

  if (!user) return;

  // Обработка игры "Угадай число"
  if (user.gameActive === 'number' && !isNaN(text)) {
    handleNumberGame(chatId, user, parseInt(text));
    return;
  }

  // Обработка викторины
  if (user.currentQuiz && !isNaN(text)) {
    handleQuizAnswer(chatId, user, parseInt(text));
    return;
  }

  switch (text) {
    case '🎮 Мини-игры':
      showGamesMenu(chatId);
      break;
    
    case '📊 Статистика':
      showStatistics(chatId, user);
      break;
    
    case '😂 Анекдоты':
      showJokesMenu(chatId);
      break;
    
    case '🎁 Ежедневный бонус':
      giveDailyBonus(chatId, user);
      break;
    
    case '⚙️ Настройки':
      showSettings(chatId);
      break;
    
    case '❓ Помощь':
      showHelp(chatId);
      break;
    
    case '🎯 Угадай число':
      startNumberGame(chatId, user);
      break;
    
    case '🎲 Бросить кубик':
      rollDice(chatId, user);
      break;
    
    case '🔮 Магический шар':
      magicBall(chatId, user);
      break;
    
    case '📝 Викторина':
      startQuiz(chatId, user);
      break;
    
    case '🐍 Змейка':
      startSnakeGame(chatId, user);
      break;
    
    case '⚫ Черный юмор':
      tellJoke(chatId, 'black', user);
      break;
    
    case '👨‍👩‍👧‍👦 Семейные':
      tellJoke(chatId, 'family', user);
      break;
    
    case '🎓 Студенческие':
      tellJoke(chatId, 'student', user);
      break;
    
    case '💻 Программистские':
      tellJoke(chatId, 'programming', user);
      break;
    
    case '🎖️ Армейские':
      tellJoke(chatId, 'army', user);
      break;
    
    case '🗾 Японские':
      tellJoke(chatId, 'japanese', user);
      break;
    
    case '🎲 Случайный анекдот':
      tellRandomJoke(chatId, user);
      break;
    
    case '🔙 Назад':
      bot.sendMessage(chatId, 'Главное меню:', mainKeyboard);
      break;
    
    default:
      if (text !== '/start' && text !== '/snake') {
        bot.sendMessage(chatId, 'Используйте меню для навигации 😊', mainKeyboard);
      }
  }
});

// Функции для мини-игр
function startNumberGame(chatId, user) {
  const targetNumber = Math.floor(Math.random() * 10) + 1;
  user.gameActive = 'number';
  user.targetNumber = targetNumber;
  user.attempts = 0;
  user.gamesPlayed++;
  
  bot.sendMessage(chatId, '🎯 Я загадал число от 1 до 10! Попробуйте угадать! Введите число:');
}

function handleNumberGame(chatId, user, guess) {
  user.attempts++;
  
  if (guess === user.targetNumber) {
    const points = Math.max(11 - user.attempts, 1) * 10;
    user.score += points;
    user.gameActive = null;
    
    bot.sendMessage(chatId, `🎉 Правильно! Вы угадали число ${user.targetNumber} за ${user.attempts} попыток!\n+${points} очков! 🏆`);
    checkLevelUp(chatId, user);
  } else {
    const hint = guess < user.targetNumber ? 'больше' : 'меньше';
    bot.sendMessage(chatId, `❌ Не угадали! Число ${hint}. Попробуйте еще раз!`);
  }
}

function rollDice(chatId, user) {
  const roll = Math.floor(Math.random() * 6) + 1;
  user.gamesPlayed++;
  user.score += 2;
  
  const diceEmojis = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  
  bot.sendMessage(chatId, `🎲 Вы бросили кубик: ${diceEmojis[roll-1]} (${roll})\n\n+2 очка за игру!`);
}

function magicBall(chatId, user) {
  const answers = [
    'Бесспорно! ✅', 'Предрешено! 🔮', 'Никаких сомнений! 👍',
    'Определённо да! 🌟', 'Можешь быть уверен в этом! 💫',
    'Мне кажется — да! 🤔', 'Вероятнее всего! 📊',
    'Хорошие перспективы! ✨', 'Знаки говорят — да! 🔍',
    'Да! ✅', 'Почти наверняка! 🎯',
    'Спроси позже! ⏰', 'Лучше не рассказывать! 🤫',
    'Сейчас нельзя предсказать! 🌪️', 'Сконцентрируйся и спроси опять! 🎯',
    'Даже не думай! 🚫', 'Мой ответ — нет! ❌',
    'По моим данным — нет! 📉', 'Перспективы не очень! 👎',
    'Весьма сомнительно! ❓'
  ];
  
  const answer = answers[Math.floor(Math.random() * answers.length)];
  user.gamesPlayed++;
  user.score += 3;
  
  bot.sendMessage(chatId, `🔮 Магический шар говорит:\n\n"${answer}"\n\n+3 очка за гадание!`);
}

function startQuiz(chatId, user) {
  const quizzes = [
    {
      question: 'Столица Франции?',
      options: ['Лондон', 'Берлин', 'Париж', 'Мадрид'],
      answer: 2
    },
    {
      question: 'Сколько планет в Солнечной системе?',
      options: ['7', '8', '9', '10'],
      answer: 1
    },
    {
      question: 'Кто написал "Войну и мир"?',
      options: ['Достоевский', 'Толстой', 'Чехов', 'Гоголь'],
      answer: 1
    }
  ];
  
  const randomQuiz = quizzes[Math.floor(Math.random() * quizzes.length)];
  user.currentQuiz = randomQuiz;
  user.gamesPlayed++;
  
  let optionsText = '';
  randomQuiz.options.forEach((option, index) => {
    optionsText += `${index + 1}. ${option}\n`;
  });
  
  bot.sendMessage(chatId, `📝 Викторина:\n\n${randomQuiz.question}\n\n${optionsText}\nОтветьте номером правильного ответа (1-4):`);
}

function handleQuizAnswer(chatId, user, answer) {
  const quiz = user.currentQuiz;
  const userAnswer = answer - 1;
  
  if (userAnswer === quiz.answer) {
    user.score += 30;
    bot.sendMessage(chatId, '✅ Правильно! +30 очков! 🎉');
    checkLevelUp(chatId, user);
  } else {
    bot.sendMessage(chatId, `❌ Неправильно! Правильный ответ: ${quiz.options[quiz.answer]}`);
  }
  
  user.currentQuiz = null;
}

// Функции для змейки
bot.onText(/\/snake/, (msg) => {
  const chatId = msg.chat.id;
  const user = users.get(chatId);
  
  if (user) {
    user.gamesPlayed++;
    startSnakeGame(chatId, user);
  } else {
    startSnakeGame(chatId);
  }
});

function startSnakeGame(chatId, user = null) {
  games[chatId] = {
    snake: [{x: 5, y: 5}],
    food: generateFood(),
    direction: 'right',
    score: 0,
    isGameOver: false,
    user: user
  };
  
  sendGameBoard(chatId);
}

bot.on('callback_query', (callbackQuery) => {
  const msg = callbackQuery.message;
  const chatId = msg.chat.id;
  const data = callbackQuery.data;
  
  if (!games[chatId] || games[chatId].isGameOver) {
    bot.answerCallbackQuery(callbackQuery.id, { text: "Игра окончена! Начните новую игру." });
    return;
  }
  
  if (['up', 'down', 'left', 'right'].includes(data)) {
    const oppositeDirections = {
      'up': 'down',
      'down': 'up',
      'left': 'right',
      'right': 'left'
    };
    
    if (games[chatId].direction !== oppositeDirections[data]) {
      games[chatId].direction = data;
    }
    
    moveSnake(chatId);
    sendGameBoard(chatId);
  }
  
  bot.answerCallbackQuery(callbackQuery.id);
});

function moveSnake(chatId) {
  const game = games[chatId];
  const head = {...game.snake[0]};
  
  switch(game.direction) {
    case 'up': head.y -= 1; break;
    case 'down': head.y += 1; break;
    case 'left': head.x -= 1; break;
    case 'right': head.x += 1; break;
  }
  
  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
    endSnakeGame(chatId);
    return;
  }
  
  for (let segment of game.snake) {
    if (segment.x === head.x && segment.y === head.y) {
      endSnakeGame(chatId);
      return;
    }
  }
  
  game.snake.unshift(head);
  
  if (head.x === game.food.x && head.y === game.food.y) {
    game.score += 10;
    game.food = generateFood();
    
    while (isFoodOnSnake(game.food, game.snake)) {
      game.food = generateFood();
    }
  } else {
    game.snake.pop();
  }
}

function endSnakeGame(chatId) {
  const game = games[chatId];
  game.isGameOver = true;
  
  if (game.user) {
    const user = game.user;
    if (game.score > user.snakeHighScore) {
      user.snakeHighScore = game.score;
      user.score += 50;
    } else {
      user.score += Math.floor(game.score / 2);
    }
    checkLevelUp(chatId, user);
  }
}

function sendGameBoard(chatId) {
  const game = games[chatId];
  
  if (game.isGameOver) {
    const highScoreText = game.user ? `\n🏆 Ваш рекорд: ${game.user.snakeHighScore}` : '';
    const gameOverMessage = `💀 Игра окончена! 💀\n\nВаш счет: ${game.score}${highScoreText}\n\nНовая игра: /snake`;
    bot.sendMessage(chatId, gameOverMessage, mainKeyboard);
    return;
  }
  
  let board = '🐍 Змейка\n\n';
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (x === game.food.x && y === game.food.y) {
        board += '🍎';
      } else if (isSnakeSegment(x, y, game.snake)) {
        const segmentIndex = getSnakeSegmentIndex(x, y, game.snake);
        if (segmentIndex === 0) {
          board += '🐲';
        } else if (segmentIndex === game.snake.length - 1) {
          board += '🔺';
        } else {
          board += '🟢';
        }
      } else {
        board += '◻️';
      }
    }
    board += '\n';
  }
  
  const highScoreText = game.user ? `\n🏆 Рекорд: ${game.user.snakeHighScore}` : '';
  board += `\n🎯 Счет: ${game.score}${highScoreText}`;
  
  const keyboard = {
    inline_keyboard: [
      [{ text: '⬆️', callback_data: 'up' }],
      [
        { text: '⬅️', callback_data: 'left' },
        { text: '➡️', callback_data: 'right' }
      ],
      [{ text: '⬇️', callback_data: 'down' }]
    ]
  };
  
  if (game.messageId) {
    bot.editMessageText(board, {
      chat_id: chatId,
      message_id: game.messageId,
      reply_markup: keyboard
    });
  } else {
    bot.sendMessage(chatId, board, {
      reply_markup: keyboard
    }).then(sentMessage => {
      game.messageId = sentMessage.message_id;
    });
  }
}

function generateFood() {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE)
  };
}

function isSnakeSegment(x, y, snake) {
  return snake.some(segment => segment.x === x && segment.y === y);
}

function isFoodOnSnake(food, snake) {
  return snake.some(segment => segment.x === food.x && segment.y === food.y);
}

function getSnakeSegmentIndex(x, y, snake) {
  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === x && snake[i].y === y) {
      return i;
    }
  }
  return -1;
}

// Функции для анекдотов
function showJokesMenu(chatId) {
  const jokesText = `😂 Выберите тип анекдотов:

• ⚫ Черный юмор - самые острые шутки
• 👨‍👩‍👧‍👦 Семейные - про семейную жизнь
• 🎓 Студенческие - про студентов
• 💻 Программистские - для IT-шников
• 🎖️ Армейские - про армию
• 🗾 Японские - про японцев
• 🎲 Случайный - любой анекдот`;

  bot.sendMessage(chatId, jokesText, jokesKeyboard);
}

function tellJoke(chatId, type, user) {
  const jokeList = jokes[type];
  const randomJoke = jokeList[Math.floor(Math.random() * jokeList.length)];
  
  user.jokesTold++;
  user.score += 5;
  
  const jokeText = `😂 ${getJokeTypeName(type)} анекдот:\n\n"${randomJoke}"\n\n+5 очков за улыбку! 😊`;
  
  bot.sendMessage(chatId, jokeText);
}

function tellRandomJoke(chatId, user) {
  const types = Object.keys(jokes);
  const randomType = types[Math.floor(Math.random() * types.length)];
  tellJoke(chatId, randomType, user);
}

function getJokeTypeName(type) {
  const names = {
    black: 'Черный юмор',
    family: 'Семейный',
    student: 'Студенческий',
    programming: 'Программистский',
    army: 'Армейский',
    japanese: 'Японский'
  };
  return names[type] || 'Случайный';
}

// Остальные функции
function showGamesMenu(chatId) {
  const gamesText = `🎮 Выберите мини-игру:

• 🎯 Угадай число - попробуйте угадать число от 1 до 10
• 🎲 Бросить кубик - случайное число от 1 до 6
• 🔮 Магический шар - получите ответ на любой вопрос
• 📝 Викторина - проверьте свои знания
• 🐍 Змейка - классическая аркадная игра!`;

  bot.sendMessage(chatId, gamesText, gamesKeyboard);
}

function showStatistics(chatId, user) {
  const statsText = `📊 Ваша статистика:

👤 Имя: ${user.name}
⭐ Уровень: ${user.level}
🏆 Очки: ${user.score}
🎮 Игр сыграно: ${user.gamesPlayed}
😂 Анекдотов прочитано: ${user.jokesTold}
🐍 Рекорд в змейке: ${user.snakeHighScore}
📈 Прогресс: ${user.score % 100}/100 до следующего уровня`;

  bot.sendMessage(chatId, statsText);
}

function giveDailyBonus(chatId, user) {
  const today = new Date().toDateString();
  
  if (user.lastBonus === today) {
    bot.sendMessage(chatId, '🎁 Вы уже получали бонус сегодня! Возвращайтесь завтра!');
    return;
  }
  
  const bonus = Math.floor(Math.random() * 50) + 10;
  user.score += bonus;
  user.lastBonus = today;
  
  bot.sendMessage(chatId, `🎉 Поздравляем! Вы получили ${bonus} очков! 🎁\nТеперь у вас: ${user.score} очков`);
}

function showSettings(chatId) {
  const settingsText = `⚙️ Настройки:

Здесь вы можете настроить бота под себя (функционал в разработке) 🛠️

Скоро появятся:
• Смена имени
• Настройка уведомлений
• Выбор темы`;

  bot.sendMessage(chatId, settingsText);
}

function showHelp(chatId) {
  const helpText = `❓ Помощь:

🤖 О боте:
Я - интерактивный бот с играми и развлечениями!

📋 Основные команды:
• /start - начать работу
• /snake - запустить змейку
• Используйте кнопки меню для навигации

🎮 Игры:
• Угадай число - классическая игра
• Бросить кубик - случайное число
• Магический шар - ответы на вопросы
• Викторина - вопросы на эрудицию
• Змейка - аркадная игра

😂 Анекдоты:
Разные категории шуток на любой вкус

💡 Совет: Заходите ежедневно за бонусами!`;

  bot.sendMessage(chatId, helpText);
}

function checkLevelUp(chatId, user) {
  const oldLevel = user.level;
  user.level = Math.floor(user.score / 100) + 1;
  
  if (user.level > oldLevel) {
    bot.sendMessage(chatId, `🎊 Поздравляем! Вы достигли ${user.level} уровня! 🚀`);
  }
}

// Обработка ошибок
bot.on('polling_error', (error) => {
  console.log(error);
});

console.log('🤖 Бот запущен и готов к работе!');