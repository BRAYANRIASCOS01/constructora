import { useId, useState } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import VisorFicha from './VisorFicha';
import '../../styles/AvanceObraFicha.css';

export default function AvanceObraFicha({ videoId, poster, content, ui, name }) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const heading = content.videoHeading || ui.progress;
  const caption = content.progressDate || content.videoTitle;

  return (
    <section className="ao-progress" aria-labelledby={titleId}>
      <header className="ficha-section__heading ao-heading">
        <h3 id={titleId}>{heading}</h3>
      </header>
      <div className="ao-frame">
        <div className="ao-media">
          <img className="ao-poster" src={poster} alt="" loading="lazy" decoding="async" />
          <button
            className="ao-play"
            type="button"
            aria-label={content.videoPlayLabel || ui.playProgress}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            <span className="ao-play-ring" aria-hidden="true" />
          </button>
        </div>
        <div className="ao-dock">
          <div className="ao-label">
            <strong>{name}</strong>
            {caption && <p>{caption}</p>}
          </div>
        </div>
      </div>
      {open && (
        <VisorFicha
          className="ao-viewer"
          title={heading}
          closeLabel={ui.close}
          onClose={() => setOpen(false)}
        >
          <iframe
            className="ao-player"
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={content.videoTitle}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
          <a className="ao-youtube" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer">
            {ui.youtube} <FiArrowUpRight aria-hidden="true" />
          </a>
        </VisorFicha>
      )}
    </section>
  );
}
