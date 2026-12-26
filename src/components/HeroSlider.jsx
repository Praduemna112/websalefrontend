import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import './HeroSlider.css';

const SLIDE_INTERVAL = 6000;
const SWIPE_DISTANCE = 45;

export default function HeroSlider() {
  // null while loading. Slides are managed in Admin > Hero.
  const [slides, setSlides] = useState(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchStart = useRef(null);
  const count = slides?.length || 0;
  const running = count > 1 && playing && !hovered && !focused;

  useEffect(() => {
    api('/api/hero-slides/?visible=true').then(setSlides).catch(() => setSlides([]));
  }, []);

  // Depending on `active` restarts the countdown after a manual change.
  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => setActive((active + 1) % count), SLIDE_INTERVAL);
    return () => clearTimeout(timer);
  }, [active, count, running]);

  function handleTouchEnd(event) {
    if (!touchStart.current || count < 2) return;
    const dx = event.changedTouches[0].clientX - touchStart.current.x;
    const dy = event.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    setActive((active + (dx < 0 ? 1 : -1) + count) % count);
  }

  if (slides && !count) return null;

  return (
    <section
      className="hero-slider"
      aria-roledescription="carousel"
      aria-label="Featured"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      onTouchStart={(event) => {
        touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={handleTouchEnd}
    >
      {(slides || []).map((slide, index) => {
        const Heading = index === 0 ? 'h1' : 'h2';
        return (
          <div
            className={`hero-slide${index === active ? ' is-active' : ''}`}
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            aria-hidden={index !== active}
          >
            <img className="hero-slide-image" src={slide.image_url} alt="" />
            <div className="hero-slide-copy">
              {slide.eyebrow && <span className="hero-slide-eyebrow">{slide.eyebrow}</span>}
              <Heading className="hero-slide-title">{slide.title}</Heading>
              {slide.text && <p>{slide.text}</p>}
              {slide.button_label && <a className="hero-slide-cta" href={slide.button_link || '#collection'}>{slide.button_label} <span aria-hidden="true">→</span></a>}
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <div className="hero-slider-controls">
          {slides.map((slide, index) => (
            <button
              className={`hero-dot${index === active ? ' is-active' : ''}`}
              key={slide.id}
              type="button"
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === active ? 'true' : undefined}
              onClick={() => setActive(index)}
            />
          ))}
          <button
            className={`hero-playback${playing ? ' is-playing' : ''}`}
            type="button"
            aria-label={playing ? 'Pause slider' : 'Play slider'}
            onClick={() => setPlaying(!playing)}
          />
        </div>
      )}

      <div className="hero-badge">
        <span>Every order</span>
        <strong>Pay on delivery</strong>
      </div>
    </section>
  );
}
