const speaker = on => '<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(on?'M16 8q3 4 0 8m3-11q6 7 0 14':'m16 9 6 6m0-6-6 6')+'"/></svg>';

// One mute control from the foyer to the film and the throwing line.
export function refreshSpeakers(audio, touch=window.matchMedia('(pointer:coarse)').matches) {
  const on=Boolean(audio?.ctx && audio.enabled);
  for (const b of document.querySelectorAll('.mr-sound,[data-cut=sound]')) {
    const queued = audio?.soundQueued && b.closest('#foyer');
    const active = Boolean(on || queued);
    const label = queued ? 'Mute sound before play' : on ? 'Mute sound' : 'Enable sound';
    if (b.getAttribute('aria-pressed') !== String(active)) b.innerHTML = speaker(active);
    b.setAttribute('aria-label', label);
    b.setAttribute('aria-pressed', String(active));
    b.title = queued ? 'Sound starts when you play. Mute now' : label;
  }
  const elSoundPill=document.getElementById('sound-pill');
  const elMSoundBtn=document.getElementById('m-sound-btn');
  const verb = touch ? 'Tap' : 'Click';
  const titleTxt = on
    ? 'Pub sound ON — click to mute (granular audio & voice options in Menu → Settings)'
    : `${verb} to turn pub sound ON (granular audio & voice options in Menu → Settings)`;
  if (elSoundPill) {
    elSoundPill.textContent = on ? '🔊' : '🔇';
    elSoundPill.classList.toggle('on', on);
    elSoundPill.title = titleTxt;
    elSoundPill.setAttribute('aria-label', on ? 'Mute pub sound' : 'Enable pub sound');
  }
  if (elMSoundBtn) {
    elMSoundBtn.textContent = on ? '🔊' : '🔇';
    elMSoundBtn.classList.toggle('active', on);
    elMSoundBtn.title = titleTxt;
    elMSoundBtn.setAttribute('aria-label', on ? 'Mute pub sound' : 'Enable pub sound');
  }
}
