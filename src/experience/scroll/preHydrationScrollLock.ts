/**
 * Inline script for the root layout's <head>: on the home page only, blocks wheel / touch /
 * scroll-key scrolling from the very first paint until the app hydrates and the particle engine's
 * scroll lock takes over (ParticleBackdrop calls `window.__dmReleasePreLock`). Released after 10s
 * regardless, so a failed load never traps the page.
 *
 * It lives in the root layout because React never re-creates that <head> on client navigation
 * (an inline <script> rendered by a page would be re-rendered, never run, and warn).
 */
export const PRE_HYDRATION_SCROLL_LOCK = `(function(){if(location.pathname!=='/')return;var k={' ':1,Spacebar:1,PageUp:1,PageDown:1,Home:1,End:1,ArrowUp:1,ArrowDown:1},o={capture:true,passive:false},d=false;function b(e){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}function kb(e){var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;if(k[e.key])b(e)}addEventListener('wheel',b,o);addEventListener('touchmove',b,o);addEventListener('keydown',kb,o);window.__dmReleasePreLock=function(){if(d)return;d=true;removeEventListener('wheel',b,o);removeEventListener('touchmove',b,o);removeEventListener('keydown',kb,o)};setTimeout(window.__dmReleasePreLock,10000)})();`
