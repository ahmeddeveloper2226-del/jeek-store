// Browser features missing on old phones that core-js does not cover.
import 'abortcontroller-polyfill/dist/polyfill-patch-fetch';
import 'intersection-observer';

// Before iOS 14 media queries only had addListener().
(function () {
  var proto = window.MediaQueryList && window.MediaQueryList.prototype;
  if (!proto || proto.addEventListener) return;
  proto.addEventListener = function (type, listener) {
    if (type === 'change') this.addListener(listener);
  };
  proto.removeEventListener = function (type, listener) {
    if (type === 'change') this.removeListener(listener);
  };
})();
