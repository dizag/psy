import { useState } from 'react';
import { hostFor } from '../cast/casting.js';
import { score, interpret } from '../core.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { useText } from '../i18n/useText.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { AgePicker } from '../components/AgePicker.jsx';
import { BalloonCloseup } from '../components/BalloonCloseup.jsx';
import { IconButton } from '../components/IconButton.jsx';
import { LIST, RESTART } from '../components/icons.jsx';
import { Stage } from '../components/Stage.jsx';
import { ThoughtTitle } from '../components/ThoughtTitle.jsx';
import { Tray } from '../components/Tray.jsx';
import { levelDuring } from '../voice/level.js';
import { phrasebookFor } from '../voice/phrasebook.js';
import { useReading } from '../voice/useReading.js';
import { useRoom } from '../voice/useRoom.js';
import { Headline } from './Headline.jsx';
import { Review } from './Review.jsx';
import { VoiceControls } from './VoiceControls.jsx';
import './Result.css';

/** Екранът с резултата и какво означава. */
export function Result({ test, beat, answers, onExit, onRestart }) {
  const t = useText();
  const [language] = useLanguage();
  const ages = test.interpretation?.age_selector;
  const [age, setAge] = useState(ages?.[0].id ?? null);
  const res = score(test, answers);
  const meaning = interpret(test, { ...res, age }, axis => t('result.axis', axis));
  const text = meaning.text || t(`result.${meaning.note ?? 'no_text'}`);
  const host = hostFor(test.number, beat);
  const { status } = useRoom();
  const talk = useReading({ active: status === 'on', text: phrasebookFor(language).script.closing(text), voice: host.character.voice });
  return (
    <main className="result">
      <header className="result-head">
        <IconButton label={t('nav.all')} icon={LIST} onClick={onExit} />
        <IconButton label={t('nav.restart')} icon={RESTART} onClick={onRestart} />
      </header>
      <Stage host={host} level={levelDuring(talk.activity)} shape="shout">
        <h1>{hyphenateLong(test.title)}</h1>
        <Headline test={test} res={res} />
      </Stage>
      <Tray tone={host.backdrop}>
        <ThoughtTitle side={host.side}>{t('result.meaning')}</ThoughtTitle>
        {ages && <AgePicker ages={ages} value={age} onChange={setAge} />}
        <BalloonCloseup>
          <p className="meaning">{text}</p>
        </BalloonCloseup>
        <Review test={test} answers={answers} points={res.perQuestion} />
      </Tray>
      {status !== 'off' && <VoiceControls talk={talk} voice={host.character.voice} />}
    </main>
  );
}
