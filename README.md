# Пси-Тест (комикс)

React + Vite приложение за психологически тестове в комикс стил: водещ задава въпроса в балон, а отговорите са точно под него.

**Отвори приложението: [dizag.github.io/psy](https://dizag.github.io/psy/)**

**Тук е само кодът.** Картинките и текстовете на тестовете не са включени, затова след клониране приложението няма да покаже тестове, докато не добавиш свои:

- `public/tests/tests.json`: списък с тестовете; `public/tests/T<номер>.json`: по един файл на тест (въпроси, скали, точкуване). Форматът се чете от `src/core.js`.
- `public/tests/<език>/`: преводите (`en`, `fr`). Същите имена на файлове, вътре само `{ "questions.0.text": "превод" }`; точкуването остава в основния файл.
- `public/visuals/<име>.webp`: кадрите на водещите, описани в `src/cast/cast.js`.

## Пускане

```bash
npm install
npm run dev
```

`scripts/core.test.mjs` и `scripts/e2e.mjs` също имат нужда от тези файлове. `LANGUAGE_ID=en node scripts/e2e.mjs <адрес>` попълва тестовете на друг език.

## Устройство

- `src/core.js`: точкуване и тълкуване
- `src/cast/`: водещите и кой води кой тест
- `src/i18n/bg.js`, `en.js`, `fr.js`: текстовете на интерфейса; `{име}` е място за стойност
- `src/i18n/languages.js`: списък с езиците. Нов език: файл като `en.js`, ред в списъка и преводи на тестовете
- `src/components/`, `src/views/`: сцена, балон, отговори; каталог, въпроси, резултат
- `src/components/LoadingDots.jsx`: знакът за чакане; същият е в `index.html`, `views/Waiting.jsx` и на мястото на героя, докато се зареди (`Picture.jsx`)
- `src/lib/balloonPath.js`: форма на балона според дължината на текста
- `src/voice/`: разговорът с водещия. `phrases/<език>.js` са думите и репликите му, `sources/` казва откъде са гласът и разпознаването за всеки език, `piper/` и `recognizers/` ги изпълняват в браузъра
- `public/speech/`: моделите за английски и френски (не са тук); прави ги `scripts/build_speech.mjs`, списъкът им е `src/voice/sources/own.files.json`
- `public/hearing/`: българският модел за разпознаване и програмата sherpa-onnx (не са тук, а в клона `gh-pages`); сваля ги `scripts/fetch_hearing.mjs`. Българският глас, ударенията и onnxruntime идват от `dizag.github.io/ChromeAddonTalkBG`
