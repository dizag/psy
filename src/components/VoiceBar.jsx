import { useText } from '../i18n/useText.js';
import { Button } from './Button.jsx';
import { IconButton } from './IconButton.jsx';
import { CLOSE, MICROPHONE, RESTART } from './icons.jsx';
import './VoiceBar.css';

const KNOWN = ['NotAllowedError', 'NotFoundError', 'NotReadableError'];
const errorKey = ({ name }) => `voice.error.${KNOWN.includes(name) ? name : 'other'}`;

function Invitation({ error, onStart }) {
  const t = useText();
  return (
    <section className="voice-bar" data-state="off">
      <button type="button" className="voice-start" onClick={onStart}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{MICROPHONE}</svg>{t('voice.start')}
      </button>
      {error && <p className="voice-note" role="alert">{t(errorKey(error))}</p>}
    </section>
  );
}

function Loading({ progress, canTap, onStop }) {
  const t = useText();
  return (
    <section className="voice-bar" data-state="loading">
      <div className="voice-status">
        <p>{t('voice.loading')}</p>
        {canTap && <p className="voice-heard">{t('voice.meanwhile')}</p>}
        <progress value={progress} max={1} aria-label={t('voice.loading')} />
      </div>
      <Button onClick={onStop}>{t('voice.without')}</Button>
    </section>
  );
}

/** Лентата на разговора: покана, подготовка или какво прави водещият в момента. */
export function VoiceBar({ status, progress, error, canTap, activity, heard, onStart, onStop, onRepeat }) {
  const t = useText();
  if (status === 'off') return <Invitation error={error} onStart={onStart} />;
  if (status === 'loading') return <Loading canTap={canTap} progress={progress} onStop={onStop} />;
  return (
    <section className="voice-bar" data-state={activity}>
      <span className="voice-light" aria-hidden="true" />
      <div className="voice-status">
        <p>{t(`voice.${activity}`)}</p>
        {heard && <p className="voice-heard">{heard}</p>}
      </div>
      {activity === 'waiting'
        ? <Button onClick={onRepeat}>{t('voice.resume')}</Button>
        : <IconButton label={t('voice.again')} icon={RESTART} onClick={onRepeat} />}
      <IconButton label={t('voice.stop')} icon={CLOSE} onClick={onStop} />
    </section>
  );
}
