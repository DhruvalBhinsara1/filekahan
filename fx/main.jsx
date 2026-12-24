// Free React Bits components, mounted on top of the plain pages. Without this file the site works as before.
// Build after editing: npm run build:fx
import { createRef, render } from 'preact';
import CountUp from './bits/CountUp';
import ClickSpark from './bits/ClickSpark';

/* A burst where a button is pressed. */
const spark = createRef();
const layer = document.body.appendChild(document.createElement('div'));
render(<ClickSpark ref={spark} sparkColor="#9e9ea0" sparkSize={12} sparkRadius={22}
  style={{ position: 'fixed', inset: 0, zIndex: 20, pointerEvents: 'none' }} />, layer);
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, .pill, .chip, .tile')) spark.current?.spark(e.clientX, e.clientY);
});

/* The days-left number rolls in. home.js calls this when it has a number. */
window.countUp = (node, to) => {
  if (node.firstElementChild) render(null, node.firstElementChild);
  const span = document.createElement('span');
  span.className = 'notranslate';
  node.replaceChildren(span);
  render(<CountUp to={to} mode="roll" trigger="load" duration={0.9} />, span);
};
