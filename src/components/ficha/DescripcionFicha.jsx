import { useId } from 'react';
import '../../styles/DescripcionFicha.css';

export default function DescripcionFicha({ id = 'descripcion', content, ui }) {
  const titleId = useId();
  const paragraphs = Array.isArray(content.paragraphs)
    ? content.paragraphs
    : content.text
      ? [content.text]
      : [];

  return (
    <section className="cl-description" id={id} aria-labelledby={titleId}>
      <div className="cl-description__heading">
        <h2 id={titleId}>{content.title || ui.descriptionTitle}</h2>
      </div>
      <div className="cl-description__copy">
        {paragraphs.map((paragraph, index) => (
          <p className="cl-description__text" key={index}>{paragraph}</p>
        ))}
        {content.closing && (
          <p className="cl-description__closing">{content.closing}</p>
        )}
      </div>
    </section>
  );
}
