// Decide once per landing mount so a rotation never transfers momentum
// between the document and the panel. Other routes use the document.
export function landingTarget() {
  return document.getElementById('landing-scroll') || window;
}

export function landingY() {
  const target = landingTarget();
  return target === window ? window.scrollY : target.scrollTop;
}
