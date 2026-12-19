import './AnswerTray.css';

/** Рамката около отговорите: същият мотив като фона на сцената, но приглушен,
 *  за да се четат бутоните. tone е името на фона. */
export function AnswerTray({ tone, children }) {
  return <div className="answer-tray" data-tone={tone}>{children}</div>;
}
