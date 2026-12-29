// Запрет Safari на звук. В Chrome и в WebKit для Windows его нет, поэтому правила повторены по исходникам WebKit: HTMLMediaElement
// (setMutedInternal, play, updateShouldPlay, dispatchEvent) и Document::processingUserGestureForMedia. Взят самый строгий случай, Safari 16:
// само нажатие считается, а пять секунд после него нет. BAN_ENDED = false: Apple убрала правило «секунда после конца разрешённого ролика».
{
  const free = new WeakSet(), media = HTMLMediaElement.prototype, muted = Object.getOwnPropertyDescriptor(media, 'muted'), {play, pause} = media, send = EventTarget.prototype.dispatchEvent;
  let until = 0;
  const allowed = () => performance.now() < until;
  for (const type of ['touchend', 'click']) addEventListener(type, e => { if (e.isTrusted) until = performance.now() + 20; }, true);
  Object.defineProperty(media, 'muted', {...muted, set(on) {
    if (allowed() && on !== muted.get.call(this)) free.add(this);
    muted.set.call(this, on);
    if (!on && !this.paused && !free.has(this)) pause.call(this);
  }});
  media.play = function () {
    if (allowed()) free.add(this);
    return this.muted || free.has(this) ? play.call(this) : Promise.reject(new DOMException('нужно нажатие', 'NotAllowedError'));
  };
  EventTarget.prototype.dispatchEvent = function (e) {
    if (globalThis.BAN_ENDED !== false && e.type === 'ended' && free.has(this)) until = performance.now() + 1000;
    return send.call(this, e);
  };
}
