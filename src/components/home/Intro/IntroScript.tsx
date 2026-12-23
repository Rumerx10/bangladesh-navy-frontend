/** Decides, before the first paint, whether the homepage opens with the navy
 *  intro (`NavyIntro`), by setting `data-intro` on `<html>`.
 *
 *  It plays every time the homepage itself is loaded or refreshed, but not when
 *  moving to it from another page of the site, and never for visitors who ask
 *  for reduced motion. Without this script the
 *  intro stays hidden, so it can never block the page.
 *
 *  Rendered in the root layout next to `ThemeScript`, for the same reason: an
 *  inline script there runs before anything below it is painted. Any click or
 *  key press skips to the exit, and the timer clears up if the exit animation
 *  never reports its end. */
const IntroScript = () => {
  const script = `(function(){try{
var d=document,r=d.documentElement;
if(location.pathname!=="/"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
r.dataset.intro="playing";
var skip=function(){r.dataset.intro="leaving"};
var end=function(){delete r.dataset.intro;d.removeEventListener("pointerdown",skip);d.removeEventListener("keydown",skip);d.removeEventListener("animationend",done);clearTimeout(t)};
var done=function(e){if(e.animationName==="intro-lift")end()};
var t=setTimeout(end,3000);
d.addEventListener("pointerdown",skip);
d.addEventListener("keydown",skip);
d.addEventListener("animationend",done);
}catch(e){}})();`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
};

export default IntroScript;
